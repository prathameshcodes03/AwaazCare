import { StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Chip from '../../src/components/ui/Chip'
import Avatar from '../../src/components/ui/Avatar'
import PageHeader from '../../src/components/layout/PageHeader'
import SignOutButton from '../../src/components/layout/SignOutButton'
import { COLORS, SPACING, TYPOGRAPHY } from '../../src/theme'
import { formatDateTime, formatRelative, sortByDateDesc } from '../../src/utils/date'
import { useResponsive } from '../../src/utils/responsive'

export default function FamilyDashboard() {
  const { session, data } = useAuth()
  const r = useResponsive()
  const router = useRouter()

  const senior = data?.seniorProfile || {}
  const observations = sortByDateDesc(data?.healthObservations || [])
  const latestUpdate = observations[0]
  const upcoming = (data?.appointments || [])
    .filter((a) => a.status === 'Upcoming')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
  const nextAppointment = upcoming[0]
  const pendingTask = (data?.careTasks || []).find((t) => t.status !== 'done')
  const familyUserName = session?.name?.split(' ')[0] || 'there'

  const checkInStatus = latestUpdate
    ? { label: 'Checked in', tone: 'green', detail: `Last check-in ${formatRelative(latestUpdate.date)}` }
    : { label: 'No check-in yet', tone: 'terracotta', detail: 'Waiting for a health update' }

  return (
    <Screen>
      <PageHeader
        title={`Welcome, ${familyUserName}`}
        subtitle="Everything that matters about your loved one, at a glance."
        right={<SignOutButton />}
      />

      {/* Senior's profile + greeting */}
      <Card padding={SPACING.lg} style={styles.profileCard}>
        <View style={styles.profileRow}>
          <Avatar name={senior.name || 'Senior'} size={56} color={COLORS.deepForest} />
          <View style={styles.profileBody}>
            <Text style={styles.seniorName}>{senior.name || 'Your senior'}</Text>
            <Text style={styles.seniorMeta}>
              {senior.age ? `${senior.age} years` : ''}
              {senior.doctor ? ` • ${senior.doctor}` : ''}
            </Text>
            <View style={styles.profileChips}>
              <Chip variant="green">Family access</Chip>
              <Chip>Updated {latestUpdate ? formatRelative(latestUpdate.date) : 'today'}</Chip>
            </View>
          </View>
        </View>
      </Card>

      {/* The most important daily information — restrained, no clutter */}
      <View style={styles.grid}>
        {/* Latest relevant health update */}
        <Card padding={SPACING.lg} style={[styles.gridCard, { flexBasis: r.cardBasis, minWidth: r.isMobile ? '100%' : 240 }]}>
          <Text style={styles.cardLabel}>Latest health update</Text>
          {latestUpdate ? (
            <>
              <Text style={styles.cardValue} numberOfLines={4}>{latestUpdate.summary}</Text>
              <Text style={styles.cardMeta}>{formatRelative(latestUpdate.date)}</Text>
            </>
          ) : (
            <Text style={styles.cardValueMuted}>No updates yet today</Text>
          )}
        </Card>

        {/* Recent check-in status */}
        <Card padding={SPACING.lg} style={[styles.gridCard, { flexBasis: r.cardBasis, minWidth: r.isMobile ? '100%' : 240 }]}>
          <Text style={styles.cardLabel}>Recent check-in status</Text>
          <View style={styles.statusRow}>
            <Chip variant={checkInStatus.tone}>{checkInStatus.label}</Chip>
          </View>
          <Text style={styles.cardMeta}>{checkInStatus.detail}</Text>
        </Card>

        {/* Next appointment */}
        <Card padding={SPACING.lg} style={[styles.gridCard, { flexBasis: r.cardBasis, minWidth: r.isMobile ? '100%' : 240 }]}>
          <Text style={styles.cardLabel}>Next appointment</Text>
          {nextAppointment ? (
            <>
              <Text style={styles.cardValue}>{nextAppointment.doctor}</Text>
              <Text style={styles.cardMeta}>
                {formatDateTime(nextAppointment.date)} • {nextAppointment.time}
              </Text>
              <Text style={styles.cardMetaSmall}>{nextAppointment.specialty}</Text>
            </>
          ) : (
            <Text style={styles.cardValueMuted}>No upcoming appointments</Text>
          )}
        </Card>

        {/* Pending family follow-up task */}
        <Card padding={SPACING.lg} style={[styles.gridCard, { flexBasis: r.cardBasis, minWidth: r.isMobile ? '100%' : 240 }]}>
          <Text style={styles.cardLabel}>Pending follow-up</Text>
          {pendingTask ? (
            <>
              <Text style={styles.cardValue} numberOfLines={3}>{pendingTask.title}</Text>
              <Text style={styles.cardMeta}>
                {pendingTask.assignedTo} • {pendingTask.due}
              </Text>
              <Button
                variant="secondary"
                fullWidth
                onPress={() => router.push('/(family)/care-tasks')}
                style={styles.taskButton}
              >
                View care tasks
              </Button>
            </>
          ) : (
            <Text style={styles.cardValueMuted}>No pending tasks</Text>
          )}
        </Card>
      </View>

      {/* Quick coordination */}
      <View style={styles.quickRow}>
        <Button variant="outline" fullWidth={false} onPress={() => router.push('/(family)/voice-bridge')} style={styles.quickButton}>
          Family Voice Bridge
        </Button>
        <Button variant="outline" fullWidth={false} onPress={() => router.push('/(family)/senior-profile')} style={styles.quickButton}>
          Senior profile
        </Button>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  profileCard: {
    marginBottom: SPACING.lg,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  profileBody: {
    flex: 1,
  },
  seniorName: {
    fontFamily: TYPOGRAPHY.fontFamilyDisplay,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
  },
  seniorMeta: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  profileChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  gridCard: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 240,
  },
  cardLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
    letterSpacing: 0.3,
  },
  cardValue: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.charcoal,
    lineHeight: TYPOGRAPHY.size.md * 1.5,
  },
  cardValueMuted: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textMuted,
  },
  cardMeta: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  cardMetaSmall: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusRow: {
    marginBottom: SPACING.xs,
  },
  taskButton: {
    marginTop: SPACING.md,
  },
  quickRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  quickButton: {
    flex: 1,
  },
})
