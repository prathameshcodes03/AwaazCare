import { StyleSheet, Text, View, ScrollView } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../src/contexts/AuthContext'
import Button from '../src/components/ui/Button'
import AwaazCareLogo from '../src/components/brand/AwaazCareLogo'
import { COLORS, SPACING, TYPOGRAPHY } from '../src/theme'

export default function OnboardingScreen() {
  const router = useRouter()
  const { markOnboarded } = useAuth()

  const finish = () => {
    markOnboarded()
    router.replace('/login')
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.brand}>
          <AwaazCareLogo variant="icon-with-wordmark" size={44} />
        </View>

        <Text style={styles.eyebrow}>Welcome</Text>
        <Text style={styles.title}>Your family&#39;s shared health memory</Text>
        <Text style={styles.body}>
          A calm, voice-first place for seniors to share how they&#39;re feeling in Marathi, Hindi or
          English — and for their family to stay connected and care together.
        </Text>

        <View style={styles.points}>
          {[
            { title: 'Speak naturally', body: 'No typing. Confirm what we heard before anything is saved.' },
            { title: 'Keep everything in one place', body: 'Health updates, medicines and appointments, shared with authorised family.' },
            { title: 'Private by design', body: 'Everything stays on this device. Nothing is shared without confirmation.' },
          ].map((p, i) => (
            <View key={p.title} style={styles.point}>
              <View style={styles.pointNumber}>
                <Text style={styles.pointNumberText}>{i + 1}</Text>
              </View>
              <View style={styles.pointBody}>
                <Text style={styles.pointTitle}>{p.title}</Text>
                <Text style={styles.pointText}>{p.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Button variant="primary" fullWidth onPress={finish} style={styles.cta}>
            Get started
          </Button>
          <Text style={styles.footnote}>This is a prototype with realistic demo data. No external accounts needed.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.warmIvory },
  scroll: { flexGrow: 1, padding: SPACING.lg, paddingBottom: SPACING.xxl },
  brand: { marginBottom: SPACING.xl },
  eyebrow: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: SPACING.sm },
  title: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.xxxl, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, lineHeight: TYPOGRAPHY.size.xxxl * 1.2, marginBottom: SPACING.md },
  body: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.lg * 1.55, marginBottom: SPACING.xl },
  points: { gap: SPACING.lg, marginBottom: SPACING.xl },
  point: { flexDirection: 'row', gap: SPACING.md },
  pointNumber: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.softSage, alignItems: 'center', justifyContent: 'center' },
  pointNumberText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.deepForest },
  pointBody: { flex: 1 },
  pointTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal, marginBottom: 2 },
  pointText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.md * 1.5 },
  footer: { marginTop: 'auto' },
  cta: { marginBottom: SPACING.md },
  footnote: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted, textAlign: 'center', lineHeight: TYPOGRAPHY.size.sm * 1.5 },
})
