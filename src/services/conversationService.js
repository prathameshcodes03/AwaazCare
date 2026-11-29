// Structured conversation service.
//
// NOT random hardcoded replies. A small, explicit state machine that listens to
// the user's ACTUAL recognised text, extracts a structured observation, asks
// clarifying questions, and only saves after user confirmation (handled by UI +
// healthService). No medical diagnosis, no medication-dosage advice.
//
// Flow (matches product spec), keyed by content + state:
//   opening -> (user reports issue) -> ask clarifying detail -> sleep_detail
//   sleep_detail -> (user answers) -> record -> ask "add anything else?" -> anything_else
//   anything_else -> (user says no / empty) -> ready to confirm + save -> confirming
//                -> (user adds more) -> incorporate -> anything_else

export const CONVERSATION_STATES = {
  OPENING: 'opening',
  SLEEP_DETAIL: 'sleep_detail',
  ANYTHING_ELSE: 'anything_else',
  CONFIRMING: 'confirming',
  SAVED: 'saved',
}

// ---- keyword detection (multilingual, lightweight; no clinical claims) ----
const CATEGORIES = [
  { key: 'sleep', words: ['sleep','slept','sleeping','झोप','नींद','नीन्द','nidr','रात','night','insomnia'] },
  { key: 'appetite', words: ['appetite','hungry','eat','eating','food','भूक','भुक','खाणे','खाने','khana','khaana'] },
  { key: 'energy', words: ['tired','tiredness','fatigue','energy','exhausted','weak','थकवा','थकान','कमजोर','thakav'] },
  { key: 'medication', words: ['medicine','medication','tablet','dose','took','taken','दवा','गोळी','गोली','dawa','goli'] },
  { key: 'symptom', words: ['pain','ache','headache','fever','dizzy','dizziness','nausea','cough','cold','swelling','दुख','वेदना','दर्द','ताप','चक्कर','खोकला','fever'] },
]

function detectCategory(text) {
  const t = text.toLowerCase()
  for (const c of CATEGORIES) {
    if (c.words.some((w) => t.includes(w.toLowerCase()))) return c.key
  }
  return 'wellbeing'
}

// sleep-specific structure
function detectSleepDetail(text) {
  const t = text.toLowerCase()
  const wokeFrequency = detectWokeTimes(t)
  let difficulty = null
  if (/(couldn'?t|could not|hard|difficult|trouble|झोप लाग|नींद नहीं|नाही झाल|no sleep)/i.test(text)) difficulty = 'fall_asleep'
  if (wokeFrequency != null) difficulty = 'woke_frequently'
  return { wokeTimes: wokeFrequency, difficulty }
}

function detectWokeTimes(t) {
  // "three times", "3 times", "तीनदा", "तीन वार", "तीन बार"
  const wordNums = { one: 1, two: 2, three: 3, four: 4, five: 5, once: 1, twice: 2, thrice: 3 }
  let m = t.match(/(\d+)\s*(times|x|वार|बार|दा|times?)/i)
  if (m) return parseInt(m[1], 10)
  for (const [w, n] of Object.entries(wordNums)) if (t.includes(w)) return n
  // Marathi/Hindi numerals
  if (/तीन|तीनदा|तीन वार|तीन बार|teen/.test(t)) return 3
  if (/दोनदा|दोन वार|दो बार|two/.test(t)) return 2
  if (/एकदा|एक वार|एक बार/.test(t)) return 1
  return null
}

function detectNo(text) {
  const t = (text || '').toLowerCase().trim()
  return /(^|\b)(no|nope|nothing|no nothing|nothing else|नाही|नहीं|नको|नाहि|बस|that's it|thats it|done|ok|okay|ठीक आहे|बस तेवढे)(\b|$)/i.test(t) || t === ''
}

const RESPONSES = {
  en: {
    opening: "I'm listening. How have you been feeling? You can tell me in English, Hindi or Marathi.",
    sleepDetail: 'I’m sorry to hear that. Was it difficult to fall asleep, or did you wake up frequently?',
    recordSleep: (n) => `Thank you for sharing. I'll record that you woke up ${n} time${n === 1 ? '' : 's'} during the night. Would you like to add anything else?`,
    recordSleepGeneric: 'Thank you for sharing about your sleep. Would you like to add anything else?',
    recorded: (cat) => `Thank you. I've noted your ${cat}. Would you like to add anything else?`,
    anythingElse: 'Anything else you would like to share?',
    readyConfirm: (summary) => `Let me confirm: ${summary}. Save this to your health memory?`,
    saved: 'Your update has been saved to your health memory.',
  },
  hi: {
    opening: 'मैं सुन रहा हूँ। आप कैसा महसूस कर रहे हैं? आप अंग्रेज़ी, हिंदी या मराठी में बता सकते हैं।',
    sleepDetail: 'सुनकर अच्छा नहीं लगा। क्या नींद आने में दिक्कत थी, या आप बार-बार जाग गए?',
    recordSleep: (n) => `धन्यवाद। मैं नोट कर रहा हूँ कि आप रात में ${n} बार जागे। क्या आप कुछ और जोड़ना चाहेंगे?`,
    recordSleepGeneric: 'आपकी नींद के बारे में धन्यवाद। क्या आप कुछ और जोड़ना चाहेंगे?',
    recorded: 'धन्यवाद। मैंने नोट कर लिया है। क्या आप कुछ और जोड़ना चाहेंगे?',
    anythingElse: 'क्या आप कुछ और साझा करना चाहेंगे?',
    readyConfirm: (summary) => `पुष्टि करते हैं: ${summary}. क्या इसे आपकी स्वास्थ्य स्मृति में सहेजें?`,
    saved: 'आपका अपडेट आपकी स्वास्थ्य स्मृति में सहेज दिया गया है।',
  },
  mr: {
    opening: 'मी ऐकतेय. तुम्हाला कसे वाटतंय? तुम्ही इंग्रजी, हिंदी किंवा मराठीत सांगू शकता.',
    sleepDetail: 'ऐकून वाईट वाटले. झोप लागण्यास अडचण होती का, की तुम्ही वारंवार जागा झालात?',
    recordSleep: (n) => `धन्यवाद. मी नोंद करतेय की तुम्ही रात्री ${n} वार जागा झालात. अजून काहीतरी जोडू इच्छिता?`,
    recordSleepGeneric: 'तुमच्या झोपेबद्दल धन्यवाद. अजून काहीतरी जोडू इच्छिता?',
    recorded: 'धन्यवाद. मी नोंद केली. अजून काहीतरी जोडू इच्छिता?',
    anythingElse: 'अजून काहीतरी सांगू इच्छिता?',
    readyConfirm: (summary) => `पुष्टी करूया: ${summary}. हे तुमच्या आरोग्य स्मृतीत जतन करायचे?`,
    saved: 'तुमचा अपडेट तुमच्या आरोग्य स्मृतीत जतन झाला.',
  },
}

function resp(lang) {
  return RESPONSES[lang] || RESPONSES.en
}

// ---- observation extraction (structured, no diagnosis) ----
export function extractObservation(text, lang = 'en') {
  const raw = (text || '').trim()
  const category = detectCategory(raw)
  const symptoms = []
  if (category === 'sleep') {
    const sd = detectSleepDetail(raw)
    symptoms.push('Sleep issue')
    return {
      category,
      summary: summarizeSleep(raw, sd),
      symptoms,
      originalStatement: raw,
      structured: { sleep: sd },
      language: lang,
    }
  }
  const lower = raw.toLowerCase()
  if (category === 'symptom') symptoms.push(extractSymptom(lower))
  return {
    category,
    summary: raw || categoryLabel(category),
    symptoms,
    originalStatement: raw,
    structured: {},
    language: lang,
  }
}

function summarizeSleep(raw, sd) {
  if (sd.wokeTimes != null) return `Woke up ${sd.wokeTimes} time${sd.wokeTimes === 1 ? '' : 's'} during the night`
  if (sd.difficulty === 'fall_asleep') return 'Difficulty falling asleep'
  return raw || 'Sleep was not restful'
}

function extractSymptom(lower) {
  const map = [['headache','Headache'],['fever','Fever'],['dizzy','Dizziness'],['dizziness','Dizziness'],['pain','Pain'],['ache','Ache'],['cough','Cough'],['nausea','Nausea'],['दर्द','Pain'],['ताप','Fever'],['चक्कर','Dizziness']]
  for (const [k, v] of map) if (lower.includes(k)) return v
  return 'Reported symptom'
}

function categoryLabel(cat) {
  return { sleep: 'Sleep', appetite: 'Appetite', energy: 'Energy level', medication: 'Medication confirmation', symptom: 'Symptom', wellbeing: 'General wellbeing' }[cat] || 'General wellbeing'
}

// ---- conversation state machine ----
export function openingMessage(lang) {
  return resp(lang).opening
}

// Process a user turn given current state; returns { reply, state, observation, readyToConfirm }.
export function processUserMessage(state, rawText, lang, currentObservation = null) {
  const text = (rawText || '').trim()
  const r = resp(lang)

  if (state === CONVERSATION_STATES.OPENING) {
    const obs = extractObservation(text, lang)
    if (obs.category === 'sleep') {
      return { reply: r.sleepDetail, state: CONVERSATION_STATES.SLEEP_DETAIL, observation: obs, readyToConfirm: false }
    }
    return { reply: r.recorded(categoryLabel(obs.category)), state: CONVERSATION_STATES.ANYTHING_ELSE, observation: obs, readyToConfirm: false }
  }

  if (state === CONVERSATION_STATES.SLEEP_DETAIL) {
    const sd = detectSleepDetail(text)
    const base = currentObservation || extractObservation(text, lang)
    let summary
    let reply
    if (sd.wokeTimes != null) {
      summary = `Woke up ${sd.wokeTimes} time${sd.wokeTimes === 1 ? '' : 's'} during the night`
      reply = r.recordSleep(sd.wokeTimes)
    } else if (sd.difficulty === 'fall_asleep') {
      summary = 'Difficulty falling asleep'
      reply = r.recordSleepGeneric
    } else {
      summary = base.summary || 'Sleep was not restful'
      reply = r.recordSleepGeneric
    }
    const observation = { ...base, category: 'sleep', summary, symptoms: ['Sleep issue'], structured: { sleep: sd }, originalStatement: [base.originalStatement, text].filter(Boolean).join(' ') }
    return { reply, state: CONVERSATION_STATES.ANYTHING_ELSE, observation, readyToConfirm: false }
  }

  if (state === CONVERSATION_STATES.ANYTHING_ELSE) {
    if (detectNo(text)) {
      const obs = currentObservation
      return { reply: obs ? r.readyConfirm(obs.summary) : r.readyConfirm('what you shared'), state: CONVERSATION_STATES.CONFIRMING, observation: obs, readyToConfirm: true }
    }
    // incorporate additional info
    const extra = extractObservation(text, lang)
    const merged = currentObservation
      ? { ...currentObservation, summary: `${currentObservation.summary}; ${extra.summary}`, symptoms: [...(currentObservation.symptoms || []), ...(extra.symptoms || [])], originalStatement: `${currentObservation.originalStatement} ${text}`.trim() }
      : extra
    return { reply: r.anythingElse, state: CONVERSATION_STATES.ANYTHING_ELSE, observation: merged, readyToConfirm: false }
  }

  return { reply: r.anythingElse, state, observation: currentObservation, readyToConfirm: false }
}

// after saving
export function savedMessage(lang) {
  return resp(lang).saved
}
