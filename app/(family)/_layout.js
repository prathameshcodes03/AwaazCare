import { useEffect } from 'react'
import { View, StyleSheet, useWindowDimensions } from 'react-native'
import { Slot, useRouter } from 'expo-router'
import { useAuth } from '../../src/contexts/AuthContext'
import DesktopShell from '../../src/components/layout/DesktopShell'
import FamilyTabBar from '../../src/components/layout/FamilyTabBar'
import { BREAKPOINT_DESKTOP, COLORS } from '../../src/theme'

export default function FamilyLayout() {
  const { session, loading } = useAuth()
  const router = useRouter()
  const { width } = useWindowDimensions()

  const authed = !loading && session && session.role === 'family'

  // Role guard: family only. Redirect signed-out / wrong-role users to login.
  useEffect(() => {
    if (!loading && !authed) {
      router.replace('/login')
    }
  }, [authed, loading, router])

  if (!authed) return null

  if (width >= BREAKPOINT_DESKTOP) {
    return (
      <DesktopShell role="family">
        <Slot />
      </DesktopShell>
    )
  }

  return (
    <View style={styles.shell}>
      <View style={styles.content}>
        <Slot />
      </View>
      <FamilyTabBar />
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
