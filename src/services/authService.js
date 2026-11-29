import * as Crypto from 'expo-crypto'
import { storage } from '../storage'
import { seedSeniorWorkspace } from '../data/seed'

// Local prototype authentication service.
//
// CLEARLY A LOCAL PROTOTYPE — not production-grade account security:
//   - accounts stored on-device via the existing persistence layer
//   - passwords are NOT stored in plaintext; stored as salted SHA-256 hash
//   - no external API keys or backend secrets required
//   - modular: swap this service for Supabase Auth / another provider later
//     without changing the UI layer.
//
// Data isolation:
//   - each account is unique by email
//   - role stored per account ('senior' | 'family'); NO admin role
//   - each SENIOR has their own isolated health workspace (`seniors[id]`)
//   - FAMILY accounts are linked to ONE senior (`linkedSeniorId`) and only
//     read/write that senior's shared workspace; never another user's data.

export const ROLES = { SENIOR: 'senior', FAMILY: 'family' }

const AUTH_KEY = '@AwaazCare:auth'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const GMAIL_REGEX = /@gmail\.com$/i

function emptyDB() {
  return { version: 1, onboarded: false, accounts: [], activeSession: null, seniors: {}, links: {} }
}

async function loadDB() {
  const stored = await storage.getItem(AUTH_KEY)
  if (stored) return { ...emptyDB(), ...stored }
  const db = emptyDB()
  await saveDB(db)
  return db
}

async function saveDB(db) {
  await storage.setItem(AUTH_KEY, JSON.stringify(db))
  return db
}

// ---- password hashing (salted SHA-256; NOT production-grade) ----
async function randomSalt() {
  try {
    if (Crypto.getRandomBytesAsync) {
      const bytes = await Crypto.getRandomBytesAsync(16)
      return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
    }
  } catch (_e) {
    // fall through
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`
}

async function hashPassword(password, salt) {
  // salted SHA-256 (expo-crypto). NOT bcrypt/scrypt/argon2; see limitations.
  const data = `${salt}:${password}`
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, data)
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

// ---- validation ----
export function normalizeEmail(email) {
  return (email || '').trim().toLowerCase()
}

export function validateEmail(email) {
  const e = normalizeEmail(email)
  if (!e) return 'Email address is required.'
  if (!EMAIL_REGEX.test(e)) return 'Please enter a valid email address.'
  return null
}

// helper for UIs that want to surface Gmail-friendly hints; Gmail accepted.
export function isGmail(email) {
  return GMAIL_REGEX.test(normalizeEmail(email))
}

export function validatePassword(password) {
  if (!password || password.length < 8) return 'Password must be at least 8 characters.'
  return null
}

export function validateRegistration({ name, email, password, confirmPassword, role }) {
  const errors = {}
  if (!name || !name.trim()) errors.name = 'Full name is required.'
  const emailErr = validateEmail(email)
  if (emailErr) errors.email = emailErr
  const pwErr = validatePassword(password)
  if (pwErr) errors.password = pwErr
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  if (role !== ROLES.SENIOR && role !== ROLES.FAMILY) errors.role = 'Please select your role.'
  return errors
}

async function accountExists(email, db) {
  const e = normalizeEmail(email)
  return db.accounts.some((a) => a.email === e)
}

// ---- registration ----
export async function register({ name, email, password, confirmPassword, role }) {
  const errors = validateRegistration({ name, email, password, confirmPassword, role })
  if (Object.keys(errors).length) throw new AuthError('validation', errors)

  const db = await loadDB()
  const cleanEmail = normalizeEmail(email)
  if (await accountExists(cleanEmail, db)) {
    throw new AuthError('email-taken', { email: 'An account with this email already exists.' })
  }

  const id = `acc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const salt = await randomSalt()
  const passwordHash = await hashPassword(password, salt)

  const account = {
    id,
    name: name.trim(),
    email: cleanEmail,
    role,
    passwordHash,
    passwordSalt: salt,
    createdAt: new Date().toISOString(),
    linkedSeniorId: null,
  }

  if (role === ROLES.SENIOR) {
    db.seniors[id] = seedSeniorWorkspace(name.trim())
  } else {
    // family: link to a senior. Auto-link if exactly one senior exists.
    const seniorIds = db.accounts.filter((a) => a.role === ROLES.SENIOR).map((a) => a.id)
    const link = seniorIds.length === 1 ? seniorIds[0] : null
    account.linkedSeniorId = link
    if (link) db.links[id] = link
  }

  db.accounts.push(account)
  await saveDB(db)
  // return account WITHOUT password material
  return sanitizeAccount(account)
}

// ---- login ----
export async function login({ email, password }) {
  const db = await loadDB()
  const cleanEmail = normalizeEmail(email)
  const account = db.accounts.find((a) => a.email === cleanEmail)
  if (!account) throw new AuthError('invalid', { email: 'No account found with this email.' })
  const hash = await hashPassword(password || '', account.passwordSalt)
  if (!safeEqual(hash, account.passwordHash)) {
    throw new AuthError('invalid', { password: 'Incorrect password. Please try again.' })
  }
  const session = sanitizeSession(account)
  db.activeSession = session
  await saveDB(db)
  return session
}

export async function logout() {
  const db = await loadDB()
  db.activeSession = null
  await saveDB(db)
  return true
}

// ---- session restoration ----
export async function getActiveSession() {
  const db = await loadDB()
  return db.activeSession || null
}

// ---- mark onboarded ----
export async function markOnboarded() {
  const db = await loadDB()
  db.onboarded = true
  await saveDB(db)
  return true
}

export async function isOnboarded() {
  const db = await loadDB()
  return !!db.onboarded
}

// ---- linked senior + active workspace ----
export function activeSeniorId(session, db) {
  if (!session) return null
  if (session.role === ROLES.SENIOR) return session.accountId
  // family: explicit linked senior; fall back to the sole senior if unambiguous.
  const explicit = session.linkedSeniorId || db.links[session.accountId]
  if (explicit) return explicit
  const seniorIds = (db.accounts || []).filter((a) => a.role === ROLES.SENIOR).map((a) => a.id)
  return seniorIds.length === 1 ? seniorIds[0] : null
}

export async function getLinkedSeniorId(session) {
  const db = await loadDB()
  return activeSeniorId(session, db)
}

// ---- internal load/save exposed for AuthContext workspace wiring ----
export async function loadAuthDB() {
  return loadDB()
}

export async function saveAuthDB(db) {
  return saveDB(db)
}

export function sanitizeAccount(account) {
  const { passwordHash, passwordSalt, ...rest } = account
  return rest
}

function sanitizeSession(account) {
  return {
    accountId: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    linkedSeniorId: account.linkedSeniorId || null,
    loggedInAt: new Date().toISOString(),
  }
}

export class AuthError extends Error {
  constructor(type, fieldErrors = {}) {
    super(type)
    this.type = type
    this.fieldErrors = fieldErrors
  }
}
