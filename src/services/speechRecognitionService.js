import { Platform } from 'react-native'

// Speech recognition service — capability-aware, provider-agnostic.
//
// Honest by design; supports BOTH genuine native Android speech-to-text AND
// existing web speech recognition, with the SAME public API for callers:
//
//   Platform | engine
//   ---------+------------------------------------------------------------
//   Android/iOS (custom Expo DEV BUILD, not Expo Go)
//            | expo-speech-recognition -> Android `android.speech.SpeechRecognizer`
//            |   / iOS `SFSpeechRecognizer`. `isRecognitionAvailable()`.
//            |   Needs RECORD_AUDIO + `expo-speech-recognition` plugin + prebuild.
//   Web      | browser Web Speech API (SpeechRecognition / webkitSpeechRecognition)
//            |   when available; mic permission; no API keys.  <-- preserved
//   Unsupported browser / unavailable native recognizer / no provider
//            | `isSpeechRecognitionSupported()` = false; honest message +
//            |   WORKING TEXT-INPUT fallback. We NEVER fabricate recognised speech.
//
// Public API preserved (talk.js unchanged):
//   SPEECH_LANGUAGES, speechLanguageFor, isSpeechRecognitionSupported,
//   requestMicrophonePermission, startRecognition({lang,onPartial,onFinal,onError,onEnd})
//   -> controller { stop(), abort() } | null
// onError({type,message}); onEnd always called once. NOTE: text-to-speech uses
// expo-speech separately (textToSpeechService.js) and is unaffected.

// Lazily load the native module WITHOUT crashing:
//   expo-speech-recognition calls requireNativeModule('ExpoSpeechRecognition') at
//   module load. In Expo Go or an unlinked build that THROWS. We require() it
//   lazily inside a try/catch so the app NEVER crashes and the route still
//   renders; STT simply reports unsupported + text fallback.
let _requireOptional = null
function getNativeModule() {
  if (Platform.OS === 'web') return null
  try {
    // requireOptionalNativeModule returns null (never throws) when absent.
    if (!_requireOptional) {
      _requireOptional = require('expo-modules-core').requireOptionalNativeModule
    }
    const mod = _requireOptional ? _requireOptional('ExpoSpeechRecognition') : null
    return mod || null
  } catch (_e) {
    return null
  }
}

export const SPEECH_LANGUAGES = {
  en: 'en-IN', // current prototype is English-only
}

function speechLanguageFor(lang) {
  return SPEECH_LANGUAGES[lang] || SPEECH_LANGUAGES.en
}
export { speechLanguageFor }
export const PROTOTYPE_LANGUAGE = 'en'

// ---------------- web ----------------
function getRecognitionCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

// ---------------- capability ----------------
export function isSpeechRecognitionSupported() {
  if (Platform.OS === 'web') return !!getRecognitionCtor()
  // native (Android/iOS): requires custom dev build with expo-speech-recognition
  try {
    const mod = getNativeModule()
    return !!mod && typeof mod.isRecognitionAvailable === 'function' && mod.isRecognitionAvailable()
  } catch (_e) {
    return false
  }
}

// ---------------- permission ----------------
// Returns boolean; never throws.
export async function requestMicrophonePermission() {
  if (Platform.OS === 'web') {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        stream.getTracks().forEach((t) => t.stop()) // stop; recognition acquires its own
        return true
      }
      return true // let SpeechRecognition request permission itself
    } catch (_e) {
      return false
    }
  }
  // native: expo-speech-recognition handles Android RECORD_AUDIO (+ iOS) consent
  const mod = getNativeModule()
  if (!mod) return false
  try {
    const res = await mod.requestPermissionsAsync()
    return !!res?.granted
  } catch (_e) {
    return false
  }
}

// ================= startRecognition =================
export async function startRecognition({ lang = 'en', onPartial, onFinal, onError, onEnd }) {
  const language = speechLanguageFor(lang)
  if (Platform.OS === 'web') return startWebRecognition({ language, onPartial, onFinal, onError, onEnd })
  return startNativeRecognition({ language, onPartial, onFinal, onError, onEnd })
}

// ---------------- native (expo-speech-recognition) ----------------
async function startNativeRecognition({ language, onPartial, onFinal, onError, onEnd }) {
  if (!isSpeechRecognitionSupported()) {
    onError?.({ type: 'unsupported', message: 'Speech recognition is not available on this device. You can type your answer instead.' })
    onEnd?.()
    return null
  }

  const granted = await requestMicrophonePermission()
  if (!granted) {
    onError?.({ type: 'permission-denied', message: humanRecognitionError('not-allowed') })
    onEnd?.()
    return null
  }

  let ended = false
  const subs = []
  const finish = () => {
    if (ended) return
    ended = true
    subs.forEach((s) => { try { s?.remove?.() } catch (_e) { /* ignore */ } })
    onEnd?.()
  }

  const mod = getNativeModule()
  if (!mod) {
    onError?.({ type: 'unsupported', message: 'Speech recognition is not available. Please type your answer.' })
    finish()
    return null
  }

  try {
    subs.push(
      mod.addListener('result', (event) => {
        const transcript = event?.results?.[0]?.transcript || ''
        if (!transcript) return
        if (event.isFinal) onFinal?.(transcript.trim())
        else onPartial?.(transcript.trim())
      })
    )
    subs.push(
      mod.addListener('error', (event) => {
        const type = event?.error || 'unknown'
        onError?.({ type, message: humanRecognitionError(type, event?.message) })
        finish()
      })
    )
    subs.push(mod.addListener('end', () => finish()))
    subs.push(mod.addListener('nomatch', () => {
      onError?.({ type: 'no-match', message: humanRecognitionError('no-match') })
      finish()
    }))

    mod.start({
      lang: language,
      interimResults: true,   // live partials
      maxAlternatives: 1,
      continuous: false,      // stop after a result; can re-trigger
    })
  } catch (_e) {
    onError?.({ type: 'start-error', message: 'Could not start listening.' })
    finish()
    return null
  }

  return {
    stop: () => { try { mod.stop() } catch (_e) { finish() } },
    abort: () => { try { mod.abort() } catch (_e) { /* ignore */ } finish() },
  }
}

// ---------------- web (preserved Web Speech API) ----------------
function startWebRecognition({ language, onPartial, onFinal, onError, onEnd }) {
  const Ctor = getRecognitionCtor()
  if (!Ctor) {
    onError?.({ type: 'unsupported', message: 'Speech recognition is not supported on this device.' })
    onEnd?.()
    return null
  }

  return requestMicrophonePermission().then((granted) => {
    if (!granted) {
      onError?.({ type: 'permission-denied', message: humanRecognitionError('not-allowed') })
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

    recognition.lang = language
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1

    let ended = false
    const finish = () => { if (ended) return; ended = true; onEnd?.() }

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
    recognition.onerror = (event) => { onError?.({ type: event.error || 'unknown', message: humanRecognitionError(event.error) }); finish() }
    recognition.onend = () => finish()
    recognition.onnomatch = () => { onError?.({ type: 'no-match', message: humanRecognitionError('no-match') }); finish() }

    try { recognition.start() } catch (_e) { onError?.({ type: 'start-error', message: 'Could not start listening.' }); finish(); return null }

    return {
      stop: () => { try { recognition.stop() } catch (_e) { finish() } },
      abort: () => { try { recognition.abort() } catch (_e) { /* ignore */ } finish() },
    }
  })
}

function humanRecognitionError(type, message) {
  switch (type) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. You can type your answer instead.'
    case 'no-speech':
    case 'speech-timeout':
      return 'No speech was heard. Please try again or type your answer.'
    case 'no-match':
    case 'nomatch':
      return 'No speech was recognised. Please try again or type your answer.'
    case 'audio-capture':
      return 'No microphone was found. Please type your answer instead.'
    case 'network':
      return 'Speech recognition needs a network connection. Please type your answer.'
    case 'language-not-supported':
      return 'That language isn’t available on this device. Please type your answer.'
    case 'busy':
      return 'The recognizer is busy. Please try again.'
    case 'unsupported':
      return 'Speech recognition isn’t supported here. Please type your answer.'
    case 'aborted':
      return 'Listening was stopped.'
    case 'interrupted':
      return 'Listening was interrupted. Please try again.'
    default:
      return message || 'Could not recognise speech. Please try again or type your answer.'
  }
}
