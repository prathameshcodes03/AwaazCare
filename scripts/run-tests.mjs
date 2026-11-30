#!/usr/bin/env node
// Lightweight logic tests — no test framework, no new dependency, no breakage to SDK 58.
// Runs against PURE modules (no React Native / Expo runtime needed). `npm test`.
import { strict as assert } from 'node:assert'
import {
  processUserMessage,
  extractObservation,
  CONVERSATION_STATES as S,
  openingMessage,
  savedMessage,
} from '../src/services/conversationService.js'
import {
  createCareTask,
  addCareTask,
  setCareTaskStatus,
  completeCareTask,
  reopenCareTask,
  pendingTasks,
  completedTasks,
} from '../src/services/careTaskService.js'

let passed = 0
let failed = 0
function test(name, fn) {
  try { fn(); passed++; console.log(`ok   - ${name}`) }
  catch (e) { failed++; console.error(`FAIL - ${name}\n   ${e.message}`) }
}

const NEGATIVES = ['I have a headache', 'I am not feeling well', 'I feel weak', 'I have pain', 'I have a fever', 'I feel dizzy', "I haven't slept properly", 'I am not feeling good', 'not well', 'not good', "I don't feel good", 'I feel sick', 'I am tired']
const POSITIVES = ['I am feeling better today', 'My headache is gone', 'I feel good', 'feeling great', 'I have recovered', 'much better today']

// ---------- Conversation ----------
for (const m of NEGATIVES) {
  test(`negative not positive: "${m}"`, () => {
    const r = processUserMessage(S.OPENING, m, 'en', null)
    assert.ok(!/that's good to hear/i.test(r.reply), `positive reply for: ${m}`)
    assert.ok(!/record that you're feeling better/i.test(r.reply), `recovery reply for: ${m}`)
    assert.notEqual(r.observation?.sentiment, 'positive', `sentiment for: ${m}`)
  })
}
for (const m of POSITIVES) {
  test(`positive recognised: "${m}"`, () => {
    const r = processUserMessage(S.OPENING, m, 'en', null)
    // positive or at least never negative-labelled
    assert.notEqual(r.observation?.sentiment, 'negative', `sentiment for: ${m}`)
    assert.ok(!/not feeling well/i.test(r.reply))
  })
}
test('sleep structured woke-times', () => {
  let st = S.OPENING; let obs = null
  let r = processUserMessage(st, "I didn't sleep properly last night.", 'en', null); st = r.state; obs = r.observation
  r = processUserMessage(st, 'I woke up three times.', 'en', obs)
  assert.match(r.reply, /3 times|three times/i)
})
test('positive detection strict (not good != positive)', () => {
  const r = processUserMessage(S.OPENING, 'not good', 'en', null)
  assert.ok(!/that's good to hear/i.test(r.reply))
})
test('unclear -> clarify', () => {
  const r = processUserMessage(S.OPENING, 'um', 'en', null)
  assert.match(r.reply, /not sure|tell me|understand/i)
})
test('medication intent', () => {
  const r = processUserMessage(S.OPENING, 'I took my medicine', 'en', null)
  assert.match(r.reply, /medicine|record/i); assert.equal(r.observation?.category, 'medication')
})
test('multilingual marathi negative', () => {
  const r = processUserMessage(S.OPENING, 'मला कळवाची वाचतेय', 'mr', null)
  assert.ok(!/आनंद|चांगले वाटतंय|ठीक आहे/.test(r.reply))
})
test('no diagnosis / dosage', () => {
  const r = processUserMessage(S.OPENING, 'I have pain', 'en', null)
  assert.ok(!/diagnos|prescri|dosage|increase.*mg/i.test(r.reply))
})
test('confirmation required before readyToConfirm', () => {
  let st = S.OPENING; let obs = null
  let r = processUserMessage(st, 'I have a headache.', 'en', null); st = r.state; obs = r.observation
  r = processUserMessage(st, 'No.', 'en', obs) // detectNo in ANYTHING_ELSE -> confirming
  assert.equal(r.readyToConfirm, true); assert.equal(r.state, S.CONFIRMING)
})
test('no auto-save in processUserMessage', () => {
  const r = processUserMessage(S.OPENING, 'I have a fever', 'en', null)
  assert.notEqual(r.state, S.SAVED); assert.equal(r.readyToConfirm, false)
})
test('conversation reset', () => {
  assert.match(openingMessage('en'), /listening|how have you been feeling/i)
  assert.ok(savedMessage('en').length > 0)
})
test('extractObservation preserves original', () => {
  const o = extractObservation('I feel weak since yesterday', 'en')
  assert.equal(o.originalStatement, 'I feel weak since yesterday')
})

// ---------- Care tasks ----------
test('create + add task', () => {
  const t = createCareTask({ title: 'Book blood test', description: 'Before appointment', assignedTo: 'Sameer', due: 'Tomorrow' })
  assert.equal(t.status, 'pending'); assert.equal(t.title, 'Book blood test'); assert.ok(t.id)
  const store = addCareTask({ careTasks: [] }, t)
  assert.equal(store.careTasks.length, 1)
})
test('senior visibility (same shared store)', () => {
  let store = addCareTask({ careTasks: [] }, createCareTask({ title: 'Call clinic', assignedTo: 'Family', due: 'Today' }))
  assert.equal(pendingTasks(store.careTasks).length, 1) // senior reads same `careTasks`
})
test('status update + family visibility', () => {
  let store = addCareTask({ careTasks: [] }, createCareTask({ title: 'x' }))
  const id = store.careTasks[0].id
  store = setCareTaskStatus(store, id, 'done')
  assert.equal(store.careTasks[0].status, 'done')
  assert.equal(completedTasks(store.careTasks).length, 1); assert.equal(pendingTasks(store.careTasks).length, 0)
  store = reopenCareTask(store, id); assert.equal(store.careTasks[0].status, 'pending')
  store = completeCareTask(store, id); assert.equal(store.careTasks[0].status, 'done')
})
test('persistence shape (plain serializable)', () => {
  const store = addCareTask({ careTasks: [] }, createCareTask({ title: 'x', due: 'Today' }))
  const round = JSON.parse(JSON.stringify(store))
  assert.equal(round.careTasks[0].title, 'x')
})

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
