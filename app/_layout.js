import { StatusBar } from 'expo-status-bar'
import { Slot } from 'expo-router'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { AuthProvider } from '../src/contexts/AuthContext'
import { COLORS } from '../src/theme'

export default function RootLayout() {
  return (
    <AuthProvider>
      <SafeAreaProvider>
        <StatusBar
          style="dark"
          backgroundColor={COLORS.warmIvory}
        />
        <Slot />
      </SafeAreaProvider>
    </AuthProvider>
  )
}
