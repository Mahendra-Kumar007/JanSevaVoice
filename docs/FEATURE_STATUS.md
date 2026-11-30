# Feature status

Legend: **Implemented** = exists in the code and was exercised by a test or a scripted run. **Simulated** = works with fictional data or a demo control. **Partial** = some of it exists. **Planned** = not in this version.
"Exercised" below means build, Vitest, pytest or a real HTTP run on the server; **no feature was clicked through in a browser by the assistant that prepared this file**, so UI flows should be checked by hand.

| Feature | Status | Where | Evidence |
|---|---|---|---|
| React SPA, 12 views | Implemented | `frontend/src/components/*`, `App.jsx` | `npm run build` passes |
| English and Hindi voice input, spoken reply, text fallback | Implemented | `speechService.js`, `VoiceAssistantView.jsx` | not browser-tested here |
| Intent router (word-boundary keywords, Hinglish, unknown intent) | Implemented | `aiService.js` | 8 Vitest cases |
| Complaint drafting, validation, reference IDs | Implemented | `ComplaintRegistration.jsx`, `storageService.js` | build only |
| Backend reference ID used when online; "Local only" marker offline | Implemented | `App.jsx`, `api.js` | logic reviewed, flow tested at API level |
| Attachment handling | Partial | `ComplaintRegistration.jsx` | type/size validated, metadata only |
| Escalation engine, Day-5, verified SLA override, draft marked "NOT OFFICIALLY FILED" | Implemented | `escalationEngine.js` | 10 Vitest cases |
| Officer shown only if verified or flagged demo | Implemented | `officerDisplay.js`, tracker, escalation draft | 2 Vitest cases + draft tests |
| Demo Time Simulator | Simulated | `SimulatedClockBar.jsx` | demo tool |
| Citizen / officer sign-in (browser) | Simulated | `LandingAuthView.jsx` | no real identity |
| Demo officers, demo complaints | Simulated | `demoData.js`, `backend/seed.py` | fictional, labelled |
| In-app notifications | Implemented | `notificationService.js` | no SMS/e-mail |
| Analytics, public transparency | Implemented | `analytics/*` | on demo data |
| Scheme directory (8 real + 1 demo sample) | Implemented | `schemesData.js` | plain text-match search; no `lastVerified` |
| Police guidance, no auto-FIR | Implemented | `PoliceGuidanceView.jsx` | links to official portals |
| Backend: create Draft, submit, list, get, timeline, assignments | Implemented | `backend/app/main.py` | pytest + real HTTP run |
| Backend: officer status update, reassign (history kept), audit log | Implemented | `backend/app/main.py` | pytest + real HTTP run |
| Server-side role check (HS256, signature and expiry verified) | Implemented (demo-grade) | `backend/app/auth.py` | forged and expired tokens rejected in tests |
| react-i18next, `en.json`/`hi.json`, key-parity test | Partial | `i18n.js`, `locales/*` | 9 of 22 component files do not use the translation hook |
| Escalation ladder (appellate, CPGRAMS appeal) | Planned | - | only the first step exists |
| Copy / print of the escalation draft | Planned | - | |
| Scheme `lastVerified`, `sourceUrl`, eligibility helper, better ranking | Planned | - | |
| Data export / delete, first-visit notice | Planned | - | |
| PWA / offline shell | Planned | - | |
| Backend rate limiting | Planned | - | |
| Keyboard and 360px accessibility audit | Planned | - | some `aria` attributes exist |
| GitHub Actions CI | Planned | - | |
| Live CPGRAMS/UMANG submission, Aadhaar/DigiLocker, real officer directory, SMS/WhatsApp | Planned | - | needs authorisation from the authorities |
