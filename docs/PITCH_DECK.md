# AwaazCare: Your family's shared health memory

*Hackathon pitch deck — concise, honest, prototype-focused.* **Current prototype: English-only.** Brand: Forest Green `#315B4C`, Warm Ivory `#F7F5EF`, Soft Sage `#DCE7DC`, White `#FFFFFF`, Charcoal `#292D2A`. **No invented traction, partnerships, or clinical validation.**

## 1. Title
**AwaazCare — Your family's shared health memory.** Voice-first family healthcare for seniors + authorised family. React Native + Expo. Two roles only. Local-first. **No API keys.**

## 2. Problem
Health information is **fragmented** across paper notes, phone calls, messages and appointments. Seniors may struggle with dense forms. Families living apart can't see daily updates. Follow-ups and medicines are easily missed.

## 3. Solution
**Voice-first** check-in in **English** → structured observation → **explicit confirmation** → **shared local health memory** + family coordination. **No diagnosis. No dosage changes. Nothing saved unconfirmed. Honest fallback.**

## 4. How it works
**Speak → Understand → Confirm → Save → Family sees.** tap **Talk to AwaazCare** (or type); real speech-to-text where supported; **local rule-based** intent; empathetic; confirm/edit/cancel; persist-verified; **authorised family** timeline + **care tasks** + medicines + appointments.

## 5. Key features
**Personal Health Memory**; voice + TTS + text fallback; **confirm-before-save**; safe intent (negative≠positive); **Medicines** + taken; **Appointments**; **Family Care Circle**; **Care Tasks**; **Emergency** (simulated, honest); **Family Voice Bridge** (simulated, English-only); accessible responsive senior UX. **Doctor Visit Pack = planned.**

## 6. Target users
**Senior citizens (60+). Family / Monitoring** (authorised linked senior). **Two roles only. No Admin.**

## 7. Market opportunity (approx; sources; estimates, not traction)
**India 60+ ≈ 157M (~11%, ~156.7M in 2024).** Sources: **WHO SEARO India Healthy Ageing 2024**; **NITI Aayog Senior Care Reforms 2024**; **UN World Population Prospects 2024**; **UNFPA/IIPS ~319M (19.5%) by 2050.** Pilot ~20–30 seniors + families. **Not claiming share.**

## 8. Technology & architecture
React Native · Expo SDK 58 · RN 0.88 · JS/JSX · expo-router · **expo-speech-recognition** (native `SpeechRecognizer`; **custom dev build**) · **Web Speech API** where supported · **expo-speech** TTS · **AsyncStorage + web + file** · expo-crypto · lucide. **Local rule-based. No backend. No paid keys. Docker :3000. Two roles. English-only prototype.**

## 9. Cost & dependency strategy
**No paid keys, no mandatory backend, no paid services, no env.** Voice relies on OS/browser engines + permission + (web) network; **no LLM cost; no Gemini/Bhashini/Whisper.** **If providers become costly/unavailable:** graceful honest fallback + working text input; local-first core works offline; swap provider behind service seams; **future cloud (Supabase/FastAPI + sync) = roadmap.**

## 10. Launch strategy & first users
**First ~20–30 senior + family pilot; no clinical claims; accessibility.** Next community/NGO + clinic; then cloud sync + production auth + clinical safety + real emergency + **Doctor Visit Pack.** No invented partnerships.

## 11. Roadmap
**Now:** two-role local app; voice+confirm; memory; medicines; appointments; care tasks; Docker. **Next:** cloud sync; prod auth; clinical safety; real voice-message translation; real emergency; **multilingual support (Hindi/Marathi re-added) in future**; notifications; e2e. **English-only now. No Admin.**

## 12. Closing
**AwaazCare helps families stay informed and connected — and seniors stay in control.** Speak simply. Confirm. Remember. Coordinate. No diagnosis. No unconfirmed saving. Two roles. Local-first. Honest. **English-only.**

---
**Current prototype supports English only. Hindi and Marathi are not included in this prototype version; multilingual support can be added in a future release.** No clinical validation; no invented market share. PDF rendered from this file where supported.
