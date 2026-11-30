import { StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { COLORS, SPACING, TYPOGRAPHY } from '../../src/theme'
import { completeCareTask, reopenCareTask, pendingTasks, completedTasks } from '../../src/services/careTaskService'

// Senior Care Tasks — view + complete follow-up tasks created by Family.
// Reads/writes the SAME shared `careTasks`; completion is visible to Family.
// No clutter on home; this is a dedicated page. Persisted locally.
export default function SeniorCareTasksScreen() {
  const { data, updateData } = useAuth()
  const tasks = data?.careTasks || []
  const pending = pendingTasks(tasks)
  const completed = completedTasks(tasks)

  const complete = (id) => updateData((c) => completeCareTask(c, id))
  const reopen = (id) => updateData((c) => reopenCareTask(c, id))

  const renderTask = (task, done) => (
    <Card key={task.id} padding={SPACING.lg} style={[styles.card, done && styles.cardDone]}>
      <View style={styles.top}>
        <Text style={[styles.title, done && styles.titleDone]}>{task.title}</Text>
        <Chip variant={done ? 'green' : 'terracotta'}>{done ? 'Done' : 'Pending'}</Chip>
      </View>
      {task.description ? <Text style={styles.desc}>{task.description}</Text> : null}
      <View style={styles.meta}>
        {task.assignedTo ? <Text style={styles.metaText}>With {task.assignedTo}</Text> : null}
        <Text style={styles.metaText}>Due {task.due || 'Unscheduled'}</Text>
      </View>
      {task.relatedTo ? <Text style={styles.related}>{task.relatedTo}</Text> : null}
      <Button variant={done ? 'secondary' : 'primary'} fullWidth onPress={() => (done ? reopen(task.id) : complete(task.id))} style={styles.btn}>
        {done ? 'Reopen' : 'Mark complete'}
      </Button>
    </Card>
  )

  return (
    <Screen>
      <PageHeader title="Care Tasks" subtitle="Follow-ups your family has shared with you" />

      {tasks.length === 0 ? (
        <Card padding={SPACING.xl} style={styles.empty}>
          <Text style={styles.emptyTitle}>No care tasks yet</Text>
          <Text style={styles.emptyText}>When your family adds a follow-up, it will appear here for you to complete.</Text>
        </Card>
      ) : null}

      {pending.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Pending</Text>
          {pending.map((t) => renderTask(t, false))}
        </>
      ) : null}

      {completed.length > 0 ? (
        <>
          <Text style={[styles.sectionTitle, styles.completedTitle]}>Completed</Text>
          {completed.map((t) => renderTask(t, true))}
        </>
      ) : null}

      <Card padding={SPACING.md} style={styles.noteCard}>
        <Text style={styles.noteText}>These are reminders, not medical instructions. Follow your doctor&#39;s advice.</Text>
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  sectionTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.md },
  completedTitle: { marginTop: SPACING.xl },
  card: { marginBottom: SPACING.md },
  cardDone: { opacity: 0.8 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm, marginBottom: SPACING.xs },
  title: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal, flex: 1 },
  titleDone: { textDecorationLine: 'line-through', color: COLORS.textSecondary },
  desc: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.md * 1.5, marginBottom: SPACING.sm },
  meta: { flexDirection: 'row', gap: SPACING.lg, marginBottom: SPACING.xs },
  metaText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted },
  related: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, marginBottom: SPACING.md },
  btn: { minHeight: 50, marginTop: SPACING.sm },
  empty: { alignItems: 'center', paddingVertical: SPACING.xxl, marginBottom: SPACING.lg },
  emptyTitle: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.sm },
  emptyText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary, textAlign: 'center', lineHeight: TYPOGRAPHY.size.md * 1.5, maxWidth: 300 },
  noteCard: { backgroundColor: COLORS.softSageLight, marginTop: SPACING.sm },
  noteText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, lineHeight: TYPOGRAPHY.size.sm * 1.5 },
})
