import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter, Link } from 'expo-router'
import { useAuth } from '../src/contexts/AuthContext'
import Button from '../src/components/ui/Button'
import Card from '../src/components/ui/Card'
import AwaazCareLogo from '../src/components/brand/AwaazCareLogo'
import PasswordInput from '../src/components/ui/PasswordInput'
import { COLORS, SPACING, TYPOGRAPHY } from '../src/theme'

export default function LoginScreen() {
  const router = useRouter()
  const { login, loading } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleLogin = async () => {
    setError(null)
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    setSubmitting(true)
    try {
      const session = await login(email, password) // trims + normalises email; verifies hash
      router.replace(session.role === 'senior' ? '/(senior)/home' : '/(family)/dashboard')
    } catch (_e) {
      // honest, generic message; never reveal whether email exists
      setError('Incorrect email or password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const busy = loading || submitting

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.logoWrap}>
          <AwaazCareLogo variant="icon-with-wordmark" size={44} />
        </View>

        <Text style={styles.eyebrow}>Welcome back</Text>
        <Text style={styles.title}>Log in to AwaazCare</Text>
        <Text style={styles.subtitle}>Sign in with your own email and password.</Text>

        <Card padding={SPACING.lg} style={styles.formCard}>
          <Text style={styles.fieldLabel}>Email address</Text>
          <PasswordInput
            isPassword={false}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            returnKeyType="next"
          />

          <Text style={styles.fieldLabel}>Password</Text>
          <PasswordInput
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button variant="primary" fullWidth loading={busy} disabled={busy} onPress={handleLogin} style={styles.signInButton}>
            Log in
          </Button>

          <View style={styles.linksRow}>
            <Link href="/signup" style={styles.link}>
              <Text style={styles.linkText}>Create Account</Text>
            </Link>
          </View>
          {/* Forgot Password intentionally omitted: no functional recovery flow. */}
        </Card>

        <Text style={styles.footnote}>
          Local prototype authentication on this device. No backend secret or API key required.
        </Text>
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
  error: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.mutedTerracotta, marginBottom: SPACING.md, textAlign: 'center' },
  signInButton: { marginTop: SPACING.xs, minHeight: 56 },
  linksRow: { alignItems: 'center', marginTop: SPACING.md },
  link: { paddingVertical: 8 },
  linkText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest },
  footnote: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted, textAlign: 'center', lineHeight: TYPOGRAPHY.size.sm * 1.5, marginTop: SPACING.lg, maxWidth: 460, alignSelf: 'center' },
})
