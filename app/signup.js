import { useState } from 'react'
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, Link } from 'expo-router'
import { useAuth } from '../src/contexts/AuthContext'
import Button from '../src/components/ui/Button'
import Card from '../src/components/ui/Card'
import AwaazCareLogo from '../src/components/brand/AwaazCareLogo'
import PasswordInput from '../src/components/ui/PasswordInput'
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../src/theme'

const ROLES = [
  { key: 'senior', title: 'Senior Citizen', subtitle: 'Simple, voice-first access' },
  { key: 'family', title: 'Family / Monitoring', subtitle: 'Caregiver dashboard for a linked senior' },
]

export default function SignUpScreen() {
  const router = useRouter()
  const { register } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState(null)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleCreate = async () => {
    setError(null)
    setSuccess(null)
    setErrors({})
    setSubmitting(true)
    try {
      await register({ name, email, password, confirmPassword, role })
      setSuccess('Account created! You can now log in.')
      setTimeout(() => router.replace('/login'), 900)
    } catch (e) {
      const fieldErrors = e.fieldErrors || {}
      setErrors(fieldErrors)
      const first = Object.values(fieldErrors)[0]
      setError(e.type === 'email-taken' ? fieldErrors.email : (first || 'Could not create your account. Please check your details.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.logoWrap}>
          <AwaazCareLogo variant="icon-with-wordmark" size={40} />
        </View>

        <Text style={styles.eyebrow}>Create account</Text>
        <Text style={styles.title}>Join AwaazCare</Text>
        <Text style={styles.subtitle}>Register with your own email and password.</Text>

        <Card padding={SPACING.lg} style={styles.formCard}>
          {/* Full name */}
          <Text style={styles.fieldLabel}>Full name</Text>
          <TextInput style={[styles.input, errors.name && styles.inputError]} value={name} onChangeText={setName} placeholder="Your full name" placeholderTextColor={COLORS.textMuted} autoCapitalize="words" />
          {errors.name ? <Text style={styles.fieldError}>{errors.name}</Text> : null}

          {/* Email */}
          <Text style={styles.fieldLabel}>Email address</Text>
          <TextInput style={[styles.input, errors.email && styles.inputError]} value={email} onChangeText={(t) => setEmail(t.trim())} placeholder="you@gmail.com" placeholderTextColor={COLORS.textMuted} autoCapitalize="none" keyboardType="email-address" />
          <Text style={styles.hint}>Gmail addresses ending in @gmail.com are accepted, as is any valid email.</Text>
          {errors.email ? <Text style={styles.fieldError}>{errors.email}</Text> : null}

          {/* Password */}
          <Text style={styles.fieldLabel}>Password</Text>
          <PasswordInput value={password} onChangeText={setPassword} placeholder="At least 8 characters" isPassword />
          {errors.password ? <Text style={styles.fieldError}>{errors.password}</Text> : null}

          {/* Confirm password */}
          <Text style={styles.fieldLabel}>Confirm password</Text>
          <PasswordInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Re-enter password" isPassword />
          {errors.confirmPassword ? <Text style={styles.fieldError}>{errors.confirmPassword}</Text> : null}

          {/* Role selection */}
          <Text style={styles.fieldLabel}>I am a…</Text>
          <View style={styles.roleGrid}>
            {ROLES.map((r) => {
              const selected = role === r.key
              return (
                <TouchableOpacity key={r.key} onPress={() => setRole(r.key)} style={[styles.roleCard, selected && styles.roleCardSelected]} activeOpacity={0.85} accessibilityRole="button">
                  <Text style={[styles.roleTitle, selected && styles.roleTitleSelected]}>{r.title}</Text>
                  <Text style={styles.roleSubtitle}>{r.subtitle}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
          {errors.role ? <Text style={styles.fieldError}>{errors.role}</Text> : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {success ? <Text style={styles.success}>{success}</Text> : null}

          <Button variant="primary" fullWidth loading={submitting} disabled={submitting} onPress={handleCreate} style={styles.createButton}>
            Create Account
          </Button>

          <View style={styles.linksRow}>
            <Text style={styles.linkPrefix}>Already have an account? </Text>
            <Link href="/login" style={styles.link}>
              <Text style={styles.linkText}>Log in</Text>
            </Link>
          </View>
        </Card>

        <Text style={styles.footnote}>Local prototype authentication. Passwords are hashed, never stored in plain text. Not production-grade security.</Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.warmIvory },
  scroll: { flexGrow: 1, padding: SPACING.lg, paddingBottom: SPACING.xxl, alignItems: 'stretch' },
  logoWrap: { alignItems: 'flex-start', marginBottom: SPACING.lg },
  eyebrow: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: SPACING.sm },
  title: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.xxxl, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.xs },
  subtitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, marginBottom: SPACING.lg, lineHeight: TYPOGRAPHY.size.md * 1.5 },
  formCard: { maxWidth: 460, alignSelf: 'center', width: '100%' },
  fieldLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoalSoft, marginBottom: SPACING.xs },
  input: { width: '100%', backgroundColor: COLORS.warmWhite, borderWidth: 1, borderColor: COLORS.softSage, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 15, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, marginBottom: SPACING.xs, minHeight: 50 },
  inputError: { borderColor: COLORS.mutedTerracotta },
  hint: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, color: COLORS.textMuted, marginBottom: SPACING.md },
  fieldError: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.mutedTerracotta, marginBottom: SPACING.md },
  roleGrid: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md, marginTop: SPACING.xs },
  roleCard: { flex: 1, backgroundColor: COLORS.warmWhite, borderWidth: 1, borderColor: COLORS.softSage, borderRadius: RADIUS.md, padding: SPACING.md, minHeight: 90 },
  roleCardSelected: { borderColor: COLORS.deepForest, backgroundColor: COLORS.successLight },
  roleTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: 4 },
  roleTitleSelected: { color: COLORS.deepForest },
  roleSubtitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.xs, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.xs * 1.5 },
  error: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.mutedTerracotta, marginBottom: SPACING.md, textAlign: 'center' },
  success: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.deepForest, marginBottom: SPACING.md, textAlign: 'center', fontWeight: TYPOGRAPHY.weight.semibold },
  createButton: { minHeight: 56 },
  linksRow: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.md, flexWrap: 'wrap' },
  linkPrefix: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary },
  link: { paddingVertical: 2 },
  linkText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest },
  footnote: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted, textAlign: 'center', lineHeight: TYPOGRAPHY.size.sm * 1.5, marginTop: SPACING.lg, maxWidth: 460, alignSelf: 'center' },
})
