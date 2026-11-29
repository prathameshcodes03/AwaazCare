// Health service — single shared path for saving confirmed observations.
//
// Used by the voice assistant (and any other input). Only saves after user
// confirmation. Reuses existing shared local persistence (both roles read same
// data). Records original statement + structured observation + timestamps.
// No medical diagnosis, no dosage changes.

export function buildObservation({ summary, symptoms, category, originalStatement, structured, language }) {
  return {
    id: `obs-${Date.now()}`,
    date: new Date().toISOString(),
    summary: (summary || originalStatement || 'Health update').trim(),
    symptoms: symptoms || [],
    category: category || 'wellbeing',
    language: language || 'en',
    rawText: originalStatement || summary || '',
    originalStatement: originalStatement || summary || '',
    structured: structured || {},
    confirmed: true, // only called after user confirmation
    source: 'voice-assistant',
    createdAt: new Date().toISOString(),
  }
}

// `updateData` is AuthContext.updateData. Saves into shared healthObservations.
export function saveConfirmedObservation(updateData, observation) {
  const record = buildObservation(observation)
  updateData((current) => ({
    ...current,
    healthObservations: [record, ...(current?.healthObservations || [])],
  }))
  return record
}
