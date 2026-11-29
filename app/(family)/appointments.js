import { StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../src/theme'
import { formatDateTime } from '../../src/utils/date'

export default function FamilyAppointmentsScreen() {
  const { data, updateData } = useAuth()
  const appointments = data?.appointments || []
  const seniorName = data?.seniorProfile?.name?.split(' ')[0] || 'your senior'

  const upcoming = appointments
    .filter((a) => a.status === 'Upcoming')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
  const history = appointments
    .filter((a) => a.status !== 'Upcoming')
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const setStatus = (id, status) => {
    updateData((current) => ({
      ...current,
      appointments: current.appointments.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
    }))
  }

  return (
    <Screen>
      <PageHeader
        title="Appointments"
        subtitle={`Manage ${seniorName}'s appointments`}
      />

      <Text style={styles.sectionTitle}>Upcoming</Text>
      {upcoming.length === 0 ? (
        <Card padding={SPACING.lg} style={styles.empty}>
          <Text style={styles.emptyText}>No upcoming appointments.</Text>
        </Card>
      ) : (
        upcoming.map((apt) => (
          <Card key={apt.id} padding={SPACING.lg} style={styles.aptCard}>
            <View style={styles.aptTop}>
              <View style={styles.aptInfo}>
                <Text style={styles.doctorName}>{apt.doctor}</Text>
                <Text style={styles.specialty}>{apt.specialty}</Text>
              </View>
              <Chip variant="green">{apt.type}</Chip>
            </View>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Date</Text>
                <Text style={styles.metaValue}>{formatDateTime(apt.date)}</Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Time</Text>
                <Text style={styles.metaValue}>{apt.time}</Text>
              </View>
            </View>
            {apt.notes ? <Text style={styles.notes}>{apt.notes}</Text> : null}
            <View style={styles.actionRow}>
              <Button
                variant="secondary"
                fullWidth={false}
                onPress={() => setStatus(apt.id, 'Completed')}
                style={styles.actionButton}
              >
                Mark completed
              </Button>
              <Button
                variant="outline"
                fullWidth={false}
                onPress={() => setStatus(apt.id, 'Cancelled')}
                style={styles.actionButton}
              >
                Cancel
              </Button>
            </View>
            {apt.confirmedBySenior ? <Chip variant="green" style={styles.seniorConfirmed}>Confirmed by {seniorName}</Chip> : null}
          </Card>
        ))
      )}

      <Text style={[styles.sectionTitle, styles.historyTitle]}>Appointment history</Text>
      {history.map((apt) => (
        <Card key={apt.id} padding={SPACING.md} style={styles.historyCard}>
          <View style={styles.historyTop}>
            <Text style={styles.historyDoctor}>{apt.doctor}</Text>
            <Chip>{apt.status}</Chip>
          </View>
          <Text style={styles.historyMeta}>{apt.specialty} • {formatDateTime(apt.date)} • {apt.time}</Text>
          {apt.notes ? <Text style={styles.notes}>{apt.notes}</Text> : null}
        </Card>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  sectionTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.md },
  historyTitle: { marginTop: SPACING.xl },
  aptCard: { marginBottom: SPACING.md },
  aptTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm, marginBottom: SPACING.md },
  aptInfo: { flex: 1 },
  doctorName: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.xl, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal },
  specialty: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, marginTop: 2 },
  metaRow: { flexDirection: 'row', gap: SPACING.lg, marginBottom: SPACING.md },
  metaItem: { flex: 1, backgroundColor: COLORS.softSageLight, borderRadius: RADIUS.md, padding: SPACING.md },
  metaLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted, marginBottom: SPACING.xs },
  metaValue: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal },
  notes: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, marginBottom: SPACING.md, lineHeight: TYPOGRAPHY.size.sm * 1.5 },
  actionRow: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.xs },
  actionButton: { flex: 1, minHeight: 52 },
  seniorConfirmed: { marginTop: SPACING.md, alignSelf: 'flex-start' },
  historyCard: { marginBottom: SPACING.md },
  historyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs, gap: SPACING.sm },
  historyDoctor: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal },
  historyMeta: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  empty: { marginBottom: SPACING.md },
  emptyText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary },
})
