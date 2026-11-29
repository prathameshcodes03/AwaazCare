# AwaazCare 
### Your Family's Shared Health Memory

**A multilingual, voice-first healthcare coordination platform designed to help senior citizens and their families stay connected, informed and organised.**

AwaazCare is a healthcare accessibility prototype built for the **Scaler × Wispr Flow Hackathon**. It aims to make everyday healthcare communication easier for senior citizens through natural voice interactions and shared family health information.

---

##  The Problem

Many senior citizens struggle with complicated digital healthcare applications. At the same time, their children and caregivers may live separately, making it difficult to keep track of everyday health updates, medicines, appointments and follow-up responsibilities.

Important information often gets scattered across phone calls, WhatsApp messages, handwritten notes and individual memories.

**AwaazCare brings these details together in one accessible platform.**

##  Our Solution

AwaazCare enables senior citizens to communicate naturally in their preferred language, including Marathi, Hindi and English.

It transforms everyday conversations into structured health observations, maintains a personal health timeline and helps authorised family members coordinate healthcare responsibilities.

Our goal is simple: make technology easier for seniors while helping families care better, together.

##  Key Features

###  Voice-First AI Assistant
- Natural voice-based health check-ins.
- Designed for Marathi, Hindi and English.
- Understands everyday expressions and mixed-language conversations.
- Converts conversations into structured health observations.

###  Personal Health Memory
- Maintains a timeline of reported health updates.
- Helps families review previous observations.
- Organises symptoms and everyday health information.

###  Family Care Circle
- Shared family health updates.
- Follow-up task coordination.
- Appointment and care activity management.
- Consent-based information sharing.

###  Medicine Management
- Organised medicine schedules.
- Medicine confirmation and reminders.
- Accessible medicine information.

###  Doctor Visit Pack
- Structured summaries of reported symptoms.
- Organised medication information.
- Previous instructions and questions for doctor visits.

###  Family Voice Bridge
- Helps family members communicate across language differences.
- Demonstrates multilingual voice-message translation.
- Makes communication more accessible for seniors.

###  Emergency Assistance
- Easily accessible emergency assistance interface.
- Designed to help seniors reach their trusted contacts.

---

##  Who Is It For?

| Users | How AwaazCare Helps |
|---|---|
| Senior citizens (60+) | Easier healthcare interaction through voice |
| Children and family members | Stay informed about relevant updates |
| Caregivers | Coordinate follow-ups and appointments |

Our initial pilot ambition is to evaluate the experience with approximately 20–30 senior citizens and their families.

##  Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application interface |
| Expo | Development and cross-platform support |
| JavaScript (JSX) | Application development |
| Python / FastAPI | Planned backend architecture |
| Supabase | Planned authentication and database |
| Gemini API | Planned AI conversation and information extraction |
| Bhashini / Whisper | Planned multilingual speech processing |
| Docker | Reproducible application environment |

*Note: Technologies described as planned are part of the intended architecture, not necessarily active integrations in this prototype.*

##  Project Architecture

```text
Senior Citizen
      |
      v
AwaazCare Interface
      |
      v
Voice Conversation
      |
      v
Speech Recognition
      |
      v
AI Information Extraction
      |
      v
User Confirmation
      |
      v
Personal Health Memory
      |
      v
Authorised Family Dashboard
```

The architecture is designed around user confirmation, consent and controlled sharing of health information.

##  Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd AwaazCare
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npx expo start
```

### 4. Run the web prototype

```bash
npx expo start --web
```

### 5. Run using Docker

Make sure Docker Desktop is running.

```bash
docker compose up --build
```

Open the configured application port in your browser:

```text
http://localhost:3000
```

Refer to the Docker configuration and project setup instructions for the actual port and available scripts.

##  Privacy and Healthcare Safety

AwaazCare is designed with the following principles:

- User consent before sharing health information.
- Confirmation of important extracted information.
- No autonomous medical diagnosis.
- No independent modification of medication instructions.
- Controlled access for authorised family members.
- Health observations are not a replacement for professional medical advice.

##  Prototype Scope

This project is a working hackathon prototype, not a production healthcare product.

Some features may use simulated conversations, sample health records and demonstration data. Real speech recognition, AI integrations, backend services and notifications will depend on implementation and available API credentials.

Our focus in this round is to demonstrate the core user experience, accessibility, product concept and technical feasibility.

##  Future Roadmap

- Expand support for regional Indian languages.
- Integrate reliable multilingual speech recognition and text-to-speech.
- Build secure family accounts and real-time synchronisation.
- Improve personalised health-history insights.
- Integrate prescription extraction with user verification.
- Conduct usability testing with senior citizens and caregivers.
- Develop a production-ready mobile application.

##  Demo

**YouTube Demo:** Coming soon.

**Live Prototype:** Coming soon.

##  Team Bug Smashers

Built with  for the **Scaler × Wispr Flow Hackathon**.

**AwaazCare — Your family's shared health memory.**

*Our impact is not about replacing doctors or family caregivers. It is about helping families care better, together.*

## Authentication (local prototype)

AwaazCare has exactly two roles: **Senior Citizen** and **Family / Monitoring**. No admin role exists.

**Real registration + login** (no hardcoded dummy credentials):

- **Register** (`/signup`): full name, email, password (min 8 chars), confirm password, role. Gmail `@gmail.com` accepted; email format validated; emails are trimmed + lower-cased; duplicate emails rejected; role required. No admin.
- **Log in** (`/login`): your own email + password; correct credentials route to the role-specific home. **Password show/hide (Eye / EyeOff).**
- **Passwords are hashed** (salted SHA-256 via `expo-crypto`), never stored in plain text. **Local prototype authentication** — not production-grade account security. No API keys or backend secret. Modular `src/services/authService.js` can be swapped for **Supabase Auth** / another provider.
- **Persistence:** accounts, session, and per-senior health data stored locally (**AsyncStorage on native**, **localStorage on web**); session restored after refresh/restart; **Sign Out clears only the active session — saved data is preserved.**
- **Data isolation:** each senior has an isolated workspace; Family / Monitoring accounts are **linked to one senior** and only access that senior's shared records; no cross-user leakage.

For automated testing, register any account via the UI or `authService.register(...)`. There is no built-in dummy login.
