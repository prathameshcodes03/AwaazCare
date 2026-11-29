import { useEffect } from 'react'
import { View, StyleSheet, useWindowDimensions } from 'react-native'
import { Slot, useRouter } from 'expo-router'
import { useAuth } from '../../src/contexts/AuthContext'
import DesktopShell from '../../src/components/layout/DesktopShell'
import SeniorTabBar from '../../src/components/layout/SeniorTabBar'
import { BREAKPOINT_DESKTOP, COLORS } from '../../src/theme'

export default function SeniorLayout() {
  const { session, loading } = useAuth()
  const router = useRouter()
  const { width } = useWindowDimensions()

  const authed = !loading && session && session.role === 'senior'

  // Role guard: seniors only. Redirect signed-out / wrong-role users to login.
  // We redirect to /login (never back to '/') to avoid re-trigger loops.
  useEffect(() => {
    if (!loading && !authed) {
      router.replace('/login')
    }
  }, [authed, loading, router])

  if (!authed) return null

  if (width >= BREAKPOINT_DESKTOP) {
    return (
      <DesktopShell role="senior">
        <Slot />
      </DesktopShell>
    )
  }

  return (
    <View style={styles.shell}>
      <View style={styles.content}>
        <Slot />
      </View>
      <SeniorTabBar />
    </View>
  )
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: COLORS.warmIvory,
  },
  content: {
    flex: 1,
    paddingBottom: 78,
  },
})
