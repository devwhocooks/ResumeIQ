# ResumeAI — AI-Powered Resume Intelligence Platform

> Candidates get real feedback they can act on. Recruiters get pre-ranked candidates matching their exact criteria.

## 🎯 Overview

ResumeAI is a dual-interface web platform bridging job seekers and recruiters:

- **Candidate Portal** (`#/candidate`) — Upload resumes, get AI-scored feedback with actionable insights
- **Recruiter Dashboard** (`#/recruiter`) — Search resumes by keywords, view ranked candidate flashcards, manage shortlists

## 🚀 Quick Start

### Frontend Only (Demo Mode)

Open `frontend/index.html` in your browser. The app runs with mock data — no backend needed.

### Full Stack

```bash
# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Install Python dependencies
cd backend
pip install -r requirements.txt

# Start the API server
uvicorn main:app --host 0.0.0.0 --port 8080 --reload

# Open frontend/index.html in browser
```

### Docker (All Services)

```bash
docker-compose up -d
```

## 🏗️ Architecture

| Layer | Technology |
|-------|------------|
| Frontend | Vanilla HTML/CSS/JS SPA with hash routing |
| Backend | Python 3.12 + FastAPI |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| AI Engine | Mock (Opal-ready) |
| Auth | JWT + bcrypt |
| Storage | Google Drive API (configured via env) |

## 📁 Project Structure

```
ResumeIQ/
├── frontend/
│   ├── index.html          # SPA shell
│   ├── styles/
│   │   ├── variables.css    # Design tokens
│   │   ├── candidate.css    # Candidate portal styles
│   │   ├── recruiter.css    # Recruiter dashboard styles
│   │   └── animations.css   # Keyframes & transitions
│   └── js/
│       ├── router.js        # Hash-based SPA router
│       ├── api.js           # API client + mock data
│       ├── candidate.js     # Candidate portal logic
│       ├── recruiter.js     # Recruiter dashboard logic
│       ├── charts.js        # Canvas chart components
│       └── particles.js     # Background particle system
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── Dockerfile           # Container config
│   └── .env.example         # Environment template
├── database/
│   └── schema.sql           # PostgreSQL schema
├── docker-compose.yml       # Docker orchestration
└── README.md
```

## 🔐 Demo Credentials

**Recruiter Login:**

- Email: `admin@resumeai.com`
- Password: `admin123`

## 📡 API Endpoints

### Candidate

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/candidate/upload` | Upload resume + metadata |
| GET | `/api/v1/candidate/status/{job_id}` | Check analysis status |
| GET | `/api/v1/candidate/result/{job_id}` | Get analysis result |
| POST | `/api/v1/candidate/reupload` | Submit new version |
| GET | `/api/v1/candidate/history/{email}` | Past submissions |

### Recruiter

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/recruiter/login` | JWT login |
| GET | `/api/v1/auth/recruiter/me` | Current recruiter profile |
| POST | `/api/v1/recruiter/search` | Keyword search |
| GET | `/api/v1/recruiter/search/{search_id}` | Search status |
| GET | `/api/v1/recruiter/results/{search_id}` | Search results (paginated) |
| GET | `/api/v1/recruiter/candidate/{id}` | Full candidate profile |
| POST | `/api/v1/recruiter/shortlist` | Create / add to shortlist |
| GET | `/api/v1/recruiter/shortlists` | List all shortlists |
| GET | `/api/v1/recruiter/shortlist/{id}` | Shortlist candidates |
| POST | `/api/v1/recruiter/shortlist/{id}/export` | Export CSV |

### Legacy (backward compatibility)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health message |
| GET | `/health` | Status check |
| GET | `/candidates` | List all candidates |
| POST | `/upload-resume` | Old upload endpoint |

## 🔧 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5433` | PostgreSQL port |
| `DB_NAME` | `resumeiq` | Database name |
| `DB_USER` | `resumeiq_user` | Database user |
| `DB_PASSWORD` | `resumeiq_pass` | Database password |
| `JWT_SECRET` | (change me) | JWT signing secret |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL |
| `OLLAMA_URL` | `http://localhost:11434` | Ollama AI endpoint |
| `OLLAMA_MODEL` | `llama3` | Ollama model name |

## 📄 License

Confidential — Internal Use Only
