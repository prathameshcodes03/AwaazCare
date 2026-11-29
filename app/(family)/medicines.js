import { StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, TYPOGRAPHY } from '../../src/theme'

const todayKey = () => new Date().toISOString().slice(0, 10)

export default function FamilyMedicinesScreen() {
  const { data } = useAuth()
  const medicines = data?.medicines || []
  const seniorName = data?.seniorProfile?.name?.split(' ')[0] || 'your senior'
  const key = todayKey()

  const takenCount = medicines.filter((m) => m.taken?.[key]).length

  return (
    <Screen>
      <PageHeader
        title="Medicines"
        subtitle={`${seniorName}'s schedule and confirmation status`}
      />

      {/* Summary */}
      <Card padding={SPACING.lg} style={styles.summary}>
        <View>
          <Text style={styles.summaryValue}>
            {takenCount}/{medicines.length}
          </Text>
          <Text style={styles.summaryLabel}>medicines confirmed taken today</Text>
        </View>
      </Card>

      {medicines.map((med) => {
        const isTaken = !!med.taken?.[key]
        return (
          <Card key={med.id} padding={SPACING.lg} style={styles.medCard}>
            <View style={styles.medHeader}>
              <View style={styles.medTitleWrap}>
                <Text style={styles.medName}>{med.name}</Text>
                <Text style={styles.medDosage}>{med.dosage}</Text>
              </View>
              {isTaken ? <Chip variant="green">Taken today</Chip> : <Chip variant="terracotta">Pending</Chip>}
            </View>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Timings</Text>
              <View style={styles.rowTags}>
                {med.timings.map((t) => <Chip key={t}>{t}</Chip>)}
              </View>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Instructions</Text>
              <Text style={styles.rowValue}>{med.instructions}</Text>
            </View>
          </Card>
        )
      })}

      <Card padding={SPACING.md} style={styles.noteCard}>
        <Text style={styles.noteText}>
          Confirmations are updated by {seniorName} when taking medication. Review with your
          doctor before making any changes to prescriptions.
        </Text>
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  summary: {
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.softSageLight,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryValue: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.deepForest,
  },
  summaryLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  medCard: { marginBottom: SPACING.md },
  medHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm, marginBottom: SPACING.md },
  medTitleWrap: { flex: 1 },
  medName: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.xl, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal },
  medDosage: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.deepForest, fontWeight: TYPOGRAPHY.weight.semibold, marginTop: 2 },
  row: { flexDirection: 'row', marginBottom: SPACING.sm, gap: SPACING.md },
  rowLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.textMuted, width: 84 },
  rowTags: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, flex: 1 },
  rowValue: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, flex: 1, lineHeight: TYPOGRAPHY.size.md * 1.5 },
  noteCard: { backgroundColor: COLORS.softSageLight, marginTop: SPACING.sm },
  noteText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.sm * 1.5 },
})
