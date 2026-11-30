#!/usr/bin/env node
// `npm run reset-project` — safe cache reset.
//
// Removes only GENERATED artifacts (.expo, web-build, dist, native build caches).
// NEVER deletes or modifies application source, app.json, or persisted user data.
// No dependencies; no network; no source control operations.
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const GENERATED = [
  '.expo',
  'web-build',
  'dist',
  '.turbo',
  path.join('android', 'build'),
  path.join('android', 'app', 'build'),
  path.join('ios', 'build'),
  path.join('node_modules', '.cache'),
]

let removed = 0
for (const rel of GENERATED) {
  const target = path.join(ROOT, rel)
  try {
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true })
      removed++
      console.log(`removed ${rel}`)
    }
  } catch (_e) {
    console.warn(`could not remove ${rel}`)
  }
}

console.log(`reset-project: cleared ${removed} generated artifact(s). Source untouched.`)
