# AwaazCare

### Your family's shared health memory.

AwaazCare is a **voice-first family healthcare coordination prototype** for **senior citizens** and **their authorised family**, built with **React Native + Expo**. It helps seniors share how they're feeling simply (by voice or text), keeps a personal health memory, and lets family see shared updates and coordinate care — with **confirmation before anything is saved**.

> **Language scope (this prototype version):** **Current prototype supports English only. Hindi and Marathi support are not included in this prototype version. Multilingual support can be added in a future release.** Speech recognition + TTS use **English (`en-IN`)**; conversation is English.

**Prototype scope.** This is a hackathon prototype, not a medical device. It does **not** diagnose, replace a doctor, or change medication. **No production backend, no mandatory API keys, no paid services, no cloud sync.** Voice, emergency and translation features are honest about what is simulated. See [Privacy & safety](#privacy-and-safety-limitations) and [Prototype limitations](#prototype-limitations).

---

## 1. Project introduction

**AwaazCare — Your family's shared health memory.** Seniors often manage health information across paper notes, phone calls, messages and appointments; families living apart can't easily see daily updates. AwaazCare lowers the digital burden: speak naturally in **English**, review + confirm what was heard, keep a shared timeline, track medicines/appointments, and coordinate follow-up tasks with authorised family.

## 2. Problem statement
Health information is **fragmented**; seniors struggle with dense forms; families can't stay informed; follow-ups are easily missed. Voice + shared memory reduces burden **without forcing clinical accuracy or removing senior control.**

## 3. Proposed solution
A **voice-first, two-role, local-first** app:
**Speak → Understand → Confirm → Save → Family sees.** Real speech-to-text where supported + honest fallback; **local rule-based** conversation; **explicit confirmation before saving**; **no unconfirmed health data**; **no diagnosis**; **no dosage changes.**

## 4. Target users
- **Senior citizens (60+)** — simple, accessible, voice-first.
- **Family / Monitoring** — adult children, caregivers (authorised); shared updates + care coordination.

## 5. Key differentiating features
- **Voice-first check-in** in **English** with honest capability detection + **text fallback**; **simulated clearly labeled where needed.**
- **Confirmation-before-save** + structured observation extraction; **original message preserved.**
- **Safe intent handling:** negative symptoms are **never** treated as positive; no diagnosis; no dosage changes.
- **Personal Health Memory:** chronological, searchable, confirmed timeline.
- **Family Care Circle:** **two roles only**; **authorised linked senior**; shared **care tasks**; **senior↔family** shared status.
- **Medicines + appointments + emergency** (simulated emergency, honest).
- **Accessible, responsive, premium** UI; **local persistence**; **no key / no backend**; **Docker web.**

## 6. Actual implemented functionality
**Senior Citizen** (`app/(senior)/`): registration/login; home; **Talk to AwaazCare**; Health History; Medicines (+taken); Appointments; Family; **Care Tasks**; Emergency (simulated); sign-out.
**Family / Monitoring** (`app/(family)/`): registration/login; Dashboard; Health Timeline; Medicines; Appointments; **Care Tasks**; **Family Voice Bridge** (simulated translation); Senior Profile; sign-out.
**Auth** (`src/services/authService.js`): unique email, **salted SHA-256 hash**, two roles, session restoration, **logout clears session only**; **per-senior isolation + family linked senior**. 
**Voice** (`src/services/`): `speechRecognitionService`, `textToSpeechService`, `conversationService`, `healthService`, `voiceService`, `careTaskService`.
**Storage** (`src/storage.js`): **AsyncStorage (native)** + **localStorage (web)** + file fallback; single shared local store; **no `.env`, no secrets.**
**UI:** `src/components/{ui,layout,brand}`, `src/theme`, `src/navigation`, `AwaazCareLogo`, responsive, safe-area, 5-tab bottom nav + desktop sidebar.
**Navigation:** `expo-router`; two roles; role guards; **no Admin**.

### NOT implemented (do not read as built)
**Doctor Visit Pack — planned only.** Family Voice Bridge translation **simulated**. Emergency **simulated**. **No** scheduled push notifications. **No** real-time/multi-device sync. **No** clinical validation. No real Gemini/Bhashini/Whisper/Supabase/FastAPI.

## 7. Technology stack
React Native · Expo SDK 58 · React Native 0.88 · JavaScript/JSX · expo-router · expo-speech-recognition (+ Android `SpeechRecognizer`, custom **dev build**) · **expo-dev-client** · expo-speech · Web Speech API (browser, where supported) · **AsyncStorage** (+web `localStorage`, file fallback) · expo-crypto · expo-file-system · lucide-react-native + react-native-svg · Docker Compose. **No mandatory backend; no mandatory API keys; no paid services.**

## 8. Architecture overview
```
app/ (expo-router)
  index / onboarding / login / signup / +not-found
  (senior)/  home talk health-history medicines appointments family care-tasks emergency
  (family)/  dashboard health-timeline medicines appointments voice-bridge care-tasks senior-profile family
src/
  services/  authService conversationService healthService careTaskService
             speechRecognitionService textToSpeechService voiceService
  storage.js (AsyncStorage/web/file)   contexts/AuthContext.js
  components/{ui,layout,brand}  theme  navigation  utils  data
server.js (web static + SPA fallback, port 3000)   Dockerfile   docker-compose.yml
```
**Voice is modular:** provider-agnostic `speechRecognitionService` + `textToSpeechService`; `conversationService` separate; `healthService` saves confirmed only; **no unconfirmed saving**; safe intent; **`expo-speech` TTS preserved.**

**Speech recognition reality:**
- **Web:** browser `SpeechRecognition`/`webkitSpeechRecognition` where supported; mic permission; no key; **unsupported→honest + text input.**
- **Native Android/iOS:** `expo-speech-recognition`; **`RECORD_AUDIO`**; `expo-speech-recognition` plugin; **custom Expo development build** (`expo-dev-client`; `npx expo prebuild` + `npx expo run:android`); **not Expo Go**; **not verified on hardware in this prototype.**
- **Unsupported / no mic / no permission / no-speech:** honest + **text fallback**; **never fake listening**; **not silently switching language.**
**TTS:** `expo-speech`; replay/stop; **English voice where device voice exists**; **text always shown**; not speaking over mic. **No claim guaranteed voice.**

## 9. Setup instructions
```bash
git clone https://github.com/prathameshcodes03/AwaazCare.git && cd AwaazCare
npm install
npx expo start            # then: web / iOS / Android
npx expo start --web      # browser
```
- **No `.env`, no API keys, no backend.** `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `npx expo export -p web`. Scripts: `npm start`, `npm run android`, `npm run ios`, `npm run web`, `npm run lint`, `npm test`, `npm run reset-project`.
- **Expo Go vs custom dev build:** plain Expo Go can run the app, but **native speech recognition (`expo-speech-recognition`) is NOT in Expo Go**; you need a **custom Expo development build**. `expo-speech` TTS works in both.
- **Android real speech (English-only, `en-IN`):**
  ```bash
  npx expo install expo-dev-client
  npx expo install expo-speech-recognition
  npx expo prebuild -p android --clean     # verify android/app/src/main/AndroidManifest.xml RECORD_AUDIO + <queries>android.speech.RecognitionService
  npx expo run:android                     # custom dev build on connected device
  npx expo start --dev-client              # Metro; NOT Expo Go
  ```
  (`npm run android` = `expo run:android`.) **`RECORD_AUDIO` permission; grant mic; `en-IN`.** **Not verified on physical hardware here; do not claim hardware-tested until actually tested on a device.**
- `npm run reset-project` — **safe**: clears generated caches only; no source/data loss. `npm test` — lightweight logic tests.

## 10. Docker Compose instructions
```bash
docker compose up --build        # one command
# open http://localhost:3000
```
`Dockerfile` (node20-alpine, `npm ci`, `npx expo export -p web`, static `server.js`), `docker-compose.yml` `ports 3000:3000`, `PORT=3000`, `.dockerignore`. **No `.env`, no secrets, no backend.** SPA fallback; `0.0.0.0`. `npm run web` for non-Docker browser.
> **Docker was not executed in the build environment; verify locally.** No secret required.

## 11. Demo credentials
**Local prototype authentication; NOT production security.** Register any account. **No hardcoded dummy login.** (Earlier dummy credentials removed.) To demo without registering, register a Senior + Family on the same device; linked family shares the senior's data. _(No seeded demo accounts.)_

## 12. Privacy and safety limitations
- **Local-only**; data on device; **not synchronised across devices**; **not production-grade security.**
- Passwords **salted-hashed** (not plaintext); honest labeling; **not** Supabase/production auth yet; no real consent flow.
- **Not a medical device; no diagnosis; no dosage changes; user-reported ≠ verified clinical fact; confirmation required; original preserved.**
- **Simulated:** Family Voice Bridge translation; emergency workflow; native reminder. **Real speech recognition** only where supported + permitted; **TTS only where device voice exists.**
- **Emergency is simulated;** call real emergency services (**112** in India); a tap-to-dial control (if present) is user-initiated, **never silently placing a call.**

## 13. Prototype limitations
No production backend; no multi-device sync; no production auth; **no clinical validation**; local rule-based conversation (not LLM); **not LLM/AI**; simulated Voice Bridge translation; simulated emergency; no scheduled push notifications; **no verified native hardware test**; TTS/recognition depends on OS; no automated e2e; **Doctor Visit Pack planned**; responsive verified programmatically.

## 14. Future roadmap (NOT built)
Supabase/FastAPI + production auth + **multi-device sync**; real multilingual voice translation; stronger clinical safety + review; real emergency contacting; notifications; **Doctor Visit Pack**; automated e2e; etc. **No Admin role.**

## 15. YouTube demonstration link
**Placeholder:** `https://youtu.be/…` _(public or unlisted, ≤ 3 min; to be added. Not claiming a video exists.)_ See [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).

## 16. Pitch deck reference
**[`docs/PITCH_DECK.md`](docs/PITCH_DECK.md)** + **[`docs/PITCH_DECK.pdf`](docs/PITCH_DECK.pdf)** (if generated in this environment). No invented traction/partnerships; estimates labeled; sources for external market figures.

---

### Honesty note
Features are **implemented / simulated / planned**, never conflated. Verified where stated; **not claiming tests not run.**
