const todayKey = () => new Date().toISOString().slice(0, 10)

// parse "08:00 AM" -> minutes since midnight
function parseTiming(t) {
  const m = t.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i)
  if (!m) return null
  let h = parseInt(m[1], 10)
  const min = parseInt(m[2], 10)
  const ampm = (m[3] || '').toUpperCase()
  if (ampm === 'AM' && h === 12) h = 0
  if (ampm === 'PM' && h !== 12) h += 12
  return h * 60 + min
}

// Find the next scheduled medicine (not yet taken today).
export function getNextMedicine(medicines) {
  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const key = todayKey()

  const events = []
  medicines.forEach((med) => {
    const takenToday = !!med.taken?.[key]
    med.timings.forEach((t) => {
      const minutes = parseTiming(t)
      if (minutes == null) return
      events.push({
        medicine: med.name,
        dosage: med.dosage,
        timing: t,
        minutes,
        takenToday,
      })
    })
  })

  events.sort((a, b) => a.minutes - b.minutes)

  // next event later today that isn't taken
  const upcomingToday = events.find((e) => e.minutes >= nowMinutes && !e.takenToday)
  if (upcomingToday) return { ...upcomingToday, when: 'today' }

  // first untaken event earlier today (missed)
  const missedToday = events.find((e) => e.minutes < nowMinutes && !e.takenToday)
  if (missedToday) return { ...missedToday, when: 'due now' }

  // tomorrow's first event
  const first = events[0]
  if (first) return { ...first, when: 'tomorrow' }

  return null
}
