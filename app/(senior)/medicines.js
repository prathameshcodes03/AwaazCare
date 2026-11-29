import { StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, TYPOGRAPHY } from '../../src/theme'
import { getNextMedicine } from '../../src/utils/medicine'

const todayKey = () => new Date().toISOString().slice(0, 10)

export default function SeniorMedicinesScreen() {
  const { data, updateData } = useAuth()
  const medicines = data?.medicines || []
  const key = todayKey()
  const nextMedicine = getNextMedicine(medicines)

  const setTaken = (id, taken) => {
    updateData((current) => ({
      ...current,
      medicines: (current?.medicines || []).map((m) =>
        m.id === id
          ? { ...m, taken: { ...m.taken, [key]: taken } }
          : m
      ),
    }))
  }

  return (
    <Screen>
      <PageHeader
        title="Medicines"
        subtitle="Your daily schedule — tap to record when you've taken it"
      />

      {nextMedicine ? (
        <Card padding={SPACING.lg} style={styles.nextCard} border={false}>
          <Text style={styles.nextLabel}>Next scheduled medicine</Text>
          <Text style={styles.nextName}>{nextMedicine.medicine} • {nextMedicine.dosage}</Text>
          <Text style={styles.nextMeta}>{nextMedicine.timing} · {nextMedicine.when}</Text>
        </Card>
      ) : null}

      {medicines.map((med) => {
        const isTaken = !!med.taken?.[key]
        return (
          <Card key={med.id} padding={SPACING.lg} style={styles.medCard}>
            <View style={styles.medHeader}>
              <View style={styles.medTitleWrap}>
                <Text style={styles.medName}>{med.name}</Text>
                <Text style={styles.medDosage}>{med.dosage}</Text>
              </View>
              {isTaken ? <Chip variant="green">Taken today</Chip> : <Chip variant="terracotta">Not taken yet</Chip>}
            </View>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Timings</Text>
              <View style={styles.rowTags}>
                {med.timings.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </View>
            </View>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Instructions</Text>
              <Text style={styles.rowValue}>{med.instructions}</Text>
            </View>

            <View style={styles.actionRow}>
              <Button
                variant={isTaken ? 'secondary' : 'primary'}
                fullWidth={false}
                onPress={() => setTaken(med.id, true)}
                style={styles.actionButton}
              >
                {isTaken ? 'Taken ✓' : 'Taken'}
              </Button>
              <Button
                variant={isTaken ? 'primary' : 'secondary'}
                fullWidth={false}
                onPress={() => setTaken(med.id, false)}
                style={styles.actionButton}
              >
                {isTaken ? 'Mark not taken' : 'Not Taken'}
              </Button>
            </View>
          </Card>
        )
      })}

      <Card padding={SPACING.md} style={styles.noteCard}>
        <Text style={styles.noteTitle}>Remember</Text>
        <Text style={styles.noteText}>
          These are sample records. Always follow your doctor&#39;s advice before changing any
          medicine or dosage.
        </Text>
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  nextCard: {
    backgroundColor: COLORS.deepForest,
    marginBottom: SPACING.lg,
  },
  nextLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: SPACING.xs,
  },
  nextName: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.warmWhite,
  },
  nextMeta: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: 'rgba(255,255,255,0.85)',
    marginTop: SPACING.xs,
  },
  medCard: {
    marginBottom: SPACING.md,
  },
  medHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  medTitleWrap: {
    flex: 1,
  },
  medName: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
  },
  medDosage: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.deepForest,
    fontWeight: TYPOGRAPHY.weight.semibold,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  rowLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textMuted,
    width: 84,
  },
  rowTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    flex: 1,
  },
  rowValue: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: TYPOGRAPHY.size.md * 1.5,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  actionButton: {
    flex: 1,
    minHeight: 56,
  },
  noteCard: {
    backgroundColor: COLORS.softSageLight,
    marginTop: SPACING.sm,
  },
  noteTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.xs,
  },
  noteText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.size.sm * 1.5,
  },
})
