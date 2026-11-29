import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, LANGUAGES, LANGUAGE_LABELS } from '../../src/theme'
import { formatRelative } from '../../src/utils/date'

// Sample multilingual phrases for the simulated demo
const DEMO_PHRASES = [
  { lang: 'mr', label: 'Marathi', text: 'आजी, तुमची अपॉइंटमेंट गुरुवारी सकाळी ११ वाजेला आहे.' },
  { lang: 'hi', label: 'Hindi', text: 'आजी, आपकी अपॉइंटमेंट गुरुवार सुबह ११ बजे है।' },
  { lang: 'en', label: 'English', text: 'Aai, your appointment is Thursday at 11 AM.' },
]

const TRANSLATIONS = {
  // simple simulated translation table for the demo
  'आजी, तुमची अपॉइंटमेंट गुरुवारी सकाळी ११ वाजेला आहे.':
    'Aai, your appointment is Thursday at 11 AM.',
  'आजी, आपकी अपॉइंटमेंट गुरुवार सुबह ११ बजे है।':
    'Aai, your appointment is Thursday at 11 AM.',
  'Aai, your appointment is Thursday at 11 AM.': 'Aai, your appointment is Thursday at 11 AM.',
}

let msgCounter = 1

export default function FamilyVoiceBridge() {
  const { data, session, updateData } = useAuth()
  const seniorName = data?.seniorProfile?.name?.split(' ')[0] || 'Lata'
  const messages = (data?.messages || []).slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

  const [sourceLang, setSourceLang] = useState('en')
  const [input, setInput] = useState('')
  const [translating, setTranslating] = useState(false)

  const sendMessage = () => {
    const text = input.trim()
    if (!text) return
    setTranslating(true)

    const original = text
    const translation =
      TRANSLATIONS[original] ||
      // simulated translation for arbitrary input
      original

    setTimeout(() => {
      const newMsg = {
        id: `vb-${Date.now()}-${msgCounter++}`,
        from: session?.name || 'Family',
        to: seniorName,
        text: original,
        translation,
        lang: sourceLang,
        timestamp: new Date().toISOString(),
        seniorLang: 'mr',
        seniorText: translation === original ? original : original, // simulated
      }

      updateData((current) => ({
        ...current,
        messages: [...(current?.messages || []), newMsg],
      }))
      setTranslating(false)
      setInput('')
    }, 1200)
  }

  return (
    <Screen>
      <PageHeader
        title="Family Voice Bridge"
        subtitle="Communicate across languages — simulated translation"
      />

      <Card padding={SPACING.md} style={styles.infoCard}>
        <Text style={styles.infoText}>
          Messages you send are shown to {seniorName} in their language. This prototype uses
          simulated multilingual translation — no real speech recognition is connected.
        </Text>
      </Card>

      {/* Conversation */}
      <Card padding={SPACING.lg} style={styles.threadCard}>
        <Text style={styles.sectionTitle}>Conversation</Text>
        <ScrollView style={styles.thread} showsVerticalScrollIndicator={false}>
          {messages.map((m) => (
            <View key={m.id} style={styles.messageRow}>
              <View style={styles.messageHeader}>
                <Text style={styles.messageFrom}>{m.from}</Text>
                <Chip variant="green">{LANGUAGE_LABELS[m.lang] || 'English'}</Chip>
              </View>
              <View style={styles.originalBlock}>
                <Text style={styles.originalLabel}>Original</Text>
                <Text style={styles.messageText}>{m.text}</Text>
              </View>
              {m.translation ? (
                <View style={styles.translationBlock}>
                  <Text style={styles.translationLabel}>Translation · simulated</Text>
                  <Text style={styles.translation}>{m.translation}</Text>
                </View>
              ) : null}
              <Text style={styles.messageTime}>{formatRelative(m.timestamp)}</Text>
            </View>
          ))}
        </ScrollView>
      </Card>

      {/* Composer */}
      <Card padding={SPACING.lg} style={styles.composerCard}>
        <Text style={styles.sectionTitle}>Send a message</Text>

        {/* demo phrases */}
        <View style={styles.demoRow}>
          {DEMO_PHRASES.map((p) => (
            <Pressable
              key={p.label}
              onPress={() => {
                setInput(p.text)
                setSourceLang(p.lang)
              }}
              style={styles.demoChip}
            >
              <Text style={styles.demoChipText}>{p.label} sample</Text>
            </Pressable>
          ))}
        </View>

        {/* source language */}
        <View style={styles.langSwitch}>
          {LANGUAGES.map((l) => (
            <Pressable
              key={l.code}
              onPress={() => setSourceLang(l.code)}
              style={[styles.langOption, sourceLang === l.code && styles.langOptionActive]}
            >
              <Text style={[styles.langOptionText, sourceLang === l.code && styles.langOptionTextActive]}>
                {l.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Type a message to send…"
          placeholderTextColor={COLORS.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
        />

        <Button variant="primary" fullWidth onPress={sendMessage} loading={translating} disabled={translating || !input.trim()}>
          Send message
        </Button>
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  infoCard: { marginBottom: SPACING.lg, backgroundColor: COLORS.softSageLight },
  infoText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.sm * 1.5 },
  threadCard: { marginBottom: SPACING.lg },
  sectionTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.md },
  thread: { maxHeight: 300 },
  messageRow: { borderTopWidth: 1, borderTopColor: COLORS.softSage, paddingVertical: SPACING.md },
  messageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  messageFrom: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal },
  messageText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, lineHeight: TYPOGRAPHY.size.md * 1.5 },
  originalBlock: { marginBottom: SPACING.xs },
  originalLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.textMuted, marginBottom: 2 },
  translationBlock: { marginTop: SPACING.xs, paddingTop: SPACING.xs, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  translationLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest, marginBottom: 2 },
  translation: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.deepForest },
  messageTime: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, color: COLORS.textMuted, marginTop: SPACING.xs },
  composerCard: {},
  demoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginBottom: SPACING.md },
  demoChip: { backgroundColor: COLORS.softSageLight, borderRadius: RADIUS.full, paddingVertical: 6, paddingHorizontal: 12, borderWidth: 1, borderColor: COLORS.softSage },
  demoChipText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.charcoalSoft },
  langSwitch: { flexDirection: 'row', backgroundColor: COLORS.softSageLight, borderRadius: RADIUS.full, padding: 4, marginBottom: SPACING.md, alignSelf: 'flex-start' },
  langOption: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: RADIUS.full },
  langOptionActive: { backgroundColor: COLORS.deepForest },
  langOptionText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoalSoft },
  langOptionTextActive: { color: COLORS.warmWhite, fontWeight: TYPOGRAPHY.weight.semibold },
  input: { backgroundColor: COLORS.warmWhite, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.softSage, padding: SPACING.md, minHeight: 70, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, textAlignVertical: 'top', marginBottom: SPACING.md },
})
