import { Platform } from 'react-native'

// Speech recognition service — capability-aware, provider-agnostic.
//
// Honest by design:
// - On web, uses the browser's built-in Web Speech API (SpeechRecognition /
//   webkitSpeechRecognition) when available. No API keys.
// - On native or unsupported browsers, `isSupported()` returns false and the UI
//   must offer a WORKING TEXT-INPUT fallback. We never fabricate recognised
//   speech or pretend recognition succeeded.
// - Handles permission denial, unsupported browsers, mic errors and empty
//   results via `onError`. Callers always get `onEnd` to reset UI state.

export const SPEECH_LANGUAGES = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
}

function getRecognitionCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function isSpeechRecognitionSupported() {
  return !!getRecognitionCtor()
}

export function speechLanguageFor(lang) {
  return SPEECH_LANGUAGES[lang] || SPEECH_LANGUAGES.en
}

// Ask for microphone permission explicitly (web). Returns true/false; never throws.
export async function requestMicrophonePermission() {
  if (Platform.OS !== 'web') return true // native: recognition impl requests natively
  try {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // stop tracks immediately; recognition will acquire its own
      stream.getTracks().forEach((t) => t.stop())
      return true
    }
    // If no explicit getUserMedia, let SpeechRecognition request permission itself.
    return true
  } catch (_e) {
    return false
  }
}

// Start recognition. Returns a controller { stop(), abort() } or null if unsupported.
export async function startRecognition({
  lang = 'en',
  onPartial,
  onFinal,
  onError,
  onEnd,
}) {
  const Ctor = getRecognitionCtor()
  if (!Ctor) {
    onError?.({ type: 'unsupported', message: 'Speech recognition is not supported on this device.' })
    onEnd?.()
    return null
  }

  // explicit mic permission first for clearer feedback
  const granted = await requestMicrophonePermission()
  if (!granted) {
    onError?.({ type: 'permission-denied', message: 'Microphone permission was denied.' })
    onEnd?.()
    return null
  }

  let recognition
  try {
    recognition = new Ctor()
  } catch (_e) {
    onError?.({ type: 'init-error', message: 'Could not start speech recognition.' })
    onEnd?.()
    return null
  }

  recognition.lang = speechLanguageFor(lang)
  recognition.interimResults = true
  recognition.continuous = false
  recognition.maxAlternatives = 1

  let ended = false
  const finish = () => {
    if (ended) return
    ended = true
    onEnd?.()
  }

  recognition.onresult = (event) => {
    let interim = ''
    let final = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript
      if (event.results[i].isFinal) final += transcript
      else interim += transcript
    }
    if (interim) onPartial?.(interim.trim())
    if (final) onFinal?.(final.trim())
  }

  recognition.onerror = (event) => {
    const type = event.error || 'unknown'
    onError?.({ type, message: humanRecognitionError(type) })
    finish()
  }

  recognition.onend = () => finish()
  recognition.onnomatch = () => {
    onError?.({ type: 'no-match', message: 'No speech was recognised.' })
    finish()
  }

  try {
    recognition.start()
  } catch (_e) {
    onError?.({ type: 'start-error', message: 'Could not start listening.' })
    finish()
    return null
  }

  return {
    stop: () => {
      try { recognition.stop() } catch (_e) { finish() }
    },
    abort: () => {
      try { recognition.abort() } catch (_e) { finish() }
      finish()
    },
  }
}

function humanRecognitionError(type) {
  switch (type) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. You can type your answer instead.'
    case 'no-speech':
      return 'No speech was heard. Please try again or type your answer.'
    case 'audio-capture':
      return 'No microphone was found. Please type your answer instead.'
    case 'network':
      return 'Speech recognition needs a network connection. Please type your answer.'
    case 'unsupported':
      return 'Speech recognition is not supported here. Please type your answer.'
    default:
      return 'Could not recognise speech. Please try again or type your answer.'
  }
}
