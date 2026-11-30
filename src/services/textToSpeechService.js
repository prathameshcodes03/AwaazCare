import * as Speech from 'expo-speech'

// Text-to-speech service using expo-speech (no API keys).
// Shows text regardless; speaks when a voice/platform supports it; never throws.

export const TTS_LANGUAGES = {
  en: 'en-IN', // current prototype is English-only
}

let currentlySpeaking = false

export function isTTSSupported() {
  try {
    return typeof Speech.speak === 'function'
  } catch (_e) {
    return false
  }
}

export async function getAvailableVoices() {
  try {
    if (typeof Speech.getAvailableVoicesAsync === 'function') {
      return await Speech.getAvailableVoicesAsync()
    }
  } catch (_e) {
    // ignore
  }
  return []
}

export function ttsLanguageFor(lang) {
  return TTS_LANGUAGES[lang] || TTS_LANGUAGES.en
}

// Speak text. Returns a promise that resolves when done (or immediately if unsupported).
export async function speak(text, { lang = 'en', rate = 0.95, onStart, onDone, onStopped, onError } = {}) {
  if (!text || !isTTSSupported()) {
    onDone?.()
    return false
  }
  try {
    await stop()
    currentlySpeaking = true
    onStart?.()
    Speech.speak(String(text), {
      language: ttsLanguageFor(lang),
      rate,
      onDone: () => { currentlySpeaking = false; onDone?.() },
      onStopped: () => { currentlySpeaking = false; onStopped?.() },
      onError: () => { currentlySpeaking = false; onError?.() },
    })
    return true
  } catch (_e) {
    currentlySpeaking = false
    onError?.()
    return false
  }
}

export async function stop() {
  try {
    await Speech.stop()
  } catch (_e) {
    // ignore
  }
  currentlySpeaking = false
}

export async function isSpeaking() {
  try {
    if (typeof Speech.isSpeakingAsync === 'function') return await Speech.isSpeakingAsync()
  } catch (_e) {
    // ignore
  }
  return currentlySpeaking
}
