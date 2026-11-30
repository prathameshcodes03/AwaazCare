// Care task service — shared family/senior follow-up tasks.
// Persisted in the senior's shared workspace (`careTasks`); both roles see them.
// No backend. Status 'pending' | 'done'. Senior can complete; Family sees it.

export function createCareTask({ title, description, assignedTo, due, relatedTo }) {
  return {
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: (title || '').trim(),
    description: (description || '').trim(),
    assignedTo: (assignedTo || 'Family').trim(),
    due: (due || 'Unscheduled').trim(),
    status: 'pending',
    relatedTo: relatedTo || 'Shared care',
    createdAt: new Date().toISOString(),
  }
}

export function addCareTask(current, task) {
  const list = (current && current.careTasks) || []
  return { ...(current || {}), careTasks: [...list, task] }
}

export function setCareTaskStatus(current, id, status) {
  const list = (current && current.careTasks) || []
  return { ...(current || {}), careTasks: list.map((t) => (t.id === id ? { ...t, status } : t)) }
}

export function completeCareTask(current, id) {
  return setCareTaskStatus(current, id, 'done')
}

export function reopenCareTask(current, id) {
  return setCareTaskStatus(current, id, 'pending')
}

export const pendingTasks = (tasks) => (tasks || []).filter((t) => t.status !== 'done')
export const completedTasks = (tasks) => (tasks || []).filter((t) => t.status === 'done')
