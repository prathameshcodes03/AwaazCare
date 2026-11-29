import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as LegacyFileSystem from 'expo-file-system/legacy'

// AwaazCare local persistence — clean key→value async adapter.
//
// - Native (iOS/Android): **@react-native-async-storage/async-storage** primary.
//   If the native AsyncStorage module isn't linked in a build, transparently
//   falls back to key-aware JSON files in the app document directory. Never throws.
// - Web: window.localStorage (browser-compatible storage).
//
// `storage.getItem(key)` -> parsed object | null; `storage.setItem(key, jsonString)`.
// Consumed by src/services/authService.js. Storage-agnostic for future Supabase.

function safeParse(raw) {
  if (!raw) return null
  try { return JSON.parse(raw) } catch (_e) { return null }
}

function fileFor(key) {
  const safe = String(key).replace(/[^a-zA-Z0-9_-]/g, '_')
  const dir = LegacyFileSystem.documentDirectory || ''
  return dir ? `${dir}${safe}.json` : null
}

const fileStorage = {
  async getItem(key) {
    try {
      const f = fileFor(key)
      if (!f) return null
      const info = await LegacyFileSystem.getInfoAsync(f)
      if (!info.exists) return null
      return safeParse(await LegacyFileSystem.readAsStringAsync(f))
    } catch (_e) { return null }
  },
  async setItem(key, valueString) {
    try {
      const f = fileFor(key)
      if (f) await LegacyFileSystem.writeAsStringAsync(f, valueString, { encoding: LegacyFileSystem.EncodingType.UTF8 })
    } catch (_e) { /* ignore */ }
  },
  async removeItem(key) {
    try {
      const f = fileFor(key)
      if (f) await LegacyFileSystem.deleteAsync(f)
    } catch (_e) { /* ignore */ }
  },
}

const webStorage = {
  async getItem(key) {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null
      return safeParse(raw)
    } catch (_e) { return null }
  },
  async setItem(key, valueString) {
    try { if (typeof window !== 'undefined') window.localStorage.setItem(key, valueString) } catch (_e) { /* ignore */ }
  },
  async removeItem(key) {
    try { if (typeof window !== 'undefined') window.localStorage.removeItem(key) } catch (_e) { /* ignore */ }
  },
}

const nativeStorage = {
  async getItem(key) {
    try {
      const raw = await AsyncStorage.getItem(key)
      const parsed = safeParse(raw)
      if (parsed != null) return parsed
    } catch (_e) { /* native module unavailable; fall through */ }
    return fileStorage.getItem(key)
  },
  async setItem(key, valueString) {
    await fileStorage.setItem(key, valueString) // guaranteed fallback
    try { await AsyncStorage.setItem(key, valueString) } catch (_e) { /* native module unavailable */ }
  },
  async removeItem(key) {
    await fileStorage.removeItem(key)
    try { await AsyncStorage.removeItem(key) } catch (_e) { /* ignore */ }
  },
}

export const storage = Platform.OS === 'web' ? webStorage : nativeStorage

export { safeParse }
