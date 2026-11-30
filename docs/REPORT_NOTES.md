# Facts for the project report (all measured on the delivered code)

Measured in a Linux container with Node v22.23.5 and Python 3.12.3. The UI was **not** opened in a browser.

## Frontend build (`npm run build`, Vite 6.4.6)
- 2,191 modules transformed, built in about 4 s
- `index.html` 1.10 kB (gzip 0.62 kB), CSS 35.07 kB (gzip 6.44 kB), JS 443.12 kB (gzip 126.89 kB)

## Tests
| Suite | Result |
|---|---|
| Vitest, 3 files: `aiService` (8), `escalationEngine` + `officerDisplay` (12), `locales` key parity (1) | 21 passed |
| pytest `backend/tests/test_phase3.py` | 23 passed |
| `python test_backend.py` smoke test (temporary DB) | 4 checks passed |
| Real HTTP run (uvicorn): create Draft, submit, no token 403, forged token 403, officer token PATCH 200, CORS preflight for `http://localhost:5173` | as expected |

## API (12 operations)
GET `/`, GET `/health`, POST `/auth/demo-login`, GET `/officers`, POST `/complaints`, POST `/complaints/{ref}/submit`, GET `/complaints`, GET `/complaints/{ref}`, PATCH `/complaints/{ref}/status`, POST `/complaints/{ref}/reassign`, GET `/complaints/{ref}/timeline`, GET `/complaints/{ref}/assignments`.
Tables: `complaints`, `demo_officers`, `assigned_officers`, `officer_assignment_history`, `resolution_details`, `timeline_events`, `audit_log`.

## Defects found and fixed in this round
1. `create_complaint` stored every new record as `Submitted` with a submission time, which would start an official timer for a draft. Now stored as `Draft` with no submission time; a separate `POST .../submit` does the demo submission.
2. `auth.py` skipped signature verification when `python-jose` was missing (it was not in `requirements.txt`), so a forged `role=officer` token was accepted. Replaced by a standard-library HS256 implementation that always verifies signature and expiry; there is no default secret any more.
3. 14 backend tests failed because each connection to `sqlite:///:memory:` saw an empty database; the suite now uses one shared in-memory database (StaticPool). Two tests also passed the payload as form data instead of JSON.
4. Reassignment deleted the previous officer row (history lost) and wrote a wrong `from_status` in the audit log. Previous officers are now kept in `officer_assignment_history`, and the audit log uses the status before the change.
5. Officers could update or reassign a Draft, set Draft/Submitted/Escalated, and change a finished complaint. These are now rejected with 422/409.
6. The frontend ignored the backend reference ID. It now uses it when the backend is online and marks records "Local only" otherwise.
7. `test_backend.py` used the real `complaints.db`; it now uses a temporary database and expects `Draft`.
8. Unused one-off scripts (`frontend/src/scripts/fix_*_i18n.py`) removed.

## Still not done / not verified
- No browser click-through. Voice recognition cannot be tested in this environment.
- Partial i18n (9 of 22 component files do not use the translation hook: ProfileModal, PrivacyLegalView, EmptyState, ToastContainer, StatusBadge, DemoBanner, TimelineView, EscalationPanel, PublicTransparencyView, AnalyticsDashboardView).
- Not implemented: escalation ladder beyond one step, copy/print of the draft, scheme `lastVerified`/`sourceUrl`, eligibility helper, data export/delete, PWA, rate limiting, accessibility audit, CI.
- The backend does not call `seed.py` on start; run `python seed.py` to load demo officers (needed for `POST .../reassign`).
- The token endpoint hands out officer tokens to anyone (demo-grade by design).

## Code size
About 7,400 lines of JS/JSX/JSON in the frontend source (including the locale files) and about 1,400 lines of Python in the backend (including tests and seed script).
