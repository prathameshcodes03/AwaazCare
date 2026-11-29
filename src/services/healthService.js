import * as authService from './authService'

// Health service — single shared path for saving confirmed observations.
//
// Only called after explicit user confirmation. Reuses shared local
// persistence; both roles read same senior workspace. Records original +
// structured + timestamp + language + confirmation. No diagnosis, no dosage.
//
// `updateData` is AuthContext.updateData (async, awaited). After saving we
// RELOAD and VERIFY the observation is present before reporting success —
// we never report a successful save before persistence succeeds.

export const OBSERVATION_CATEGORIES = {
  sleep: 'Sleep',
  appetite: 'Appetite',
  energy: 'Energy',
  symptoms: 'Symptoms',
  wellbeing: 'General wellbeing',
  medication: 'Medication confirmation',
}

export function buildObservation({ summary, symptoms, category, originalStatement, structured, language }) {
  return {
    id: `obs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    summary: (summary || originalStatement || 'Health update').trim(),
    symptoms: symptoms || [],
    category: category || 'wellbeing',
    categoryLabel: OBSERVATION_CATEGORIES[category] || 'General wellbeing',
    language: language || 'en',
    rawText: originalStatement || summary || '',
    originalStatement: originalStatement || summary || '',
    structured: structured || {},
    confirmed: true, // only called after user confirmation
    source: 'voice-assistant',
  }
}

// async; throws on persistence failure. Returns { record, saved: true }.
export async function saveConfirmedObservation(updateData, observation) {
  const record = buildObservation(observation)

  // persist (throws if saveAuthDB rejects)
  await updateData((current) => ({
    ...(current || {}),
    healthObservations: [record, ...((current && current.healthObservations) || [])],
  }))

  // verify persistence: reload + confirm the record is present
  try {
    const db = await authService.loadAuthDB()
    const sid = authService.activeSeniorId(db.activeSession, db)
    const saved =
      sid && (db.seniors[sid]?.healthObservations || []).some((o) => o.id === record.id)
    if (!saved) throw new Error('persist-verify-failed')
  } catch (e) {
    // if verification itself fails, report failure honestly
    throw e instanceof Error ? e : new Error('persist-verify-failed')
  }

  return { record, saved: true }
}
