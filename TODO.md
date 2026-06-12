# ResumeAI PRD v1.0 — Implementation TODO

## Step 1 — Frontend rewrite (PRD strict)
- [ ] Replace `frontend/index.html` + remove `frontend/js/*` + `frontend/styles/*`
- [ ] Create React 19 + Vite + Tailwind structure under `frontend/`
- [ ] Implement routes:
  - [ ] `/candidate` (public upload + AI results flashcard UI)
  - [ ] `/candidate/results` (score, confidence band, keyword found/missing, strengths/weaknesses, market signal bar, suggestions, share/reupload)
  - [ ] `/recruiter` (authenticated dashboard shell)
  - [ ] `/recruiter/login` (invitation-only + JWT login)
- [ ] Recruiter UI:
  - [ ] Search filter panel (required/bonus keywords, experience range, education, location, date uploaded)
  - [ ] Results grid (tier badges + top keywords + snippet + view full profile)
  - [ ] Shortlists management + export CSV/PDF

## Step 2 — Backend rewrite (PRD strict)
- [ ] Refactor `backend/main.py`:
  - [ ] Remove legacy endpoints (`/upload-resume`, `/candidates`, `/` legacy helpers)
  - [ ] Add Google Drive API integration (upload to Drive folder, store `drive_file_id`/`drive_url`)
  - [ ] Add Opal workflow integration for:
    - [ ] resume vs JD analysis (score, confidence band, matched/missing keywords, strengths/weaknesses, improvements)
    - [ ] multi-resume keyword search (ranked flashcards, context classification)
  - [ ] Duplicate detection within 24 hours (re-analysis prompt)
  - [ ] Re-upload versioning + delta view (score change between versions)
  - [ ] Recruiter candidate detail endpoint returns full parsed text + keyword evidence table
- [ ] Implement async job processing:
  - [ ] Add Celery + Redis worker + status polling endpoints (queued/processing/complete/failed)
- [ ] Add monitoring:
  - [ ] Sentry + Loguru instrumentation (upload/search/auth errors)

## Step 3 — DevOps / repo cleanup
- [ ] Update `docker-compose.yml` to add Celery worker service
- [ ] Update `backend/requirements.txt` with Celery/Redis/Sentry/Drive/Opal deps
- [ ] Update `.gitignore` for Node/Tailwind build artifacts (`node_modules`, `dist`, etc.)
- [ ] Update `README.md` to PRD stack and correct run instructions

## Step 4 — DB alignment
- [ ] Verify `database/schema.sql` matches required fields
- [ ] Apply any minimal schema changes needed for:
  - [ ] shortlist export tokens / share links (if required)
  - [ ] analysis versioning/delta (if not derivable)

## Step 5 — GitHub
- [ ] Create branch and commit all changes
- [ ] Open PR (if GitHub remote + workflow exists) or push directly

## Progress Log
- [ ] Started PRD strict rewrite after user granted permission.
