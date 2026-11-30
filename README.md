# AwaazCare

### Your family's shared health memory.

AwaazCare is a **voice-first family healthcare coordination prototype** for **senior citizens** and **their authorised family**, built with **React Native and Expo**. It helps seniors share how they are feeling through voice or text, maintains a personal health memory, and allows family members to view shared updates and coordinate care, with confirmation required before anything is saved.

> **Language scope:** The current prototype supports English only. Hindi and Marathi are not included in this version. Multilingual support may be added in a future release. Speech recognition and text-to-speech use English (`en-IN`).

> **Prototype scope:** This is a hackathon prototype, not a medical device. It does not diagnose, replace a doctor, or change medication. There is no production backend, no mandatory API keys, no paid services, and no cloud synchronization. Voice, emergency, and translation features are clearly identified when simulated.

---

## 1. Project Introduction

Seniors often manage health information across paper notes, phone calls, messages, and appointments. Families living apart may find it difficult to stay informed about their loved ones' daily health updates.

AwaazCare aims to reduce this communication burden by allowing seniors to speak naturally in English, review and confirm what was understood, maintain a shared health timeline, track medicines and appointments, and coordinate follow-up tasks with family members.

## 2. Problem Statement

Health information is fragmented. Seniors may struggle with complex digital forms, families cannot always stay informed, and important follow-ups can be missed.

AwaazCare uses voice interaction and shared health memory to simplify communication without removing senior control or presenting user-reported information as a clinical diagnosis.

## 3. Proposed Solution

A voice-first, two-role, local-first application built around the following workflow:

**Speak → Understand → Confirm → Save → Family sees**

- Speech-to-text where supported, with an honest text-input fallback.
- Local rule-based conversation processing.
- Explicit confirmation before saving health observations.
- No unconfirmed health data.
- No medical diagnosis or medication dosage changes.

## 4. Target Users

- **Senior Citizens (60+):** A simple and accessible way to share health updates.
- **Family / Monitoring:** Adult children and caregivers who coordinate care and stay informed about shared updates.

## 5. Key Features

- **Voice-first Check-ins:** English speech interaction with text-input fallback.
- **Confirmation Before Saving:** Users review recognized information before it is stored.
- **Structured Health Observations:** Converts supported inputs into organized health records while preserving the original message.
- **Safe Intent Handling:** Negative symptoms are not treated as positive observations. The application does not diagnose or recommend dosage changes.
- **Personal Health Memory:** A chronological, searchable timeline of confirmed observations.
- **Family Care Circle:** Two roles with linked senior information and shared care tasks.
- **Medicine Management:** Track medicines and mark them as taken.
- **Appointment Management:** Organize upcoming appointments.
- **Care Tasks:** Coordinate follow-up activities between senior and family.
- **Emergency Assistance:** Demonstration workflow with simulated emergency functionality.
- **Local Persistence:** Stores prototype data locally without requiring a cloud backend.

## 6. Implemented Functionality

### Senior Citizen Interface

Located in `app/(senior)/`.

- Registration and login.
- Senior dashboard.
- Talk to AwaazCare.
- Health History.
- Medicine management.
- Appointment management.
- Family section.
- Care Tasks.
- Emergency assistance (simulated).
- Sign out.

### Family / Monitoring Interface

Located in `app/(family)/`.

- Registration and login.
- Family dashboard.
- Health Timeline.
- Medicine management.
- Appointment management.
- Care Tasks.
- Family Voice Bridge (simulated translation).
- Senior Profile.
- Sign out.

### Authentication

Located in `src/services/authService.js`.

- Unique email handling.
- Salted SHA-256 password hashing.
- Two supported roles.
- Session restoration.
- Logout clears the session.
- Per-senior data isolation and family-linked senior access.

This is prototype-level local authentication, not production-grade authentication.

### Voice Services

Located in `src/services/`.

- `speechRecognitionService.js`
- `textToSpeechService.js`
- `conversationService.js`
- `healthService.js`
- `voiceService.js`
- `careTaskService.js`

### Storage

Located in `src/storage.js`.

- AsyncStorage for native applications.
- localStorage for web.
- File-system fallback where configured.
- Local data persistence without a mandatory backend.

### Navigation and UI

- Expo Router.
- Two user roles.
- Role-based navigation guards.
- Reusable UI, layout, and brand components.
- Responsive layouts.
- Safe-area support.
- Bottom-tab navigation and desktop sidebar.

### Not Implemented

The following should not be considered completed features:

- Doctor Visit Pack — planned.
- Family Voice Bridge translation — simulated.
- Emergency workflow — simulated.
- Scheduled push notifications — not implemented.
- Real-time or multi-device synchronization — not implemented.
- Clinical validation — not implemented.
- Production authentication — not implemented.
- Real Gemini, Bhashini, Whisper, Supabase, or FastAPI integration — not implemented.

## 7. Technology Stack

| Category | Technology |
|---|---|
| Mobile framework | React Native |
| Development framework | Expo SDK 58 |
| React Native version | 0.88 |
| Language | JavaScript / JSX |
| Navigation | Expo Router |
| Speech recognition | expo-speech-recognition |
| Native Android speech | Android SpeechRecognizer |
| Development client | expo-dev-client |
| Text-to-speech | expo-speech |
| Web speech | Web Speech API, where supported |
| Native storage | AsyncStorage |
| Web storage | localStorage |
| Cryptography | expo-crypto |
| File handling | expo-file-system |
| Icons | lucide-react-native |
| SVG rendering | react-native-svg |
| Web containerization | Docker Compose |

The prototype does not require mandatory API keys, a paid AI service, or a cloud backend.

## 8. Architecture Overview

```text
AwaazCare/
|
|-- app/
|   |-- index
|   |-- onboarding
|   |-- login
|   |-- signup
|   |-- +not-found
|   |
|   |-- (senior)/
|   |   |-- home
|   |   |-- talk
|   |   |-- health-history
|   |   |-- medicines
|   |   |-- appointments
|   |   |-- family
|   |   |-- care-tasks
|   |   |-- emergency
|   |
|   |-- (family)/
|       |-- dashboard
|       |-- health-timeline
|       |-- medicines
|       |-- appointments
|       |-- voice-bridge
|       |-- care-tasks
|       |-- senior-profile
|
|-- src/
|   |-- services/
|   |   |-- authService.js
|   |   |-- conversationService.js
|   |   |-- healthService.js
|   |   |-- careTaskService.js
|   |   |-- speechRecognitionService.js
|   |   |-- textToSpeechService.js
|   |   |-- voiceService.js
|   |
|   |-- storage.js
|   |-- contexts/
|   |-- components/
|   |   |-- ui/
|   |   |-- layout/
|   |   |-- brand/
|   |
|   |-- theme/
|   |-- navigation/
|   |-- utils/
|   |-- data/
|
|-- server.js
|-- Dockerfile
|-- docker-compose.yml
|-- package.json
|-- app.json
|-- README.md
```

### Voice Architecture

Voice functionality is separated into independent services:

- `speechRecognitionService` handles speech recognition.
- `textToSpeechService` handles spoken responses.
- `conversationService` processes recognized or typed messages.
- `healthService` manages confirmed health observations.

Health observations are saved only after explicit user confirmation.

### Speech Recognition

**Web:**
- Uses browser `SpeechRecognition` or `webkitSpeechRecognition` where supported.
- Requires microphone permission.
- Falls back to text input when speech recognition is unavailable.

**Native Android / iOS:**
- Uses `expo-speech-recognition`.
- Requires microphone permission.
- Requires a custom Expo development build.
- Expo Go does not include this native speech recognition module.

**Fallback handling:**

- Unsupported devices.
- Missing microphone permissions.
- No speech detected.
- Recognition errors.
- Recognition timeouts.

The application provides text input as a fallback rather than pretending that speech recognition is working.

### Text-to-Speech

Uses `expo-speech`.

- English voice where available on the device.
- Speech replay and stop controls.
- Text remains visible.
- Prevents overlapping speech and microphone recording.

Voice availability depends on the device's installed speech services and voices.

## 9. Setup Instructions

### Prerequisites

- Node.js.
- npm.
- Git.
- Expo-compatible development environment.

### Clone the Repository

```bash
git clone https://github.com/prathameshcodes03/AwaazCare.git

cd AwaazCare
```

### Install Dependencies

```bash
npm install
```

### Start the Application

For web:

```bash
npx expo start --web
```

For the standard Expo development server:

```bash
npx expo start
```

The application can be opened using a compatible development client or other supported Expo environment.

### Expo Go vs Custom Development Build

Expo Go does not include the native `expo-speech-recognition` module.

To test native speech recognition, use a custom Expo development build.

### Android Development Build

Install the required development dependencies:

```bash
npx expo install expo-dev-client

npx expo install expo-speech-recognition
```

Generate the Android native project:

```bash
npx expo prebuild --platform android
```

Build and install the application on a connected Android device:

```bash
npx expo run:android
```

Start the development server:

```bash
npx expo start --dev-client
```

Grant microphone permission when prompted.

The prototype uses English speech recognition (`en-IN`).

### Available Scripts

```bash
npm start
npm run android
npm run ios
npm run web
npm run lint
npm test
npm run reset-project
```

Refer to `package.json` for the currently configured scripts.

## 10. Docker Compose

The project includes Docker configuration for running the web version.

Start the application:

```bash
docker compose up --build
```

Open:

```text
http://localhost:3000
```

The Docker configuration uses:

- Node.js 20 Alpine.
- npm dependency installation.
- Expo web export.
- Static web serving through `server.js`.
- Port 3000.
- SPA fallback routing.

Docker execution has not been verified in the current build environment. Verify locally before relying on it for deployment.

No `.env` file, API key, or backend service is required.

## 11. Demo Credentials

AwaazCare uses local prototype authentication.

- Register a Senior Citizen account.
- Register a Family account.
- Link the family account to the senior as supported by the prototype workflow.
- Use the same device to demonstrate shared local data.

There are no seeded demo accounts or hardcoded dummy login credentials.

This authentication system is not production-grade.

## 12. Privacy and Safety Limitations

- Data is stored locally on the device or browser.
- Data is not synchronized across different devices.
- Authentication is prototype-level, not production-grade.
- Passwords are salted and hashed rather than stored as plaintext.
- No production cloud authentication is implemented.
- No real consent-management system is implemented.
- Health observations are user-reported information, not verified clinical facts.
- The application does not diagnose medical conditions.
- The application does not recommend medication dosage changes.
- Confirmation is required before saving health observations.

### Simulated Functionality

- Family Voice Bridge translation.
- Emergency workflow.
- Native reminder functionality.

Real speech recognition is available only where the device supports it and the required permissions are granted.

In India, the emergency number is 112. AwaazCare's emergency workflow is simulated and should not be relied upon as an emergency dispatch service.

## 13. Prototype Limitations

The current prototype has the following limitations:

- No production backend.
- No multi-device synchronization.
- No production authentication.
- No clinical validation.
- Local rule-based conversation processing, not an LLM.
- No real AI diagnosis or medical recommendation.
- Simulated Family Voice Bridge translation.
- Simulated emergency functionality.
- No scheduled push notifications.
- Speech recognition and text-to-speech depend on device and operating-system support.
- No automated end-to-end test suite.
- Doctor Visit Pack is planned, not implemented.

## 14. Future Roadmap

Potential future improvements include:

- Cloud synchronization using Supabase or FastAPI.
- Production-grade authentication.
- Real multilingual voice support and translation.
- Improved clinical safety and professional review.
- Real emergency communication integrations.
- Scheduled notifications.
- Doctor Visit Pack.
- Automated end-to-end testing.

These are roadmap items and are not part of the current prototype.

## 15. YouTube Demonstration

A public or unlisted YouTube demonstration video will be added here.

The intended demonstration duration is three minutes or less.

## 16. Pitch Deck

Refer to the project pitch deck and supporting documentation in the `docs/` directory.

- `docs/PITCH_DECK.md`
- `docs/PITCH_DECK.pdf`

These files should be present in the repository before submission.

---

## Project Philosophy

AwaazCare is designed around a simple principle:

**Helping families stay informed and connected while keeping seniors in control of their own health information.**

Speak naturally. Review carefully. Confirm before saving. Coordinate care together.

**No diagnosis. No unconfirmed saving. Two roles. Local-first.**