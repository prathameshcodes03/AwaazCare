import { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { LogOut } from 'lucide-react-native'
import { useAuth } from '../../contexts/AuthContext'
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../theme'
import Button from '../ui/Button'

// Sign-out with confirmation + success feedback.
//
// Root-cause fix for "Sign Out not working":
//  - clears session + persists null session (data preserved)
//  - navigates to /login (NOT to '/', avoiding route conflict + redirect loops)
//  - shows confirmation dialog + success toast
export default function SignOutButton({ variant = 'compact', label, onSignedOut }) {
  const { logout } = useAuth()
  const router = useRouter()
  const [confirmVisible, setConfirmVisible] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [toast, setToast] = useState(null)

  const doSignOut = async () => {
    setSigningOut(true)
    try {
      await logout() // clears session only; saved data is preserved
      setConfirmVisible(false)
      setToast('Signed out successfully')
      // brief feedback then go to login
      setTimeout(() => {
        setToast(null)
        if (onSignedOut) onSignedOut()
        router.replace('/login')
      }, 700)
    } catch (_e) {
      setToast('Could not sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  const trigger = (
    <Pressable onPress={() => setConfirmVisible(true)} hitSlop={10} activeOpacity={0.7}>
      <View style={[styles.trigger, variant === 'pill' && styles.pill]}>
        <LogOut size={variant === 'compact' ? 18 : 20} color={COLORS.charcoalSoft} strokeWidth={2} />
        <Text style={[styles.label, variant === 'pill' && styles.pillText]}>
          {label || 'Sign out'}
        </Text>
      </View>
    </Pressable>
  )

  return (
    <View>
      {trigger}

      {toast ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}

      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !signingOut && setConfirmVisible(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => !signingOut && setConfirmVisible(false)}>
          <Pressable style={styles.dialog} onPress={() => {}}>
            <View style={styles.dialogIcon}>
              <LogOut size={26} color={COLORS.mutedTerracotta} strokeWidth={2} />
            </View>
            <Text style={styles.dialogTitle}>Are you sure you want to sign out?</Text>
            <Text style={styles.dialogBody}>
              Your saved health records, medicines, appointments and family messages remain safe on this device.
            </Text>
            <View style={styles.dialogActions}>
              <Button
                variant="secondary"
                fullWidth={false}
                disabled={signingOut}
                onPress={() => setConfirmVisible(false)}
                style={styles.dialogButton}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                fullWidth={false}
                loading={signingOut}
                disabled={signingOut}
                onPress={doSignOut}
                style={styles.dialogButton}
              >
                Sign Out
              </Button>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  pill: {
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.softSage,
    backgroundColor: COLORS.warmWhite,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.charcoalSoft,
  },
  pillText: {
    fontSize: TYPOGRAPHY.size.md,
  },
  toast: {
    position: 'absolute',
    top: 44,
    right: 0,
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.deepForest,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    zIndex: 50,
  },
  toastText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.deepForest,
  },
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  dialog: {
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
  dialogIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  dialogTitle: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.sm,
  },
  dialogBody: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.size.md * 1.55,
    marginBottom: SPACING.lg,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    justifyContent: 'flex-end',
  },
  dialogButton: {
    minWidth: 110,
  },
})
