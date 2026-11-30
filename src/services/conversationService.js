// Structured conversation service.
//
// NOT random hardcoded replies. A small, explicit state machine + INTENT
// classification that listens to the user's ACTUAL recognised text, extracts a
// structured observation, asks clarifying questions, and only saves after user
// confirmation (UI + healthService). No medical diagnosis, no dosage advice.
//
// CRITICAL SAFETY PROPERTY:
//   Negative health is NEVER interpreted as positive. `isPositiveWellbeing`
//   requires an explicit positive phrase AND no negation AND no negative-health
//   signal. Negative/unclear messages never trigger a recovery message.
//
// Flow (context-aware, not repeated):
//   opening -> (sleep->sleep_detail) | (appetite->appetite_detail) |
//              (negative->note+ask) | (positive->wellbeingPositive) |
//              (unclear->ask to explain) -> anything_else -> confirming -> saved

export const CONVERSATION_STATES = {
  OPENING: 'opening',
  SLEEP_DETAIL: 'sleep_detail',
  APPETITE_DETAIL: 'appetite_detail',
  ANYTHING_ELSE: 'anything_else',
  CONFIRMING: 'confirming',
  SAVED: 'saved',
}

// ---------------- keyword tables (multilingual; no clinical claims) ----------------
const SYMPTOM_WORDS = [
  'pain','pains','painful','ache','aches','aching','hurt','hurts','hurting','sore','soreness',
  'headache','migraine','headache','fever','feverish','chills','dizzy','dizziness','lightheaded',
  'nausea','nauseous','sick','ill','sickness','unwell','under the weather','not well','not feeling well',
  'weak','weakness','fatigue','tired','tiredness','exhausted','discomfort','cramp','cramps',
  'cough','cold','sore throat','swelling','swollen','rash','itch','itching','breathless','short of breath',
  'vomiting','nausea','diarrhea','diarrhoea','constipation','head','body ache','body pain',
  'दुख','वेदना','दर्द','ताप','तापमान','चक्कर','खोकला','बुखार','खांसी','बदन दर्द','थकवा','थकान','कमजोर','कमजोरी',
  'dukhav','khokla','bajar','thakav','kamzori','wedana','dard','tap','tapmaan',
]

const CATEGORIES = [
  { key: 'symptoms', words: SYMPTOM_WORDS }, // symptoms checked FIRST
  { key: 'sleep', words: ['sleep','slept','sleeping','insomnia','झोप','नींद','नीन्द','nidr','रात','night','night sleep','couldn\'t sleep','cant sleep'] },
  { key: 'appetite', words: ['appetite','hungry','not hungry','no appetite','eat','eating','food','भूक','भुक','खाणे','खाने','khana','khaana','nausea'] },
  { key: 'medication', words: ['medicine','medication','tablet','pill','dose','took','taken','missed','forgot','reminder','दवा','गोळी','गोली','dawa','goli','aushadh'] },
  { key: 'energy', words: ['tired','tiredness','fatigue','exhausted','weak','weakness','energy','low energy','drained','थकवा','थकान','कमजोर','thakav','kamzori'] },
]

// ---------------- negation + sentiment ----------------
function isNegated(text) {
  const t = (text || '').toLowerCase()
  return (
    /\b(not|no|nothing|none|never|without|n't)\b/.test(t) ||
    /\b(isn'?t|aren'?t|wasn'?t|weren'?t|don'?t|didn'?t|doesn'?t|can'?t|cannot|won'?t|ain'?t)\b/.test(t) ||
    /\bnot\s+\w+\b/.test(t)
  )
}

// STRICT positive-wellbeing phrases. Bare `well`/`good`/`fine` are NOT enough;
// negation or any negative-health signal disqualifies.
const POSITIVE_PHRASES = [
  'feeling better','feel better','feeling good','feel good','feeling great','feel great',
  'feeling fine','feel fine','feeling well','feel well','feeling okay','feel okay','feeling ok','feel ok',
  'am well','i am well',"i'm well",'is well','are well','recovered','recovering','improved','much better',
  'doing better','getting better','back to normal','all good','feeling strong','feeling normal','is gone','gone away','went away','no longer','resolved','no headache','no pain','no fever','pain is gone','headache is gone','no symptoms','symptom is gone','symptoms are gone',
  'no problems','no issue','everything is fine','everything is good','things are good',
  // multilingual
  'बेहतर','अच्छा लग','अच्छा महसूस','ठीक आहे','ठीक लाग','चांगले','छान','नीट','आराम',
]

function isPositiveWellbeing(text) {
  const t = (text || '').toLowerCase()
  const hasPositive = POSITIVE_PHRASES.some((p) => t.includes(p))
  if (!hasPositive) return false
  if (isNegated(t)) return false                       // "not good", "don't feel good", "not feeling well"
  if (!isResolved(t) && SYMPTOM_WORDS.some((w) => kwMatch(t, w))) return false // no active symptom present
  if (isNegativeHealth(t)) return false
  return true
}

function isResolved(text) { const t=(text||'').toLowerCase(); return /\b(is gone|gone away|went away|no longer|resolved|cleared|settled|stopped|not .*anymore|isn'?t .*anymore|no .*anymore|no longer.*|back to normal|all better|feeling better|getting better)\b/.test(t) }

function isNegativeHealth(text) {
  const t = (text || '').toLowerCase()
  if (isResolved(t)) return false // e.g. "my headache is gone"
  // explicit negative patterns
  if (!isResolved(t) && SYMPTOM_WORDS.some((w) => kwMatch(t, w))) return true
  if (/\b(not well|not good|not fine|not okay|not ok|unwell|sick|ill|under the weather|bad)\b/.test(t)) return true
  if (/\bnot feeling (well|good|fine|okay|ok)\b/.test(t)) return true
  if (isNegated(t) && /\b(well|good|fine|okay|ok|better|strong)\b/.test(t)) return true // "not well", "don't feel good"
  return false
}

// ---------------- intent ----------------
export const INTENTS = {
  NEGATIVE_HEALTH: 'negative_health',
  POSITIVE_HEALTH: 'positive_health',
  MEDICATION: 'medication',
  GREETING: 'greeting',
  THANKS: 'thanks',
  GENERAL: 'general',
  UNCLEAR: 'unclear',
}

const GREETING_WORDS = ['hi','hello','hey','namaste','namaskar','namaskara','नमस्ते','नमस्कार','हॅलो','हाय','नमस्ते आजी']
const THANKS_WORDS = ['thanks','thank you','thankyou','thx','shukriya','shukran','dhanyavaad','dhanyavad','धन्यवाद','शुक्रिया','आभारी']
const MEDICATION_WORDS = ['took my medicine','took medicine','took my medication','took my tablet','i took','have taken','taken my','missed my medicine','missed my tablet','forgot my medicine','forgot medicine','missed my medicine','medicine reminder','need medicine','need my medicine','दवा घेतली','दवा घेतलीय','गोळी घेतली','दवा भूल','गोळी विसरल','dawa ghetali','goli ghetali']

function hasAny(t, arr) { return arr.some((w) => kwMatch(t, w)) }
function kwMatch(t, w) {
  const key = (w || '').toLowerCase()
  // multilingual (non-ascii) keys: substring; ascii keys: whole-word boundary
  if (/[^\x00-\x7F]/.test(key)) return t.includes(key)
  try { return new RegExp('\\b' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(t) } catch (_e) { return t.includes(key) }
}

function detectIntent(text, category) {
  const t = (text || '').toLowerCase().trim()
  if (!t) return INTENTS.UNCLEAR
  // greeting-only / very short greetings
  if (GREETING_WORDS.some((w) => t === w.toLowerCase() || t.startsWith(w.toLowerCase() + ' '))) return INTENTS.GREETING
  if (hasAny(t, THANKS_WORDS)) return INTENTS.THANKS
  // medication
  if (category === 'medication' || hasAny(t, MEDICATION_WORDS)) return INTENTS.MEDICATION
  // negative health BEFORE positive
  if (isNegativeHealth(t)) return INTENTS.NEGATIVE_HEALTH
  if (isPositiveWellbeing(t)) return INTENTS.POSITIVE_HEALTH
  // symptom category = negative
  if (category === 'symptoms' || category === 'sleep' || category === 'energy' || category === 'appetite') return INTENTS.NEGATIVE_HEALTH
  // extremely short / vague -> unclear
  if (t.length < 3 || /^(um|uh|hmm|yeah|nope|idk|not sure|maybe|dunno)$/.test(t)) return INTENTS.UNCLEAR
  return INTENTS.GENERAL
}

// ---------------- category ----------------
function detectCategory(text) {
  const t = (text || '').toLowerCase()
  for (const c of CATEGORIES) {
    if (c.words.some((w) => kwMatch(t, w))) return c.key
  }
  return 'wellbeing'
}

// ---------------- sleep structure ----------------
function detectSleepDetail(text) {
  const t = (text || '').toLowerCase()
  const wokeFrequency = detectWokeTimes(t)
  let difficulty = null
  if (/(couldn'?t|could not|hard|difficult|trouble|झोप लाग|नींद नहीं|नाही झाल|no sleep)/i.test(text)) difficulty = 'fall_asleep'
  if (wokeFrequency != null) difficulty = 'woke_frequently'
  return { wokeTimes: wokeFrequency, difficulty }
}

function detectWokeTimes(t) {
  const wordNums = { one: 1, two: 2, three: 3, four: 4, five: 5, once: 1, twice: 2, thrice: 3 }
  const m = t.match(/(\d+)\s*(times|x|वार|बार|दा|times?)/i)
  if (m) return parseInt(m[1], 10)
  for (const [w, n] of Object.entries(wordNums)) if (t.includes(w)) return n
  if (/तीन|तीनदा|तीन वार|तीन बार|teen/.test(t)) return 3
  if (/दोनदा|दोन वार|दो बार|two/.test(t)) return 2
  if (/एकदा|एक वार|एक बार/.test(t)) return 1
  return null
}

function isNotWell(text) { const t=(text||'').toLowerCase(); return /\bnot (feeling )?(well|good|fine|okay|ok)\b|\bnot well\b|\bnot good\b|\bunwell\b/.test(t) }
function noteForSince(obs, sym, text) { if (sym && sym!=='Reported symptom') { const w=sym.toLowerCase()==='weakness'?'weak':sym.toLowerCase(); return 'that you have been feeling ' + w } return (obs.summary||'').trim() }
function detectSince(text) {
  const m = (text || '').match(/\b(since|from)\s+(yesterday|today|last night|this morning|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\w+)\b/i)
  return m ? m[2] : null
}

// ---------------- responses ----------------
const RESPONSES = {
  en: {
    opening: "I'm listening. How have you been feeling? You can speak naturally in English.",
    sleepDetail: 'I’m sorry to hear that. Was it difficult to fall asleep, or did you wake up frequently?',
    recordSleep: (n) => `Thank you for sharing. I'll record that you woke up ${n} time${n === 1 ? '' : 's'} during the night. Would you like to add anything else?`,
    recordSleepGeneric: 'Thank you for sharing about your sleep. Would you like to add anything else?',
    recorded: (cat) => `Thank you. I've noted your ${cat}. Would you like to add anything else?`,
    appetiteDetail: 'Thank you for telling me. Was this throughout the day or mainly during meals?',
    recordedAppetite: "I'll record that. Would you like to add anything else?",
    wellbeingPositive: "That's good to hear. Would you like me to record that you're feeling better today?",
    negativeAck: "I'm sorry to hear that.",
    symptomWhen: (sym) => `I'm sorry to hear that. When did your ${sym} start?`,
    notWellAck: "I'm sorry you're not feeling well. Can you tell me what's troubling you?",
    notedSince: (sum, since) => `I understand. I'll note ${sum}${since ? ` since ${since}` : ''}. Would you like to save this health update?`,
    anythingElse: 'Anything else you would like to share?',
    readyConfirm: (summary) => `Let me confirm: ${summary}. Save this to your health memory?`,
    saved: 'Your update has been saved to your health memory.',
    medication: 'Thank you for letting me know. Did you take your medicine as prescribed? I can record that confirmation.',
    medicationMissed: 'No problem. Would you like me to record that you missed a dose?',
    greeting: "Hello! I'm here. How are you feeling?",
    thanks: "You're welcome.",
    unclear: "I'm not sure I understood. Could you tell me a little more about how you're feeling?",
    general: "I'm listening. Could you tell me how you're feeling?",
  },
  hi: {
    opening: 'मैं सुन रहा हूँ। आप कैसा महसूस कर रहे हैं? आप अंग्रेज़ी, हिंदी या मराठी में बता सकते हैं।',
    sleepDetail: 'सुनकर अच्छा नहीं लगा। क्या नींद आने में दिक्कत थी, या आप बार-बार जाग गए?',
    recordSleep: (n) => `धन्यवाद। मैं नोट कर रहा हूँ कि आप रात में ${n} बार जागे। क्या आप कुछ और जोड़ना चाहेंगे?`,
    recordSleepGeneric: 'आपकी नींद के बारे में धन्यवाद। क्या आप कुछ और जोड़ना चाहेंगे?',
    recorded: 'धन्यवाद। मैंने नोट कर लिया है। क्या आप कुछ और जोड़ना चाहेंगे?',
    appetiteDetail: 'बताने के लिए धन्यवाद। क्या यह पूरे दिन था या मुख्यतः खाने के दौरान?',
    recordedAppetite: 'मैं नोट कर रहा हूँ। क्या आप कुछ और जोड़ना चाहेंगे?',
    wellbeingPositive: 'अच्छा लगा सुनकर। क्या नोट करें कि आज आप बेहतर महसूस कर रहे हैं?',
    negativeAck: 'सुनकर अच्छा नहीं लगा।',
    symptomWhen: 'सुनकर अच्छा नहीं लगा। यह कब शुरू हुआ?',
    notWellAck: 'आप ठीक नहीं महसूस कर रहे, माफ़ कीजिए। क्या आप बता सकते हैं कि क्या परेशानी है?',
    notedSince: (sum) => `समझ गया। मैं नोट करता हूँ। क्या इस स्वास्थ्य अपडेट को सहेजना चाहेंगे?`,
    anythingElse: 'क्या आप कुछ और साझा करना चाहेंगे?',
    readyConfirm: (summary) => `पुष्टि करते हैं: ${summary}. क्या इसे आपकी स्वास्थ्य स्मृति में सहेजें?`,
    saved: 'आपका अपडेट आपकी स्वास्थ्य स्मृति में सहेज दिया गया है।',
    medication: 'बताने के लिए धन्यवाद। क्या आपने दवा निर्धारित रूप से ली? मैं वह पुष्टि रिकॉर्ड कर सकता हूँ।',
    medicationMissed: 'कोई बात नहीं। क्या रिकॉर्ड करें कि एक खुराक छूट गई?',
    greeting: 'नमस्ते! मैं यहाँ हूँ। आप कैसे महसूस कर रहे हैं?',
    thanks: 'आपका स्वागत है।',
    unclear: 'मुझे समझ नहीं आया। क्या आप थोड़ा और बता सकते हैं कि आप कैसा महसूस कर रहे हैं?',
    general: 'मैं सुन रहा हूँ। क्या आप बता सकते हैं कि आप कैसा महसूस कर रहे हैं?',
  },
  mr: {
    opening: 'मी ऐकतेय. तुम्हाला कसे वाटतंय? तुम्ही इंग्रजी, हिंदी किंवा मराठीत सांगू शकता.',
    sleepDetail: 'ऐकून वाईट वाटले. झोप लागण्यास अडचण होती का, की तुम्ही वारंवार जागा झालात?',
    recordSleep: (n) => `धन्यवाद. मी नोंद करतेय की तुम्ही रात्री ${n} वार जागा झालात. अजून काहीतरी जोडू इच्छिता?`,
    recordSleepGeneric: 'तुमच्या झोपेबद्दल धन्यवाद. अजून काहीतरी जोडू इच्छिता?',
    recorded: 'धन्यवाद. मी नोंद केली. अजून काहीतरी जोडू इच्छिता?',
    appetiteDetail: 'सांगितल्याबद्दल धन्यवाद. हे संपूर्ण दिवसभर होते का, की मुख्यतः जेवणाच्या वेळी?',
    recordedAppetite: 'मी नोंद करतेय. अजून काहीतरी जोडू इच्छिता?',
    wellbeingPositive: 'ऐकून आनंद झाला. नोंद करायचे का की आज तुम्हाला चांगले वाटतंय?',
    negativeAck: 'ऐकून वाईट वाटले.',
    symptomWhen: 'ऐकून वाईट वाटले. हे कधी सुरू झाले?',
    notWellAck: 'तुम्हाला वाईट वाटतंय, वाईट वाटते. काय त्रास आहे ते सांगू शकता का?',
    notedSince: (sum) => `समजले. मी नोंद करतेय. हे आरोग्य अपडेट जतन करायचे का?`,
    anythingElse: 'अजून काहीतरी सांगू इच्छिता?',
    readyConfirm: (summary) => `पुष्टी करूया: ${summary}. हे तुमच्या आरोग्य स्मृतीत जतन करायचे?`,
    saved: 'तुमचा अपडेट तुमच्या आरोग्य स्मृतीत जतन झाला.',
    medication: 'सांगितल्याबद्दल धन्यवाद. तुम्ही नियमानुसार औषध घेतले का? मी ती पुष्टी नोंद करू शकते.',
    medicationMissed: 'काही हरकत नाही. एक डोस चुकला हे नोंद करायचे का?',
    greeting: 'नमस्कार! मी इथे आहे. तुम्हाला कसे वाटतंय?',
    thanks: 'स्वागत आहे.',
    unclear: 'मला समजले नाही. तुम्हाला कसे वाटतंय हे थोडे जास्त सांगू शकता का?',
    general: 'मी ऐकतेय. तुम्हाला कसे वाटतंय ते सांगू शकता का?',
  },
}

function resp() { return RESPONSES.en } // current prototype is English-only

// ---------------- observation extraction ----------------
export function extractObservation(text, lang = 'en') {
  const raw = (text || '').trim()
  const category = detectCategory(raw)
  const intent = detectIntent(raw, category)
  const symptoms = []

  if (category === 'sleep') {
    const sd = detectSleepDetail(raw)
    symptoms.push('Sleep issue')
    return { category, intent, sentiment: 'negative', summary: summarizeSleep(raw, sd), symptoms, originalStatement: raw, structured: { sleep: sd }, language: lang }
  }

  const lower = raw.toLowerCase()
  if (category === 'symptoms') symptoms.push(extractSymptom(lower))
  const sentiment = intent === INTENTS.POSITIVE_HEALTH ? 'positive' : intent === INTENTS.NEGATIVE_HEALTH ? 'negative' : 'neutral'
  return { category, intent, sentiment, summary: raw || categoryLabel(category), symptoms, originalStatement: raw, structured: {}, language: lang }
}

function summarizeSleep(raw, sd) {
  if (sd.wokeTimes != null) return `Woke up ${sd.wokeTimes} time${sd.wokeTimes === 1 ? '' : 's'} during the night`
  if (sd.difficulty === 'fall_asleep') return 'Difficulty falling asleep'
  return raw || 'Sleep was not restful'
}

function extractSymptom(lower) {
  const map = [['headache','Headache'],['migraine','Headache'],['fever','Fever'],['dizzy','Dizziness'],['dizziness','Dizziness'],['nausea','Nausea'],['pain','Pain'],['ache','Ache'],['hurt','Pain'],['sore','Pain'],['cough','Cough'],['sick','Unwell'],['unwell','Unwell'],['weak','Weakness'],['weakness','Weakness'],['tired','Fatigue'],['fatigue','Fatigue'],['swelling','Swelling'],['दर्द','Pain'],['दुख','Pain'],['ताप','Fever'],['चक्कर','Dizziness'],['खोकला','Cough']]
  for (const [k, v] of map) if (lower.includes(k)) return v
  return 'Reported symptom'
}

function categoryLabel(cat) {
  return { sleep: 'Sleep', appetite: 'Appetite', energy: 'Energy level', medication: 'Medication confirmation', symptoms: 'Symptoms', wellbeing: 'General wellbeing' }[cat] || 'General wellbeing'
}

// ---------------- conversation state machine ----------------
export function openingMessage() { return resp().opening }

export function processUserMessage(state, rawText, lang, currentObservation = null) {
  const text = (rawText || '').trim()
  const r = resp()

  // ---------- OPENING ----------
  if (state === CONVERSATION_STATES.OPENING) {
    if (!text) return { reply: r.unclear, state, observation: currentObservation, readyToConfirm: false }

    const obs = extractObservation(text, lang)
    const intent = obs.intent

    // general conversation
    if (intent === INTENTS.GREETING) return { reply: r.greeting, state, observation: currentObservation, readyToConfirm: false }
    if (intent === INTENTS.THANKS) return { reply: r.thanks, state, observation: currentObservation, readyToConfirm: false }

    // medication
    if (intent === INTENTS.MEDICATION) {
      const missed = /\b(missed|forgot|not taken|didn'?t take|did not take)\b/i.test(text) || /भूल|विसर/.test(text)
      return { reply: missed ? r.medicationMissed : r.medication, state: CONVERSATION_STATES.ANYTHING_ELSE, observation: { ...obs, category: 'medication' }, readyToConfirm: false }
    }

    // positive wellbeing (SAFE: strict check, no negation, no symptom)
    if (intent === INTENTS.POSITIVE_HEALTH) {
      return { reply: r.wellbeingPositive || r.recorded(categoryLabel(obs.category)), state: CONVERSATION_STATES.ANYTHING_ELSE, observation: obs, readyToConfirm: false }
    }

    // NEGATIVE health is NEVER treated as positive
    if (obs.category === 'sleep') return { reply: r.sleepDetail, state: CONVERSATION_STATES.SLEEP_DETAIL, observation: obs, readyToConfirm: false }
    if (obs.category === 'appetite') return { reply: r.appetiteDetail || r.recorded(categoryLabel(obs.category)), state: CONVERSATION_STATES.APPETITE_DETAIL, observation: obs, readyToConfirm: false }

    if (intent === INTENTS.NEGATIVE_HEALTH) {
      const sym = obs.symptoms[0]
      const since = detectSince(text)
      const genericSym = !sym || sym === 'Reported symptom' || sym === 'Unwell'
      // "not feeling well" style -> reassuring + open-ended
      if (genericSym && isNotWell(text)) return { reply: r.notWellAck, state: CONVERSATION_STATES.ANYTHING_ELSE, observation: obs, readyToConfirm: false }
      // "since yesterday" etc -> note + ask to save (no diagnosis)
      if (since && !genericSym) {
        return { reply: r.notedSince(noteForSince(obs, sym, text), since), state: CONVERSATION_STATES.ANYTHING_ELSE, observation: { ...obs, since, structured: { ...(obs.structured || {}), since } }, readyToConfirm: false }
      }
      // specific symptom -> empathetic + relevant follow-up; no diagnosis; never positive
      return {
        reply: !genericSym ? r.symptomWhen(sym.toLowerCase()) : r.notWellAck,
        state: CONVERSATION_STATES.ANYTHING_ELSE,
        observation: { ...obs, since: since || undefined, structured: { ...(obs.structured || {}), since } },
        readyToConfirm: false,
      }
    }

    // unclear -> ask to explain, don't assume
    if (intent === INTENTS.UNCLEAR) return { reply: r.unclear, state, observation: currentObservation, readyToConfirm: false }

    // general
    return { reply: r.general, state, observation: currentObservation, readyToConfirm: false }
  }

  // ---------- SLEEP_DETAIL ----------
  if (state === CONVERSATION_STATES.SLEEP_DETAIL) {
    const sd = detectSleepDetail(text)
    const base = currentObservation || extractObservation(text, lang)
    let summary
    let reply
    if (sd.wokeTimes != null) { summary = `Woke up ${sd.wokeTimes} time${sd.wokeTimes === 1 ? '' : 's'} during the night`; reply = r.recordSleep(sd.wokeTimes) }
    else if (sd.difficulty === 'fall_asleep') { summary = 'Difficulty falling asleep'; reply = r.recordSleepGeneric }
    else { summary = base.summary || 'Sleep was not restful'; reply = r.recordSleepGeneric }
    const observation = { ...base, category: 'sleep', summary, symptoms: ['Sleep issue'], structured: { sleep: sd }, originalStatement: [base.originalStatement, text].filter(Boolean).join(' ') }
    return { reply, state: CONVERSATION_STATES.ANYTHING_ELSE, observation, readyToConfirm: false }
  }

  // ---------- APPETITE_DETAIL ----------
  if (state === CONVERSATION_STATES.APPETITE_DETAIL) {
    const base = currentObservation || extractObservation(text, lang)
    const observation = { ...base, category: 'appetite', originalStatement: [base.originalStatement, text].filter(Boolean).join(' '), structured: { ...(base.structured || {}), appetiteDetail: text } }
    return { reply: r.recordedAppetite || r.recorded(categoryLabel('appetite')), state: CONVERSATION_STATES.ANYTHING_ELSE, observation, readyToConfirm: false }
  }

  // ---------- ANYTHING_ELSE ----------
  if (state === CONVERSATION_STATES.ANYTHING_ELSE) {
    // negative health reported now is treated as NEW negative, not skipped
    const obs = extractObservation(text, lang)
    if (detectNo(text)) {
      const finalObs = currentObservation
      return { reply: finalObs ? r.readyConfirm(finalObs.summary) : r.readyConfirm('what you shared'), state: CONVERSATION_STATES.CONFIRMING, observation: finalObs, readyToConfirm: true }
    }
    if (obs.intent === INTENTS.NEGATIVE_HEALTH || obs.category === 'symptoms') {
      // incorporate as additional negative info, then re-ask
      const merged = mergeObservation(currentObservation, obs)
      return { reply: r.anythingElse, state: CONVERSATION_STATES.ANYTHING_ELSE, observation: merged, readyToConfirm: false }
    }
    // incorporate additional info
    const merged = mergeObservation(currentObservation, obs)
    return { reply: r.anythingElse, state: CONVERSATION_STATES.ANYTHING_ELSE, observation: merged, readyToConfirm: false }
  }

  return { reply: r.anythingElse, state, observation: currentObservation, readyToConfirm: false }
}

function mergeObservation(current, extra) {
  if (!current) return extra
  return {
    ...current,
    summary: `${current.summary}; ${extra.summary}`,
    symptoms: [...(current.symptoms || []), ...(extra.symptoms || [])],
    originalStatement: `${current.originalStatement || ''} ${extra.originalStatement || ''}`.trim(),
    // never downgrade negative to positive
    sentiment: current.sentiment === 'negative' || extra.sentiment === 'negative' ? 'negative' : (current.sentiment || extra.sentiment),
  }
}

function detectNo(text) {
  const t = (text || '').toLowerCase().trim()
  return /(^|\b)(no|nope|nothing|no nothing|nothing else|नाही|नहीं|नको|नाहि|बस|that's it|thats it|done|ok|okay|ठीक आहे|बस तेवढे)(\b|$)/i.test(t) || t === ''
}

export function savedMessage() { return resp().saved }
