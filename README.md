# ResumeIQ — AI-Powered Resume Intelligence Platform

![Python](https://img.shields.io/badge/Python-3.12-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Latest-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![Redis](https://img.shields.io/badge/Redis-7-red)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

> An AI-powered platform that helps candidates improve their resumes and enables recruiters to discover, rank, and shortlist the best candidates efficiently.

---

## Overview

ResumeIQ is a dual-interface web platform designed to streamline the hiring process.

### Candidate Portal

Candidates can upload resumes and receive intelligent feedback, ATS compatibility analysis, skill-gap insights, and actionable improvement recommendations.

### Recruiter Dashboard

Recruiters can search resumes using keywords, view ranked candidate profiles, create shortlists, and export hiring data.

---

## Key Features

### Candidate Portal

* Resume Upload and Analysis
* ATS Compatibility Scoring
* Skill Extraction
* Skill Gap Detection
* Resume Improvement Suggestions
* Resume Submission History
* Interactive Score Visualization

### Recruiter Dashboard

* Recruiter Authentication
* Keyword-Based Candidate Search
* Candidate Ranking System
* Candidate Flashcards
* Shortlist Management
* CSV Export
* Search History Tracking

---

## Screenshots

### Candidate Dashboard

```text
Add screenshot here:
docs/candidate-dashboard.png
```

### Recruiter Dashboard

```text
Add screenshot here:
docs/recruiter-dashboard.png
```

---

## Resume Analysis Workflow

```text
Resume Upload
      │
      ▼
Resume Parsing
      │
      ▼
Skill Extraction
      │
      ▼
ATS Compatibility Analysis
      │
      ▼
Score Generation
      │
      ▼
Improvement Suggestions
      │
      ▼
Candidate Dashboard
```

---

## Architecture

| Layer            | Technology                                        |
| ---------------- | ------------------------------------------------- |
| Frontend         | Vanilla HTML, CSS, JavaScript                     |
| Backend          | FastAPI (Python 3.12)                             |
| Database         | PostgreSQL 16                                     |
| Cache            | Redis 7                                           |
| Authentication   | JWT + bcrypt                                      |
| Containerization | Docker                                            |
| Storage          | Google Drive API                                  |
| AI Layer         | LLM-ready Architecture (Ollama/OpenAI Compatible) |

---

## Project Structure

```text
ResumeIQ/
│
├── frontend/
│   ├── index.html
│   ├── styles/
│   │   ├── variables.css
│   │   ├── candidate.css
│   │   ├── recruiter.css
│   │   └── animations.css
│   │
│   └── js/
│       ├── router.js
│       ├── api.js
│       ├── candidate.js
│       ├── recruiter.js
│       ├── charts.js
│       └── particles.js
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── database/
│   └── schema.sql
│
├── docker-compose.yml
│
└── README.md
```

---

## Quick Start

### Frontend Demo Mode

Run the frontend directly without starting the backend.

```bash
open frontend/index.html
```

or simply open:

```text
frontend/index.html
```

in your browser.

---

### Full Stack Setup

#### 1. Clone Repository

```bash
git clone https://github.com/devwhocooks/ResumeIQ.git
cd ResumeIQ
```

#### 2. Start PostgreSQL and Redis

```bash
docker-compose up -d postgres redis
```

#### 3. Install Backend Dependencies

```bash
cd backend

pip install -r requirements.txt
```

#### 4. Start FastAPI Server

```bash
uvicorn main:app --host 0.0.0.0 --port 8080 --reload
```

#### 5. Launch Frontend

Open:

```text
frontend/index.html
```

in your browser.

---

## Docker Deployment

Start all services:

```bash
docker-compose up -d
```

View logs:

```bash
docker-compose logs -f
```

Stop services:

```bash
docker-compose down
```

---

## Demo Credentials

### Recruiter Login

```text
Email: admin@resumeiq.com
Password: admin123
```

---

## API Endpoints

### Candidate APIs

| Method | Endpoint                          | Description              |
| ------ | --------------------------------- | ------------------------ |
| POST   | /api/v1/candidate/upload          | Upload resume            |
| GET    | /api/v1/candidate/status/{job_id} | Check processing status  |
| GET    | /api/v1/candidate/result/{job_id} | Retrieve analysis result |
| POST   | /api/v1/candidate/reupload        | Upload updated resume    |
| GET    | /api/v1/candidate/history/{email} | View submission history  |

---

### Recruiter APIs

| Method | Endpoint                                | Description              |
| ------ | --------------------------------------- | ------------------------ |
| POST   | /api/v1/auth/recruiter/login            | Recruiter authentication |
| GET    | /api/v1/auth/recruiter/me               | Recruiter profile        |
| POST   | /api/v1/recruiter/search                | Candidate search         |
| GET    | /api/v1/recruiter/search/{search_id}    | Search status            |
| GET    | /api/v1/recruiter/results/{search_id}   | Search results           |
| GET    | /api/v1/recruiter/candidate/{id}        | Candidate profile        |
| POST   | /api/v1/recruiter/shortlist             | Create shortlist         |
| GET    | /api/v1/recruiter/shortlists            | View shortlists          |
| GET    | /api/v1/recruiter/shortlist/{id}        | Shortlist details        |
| POST   | /api/v1/recruiter/shortlist/{id}/export | Export shortlist CSV     |

---

### Legacy APIs

| Method | Endpoint       | Description            |
| ------ | -------------- | ---------------------- |
| GET    | /              | Health message         |
| GET    | /health        | Health check           |
| GET    | /candidates    | Candidate list         |
| POST   | /upload-resume | Legacy upload endpoint |

---

## Environment Variables

Create a `.env` file using the example below:

```env
DB_HOST=localhost
DB_PORT=5433
DB_NAME=resumeiq

DB_USER=resumeiq_user
DB_PASSWORD=resumeiq_pass

JWT_SECRET=change_this_secret

REDIS_URL=redis://localhost:6379

OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3
```

---

## Future Roadmap

* [x] Resume Upload System
* [x] Recruiter Dashboard
* [x] Candidate Ranking
* [x] Authentication System
* [ ] LLM-Based Resume Evaluation
* [ ] Semantic Resume Search
* [ ] Job Matching Engine
* [ ] Interview Question Generator
* [ ] Email Notifications
* [ ] Multi-Recruiter Workspace
* [ ] Analytics Dashboard
* [ ] Resume Version Comparison

---

## Security

* JWT Authentication
* Password Hashing with bcrypt
* Environment-Based Secrets
* Input Validation
* Secure API Architecture

---

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push your branch

```bash
git push origin feature-name
```

5. Open a Pull Request

---

## License

MIT License

Feel free to use, modify, and distribute this project according to the terms of the license.

---

## Author

**Abhinav Verma**

Built with FastAPI, PostgreSQL, Redis, Docker, and modern web technologies to simplify resume intelligence and candidate discovery.
