import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Avatar from '../../src/components/ui/Avatar'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../src/theme'
import { formatRelative } from '../../src/utils/date'

export default function SeniorFamilyScreen() {
  const { data } = useAuth()
  const router = useRouter()
  const careTasks = data?.careTasks || []
  const pendingCount = careTasks.filter((t) => t.status !== 'done').length
  const family = data?.familyMembers || []
  const messages = (data?.messages || [])
    .slice()
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5)
  const latestUpdate = data?.healthObservations?.[0]

  return (
    <Screen>
      <PageHeader
        title="Family"
        subtitle="People connected with your health memory"
      />

      {/* Connected family members */}
      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Connected family</Text>
        {family.map((member) => (
          <View key={member.id} style={styles.memberRow}>
            <Avatar name={member.name} size={44} color={member.color || COLORS.deepForest} />
            <View style={styles.memberBody}>
              <Text style={styles.memberName}>{member.name}</Text>
              <Text style={styles.memberRelation}>{member.relation}</Text>
            </View>
            <Chip variant="green">Authorised</Chip>
          </View>
        ))}
      </Card>

      {/* Shared updates */}
      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Shared updates</Text>
        <Text style={styles.sharedText}>
          Everything you confirm in conversation is shared with your authorised family. Nothing
          happens without you.
        </Text>
        {latestUpdate ? (
          <View style={styles.latestBox}>
            <Text style={styles.latestLabel}>Latest shared update</Text>
            <Text style={styles.latestText}>{latestUpdate.summary}</Text>
            <Text style={styles.latestDate}>{formatRelative(latestUpdate.date)}</Text>
          </View>
        ) : (
          <Text style={styles.sharedText}>No shared updates yet.</Text>
        )}
      </Card>

      {/* Care Tasks from Family */}
      <Card padding={SPACING.lg} style={styles.section}>
        <View style={styles.taskHeaderRow}>
          <Text style={styles.sectionTitle}>Care Tasks</Text>
          {careTasks.length ? <Chip variant="green">{pendingCount} pending</Chip> : null}
        </View>
        <Text style={styles.sharedText} numberOfLines={2}>
          {careTasks.length ? 'Follow-ups your family shared with you.' : 'No care tasks yet.'}
        </Text>
        <Pressable onPress={() => router.push('/(senior)/care-tasks')} style={styles.taskLink}>
          <Text style={styles.taskLinkText}>View care tasks</Text>
        </Pressable>
      </Card>

      {/* Recent messages */}
      <Card padding={SPACING.lg} style={styles.section}>
        <Text style={styles.sectionTitle}>Recent messages</Text>
        {messages.length === 0 ? (
          <Text style={styles.sharedText}>No messages yet.</Text>
        ) : (
          messages.map((msg) => (
            <View key={msg.id} style={styles.messageRow}>
              <View style={styles.messageHeader}>
                <Text style={styles.messageFrom}>{msg.from}</Text>
                <Text style={styles.messageTime}>{formatRelative(msg.timestamp)}</Text>
              </View>
              <Text style={styles.messageText}>{msg.text}</Text>
              {msg.translation ? (
                <Text style={styles.messageTranslation}>{msg.translation}</Text>
              ) : null}
            </View>
          ))
        )}
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.charcoal,
    marginBottom: SPACING.md,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  memberBody: {
    flex: 1,
  },
  memberName: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.charcoal,
  },
  memberRelation: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
  },
  sharedText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.size.md * 1.55,
  },
  latestBox: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.softSageLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  latestLabel: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.deepForest,
    marginBottom: SPACING.xs,
  },
  latestText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.charcoal,
    lineHeight: TYPOGRAPHY.size.md * 1.5,
  },
  latestDate: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  taskHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  taskLink: { paddingVertical: 8 },
  taskLinkText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.deepForest, marginTop: SPACING.sm },
  messageRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.softSage,
    paddingVertical: SPACING.md,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  messageFrom: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.charcoal,
  },
  messageTime: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textMuted,
  },
  messageText: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.charcoal,
    lineHeight: TYPOGRAPHY.size.md * 1.5,
  },
  messageTranslation: {
    fontFamily: TYPOGRAPHY.fontFamily,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: 'italic',
  },
})
