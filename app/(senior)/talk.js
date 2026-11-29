import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { HeartPulse, X, Volume2, VolumeX, RotateCcw, Square, Send, ArrowLeft } from 'lucide-react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import MicButton from '../../src/components/ui/MicButton'
import Button from '../../src/components/ui/Button'
import Chip from '../../src/components/ui/Chip'
import Card from '../../src/components/ui/Card'
import AwaazCareLogo from '../../src/components/brand/AwaazCareLogo'
import SignOutButton from '../../src/components/layout/SignOutButton'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, LANGUAGES } from '../../src/theme'
import {
  speechRecognitionService,
  textToSpeechService,
  conversationService,
  healthService,
} from '../../src/services/voiceService'

let msgCounter = 1
const nextMsgId = () => `msg-${Date.now()}-${msgCounter++}`

const ASSISTANT_NAME = 'AwaazCare'

export default function TalkScreen() {
  const { data, updateData, setPreference } = useAuth()
  const router = useRouter()
  const { width } = useWindowDimensions()
  const scrollRef = useRef(null)
  const recognitionRef = useRef(null)

  const [language, setLanguage] = useState(data?.preferences?.language || data?.seniorProfile?.preferredLanguage || 'mr')
  const [micState, setMicState] = useState('idle') // idle | listening | processing | responding
  const [convState, setConvState] = useState(conversationService.CONVERSATION_STATES.OPENING)
  const [pendingObservation, setPendingObservation] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [editingSummary, setEditingSummary] = useState(false)
  const [summaryDraft, setSummaryDraft] = useState('')
  const [savedToast, setSavedToast] = useState(null)
  const [saveError, setSaveError] = useState(null)

  const [recognitionSupported] = useState(() => speechRecognitionService.isSpeechRecognitionSupported())
  const [ttsSupported] = useState(() => textToSpeechService.isTTSSupported())
  const [permissionError, setPermissionError] = useState(null)
  const [liveText, setLiveText] = useState('')
  const [reviewText, setReviewText] = useState(null) // recognized final awaiting review
  const [inputText, setInputText] = useState('')
  const [speaking, setSpeaking] = useState(false)
  const [lastAssistantText, setLastAssistantText] = useState('')

  const [messages, setMessages] = useState([
    { id: nextMsgId(), role: 'assistant', text: conversationService.openingMessage(data?.preferences?.language || data?.seniorProfile?.preferredLanguage || 'mr') },
  ])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollToEnd({ animated: true })
  }, [messages, confirming, reviewText])

  // stop recognition + speech on unmount / exit
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort()
      textToSpeechService.stop()
    }
  }, [])

  const pushMessage = (msg) => setMessages((m) => [...m, msg])

  const speak = async (text) => {
    setLastAssistantText(text)
    if (!ttsSupported) return
    setSpeaking(true)
    await textToSpeechService.speak(text, {
      lang: language,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    })
  }

  const stopSpeaking = async () => {
    await textToSpeechService.stop()
    setSpeaking(false)
  }

  const replayLast = async () => {
    if (lastAssistantText) await speak(lastAssistantText)
  }

  // ---- core: process a user utterance (recognized OR typed) ----
  const processingRef = useRef(false)
  const handleUserUtterance = async (rawText) => {
    const text = (rawText || '').trim()
    if (!text) return
    if (processingRef.current) return // prevent duplicate submissions
    processingRef.current = true
    setPermissionError(null)
    setReviewText(null)
    setLiveText('')
    pushMessage({ id: nextMsgId(), role: 'user', text, lang: language })

    try {
      setMicState('processing')
      const result = conversationService.processUserMessage(convState, text, language, pendingObservation)
      setConvState(result.state)
      setPendingObservation(result.observation || null)

      // assistant responds (responding state + TTS); never stuck in processing
      setMicState('responding')
      pushMessage({ id: nextMsgId(), role: 'assistant', text: result.reply })

      if (result.readyToConfirm) {
        setConfirming(true)
        setSummaryDraft(result.observation?.summary || '')
        setEditingSummary(false)
      }

      // speak independently; does not block resetting state
      speak(result.reply)
    } catch (_e) {
      setPermissionError('error')
    } finally {
      setMicState('idle')
      processingRef.current = false
    }
  }

  // ---- speech recognition ----
  const listenTimerRef = useRef(null)
  const stopListening = () => {
    clearTimeout(listenTimerRef.current)
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setMicState('idle') // reset to idle; never stuck listening
  }

  const startListening = async () => {
    if (micState !== 'idle' || confirming) return
    setPermissionError(null)
    setReviewText(null)

    if (!recognitionSupported) {
      setPermissionError('voice-unsupported')
      return // text fallback remains available; do not pretend to listen
    }

    // Do NOT speak over the user; stop any TTS before listening
    await textToSpeechService.stop()
    setSpeaking(false)

    setMicState('listening')
    setLiveText('')

    // safety timeout for silence / no speech
    if (listenTimerRef.current) clearTimeout(listenTimerRef.current)
    listenTimerRef.current = setTimeout(() => {
      stopListening()
      setPermissionError('no-speech')
    }, 15000)

    const controller = await speechRecognitionService.startRecognition({
      lang: language,
      onPartial: (t) => setLiveText(t),
      onFinal: (t) => {
        clearTimeout(listenTimerRef.current)
        setMicState('idle')
        setLiveText('')
        if (t && t.trim()) {
          setReviewText(t.trim()) // show recognized text for REVIEW, not auto-save
        } else {
          setPermissionError('no-speech')
        }
      },
      onError: (err) => {
        clearTimeout(listenTimerRef.current)
        setMicState('idle') // never show fake listening on failure
        setLiveText('')
        setPermissionError(err.type || 'error')
      },
      onEnd: () => setMicState((s) => (s === 'listening' ? 'idle' : s)),
    })
    recognitionRef.current = controller
    if (!controller) {
      clearTimeout(listenTimerRef.current)
      setMicState('idle')
    }
  }

  const handleMicPress = () => {
    if (micState === 'listening') stopListening()
    else startListening()
  }

  // ---- text fallback ----
  const sendTyped = () => {
    const text = inputText.trim()
    if (!text) return
    setInputText('')
    handleUserUtterance(text)
  }

  const sendReviewedRecognized = () => {
    const text = (reviewText || '').trim()
    if (!text) return
    handleUserUtterance(text)
  }

  // ---- confirmation + save (only after explicit confirm; success AFTER persistence) ----
  const savingRef = useRef(false)
  const handleConfirmSave = async () => {
    const summary = (summaryDraft || pendingObservation?.summary || '').trim()
    if (!summary || savingRef.current) return // prevent duplicate submissions
    savingRef.current = true
    setMicState('processing')
    try {
      // persist + verify BEFORE any success feedback
      const { record } = await healthService.saveConfirmedObservation(updateData, {
        ...pendingObservation,
        summary,
        originalStatement: pendingObservation?.originalStatement || pendingObservation?.rawText || '',
        language,
      })
      setConfirming(false)
      setPendingObservation(null)
      setConvState(conversationService.CONVERSATION_STATES.SAVED)
      const savedText = conversationService.savedMessage(language)
      pushMessage({ id: nextMsgId(), role: 'assistant', text: savedText })
      setSavedToast('Saved to your health memory')
      speak(savedText)
      setTimeout(() => setSavedToast(null), 3500)
      return record
    } catch (_e) {
      // storage / persistence failure: honest error + recovery; never false success
      setConvState(conversationService.CONVERSATION_STATES.CONFIRMING)
      pushMessage({ id: nextMsgId(), role: 'assistant', text: "I couldn't save that just now. Please try again." })
      setSaveError('Could not save. Please try again.')
      setTimeout(() => setSaveError(null), 3500)
      return null
    } finally {
      savingRef.current = false
      setMicState('idle')
    }
  }

  const handleContinueConversation = () => {
    setConvState(conversationService.CONVERSATION_STATES.OPENING)
    pushMessage({ id: nextMsgId(), role: 'assistant', text: conversationService.openingMessage(language) })
    setConfirming(false)
  }

  const handleTryAgain = () => {
    // discard recognized text; let user retry (voice or type)
    setConfirming(false)
    setReviewText(null)
    setLiveText('')
    setConvState(conversationService.CONVERSATION_STATES.OPENING)
    setPendingObservation(null)
    setMicState('idle')
    pushMessage({ id: nextMsgId(), role: 'assistant', text: conversationService.openingMessage(language) })
  }

  const handleEndConversation = async () => {
    clearTimeout(listenTimerRef.current)
    stopListening()
    await stopSpeaking()
    setConfirming(false)
    setReviewText(null)
    setMicState('idle')
    pushMessage({ id: nextMsgId(), role: 'assistant', text: 'Conversation ended. Tap the microphone any time to start again.' })
  }

  const setLang = (code) => {
    setLanguage(code)
    setPreference('language', code)
  }

  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[2]
  const micDisabled = micState === 'processing' || micState === 'responding'

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.page}>
        {/* header: identity + controls */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Close">
            <ArrowLeft size={22} color={COLORS.charcoal} strokeWidth={2} />
          </Pressable>
          <View style={styles.identity}>
            <AwaazCareLogo variant="icon-only" size={24} />
            <View>
              <Text style={styles.assistantName}>{ASSISTANT_NAME}</Text>
              <Text style={styles.assistantSub}>Voice assistant</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            {speaking ? (
              <Pressable onPress={stopSpeaking} hitSlop={10} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Stop speaking">
                <VolumeX size={22} color={COLORS.deepForest} strokeWidth={2} />
              </Pressable>
            ) : null}
            <SignOutButton />
          </View>
        </View>

        {/* language */}
        <View style={styles.langBar}>
          <Text style={styles.langLabel}>Speaking in</Text>
          <View style={styles.langSwitch}>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                onPress={() => setLang(lang.code)}
                style={[styles.langOption, language === lang.code && styles.langOptionActive]}
                accessibilityRole="button"
                accessibilityLabel={lang.english}
              >
                <Text style={[styles.langOptionText, language === lang.code && styles.langOptionTextActive]}>{lang.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* honest capability banner */}
        <View style={styles.capabilityBanner}>
          <Text style={styles.capabilityText}>
            {recognitionSupported
              ? `Voice input available (${currentLang.english}). Nothing is saved until you confirm.`
              : 'Voice input isn’t supported on this device or browser. You can type your message instead. Nothing is saved until you confirm.'}
            {ttsSupported ? ' Spoken replies on.' : ' Spoken replies unavailable; text shown.'}
          </Text>
        </View>

        {/* conversation */}
        <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={styles.messagesContent} showsVerticalScrollIndicator={false}>
          {messages.map((m) => (
            <View key={m.id} style={[styles.bubbleWrap, m.role === 'user' ? styles.bubbleWrapUser : styles.bubbleWrapAssistant]}>
              <View style={[styles.bubble, m.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant]}>
                <Text style={[styles.bubbleText, m.role === 'user' && styles.bubbleTextUser]}>{m.text}</Text>
                {m.role === 'user' ? <View style={styles.bubbleLang}><Chip variant="default">{currentLang.label}</Chip></View> : null}
              </View>
            </View>
          ))}

          {micState === 'listening' || micState === 'processing' || micState === 'responding' ? (
            <View style={[styles.bubbleWrap, styles.bubbleWrapAssistant]}>
              <View style={[styles.bubble, styles.bubbleAssistant]}>
                <Text style={styles.bubbleText}>
                  {micState === 'listening' ? 'Listening…' : micState === 'processing' ? 'Processing…' : 'Responding…'}
                </Text>
                {micState === 'listening' && liveText ? <Text style={styles.liveText}>{liveText}</Text> : null}
              </View>
            </View>
          ) : null}
        </ScrollView>

        {/* permission / error feedback */}
        {permissionError ? <PermissionNotice type={permissionError} onUseText={() => setPermissionError(null)} /> : null}

        {/* recognized text review (not auto-saved) */}
        {reviewText != null ? (
          <Card padding={SPACING.md} style={styles.reviewCard}>
            <Text style={styles.reviewLabel}>We heard — check before continuing</Text>
            <TextInput
              style={styles.reviewInput}
              value={reviewText}
              onChangeText={setReviewText}
              multiline
              placeholder="Edit what we heard"
              placeholderTextColor={COLORS.textMuted}
            />
            <View style={styles.reviewActions}>
              <Button variant="secondary" fullWidth={false} onPress={handleTryAgain} style={styles.reviewBtn}>Try again</Button>
              <Button variant="primary" fullWidth={false} onPress={sendReviewedRecognized} style={styles.reviewBtn}>Continue</Button>
            </View>
          </Card>
        ) : null}

        {/* confirm health observation */}
        {confirming ? (
          <Card padding={SPACING.lg} style={styles.confirmCard}>
            <View style={styles.confirmHeader}>
              <HeartPulse size={20} color={COLORS.deepForest} strokeWidth={2} />
              <Text style={styles.confirmTitle}>Confirm what we heard</Text>
            </View>
            <Text style={styles.confirmBody}>Check this before saving to your health memory.</Text>

            {editingSummary ? (
              <TextInput style={styles.summaryInput} value={summaryDraft} onChangeText={setSummaryDraft} multiline placeholder="Edit summary" placeholderTextColor={COLORS.textMuted} />
            ) : (
              <Card padding={SPACING.md} style={styles.extracted}>
                <Text style={styles.extractedText}>{summaryDraft || pendingObservation?.summary}</Text>
                {pendingObservation?.originalStatement ? (
                  <View style={styles.originalBlock}>
                    <Text style={styles.originalLabel}>You said</Text>
                    <Text style={styles.originalText}>{pendingObservation.originalStatement}</Text>
                  </View>
                ) : null}
              </Card>
            )}

            <View style={styles.confirmActions}>
              <Button variant="primary" fullWidth onPress={handleConfirmSave} style={styles.confirmPrimary}>
                Confirm &amp; save
              </Button>
              <View style={styles.confirmRow}>
                <Button variant="secondary" fullWidth={false} onPress={() => setEditingSummary((e) => !e)} style={styles.confirmSecondary}>
                  {editingSummary ? 'Done' : 'Edit'}
                </Button>
                <Button variant="outline" fullWidth={false} onPress={handleTryAgain} style={styles.confirmSecondary}>Try again</Button>
              </View>
            </View>
          </Card>
        ) : null}

        {savedToast ? <View style={styles.toast}><Text style={styles.toastText}>{savedToast}</Text></View> : null}
        {saveError ? <View style={styles.notice}><Text style={styles.noticeText}>{saveError}</Text></View> : null}
        {convState === conversationService.CONVERSATION_STATES.SAVED && !confirming ? (
          <Button variant="secondary" fullWidth onPress={handleContinueConversation} style={styles.continueBtn}>Continue conversation</Button>
        ) : null}

        {/* mic + TTS controls + text fallback */}
        <View style={styles.bottom}>
          <View style={styles.micControls}>
            {micState === 'listening' ? (
              <Pressable onPress={stopListening} style={styles.secondaryMicBtn} accessibilityRole="button" accessibilityLabel="Stop listening">
                <Square size={18} color={COLORS.mutedTerracotta} strokeWidth={2} />
                <Text style={styles.secondaryMicText}>Stop</Text>
              </Pressable>
            ) : null}
            <MicButton state={micState} onPress={handleMicPress} size={width >= 1024 ? 104 : 88} />
            {speaking ? (
              <Pressable onPress={stopSpeaking} style={styles.secondaryMicBtn} accessibilityRole="button" accessibilityLabel="Stop speaking">
                <VolumeX size={18} color={COLORS.deepForest} strokeWidth={2} />
                <Text style={styles.secondaryMicText}>Stop</Text>
              </Pressable>
            ) : (
              <Pressable onPress={replayLast} disabled={!lastAssistantText || !ttsSupported} style={[styles.secondaryMicBtn, (!lastAssistantText || !ttsSupported) && styles.disabled]} accessibilityRole="button" accessibilityLabel="Replay last response">
                <RotateCcw size={18} color={COLORS.charcoalSoft} strokeWidth={2} />
                <Text style={styles.secondaryMicText}>Replay</Text>
              </Pressable>
            )}
          </View>

          {/* always-available text input fallback */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.textInput}
              placeholder="Type your message…"
              placeholderTextColor={COLORS.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={sendTyped}
              returnKeyType="send"
            />
            <Pressable onPress={sendTyped} disabled={!inputText.trim() || micDisabled} style={[styles.sendBtn, (!inputText.trim() || micDisabled) && styles.disabled]} accessibilityRole="button" accessibilityLabel="Send message">
              <Send size={20} color={COLORS.warmWhite} strokeWidth={2} />
            </Pressable>
          </View>

          <View style={styles.bottomActions}>
            {ttsSupported ? (
              <Pressable onPress={() => (speaking ? stopSpeaking() : replayLast())} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Voice output">
                <Volume2 size={18} color={COLORS.charcoalSoft} strokeWidth={2} />
              </Pressable>
            ) : null}
            <Pressable onPress={handleEndConversation} style={styles.endConv} accessibilityRole="button" accessibilityLabel="End conversation">
              <Text style={styles.endConvText}>End conversation</Text>
            </Pressable>
            <Pressable onPress={() => router.back()} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Close">
              <X size={20} color={COLORS.charcoalSoft} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

function PermissionNotice({ type, onUseText }) {
  const messages = {
    'permission-denied': 'Microphone permission was denied. You can type your message instead.',
    'not-allowed': 'Microphone permission was denied. You can type your message instead.',
    'service-not-allowed': 'Speech recognition is blocked. You can type your message instead.',
    'voice-unsupported': 'Voice input isn’t supported here. Please type your message.',
    'unsupported': 'Speech recognition isn’t supported here. Please type your message.',
    'no-speech': 'No speech was heard. Please try again or type your message.',
    'no-match': 'No speech was recognised. Please try again or type your message.',
    'audio-capture': 'No microphone was found. Please type your message.',
    'network': 'Speech recognition needs a network connection. Please type your message.',
    error: 'Something went wrong. Please try again or type your message.',
  }
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{messages[type] || messages.error}</Text>
      <Pressable onPress={onUseText} hitSlop={8}><Text style={styles.noticeAction}>Type instead</Text></Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.warmIvory },
  page: { flex: 1, padding: SPACING.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md, gap: SPACING.sm },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flex: 1 },
  assistantName: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal },
  assistantSub: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, color: COLORS.textMuted },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  langBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm, gap: SPACING.sm },
  langLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary },
  langSwitch: { flexDirection: 'row', backgroundColor: COLORS.softSageLight, borderRadius: RADIUS.full, padding: 4 },
  langOption: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: RADIUS.full },
  langOptionActive: { backgroundColor: COLORS.deepForest },
  langOptionText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoalSoft },
  langOptionTextActive: { color: COLORS.warmWhite, fontWeight: TYPOGRAPHY.weight.semibold },
  capabilityBanner: { backgroundColor: COLORS.softSageLight, borderRadius: RADIUS.md, padding: SPACING.sm, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.softSage },
  capabilityText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.xs * 1.5 },
  messages: { flex: 1, marginBottom: SPACING.sm },
  messagesContent: { paddingBottom: SPACING.md },
  bubbleWrap: { marginVertical: 5, maxWidth: '88%' },
  bubbleWrapAssistant: { alignSelf: 'flex-start' },
  bubbleWrapUser: { alignSelf: 'flex-end' },
  bubble: { borderRadius: RADIUS.lg, padding: SPACING.md },
  bubbleAssistant: { backgroundColor: COLORS.warmWhite, borderWidth: 1, borderColor: COLORS.softSage },
  bubbleUser: { backgroundColor: COLORS.deepForest },
  bubbleText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, lineHeight: TYPOGRAPHY.size.md * 1.55 },
  bubbleTextUser: { color: COLORS.warmWhite },
  bubbleLang: { marginTop: SPACING.sm },
  liveText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted, marginTop: SPACING.xs, fontStyle: 'italic' },
  notice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm, backgroundColor: COLORS.warningLight, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.mutedTerracotta },
  noticeText: { flex: 1, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.charcoal, lineHeight: TYPOGRAPHY.size.sm * 1.5 },
  noticeAction: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest },
  reviewCard: { marginBottom: SPACING.md, backgroundColor: COLORS.softSageLight },
  reviewLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest, marginBottom: SPACING.xs },
  reviewInput: { backgroundColor: COLORS.warmWhite, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.softSage, padding: SPACING.md, minHeight: 60, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, textAlignVertical: 'top', marginBottom: SPACING.md },
  reviewActions: { flexDirection: 'row', gap: SPACING.md, justifyContent: 'flex-end' },
  reviewBtn: { minHeight: 48, minWidth: 110 },
  confirmCard: { marginBottom: SPACING.md, backgroundColor: COLORS.softSageLight },
  confirmHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.xs },
  confirmTitle: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal },
  confirmBody: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, marginBottom: SPACING.md },
  extracted: { backgroundColor: COLORS.warmWhite, marginBottom: SPACING.md },
  extractedText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, lineHeight: TYPOGRAPHY.size.md * 1.5, marginBottom: SPACING.sm },
  originalBlock: { paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  originalLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, color: COLORS.textMuted, marginBottom: 2 },
  originalText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.sm * 1.5 },
  summaryInput: { backgroundColor: COLORS.warmWhite, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.softSage, padding: SPACING.md, minHeight: 70, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, textAlignVertical: 'top', marginBottom: SPACING.md },
  confirmActions: { gap: SPACING.sm },
  confirmPrimary: { minHeight: 52 },
  confirmRow: { flexDirection: 'row', gap: SPACING.md },
  confirmSecondary: { flex: 1, minHeight: 48 },
  toast: { backgroundColor: COLORS.successLight, borderColor: COLORS.deepForest, borderWidth: 1, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm },
  continueBtn: { marginBottom: SPACING.sm, minHeight: 48 },
  toastText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest, textAlign: 'center' },
  bottom: { paddingTop: SPACING.xs },
  micControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.lg, marginBottom: SPACING.md },
  secondaryMicBtn: { alignItems: 'center', justifyContent: 'center', minWidth: 64, paddingVertical: SPACING.sm },
  secondaryMicText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.charcoalSoft, marginTop: 4 },
  disabled: { opacity: 0.4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  textInput: { flex: 1, backgroundColor: COLORS.warmWhite, borderWidth: 1, borderColor: COLORS.softSage, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 12, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, minHeight: 48 },
  sendBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.deepForest, alignItems: 'center', justifyContent: 'center' },
  bottomActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.xs },
  endConv: { paddingVertical: 8, paddingHorizontal: SPACING.md },
  endConvText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.textMuted, textDecorationLine: 'underline' },
})
