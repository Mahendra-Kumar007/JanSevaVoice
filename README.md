<div align="center">

# 🎙️ JANSEVA VOICE
### *"Awaaz Aapki, Seva Sabki."*

![React](https://shields.io)
![Vite](https://shields.io)
![Tailwind CSS](https://shields.io)
![FastAPI](https://shields.io)
![SQLite](https://shields.io)

> ⚠️ **Hackathon MVP — Not an official government portal.**

[Features](#4-key-features) • [Architecture](#5-architecture) • [Setup](#7-setup-instructions-for-windows) • [Demo Data](#10-demo-data-explanation)

</div>

---
# JANSEVA VOICE — *"Awaaz Aapki, Seva Sabki."*

A multilingual, voice-first civic assistance and grievance accountability hackathon MVP built with React, Vite, Tailwind CSS, Web Speech API, and an optional FastAPI + SQLite backend.

---

## 1. Problem Statement
Ordinary citizens often struggle to discover relevant government welfare schemes, draft clear public grievances across language barriers, track which department or officer is responsible for a pending issue, and understand when or how to escalate delayed complaints without getting lost in fragmented portals.

## 2. Proposed Solution
**JanSeva Voice** provides a unified, voice-first civic assistance platform that helps citizens:
- Speak or type in **English** or **Hindi** to draft complaints or search government schemes.
- Save local grievance drafts with unique reference IDs and clear links to verified official portals (`CPGRAMS`, `UMANG`, `National Consumer Helpline`).
- Inspect a transparent **activity timeline** (Draft, Submitted, Assigned, Under Review, Action Taken, Resolved, Reassigned, Escalated events), **officer assignment & reassignment history**, and **resolution accountability records**.
- Test a configurable **10-day smart escalation engine** (with Day 5 reminders and citizen-approved escalation drafts) using a built-in **Demo Time Simulator**.
- Access neutral **Police Complaint Guidance** that never auto-files FIRs for civic delays.

## 3. Target Users
- **Citizens**: Discovering welfare schemes, drafting grievances by voice/text, tracking complaint timelines, and reviewing escalation drafts.
- **Department Officers / Nodal Admins (Demo Role)**: Inspecting assigned queues, updating status transitions, reassigning cases with preserved history, and logging resolution details + audit entries.
- **Public Stakeholders**: Viewing anonymized department aggregates and published resolution summaries on the Public Transparency page.

## 4. Key Features
- **Module 1 — Simulated Auth & User Profile**: Citizen & Officer/Admin demo login, language preference (`en`/`hi`), minimal data collection (no Aadhaar/PAN/passwords).
- **Module 2 — Bilingual Voice Assistant (English and Hindi only)**: Prominent Web Speech API microphone (`en-IN`, `hi-IN`), editable transcript before submission, text fallback, and speech synthesis output.
- **Module 3 — Complaint Registration**: Title, department, minimal location, voice-to-text dictation, validated document upload UI (JPG/PNG/WEBP/PDF <= 2 MB), review & edit step, unique ID (`JSV-YYYYMMDD-XXXXXX`), labeled `"Draft / Saved in JanSeva Voice"`.
- **Module 4 & 5 — Tracking, Officer Accountability & Resolution Details**: Search/filter by ID/status/department/source, full timeline, reassignment history, `"Resolved By"` officer details, immutable-style audit log, and `"Officer details not available / Not verified"` fallback.
- **Module 6 — 10-Day Smart Escalation & Simulated Clock**: Day 5 demo reminder, verified SLA override over 10-day fallback, timer inactive on local drafts, editable escalation draft for citizen review/approval, and `+1d/+5d/+10d` time simulator.
- **Module 7 — Police Guidance**: Explicit non-auto-filing safeguard, conditional criminal-indicator triage, editable citizen draft, and verified `112` / `cybercrime.gov.in` / `digitalpolice.gov.in` links.
- **Module 8 — Government Scheme Discovery**: Searchable across 8 welfare categories (`Education`, `Scholarship`, `Agriculture`, `Employment`, `Women & Child Welfare`, `Health`, `Housing`, `Pension & Social Welfare`) with verified official `.gov.in`/`.nic.in` links and strict eligibility disclaimers. The directory has 8 real schemes plus 1 clearly flagged demo sample.
- **Module 9 & 12 — Department Analytics & Public Transparency**: Dynamically computed KPIs, department distribution bars, resolution trend, and anonymized public ledger.
- **Module 10 — Officer / Admin Desk**: Role-gated status updates, reassignment with preserved history, and resolution recording.
- **Module 11 — Notification Center**: In-app Day 5 reminders, overdue alerts, escalation draft notifications, and status updates.
- **Module 14 — Privacy & Legal Disclaimer**: Dedicated policy page and `.env.example` secret hygiene.

## 5. Architecture
```text
JanSevaVoice/
├── .env.example                 # Environment variable placeholders (no secrets)
├── .gitignore                   # Excludes node_modules, dist, .env, *.db, __pycache__
├── README.md
├── start.bat                    # Windows launcher for optional backend + frontend
├── backend/                     # Optional FastAPI + SQLite API
│   ├── app/
│   │   ├── auth.py              # demo-grade HS256 token (verified signature + expiry)
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests/test_phase3.py     # pytest suite (shared in-memory SQLite)
│   ├── seed.py                  # idempotent fictional demo officers/complaints
│   ├── requirements.txt  requirements-dev.txt
│   └── test_backend.py          # quick smoke test (uses a temporary database)
├── docs/                        # FEATURE_STATUS.md, REPORT_NOTES.md
└── frontend/                    # Standalone deployment-ready React + Vite app
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── data/                # demoData.js, schemesData.js, portalsData.js
        ├── i18n.js, locales/    # react-i18next, en.json / hi.json (key-parity test)
        ├── services/            # storageService, escalationEngine, officerDisplay, speechService, aiService, notificationService, api
        └── components/          # auth, layout, dashboard, complaints, voice, schemes, police, officer, analytics, notifications, legal
```

## 6. Technology Stack
- **Frontend**: React 18, Vite 6, Tailwind CSS, `lucide-react`
- **Voice**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` & `speechSynthesis`)
- **MVP Storage**: Browser `localStorage` (standalone) + optional SQLite via FastAPI
- **Optional Backend**: Python FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2, SQLite 3

## 7. Setup Instructions for Windows
```powershell
# 1. Navigate to the frontend folder
cd frontend

# 2. Install frontend dependencies
npm install

# 3. (Optional) Copy environment template if customizing backend/AI proxy URLs
copy .env.example .env.local
```

Optional Backend Setup:
```powershell
cd backend
python -m pip install -r requirements.txt
```

## 8. How to Run Locally (Windows)
Run Frontend (works standalone with `localStorage` + Demo Data):
```powershell
cd frontend
npm run dev
```
Open: `http://localhost:5173`

Optional Backend (in a second PowerShell window):
```powershell
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

## 9. Environment Variables
See `.env.example` and `frontend/.env.example`:
- `VITE_API_URL` (default `http://localhost:8000`)
- `VITE_AI_PROVIDER` (default `local-fallback`)
- `VITE_AI_PROXY_URL` (optional server proxy URL; never place API secrets in `VITE_*` variables)
- `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `DATABASE_URL`, `CORS_ORIGINS`, `JWT_SECRET` (backend only). If `JWT_SECRET` is empty a random secret is generated on every server start, so there is no known default secret (tokens stop working after a restart).

## 10. Demo Data Explanation
Sample records (`JSV-DEMO-1001` through `JSV-DEMO-1006`) use **fictional officers** and are explicitly badged `"DEMO DATA – NOT OFFICIAL GOVERNMENT RECORDS"`. They showcase:
- Resolved grievance with full `Resolved By` details (`JSV-DEMO-1001`)
- Reassigned grievance preserving previous & new officer history (`JSV-DEMO-1002`)
- Overdue grievance past the 10-day demo threshold (`JSV-DEMO-1003`)
- Day 4 grievance ready to trigger Day 5 reminder when simulated clock advances `+1 Day` (`JSV-DEMO-1004`)
- Citizen-approved demo escalation (`JSV-DEMO-1005`)
- Local draft with inactive timer (`JSV-DEMO-1006`)

## 11. Working vs. Simulated vs. Future Integrations
- **Actually Working**: Full React SPA UI, voice dictation/playback (in Web Speech-supported browsers like Chrome/Edge) + text fallback, complaint drafting & validation, unique ID generation, `localStorage` persistence, search/filtering, escalation threshold computation, simulated clock, scheme search with verified portal links, police triage draft builder, analytics aggregation, and production Vite build.
- **Simulated (Demo Mode)**: Citizen/Officer role login, fictional officers & demo complaints, simulated Day 5/Day 10 clock advancement, demo intake simulation, demo escalation approval, and in-app notifications.
- **Requires External Government / API Integration**: Live submission to CPGRAMS/UMANG/state portals, Aadhaar/DigiLocker identity verification, verified official officer directory sync, real SMS/WhatsApp/email notifications, and live server-side LLM inference.

## 12. Privacy and Legal Limitations
- **Not an official government portal.** Submitting drafts or approving escalations in this app does **not** transmit data to government departments or police stations.
- Never enter Aadhaar, PAN, bank details, or passwords.

## 13. Deployment Instructions (Vercel / Netlify)
The `frontend` folder is 100% static-deployable:
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**: Optional `VITE_API_URL` / `VITE_AI_PROXY_URL` (leave blank for standalone `localStorage` MVP mode).

## 14. Screenshots
> _Placeholder: Add hackathon demo screenshots here (Landing/Login, Voice Assistant, Grievance Tracker & Accountability Timeline, Simulated Clock Escalation, Officer Desk, Department Analytics)._

## 12. Optional Backend API and Demo-Grade Auth
Endpoints (interactive docs at `http://127.0.0.1:8000/docs`): `GET /`, `GET /health`, `POST /auth/demo-login`, `GET /officers`, `POST /complaints`, `POST /complaints/{ref}/submit`, `GET /complaints`, `GET /complaints/{ref}`, `PATCH /complaints/{ref}/status`, `POST /complaints/{ref}/reassign`, `GET /complaints/{ref}/timeline`, `GET /complaints/{ref}/assignments`.

- New complaints are stored as **Draft** with no submission time, so no official timer starts. `POST .../submit` performs the **demo** submission; nothing is filed with any government authority.
- When the backend is online the frontend uses the backend `reference_id` as the record ID; offline (or on error) it creates a local ID and marks the record "Local only".
- Officer actions (status update, reassign) require an officer token; citizens and requests without a valid token get **403**. Officers cannot act on a Draft, cannot set Draft/Submitted/Escalated, and cannot change a Resolved/Rejected/Escalated complaint. Reassignment keeps every previous officer in `officer_assignment_history`.
- **This is demo-grade authentication, not government identity.** `/auth/demo-login` issues a token for whichever role is requested, so anyone who can reach the API can ask for an officer token. Its only purpose is to show that officer endpoints are guarded on the server. Tokens are HS256 with the signature and expiry always verified.
- If you change the models and an old `complaints.db` exists, `create_all` will not alter the old table: rename the old file (for example to `complaints_old.db`) and restart.

## 13. Tests
```powershell
cd frontend
npm run build
npx vitest run          # aiService, escalationEngine, officerDisplay, locale key parity
cd ..\backend
python -m pip install -r requirements-dev.txt
python -m pytest -q tests
python test_backend.py  # quick smoke test on a temporary database
```

## 14. Known Limitations
- Voice is English (`en-IN`) and Hindi (`hi-IN`) only, and depends on browser support (Chrome-class browsers); in several browsers recognition uses a vendor cloud service, so it needs a network.
- The intent router is rule-based keyword matching. Unclear text gets a help message, but unusual phrasing, spelling variants and mixed-language sentences can still be misclassified; scheme search ranking is a plain text match.
- The interface is only partly translated: some views still contain hard-coded English strings (see `docs/FEATURE_STATUS.md`).
- The 10-day period is a configurable demo threshold, not a legal deadline. Department deadlines in the demo data are illustrative samples.
- Officers and complaints in the demo data are fictional. Officer details are shown only if verified or flagged as a fictional demo officer; there is no real officer directory.
- Attachments are validated (type and size) but only their metadata is kept; the files themselves are not stored.
- Authentication is simulated. The backend role check is demo-grade (see Section 12).
- The backend is optional and covers complaint intake, status, reassignment, timeline and audit; the escalation ladder, escalation approval and analytics run only in the browser. There is no live integration with CPGRAMS, UMANG, Aadhaar or DigiLocker.
- Not yet implemented: copy/print of the escalation draft, data export/delete, PWA/offline shell, rate limiting, scheme `lastVerified`/`sourceUrl`, a full keyboard and 360px accessibility audit.
