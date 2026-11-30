# AwaazCare — 3-Minute YouTube Demo Script

**English-only prototype.** Max 3:00. Public/unlisted. No uploaded-video claim. URL placeholder `https://youtu.be/…`

## Demo data (clean install)
- **Senior:** register `senior.demo@example.com`, password ≥8, **Senior Citizen**, name e.g. **"Lata Joshi"**.
- **Family:** register `family.demo@example.com`, **Family / Monitoring**, name e.g. **"Sameer Joshi"**; same device/browser.
- Seeded medicine Amlodipine 5 mg, Metformin 500 mg, Multivitamin; sample Dr. Anita Desai.
- **Voice (native best-effort; typed fallback ready):** **"I didn't sleep properly last night."** → **"I woke up three times."** → **"No."** **English.**
- `npx expo start --web` (or Docker :3000). No keys. Native Android voice = custom dev build. **Say what's simulated.**

## Timed narration (~3:00)
**0:00–0:20** Problem + AwaazCare + no medical claims.
**0:20–0:40** Senior register/login; home; one Talk + next med + Emergency + tabs.
**0:40–1:30** Tap mic (permission); English; negative-safe empathetic; TTS. Say sleep details; no→confirm.
**1:30–1:50** Original + extracted (`Sleep`, `Woke up 3 times`, date); **Confirm & save** (persist verified); Edit/Try again. **not diagnosis.**
**1:50–2:15** Senior Health History + Medicines.
**2:15–2:40** Logout; Family login; same update; **Care Tasks**; **Family Voice Bridge** labeled simulated.
**2:40–3:00** Differentiator + close: confirm-before-save, negative-safe English voice, shared family memory, senior-first, local-first, honest, no keys, Docker. **Speak→Confirm→Save→Family.** English-only.

## Checklist
Clean state; no secrets; senior+family; mic granted; **honest fallback**; hide personal data; slow pace; no fake clinical; show confirm/persistence/care task/simulated labels; **no claimed uploaded video.**

## Closing pitch
Simple to speak, safe to confirm, shared with family. English-only. **[Insert YouTube URL]** · `docs/PITCH_DECK.md`.
