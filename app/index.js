import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../src/contexts/AuthContext'
import AwaazCareLogo from '../src/components/brand/AwaazCareLogo'
import { COLORS, SPACING, TYPOGRAPHY } from '../src/theme'

export default function Index() {
  const { session, loading, onboarded } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (loading) return

    if (session) {
      router.replace(session.role === 'senior' ? '/(senior)/home' : '/(family)/dashboard')
      return
    }
    if (!onboarded) {
      router.replace('/onboarding')
      return
    }
    router.replace('/login')
  }, [session, loading, onboarded, router])

  return (
    <View style={styles.splash}>
      <View style={styles.logoBlock}>
        <AwaazCareLogo variant="icon-with-wordmark" size={64} />
      </View>
      <Text style={styles.tagline}>Your family&#39;s shared health memory</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.warmIvory },
  logoBlock: { marginBottom: SPACING.md },
  tagline: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.xs },
})
