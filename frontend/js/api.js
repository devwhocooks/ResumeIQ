/* ============================================================
   api.js — API client + comprehensive mock data for ResumeAI
   All demo data is self-contained — no backend required.
   ============================================================ */

const API_BASE = 'http://localhost:8080/api/v1';

/* ===========================================================
   MOCK DATA — Candidate Analysis Results
   =========================================================== */

const MOCK_ANALYSIS = {
  job_id: 'job_mock_001',
  status: 'complete',
  score_percentage: 72,
  confidence_band: 5,
  tier: 'orange',
  tier_label: 'Moderate Shortlist Probability',
  verdict: 'Your resume is strong on frontend fundamentals but missing critical cloud infrastructure and testing keywords that 87% of similar roles require.',
  keywords_matched: [
    { keyword: 'React', context: 'Project Experience' },
    { keyword: 'JavaScript', context: 'Work Experience' },
    { keyword: 'Node.js', context: 'Work Experience' },
    { keyword: 'Git', context: 'Skills Listed' },
    { keyword: 'REST APIs', context: 'Project Experience' },
    { keyword: 'MongoDB', context: 'Project Experience' },
    { keyword: 'Agile', context: 'Work Experience' }
  ],
  keywords_missing: [
    { keyword: 'TypeScript', importance: 'critical' },
    { keyword: 'AWS', importance: 'critical' },
    { keyword: 'Docker', importance: 'high' },
    { keyword: 'CI/CD', importance: 'high' },
    { keyword: 'GraphQL', importance: 'medium' },
    { keyword: 'Testing (Jest)', importance: 'medium' }
  ],
  strengths: [
    'You have hands-on project experience with React 18 and Next.js — this is a direct match for the frontend stack listed in the JD.',
    'Your 3 years at TechCorp demonstrates sustained production-grade JavaScript development in a team environment.',
    'Strong REST API design experience evident from your e-commerce microservices project — directly relevant.',
    'Agile/Scrum methodology experience with sprint planning and retrospectives shows team collaboration maturity.',
    'MongoDB and database design skills with your social media analytics project show full-stack capability.'
  ],
  weaknesses: [
    'No mention of TypeScript — listed as required in 91% of similar frontend JDs this month. Add TypeScript to your React projects.',
    'Cloud infrastructure gap: no AWS, GCP, or Azure mentioned. Modern frontend roles increasingly require deployment knowledge.',
    'No testing frameworks mentioned (Jest, Cypress, React Testing Library). This is a significant gap for senior roles.',
    'Missing CI/CD pipeline experience. GitHub Actions or Jenkins would strengthen your DevOps profile.',
    'No mention of performance optimization metrics. Quantify improvements like "Reduced load time by 40%".'
  ],
  market_signals: [
    { skill: 'React', frequency: 92 },
    { skill: 'TypeScript', frequency: 88 },
    { skill: 'AWS', frequency: 84 },
    { skill: 'Node.js', frequency: 76 },
    { skill: 'Python', frequency: 72 },
    { skill: 'Docker', frequency: 68 },
    { skill: 'SQL', frequency: 64 },
    { skill: 'Git', frequency: 90 },
    { skill: 'CI/CD', frequency: 58 },
    { skill: 'GraphQL', frequency: 42 }
  ],
  improvements: [
    { suggestion: 'Add TypeScript to your React projects section with specific version and usage context', impact: 12 },
    { suggestion: 'Include AWS deployment experience — even personal projects on EC2/Lambda count', impact: 8 },
    { suggestion: 'Add a "Testing" subsection with Jest unit tests and React Testing Library integration tests', impact: 6 },
    { suggestion: 'Quantify achievements: "Improved API response time by 60%" instead of "Optimized backend"', impact: 5 },
    { suggestion: 'Add Docker containerization experience and basic CI/CD pipeline setup', impact: 4 }
  ]
};

const MOCK_ANALYSIS_HIGH = {
  job_id: 'job_mock_002',
  status: 'complete',
  score_percentage: 87,
  confidence_band: 4,
  tier: 'green',
  tier_label: 'High Shortlist Probability',
  verdict: 'Excellent match. Your resume covers nearly all priority keywords, and your quantified achievements stand out. Minor gaps in emerging technologies only.',
  keywords_matched: [
    { keyword: 'React', context: 'Work Experience' },
    { keyword: 'TypeScript', context: 'Work Experience' },
    { keyword: 'AWS', context: 'Project Experience' },
    { keyword: 'Node.js', context: 'Work Experience' },
    { keyword: 'Docker', context: 'Work Experience' },
    { keyword: 'CI/CD', context: 'Work Experience' },
    { keyword: 'Jest', context: 'Work Experience' },
    { keyword: 'Git', context: 'Skills Listed' },
    { keyword: 'REST APIs', context: 'Work Experience' },
    { keyword: 'PostgreSQL', context: 'Work Experience' },
    { keyword: 'Agile', context: 'Work Experience' }
  ],
  keywords_missing: [
    { keyword: 'GraphQL', importance: 'medium' },
    { keyword: 'Kubernetes', importance: 'low' }
  ],
  strengths: [
    'TypeScript is used extensively across 3 production projects — exactly what hiring managers look for.',
    'AWS deployment experience with Lambda, S3, and CloudFront demonstrates real infrastructure ownership.',
    'Quantified achievements throughout: "Reduced page load 62%", "Cut API latency 45%" — extremely compelling.',
    'CI/CD with GitHub Actions across all recent projects shows modern engineering maturity.',
    'Comprehensive testing strategy with Jest, React Testing Library, and Cypress E2E.'
  ],
  weaknesses: [
    'No GraphQL experience listed — increasingly common in modern frontend stacks (42% of JDs).',
    'Kubernetes/container orchestration missing — not critical for frontend but emerging as a plus.'
  ],
  market_signals: [
    { skill: 'React', frequency: 92 },
    { skill: 'TypeScript', frequency: 88 },
    { skill: 'AWS', frequency: 84 },
    { skill: 'Node.js', frequency: 76 },
    { skill: 'Python', frequency: 72 },
    { skill: 'Docker', frequency: 68 },
    { skill: 'SQL', frequency: 64 },
    { skill: 'Git', frequency: 90 },
    { skill: 'CI/CD', frequency: 58 },
    { skill: 'GraphQL', frequency: 42 }
  ],
  improvements: [
    { suggestion: 'Add a GraphQL project or migration story to cover the remaining gap', impact: 4 },
    { suggestion: 'Consider listing Kubernetes basics if you have any container orchestration exposure', impact: 2 }
  ]
};

const MOCK_ANALYSIS_LOW = {
  job_id: 'job_mock_003',
  status: 'complete',
  score_percentage: 38,
  confidence_band: 7,
  tier: 'red',
  tier_label: 'Low Shortlist Probability',
  verdict: 'Significant gaps between your resume and this role\'s requirements. The resume reads more generalist than the specialized skill set this JD demands.',
  keywords_matched: [
    { keyword: 'JavaScript', context: 'Skills Listed' },
    { keyword: 'HTML/CSS', context: 'Skills Listed' },
    { keyword: 'Git', context: 'Skills Listed' }
  ],
  keywords_missing: [
    { keyword: 'React', importance: 'critical' },
    { keyword: 'TypeScript', importance: 'critical' },
    { keyword: 'AWS', importance: 'critical' },
    { keyword: 'Node.js', importance: 'critical' },
    { keyword: 'Docker', importance: 'high' },
    { keyword: 'REST APIs', importance: 'high' },
    { keyword: 'CI/CD', importance: 'high' },
    { keyword: 'Testing (Jest)', importance: 'high' },
    { keyword: 'GraphQL', importance: 'medium' },
    { keyword: 'MongoDB', importance: 'medium' }
  ],
  strengths: [
    'Basic JavaScript proficiency listed — foundation is there to build upon.',
    'Git version control shows awareness of modern development workflow.',
    'Education in Computer Science provides theoretical grounding.'
  ],
  weaknesses: [
    'No React or any modern framework experience — this is the core requirement of the role.',
    'TypeScript is entirely absent — non-negotiable for this position level.',
    'No cloud platform experience (AWS/GCP/Azure) — expected even at mid-level now.',
    'No backend technology experience listed — full-stack awareness is required.',
    'Missing all testing, CI/CD, and containerization skills — these are table-stakes for 2026.',
    'No quantified achievements anywhere — numbers are what get resumes shortlisted.',
    'Work experience section describes duties, not accomplishments — needs complete rewrite.'
  ],
  market_signals: [
    { skill: 'React', frequency: 92 },
    { skill: 'TypeScript', frequency: 88 },
    { skill: 'AWS', frequency: 84 },
    { skill: 'Node.js', frequency: 76 },
    { skill: 'Python', frequency: 72 },
    { skill: 'Docker', frequency: 68 },
    { skill: 'SQL', frequency: 64 },
    { skill: 'Git', frequency: 90 },
    { skill: 'CI/CD', frequency: 58 },
    { skill: 'GraphQL', frequency: 42 }
  ],
  improvements: [
    { suggestion: 'Build 2-3 React projects and deploy them — this is the highest-impact action you can take', impact: 18 },
    { suggestion: 'Learn TypeScript alongside React — most employers expect them together', impact: 14 },
    { suggestion: 'Create an AWS free-tier project: deploy a React app to S3 + CloudFront', impact: 10 },
    { suggestion: 'Add Node.js + Express to your backend skills with at least one API project', impact: 8 },
    { suggestion: 'Write Jest tests for your projects and include coverage metrics on your resume', impact: 6 },
    { suggestion: 'Dockerize one project and set up a GitHub Actions CI pipeline', impact: 5 },
    { suggestion: 'Rewrite every bullet point as an achievement: "Built X using Y, resulting in Z"', impact: 7 }
  ]
};


/* ===========================================================
   MOCK DATA — Recruiter Candidates (12 profiles)
   =========================================================== */

const MOCK_CANDIDATES = [
  {
    id: 'cand_001',
    full_name: 'Sarah Chen',
    email: 's***@gmail.com',
    phone: '+1 (***) ***-4821',
    location: 'San Francisco, CA',
    linkedin_url: 'https://linkedin.com/in/sarahchen',
    current_role: 'Senior Frontend Engineer',
    current_company: 'Google',
    total_exp_years: 6,
    skills: ['React', 'TypeScript', 'AWS', 'Next.js', 'GraphQL', 'Jest', 'Docker', 'Node.js', 'Python', 'CI/CD'],
    match_percentage: 92,
    fit_tier: 'best',
    fit_tier_label: 'Best Fit',
    top_keywords: [
      { keyword: 'React', context: 'Work Experience' },
      { keyword: 'TypeScript', context: 'Work Experience' },
      { keyword: 'AWS', context: 'Work Experience' },
      { keyword: 'GraphQL', context: 'Project Experience' },
      { keyword: 'Next.js', context: 'Work Experience' }
    ],
    ai_snippet: 'Top-tier candidate with 6 years of production React/TypeScript at Google. Led migration of legacy jQuery app to Next.js 14 serving 2M+ daily users. Strong AWS and CI/CD ownership.',
    summary: 'Full-stack engineer specializing in React/TypeScript with deep AWS infrastructure experience. Led cross-functional teams of 8 engineers. Published 3 internal tools adopted company-wide.',
    education: [
      { degree: 'M.S. Computer Science', institution: 'Stanford University', year: 2020 },
      { degree: 'B.S. Computer Science', institution: 'UC Berkeley', year: 2018 }
    ],
    work_history: [
      { role: 'Senior Frontend Engineer', company: 'Google', duration: '2022 – Present', highlights: ['Led Next.js 14 migration for Google Cloud Console dashboard', 'Reduced bundle size by 43% through code splitting and lazy loading', 'Mentored 4 junior engineers through structured onboarding program'] },
      { role: 'Frontend Engineer', company: 'Stripe', duration: '2020 – 2022', highlights: ['Built React component library used by 12 product teams', 'Implemented real-time payment dashboard with WebSocket integration', 'Achieved 98% test coverage across all owned modules'] }
    ],
    strengths: ['Production-scale React/TypeScript expertise', 'AWS infrastructure ownership', 'Strong leadership and mentoring track record'],
    gaps: ['Limited mobile development experience', 'No Rust or systems-level language exposure']
  },
  {
    id: 'cand_002',
    full_name: 'Marcus Johnson',
    email: 'm***@outlook.com',
    phone: '+1 (***) ***-7734',
    location: 'New York, NY',
    linkedin_url: 'https://linkedin.com/in/marcusjohnson',
    current_role: 'Full Stack Engineer',
    current_company: 'Meta',
    total_exp_years: 5,
    skills: ['Python', 'React', 'Docker', 'PostgreSQL', 'GraphQL', 'TypeScript', 'AWS', 'Redis', 'Terraform', 'Go'],
    match_percentage: 87,
    fit_tier: 'best',
    fit_tier_label: 'Best Fit',
    top_keywords: [
      { keyword: 'Python', context: 'Work Experience' },
      { keyword: 'React', context: 'Work Experience' },
      { keyword: 'Docker', context: 'Work Experience' },
      { keyword: 'AWS', context: 'Certifications' },
      { keyword: 'PostgreSQL', context: 'Work Experience' }
    ],
    ai_snippet: 'Versatile full-stack engineer at Meta with strong Python backend and React frontend skills. AWS certified. Built microservices handling 500K+ requests/day. Docker and Terraform for infrastructure.',
    summary: 'Full-stack developer with balanced frontend/backend expertise. Passionate about developer tooling and platform engineering. Active open-source contributor with 2.4K GitHub stars.',
    education: [
      { degree: 'B.S. Software Engineering', institution: 'Georgia Tech', year: 2021 }
    ],
    work_history: [
      { role: 'Full Stack Engineer', company: 'Meta', duration: '2023 – Present', highlights: ['Designed and shipped internal developer portal serving 5K+ engineers', 'Built GraphQL gateway consolidating 14 REST microservices', 'Reduced deployment time from 45min to 8min with Docker optimization'] },
      { role: 'Software Engineer', company: 'Datadog', duration: '2021 – 2023', highlights: ['Developed real-time metrics dashboard processing 1M+ data points/sec', 'Created Python SDK for internal monitoring framework', 'Led migration from monolith to microservices architecture'] }
    ],
    strengths: ['Strong full-stack versatility', 'Infrastructure and DevOps maturity', 'Open-source community engagement'],
    gaps: ['Less deep React specialization than pure frontend candidates', 'No mobile development experience']
  },
  {
    id: 'cand_003',
    full_name: 'Priya Patel',
    email: 'p***@yahoo.com',
    phone: '+1 (***) ***-3156',
    location: 'Seattle, WA',
    linkedin_url: 'https://linkedin.com/in/priyapatel',
    current_role: 'Software Engineer II',
    current_company: 'Stripe',
    total_exp_years: 4,
    skills: ['Java', 'Spring Boot', 'AWS', 'React', 'PostgreSQL', 'Kafka', 'Docker', 'Kubernetes', 'Python', 'CI/CD'],
    match_percentage: 81,
    fit_tier: 'good',
    fit_tier_label: 'Good Fit',
    top_keywords: [
      { keyword: 'Java', context: 'Work Experience' },
      { keyword: 'Spring Boot', context: 'Work Experience' },
      { keyword: 'AWS', context: 'Work Experience' },
      { keyword: 'Kafka', context: 'Project Experience' },
      { keyword: 'Docker', context: 'Work Experience' }
    ],
    ai_snippet: 'Backend-strong engineer at Stripe with Java/Spring Boot expertise and growing React skills. AWS and Kubernetes experience in production payment systems. Kafka event-driven architecture.',
    summary: 'Backend-focused engineer transitioning toward full-stack. Deep experience with payment processing systems and distributed architecture. Certified AWS Solutions Architect Associate.',
    education: [
      { degree: 'M.S. Computer Science', institution: 'University of Washington', year: 2022 },
      { degree: 'B.Tech Information Technology', institution: 'IIT Bombay', year: 2020 }
    ],
    work_history: [
      { role: 'Software Engineer II', company: 'Stripe', duration: '2022 – Present', highlights: ['Built payment reconciliation service processing $2B+ daily transactions', 'Designed Kafka event pipeline reducing data lag from 15min to 30sec', 'Implemented automated fraud detection rules engine'] },
      { role: 'Software Engineer', company: 'Amazon', duration: '2020 – 2022', highlights: ['Developed Spring Boot microservices for Prime delivery logistics', 'Created internal testing framework adopted by 6 teams', 'Reduced API latency by 35% through Redis caching strategy'] }
    ],
    strengths: ['Enterprise Java and Spring Boot mastery', 'Distributed systems and event-driven architecture', 'AWS certification and hands-on infrastructure experience'],
    gaps: ['Frontend React skills still developing', 'No TypeScript production experience yet']
  },
  {
    id: 'cand_004',
    full_name: 'James Wilson',
    email: 'j***@gmail.com',
    phone: '+1 (***) ***-8492',
    location: 'Austin, TX',
    linkedin_url: 'https://linkedin.com/in/jameswilson',
    current_role: 'DevOps Engineer',
    current_company: 'Netflix',
    total_exp_years: 5,
    skills: ['Docker', 'Kubernetes', 'Terraform', 'AWS', 'Python', 'Go', 'Jenkins', 'Prometheus', 'Grafana', 'Linux'],
    match_percentage: 78,
    fit_tier: 'good',
    fit_tier_label: 'Good Fit',
    top_keywords: [
      { keyword: 'Docker', context: 'Work Experience' },
      { keyword: 'Kubernetes', context: 'Work Experience' },
      { keyword: 'Terraform', context: 'Work Experience' },
      { keyword: 'AWS', context: 'Certifications' },
      { keyword: 'Python', context: 'Work Experience' }
    ],
    ai_snippet: 'Infrastructure expert at Netflix with deep Kubernetes and Terraform expertise. Manages clusters serving 200M+ subscribers. Strong Python scripting and Go for internal tooling.',
    summary: 'DevOps/Platform engineer focused on container orchestration and infrastructure automation. Built Netflix\'s internal deployment platform used by 400+ microservices. AWS Solutions Architect Professional certified.',
    education: [
      { degree: 'B.S. Computer Engineering', institution: 'UT Austin', year: 2021 }
    ],
    work_history: [
      { role: 'DevOps Engineer', company: 'Netflix', duration: '2023 – Present', highlights: ['Managed Kubernetes clusters running 400+ microservices', 'Built Terraform modules reducing infrastructure provisioning from days to minutes', 'Created custom Prometheus exporters for streaming quality metrics'] },
      { role: 'Cloud Engineer', company: 'Salesforce', duration: '2021 – 2023', highlights: ['Designed multi-region AWS deployment architecture', 'Automated 90% of manual deployment processes with Jenkins pipelines', 'Reduced infrastructure costs by 28% through right-sizing and spot instances'] }
    ],
    strengths: ['Deep Kubernetes and container orchestration expertise', 'Terraform and IaC best practices', 'Large-scale production infrastructure management'],
    gaps: ['Limited application development experience', 'No frontend or full-stack skills']
  },
  {
    id: 'cand_005',
    full_name: 'Aisha Rahman',
    email: 'a***@gmail.com',
    phone: '+1 (***) ***-2067',
    location: 'Chicago, IL',
    linkedin_url: 'https://linkedin.com/in/aisharahman',
    current_role: 'Backend Developer',
    current_company: 'Shopify',
    total_exp_years: 4,
    skills: ['Python', 'Django', 'PostgreSQL', 'Redis', 'Docker', 'AWS', 'REST APIs', 'Celery', 'React', 'Git'],
    match_percentage: 74,
    fit_tier: 'good',
    fit_tier_label: 'Good Fit',
    top_keywords: [
      { keyword: 'Python', context: 'Work Experience' },
      { keyword: 'Django', context: 'Work Experience' },
      { keyword: 'PostgreSQL', context: 'Work Experience' },
      { keyword: 'REST APIs', context: 'Work Experience' },
      { keyword: 'Docker', context: 'Project Experience' }
    ],
    ai_snippet: 'Python/Django specialist at Shopify building merchant-facing APIs handling 100K+ RPM. Strong database optimization skills with PostgreSQL. Growing React frontend competency.',
    summary: 'Backend developer with deep Python and Django expertise. Focused on scalable API design and database performance optimization. Contributes to Django open-source community.',
    education: [
      { degree: 'B.S. Computer Science', institution: 'University of Illinois at Urbana-Champaign', year: 2022 }
    ],
    work_history: [
      { role: 'Backend Developer', company: 'Shopify', duration: '2023 – Present', highlights: ['Designed REST API serving 100K+ requests per minute for merchant dashboard', 'Optimized PostgreSQL queries reducing p95 latency from 800ms to 120ms', 'Built Celery task pipeline for async order processing'] },
      { role: 'Junior Developer', company: 'Twilio', duration: '2022 – 2023', highlights: ['Developed Django microservices for SMS/email notification system', 'Created internal admin dashboard with React frontend', 'Wrote comprehensive API documentation adopted as team standard'] }
    ],
    strengths: ['Deep Python/Django backend expertise', 'PostgreSQL performance optimization', 'Clean API design and documentation'],
    gaps: ['Frontend skills still junior level', 'No TypeScript experience', 'Limited CI/CD pipeline ownership']
  },
  {
    id: 'cand_006',
    full_name: 'David Kim',
    email: 'd***@gmail.com',
    phone: '+1 (***) ***-5913',
    location: 'Los Angeles, CA',
    linkedin_url: 'https://linkedin.com/in/davidkim',
    current_role: 'Frontend Engineer',
    current_company: 'Airbnb',
    total_exp_years: 3,
    skills: ['React', 'Next.js', 'TypeScript', 'CSS-in-JS', 'Storybook', 'Jest', 'Figma', 'GraphQL', 'Tailwind', 'Node.js'],
    match_percentage: 71,
    fit_tier: 'good',
    fit_tier_label: 'Good Fit',
    top_keywords: [
      { keyword: 'React', context: 'Work Experience' },
      { keyword: 'Next.js', context: 'Work Experience' },
      { keyword: 'TypeScript', context: 'Work Experience' },
      { keyword: 'Jest', context: 'Work Experience' },
      { keyword: 'GraphQL', context: 'Project Experience' }
    ],
    ai_snippet: 'Design-systems focused frontend engineer at Airbnb. Expert in React/Next.js/TypeScript with strong design collaboration skills. Built component library used by 20+ product teams.',
    summary: 'Frontend engineer with a strong eye for design and component architecture. Bridges design and engineering teams effectively. Active in React community with conference talks.',
    education: [
      { degree: 'B.A. Computer Science', institution: 'UCLA', year: 2023 }
    ],
    work_history: [
      { role: 'Frontend Engineer', company: 'Airbnb', duration: '2024 – Present', highlights: ['Built shared component library with 60+ components in TypeScript/Storybook', 'Implemented server-side rendering improving Lighthouse score from 62 to 94', 'Led accessibility audit achieving WCAG 2.1 AA compliance across listings pages'] },
      { role: 'Frontend Developer', company: 'Hulu', duration: '2023 – 2024', highlights: ['Developed streaming player UI components with React and CSS-in-JS', 'Created A/B testing framework for content recommendation surfaces', 'Reduced JavaScript bundle by 38% through tree-shaking and dynamic imports'] }
    ],
    strengths: ['Strong React/TypeScript component architecture', 'Design system and accessibility expertise', 'Performance optimization track record'],
    gaps: ['Limited backend and infrastructure experience', 'No AWS or cloud platform hands-on', 'Relatively junior — 3 years experience']
  },
  {
    id: 'cand_007',
    full_name: 'Emma Thompson',
    email: 'e***@outlook.com',
    phone: '+1 (***) ***-6428',
    location: 'Denver, CO',
    linkedin_url: 'https://linkedin.com/in/emmathompson',
    current_role: 'Data Engineer',
    current_company: 'Spotify',
    total_exp_years: 4,
    skills: ['Python', 'Apache Spark', 'SQL', 'Airflow', 'AWS', 'Kafka', 'dbt', 'Snowflake', 'Tableau', 'Docker'],
    match_percentage: 67,
    fit_tier: 'good',
    fit_tier_label: 'Good Fit',
    top_keywords: [
      { keyword: 'Python', context: 'Work Experience' },
      { keyword: 'SQL', context: 'Work Experience' },
      { keyword: 'AWS', context: 'Work Experience' },
      { keyword: 'Docker', context: 'Project Experience' },
      { keyword: 'Kafka', context: 'Work Experience' }
    ],
    ai_snippet: 'Data pipeline expert at Spotify processing 500TB+ daily. Strong Python and Spark skills with AWS infrastructure experience. Good overlap on backend technologies but limited frontend.',
    summary: 'Data engineer specializing in real-time and batch processing pipelines. Expert in Spark, Airflow, and modern data stack. Passionate about data quality and observability.',
    education: [
      { degree: 'M.S. Data Science', institution: 'Columbia University', year: 2022 },
      { degree: 'B.S. Statistics', institution: 'University of Michigan', year: 2020 }
    ],
    work_history: [
      { role: 'Data Engineer', company: 'Spotify', duration: '2023 – Present', highlights: ['Built real-time listener analytics pipeline processing 500TB+ daily', 'Designed dbt transformation layer with 200+ models for analytics team', 'Migrated legacy Hadoop jobs to Spark on EMR reducing costs by 40%'] },
      { role: 'Junior Data Engineer', company: 'Uber', duration: '2022 – 2023', highlights: ['Created Airflow DAGs orchestrating 150+ daily ETL workflows', 'Built data quality monitoring framework catching 95% of issues pre-production', 'Developed Snowflake data warehouse schema for driver analytics'] }
    ],
    strengths: ['Large-scale data pipeline expertise', 'Strong SQL and Python proficiency', 'AWS data services experience'],
    gaps: ['No frontend development experience', 'No TypeScript or React skills', 'Data-focused rather than application-focused']
  },
  {
    id: 'cand_008',
    full_name: 'Carlos Rodriguez',
    email: 'c***@gmail.com',
    phone: '+1 (***) ***-1847',
    location: 'Miami, FL',
    linkedin_url: 'https://linkedin.com/in/carlosrodriguez',
    current_role: 'Junior Developer',
    current_company: 'TechFlow (Startup)',
    total_exp_years: 2,
    skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'HTML/CSS', 'Git', 'REST APIs', 'Firebase', 'Tailwind'],
    match_percentage: 62,
    fit_tier: 'mid',
    fit_tier_label: 'Mid Fit',
    top_keywords: [
      { keyword: 'React', context: 'Work Experience' },
      { keyword: 'Node.js', context: 'Work Experience' },
      { keyword: 'MongoDB', context: 'Project Experience' },
      { keyword: 'REST APIs', context: 'Work Experience' },
      { keyword: 'Git', context: 'Skills Listed' }
    ],
    ai_snippet: 'Promising junior developer with MERN stack experience at a fast-growing startup. Shows initiative and learning velocity but lacks TypeScript, testing, and cloud infrastructure experience.',
    summary: 'Early-career developer with full MERN stack proficiency. Fast learner who shipped 3 features in first month. Looking to grow into senior roles with mentorship.',
    education: [
      { degree: 'B.S. Computer Science', institution: 'Florida International University', year: 2024 }
    ],
    work_history: [
      { role: 'Junior Developer', company: 'TechFlow', duration: '2024 – Present', highlights: ['Built customer portal dashboard with React and Node.js', 'Designed MongoDB schema for multi-tenant SaaS platform', 'Shipped 12 features in 6 months across frontend and backend'] },
      { role: 'Intern — Software Engineering', company: 'Local Agency', duration: '2023 – 2024', highlights: ['Developed 5 client websites using React and Express', 'Created REST APIs for e-commerce product catalog', 'Implemented responsive designs from Figma mockups'] }
    ],
    strengths: ['MERN stack proficiency', 'High shipping velocity and initiative', 'Strong fundamentals for career stage'],
    gaps: ['No TypeScript experience', 'No cloud platform or Docker knowledge', 'No testing framework experience', 'Limited to startup scale']
  },
  {
    id: 'cand_009',
    full_name: 'Lisa Zhang',
    email: 'l***@gmail.com',
    phone: '+1 (***) ***-9305',
    location: 'Portland, OR',
    linkedin_url: 'https://linkedin.com/in/lisazhang',
    current_role: 'QA Engineer',
    current_company: 'Oracle',
    total_exp_years: 3,
    skills: ['Selenium', 'Python', 'Jenkins', 'SQL', 'Java', 'Cypress', 'REST APIs', 'JIRA', 'Postman', 'Git'],
    match_percentage: 58,
    fit_tier: 'mid',
    fit_tier_label: 'Mid Fit',
    top_keywords: [
      { keyword: 'Python', context: 'Work Experience' },
      { keyword: 'Jenkins', context: 'Work Experience' },
      { keyword: 'REST APIs', context: 'Work Experience' },
      { keyword: 'SQL', context: 'Work Experience' },
      { keyword: 'Git', context: 'Skills Listed' }
    ],
    ai_snippet: 'QA engineer transitioning toward development. Strong testing fundamentals with Selenium/Cypress and Python scripting. Has Jenkins CI experience but limited application development portfolio.',
    summary: 'Quality-focused engineer with automation expertise seeking transition to software development. Strong analytical mindset and attention to detail from QA background.',
    education: [
      { degree: 'B.S. Information Systems', institution: 'Oregon State University', year: 2023 }
    ],
    work_history: [
      { role: 'QA Engineer', company: 'Oracle', duration: '2023 – Present', highlights: ['Built Selenium test suite with 400+ automated test cases', 'Reduced regression testing time from 8 hours to 45 minutes', 'Created Python scripts for API testing with 200+ endpoint coverage'] },
      { role: 'QA Intern', company: 'Intel', duration: '2022 – 2023', highlights: ['Developed Cypress E2E tests for internal tools portal', 'Created bug tracking workflows improving fix rate by 30%', 'Wrote SQL queries for test data management'] }
    ],
    strengths: ['Deep testing and quality assurance expertise', 'Strong Python scripting abilities', 'CI/CD pipeline familiarity with Jenkins'],
    gaps: ['No React or frontend framework experience', 'No TypeScript or modern web development skills', 'QA background may not translate directly to dev role', 'No cloud platform experience']
  },
  {
    id: 'cand_010',
    full_name: "Ryan O'Brien",
    email: 'r***@yahoo.com',
    phone: '+1 (***) ***-4271',
    location: 'Boston, MA',
    linkedin_url: 'https://linkedin.com/in/ryanobrien',
    current_role: 'IT Support Engineer',
    current_company: 'IBM',
    total_exp_years: 3,
    skills: ['Linux', 'Python', 'SQL', 'Bash', 'Networking', 'Active Directory', 'PowerShell', 'VMware', 'ITIL', 'Git'],
    match_percentage: 54,
    fit_tier: 'mid',
    fit_tier_label: 'Mid Fit',
    top_keywords: [
      { keyword: 'Python', context: 'Skills Listed' },
      { keyword: 'SQL', context: 'Work Experience' },
      { keyword: 'Linux', context: 'Work Experience' },
      { keyword: 'Git', context: 'Skills Listed' },
      { keyword: 'Bash', context: 'Work Experience' }
    ],
    ai_snippet: 'IT support background with scripting skills in Python and Bash. Has foundational Linux and SQL knowledge but lacks modern web development stack. Career pivot candidate.',
    summary: 'IT professional with strong systems administration background looking to transition into software development. Self-teaching React and Node.js through online courses and personal projects.',
    education: [
      { degree: 'B.S. Information Technology', institution: 'Northeastern University', year: 2023 }
    ],
    work_history: [
      { role: 'IT Support Engineer', company: 'IBM', duration: '2023 – Present', highlights: ['Managed Linux servers supporting 2,000+ users across 3 data centers', 'Automated routine tasks with Python and Bash reducing manual work by 60%', 'Created SQL reporting dashboards for IT asset management'] },
      { role: 'Help Desk Technician', company: 'Fidelity', duration: '2022 – 2023', highlights: ['Resolved 50+ tickets daily with 95% satisfaction rating', 'Documented 200+ knowledge base articles for common issues', 'Trained 8 new team members on support procedures'] }
    ],
    strengths: ['Strong Linux and systems administration', 'Python scripting for automation', 'Excellent documentation and communication skills'],
    gaps: ['No web development framework experience', 'No cloud architecture knowledge', 'IT support background not directly relevant', 'No TypeScript, React, or modern frontend skills']
  },
  {
    id: 'cand_011',
    full_name: 'Sophie Martin',
    email: 's***@university.edu',
    phone: '+1 (***) ***-7156',
    location: 'Philadelphia, PA',
    linkedin_url: 'https://linkedin.com/in/sophiemartin',
    current_role: 'Software Engineering Intern',
    current_company: 'FinPay (Fintech Startup)',
    total_exp_years: 1,
    skills: ['JavaScript', 'HTML', 'CSS', 'React', 'Node.js', 'Git', 'Figma', 'Python', 'SQL', 'Agile'],
    match_percentage: 49,
    fit_tier: 'mid',
    fit_tier_label: 'Mid Fit',
    top_keywords: [
      { keyword: 'JavaScript', context: 'Work Experience' },
      { keyword: 'React', context: 'Project Experience' },
      { keyword: 'Git', context: 'Skills Listed' },
      { keyword: 'Node.js', context: 'Project Experience' },
      { keyword: 'Agile', context: 'Work Experience' }
    ],
    ai_snippet: 'Current intern at fintech startup with foundational JavaScript and beginner React skills. Shows enthusiasm and learning aptitude but lacks production experience and advanced tooling knowledge.',
    summary: 'Computer science student completing internship at fintech startup. Quick learner with passion for frontend development. Active in university coding club and hackathons (3 wins).',
    education: [
      { degree: 'B.S. Computer Science (Expected 2026)', institution: 'University of Pennsylvania', year: 2026 }
    ],
    work_history: [
      { role: 'Software Engineering Intern', company: 'FinPay', duration: '2025 – Present', highlights: ['Built React components for customer onboarding flow', 'Assisted with Node.js API endpoints for transaction history', 'Participated in Agile sprints and daily standups'] },
      { role: 'Teaching Assistant — Intro to CS', company: 'University of Pennsylvania', duration: '2024 – 2025', highlights: ['Graded assignments and held office hours for 120+ students', 'Created supplementary Python tutorial materials', 'Mentored 15 students through final project completion'] }
    ],
    strengths: ['Strong academic foundation', 'Enthusiasm and learning velocity', 'Hackathon experience shows initiative'],
    gaps: ['Only intern-level production experience', 'No TypeScript, Docker, or cloud skills', 'No testing framework knowledge', 'Not yet graduated — availability may be limited']
  },
  {
    id: 'cand_012',
    full_name: 'Ahmed Hassan',
    email: 'a***@university.edu',
    phone: '+1 (***) ***-3842',
    location: 'Houston, TX',
    linkedin_url: 'https://linkedin.com/in/ahmedhassan',
    current_role: 'Student Project Lead',
    current_company: 'University of Houston',
    total_exp_years: 0,
    skills: ['Python', 'Flask', 'SQLite', 'JavaScript', 'HTML/CSS', 'Git', 'Bootstrap', 'REST APIs', 'MySQL', 'Linux'],
    match_percentage: 46,
    fit_tier: 'mid',
    fit_tier_label: 'Mid Fit',
    top_keywords: [
      { keyword: 'Python', context: 'Project Experience' },
      { keyword: 'REST APIs', context: 'Project Experience' },
      { keyword: 'JavaScript', context: 'Skills Listed' },
      { keyword: 'Git', context: 'Skills Listed' },
      { keyword: 'SQL', context: 'Project Experience' }
    ],
    ai_snippet: 'Recent graduate with Python/Flask project experience. Led capstone team of 5 students building campus event platform. No professional experience yet — purely academic and project-based portfolio.',
    summary: 'Recent CS graduate with strong academic record (3.8 GPA) and leadership experience from capstone project. Eager to start professional career in software development.',
    education: [
      { degree: 'B.S. Computer Science', institution: 'University of Houston', year: 2026 }
    ],
    work_history: [
      { role: 'Capstone Project Lead', company: 'University of Houston', duration: '2025 – 2026', highlights: ['Led team of 5 building campus event management platform with Flask', 'Designed REST API with 25+ endpoints and SQLite/MySQL database', 'Presented to industry panel receiving highest project grade in cohort'] },
      { role: 'Research Assistant', company: 'UH Computer Science Department', duration: '2024 – 2025', highlights: ['Assisted professor with NLP research using Python and scikit-learn', 'Cleaned and processed datasets with 500K+ records', 'Co-authored poster presented at undergraduate research symposium'] }
    ],
    strengths: ['Strong academic foundation (3.8 GPA)', 'Project leadership and teamwork experience', 'Research experience with data processing'],
    gaps: ['Zero professional industry experience', 'No React, TypeScript, or modern frontend frameworks', 'No cloud, Docker, or CI/CD exposure', 'Flask/SQLite — not production-grade stack', 'No testing or deployment experience']
  }
];


/* ===========================================================
   MOCK DATA — Shortlists
   =========================================================== */

const MOCK_SHORTLISTS = [
  {
    id: 'sl_1',
    name: 'Frontend Q3 2026',
    candidate_count: 4,
    created_at: '2026-05-20',
    updated_at: '2026-05-23',
    candidates: [
      MOCK_CANDIDATES[0],
      MOCK_CANDIDATES[1],
      MOCK_CANDIDATES[5],
      MOCK_CANDIDATES[7]
    ]
  },
  {
    id: 'sl_2',
    name: 'DevOps Urgent',
    candidate_count: 2,
    created_at: '2026-05-18',
    updated_at: '2026-05-22',
    candidates: [
      MOCK_CANDIDATES[3],
      MOCK_CANDIDATES[1]
    ]
  },
  {
    id: 'sl_3',
    name: 'Backend Senior',
    candidate_count: 3,
    created_at: '2026-05-15',
    updated_at: '2026-05-21',
    candidates: [
      MOCK_CANDIDATES[2],
      MOCK_CANDIDATES[4],
      MOCK_CANDIDATES[6]
    ]
  }
];


/* ===========================================================
   MOCK DATA — Recent Searches
   =========================================================== */

const MOCK_RECENT_SEARCHES = [
  { id: 's_1', keywords: ['React', 'TypeScript', 'AWS'], date: '2026-05-23', results_count: 8 },
  { id: 's_2', keywords: ['Python', 'Django', 'PostgreSQL'], date: '2026-05-22', results_count: 5 },
  { id: 's_3', keywords: ['DevOps', 'Docker', 'Kubernetes'], date: '2026-05-21', results_count: 3 },
  { id: 's_4', keywords: ['Java', 'Spring Boot', 'Microservices'], date: '2026-05-20', results_count: 6 },
  { id: 's_5', keywords: ['Data Science', 'Python', 'ML'], date: '2026-05-19', results_count: 4 }
];


/* ===========================================================
   MOCK DATA — Dashboard Stats
   =========================================================== */

const MOCK_DASHBOARD_STATS = {
  total_candidates: 1247,
  active_searches: 5,
  shortlisted: 38,
  avg_match_score: 71,
  trend_candidates: [980, 1020, 1050, 1100, 1130, 1180, 1247],
  trend_searches: [12, 15, 18, 14, 22, 19, 25],
  trend_shortlisted: [28, 30, 29, 33, 35, 36, 38]
};


/* ===========================================================
   API CLIENT
   =========================================================== */

const API = {

  useMock: true,

  /* --- Backend health check --- */
  async checkBackend() {
    try {
      const res = await fetch(API_BASE.replace('/api/v1', '/health'), {
        signal: AbortSignal.timeout(2000)
      });
      if (res.ok) {
        this.useMock = false;
        return true;
      }
      return false;
    } catch {
      this.useMock = true;
      return false;
    }
  },

  /* --- Simulated network delay --- */
  _delay(ms) {
    if (typeof ms === 'undefined') ms = 600;
    return new Promise(function (resolve) { setTimeout(resolve, ms + Math.random() * 400); });
  },

  /* ===========================================================
     CANDIDATE ENDPOINTS
     =========================================================== */

  async uploadResume(formData) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/candidate/upload', { method: 'POST', body: formData });
      return res.json();
    }
    await this._delay(1500);
    return {
      job_id: 'job_mock_' + Date.now(),
      status: 'processing',
      message: 'Resume uploaded successfully. Analysis in progress.'
    };
  },

  async getStatus(jobId) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/candidate/status/' + jobId);
      return res.json();
    }
    await this._delay(800);
    return { job_id: jobId, status: 'complete', progress: 100 };
  },

  async getResult(jobId) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/candidate/result/' + jobId);
      return res.json();
    }
    await this._delay(500);
    /* Return the stored mock or default */
    var stored = sessionStorage.getItem('resume_analysis');
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { /* fall through */ }
    }
    return JSON.parse(JSON.stringify(MOCK_ANALYSIS));
  },

  async reupload(formData) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/candidate/reupload', { method: 'POST', body: formData });
      return res.json();
    }
    await this._delay(1500);
    return {
      job_id: 'job_mock_' + Date.now(),
      status: 'processing',
      message: 'Resume re-uploaded. Running new analysis.'
    };
  },

  async getHistory(email) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/candidate/history?email=' + encodeURIComponent(email));
      return res.json();
    }
    await this._delay(400);
    return {
      analyses: [
        { job_id: 'job_mock_001', date: '2026-05-23', score: 72, tier: 'orange' },
        { job_id: 'job_mock_002', date: '2026-05-20', score: 65, tier: 'orange' },
        { job_id: 'job_mock_003', date: '2026-05-15', score: 58, tier: 'red' }
      ]
    };
  },

  /* Helper — pick analysis variant for demo */
  getMockAnalysis(variant) {
    if (variant === 'high') return JSON.parse(JSON.stringify(MOCK_ANALYSIS_HIGH));
    if (variant === 'low') return JSON.parse(JSON.stringify(MOCK_ANALYSIS_LOW));
    return JSON.parse(JSON.stringify(MOCK_ANALYSIS));
  },

  /* ===========================================================
     RECRUITER ENDPOINTS
     =========================================================== */

  async recruiterLogin(email, password) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      });
      return res.json();
    }
    await this._delay(800);
    /* Accept any credentials for demo */
    return {
      token: 'mock_jwt_' + Date.now() + '_' + btoa(email),
      recruiter: {
        id: 'rec_001',
        name: 'Alex Morgan',
        email: email,
        company: 'TechHire Solutions',
        role: 'Senior Technical Recruiter'
      },
      message: 'Login successful'
    };
  },

  async recruiterSearch(filters) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token')
        },
        body: JSON.stringify(filters)
      });
      return res.json();
    }
    await this._delay(1200);
    var keywords = (filters && filters.keywords) || [];
    var filtered = MOCK_CANDIDATES;

    if (keywords.length > 0) {
      filtered = MOCK_CANDIDATES.filter(function (c) {
        return keywords.some(function (kw) {
          return c.skills.some(function (s) {
            return s.toLowerCase().indexOf(kw.toLowerCase()) !== -1;
          });
        });
      });
    }

    /* Sort by match percentage descending */
    filtered.sort(function (a, b) { return b.match_percentage - a.match_percentage; });

    return {
      search_id: 'search_' + Date.now(),
      status: 'complete',
      total_results: filtered.length,
      candidates: filtered
    };
  },

  async getSearchStatus(searchId) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/search/' + searchId + '/status', {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.json();
    }
    await this._delay(300);
    return { search_id: searchId, status: 'complete', progress: 100 };
  },

  async getSearchResults(searchId, page) {
    if (!this.useMock) {
      var pg = page || 1;
      const res = await fetch(API_BASE + '/recruiter/search/' + searchId + '/results?page=' + pg, {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.json();
    }
    await this._delay(400);
    var pg = page || 1;
    var perPage = 6;
    var start = (pg - 1) * perPage;
    var end = start + perPage;
    var slice = MOCK_CANDIDATES.slice(start, end);
    return {
      search_id: searchId,
      page: pg,
      per_page: perPage,
      total: MOCK_CANDIDATES.length,
      total_pages: Math.ceil(MOCK_CANDIDATES.length / perPage),
      candidates: slice
    };
  },

  async getCandidateProfile(candidateId) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/candidates/' + candidateId, {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.json();
    }
    await this._delay(400);
    var found = MOCK_CANDIDATES.find(function (c) { return c.id === candidateId; });
    return found || null;
  },

  async addToShortlist(candidateId, listId) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/shortlists/' + listId + '/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token')
        },
        body: JSON.stringify({ candidate_id: candidateId })
      });
      return res.json();
    }
    await this._delay(300);
    return { success: true, message: 'Candidate added to shortlist' };
  },

  async getShortlists() {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/shortlists', {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.json();
    }
    await this._delay(400);
    return {
      shortlists: MOCK_SHORTLISTS.map(function (sl) {
        return {
          id: sl.id,
          name: sl.name,
          candidate_count: sl.candidate_count,
          created_at: sl.created_at,
          updated_at: sl.updated_at
        };
      })
    };
  },

  async getShortlist(listId) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/shortlists/' + listId, {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.json();
    }
    await this._delay(400);
    var found = MOCK_SHORTLISTS.find(function (sl) { return sl.id === listId; });
    return found || null;
  },

  async exportShortlist(listId, format) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/shortlists/' + listId + '/export?format=' + (format || 'csv'), {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.blob();
    }
    await this._delay(500);
    /* Generate mock CSV */
    var sl = MOCK_SHORTLISTS.find(function (s) { return s.id === listId; });
    if (!sl) return null;
    var csv = 'Name,Role,Company,Match %,Location,Skills\n';
    sl.candidates.forEach(function (c) {
      csv += '"' + c.full_name + '","' + c.current_role + '","' + c.current_company + '",' +
             c.match_percentage + ',"' + c.location + '","' + c.skills.join('; ') + '"\n';
    });
    return new Blob([csv], { type: 'text/csv' });
  },

  async createShortlist(name) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/shortlists', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token')
        },
        body: JSON.stringify({ name: name })
      });
      return res.json();
    }
    await this._delay(300);
    var newList = {
      id: 'sl_' + Date.now(),
      name: name,
      candidate_count: 0,
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
      candidates: []
    };
    MOCK_SHORTLISTS.push(newList);
    return newList;
  },

  async removeFromShortlist(candidateId, listId) {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/shortlists/' + listId + '/remove', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token')
        },
        body: JSON.stringify({ candidate_id: candidateId })
      });
      return res.json();
    }
    await this._delay(300);
    return { success: true, message: 'Candidate removed from shortlist' };
  },

  async getDashboardStats() {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/dashboard', {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.json();
    }
    await this._delay(400);
    return JSON.parse(JSON.stringify(MOCK_DASHBOARD_STATS));
  },

  async getRecentSearches() {
    if (!this.useMock) {
      const res = await fetch(API_BASE + '/recruiter/searches/recent', {
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('recruiter_token') }
      });
      return res.json();
    }
    await this._delay(300);
    return { searches: JSON.parse(JSON.stringify(MOCK_RECENT_SEARCHES)) };
  },

  /* --- Recruiter logout helper --- */
  recruiterLogout() {
    localStorage.removeItem('recruiter_token');
    localStorage.removeItem('recruiter_info');
    sessionStorage.removeItem('search_results');
    window.location.hash = '#/recruiter/login';
  }
};

/* Attempt backend check on load (non-blocking) */
API.checkBackend();
