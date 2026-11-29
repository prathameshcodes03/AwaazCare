import { StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Avatar from '../../src/components/ui/Avatar'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import SignOutButton from '../../src/components/layout/SignOutButton'
import { COLORS, SPACING, TYPOGRAPHY } from '../../src/theme'

// Family tab ("Family") — the family Care Circle.
// Members + role-specific tools. Core screens remain; this ties them together.
export default function FamilyCircleScreen() {
  const { data } = useAuth()
  const router = useRouter()
  const members = data?.familyMembers || []
  const seniorName = data?.seniorProfile?.name || 'your senior'

  return (
    <Screen>
      <PageHeader title="Family" subtitle={`Authorised circle for ${seniorName}`} right={<SignOutButton />} />

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Family Care Circle</Text>
        {members.map((m) => (
          <View key={m.id} style={styles.memberRow}>
            <Avatar name={m.name} size={44} color={m.color || COLORS.deepForest} />
            <View style={styles.memberBody}>
              <Text style={styles.memberName}>{m.name}</Text>
              <Text style={styles.memberRelation}>{m.relation}</Text>
            </View>
            <Chip variant="green">Authorised</Chip>
          </View>
        ))}
      </Card>

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Coordinate care</Text>
        <View style={styles.actions}>
          <Button variant="secondary" fullWidth onPress={() => router.push('/(family)/voice-bridge')} style={styles.action}>Family Voice Bridge</Button>
          <Button variant="secondary" fullWidth onPress={() => router.push('/(family)/care-tasks')} style={styles.action}>Care Tasks</Button>
          <Button variant="secondary" fullWidth onPress={() => router.push('/(family)/senior-profile')} style={styles.action}>Senior Profile</Button>
        </View>
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  section: { marginBottom: SPACING.lg },
  sectionTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.md },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  memberBody: { flex: 1 },
  memberName: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal },
  memberRelation: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  actions: { gap: SPACING.sm },
  action: { minHeight: 52 },
})
