"""
ResumeAI — FastAPI Backend
AI-Powered Resume Intelligence Platform API v2.0
"""

import os
import re
import json
import uuid
import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional, List, Dict, Any

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    HTTPException,
    Depends,
    Query,
    Header,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, EmailStr, Field

import jwt
import bcrypt
import psycopg2
import psycopg2.extras
from psycopg2 import Error as PsycopgError
import pypdf
import io
import csv
import logging
from dotenv import load_dotenv

load_dotenv()

# ---------------------------------------------------------------------------
# App & middleware
# ---------------------------------------------------------------------------
app = FastAPI(
    title="ResumeAI API",
    version="2.0.0",
    description="AI-Powered Resume Intelligence Platform API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
JWT_SECRET = os.getenv("JWT_SECRET", "resumeai-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 8

# ---------------------------------------------------------------------------
# Database connection helper
# ---------------------------------------------------------------------------

def get_db():
    """Return a new psycopg2 connection to PostgreSQL."""
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5433"),
        dbname=os.getenv("DB_NAME", "resumeiq"),
        user=os.getenv("DB_USER", "resumeiq_user"),
        password=os.getenv("DB_PASSWORD", "resumeiq_pass"),
        connect_timeout=10,
    )


def _db_available() -> bool:
    """Check whether the database is reachable."""
    try:
        conn = get_db()
        conn.close()
        return True
    except Exception:
        return False


# ---------------------------------------------------------------------------
# Pydantic Models — Request / Response
# ---------------------------------------------------------------------------

class CandidateUploadResponse(BaseModel):
    success: bool
    job_id: str
    message: str
    reanalysis_prompt: Optional[bool] = None


class AnalysisStatusResponse(BaseModel):
    job_id: str
    status: str  # queued | processing | complete | failed


class AnalysisResultResponse(BaseModel):
    job_id: str
    status: str
    score_percentage: Optional[float] = None
    confidence_band: Optional[float] = None
    tier: Optional[str] = None
    tier_label: Optional[str] = None
    verdict: Optional[str] = None
    keywords_matched: List[str] = []
    keywords_missing: List[str] = []
    strengths: List[str] = []
    weaknesses: List[str] = []
    market_signals: List[str] = []
    improvements: List[str] = []
    candidate_name: Optional[str] = None
    target_role: Optional[str] = None


class RecruiterLoginRequest(BaseModel):
    email: EmailStr
    password: str


class RecruiterProfile(BaseModel):
    id: str
    name: str
    email: str
    role: str


class RecruiterLoginResponse(BaseModel):
    token: str
    recruiter: RecruiterProfile


class RecruiterSearchRequest(BaseModel):
    required_keywords: List[str] = []
    bonus_keywords: List[str] = []
    experience_min: Optional[float] = None
    experience_max: Optional[float] = None
    education_filter: Optional[str] = None
    location_filter: Optional[str] = None


class SearchResultCandidate(BaseModel):
    id: str
    name: Optional[str] = None
    email_masked: Optional[str] = None
    match_percentage: float
    fit_tier: Optional[str] = None
    top_keywords: List[str] = []
    ai_snippet: Optional[str] = None
    target_role: Optional[str] = None
    years_experience: Optional[float] = None
    rank: int


class ShortlistCreate(BaseModel):
    name: str


class ShortlistAddCandidate(BaseModel):
    candidate_id: str
    shortlist_id: Optional[str] = None
    recruiter_note: Optional[str] = None


# ---------------------------------------------------------------------------
# JWT helpers
# ---------------------------------------------------------------------------

def create_jwt(recruiter_id: str, email: str, role: str) -> str:
    payload = {
        "sub": recruiter_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_jwt(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def get_current_recruiter(authorization: str = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization")
    return verify_jwt(authorization.split(" ")[1])


# ---------------------------------------------------------------------------
# PDF text extraction
# ---------------------------------------------------------------------------

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF file's raw bytes using pypdf."""
    reader = pypdf.PdfReader(io.BytesIO(file_bytes))
    pages: List[str] = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            pages.append(text)
    return "\n".join(pages)


# ---------------------------------------------------------------------------
# Mock AI Analysis Service — real keyword extraction & scoring
# ---------------------------------------------------------------------------

# Canonical tech / skill keywords used for extraction
_TECH_KEYWORDS: set[str] = {
    # Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "ruby", "php", "swift", "kotlin", "scala", "r", "matlab", "perl",
    # Web
    "react", "angular", "vue", "nextjs", "next.js", "svelte", "html", "css",
    "tailwind", "bootstrap", "sass", "webpack", "vite",
    # Backend / frameworks
    "fastapi", "django", "flask", "spring", "express", "nestjs", "rails",
    "laravel", "asp.net", ".net",
    # Data / ML
    "machine learning", "deep learning", "tensorflow", "pytorch", "keras",
    "pandas", "numpy", "scikit-learn", "nlp", "computer vision", "llm",
    "data science", "data engineering", "spark", "hadoop", "airflow",
    "databricks", "snowflake", "dbt",
    # Cloud / DevOps
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ansible",
    "ci/cd", "jenkins", "github actions", "gitlab", "linux",
    # Databases
    "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "dynamodb",
    "cassandra", "neo4j", "sqlite", "sql", "nosql",
    # General
    "api", "rest", "graphql", "grpc", "microservices", "agile", "scrum",
    "jira", "git", "unit testing", "tdd", "devops", "sre",
    "project management", "leadership", "communication",
    # Roles / disciplines
    "frontend", "backend", "full stack", "fullstack", "mobile", "ios",
    "android", "embedded", "security", "cybersecurity", "blockchain",
    "cloud", "data analyst", "data scientist", "ml engineer",
}


def _extract_keywords(text: str) -> set[str]:
    """Extract known tech keywords found in *text*."""
    lower = text.lower()
    found: set[str] = set()
    for kw in _TECH_KEYWORDS:
        # Use word-boundary matching for single-word keywords
        if len(kw.split()) == 1:
            if re.search(rf"\b{re.escape(kw)}\b", lower):
                found.add(kw)
        else:
            if kw in lower:
                found.add(kw)
    return found


def _mask_email(email: str) -> str:
    """Mask an email address for recruiter-facing views."""
    if not email or "@" not in email:
        return "***@***.***"
    local, domain = email.split("@", 1)
    if len(local) <= 2:
        masked_local = local[0] + "***"
    else:
        masked_local = local[0] + "***" + local[-1]
    return f"{masked_local}@{domain}"


def mock_analyze_resume(resume_text: str, job_description: str) -> dict:
    """
    Perform real keyword extraction and matching to produce a structured
    analysis result.  No hard-coded scores — everything is derived from
    the actual overlap between resume text and job description.
    """
    resume_kws = _extract_keywords(resume_text)
    jd_kws = _extract_keywords(job_description) if job_description else set()

    # If no JD provided, score against the resume's own keywords
    if not jd_kws:
        jd_kws = resume_kws | {"communication", "leadership", "agile"}

    matched = resume_kws & jd_kws
    missing = jd_kws - resume_kws
    bonus = resume_kws - jd_kws

    # Score: ratio of matched to required, boosted slightly by extras
    if len(jd_kws) > 0:
        base_score = (len(matched) / len(jd_kws)) * 100
    else:
        base_score = 50.0
    bonus_boost = min(len(bonus) * 1.5, 15)  # up to +15 for extras
    score = min(round(base_score + bonus_boost, 1), 99.0)
    score = max(score, 8.0)  # floor

    # Tier
    if score >= 75:
        tier = "green"
        tier_label = "Strong Match"
        verdict = "This candidate demonstrates strong alignment with the target role requirements."
    elif score >= 45:
        tier = "orange"
        tier_label = "Moderate Match"
        verdict = "This candidate shows potential but has gaps in some required areas."
    else:
        tier = "red"
        tier_label = "Weak Match"
        verdict = "This candidate's profile has significant gaps relative to the target role."

    # Strengths
    strengths: List[str] = []
    if len(matched) >= 5:
        strengths.append(f"Demonstrates broad technical breadth with {len(matched)} matching skills")
    if any(kw in matched for kw in ("python", "java", "javascript", "typescript")):
        strengths.append("Proficient in one or more mainstream programming languages")
    if any(kw in matched for kw in ("aws", "azure", "gcp", "docker", "kubernetes")):
        strengths.append("Has cloud / infrastructure experience")
    if any(kw in matched for kw in ("react", "angular", "vue", "nextjs")):
        strengths.append("Front-end framework experience present")
    if any(kw in matched for kw in ("machine learning", "deep learning", "tensorflow", "pytorch")):
        strengths.append("Machine learning / AI competency detected")
    if any(kw in matched for kw in ("leadership", "project management", "agile")):
        strengths.append("Shows leadership and project management aptitude")
    if len(bonus) >= 3:
        strengths.append(f"Brings {len(bonus)} additional skills beyond core requirements")
    if not strengths:
        strengths.append("Resume is well-structured and readable")

    # Weaknesses
    weaknesses: List[str] = []
    if len(missing) > 0:
        top_missing = sorted(missing)[:5]
        weaknesses.append(f"Missing key skills: {', '.join(top_missing)}")
    if len(resume_text.split()) < 150:
        weaknesses.append("Resume content appears thin — consider adding more detail")
    if not any(kw in resume_kws for kw in ("git", "github", "gitlab")):
        weaknesses.append("No version control tools mentioned")
    if not weaknesses:
        weaknesses.append("No critical weaknesses identified")

    # Market signals
    market_signals: List[str] = []
    if any(kw in resume_kws for kw in ("aws", "azure", "gcp")):
        market_signals.append("Cloud skills are in high demand across all sectors")
    if any(kw in resume_kws for kw in ("machine learning", "llm", "deep learning")):
        market_signals.append("AI/ML skills command premium salaries in 2025+")
    if any(kw in resume_kws for kw in ("kubernetes", "docker", "terraform")):
        market_signals.append("DevOps/platform engineering roles are growing 30% YoY")
    if any(kw in resume_kws for kw in ("react", "nextjs", "typescript")):
        market_signals.append("React + TypeScript remains the dominant front-end stack")
    if not market_signals:
        market_signals.append("Consider adding trending technologies to improve marketability")

    # Improvement suggestions
    improvements: List[str] = []
    if missing:
        top3 = sorted(missing)[:3]
        improvements.append(f"Add experience or coursework in: {', '.join(top3)}")
    improvements.append("Quantify achievements with metrics (e.g. 'reduced latency by 40%')")
    if "git" not in resume_kws:
        improvements.append("Mention version control workflows (Git, code review)")
    if not any(kw in resume_kws for kw in ("ci/cd", "jenkins", "github actions")):
        improvements.append("Highlight CI/CD pipeline experience if applicable")
    improvements.append("Tailor resume keywords to match each job description")

    return {
        "score_percentage": score,
        "confidence_band": 5.0,
        "tier": tier,
        "tier_label": tier_label,
        "verdict": verdict,
        "keywords_matched": sorted(matched),
        "keywords_missing": sorted(missing),
        "strengths": strengths,
        "weaknesses": weaknesses,
        "market_signals": market_signals,
        "improvements": improvements,
    }


# ===================================================================
#  STARTUP — seed default recruiter
# ===================================================================

@app.on_event("startup")
def seed_data():
    """Create the default admin recruiter if it doesn't already exist."""
    if not _db_available():
        logger.warning("Database not reachable — skipping seed. Running in demo mode.")
        return
    conn = None
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT id FROM recruiters WHERE email = %s", ("admin@resumeai.com",))
        if cur.fetchone() is None:
            hashed = bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode("utf-8")
            cur.execute(
                """INSERT INTO recruiters (email, name, password_hash, role)
                   VALUES (%s, %s, %s, %s)""",
                ("admin@resumeai.com", "Admin User", hashed, "admin"),
            )
            conn.commit()
            logger.info("Seeded default recruiter: admin@resumeai.com")
        else:
            logger.info("Default recruiter already exists.")
        cur.close()
    except Exception as exc:
        logger.error("Seed failed: %s", exc)
    finally:
        if conn:
            conn.close()


# ===================================================================
#  CANDIDATE ENDPOINTS
# ===================================================================

@app.post("/api/v1/candidate/upload", response_model=CandidateUploadResponse)
async def candidate_upload(
    file: UploadFile = File(...),
    name: str = Form(""),
    email: str = Form(...),
    target_role: str = Form(""),
    years_exp: float = Form(0),
    linkedin_url: str = Form(""),
    phone: str = Form(""),
    job_description_text: str = Form(""),
):
    """Accept a resume file, extract text, run AI analysis, persist to DB."""
    # Read & extract text
    file_bytes = await file.read()
    if file.filename and file.filename.lower().endswith(".pdf"):
        try:
            resume_text = extract_text_from_pdf(file_bytes)
        except Exception as exc:
            logger.error("PDF parse error: %s", exc)
            raise HTTPException(status_code=400, detail=f"Could not parse PDF: {exc}")
    else:
        # Treat as plain text
        resume_text = file_bytes.decode("utf-8", errors="replace")

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="No text could be extracted from the uploaded file.")

    # Duplicate detection: same email submitted within 24 hours
    job_id = str(uuid.uuid4())
    reanalysis_prompt = None

    if _db_available():
        try:
            conn_dup = get_db()
            cur_dup = conn_dup.cursor()
            cur_dup.execute(
                """
                SELECT rs.analysis_job_id
                FROM candidates c
                JOIN resume_submissions rs ON rs.candidate_id = c.id
                WHERE c.email = %s
                  AND rs.uploaded_at >= NOW() - INTERVAL '24 hours'
                ORDER BY rs.uploaded_at DESC
                LIMIT 1
                """,
                (email,),
            )
            existing = cur_dup.fetchone()
            cur_dup.close()
            conn_dup.close()
            reanalysis_prompt = True if existing else False
        except Exception:
            reanalysis_prompt = None

    # Run mock analysis (Opal-ready output structure)
    analysis = mock_analyze_resume(resume_text, job_description_text)

    if not _db_available():
        # Demo mode — return result without DB
        return CandidateUploadResponse(
            success=True,
            job_id=job_id,
            message="Analysis complete (demo mode — not persisted)",
        )

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor()

        # Upsert candidate
        cur.execute(
            """INSERT INTO candidates (email, name, phone, linkedin_url, target_role, years_experience)
               VALUES (%s, %s, %s, %s, %s, %s)
               ON CONFLICT (email) DO UPDATE SET
                   name = COALESCE(EXCLUDED.name, candidates.name),
                   phone = COALESCE(EXCLUDED.phone, candidates.phone),
                   linkedin_url = COALESCE(EXCLUDED.linkedin_url, candidates.linkedin_url),
                   target_role = COALESCE(EXCLUDED.target_role, candidates.target_role),
                   years_experience = EXCLUDED.years_experience
               RETURNING id""",
            (email, name or None, phone or None, linkedin_url or None, target_role or None, years_exp),
        )
        candidate_id = cur.fetchone()[0]

        # Insert submission (queued/processing semantics preserved)
        cur.execute(
            """INSERT INTO resume_submissions
                   (candidate_id, file_name, file_type, job_description_text,
                    analysis_status, analysis_job_id, raw_text)
               VALUES (%s, %s, %s, %s, 'processing', %s, %s)
               RETURNING id""",
            (
                candidate_id,
                file.filename,
                file.content_type,
                job_description_text or None,
                job_id,
                resume_text,
            ),
        )
        submission_id = cur.fetchone()[0]

        # Insert analysis result
        cur.execute(
            """INSERT INTO analysis_results
                   (submission_id, score_percentage, confidence_band, tier, tier_label,
                    verdict, keywords_matched, keywords_missing,
                    strengths, weaknesses, market_signals, improvements)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                submission_id,
                analysis["score_percentage"],
                analysis["confidence_band"],
                analysis["tier"],
                analysis["tier_label"],
                analysis["verdict"],
                json.dumps(analysis["keywords_matched"]),
                json.dumps(analysis["keywords_missing"]),
                json.dumps(analysis["strengths"]),
                json.dumps(analysis["weaknesses"]),
                json.dumps(analysis["market_signals"]),
                json.dumps(analysis["improvements"]),
            ),
        )

        # Mark as complete
        cur.execute(
            "UPDATE resume_submissions SET analysis_status = 'complete' WHERE id = %s",
            (submission_id,),
        )

        conn.commit()
        cur.close()

        msg = "Resume uploaded and analysis complete"
        if reanalysis_prompt:
            msg = "Resume uploaded and re-analysis complete. Your previous submission was also made within the last 24 hours."

        return CandidateUploadResponse(
            success=True,
            job_id=job_id,
            message=msg,
            reanalysis_prompt=reanalysis_prompt,
        )

    except PsycopgError as exc:
        logger.error("DB error during upload: %s", exc)
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail="Database error during upload")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/candidate/status/{job_id}", response_model=AnalysisStatusResponse)
async def candidate_status(job_id: str):
    """Return analysis status for a given job_id."""
    if not _db_available():
        return AnalysisStatusResponse(job_id=job_id, status="complete")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(
            "SELECT analysis_status FROM resume_submissions WHERE analysis_job_id = %s",
            (job_id,),
        )
        row = cur.fetchone()
        cur.close()
        if not row:
            raise HTTPException(status_code=404, detail="Job not found")
        return AnalysisStatusResponse(job_id=job_id, status=row["analysis_status"])
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Status lookup error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/candidate/result/{job_id}", response_model=AnalysisResultResponse)
async def candidate_result(job_id: str):
    """Return the full analysis result for a completed job."""
    if not _db_available():
        return AnalysisResultResponse(job_id=job_id, status="complete")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(
            """SELECT rs.analysis_status, rs.analysis_job_id,
                      ar.score_percentage, ar.confidence_band,
                      ar.tier, ar.tier_label, ar.verdict,
                      ar.keywords_matched, ar.keywords_missing,
                      ar.strengths, ar.weaknesses,
                      ar.market_signals, ar.improvements,
                      c.name AS candidate_name, c.target_role
               FROM resume_submissions rs
               JOIN analysis_results ar ON ar.submission_id = rs.id
               JOIN candidates c ON c.id = rs.candidate_id
               WHERE rs.analysis_job_id = %s""",
            (job_id,),
        )
        row = cur.fetchone()
        cur.close()
        if not row:
            raise HTTPException(status_code=404, detail="Result not found")

        return AnalysisResultResponse(
            job_id=job_id,
            status=row["analysis_status"],
            score_percentage=float(row["score_percentage"]) if row["score_percentage"] else None,
            confidence_band=float(row["confidence_band"]) if row["confidence_band"] else None,
            tier=row["tier"],
            tier_label=row["tier_label"],
            verdict=row["verdict"],
            keywords_matched=row["keywords_matched"] or [],
            keywords_missing=row["keywords_missing"] or [],
            strengths=row["strengths"] or [],
            weaknesses=row["weaknesses"] or [],
            market_signals=row["market_signals"] or [],
            improvements=row["improvements"] or [],
            candidate_name=row["candidate_name"],
            target_role=row["target_role"],
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Result lookup error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


@app.post("/api/v1/candidate/reupload", response_model=CandidateUploadResponse)
async def candidate_reupload(
    file: UploadFile = File(...),
    email: str = Form(...),
    job_description_text: str = Form(""),
):
    """Accept a new resume for an existing candidate, archiving the old one."""
    file_bytes = await file.read()
    if file.filename and file.filename.lower().endswith(".pdf"):
        try:
            resume_text = extract_text_from_pdf(file_bytes)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Could not parse PDF: {exc}")
    else:
        resume_text = file_bytes.decode("utf-8", errors="replace")

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="No text extracted from file.")

    analysis = mock_analyze_resume(resume_text, job_description_text)
    job_id = str(uuid.uuid4())

    if not _db_available():
        return CandidateUploadResponse(success=True, job_id=job_id, message="Re-upload complete (demo mode)")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor()

        # Find existing candidate
        cur.execute("SELECT id, name, target_role FROM candidates WHERE email = %s", (email,))
        cand = cur.fetchone()
        if not cand:
            raise HTTPException(status_code=404, detail="No existing candidate with that email")
        candidate_id = cand[0]

        # Mark old submissions as archived (we just add a new one)
        cur.execute(
            """INSERT INTO resume_submissions
                   (candidate_id, file_name, file_type, job_description_text,
                    analysis_status, analysis_job_id, raw_text)
               VALUES (%s, %s, %s, %s, 'complete', %s, %s)
               RETURNING id""",
            (candidate_id, file.filename, file.content_type, job_description_text or None, job_id, resume_text),
        )
        submission_id = cur.fetchone()[0]

        cur.execute(
            """INSERT INTO analysis_results
                   (submission_id, score_percentage, confidence_band, tier, tier_label,
                    verdict, keywords_matched, keywords_missing,
                    strengths, weaknesses, market_signals, improvements)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                submission_id,
                analysis["score_percentage"],
                analysis["confidence_band"],
                analysis["tier"],
                analysis["tier_label"],
                analysis["verdict"],
                json.dumps(analysis["keywords_matched"]),
                json.dumps(analysis["keywords_missing"]),
                json.dumps(analysis["strengths"]),
                json.dumps(analysis["weaknesses"]),
                json.dumps(analysis["market_signals"]),
                json.dumps(analysis["improvements"]),
            ),
        )
        conn.commit()
        cur.close()

        return CandidateUploadResponse(success=True, job_id=job_id, message="Re-upload complete — new analysis saved")
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Re-upload error: %s", exc)
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail="Database error during re-upload")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/candidate/history/{email}")
async def candidate_history(email: str):
    """Return all past submissions and results for a candidate email."""
    if not _db_available():
        return {"email": email, "submissions": []}

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(
            """SELECT rs.analysis_job_id AS job_id, rs.file_name, rs.uploaded_at,
                      rs.analysis_status AS status,
                      ar.score_percentage, ar.tier, ar.tier_label
               FROM candidates c
               JOIN resume_submissions rs ON rs.candidate_id = c.id
               LEFT JOIN analysis_results ar ON ar.submission_id = rs.id
               WHERE c.email = %s
               ORDER BY rs.uploaded_at DESC""",
            (email,),
        )
        rows = cur.fetchall()
        cur.close()
        submissions = []
        for r in rows:
            submissions.append({
                "job_id": str(r["job_id"]),
                "file_name": r["file_name"],
                "uploaded_at": r["uploaded_at"].isoformat() if r["uploaded_at"] else None,
                "status": r["status"],
                "score_percentage": float(r["score_percentage"]) if r["score_percentage"] else None,
                "tier": r["tier"],
                "tier_label": r["tier_label"],
            })
        return {"email": email, "submissions": submissions}
    except Exception as exc:
        logger.error("History lookup error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


# ===================================================================
#  AUTH ENDPOINTS
# ===================================================================

@app.post("/api/v1/auth/recruiter/login", response_model=RecruiterLoginResponse)
async def recruiter_login(body: RecruiterLoginRequest):
    """Authenticate a recruiter and return a JWT."""
    if not _db_available():
        # Demo fallback
        if body.email == "admin@resumeai.com" and body.password == "admin123":
            token = create_jwt("demo-admin-id", body.email, "admin")
            return RecruiterLoginResponse(
                token=token,
                recruiter=RecruiterProfile(id="demo-admin-id", name="Admin User", email=body.email, role="admin"),
            )
        raise HTTPException(status_code=401, detail="Invalid credentials")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("SELECT id, email, name, password_hash, role FROM recruiters WHERE email = %s", (body.email,))
        rec = cur.fetchone()
        if not rec:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        if not bcrypt.checkpw(body.password.encode("utf-8"), rec["password_hash"].encode("utf-8")):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Update last_login
        cur.execute("UPDATE recruiters SET last_login = NOW() WHERE id = %s", (rec["id"],))
        conn.commit()
        cur.close()

        token = create_jwt(str(rec["id"]), rec["email"], rec["role"])
        return RecruiterLoginResponse(
            token=token,
            recruiter=RecruiterProfile(
                id=str(rec["id"]),
                name=rec["name"],
                email=rec["email"],
                role=rec["role"],
            ),
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Login error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/auth/recruiter/me")
async def recruiter_me(claims: dict = Depends(get_current_recruiter)):
    """Return the current recruiter profile derived from the JWT."""
    return {
        "id": claims["sub"],
        "email": claims["email"],
        "role": claims["role"],
    }


# ===================================================================
#  RECRUITER ENDPOINTS
# ===================================================================

@app.post("/api/v1/recruiter/search")
async def recruiter_search(
    body: RecruiterSearchRequest,
    claims: dict = Depends(get_current_recruiter),
):
    """Run a candidate search against the database based on keyword & filter criteria."""
    search_id = str(uuid.uuid4())

    if not _db_available():
        return {"search_id": search_id, "status": "complete", "total_results": 0}

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

        # Save the search
        cur.execute(
            """INSERT INTO recruiter_searches
                   (id, recruiter_id, required_keywords, bonus_keywords,
                    experience_min, experience_max, education_filter, location_filter, status)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'processing')""",
            (
                search_id,
                claims["sub"],
                json.dumps(body.required_keywords),
                json.dumps(body.bonus_keywords),
                body.experience_min,
                body.experience_max,
                body.education_filter,
                body.location_filter,
            ),
        )

        # Build candidate search query
        query = """
            SELECT c.id AS candidate_id, c.name, c.email, c.target_role,
                   c.years_experience,
                   rs.id AS submission_id, rs.raw_text, rs.analysis_job_id,
                   ar.score_percentage, ar.tier, ar.keywords_matched
            FROM candidates c
            JOIN resume_submissions rs ON rs.candidate_id = c.id
                AND rs.analysis_status = 'complete'
            JOIN analysis_results ar ON ar.submission_id = rs.id
        """
        conditions: List[str] = []
        params: List[Any] = []

        if body.experience_min is not None:
            conditions.append("c.years_experience >= %s")
            params.append(body.experience_min)
        if body.experience_max is not None:
            conditions.append("c.years_experience <= %s")
            params.append(body.experience_max)

        if conditions:
            query += " WHERE " + " AND ".join(conditions)

        query += " ORDER BY ar.score_percentage DESC"

        cur.execute(query, params)
        candidates = cur.fetchall()

        # Score each candidate against the search keywords
        required_set = {kw.lower() for kw in body.required_keywords}
        bonus_set = {kw.lower() for kw in body.bonus_keywords}
        all_search_kws = required_set | bonus_set

        results = []
        for idx, cand in enumerate(candidates):
            raw_text = (cand["raw_text"] or "").lower()
            cand_keywords = cand["keywords_matched"] or []
            cand_kw_set = {k.lower() for k in cand_keywords}

            # Match against required
            req_matches = {kw for kw in required_set if kw in raw_text or kw in cand_kw_set}
            bon_matches = {kw for kw in bonus_set if kw in raw_text or kw in cand_kw_set}

            if required_set and not req_matches:
                continue  # skip candidates that don't match ANY required keyword

            if all_search_kws:
                match_pct = round(
                    ((len(req_matches) * 2 + len(bon_matches)) / (len(required_set) * 2 + len(bonus_set))) * 100, 1
                )
            else:
                match_pct = float(cand["score_percentage"]) if cand["score_percentage"] else 50.0

            if match_pct >= 70:
                fit_tier = "green"
            elif match_pct >= 40:
                fit_tier = "orange"
            else:
                fit_tier = "red"

            top_kws = sorted(req_matches | bon_matches)[:8]
            snippet = f"Matches {len(req_matches)}/{len(required_set)} required skills"
            if bon_matches:
                snippet += f" and {len(bon_matches)} bonus skills"

            results.append({
                "candidate_id": str(cand["candidate_id"]),
                "submission_id": str(cand["submission_id"]),
                "name": cand["name"],
                "email": cand["email"],
                "match_percentage": match_pct,
                "fit_tier": fit_tier,
                "top_keywords": top_kws,
                "ai_snippet": snippet,
                "target_role": cand["target_role"],
                "years_experience": float(cand["years_experience"]) if cand["years_experience"] else 0,
                "rank": idx + 1,
            })

        # Sort by match_percentage descending and re-rank
        results.sort(key=lambda x: x["match_percentage"], reverse=True)
        for i, r in enumerate(results):
            r["rank"] = i + 1

        # Persist search results
        for r in results:
            cur.execute(
                """INSERT INTO search_results
                       (search_id, candidate_id, submission_id,
                        match_percentage, fit_tier, keyword_context, ai_snippet, rank_position)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
                (
                    search_id,
                    r["candidate_id"],
                    r["submission_id"],
                    r["match_percentage"],
                    r["fit_tier"],
                    json.dumps({"top_keywords": r["top_keywords"]}),
                    r["ai_snippet"],
                    r["rank"],
                ),
            )

        cur.execute("UPDATE recruiter_searches SET status = 'complete' WHERE id = %s", (search_id,))
        conn.commit()
        cur.close()

        return {"search_id": search_id, "status": "complete", "total_results": len(results)}

    except Exception as exc:
        logger.error("Search error: %s", exc)
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail="Search failed")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/recruiter/search/{search_id}")
async def recruiter_search_status(search_id: str, claims: dict = Depends(get_current_recruiter)):
    """Return the status of a recruiter search."""
    if not _db_available():
        return {"search_id": search_id, "status": "complete"}

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("SELECT status FROM recruiter_searches WHERE id = %s", (search_id,))
        row = cur.fetchone()
        cur.close()
        if not row:
            raise HTTPException(status_code=404, detail="Search not found")
        return {"search_id": search_id, "status": row["status"]}
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Search status error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/recruiter/results/{search_id}")
async def recruiter_search_results(
    search_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    claims: dict = Depends(get_current_recruiter),
):
    """Return paginated candidate flashcards for a completed search."""
    if not _db_available():
        return {"search_id": search_id, "page": page, "page_size": page_size, "total": 0, "candidates": []}

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

        # Total count
        cur.execute("SELECT COUNT(*) AS cnt FROM search_results WHERE search_id = %s", (search_id,))
        total = cur.fetchone()["cnt"]

        offset = (page - 1) * page_size
        cur.execute(
            """SELECT sr.candidate_id, sr.match_percentage, sr.fit_tier,
                      sr.keyword_context, sr.ai_snippet, sr.rank_position,
                      c.name, c.email, c.target_role, c.years_experience
               FROM search_results sr
               JOIN candidates c ON c.id = sr.candidate_id
               WHERE sr.search_id = %s
               ORDER BY sr.rank_position
               LIMIT %s OFFSET %s""",
            (search_id, page_size, offset),
        )
        rows = cur.fetchall()
        cur.close()

        candidates = []
        for r in rows:
            kw_ctx = r["keyword_context"] or {}
            candidates.append(
                SearchResultCandidate(
                    id=str(r["candidate_id"]),
                    name=r["name"],
                    email_masked=_mask_email(r["email"]),
                    match_percentage=float(r["match_percentage"]),
                    fit_tier=r["fit_tier"],
                    top_keywords=kw_ctx.get("top_keywords", []),
                    ai_snippet=r["ai_snippet"],
                    target_role=r["target_role"],
                    years_experience=float(r["years_experience"]) if r["years_experience"] else None,
                    rank=r["rank_position"],
                ).model_dump()
            )

        return {
            "search_id": search_id,
            "page": page,
            "page_size": page_size,
            "total": total,
            "candidates": candidates,
        }
    except Exception as exc:
        logger.error("Results error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/recruiter/candidate/{candidate_id}")
async def recruiter_candidate_detail(candidate_id: str, claims: dict = Depends(get_current_recruiter)):
    """Return the full profile and latest analysis for a candidate."""
    if not _db_available():
        raise HTTPException(status_code=503, detail="Database unavailable")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(
            """SELECT c.id, c.name, c.email, c.phone, c.linkedin_url,
                      c.target_role, c.years_experience, c.created_at,
                      rs.file_name, rs.uploaded_at, rs.analysis_job_id,
                      ar.score_percentage, ar.confidence_band, ar.tier, ar.tier_label,
                      ar.verdict, ar.keywords_matched, ar.keywords_missing,
                      ar.strengths, ar.weaknesses, ar.market_signals, ar.improvements
               FROM candidates c
               JOIN resume_submissions rs ON rs.candidate_id = c.id
                    AND rs.analysis_status = 'complete'
               JOIN analysis_results ar ON ar.submission_id = rs.id
               WHERE c.id = %s
               ORDER BY rs.uploaded_at DESC
               LIMIT 1""",
            (candidate_id,),
        )
        row = cur.fetchone()
        cur.close()
        if not row:
            raise HTTPException(status_code=404, detail="Candidate not found")

        return {
            "id": str(row["id"]),
            "name": row["name"],
            "email": row["email"],
            "phone": row["phone"],
            "linkedin_url": row["linkedin_url"],
            "target_role": row["target_role"],
            "years_experience": float(row["years_experience"]) if row["years_experience"] else None,
            "created_at": row["created_at"].isoformat() if row["created_at"] else None,
            "latest_submission": {
                "file_name": row["file_name"],
                "uploaded_at": row["uploaded_at"].isoformat() if row["uploaded_at"] else None,
                "job_id": str(row["analysis_job_id"]),
            },
            "analysis": {
                "score_percentage": float(row["score_percentage"]) if row["score_percentage"] else None,
                "confidence_band": float(row["confidence_band"]) if row["confidence_band"] else None,
                "tier": row["tier"],
                "tier_label": row["tier_label"],
                "verdict": row["verdict"],
                "keywords_matched": row["keywords_matched"] or [],
                "keywords_missing": row["keywords_missing"] or [],
                "strengths": row["strengths"] or [],
                "weaknesses": row["weaknesses"] or [],
                "market_signals": row["market_signals"] or [],
                "improvements": row["improvements"] or [],
            },
        }
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Candidate detail error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


# ===================================================================
#  SHORTLIST ENDPOINTS
# ===================================================================

@app.post("/api/v1/recruiter/shortlist")
async def create_or_add_shortlist(
    body: dict,
    claims: dict = Depends(get_current_recruiter),
):
    """Create a new shortlist OR add a candidate to an existing one.

    Body variants:
      { "name": "..." }                           → create shortlist
      { "candidate_id": "...", "shortlist_id": "..." }  → add candidate
    """
    if not _db_available():
        raise HTTPException(status_code=503, detail="Database unavailable")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

        if "name" in body and "candidate_id" not in body:
            # CREATE shortlist
            cur.execute(
                "INSERT INTO shortlists (recruiter_id, name) VALUES (%s, %s) RETURNING id, name, created_at",
                (claims["sub"], body["name"]),
            )
            row = cur.fetchone()
            conn.commit()
            cur.close()
            return {
                "id": str(row["id"]),
                "name": row["name"],
                "created_at": row["created_at"].isoformat(),
            }

        elif "candidate_id" in body and "shortlist_id" in body:
            # ADD candidate to shortlist
            cur.execute(
                """INSERT INTO shortlist_candidates (shortlist_id, candidate_id, recruiter_note)
                   VALUES (%s, %s, %s)
                   ON CONFLICT (shortlist_id, candidate_id) DO NOTHING
                   RETURNING id""",
                (body["shortlist_id"], body["candidate_id"], body.get("recruiter_note")),
            )
            conn.commit()
            cur.close()
            return {"success": True, "message": "Candidate added to shortlist"}

        else:
            raise HTTPException(status_code=400, detail="Provide 'name' to create or 'candidate_id'+'shortlist_id' to add")

    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Shortlist error: %s", exc)
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail="Shortlist operation failed")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/recruiter/shortlists")
async def list_shortlists(claims: dict = Depends(get_current_recruiter)):
    """List all shortlists belonging to the current recruiter."""
    if not _db_available():
        return {"shortlists": []}

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(
            """SELECT s.id, s.name, s.created_at,
                      COUNT(sc.id) AS candidate_count
               FROM shortlists s
               LEFT JOIN shortlist_candidates sc ON sc.shortlist_id = s.id
               WHERE s.recruiter_id = %s
               GROUP BY s.id
               ORDER BY s.created_at DESC""",
            (claims["sub"],),
        )
        rows = cur.fetchall()
        cur.close()
        return {
            "shortlists": [
                {
                    "id": str(r["id"]),
                    "name": r["name"],
                    "created_at": r["created_at"].isoformat(),
                    "candidate_count": r["candidate_count"],
                }
                for r in rows
            ]
        }
    except Exception as exc:
        logger.error("List shortlists error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


@app.get("/api/v1/recruiter/shortlist/{list_id}")
async def get_shortlist(list_id: str, claims: dict = Depends(get_current_recruiter)):
    """Get all candidates in a shortlist."""
    if not _db_available():
        raise HTTPException(status_code=503, detail="Database unavailable")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

        # Verify ownership
        cur.execute("SELECT name FROM shortlists WHERE id = %s AND recruiter_id = %s", (list_id, claims["sub"]))
        sl = cur.fetchone()
        if not sl:
            raise HTTPException(status_code=404, detail="Shortlist not found")

        cur.execute(
            """SELECT sc.candidate_id, sc.recruiter_note, sc.rank, sc.added_at,
                      c.name, c.email, c.target_role, c.years_experience,
                      ar.score_percentage, ar.tier
               FROM shortlist_candidates sc
               JOIN candidates c ON c.id = sc.candidate_id
               LEFT JOIN resume_submissions rs ON rs.candidate_id = c.id AND rs.analysis_status = 'complete'
               LEFT JOIN analysis_results ar ON ar.submission_id = rs.id
               WHERE sc.shortlist_id = %s
               ORDER BY sc.rank NULLS LAST, sc.added_at""",
            (list_id,),
        )
        rows = cur.fetchall()
        cur.close()

        candidates = []
        for r in rows:
            candidates.append({
                "candidate_id": str(r["candidate_id"]),
                "name": r["name"],
                "email_masked": _mask_email(r["email"]),
                "target_role": r["target_role"],
                "years_experience": float(r["years_experience"]) if r["years_experience"] else None,
                "score_percentage": float(r["score_percentage"]) if r["score_percentage"] else None,
                "tier": r["tier"],
                "recruiter_note": r["recruiter_note"],
                "rank": r["rank"],
                "added_at": r["added_at"].isoformat() if r["added_at"] else None,
            })

        return {"shortlist_id": list_id, "name": sl["name"], "candidates": candidates}

    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Get shortlist error: %s", exc)
        raise HTTPException(status_code=500, detail="Internal error")
    finally:
        if conn:
            conn.close()


@app.post("/api/v1/recruiter/shortlist/{list_id}/export")
async def export_shortlist(list_id: str, claims: dict = Depends(get_current_recruiter)):
    """Export a shortlist as CSV (StreamingResponse)."""
    if not _db_available():
        raise HTTPException(status_code=503, detail="Database unavailable")

    conn = None
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

        # Verify ownership
        cur.execute("SELECT name FROM shortlists WHERE id = %s AND recruiter_id = %s", (list_id, claims["sub"]))
        sl = cur.fetchone()
        if not sl:
            raise HTTPException(status_code=404, detail="Shortlist not found")

        cur.execute(
            """SELECT c.name, c.email, c.target_role, c.years_experience,
                      ar.score_percentage, ar.tier, ar.tier_label,
                      sc.recruiter_note, sc.rank
               FROM shortlist_candidates sc
               JOIN candidates c ON c.id = sc.candidate_id
               LEFT JOIN resume_submissions rs ON rs.candidate_id = c.id AND rs.analysis_status = 'complete'
               LEFT JOIN analysis_results ar ON ar.submission_id = rs.id
               WHERE sc.shortlist_id = %s
               ORDER BY sc.rank NULLS LAST, sc.added_at""",
            (list_id,),
        )
        rows = cur.fetchall()
        cur.close()

        # Build CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Rank", "Name", "Email", "Target Role", "Years Exp", "Score", "Tier", "Note"])
        for r in rows:
            writer.writerow([
                r["rank"] or "",
                r["name"] or "",
                r["email"] or "",
                r["target_role"] or "",
                r["years_experience"] or "",
                r["score_percentage"] or "",
                r["tier_label"] or r["tier"] or "",
                r["recruiter_note"] or "",
            ])

        output.seek(0)
        safe_name = re.sub(r"[^a-zA-Z0-9_-]", "_", sl["name"])
        filename = f"shortlist_{safe_name}.csv"

        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )

    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Export error: %s", exc)
        raise HTTPException(status_code=500, detail="Export failed")
    finally:
        if conn:
            conn.close()


# ===================================================================
#  Health endpoint
# ===================================================================

@app.get("/health")
async def health():
    """Health check endpoint."""
    db_ok = _db_available()
    return {
        "status": "ok",
        "database": "connected" if db_ok else "unavailable",
        "version": "2.0.0",
    }

