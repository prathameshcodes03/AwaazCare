import { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View, Linking } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../src/theme'

export default function SeniorEmergencyScreen() {
  const { data, updateData } = useAuth()
  const contacts = data?.emergencyContacts || []
  const [confirmVisible, setConfirmVisible] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent

  const triggerEmergency = () => {
    setConfirmVisible(false)
    setStatus('sending')

    updateData((current) => ({
      ...current,
      emergencyLog: [
        ...(current?.emergencyLog || []),
        { id: `emg-${Date.now()}`, timestamp: new Date().toISOString(), simulated: true },
      ],
    }))

    setTimeout(() => setStatus('sent'), 1500)
  }

  return (
    <Screen>
      <PageHeader
        title="Emergency Assistance"
        subtitle="We're here. Help is on the way."
        showSignOut={false}
      />

      {status === 'sent' ? (
        <Card padding={SPACING.xl} style={styles.sentCard} border={false}>
          <Text style={styles.sentTitle}>Emergency alert sent</Text>
          <Text style={styles.sentBody}>
            In this prototype, a simulated alert has been sent to your trusted family contacts.
            No real call or message has been made.
          </Text>
          <Button variant="secondary" fullWidth onPress={() => setStatus('idle')} style={styles.sentButton}>
            Dismiss
          </Button>
        </Card>
      ) : null}

      {/* Large, clearly visible emergency action */}
      <Pressable
        onPress={() => setConfirmVisible(true)}
        disabled={status === 'sending'}
        style={[styles.emergencyButton, status === 'sending' && styles.emergencyDisabled]}
      >
        <View style={styles.emergencyInner}>
          <View style={styles.emergencyIcon}>
            <View style={styles.emergencyIconStem} />
          </View>
          <Text style={styles.emergencyButtonText}>
            {status === 'sending' ? 'Sending…' : 'EMERGENCY ASSISTANCE'}
          </Text>
          <Text style={styles.emergencySubtext}>
            {status === 'sending' ? 'Connecting your family' : 'Tap to ask for help'}
          </Text>
        </View>
      </Pressable>

      <Card padding={SPACING.lg} style={styles.noteCard}>
        <Text style={styles.noteTitle}>Simulated in this prototype</Text>
        <Text style={styles.noteText}>
          No real calls are placed. In a real emergency, please call emergency services on 112 or
          your local emergency number immediately.
        </Text>
      </Card>

      <Card padding={SPACING.lg} style={styles.contactsCard}>
        <Text style={styles.sectionTitle}>Trusted family contacts</Text>
        {contacts.map((c) => (
          <View key={c.id} style={styles.contactRow}>
            <View style={styles.contactBody}>
              <Text style={styles.contactName}>{c.name}</Text>
              <Text style={styles.contactMeta}>{c.relation}</Text>
              <Text style={styles.contactPhone}>{c.phone}</Text>
            </View>
            <View style={styles.contactDot} />
          </View>
        ))}
      </Card>

      {/* Confirmation before triggering simulated workflow */}
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setConfirmVisible(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Confirm emergency assistance</Text>
            <Text style={styles.modalBody}>
              This will send a simulated alert to your trusted family contacts. In a real
              emergency, please also call 112.
            </Text>
            <View style={styles.modalActions}>
              <Button variant="secondary" fullWidth={false} onPress={() => setConfirmVisible(false)} style={styles.modalButton}>
                Cancel
              </Button>
              <Button variant="danger" fullWidth={false} onPress={triggerEmergency} style={styles.modalButton}>
                Yes, trigger
              </Button>
            </View>
            <Button
              variant="outline"
              fullWidth
              onPress={() => Linking.openURL('tel:112')}
              style={styles.call112}
            >
              Call 112 (real emergency services)
            </Button>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  emergencyButton: {
    backgroundColor: COLORS.mutedTerracotta,
    borderRadius: RADIUS.xl,
    paddingVertical: 40,
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.lg,
    ...{
      shadowColor: COLORS.mutedTerracotta,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 8,
    },
  },
  emergencyDisabled: {
    opacity: 0.7,
  },
  emergencyInner: {
    alignItems: 'center',
  },
  emergencyIcon: {
    width: 32,
    height: 44,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: COLORS.warmWhite,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  emergencyIconStem: {
    width: 4,
    height: 14,
    backgroundColor: COLORS.warmWhite,
    marginTop: 8,
    borderRadius: 2,
  },
  emergencyButtonText: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.warmWhite,
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  emergencySubtext: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: 'rgba(255,255,255,0.9)',
    marginTop: SPACING.xs,
  },
  sentCard: {
    backgroundColor: COLORS.deepForest,
    marginBottom: SPACING.lg,
  },
  sentTitle: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.warmWhite,
    marginBottom: SPACING.sm,
  },
  sentBody: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: TYPOGRAPHY.size.md * 1.55,
    marginBottom: SPACING.lg,
  },
  sentButton: {
    backgroundColor: COLORS.warmWhite,
    borderWidth: 0,
  },
  noteCard: {
    backgroundColor: COLORS.warningLight,
    marginBottom: SPACING.lg,
  },
  noteTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.xs,
  },
  noteText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.size.sm * 1.5,
  },
  contactsCard: {},
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.md,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.softSage,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  contactBody: {
    flex: 1,
  },
  contactName: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.charcoal,
  },
  contactMeta: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
  },
  contactPhone: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.deepForest,
    marginTop: SPACING.xs,
  },
  contactDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.deepForest,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.warmWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 420,
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.2,
      shadowRadius: 24,
      elevation: 12,
    },
  },
  modalTitle: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.sm,
  },
  modalBody: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.size.md * 1.55,
    marginBottom: SPACING.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    justifyContent: 'flex-end',
  },
  modalButton: {
    minWidth: 120,
  },
  call112: {
    marginTop: SPACING.md,
    borderColor: COLORS.mutedTerracotta,
  },
})
