// Voice service — orchestrator keeping voice independent of UI.
// Combines speech recognition + TTS + conversation + health, provider-agnostic.

import * as speechRecognitionService from './speechRecognitionService'
import * as textToSpeechService from './textToSpeechService'
import * as conversationService from './conversationService'
import * as healthService from './healthService'

export const VOICE_STATES = {
  IDLE: 'idle',
  LISTENING: 'listening',
  PROCESSING: 'processing',
  RESPONDING: 'responding',
}

// capability snapshot for UI labelling (honest)
export function capabilities() {
  return {
    speechRecognition: speechRecognitionService.isSpeechRecognitionSupported(),
    textToSpeech: textToSpeechService.isTTSSupported(),
    textFallback: true, // always available
    simulated: false,
  }
}

export const services = {
  speechRecognitionService,
  textToSpeechService,
  conversationService,
  healthService,
}

export { speechRecognitionService, textToSpeechService, conversationService, healthService }
