-- ============================================================
-- ResumeAI Database Schema v2.0
-- Matches PRD Section 6.3
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Candidates (core profile)
-- ============================================================
CREATE TABLE IF NOT EXISTS candidates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    phone TEXT,
    linkedin_url TEXT,
    target_role TEXT,
    years_experience NUMERIC(4,1) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Resume Submissions (each upload)
-- ============================================================
CREATE TABLE IF NOT EXISTS resume_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    drive_file_id TEXT,
    drive_url TEXT,
    file_name TEXT,
    file_type TEXT,
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    job_description_text TEXT,
    analysis_status TEXT DEFAULT 'queued' CHECK (analysis_status IN ('queued','processing','complete','failed')),
    analysis_job_id UUID DEFAULT uuid_generate_v4(),
    raw_text TEXT
);

-- ============================================================
-- Analysis Results
-- ============================================================
CREATE TABLE IF NOT EXISTS analysis_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID REFERENCES resume_submissions(id) ON DELETE CASCADE,
    score_percentage NUMERIC(5,2),
    confidence_band NUMERIC(3,1) DEFAULT 5.0,
    tier TEXT CHECK (tier IN ('green','orange','red')),
    tier_label TEXT,
    verdict TEXT,
    keywords_matched JSONB DEFAULT '[]',
    keywords_missing JSONB DEFAULT '[]',
    strengths JSONB DEFAULT '[]',
    weaknesses JSONB DEFAULT '[]',
    market_signals JSONB DEFAULT '[]',
    improvements JSONB DEFAULT '[]',
    raw_opal_response JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Recruiters
-- ============================================================
CREATE TABLE IF NOT EXISTS recruiters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'standard' CHECK (role IN ('viewer','standard','admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_login TIMESTAMPTZ
);

-- ============================================================
-- Recruiter Searches
-- ============================================================
CREATE TABLE IF NOT EXISTS recruiter_searches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recruiter_id UUID REFERENCES recruiters(id) ON DELETE CASCADE,
    required_keywords JSONB DEFAULT '[]',
    bonus_keywords JSONB DEFAULT '[]',
    experience_min NUMERIC(4,1),
    experience_max NUMERIC(4,1),
    education_filter TEXT,
    location_filter TEXT,
    status TEXT DEFAULT 'complete',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Search Results
-- ============================================================
CREATE TABLE IF NOT EXISTS search_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    search_id UUID REFERENCES recruiter_searches(id) ON DELETE CASCADE,
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    submission_id UUID REFERENCES resume_submissions(id) ON DELETE SET NULL,
    match_percentage NUMERIC(5,2),
    fit_tier TEXT,
    keyword_context JSONB DEFAULT '{}',
    ai_snippet TEXT,
    rank_position INTEGER
);

-- ============================================================
-- Shortlists
-- ============================================================
CREATE TABLE IF NOT EXISTS shortlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recruiter_id UUID REFERENCES recruiters(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Shortlist Candidates
-- ============================================================
CREATE TABLE IF NOT EXISTS shortlist_candidates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shortlist_id UUID REFERENCES shortlists(id) ON DELETE CASCADE,
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    recruiter_note TEXT,
    rank INTEGER,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(shortlist_id, candidate_id)
);

-- ============================================================
-- Legacy candidates table (backward compatibility)
-- ============================================================
CREATE TABLE IF NOT EXISTS candidates_legacy (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    phone TEXT,
    location TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    total_exp_years NUMERIC(4,1),
    current_job_role TEXT,
    current_company TEXT,
    education JSONB,
    work_history JSONB,
    skills TEXT[],
    keywords TEXT[],
    certifications TEXT[],
    summary TEXT,
    strengths TEXT[],
    gaps TEXT[],
    match_score NUMERIC(5,2),
    fit_label TEXT,
    file_name TEXT,
    drive_file_id TEXT,
    raw_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_submissions_candidate ON resume_submissions(candidate_id);
CREATE INDEX IF NOT EXISTS idx_submissions_job_id ON resume_submissions(analysis_job_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON resume_submissions(analysis_status);
CREATE INDEX IF NOT EXISTS idx_analysis_submission ON analysis_results(submission_id);
CREATE INDEX IF NOT EXISTS idx_analysis_score ON analysis_results(score_percentage DESC);
CREATE INDEX IF NOT EXISTS idx_search_results_search ON search_results(search_id);
CREATE INDEX IF NOT EXISTS idx_shortlist_candidates_list ON shortlist_candidates(shortlist_id);
CREATE INDEX IF NOT EXISTS idx_recruiter_searches_recruiter ON recruiter_searches(recruiter_id);