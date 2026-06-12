/* ============================================================
   candidate.js — Candidate Portal Rendering Logic for ResumeAI
   ============================================================
   Globals expected from api.js:
     MOCK_ANALYSIS, MOCK_ANALYSIS_GREEN, MOCK_ANALYSIS_RED, API
   Globals expected from charts.js:
     Charts.renderMarketSignals(containerId, data)
   Globals expected from router.js:
     Router.navigate(path)
   ============================================================ */

/* ---------- state ---------- */
let currentUploadStep = 1;
let candidateFormData = {
  file: null,
  fullName: '',
  email: '',
  targetRole: '',
  yearsExperience: 3,
  linkedinUrl: '',
  phone: '',
  gdprConsent: false,
  jobDescription: ''
};

let _flashcardInterval = null;
let _processingInterval = null;
let _processingTimeout = null;
let _counterAnimated = false;

/* ================================================================
   FUNCTION 1 — renderCandidateLanding()
   ================================================================ */
function renderCandidateLanding() {
  _clearIntervals();
  _counterAnimated = false;

  const app = document.getElementById('app');
  app.innerHTML = `
    <!-- ===== NAVIGATION ===== -->
    <nav class="candidate-nav">
      <div class="nav-container">
        <a href="#/" class="nav-logo">
          <span class="nav-logo-text">Resume<span class="nav-logo-accent">AI</span></span>
          <span class="nav-logo-badge">AI Powered</span>
        </a>
        <div class="nav-links" id="nav-links">
          <a href="#how-it-works" onclick="event.preventDefault(); scrollToSection('how-it-works-section')">How It Works</a>
          <a href="#features" onclick="event.preventDefault(); scrollToSection('features-section')">Features</a>
          <a href="#faq" onclick="event.preventDefault(); scrollToSection('faq-section')">FAQ</a>
          <a href="#/recruiter/login" class="nav-link-recruiter">Recruiter Portal</a>
        </div>
        <a href="#/candidate/upload" class="nav-cta">Upload Resume</a>
        <button class="nav-hamburger" onclick="toggleMobileMenu()" aria-label="Toggle navigation menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>

    <!-- ===== HERO SECTION ===== -->
    <section class="hero-section">
      <div class="hero-bg-effects">
        <div class="hero-blob hero-blob--1"></div>
        <div class="hero-blob hero-blob--2"></div>
        <div class="hero-blob hero-blob--3"></div>
      </div>
      <div class="hero-container">
        <h1 class="hero-headline">
          Get brutal honesty about your resume
          <span class="gradient-text">before the recruiter does</span>
        </h1>
        <p class="hero-subheadline">
          Upload your resume, paste a job description, and our AI will score your chances of being shortlisted — with specific, actionable feedback.
        </p>
        <div class="hero-actions">
          <a href="#/candidate/upload" class="btn btn-primary btn-lg hero-cta">Analyse My Resume →</a>
          <a href="#how-it-works" class="hero-secondary-link" onclick="event.preventDefault(); scrollToSection('how-it-works-section')">See how it works ↓</a>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <span class="hero-stat-number">12,400+</span>
            <span class="hero-stat-label">Resumes Analysed</span>
          </div>
          <div class="hero-stat-divider"></div>
          <div class="hero-stat">
            <span class="hero-stat-number">94%</span>
            <span class="hero-stat-label">Satisfaction Rate</span>
          </div>
          <div class="hero-stat-divider"></div>
          <div class="hero-stat">
            <span class="hero-stat-number">&lt;3 min</span>
            <span class="hero-stat-label">Analysis Time</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== HOW IT WORKS ===== -->
    <section class="section how-it-works-section" id="how-it-works-section">
      <div class="section-container">
        <h2 class="section-title">How It Works</h2>
        <p class="section-subtitle">Three simple steps to a smarter resume</p>
        <div class="steps-row">
          <div class="step-card">
            <span class="step-badge">01</span>
            <div class="step-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <h3 class="step-title">Upload Your Resume</h3>
            <p class="step-desc">Drag and drop your PDF or DOCX file. We accept resumes up to 10MB.</p>
          </div>
          <div class="step-connector"><span></span></div>
          <div class="step-card">
            <span class="step-badge">02</span>
            <div class="step-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a4 4 0 0 1 4 4c0 1.95-1.4 3.57-3.25 3.92"/>
                <path d="M8.56 9.92A4.002 4.002 0 0 1 12 2"/>
                <path d="M17.5 17.5c0-2.76-2.46-5-5.5-5s-5.5 2.24-5.5 5"/>
                <circle cx="12" cy="16" r="1"/>
                <path d="M12 17v2"/>
                <path d="M4.5 21h15"/>
                <path d="M20 8l1.5 1.5"/>
                <path d="M20 4l1.5-1.5"/>
                <path d="M22 8h-2"/>
              </svg>
            </div>
            <h3 class="step-title">AI Analyses</h3>
            <p class="step-desc">Our AI compares your resume against the job description, market trends, and current hiring patterns.</p>
          </div>
          <div class="step-connector"><span></span></div>
          <div class="step-card">
            <span class="step-badge">03</span>
            <div class="step-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <h3 class="step-title">Get Your Score</h3>
            <p class="step-desc">Receive a detailed score card with strengths, gaps, and actionable improvement suggestions.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== SAMPLE FLASHCARD PREVIEW ===== -->
    <section class="section flashcard-section" id="features-section">
      <div class="section-container">
        <h2 class="section-title">Your Score at a Glance</h2>
        <p class="section-subtitle">See exactly where you stand with one of three tiers</p>
        <div class="flashcard-stage" id="flashcard-stage">
          <!-- cards injected by JS -->
        </div>
        <div class="flashcard-dots" id="flashcard-dots"></div>
      </div>
    </section>

    <!-- ===== COUNTER SECTION ===== -->
    <section class="section counter-section" id="counter-section">
      <div class="section-container counter-container">
        <div class="counter-inner">
          <span class="counter-number" id="counter-number">0</span>
          <span class="counter-label">resumes analysed and counting</span>
        </div>
      </div>
    </section>

    <!-- ===== FAQ ===== -->
    <section class="section faq-section" id="faq-section">
      <div class="section-container">
        <h2 class="section-title">Frequently Asked Questions</h2>
        <p class="section-subtitle">Everything you need to know about ResumeAI</p>
        <div class="faq-list" id="faq-list">
          ${_buildFaqItems()}
        </div>
      </div>
    </section>

    <!-- ===== FOOTER ===== -->
    <footer class="candidate-footer">
      <div class="footer-container">
        <div class="footer-brand">
          <span class="nav-logo-text">Resume<span class="nav-logo-accent">AI</span></span>
          <p class="footer-tagline">AI-powered resume analysis for job seekers.</p>
        </div>
        <div class="footer-links">
          <a href="#/privacy">Privacy Policy</a>
          <a href="#/terms">Terms of Service</a>
          <a href="#/about">About</a>
        </div>
        <p class="footer-copy">&copy; ${new Date().getFullYear()} ResumeAI. All rights reserved.</p>
      </div>
    </footer>
  `;

  /* — kick off flashcard cycling — */
  _startFlashcardCycle();

  /* — set up counter IntersectionObserver — */
  _setupCounterObserver();
}

/* ================================================================
   FUNCTION 2 — renderCandidateUpload()
   ================================================================ */
function renderCandidateUpload() {
  _clearIntervals();
  currentUploadStep = 1;

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="upload-page">
      <!-- Top bar -->
      <div class="upload-topbar">
        <a href="#/" class="upload-back-link">← Back to Home</a>
        <span class="nav-logo-text">Resume<span class="nav-logo-accent">AI</span></span>
      </div>

      <!-- Step Indicator -->
      <div class="step-indicator">
        <div class="step-indicator-track">
          ${_buildStepIndicator()}
        </div>
      </div>

      <!-- Step Content Container -->
      <div class="upload-step-content" id="upload-step-content">
        ${_renderUploadStep1()}
      </div>
    </div>
  `;

  _attachDropZoneListeners();
}

/* ================================================================
   FUNCTION 3 — renderCandidateResults()
   ================================================================ */
function renderCandidateResults() {
  _clearIntervals();

  /* Pick mock data — default orange */
  const mocks = [MOCK_ANALYSIS, MOCK_ANALYSIS_GREEN, MOCK_ANALYSIS_RED];
  const data = window._selectedMock || MOCK_ANALYSIS;
  const score = data.score;
  const tier = _getTier(score);
  const tierClass = tier.cssClass;

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="results-page">
      <!-- Header -->
      <div class="results-header">
        <a href="#/candidate/upload" class="upload-back-link">← New Analysis</a>
        <h1 class="results-title">Your Resume Analysis</h1>
        <p class="results-timestamp">Generated on ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
      </div>

      <!-- Score Hero Card -->
      <div class="score-hero-card ${tierClass}">
        <div class="score-hero-inner">
          <span class="score-hero-number" id="score-hero-number">0%</span>
          <span class="score-hero-confidence">± ${data.confidence_band || 5}% confidence band</span>
          <span class="score-hero-tier">${tier.label}</span>
          <p class="score-hero-verdict">${data.verdict || tier.defaultVerdict}</p>
        </div>
      </div>

      <!-- Keyword Match Analysis -->
      <section class="results-section">
        <h2 class="results-section-title">Keyword Match Analysis</h2>
        <div class="keyword-columns">
          <div class="keyword-col keyword-col--found">
            <div class="keyword-col-header keyword-col-header--found">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              <span>Keywords Found (${data.keywords_matched ? data.keywords_matched.length : 0})</span>
            </div>
            <div class="keyword-chip-list">
              ${(data.keywords_matched || []).map(function(kw, i) {
                const label = typeof kw === 'string' ? kw : kw.keyword;
                const ctx = typeof kw === 'object' && kw.context ? kw.context : 'Skills';
                return '<div class="keyword-chip keyword-chip--found" style="animation-delay:' + (i * 80) + 'ms"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span class="keyword-chip-text">' + _esc(label) + '</span><span class="keyword-chip-badge keyword-chip-badge--found">' + _esc(ctx) + '</span></div>';
              }).join('')}
            </div>
          </div>
          <div class="keyword-col keyword-col--missing">
            <div class="keyword-col-header keyword-col-header--missing">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              <span>Keywords Missing (${data.keywords_missing ? data.keywords_missing.length : 0})</span>
            </div>
            <div class="keyword-chip-list">
              ${(data.keywords_missing || []).map(function(kw, i) {
                const label = typeof kw === 'string' ? kw : kw.keyword;
                const imp = typeof kw === 'object' && kw.importance ? kw.importance : 'Medium';
                return '<div class="keyword-chip keyword-chip--missing" style="animation-delay:' + (i * 80) + 'ms"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span class="keyword-chip-text">' + _esc(label) + '</span><span class="keyword-chip-badge keyword-chip-badge--missing">' + _esc(imp) + '</span></div>';
              }).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Strengths -->
      <section class="results-section">
        <div class="results-panel results-panel--strengths">
          <div class="results-panel-header results-panel-header--strengths">
            <span class="results-panel-icon">✓</span>
            <h3>Strengths <span class="results-panel-count">(${(data.strengths || []).length})</span></h3>
          </div>
          <ul class="results-panel-list">
            ${(data.strengths || []).map(function(s, i) {
              return '<li class="results-panel-item results-panel-item--strength" style="animation-delay:' + (i * 120) + 'ms"><span class="results-bullet results-bullet--green"></span><p>' + _esc(s) + '</p></li>';
            }).join('')}
          </ul>
        </div>
      </section>

      <!-- Weaknesses -->
      <section class="results-section">
        <div class="results-panel results-panel--weaknesses">
          <div class="results-panel-header results-panel-header--weaknesses">
            <span class="results-panel-icon">✗</span>
            <h3>Areas for Improvement <span class="results-panel-count">(${(data.weaknesses || []).length})</span></h3>
          </div>
          <ul class="results-panel-list">
            ${(data.weaknesses || []).map(function(w, i) {
              return '<li class="results-panel-item results-panel-item--weakness" style="animation-delay:' + (i * 120) + 'ms"><span class="results-bullet results-bullet--red"></span><p>' + _esc(w) + '</p></li>';
            }).join('')}
          </ul>
        </div>
      </section>

      <!-- Market Signals Chart -->
      <section class="results-section">
        <h2 class="results-section-title">Market Demand Signals</h2>
        <p class="results-section-subtitle">How these skills appear in similar job descriptions this month</p>
        <div class="market-signals-chart" id="market-signals-chart"></div>
      </section>

      <!-- Improvement Suggestions -->
      <section class="results-section">
        <h2 class="results-section-title">Top ${Math.min((data.suggestions || data.improvements || []).length, 5)} Actions to Improve Your Score</h2>
        <ol class="suggestion-list">
          ${(data.suggestions || data.improvements || []).slice(0, 5).map(function(s, i) {
            const text = typeof s === 'string' ? s : s.text;
            const impact = typeof s === 'object' && s.impact ? s.impact : '+' + (5 - i) + '%';
            return '<li class="suggestion-card" style="animation-delay:' + (i * 120) + 'ms"><span class="suggestion-rank">' + (i + 1) + '</span><p class="suggestion-text">' + _esc(text) + '</p><span class="suggestion-impact">' + _esc(String(impact).startsWith('+') ? impact : '+' + impact) + '</span></li>';
          }).join('')}
        </ol>
      </section>

      <!-- Action Buttons -->
      <div class="results-actions">
        <button class="btn btn-primary" onclick="alert('PDF generation coming soon!')">Download Report as PDF</button>
        <button class="btn btn-secondary" onclick="_shareScore()">Share Score</button>
        <a href="#/candidate/upload" class="btn btn-outline">Upload Improved Resume</a>
      </div>
    </div>
  `;

  /* Animate score */
  var scoreEl = document.getElementById('score-hero-number');
  if (scoreEl) {
    animateScore(scoreEl, score, 1500);
  }

  /* Render market signals chart */
  if (typeof Charts !== 'undefined' && typeof Charts.renderMarketSignals === 'function' && data.market_signals) {
    setTimeout(function() {
      Charts.renderMarketSignals('market-signals-chart', data.market_signals);
    }, 500);
  }
}

/* ================================================================
   HELPER — Tier logic
   ================================================================ */
function _getTier(score) {
  if (score >= 75) {
    return {
      label: 'HIGH SHORTLIST PROBABILITY',
      cssClass: 'score-tier--green',
      defaultVerdict: 'Your resume is a strong match. A few tweaks and you\'re golden.'
    };
  }
  if (score >= 50) {
    return {
      label: 'MODERATE SHORTLIST PROBABILITY',
      cssClass: 'score-tier--orange',
      defaultVerdict: 'Decent baseline — address the gaps below to move into the green zone.'
    };
  }
  return {
    label: 'LOW SHORTLIST PROBABILITY',
    cssClass: 'score-tier--red',
    defaultVerdict: 'Significant gaps detected. Follow the suggestions below to boost your score.'
  };
}

/* ================================================================
   HELPER — animateScore
   ================================================================ */
function animateScore(element, target, duration) {
  duration = duration || 1500;
  var start = null;
  function step(timestamp) {
    if (!start) start = timestamp;
    var progress = Math.min((timestamp - start) / duration, 1);
    var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    element.textContent = Math.round(eased * target) + '%';
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ================================================================
   HELPER — Share score
   ================================================================ */
function _shareScore() {
  var mockUrl = 'https://resumeai.app/score/demo-' + Date.now().toString(36);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(mockUrl).then(function() {
      showToast('Score link copied to clipboard!', 'success');
    }).catch(function() {
      showToast('Could not copy link.', 'error');
    });
  } else {
    showToast('Score link: ' + mockUrl, 'info');
  }
}

/* ================================================================
   HELPER — Toast Notification System
   ================================================================ */
function showToast(message, type) {
  type = type || 'info';
  var existing = document.getElementById('toast-container');
  if (!existing) {
    existing = document.createElement('div');
    existing.id = 'toast-container';
    existing.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:8px;pointer-events:none;';
    document.body.appendChild(existing);
  }

  var toast = document.createElement('div');
  toast.className = 'toast toast--' + type;
  toast.style.cssText = 'pointer-events:auto;padding:14px 24px;border-radius:12px;color:#fff;font-size:0.95rem;font-weight:500;box-shadow:0 8px 32px rgba(0,0,0,0.18);transform:translateY(20px);opacity:0;transition:transform 0.35s cubic-bezier(.21,1.02,.73,1),opacity 0.35s ease;max-width:380px;';

  var bgMap = { success: 'linear-gradient(135deg,#22c55e,#16a34a)', error: 'linear-gradient(135deg,#ef4444,#dc2626)', info: 'linear-gradient(135deg,#6366f1,#4f46e5)', warning: 'linear-gradient(135deg,#f59e0b,#d97706)' };
  toast.style.background = bgMap[type] || bgMap.info;
  toast.textContent = message;
  existing.appendChild(toast);

  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });
  });

  setTimeout(function() {
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = '0';
    setTimeout(function() {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 400);
  }, 3000);
}

/* ================================================================
   HELPER — Scroll to section
   ================================================================ */
function scrollToSection(id) {
  var el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ================================================================
   HELPER — Toggle mobile menu
   ================================================================ */
function toggleMobileMenu() {
  var links = document.getElementById('nav-links');
  if (links) {
    links.classList.toggle('nav-links--open');
  }
  var hamburger = document.querySelector('.nav-hamburger');
  if (hamburger) {
    hamburger.classList.toggle('nav-hamburger--active');
  }
}

/* ================================================================
   HELPER — FAQ accordion
   ================================================================ */
function toggleFaq(index) {
  var item = document.getElementById('faq-item-' + index);
  if (!item) return;
  var isOpen = item.classList.contains('faq-item--open');

  // Close all
  var allItems = document.querySelectorAll('.faq-item');
  allItems.forEach(function(el) {
    el.classList.remove('faq-item--open');
  });

  // Toggle target
  if (!isOpen) {
    item.classList.add('faq-item--open');
  }
}

/* ================================================================
   FAQ DATA & BUILDER
   ================================================================ */
function _buildFaqItems() {
  var faqs = [
    {
      q: 'What file formats do you accept?',
      a: 'We accept PDF and DOCX files up to 10MB. These are the most common resume formats and preserve your formatting accurately for our AI analysis.'
    },
    {
      q: 'How is my resume score calculated?',
      a: 'Our AI agent compares your resume against the job description using keyword matching, semantic similarity, experience-level alignment, and market demand signals. The score reflects how likely a recruiter is to shortlist your application.'
    },
    {
      q: 'Is my resume data secure?',
      a: 'Absolutely. Your resume is stored in Google Drive with encryption at rest and in transit. We never share your data with third parties, and you can request deletion at any time via your dashboard.'
    },
    {
      q: 'Can I re-upload an improved version?',
      a: 'Yes! You can submit a new version of your resume at any time. Each analysis is independent, so you can iterate and track your improvement across multiple uploads.'
    },
    {
      q: 'How does the market signal analysis work?',
      a: 'We analyse thousands of similar job descriptions posted in the last 90 days to identify trending skills and requirements. This data helps us assess how in-demand your skill set is in the current job market.'
    },
    {
      q: 'Is this service free?',
      a: 'The basic analysis is completely free — you get your overall score, keyword matches, strengths, and key improvement suggestions. A premium tier with deeper insights and unlimited re-analyses is coming soon.'
    }
  ];

  return faqs.map(function(faq, i) {
    return '<div class="faq-item" id="faq-item-' + i + '" onclick="toggleFaq(' + i + ')">' +
      '<div class="faq-question">' +
        '<span>' + _esc(faq.q) + '</span>' +
        '<svg class="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
      '</div>' +
      '<div class="faq-answer"><p>' + _esc(faq.a) + '</p></div>' +
    '</div>';
  }).join('');
}

/* ================================================================
   FLASHCARD CYCLE
   ================================================================ */
function _startFlashcardCycle() {
  var cards = [
    { score: 87, tier: 'HIGH SHORTLIST PROBABILITY', verdict: 'Strong match — minor refinements suggested.', cssClass: 'flashcard--green' },
    { score: 72, tier: 'MODERATE SHORTLIST PROBABILITY', verdict: 'Decent baseline — address the gaps to move up.', cssClass: 'flashcard--orange' },
    { score: 38, tier: 'LOW SHORTLIST PROBABILITY', verdict: 'Significant gaps — follow our action plan below.', cssClass: 'flashcard--red' }
  ];
  var idx = 0;
  var stage = document.getElementById('flashcard-stage');
  var dotsContainer = document.getElementById('flashcard-dots');
  if (!stage || !dotsContainer) return;

  // Build dots
  dotsContainer.innerHTML = cards.map(function(_, i) {
    return '<button class="flashcard-dot' + (i === 0 ? ' flashcard-dot--active' : '') + '" onclick="_jumpFlashcard(' + i + ')" aria-label="View card ' + (i + 1) + '"></button>';
  }).join('');

  function renderCard(index) {
    var c = cards[index];
    stage.innerHTML = '<div class="flashcard ' + c.cssClass + ' flashcard--enter">' +
      '<div class="flashcard-score">' + c.score + '%</div>' +
      '<div class="flashcard-tier">' + c.tier + '</div>' +
      '<div class="flashcard-verdict">' + c.verdict + '</div>' +
    '</div>';

    // Update dots
    var dots = dotsContainer.querySelectorAll('.flashcard-dot');
    dots.forEach(function(d, i) {
      d.classList.toggle('flashcard-dot--active', i === index);
    });
  }

  renderCard(0);

  _flashcardInterval = setInterval(function() {
    idx = (idx + 1) % cards.length;
    renderCard(idx);
  }, 3000);

  // Expose jump for dot clicks
  window._jumpFlashcard = function(i) {
    idx = i;
    renderCard(idx);
    clearInterval(_flashcardInterval);
    _flashcardInterval = setInterval(function() {
      idx = (idx + 1) % cards.length;
      renderCard(idx);
    }, 3000);
  };
}

/* ================================================================
   COUNTER OBSERVER
   ================================================================ */
function _setupCounterObserver() {
  var counterEl = document.getElementById('counter-number');
  if (!counterEl) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !_counterAnimated) {
        _counterAnimated = true;
        _animateCounter(counterEl, 12847, 2000);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  observer.observe(counterEl);
}

function _animateCounter(el, target, duration) {
  var start = null;
  function step(ts) {
    if (!start) start = ts;
    var progress = Math.min((ts - start) / duration, 1);
    var eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ================================================================
   STEP INDICATOR BUILDER
   ================================================================ */
function _buildStepIndicator() {
  var steps = ['Upload File', 'Your Details', 'Job Description', 'Processing'];
  return steps.map(function(label, i) {
    var num = i + 1;
    var state = '';
    if (num < currentUploadStep) state = 'step-item--completed';
    else if (num === currentUploadStep) state = 'step-item--active';
    return '<div class="step-item ' + state + '" id="step-item-' + num + '">' +
      '<div class="step-item-circle">' + (num < currentUploadStep ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : num) + '</div>' +
      '<span class="step-item-label">' + label + '</span>' +
      (num < steps.length ? '<div class="step-item-line"></div>' : '') +
    '</div>';
  }).join('');
}

function _updateStepIndicator() {
  var track = document.querySelector('.step-indicator-track');
  if (track) track.innerHTML = _buildStepIndicator();
}

/* ================================================================
   UPLOAD STEP RENDERERS
   ================================================================ */
function _renderUploadStep1() {
  var fileInfo = '';
  if (candidateFormData.file) {
    var f = candidateFormData.file;
    var size = f.size < 1024 * 1024 ? (f.size / 1024).toFixed(1) + ' KB' : (f.size / (1024 * 1024)).toFixed(2) + ' MB';
    fileInfo = '<div class="file-card">' +
      '<div class="file-card-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>' +
      '<div class="file-card-info"><span class="file-card-name">' + _esc(f.name) + '</span><span class="file-card-size">' + size + '</span></div>' +
      '<button class="file-card-remove" onclick="_removeFile()" aria-label="Remove file">✕</button>' +
    '</div>';
  }

  return '<div class="upload-step upload-step--file">' +
    '<h2 class="upload-step-title">Upload Your Resume</h2>' +
    '<p class="upload-step-desc">We\'ll extract the content and compare it with your target job.</p>' +
    '<div class="dropzone" id="dropzone" onclick="_triggerFileInput()">' +
      '<div class="dropzone-icon">' +
        '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>' +
      '</div>' +
      '<p class="dropzone-text">Drag and drop your resume here</p>' +
      '<p class="dropzone-or">or</p>' +
      '<button type="button" class="btn btn-secondary dropzone-browse" onclick="event.stopPropagation(); _triggerFileInput()">Browse Files</button>' +
      '<p class="dropzone-hint">Accepted: PDF, DOCX &bull; Max 10MB</p>' +
    '</div>' +
    '<input type="file" id="file-input" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" style="display:none" onchange="_handleFileSelect(event)">' +
    '<div id="file-error" class="upload-error"></div>' +
    fileInfo +
    '<div class="upload-nav-buttons">' +
      '<span></span>' +
      '<button class="btn btn-primary" onclick="nextStep()" ' + (candidateFormData.file ? '' : 'disabled') + '>Continue →</button>' +
    '</div>' +
  '</div>';
}

function _renderUploadStep2() {
  var roles = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer', 'Data Scientist', 'Data Engineer', 'ML Engineer', 'Product Manager', 'UX Designer', 'QA Engineer', 'Other'];

  return '<div class="upload-step upload-step--details">' +
    '<h2 class="upload-step-title">Your Details</h2>' +
    '<p class="upload-step-desc">Help us personalise your analysis.</p>' +
    '<form class="upload-form" id="upload-form" onsubmit="return false;">' +
      '<div class="form-group">' +
        '<label class="form-label" for="field-name">Full Name <span class="form-required">*</span></label>' +
        '<input class="form-input" type="text" id="field-name" placeholder="Jane Doe" value="' + _esc(candidateFormData.fullName) + '" required>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="field-email">Email Address <span class="form-required">*</span></label>' +
        '<input class="form-input" type="email" id="field-email" placeholder="jane@example.com" value="' + _esc(candidateFormData.email) + '" required>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="field-role">Target Job Role <span class="form-required">*</span></label>' +
        '<select class="form-input form-select" id="field-role">' +
          '<option value="">Select a role…</option>' +
          roles.map(function(r) {
            return '<option value="' + _esc(r) + '"' + (candidateFormData.targetRole === r ? ' selected' : '') + '>' + _esc(r) + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +
      '<div class="form-group" id="field-role-other-group" style="display:' + (candidateFormData.targetRole === 'Other' ? 'block' : 'none') + '">' +
        '<label class="form-label" for="field-role-other">Specify Role</label>' +
        '<input class="form-input" type="text" id="field-role-other" placeholder="e.g. Cloud Architect" value="' + _esc(candidateFormData.targetRoleOther || '') + '">' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="field-experience">Years of Experience: <strong id="experience-value">' + candidateFormData.yearsExperience + '</strong></label>' +
        '<input class="form-range" type="range" id="field-experience" min="0" max="20" value="' + candidateFormData.yearsExperience + '" oninput="document.getElementById(\'experience-value\').textContent = this.value">' +
        '<div class="form-range-labels"><span>0</span><span>5</span><span>10</span><span>15</span><span>20</span></div>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="field-linkedin">LinkedIn URL <span class="form-optional">(optional)</span></label>' +
        '<input class="form-input" type="url" id="field-linkedin" placeholder="https://linkedin.com/in/janedoe" value="' + _esc(candidateFormData.linkedinUrl) + '">' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="field-phone">Phone Number <span class="form-optional">(optional)</span></label>' +
        '<input class="form-input" type="tel" id="field-phone" placeholder="+44 7700 900000" value="' + _esc(candidateFormData.phone) + '">' +
      '</div>' +
      '<div class="form-group form-group--checkbox">' +
        '<label class="form-checkbox-label">' +
          '<input type="checkbox" id="field-gdpr" ' + (candidateFormData.gdprConsent ? 'checked' : '') + '>' +
          '<span class="form-checkbox-custom"></span>' +
          '<span>I consent to my data being processed in accordance with the <a href="#/privacy" target="_blank">Privacy Policy</a>. My resume will be securely stored and used solely for analysis purposes. <span class="form-required">*</span></span>' +
        '</label>' +
      '</div>' +
    '</form>' +
    '<div id="step2-error" class="upload-error"></div>' +
    '<div class="upload-nav-buttons">' +
      '<button class="btn btn-outline" onclick="prevStep()">← Back</button>' +
      '<button class="btn btn-primary" onclick="nextStep()">Continue →</button>' +
    '</div>' +
  '</div>';
}

function _renderUploadStep3() {
  var sampleJDs = _getSampleJDs();
  var charCount = (candidateFormData.jobDescription || '').length;

  return '<div class="upload-step upload-step--jd">' +
    '<h2 class="upload-step-title">Job Description</h2>' +
    '<p class="upload-step-desc">Paste the job description you\'re applying to, or pick a sample.</p>' +
    '<div class="form-group">' +
      '<label class="form-label" for="field-jd">Paste Job Description <span class="form-required">*</span></label>' +
      '<textarea class="form-input form-textarea" id="field-jd" rows="8" placeholder="Paste the full job description here — include responsibilities, requirements, and nice-to-haves for the best analysis…" oninput="_updateCharCount()">' + _esc(candidateFormData.jobDescription) + '</textarea>' +
      '<div class="form-char-counter"><span id="jd-char-count">' + charCount + '</span> / 100 minimum characters</div>' +
    '</div>' +
    '<div class="form-group">' +
      '<label class="form-label">Or choose a sample JD</label>' +
      '<select class="form-input form-select" id="sample-jd-select" onchange="_loadSampleJD()">' +
        '<option value="">Select a sample…</option>' +
        sampleJDs.map(function(jd, i) {
          return '<option value="' + i + '">' + _esc(jd.title) + '</option>';
        }).join('') +
      '</select>' +
    '</div>' +
    '<div id="step3-error" class="upload-error"></div>' +
    '<div class="upload-nav-buttons">' +
      '<button class="btn btn-outline" onclick="prevStep()">← Back</button>' +
      '<button class="btn btn-primary btn-gradient" onclick="nextStep()">Analyse My Resume →</button>' +
    '</div>' +
  '</div>';
}

function _renderUploadStep4() {
  var messages = [
    'Uploading resume to secure storage…',
    'Extracting keywords from job description…',
    'Running AI analysis against market data…',
    'Comparing with 12,000+ similar resumes…',
    'Generating your personalised report…'
  ];

  setTimeout(function() {
    var msgIdx = 0;
    var msgEl = document.getElementById('processing-status');
    var barEl = document.getElementById('processing-bar-fill');
    if (!msgEl || !barEl) return;

    _processingInterval = setInterval(function() {
      msgIdx++;
      if (msgIdx < messages.length && msgEl) {
        msgEl.textContent = messages[msgIdx];
        barEl.style.width = ((msgIdx + 1) / messages.length * 100) + '%';
      }
    }, 2000);

    // Auto-redirect after ~8 seconds
    _processingTimeout = setTimeout(function() {
      clearInterval(_processingInterval);
      _processingInterval = null;
      if (typeof Router !== 'undefined' && Router.navigate) {
        Router.navigate('/candidate/results');
      } else {
        window.location.hash = '#/candidate/results';
      }
    }, 8000);
  }, 100);

  return '<div class="upload-step upload-step--processing">' +
    '<div class="processing-container">' +
      '<div class="processing-icon">' +
        '<svg class="processing-sparkle" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>' +
        '</svg>' +
      '</div>' +
      '<p class="processing-status" id="processing-status">' + messages[0] + '</p>' +
      '<div class="processing-bar"><div class="processing-bar-fill" id="processing-bar-fill" style="width:20%"></div></div>' +
      '<p class="processing-estimate">Estimated time: 15–45 seconds</p>' +
    '</div>' +
  '</div>';
}

/* ================================================================
   STEP NAVIGATION
   ================================================================ */
function nextStep() {
  if (!validateStep(currentUploadStep)) return;
  _saveStepData(currentUploadStep);

  if (currentUploadStep >= 4) return;
  currentUploadStep++;
  _updateStepIndicator();

  var container = document.getElementById('upload-step-content');
  if (!container) return;

  switch (currentUploadStep) {
    case 2:
      container.innerHTML = _renderUploadStep2();
      _attachRoleToggle();
      break;
    case 3:
      container.innerHTML = _renderUploadStep3();
      break;
    case 4:
      container.innerHTML = _renderUploadStep4();
      break;
  }
}

function prevStep() {
  _saveStepData(currentUploadStep);
  if (currentUploadStep <= 1) return;
  currentUploadStep--;
  _updateStepIndicator();

  var container = document.getElementById('upload-step-content');
  if (!container) return;

  switch (currentUploadStep) {
    case 1:
      container.innerHTML = _renderUploadStep1();
      _attachDropZoneListeners();
      break;
    case 2:
      container.innerHTML = _renderUploadStep2();
      _attachRoleToggle();
      break;
    case 3:
      container.innerHTML = _renderUploadStep3();
      break;
  }
}

/* ================================================================
   STEP VALIDATION
   ================================================================ */
function validateStep(step) {
  switch (step) {
    case 1:
      if (!candidateFormData.file) {
        _showStepError('file-error', 'Please select a resume file to continue.');
        return false;
      }
      return true;

    case 2: {
      var name = (document.getElementById('field-name') || {}).value || '';
      var email = (document.getElementById('field-email') || {}).value || '';
      var role = (document.getElementById('field-role') || {}).value || '';
      var gdpr = (document.getElementById('field-gdpr') || {}).checked || false;

      if (!name.trim()) { _showStepError('step2-error', 'Full name is required.'); return false; }
      if (!email.trim() || !_isValidEmail(email)) { _showStepError('step2-error', 'Please enter a valid email address.'); return false; }
      if (!role) { _showStepError('step2-error', 'Please select a target job role.'); return false; }
      if (!gdpr) { _showStepError('step2-error', 'You must consent to data processing to continue.'); return false; }
      return true;
    }

    case 3: {
      var jd = (document.getElementById('field-jd') || {}).value || '';
      if (jd.length < 100) {
        _showStepError('step3-error', 'Please enter at least 100 characters of job description (' + jd.length + ' / 100).');
        return false;
      }
      return true;
    }

    default:
      return true;
  }
}

function _saveStepData(step) {
  switch (step) {
    case 2: {
      var nameEl = document.getElementById('field-name');
      var emailEl = document.getElementById('field-email');
      var roleEl = document.getElementById('field-role');
      var roleOtherEl = document.getElementById('field-role-other');
      var expEl = document.getElementById('field-experience');
      var linkedinEl = document.getElementById('field-linkedin');
      var phoneEl = document.getElementById('field-phone');
      var gdprEl = document.getElementById('field-gdpr');

      if (nameEl) candidateFormData.fullName = nameEl.value;
      if (emailEl) candidateFormData.email = emailEl.value;
      if (roleEl) candidateFormData.targetRole = roleEl.value;
      if (roleOtherEl) candidateFormData.targetRoleOther = roleOtherEl.value;
      if (expEl) candidateFormData.yearsExperience = parseInt(expEl.value, 10);
      if (linkedinEl) candidateFormData.linkedinUrl = linkedinEl.value;
      if (phoneEl) candidateFormData.phone = phoneEl.value;
      if (gdprEl) candidateFormData.gdprConsent = gdprEl.checked;
      break;
    }
    case 3: {
      var jdEl = document.getElementById('field-jd');
      if (jdEl) candidateFormData.jobDescription = jdEl.value;
      break;
    }
  }
}

function _showStepError(id, msg) {
  var el = document.getElementById(id);
  if (el) {
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(function() { el.style.display = 'none'; }, 4000);
  }
}

function _isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ================================================================
   FILE HANDLING
   ================================================================ */
function _triggerFileInput() {
  var input = document.getElementById('file-input');
  if (input) input.click();
}

function _handleFileSelect(event) {
  var files = event.target.files || (event.dataTransfer && event.dataTransfer.files);
  if (!files || files.length === 0) return;

  var file = files[0];
  var validTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  var validExtensions = ['.pdf', '.docx'];
  var ext = '.' + file.name.split('.').pop().toLowerCase();

  if (validTypes.indexOf(file.type) === -1 && validExtensions.indexOf(ext) === -1) {
    _showStepError('file-error', 'Invalid file type. Please upload a PDF or DOCX file.');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    _showStepError('file-error', 'File is too large. Maximum size is 10MB.');
    return;
  }

  candidateFormData.file = file;
  _refreshStep1FileCard();
}

function _removeFile() {
  candidateFormData.file = null;
  var input = document.getElementById('file-input');
  if (input) input.value = '';
  _refreshStep1FileCard();
}

function _refreshStep1FileCard() {
  var container = document.getElementById('upload-step-content');
  if (container && currentUploadStep === 1) {
    container.innerHTML = _renderUploadStep1();
    _attachDropZoneListeners();
  }
}

function _attachDropZoneListeners() {
  var dz = document.getElementById('dropzone');
  if (!dz) return;

  dz.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.stopPropagation();
    dz.classList.add('dropzone--active');
  });
  dz.addEventListener('dragenter', function(e) {
    e.preventDefault();
    e.stopPropagation();
    dz.classList.add('dropzone--active');
  });
  dz.addEventListener('dragleave', function(e) {
    e.preventDefault();
    e.stopPropagation();
    dz.classList.remove('dropzone--active');
  });
  dz.addEventListener('drop', function(e) {
    e.preventDefault();
    e.stopPropagation();
    dz.classList.remove('dropzone--active');
    _handleFileSelect(e);
  });
}

/* ================================================================
   ROLE TOGGLE (step 2 — show "Other" input)
   ================================================================ */
function _attachRoleToggle() {
  var roleSelect = document.getElementById('field-role');
  if (!roleSelect) return;
  roleSelect.addEventListener('change', function() {
    var otherGroup = document.getElementById('field-role-other-group');
    if (otherGroup) {
      otherGroup.style.display = roleSelect.value === 'Other' ? 'block' : 'none';
    }
  });
}

/* ================================================================
   JD HELPERS (step 3)
   ================================================================ */
function _updateCharCount() {
  var jdEl = document.getElementById('field-jd');
  var countEl = document.getElementById('jd-char-count');
  if (jdEl && countEl) {
    countEl.textContent = jdEl.value.length;
  }
}

function _loadSampleJD() {
  var selectEl = document.getElementById('sample-jd-select');
  var jdEl = document.getElementById('field-jd');
  if (!selectEl || !jdEl) return;

  var idx = selectEl.value;
  if (idx === '') return;

  var samples = _getSampleJDs();
  jdEl.value = samples[parseInt(idx, 10)].text;
  _updateCharCount();
}

function _getSampleJDs() {
  return [
    {
      title: 'Senior Frontend Developer — Fintech Startup',
      text: 'We are looking for a Senior Frontend Developer to join our fast-growing fintech startup. You will be responsible for building and maintaining our customer-facing web application using React, TypeScript, and Next.js.\n\nResponsibilities:\n- Architect and implement complex UI features with React and TypeScript\n- Collaborate with designers to translate Figma mockups into pixel-perfect interfaces\n- Optimise performance and ensure cross-browser compatibility\n- Write comprehensive unit and integration tests with Jest and Cypress\n- Mentor junior developers through code reviews and pair programming\n\nRequirements:\n- 5+ years of professional frontend development experience\n- Expert-level React, TypeScript, HTML5, CSS3\n- Experience with state management (Redux, Zustand, or similar)\n- Strong understanding of REST APIs and GraphQL\n- Familiarity with CI/CD pipelines and Git workflows\n- Excellent communication and collaboration skills\n\nNice-to-have:\n- Experience with micro-frontends or module federation\n- Knowledge of financial regulations (PCI-DSS, SOC2)\n- Contributions to open-source projects'
    },
    {
      title: 'Data Scientist — Healthcare AI',
      text: 'Join our Healthcare AI team as a Data Scientist, where you will develop machine learning models that improve patient outcomes and streamline clinical workflows.\n\nResponsibilities:\n- Design and implement ML models for patient risk prediction and clinical NLP\n- Work with large-scale electronic health record (EHR) datasets\n- Build data pipelines for model training and inference using Python and Spark\n- Present findings to clinical stakeholders and translate insights into action\n- Ensure compliance with HIPAA and data governance policies\n\nRequirements:\n- MSc or PhD in Computer Science, Statistics, or related quantitative field\n- 3+ years of industry experience in data science or machine learning\n- Strong Python skills (pandas, scikit-learn, PyTorch or TensorFlow)\n- Experience with NLP techniques (transformers, named entity recognition)\n- Proficiency with SQL and cloud platforms (AWS, GCP, or Azure)\n- Knowledge of experiment tracking (MLflow, Weights & Biases)\n\nNice-to-have:\n- Experience with healthcare data standards (HL7, FHIR)\n- Published research in ML or healthcare informatics\n- Familiarity with federated learning or differential privacy'
    },
    {
      title: 'DevOps Engineer — E-Commerce Platform',
      text: 'We are seeking an experienced DevOps Engineer to manage and scale our cloud infrastructure for a high-traffic e-commerce platform serving millions of users worldwide.\n\nResponsibilities:\n- Design, build, and maintain CI/CD pipelines using GitHub Actions and ArgoCD\n- Manage Kubernetes clusters on AWS EKS with Terraform and Helm\n- Implement infrastructure-as-code practices across all environments\n- Monitor system health with Prometheus, Grafana, and PagerDuty\n- Improve deployment frequency and reduce mean time to recovery (MTTR)\n- Collaborate with development teams to define SLOs and error budgets\n\nRequirements:\n- 4+ years of DevOps or SRE experience in a production environment\n- Expert knowledge of AWS services (EKS, RDS, S3, CloudFront, Lambda)\n- Strong experience with Docker, Kubernetes, and container orchestration\n- Proficiency in Terraform, Ansible, or Pulumi\n- Scripting skills in Bash, Python, or Go\n- Understanding of networking, DNS, load balancing, and TLS\n\nNice-to-have:\n- AWS Solutions Architect or DevOps Professional certification\n- Experience with service mesh (Istio, Linkerd)\n- Knowledge of cost optimisation strategies for cloud infrastructure'
    }
  ];
}

/* ================================================================
   UTILITIES
   ================================================================ */
function _esc(str) {
  if (str === null || str === undefined) return '';
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(String(str)));
  return div.innerHTML;
}

function _clearIntervals() {
  if (_flashcardInterval) { clearInterval(_flashcardInterval); _flashcardInterval = null; }
  if (_processingInterval) { clearInterval(_processingInterval); _processingInterval = null; }
  if (_processingTimeout) { clearTimeout(_processingTimeout); _processingTimeout = null; }
}
