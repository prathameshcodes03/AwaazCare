import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, LANGUAGE_LABELS } from '../../src/theme'
import { formatDateTime, formatRelative, sortByDateDesc } from '../../src/utils/date'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'unconfirmed', label: 'Needs review' },
]

export default function FamilyHealthTimeline() {
  const { data } = useAuth()
  const seniorName = data?.seniorProfile?.name?.split(' ')[0] || 'your senior'
  const allObservations = sortByDateDesc(data?.healthObservations || [])

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const observations = allObservations.filter((obs) => {
    if (filter === 'confirmed' && !obs.confirmed) return false
    if (filter === 'unconfirmed' && obs.confirmed) return false
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      obs.summary?.toLowerCase().includes(q) ||
      obs.symptoms?.some((s) => s.toLowerCase().includes(q))
    )
  })

  return (
    <Screen>
      <PageHeader title="Health Timeline" subtitle={`Everything ${seniorName} has shared, in order`} />

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search observations or symptoms…"
          placeholderTextColor={COLORS.textMuted}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {/* Filtering */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
          </Pressable>
        ))}
      </View>

      {observations.length === 0 ? (
        <Card padding={SPACING.xl} style={styles.empty}>
          <Text style={styles.emptyTitle}>{allObservations.length === 0 ? 'No health updates yet' : 'No matching updates'}</Text>
          <Text style={styles.emptyText}>
            {allObservations.length === 0
              ? 'When a check-in is confirmed, it appears here.'
              : 'Try a different search or filter.'}
          </Text>
        </Card>
      ) : (
        <View style={styles.timeline}>
          {observations.map((obs, index) => (
            <View key={obs.id} style={styles.row}>
              <View style={styles.spine}>
                <View style={[styles.dot, !obs.confirmed && styles.dotUnconfirmed]} />
                {index < observations.length - 1 ? <View style={styles.line} /> : null}
              </View>
              <Card padding={SPACING.md} style={styles.entry}>
                <View style={styles.entryTop}>
                  <Text style={styles.entryDate}>{formatDateTime(obs.date)}</Text>
                  {obs.confirmed ? <Chip variant="green">Confirmed</Chip> : <Chip variant="terracotta">Needs review</Chip>}
                </View>
                <View style={styles.entryMeta}>
                  <Text style={styles.entryRelative}>{formatRelative(obs.date)}</Text>
                </View>
                <Text style={styles.entrySummary}>{obs.summary}</Text>
                {obs.symptoms?.length ? <View style={styles.symptoms}>{obs.symptoms.map((s) => <Chip key={s} variant="terracotta">{s}</Chip>)}</View> : null}
                <View style={styles.footer}>
                  <Text style={styles.footerText}>
                    Confirmed by {seniorName}{obs.language ? ` • ${LANGUAGE_LABELS[obs.language] || obs.language}` : ''}
                  </Text>
                </View>
              </Card>
            </View>
          ))}
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.warmWhite, borderWidth: 1, borderColor: COLORS.softSage, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, marginBottom: SPACING.md },
  searchIcon: { fontSize: TYPOGRAPHY.size.lg, color: COLORS.textMuted, marginRight: SPACING.xs },
  searchInput: { flex: 1, paddingVertical: 14, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal },
  filterRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg, flexWrap: 'wrap' },
  filterChip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: RADIUS.full, backgroundColor: COLORS.warmWhite, borderWidth: 1, borderColor: COLORS.softSage },
  filterChipActive: { backgroundColor: COLORS.deepForest, borderColor: COLORS.deepForest },
  filterText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.charcoalSoft },
  filterTextActive: { color: COLORS.warmWhite, fontWeight: TYPOGRAPHY.weight.semibold },
  timeline: { paddingTop: SPACING.sm },
  row: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  spine: { alignItems: 'center', width: 18, paddingTop: SPACING.lg },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.deepForest },
  dotUnconfirmed: { backgroundColor: COLORS.mutedTerracotta },
  line: { flex: 1, width: 2, backgroundColor: COLORS.softSage, marginTop: SPACING.xs },
  entry: { flex: 1 },
  entryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs, gap: SPACING.sm },
  entryDate: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal },
  entryMeta: { marginBottom: SPACING.sm },
  entryRelative: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted },
  entrySummary: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.md * 1.55 },
  symptoms: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginTop: SPACING.sm },
  footer: { marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.softSage },
  footerText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted },
  empty: { alignItems: 'center', paddingVertical: SPACING.xxl },
  emptyTitle: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.sm },
  emptyText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, textAlign: 'center', lineHeight: TYPOGRAPHY.size.md * 1.5 },
})
