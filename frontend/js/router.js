/* ============================================================
   router.js — Hash-based SPA router for ResumeAI
   Must be loaded LAST — depends on candidate.js & recruiter.js
   ============================================================ */

const Router = {
  currentRoute: null,

  /* --- Title map --- */
  titles: {
    '/':                   'ResumeAI — AI-Powered Resume Intelligence',
    '/candidate':          'ResumeAI — Candidate Portal',
    '/candidate/upload':   'ResumeAI — Upload Your Resume',
    '/candidate/results':  'ResumeAI — Your Analysis Results',
    '/recruiter/login':    'ResumeAI — Recruiter Login',
    '/recruiter':          'ResumeAI — Recruiter Dashboard',
    '/recruiter/search':   'ResumeAI — Candidate Search',
    '/recruiter/shortlists': 'ResumeAI — Shortlists'
  },

  /* --- Initialize --- */
  init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    /* Fire on first load — covers both DOMContentLoaded and script-at-bottom scenarios */
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.handleRoute());
    } else {
      this.handleRoute();
    }
  },

  /* --- Core routing logic --- */
  handleRoute() {
    const hash = window.location.hash || '#/';
    const path = hash.replace('#', '') || '/';

    /* Determine theme */
    const isRecruiter = path.startsWith('/recruiter');
    if (isRecruiter) {
      document.documentElement.setAttribute('data-theme', 'recruiter');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    /* Initialize particles with correct palette */
    if (typeof initParticles === 'function') {
      initParticles(isRecruiter ? 'recruiter' : 'candidate');
    }

    /* Auth guard — recruiter routes (except login) require token */
    if (isRecruiter && path !== '/recruiter/login') {
      if (!localStorage.getItem('recruiter_token')) {
        window.location.hash = '#/recruiter/login';
        return;
      }
    }

    /* Update document title */
    document.title = this.titles[path] || 'ResumeAI';

    /* Remember current route */
    this.currentRoute = path;

    /* Route → render function dispatch */
    switch (path) {
      case '/':
      case '/candidate':
        if (typeof renderCandidateLanding === 'function') renderCandidateLanding();
        break;

      case '/candidate/upload':
        if (typeof renderCandidateUpload === 'function') renderCandidateUpload();
        break;

      case '/candidate/results':
        if (typeof renderCandidateResults === 'function') renderCandidateResults();
        break;

      case '/recruiter/login':
        if (typeof renderRecruiterLogin === 'function') renderRecruiterLogin();
        break;

      case '/recruiter':
        if (typeof renderRecruiterDashboard === 'function') renderRecruiterDashboard();
        break;

      case '/recruiter/search':
        if (typeof renderRecruiterSearch === 'function') renderRecruiterSearch();
        break;

      case '/recruiter/shortlists':
        if (typeof renderRecruiterShortlists === 'function') renderRecruiterShortlists();
        break;

      default:
        /* 404 fallback — route to candidate landing */
        this.render404(path);
        break;
    }

    /* Scroll to top on route change */
    window.scrollTo({ top: 0, behavior: 'instant' });
  },

  /* --- 404 page --- */
  render404(path) {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = '\
      <div class="page-404" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:2rem;">\
        <h1 style="font-family:\'Space Grotesk\',sans-serif;font-size:6rem;font-weight:800;background:linear-gradient(135deg,#3b82f6,#8b5cf6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin:0;">404</h1>\
        <p style="font-size:1.25rem;color:#94a3b8;margin:1rem 0 2rem;">The page <code style="color:#f1f5f9;background:rgba(255,255,255,0.06);padding:0.15em 0.4em;border-radius:4px;">' + path + '</code> was not found.</p>\
        <a href="#/" style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.75rem 2rem;background:linear-gradient(135deg,#2563eb,#3b82f6);color:#fff;border-radius:12px;text-decoration:none;font-weight:600;font-size:0.95rem;transition:transform 0.2s,box-shadow 0.2s;" \
           onmouseover="this.style.transform=\'translateY(-2px)\';this.style.boxShadow=\'0 8px 25px rgba(37,99,235,0.35)\';" \
           onmouseout="this.style.transform=\'none\';this.style.boxShadow=\'none\';">\
          ← Back to Home\
        </a>\
      </div>';
  },

  /* --- Programmatic navigation helper --- */
  navigate(path) {
    window.location.hash = '#' + path;
  }
};

/* Boot the router */
Router.init();
