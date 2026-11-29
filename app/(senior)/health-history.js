import { StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, TYPOGRAPHY } from '../../src/theme'
import { formatRelative, sortByDateDesc, isToday } from '../../src/utils/date'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

function groupKey(dateStr) {
  const d = new Date(dateStr)
  const now = new Date()
  if (isToday(dateStr)) return 'Today'
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (d.getDate() === yesterday.getDate() && d.getMonth() === yesterday.getMonth() && d.getFullYear() === yesterday.getFullYear()) return 'Yesterday'
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function groupObservations(observations) {
  const groups = []
  let current = null
  sortByDateDesc(observations).forEach((obs) => {
    const key = groupKey(obs.date)
    if (!current || current.key !== key) {
      current = { key, items: [] }
      groups.push(current)
    }
    current.items.push(obs)
  })
  return groups
}

export default function HealthHistoryScreen() {
  const { data } = useAuth()
  const observations = data?.healthObservations || []
  const groups = groupObservations(observations)

  return (
    <Screen>
      <PageHeader
        title="Health History"
        subtitle="A clear timeline of everything you've shared"
      />

      {groups.length === 0 ? (
        <Card padding={SPACING.xl} style={styles.empty}>
          <Text style={styles.emptyTitle}>No entries yet</Text>
          <Text style={styles.emptyText}>
            When you talk to AwaazCare and confirm what it heard, it will appear here.
          </Text>
        </Card>
      ) : (
        groups.map((group) => (
          <View key={group.key} style={styles.group}>
            <Text style={styles.groupHeader}>{group.key}</Text>
            {group.items.map((obs) => (
              <Card key={obs.id} padding={SPACING.md} style={styles.entry}>
                <View style={styles.entryTop}>
                  <Text style={styles.entryDate}>{formatRelative(obs.date)}</Text>
                  {obs.confirmed ? <Chip variant="green">Confirmed</Chip> : <Chip variant="terracotta">Needs review</Chip>}
                </View>
                <Text style={styles.entryTitle}>Previous check-in</Text>
                <Text style={styles.entrySummary}>{obs.summary}</Text>
                {obs.symptoms && obs.symptoms.length > 0 ? (
                  <View style={styles.symptoms}>
                    {obs.symptoms.map((s) => <Chip key={s} variant="terracotta">{s}</Chip>)}
                  </View>
                ) : null}
                <View style={styles.footer}>
                  <Text style={styles.footerText}>{obs.confirmed ? 'Confirmed by you' : 'Awaiting confirmation'}</Text>
                </View>
              </Card>
            ))}
          </View>
        ))
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  group: { marginBottom: SPACING.lg },
  groupHeader: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  entry: { marginBottom: SPACING.md },
  entryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm, gap: SPACING.sm },
  entryDate: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  entryTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest, marginBottom: SPACING.xs },
  entrySummary: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.md * 1.55 },
  symptoms: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginTop: SPACING.sm },
  footer: { marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  footerText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted },
  empty: { alignItems: 'center', paddingVertical: SPACING.xxl },
  emptyTitle: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.sm },
  emptyText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, textAlign: 'center', lineHeight: TYPOGRAPHY.size.md * 1.5, maxWidth: 300 },
})
