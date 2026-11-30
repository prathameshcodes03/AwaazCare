import { StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Avatar from '../../src/components/ui/Avatar'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, TYPOGRAPHY, LANGUAGE_LABELS } from '../../src/theme'

function Field({ label, value }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value || '—'}</Text>
    </View>
  )
}

export default function SeniorProfileScreen() {
  const { data } = useAuth()
  const senior = data?.seniorProfile || {}
  const family = data?.familyMembers || []
  const meds = data?.medicines || []
  const contacts = data?.emergencyContacts || []

  return (
    <Screen>
      <PageHeader title="Senior Profile" subtitle="Relevant personal and care information" />

      <Card padding={SPACING.lg} style={styles.profileCard}>
        <View style={styles.profileRow}>
          <Avatar name={senior.name || 'Senior'} size={64} color={COLORS.deepForest} />
          <View style={styles.profileBody}>
            <Text style={styles.seniorName}>{senior.name}</Text>
            <Text style={styles.seniorMeta}>{senior.age ? `${senior.age} years` : ''}</Text>
          </View>
        </View>
      </Card>

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Personal</Text>
        <Field label="Preferred language" value={LANGUAGE_LABELS[senior.preferredLanguage] || 'English'} />
        <Field label="Address" value={senior.address} />
        <Field label="Blood group" value={senior.bloodGroup} />
      </Card>

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Care information</Text>
        <Field label="Primary doctor" value={senior.doctor} />
        <Field label="Doctor's contact" value={senior.doctorPhone} />
        <Field label="Medical conditions" value={(senior.medicalConditions || []).join(', ')} />
        <Field label="Allergies" value={(senior.allergies || []).join(', ')} />
      </Card>

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Medicines ({meds.length})</Text>
        {meds.map((m) => (
          <View key={m.id} style={styles.medRow}>
            <Text style={styles.medName}>{m.name} • {m.dosage}</Text>
            <Text style={styles.medMeta}>{m.timings.join(', ')}</Text>
          </View>
        ))}
      </Card>

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Care preferences</Text>
        <Field label="Communication preference" value="Voice-first check-ins, confirm before saving" />
        <Field label="Language" value={LANGUAGE_LABELS[senior.preferredLanguage] || 'English'} />
        <Field label="Information sharing" value="Authorised family members only" />
        <Field label="Emergency sharing" value="Alert trusted contacts on request" />
      </Card>

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Family Care Circle</Text>
        {family.map((m) => (
          <View key={m.id} style={styles.memberRow}>
            <Avatar name={m.name} size={38} color={m.color || COLORS.deepForest} />
            <View style={styles.memberBody}>
              <Text style={styles.memberName}>{m.name}</Text>
              <Text style={styles.memberRelation}>{m.relation}</Text>
            </View>
            <Chip variant="green">Authorised</Chip>
          </View>
        ))}
      </Card>

      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency contacts</Text>
        {contacts.map((c) => (
          <View key={c.id} style={styles.memberRow}>
            <View style={styles.memberBody}>
              <Text style={styles.memberName}>{c.name} • {c.relation}</Text>
              <Text style={styles.memberRelation}>{c.phone}</Text>
            </View>
          </View>
        ))}
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  profileCard: { marginBottom: SPACING.lg },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  profileBody: { flex: 1 },
  seniorName: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.xxl, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal },
  seniorMeta: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, marginTop: 2 },
  section: { marginBottom: SPACING.lg },
  sectionTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.md },
  field: { paddingVertical: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  fieldLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted, marginBottom: 2 },
  fieldValue: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, lineHeight: TYPOGRAPHY.size.md * 1.5 },
  medRow: { paddingVertical: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  medName: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal },
  medMeta: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, marginTop: 2 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  memberBody: { flex: 1 },
  memberName: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal },
  memberRelation: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
})
