import { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { useAuth } from '../../src/contexts/AuthContext'
import Screen from '../../src/components/ui/Screen'
import Card from '../../src/components/ui/Card'
import Button from '../../src/components/ui/Button'
import Chip from '../../src/components/ui/Chip'
import PageHeader from '../../src/components/layout/PageHeader'
import { addCareTask, createCareTask, setCareTaskStatus, pendingTasks, completedTasks } from '../../src/services/careTaskService'
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../src/theme'

export default function CareTasksScreen() {
  const { data, updateData } = useAuth()
  const seniorName = data?.seniorProfile?.name?.split(' ')[0] || 'your senior'
  const members = data?.familyMembers || []
  const tasks = data?.careTasks || []

  const pending = pendingTasks(tasks)
  const completed = completedTasks(tasks)

  const [modalVisible, setModalVisible] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignedTo, setAssignedTo] = useState(members[0]?.name || 'Family')
  const [due, setDue] = useState('')

  const toggleComplete = (id) => {
    updateData((current) => {
      const t = (current?.careTasks || []).find((x) => x.id === id)
      return setCareTaskStatus(current, id, t?.status === 'done' ? 'pending' : 'done')
    })
  }

  const addTask = () => {
    if (!title.trim()) return
    const newTask = createCareTask({
      title: title.trim(),
      description: description.trim(),
      assignedTo,
      due: due.trim() || 'Unscheduled',
      relatedTo: `Shared care for ${seniorName}`,
    })
    updateData((current) => addCareTask(current, newTask))
    setTitle('')
    setDescription('')
    setDue('')
    setModalVisible(false)
  }

  const renderTask = (task, done) => (
    <Card key={task.id} padding={SPACING.lg} style={[styles.taskCard, done && styles.taskDone]}>
      <View style={styles.taskHeader}>
        <Text style={[styles.taskTitle, done && styles.taskTitleDone]}>{task.title}</Text>
        <Chip variant={done ? 'green' : 'terracotta'}>{done ? 'Done' : 'Pending'}</Chip>
      </View>
      <Text style={styles.taskMeta}>{task.relatedTo}</Text>
      <View style={styles.taskFooter}>
        <View>
          <Text style={styles.taskAssignee}>Assigned to {task.assignedTo}</Text>
          <Text style={styles.taskDue}>Due {task.due}</Text>
        </View>
        <Button variant={done ? 'secondary' : 'primary'} fullWidth={false} onPress={() => toggleComplete(task.id)} style={styles.taskButton}>
          {done ? 'Reopen' : 'Complete'}
        </Button>
      </View>
    </Card>
  )

  return (
    <Screen>
      <PageHeader
        title="Care Tasks"
        subtitle={`Coordinate follow-up for ${seniorName}`}
        right={
          <Button variant="primary" fullWidth={false} onPress={() => setModalVisible(true)} style={styles.addButton}>
            + Add task
          </Button>
        }
      />

      <Text style={styles.sectionTitle}>Pending</Text>
      {pending.length === 0 ? (
        <Card padding={SPACING.lg} style={styles.empty}><Text style={styles.emptyText}>No pending tasks.</Text></Card>
      ) : (
        pending.map((t) => renderTask(t, false))
      )}

      {completed.length > 0 ? (
        <>
          <Text style={[styles.sectionTitle, styles.completedTitle]}>Completed</Text>
          {completed.map((t) => renderTask(t, true))}
        </>
      ) : null}

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Add care task</Text>

            <Text style={styles.fieldLabel}>Task</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Book blood test before appointment"
              placeholderTextColor={COLORS.textMuted}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.fieldLabel}>Description (optional)</Text>
            <TextInput style={[styles.input, styles.descInput]} placeholder="Add details…" placeholderTextColor={COLORS.textMuted} value={description} onChangeText={setDescription} multiline />

            <Text style={styles.fieldLabel}>Assign to</Text>
            <View style={styles.assignRow}>
              {members.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => setAssignedTo(m.name)}
                  style={[styles.assignChip, assignedTo === m.name && styles.assignChipActive]}
                >
                  <Text style={[styles.assignText, assignedTo === m.name && styles.assignTextActive]}>
                    {m.name.split(' ')[0]}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Due</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Tomorrow, This weekend"
              placeholderTextColor={COLORS.textMuted}
              value={due}
              onChangeText={setDue}
            />

            <View style={styles.modalActions}>
              <Button variant="secondary" fullWidth={false} onPress={() => setModalVisible(false)} style={styles.modalButton}>Cancel</Button>
              <Button variant="primary" fullWidth={false} onPress={addTask} disabled={!title.trim()} style={styles.modalButton}>Add task</Button>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  sectionTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.md },
  completedTitle: { marginTop: SPACING.xl },
  taskCard: { marginBottom: SPACING.md },
  taskDone: { opacity: 0.75 },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm, marginBottom: SPACING.xs },
  taskTitle: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.lg, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoal, flex: 1 },
  taskTitleDone: { textDecorationLine: 'line-through', color: COLORS.textSecondary },
  taskMeta: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary, marginBottom: SPACING.md },
  taskFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.softSage, paddingTop: SPACING.md },
  taskAssignee: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.charcoalSoft },
  taskDue: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, color: COLORS.textMuted },
  taskButton: { minHeight: 48 },
  addButton: { minHeight: 44, paddingHorizontal: SPACING.md },
  empty: { marginBottom: SPACING.md },
  emptyText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.textSecondary },
  modalBackdrop: { flex: 1, backgroundColor: COLORS.overlay, alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  modalCard: { backgroundColor: COLORS.warmWhite, borderRadius: RADIUS.xl, padding: SPACING.xl, width: '100%', maxWidth: 460, ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.2, shadowRadius: 24, elevation: 12 } },
  modalTitle: { fontFamily: TYPOGRAPHY.fontFamilyDisplay, fontSize: TYPOGRAPHY.size.xl, fontWeight: TYPOGRAPHY.weight.bold, color: COLORS.charcoal, marginBottom: SPACING.lg },
  descInput: { minHeight: 60, textAlignVertical: 'top' },
  fieldLabel: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.sm, fontWeight: TYPOGRAPHY.weight.semibold, color: COLORS.charcoalSoft, marginBottom: SPACING.xs },
  input: { backgroundColor: COLORS.warmWhite, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.softSage, padding: SPACING.md, fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoal, marginBottom: SPACING.md },
  assignRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginBottom: SPACING.md },
  assignChip: { backgroundColor: COLORS.softSageLight, borderRadius: RADIUS.full, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.softSage },
  assignChipActive: { backgroundColor: COLORS.deepForest, borderColor: COLORS.deepForest },
  assignText: { fontFamily: TYPOGRAPHY.fontFamily, fontSize: TYPOGRAPHY.size.md, color: COLORS.charcoalSoft },
  assignTextActive: { color: COLORS.warmWhite, fontWeight: TYPOGRAPHY.weight.semibold },
  modalActions: { flexDirection: 'row', gap: SPACING.md, justifyContent: 'flex-end', marginTop: SPACING.sm },
  modalButton: { minWidth: 110 },
})
