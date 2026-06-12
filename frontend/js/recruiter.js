/* ============================================================
   recruiter.js — Recruiter Dashboard Rendering Logic
   ResumeAI · All render functions target #app
   Depends on api.js (loaded first) for MOCK data & API object
   ============================================================ */

// ── State ────────────────────────────────────────────────────
let recruiterRequiredKeywords = [];
let recruiterBonusKeywords = [];
let recruiterSearchResults = [];
let recruiterStarred = new Set();
let recruiterFlagged = new Set();
let currentSortCriteria = 'match';
let currentTierFilter = 'all';
let recruiterLocalShortlists = [];

// ── SVG Icon Library (24×24 outline) ─────────────────────────
const RI = {
  dashboard: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  search: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  star: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starFilled: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  clock: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  settings: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  bell: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  logout: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  trendUp: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
  plus: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  flag: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  envelope: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
  lock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  eye: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
  close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
};

// ── Utility Helpers ──────────────────────────────────────────
function getInitials(name) {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].substring(0, 2).toUpperCase();
}

function maskEmail(email) {
  if (!email) return '***@***.***';
  const [local, domain] = email.split('@');
  if (!domain) return '***@***.***';
  return local[0] + '***@' + domain;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function showToast(message, type) {
  type = type || 'info';
  let container = document.getElementById('recruiter-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'recruiter-toast-container';
    container.style.cssText = 'position:fixed;top:24px;right:24px;z-index:10000;display:flex;flex-direction:column;gap:10px;pointer-events:none;';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  const bgMap = { info: '#4f46e5', success: '#059669', error: '#dc2626', warning: '#d97706' };
  toast.style.cssText = 'pointer-events:auto;padding:14px 22px;border-radius:10px;color:#fff;font-size:14px;font-weight:500;box-shadow:0 8px 30px rgba(0,0,0,.18);backdrop-filter:blur(8px);animation:slideInRight .35s ease;background:' + (bgMap[type] || bgMap.info) + ';';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(function () {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    toast.style.transition = 'all .3s ease';
    setTimeout(function () { toast.remove(); }, 350);
  }, 3200);
}

function tierColor(tier) {
  if (tier === 'Best Fit') return '#22c55e';
  if (tier === 'Good Fit') return '#3b82f6';
  return '#f59e0b';
}

function tierClass(tier) {
  if (tier === 'Best Fit') return 'best';
  if (tier === 'Good Fit') return 'good';
  return 'mid';
}

// ── Recruiter Shell (Sidebar + Layout) ───────────────────────
function recruiterShell(pageTitle, content, activeNav) {
  var navItems = [
    { href: '#/recruiter', key: 'dashboard', icon: RI.dashboard, label: 'Dashboard' },
    { href: '#/recruiter/search', key: 'search', icon: RI.search, label: 'Search' },
    { href: '#/recruiter/shortlists', key: 'shortlists', icon: RI.star, label: 'Shortlists' },
    { href: '', key: 'history', icon: RI.clock, label: 'Search History' },
    { href: '', key: 'settings', icon: RI.settings, label: 'Settings' },
  ];

  var navHtml = navItems.map(function (item) {
    var activeClass = item.key === activeNav ? ' active' : '';
    var hrefAttr = item.href ? 'href="' + item.href + '"' : '';
    return '<a ' + hrefAttr + ' class="sidebar-link' + activeClass + '">' + item.icon + ' ' + item.label + '</a>';
  }).join('');

  return '<div class="recruiter-layout">' +
    '<aside class="recruiter-sidebar" id="recruiterSidebar">' +
      '<div class="sidebar-header">' +
        '<a href="#/recruiter" class="sidebar-logo">Resume<span class="sidebar-logo-accent">AI</span></a>' +
        '<span class="sidebar-badge">Recruiter</span>' +
      '</div>' +
      '<nav class="sidebar-nav">' + navHtml + '</nav>' +
      '<div class="sidebar-footer">' +
        '<div class="sidebar-user">' +
          '<div class="sidebar-avatar">HR</div>' +
          '<div class="sidebar-user-info">' +
            '<div class="sidebar-user-name">HR Admin</div>' +
            '<div class="sidebar-user-role">Standard</div>' +
          '</div>' +
        '</div>' +
        '<button onclick="recruiterLogout()" class="sidebar-logout" aria-label="Logout">' + RI.logout + '</button>' +
      '</div>' +
    '</aside>' +
    '<main class="recruiter-main">' +
      '<div class="recruiter-topbar">' +
        '<button class="mobile-menu-toggle" onclick="toggleRecruiterSidebar()" aria-label="Toggle menu">' + RI.menu + '</button>' +
        '<h1 class="topbar-title">' + pageTitle + '</h1>' +
        '<div class="topbar-actions">' +
          '<button class="topbar-notification" aria-label="Notifications">' + RI.bell + '<span class="notification-dot"></span></button>' +
          '<div class="topbar-avatar">HR</div>' +
        '</div>' +
      '</div>' +
      '<div class="recruiter-content">' + content + '</div>' +
    '</main>' +
  '</div>';
}

// ── Toggle Mobile Sidebar ────────────────────────────────────
function toggleRecruiterSidebar() {
  var sidebar = document.getElementById('recruiterSidebar');
  if (sidebar) {
    sidebar.classList.toggle('open');
  }
}

// ── Recruiter Logout ─────────────────────────────────────────
function recruiterLogout() {
  localStorage.removeItem('recruiter_token');
  window.location.hash = '#/recruiter/login';
}

// ================================================================
//  FUNCTION 1 — renderRecruiterLogin()
// ================================================================
function renderRecruiterLogin() {
  var app = document.getElementById('app');
  app.innerHTML =
    '<div class="recruiter-login-page">' +
      '<div class="recruiter-login-card">' +
        '<div class="recruiter-login-logo">' +
          '<h1 class="recruiter-login-brand">Resume<span class="recruiter-login-brand-accent">AI</span></h1>' +
          '<p class="recruiter-login-subtitle">Recruiter Portal</p>' +
        '</div>' +
        '<form id="recruiterLoginForm" class="recruiter-login-form" autocomplete="off">' +
          '<div id="loginError" class="recruiter-login-error" style="display:none;"></div>' +
          '<div class="recruiter-input-group">' +
            '<span class="recruiter-input-icon">' + RI.envelope + '</span>' +
            '<input type="email" id="recruiterEmail" class="recruiter-input" placeholder="Email address" autocomplete="email" required />' +
          '</div>' +
          '<div class="recruiter-input-group">' +
            '<span class="recruiter-input-icon">' + RI.lock + '</span>' +
            '<input type="password" id="recruiterPassword" class="recruiter-input" placeholder="Password" autocomplete="current-password" required />' +
            '<button type="button" id="togglePasswordBtn" class="recruiter-password-toggle" aria-label="Show password">' + RI.eye + '</button>' +
          '</div>' +
          '<button type="submit" class="recruiter-login-btn">Sign In</button>' +
          '<a href="javascript:void(0)" id="forgotPasswordLink" class="recruiter-forgot-link">Forgot password?</a>' +
        '</form>' +
      '</div>' +
    '</div>';

  setupRecruiterLogin();
}

function setupRecruiterLogin() {
  var form = document.getElementById('recruiterLoginForm');
  var emailInput = document.getElementById('recruiterEmail');
  var passwordInput = document.getElementById('recruiterPassword');
  var errorEl = document.getElementById('loginError');
  var toggleBtn = document.getElementById('togglePasswordBtn');
  var forgotLink = document.getElementById('forgotPasswordLink');
  var passwordVisible = false;

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      passwordVisible = !passwordVisible;
      passwordInput.type = passwordVisible ? 'text' : 'password';
      toggleBtn.innerHTML = passwordVisible ? RI.eyeOff : RI.eye;
      toggleBtn.setAttribute('aria-label', passwordVisible ? 'Hide password' : 'Show password');
    });
  }

  if (forgotLink) {
    forgotLink.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('Contact your admin to reset your password', 'info');
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = emailInput.value.trim();
      var password = passwordInput.value;

      if (!email || !password) {
        errorEl.textContent = 'Please enter both email and password.';
        errorEl.style.display = 'block';
        return;
      }

      if (email === 'admin@resumeai.com' && password === 'admin123') {
        localStorage.setItem('recruiter_token', 'mock_jwt_token');
        errorEl.style.display = 'none';
        showToast('Welcome back, HR Admin!', 'success');
        window.location.hash = '#/recruiter';
      } else {
        errorEl.textContent = 'Invalid credentials. Try admin@resumeai.com / admin123';
        errorEl.style.display = 'block';
        passwordInput.value = '';
        passwordInput.focus();
      }
    });
  }
}

// ================================================================
//  FUNCTION 2 — renderRecruiterDashboard()
// ================================================================
function renderRecruiterDashboard() {
  var searches = (typeof MOCK_RECENT_SEARCHES !== 'undefined') ? MOCK_RECENT_SEARCHES : [];
  var shortlists = (typeof MOCK_SHORTLISTS !== 'undefined') ? MOCK_SHORTLISTS : [];

  var searchRowsHtml = searches.map(function (s) {
    var chipsHtml = (s.keywords || []).map(function (kw) {
      return '<span class="keyword-pill">' + kw + '</span>';
    }).join('');
    return '<tr>' +
      '<td class="search-keywords-cell">' + chipsHtml + '</td>' +
      '<td>' + formatDate(s.date) + '</td>' +
      '<td><strong>' + (s.results || 0) + '</strong></td>' +
      '<td><button class="btn-rerun" onclick="rerunSearch(' + JSON.stringify(s.keywords || []).replace(/"/g, '&quot;') + ')">Re-run</button></td>' +
    '</tr>';
  }).join('');

  var content =
    /* Notification Banner */
    '<div class="recruiter-notification-banner" id="recruiterBanner">' +
      '<div class="banner-content">' +
        '<span class="banner-icon">' + RI.bell + '</span>' +
        '<span>5 new resumes have been uploaded since your last visit</span>' +
      '</div>' +
      '<button class="banner-dismiss" onclick="dismissBanner()" aria-label="Dismiss">' + RI.close + '</button>' +
    '</div>' +

    /* Quick Stats */
    '<div class="stats-grid">' +
      '<div class="stat-card">' +
        '<div class="stat-icon stat-icon-purple">' + RI.users + '</div>' +
        '<div class="stat-body">' +
          '<div class="stat-number">247</div>' +
          '<div class="stat-label">Total Resumes</div>' +
        '</div>' +
        '<div class="stat-change positive">' + RI.trendUp + ' +12%</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-icon stat-icon-blue">' + RI.search + '</div>' +
        '<div class="stat-body">' +
          '<div class="stat-number">12</div>' +
          '<div class="stat-label">Searches Today</div>' +
        '</div>' +
        '<div class="stat-change positive">' + RI.trendUp + ' +3</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-icon stat-icon-amber">' + RI.star + '</div>' +
        '<div class="stat-body">' +
          '<div class="stat-number">' + shortlists.length + '</div>' +
          '<div class="stat-label">Active Shortlists</div>' +
        '</div>' +
        '<div class="stat-change neutral">—</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-icon stat-icon-green">' + RI.plus + '</div>' +
        '<div class="stat-body">' +
          '<div class="stat-number">18</div>' +
          '<div class="stat-label">New This Week</div>' +
        '</div>' +
        '<div class="stat-change positive">' + RI.trendUp + ' +8%</div>' +
      '</div>' +
    '</div>' +

    /* Recent Searches */
    '<div class="dashboard-section">' +
      '<h2 class="section-title">Recent Searches</h2>' +
      '<div class="table-wrapper">' +
        '<table class="recruiter-table">' +
          '<thead><tr><th>Keywords</th><th>Date</th><th>Results</th><th>Action</th></tr></thead>' +
          '<tbody>' + (searchRowsHtml || '<tr><td colspan="4" style="text-align:center;padding:24px;color:#94a3b8;">No recent searches</td></tr>') + '</tbody>' +
        '</table>' +
      '</div>' +
    '</div>' +

    /* Quick Actions */
    '<div class="quick-actions">' +
      '<button class="btn-quick-action btn-primary-action" onclick="window.location.hash=\'#/recruiter/search\'">' + RI.search + ' New Search</button>' +
      '<button class="btn-quick-action btn-secondary-action" onclick="window.location.hash=\'#/recruiter/shortlists\'">' + RI.star + ' View Shortlists</button>' +
    '</div>';

  var app = document.getElementById('app');
  app.innerHTML = recruiterShell('Dashboard', content, 'dashboard');
}

function dismissBanner() {
  var banner = document.getElementById('recruiterBanner');
  if (banner) {
    banner.style.opacity = '0';
    banner.style.transform = 'translateY(-10px)';
    banner.style.transition = 'all .3s ease';
    setTimeout(function () { banner.style.display = 'none'; }, 300);
  }
}

function rerunSearch(keywords) {
  recruiterRequiredKeywords = keywords.slice();
  window.location.hash = '#/recruiter/search';
  setTimeout(function () {
    renderRequiredKeywordChips();
    runRecruiterSearch();
  }, 100);
}

// ================================================================
//  FUNCTION 3 — renderRecruiterSearch()
// ================================================================
function renderRecruiterSearch() {
  var content =
    '<div class="search-layout">' +
      /* Filter Panel */
      '<div class="filter-panel">' +
        '<h2 class="filter-title">Search Filters</h2>' +

        /* Required Keywords */
        '<div class="filter-section">' +
          '<label class="filter-label">Required Keywords <span class="filter-required">*</span></label>' +
          '<div class="tag-input-wrapper" id="requiredTagWrapper">' +
            '<div class="tag-chips" id="requiredChips"></div>' +
            '<input type="text" id="requiredKeywordInput" class="tag-input" placeholder="Type and press Enter…" />' +
          '</div>' +
        '</div>' +

        /* Bonus Keywords */
        '<div class="filter-section">' +
          '<label class="filter-label">Bonus Keywords</label>' +
          '<div class="tag-input-wrapper bonus" id="bonusTagWrapper">' +
            '<div class="tag-chips" id="bonusChips"></div>' +
            '<input type="text" id="bonusKeywordInput" class="tag-input" placeholder="Optional bonus skills…" />' +
          '</div>' +
        '</div>' +

        /* Experience Range */
        '<div class="filter-section">' +
          '<label class="filter-label">Experience (years)</label>' +
          '<div class="range-inputs">' +
            '<input type="number" id="expMin" class="recruiter-input small" placeholder="Min" min="0" max="50" value="0" />' +
            '<span class="range-separator">to</span>' +
            '<input type="number" id="expMax" class="recruiter-input small" placeholder="Max" min="0" max="50" value="20" />' +
          '</div>' +
        '</div>' +

        /* Education */
        '<div class="filter-section">' +
          '<label class="filter-label">Education</label>' +
          '<select id="educationFilter" class="recruiter-select">' +
            '<option value="any">Any</option>' +
            '<option value="bachelors">Bachelor\'s+</option>' +
            '<option value="masters">Master\'s+</option>' +
            '<option value="phd">PhD</option>' +
          '</select>' +
        '</div>' +

        /* Location */
        '<div class="filter-section">' +
          '<label class="filter-label">Location</label>' +
          '<input type="text" id="locationFilter" class="recruiter-input" placeholder="City, Country, or Remote" />' +
        '</div>' +

        /* Date Filter */
        '<div class="filter-section">' +
          '<label class="filter-label">Date Uploaded</label>' +
          '<select id="dateFilter" class="recruiter-select">' +
            '<option value="all">All Time</option>' +
            '<option value="7">Last 7 Days</option>' +
            '<option value="30">Last 30 Days</option>' +
            '<option value="90">Last 90 Days</option>' +
          '</select>' +
        '</div>' +

        /* Run Search */
        '<button class="btn-run-search" id="runSearchBtn" onclick="runRecruiterSearch()">' + RI.search + ' Search Candidates</button>' +
      '</div>' +

      /* Results Area */
      '<div class="results-area" id="searchResultsArea">' +
        '<div class="results-placeholder">' +
          '<div class="placeholder-icon">' + RI.search + '</div>' +
          '<h3>Enter keywords and search</h3>' +
          '<p>Add at least one required keyword to find matching candidates</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  var app = document.getElementById('app');
  app.innerHTML = recruiterShell('Search Candidates', content, 'search');
  setupSearchListeners();
  renderRequiredKeywordChips();
  renderBonusKeywordChips();
}

function setupSearchListeners() {
  var reqInput = document.getElementById('requiredKeywordInput');
  var bonInput = document.getElementById('bonusKeywordInput');

  if (reqInput) {
    reqInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        var val = reqInput.value.replace(/,/g, '').trim();
        if (val) {
          addRequiredKeyword(val);
          reqInput.value = '';
        }
      }
    });
  }

  if (bonInput) {
    bonInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        var val = bonInput.value.replace(/,/g, '').trim();
        if (val) {
          addBonusKeyword(val);
          bonInput.value = '';
        }
      }
    });
  }
}

// ── Keyword Chip Management ──────────────────────────────────
function addRequiredKeyword(keyword) {
  var kw = keyword.trim();
  if (!kw) return;
  var lower = kw.toLowerCase();
  for (var i = 0; i < recruiterRequiredKeywords.length; i++) {
    if (recruiterRequiredKeywords[i].toLowerCase() === lower) return;
  }
  recruiterRequiredKeywords.push(kw);
  renderRequiredKeywordChips();
}

function removeRequiredKeyword(index) {
  recruiterRequiredKeywords.splice(index, 1);
  renderRequiredKeywordChips();
}

function renderRequiredKeywordChips() {
  var container = document.getElementById('requiredChips');
  if (!container) return;
  container.innerHTML = recruiterRequiredKeywords.map(function (kw, i) {
    return '<span class="tag-chip required">' + kw + '<button onclick="removeRequiredKeyword(' + i + ')" aria-label="Remove ' + kw + '">&times;</button></span>';
  }).join('');
}

function addBonusKeyword(keyword) {
  var kw = keyword.trim();
  if (!kw) return;
  var lower = kw.toLowerCase();
  for (var i = 0; i < recruiterBonusKeywords.length; i++) {
    if (recruiterBonusKeywords[i].toLowerCase() === lower) return;
  }
  recruiterBonusKeywords.push(kw);
  renderBonusKeywordChips();
}

function removeBonusKeyword(index) {
  recruiterBonusKeywords.splice(index, 1);
  renderBonusKeywordChips();
}

function renderBonusKeywordChips() {
  var container = document.getElementById('bonusChips');
  if (!container) return;
  container.innerHTML = recruiterBonusKeywords.map(function (kw, i) {
    return '<span class="tag-chip bonus">' + kw + '<button onclick="removeBonusKeyword(' + i + ')" aria-label="Remove ' + kw + '">&times;</button></span>';
  }).join('');
}

// ── Run Search ───────────────────────────────────────────────
function runRecruiterSearch() {
  if (recruiterRequiredKeywords.length === 0) {
    showToast('Add at least one required keyword', 'warning');
    return;
  }

  var resultsArea = document.getElementById('searchResultsArea');
  if (!resultsArea) return;

  /* Loading state */
  resultsArea.innerHTML =
    '<div class="results-loading">' +
      '<div class="search-spinner"></div>' +
      '<p>Searching candidates…</p>' +
    '</div>';

  var btn = document.getElementById('runSearchBtn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<div class="search-spinner small"></div> Searching…';
  }

  var expMin = parseFloat(document.getElementById('expMin') ? document.getElementById('expMin').value : 0) || 0;
  var expMax = parseFloat(document.getElementById('expMax') ? document.getElementById('expMax').value : 20) || 20;
  var locationVal = document.getElementById('locationFilter') ? document.getElementById('locationFilter').value.trim().toLowerCase() : '';

  setTimeout(function () {
    var candidates = (typeof MOCK_RECRUITER_CANDIDATES !== 'undefined') ? MOCK_RECRUITER_CANDIDATES : [];

    recruiterSearchResults = candidates.filter(function (c) {
      /* Keyword match — at least one required keyword must appear in skills */
      var skills = (c.skills || []).map(function (s) { return s.toLowerCase(); });
      var nameAndRole = ((c.full_name || '') + ' ' + (c.current_role || '') + ' ' + (c.summary || '')).toLowerCase();
      var hasMatch = recruiterRequiredKeywords.some(function (kw) {
        var kwl = kw.toLowerCase();
        return skills.some(function (s) { return s.indexOf(kwl) !== -1; }) || nameAndRole.indexOf(kwl) !== -1;
      });
      if (!hasMatch) return false;

      /* Experience filter */
      var exp = c.total_exp_years || 0;
      if (exp < expMin || exp > expMax) return false;

      /* Location filter */
      if (locationVal && c.location && c.location.toLowerCase().indexOf(locationVal) === -1) return false;

      /* Exclude flagged */
      if (recruiterFlagged.has(c.id)) return false;

      return true;
    });

    /* Sort initially by match */
    sortResultsArray('match');
    currentTierFilter = 'all';
    currentSortCriteria = 'match';

    renderSearchResults();

    if (btn) {
      btn.disabled = false;
      btn.innerHTML = RI.search + ' Search Candidates';
    }
  }, 1800);
}

function sortResultsArray(criteria) {
  currentSortCriteria = criteria;
  recruiterSearchResults.sort(function (a, b) {
    if (criteria === 'match') return (b.match_score || 0) - (a.match_score || 0);
    if (criteria === 'experience') return (b.total_exp_years || 0) - (a.total_exp_years || 0);
    if (criteria === 'name') return (a.full_name || '').localeCompare(b.full_name || '');
    if (criteria === 'date') return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    return 0;
  });
}

function sortResults(criteria) {
  sortResultsArray(criteria);
  renderSearchResults();
}

function filterByTier(tier) {
  currentTierFilter = tier;
  renderSearchResults();
}

function renderSearchResults() {
  var resultsArea = document.getElementById('searchResultsArea');
  if (!resultsArea) return;

  var filtered = recruiterSearchResults;
  if (currentTierFilter !== 'all') {
    filtered = recruiterSearchResults.filter(function (c) {
      return tierClass(c.fit_label) === currentTierFilter;
    });
  }

  var bestCount = recruiterSearchResults.filter(function (c) { return c.fit_label === 'Best Fit'; }).length;
  var goodCount = recruiterSearchResults.filter(function (c) { return c.fit_label === 'Good Fit'; }).length;
  var midCount = recruiterSearchResults.filter(function (c) { return c.fit_label !== 'Best Fit' && c.fit_label !== 'Good Fit'; }).length;

  var tierTabs =
    '<div class="tier-tabs">' +
      '<button class="tier-tab' + (currentTierFilter === 'all' ? ' active' : '') + '" onclick="filterByTier(\'all\')">All (' + recruiterSearchResults.length + ')</button>' +
      '<button class="tier-tab' + (currentTierFilter === 'best' ? ' active' : '') + '" onclick="filterByTier(\'best\')">Best Fit (' + bestCount + ')</button>' +
      '<button class="tier-tab' + (currentTierFilter === 'good' ? ' active' : '') + '" onclick="filterByTier(\'good\')">Good Fit (' + goodCount + ')</button>' +
      '<button class="tier-tab' + (currentTierFilter === 'mid' ? ' active' : '') + '" onclick="filterByTier(\'mid\')">Mid Fit (' + midCount + ')</button>' +
    '</div>';

  var resultsBar =
    '<div class="results-bar">' +
      '<span class="results-count">Found <strong>' + filtered.length + '</strong> candidate' + (filtered.length !== 1 ? 's' : '') + '</span>' +
      '<div class="results-bar-right">' +
        '<select class="recruiter-select small" onchange="sortResults(this.value)">' +
          '<option value="match"' + (currentSortCriteria === 'match' ? ' selected' : '') + '>Match %</option>' +
          '<option value="date"' + (currentSortCriteria === 'date' ? ' selected' : '') + '>Date</option>' +
          '<option value="experience"' + (currentSortCriteria === 'experience' ? ' selected' : '') + '>Experience</option>' +
          '<option value="name"' + (currentSortCriteria === 'name' ? ' selected' : '') + '>Name</option>' +
        '</select>' +
      '</div>' +
    '</div>';

  var cardsHtml = filtered.map(function (c, idx) {
    var initials = getInitials(c.full_name);
    var tier = c.fit_label || 'Mid Fit';
    var score = c.match_score || 0;
    var topSkills = (c.skills || []).slice(0, 3);
    var isStarred = recruiterStarred.has(c.id);

    var keywordChips = topSkills.map(function (sk) {
      var context = 'Skill';
      if (['AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes'].indexOf(sk) !== -1) context = 'Project';
      if (['Python', 'Java', 'JavaScript', 'TypeScript', 'React', 'Node.js'].indexOf(sk) !== -1) context = 'Technical';
      return '<span class="keyword-chip"><span class="keyword-name">' + sk + '</span><span class="keyword-context">' + context + '</span></span>';
    }).join('');

    return '<div class="recruiter-card" data-tier="' + tierClass(tier) + '" style="animation-delay:' + (idx * 0.08) + 's">' +
      '<div class="recruiter-card-border" style="background:' + tierColor(tier) + '"></div>' +
      '<div class="recruiter-card-header">' +
        '<div class="recruiter-card-avatar" style="background:' + tierColor(tier) + '22;color:' + tierColor(tier) + '">' + initials + '</div>' +
        '<div class="recruiter-card-info">' +
          '<div class="recruiter-card-name">' + (c.full_name || 'Unknown') + '</div>' +
          '<div class="recruiter-card-email">' + maskEmail(c.email) + '</div>' +
        '</div>' +
        '<div class="recruiter-card-score">' +
          '<div class="recruiter-card-percentage">' + score + '%</div>' +
          '<div class="recruiter-card-tier-badge" style="background:' + tierColor(tier) + '22;color:' + tierColor(tier) + '">' + tier + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="recruiter-card-keywords">' + keywordChips + '</div>' +
      '<div class="recruiter-card-snippet">' + (c.summary || 'No AI summary available for this candidate.') + '</div>' +
      '<div class="recruiter-card-actions">' +
        '<button class="btn-view-profile" onclick="openProfileDrawer(\'' + c.id + '\')">View Full Profile</button>' +
        '<button class="btn-star' + (isStarred ? ' starred' : '') + '" onclick="toggleStar(\'' + c.id + '\')" aria-label="Star candidate">' + (isStarred ? RI.starFilled : RI.star) + '</button>' +
        '<button class="btn-flag" onclick="flagCandidate(\'' + c.id + '\')" aria-label="Flag candidate">' + RI.flag + '</button>' +
      '</div>' +
    '</div>';
  }).join('');

  if (filtered.length === 0 && recruiterSearchResults.length > 0) {
    cardsHtml = '<div class="results-placeholder"><h3>No candidates in this tier</h3><p>Try selecting a different tier filter.</p></div>';
  } else if (filtered.length === 0) {
    cardsHtml = '<div class="results-placeholder"><h3>No candidates found</h3><p>Try adjusting your keywords or filters.</p></div>';
  }

  resultsArea.innerHTML = resultsBar + tierTabs + '<div class="candidate-grid">' + cardsHtml + '</div>';
}

// ── Star / Flag / Drawer ─────────────────────────────────────
function toggleStar(candidateId) {
  if (recruiterStarred.has(candidateId)) {
    recruiterStarred.delete(candidateId);
    showToast('Candidate unstarred', 'info');
  } else {
    recruiterStarred.add(candidateId);
    showToast('Candidate starred!', 'success');
  }
  renderSearchResults();
}

function flagCandidate(candidateId) {
  recruiterFlagged.add(candidateId);
  recruiterSearchResults = recruiterSearchResults.filter(function (c) { return c.id !== candidateId; });
  showToast('Candidate flagged and hidden', 'warning');
  renderSearchResults();
}

function openProfileDrawer(candidateId) {
  var candidates = (typeof MOCK_RECRUITER_CANDIDATES !== 'undefined') ? MOCK_RECRUITER_CANDIDATES : [];
  var c = null;
  for (var i = 0; i < candidates.length; i++) {
    if (candidates[i].id === candidateId) { c = candidates[i]; break; }
  }
  if (!c) { showToast('Candidate not found', 'error'); return; }

  var initials = getInitials(c.full_name);
  var tier = c.fit_label || 'Mid Fit';
  var score = c.match_score || 0;

  /* Keyword Match Table */
  var keywordRows = (c.skills || []).map(function (sk) {
    var classification = 'Technical Skill';
    if (['AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'Terraform'].indexOf(sk) !== -1) classification = 'Project Experience';
    if (['Communication', 'Leadership', 'Management', 'Agile', 'Scrum'].indexOf(sk) !== -1) classification = 'Soft Skill';
    var isMatch = recruiterRequiredKeywords.some(function (kw) { return sk.toLowerCase().indexOf(kw.toLowerCase()) !== -1; }) ||
                  recruiterBonusKeywords.some(function (kw) { return sk.toLowerCase().indexOf(kw.toLowerCase()) !== -1; });
    return '<tr><td>' + sk + '</td><td>' + classification + '</td><td class="' + (isMatch ? 'match' : 'no-match') + '">' + (isMatch ? '✓ Matched' : '— Not searched') + '</td></tr>';
  }).join('');

  /* Experience Timeline */
  var timelineHtml = '';
  if (c.work_history && c.work_history.length) {
    timelineHtml = c.work_history.map(function (job) {
      return '<div class="timeline-item">' +
        '<div class="timeline-dot"></div>' +
        '<div class="timeline-card">' +
          '<div class="timeline-role">' + (job.role || job.title || 'Role') + '</div>' +
          '<div class="timeline-company">' + (job.company || 'Company') + '</div>' +
          '<div class="timeline-period">' + (job.period || job.start + ' – ' + (job.end || 'Present')) + '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  } else {
    timelineHtml = '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-card"><div class="timeline-role">' + (c.current_role || 'Current Role') + '</div><div class="timeline-company">' + (c.current_company || 'Company') + '</div><div class="timeline-period">Current</div></div></div>';
  }

  /* Skills Tags */
  var skillTags = (c.skills || []).map(function (sk) {
    return '<span class="drawer-skill-tag">' + sk + '</span>';
  }).join('');

  /* Shortlists for dropdown */
  var shortlists = recruiterLocalShortlists.length ? recruiterLocalShortlists : ((typeof MOCK_SHORTLISTS !== 'undefined') ? MOCK_SHORTLISTS : []);
  var shortlistOptions = shortlists.map(function (sl) {
    return '<option value="' + sl.id + '">' + sl.name + '</option>';
  }).join('');

  var drawerHtml =
    '<div class="profile-drawer-overlay" onclick="closeProfileDrawer()"></div>' +
    '<div class="profile-drawer">' +
      '<button class="drawer-close" onclick="closeProfileDrawer()" aria-label="Close profile">' + RI.close + '</button>' +

      '<div class="drawer-header">' +
        '<div class="drawer-avatar" style="background:' + tierColor(tier) + '22;color:' + tierColor(tier) + '">' + initials + '</div>' +
        '<div class="drawer-header-info">' +
          '<h2>' + (c.full_name || 'Unknown') + '</h2>' +
          '<p>' + (c.current_role || 'Role') + ' @ ' + (c.current_company || 'Company') + '</p>' +
          '<div class="drawer-badges">' +
            '<span class="tier-badge" style="background:' + tierColor(tier) + '22;color:' + tierColor(tier) + '">' + tier + '</span>' +
            '<span class="match-badge">' + score + '% Match</span>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="drawer-section">' +
        '<h3>Contact Information</h3>' +
        '<div class="drawer-info-grid">' +
          '<div><strong>Email</strong><span>' + (c.email || '—') + '</span></div>' +
          '<div><strong>Phone</strong><span>' + (c.phone || '—') + '</span></div>' +
          '<div><strong>Location</strong><span>' + (c.location || '—') + '</span></div>' +
          '<div><strong>Experience</strong><span>' + (c.total_exp_years || 0) + ' years</span></div>' +
          '<div><strong>LinkedIn</strong>' + (c.linkedin_url ? '<a href="' + c.linkedin_url + '" target="_blank" rel="noopener">' + c.linkedin_url + '</a>' : '<span>—</span>') + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="drawer-section">' +
        '<h3>AI Summary</h3>' +
        '<p class="drawer-summary">' + (c.summary || 'No AI-generated summary available for this candidate.') + '</p>' +
      '</div>' +

      '<div class="drawer-section">' +
        '<h3>Keyword Match Analysis</h3>' +
        '<div class="table-wrapper">' +
          '<table class="drawer-keyword-table">' +
            '<thead><tr><th>Keyword</th><th>Classification</th><th>Status</th></tr></thead>' +
            '<tbody>' + keywordRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="drawer-section">' +
        '<h3>Experience Timeline</h3>' +
        '<div class="drawer-timeline">' + timelineHtml + '</div>' +
      '</div>' +

      '<div class="drawer-section">' +
        '<h3>Skills</h3>' +
        '<div class="drawer-skills">' + skillTags + '</div>' +
      '</div>' +

      '<div class="drawer-section">' +
        '<h3>Recruiter Notes</h3>' +
        '<textarea class="drawer-notes" id="drawerNotes" placeholder="Add private notes about this candidate…"></textarea>' +
      '</div>' +

      '<div class="drawer-actions">' +
        '<div class="shortlist-add-row">' +
          '<select id="drawerShortlistSelect" class="recruiter-select">' +
            '<option value="">Select Shortlist</option>' +
            shortlistOptions +
          '</select>' +
          '<button class="btn-shortlist" onclick="addToShortlistFromDrawer(\'' + c.id + '\')">Add to Shortlist</button>' +
        '</div>' +
        '<button class="btn-reject" onclick="flagCandidate(\'' + c.id + '\');closeProfileDrawer();">Reject</button>' +
      '</div>' +
    '</div>';

  /* Insert into DOM */
  var drawerContainer = document.getElementById('profileDrawerContainer');
  if (!drawerContainer) {
    drawerContainer = document.createElement('div');
    drawerContainer.id = 'profileDrawerContainer';
    document.body.appendChild(drawerContainer);
  }
  drawerContainer.innerHTML = drawerHtml;

  /* Trigger animation */
  requestAnimationFrame(function () {
    var overlay = drawerContainer.querySelector('.profile-drawer-overlay');
    var drawer = drawerContainer.querySelector('.profile-drawer');
    if (overlay) overlay.classList.add('visible');
    if (drawer) drawer.classList.add('open');
  });

  /* Trap escape */
  document.addEventListener('keydown', drawerEscHandler);
}

function drawerEscHandler(e) {
  if (e.key === 'Escape') closeProfileDrawer();
}

function closeProfileDrawer() {
  var container = document.getElementById('profileDrawerContainer');
  if (!container) return;
  var overlay = container.querySelector('.profile-drawer-overlay');
  var drawer = container.querySelector('.profile-drawer');
  if (overlay) overlay.classList.remove('visible');
  if (drawer) drawer.classList.remove('open');
  setTimeout(function () {
    container.innerHTML = '';
  }, 350);
  document.removeEventListener('keydown', drawerEscHandler);
}

function addToShortlistFromDrawer(candidateId) {
  var select = document.getElementById('drawerShortlistSelect');
  if (!select || !select.value) {
    showToast('Select a shortlist first', 'warning');
    return;
  }

  var shortlists = recruiterLocalShortlists.length ? recruiterLocalShortlists : ((typeof MOCK_SHORTLISTS !== 'undefined') ? MOCK_SHORTLISTS.slice() : []);
  if (!recruiterLocalShortlists.length) recruiterLocalShortlists = shortlists;

  var sl = null;
  for (var i = 0; i < recruiterLocalShortlists.length; i++) {
    if (recruiterLocalShortlists[i].id === select.value) { sl = recruiterLocalShortlists[i]; break; }
  }
  if (!sl) { showToast('Shortlist not found', 'error'); return; }

  if (!sl.candidates) sl.candidates = [];
  var already = sl.candidates.some(function (cid) { return cid === candidateId; });
  if (already) {
    showToast('Candidate already in this shortlist', 'info');
    return;
  }

  sl.candidates.push(candidateId);
  sl.count = sl.candidates.length;
  showToast('Added to "' + sl.name + '"!', 'success');
}

// ================================================================
//  FUNCTION 4 — renderRecruiterShortlists()
// ================================================================
function renderRecruiterShortlists() {
  var shortlists = recruiterLocalShortlists.length ? recruiterLocalShortlists : ((typeof MOCK_SHORTLISTS !== 'undefined') ? MOCK_SHORTLISTS.slice() : []);
  if (!recruiterLocalShortlists.length) recruiterLocalShortlists = shortlists;

  var candidates = (typeof MOCK_RECRUITER_CANDIDATES !== 'undefined') ? MOCK_RECRUITER_CANDIDATES : [];

  var shortlistCardsHtml = recruiterLocalShortlists.map(function (sl) {
    var candidateIds = sl.candidates || [];
    var candidateCount = sl.count || candidateIds.length;

    var miniCards = candidateIds.slice(0, 5).map(function (cid, rank) {
      var c = null;
      for (var i = 0; i < candidates.length; i++) {
        if (candidates[i].id === cid) { c = candidates[i]; break; }
      }
      if (!c) return '';
      var initials = getInitials(c.full_name);
      return '<div class="shortlist-candidate-mini">' +
        '<span class="mini-rank">#' + (rank + 1) + '</span>' +
        '<div class="mini-avatar" style="background:' + tierColor(c.fit_label || 'Mid Fit') + '22;color:' + tierColor(c.fit_label || 'Mid Fit') + '">' + initials + '</div>' +
        '<div class="mini-info">' +
          '<div class="mini-name">' + (c.full_name || 'Unknown') + '</div>' +
          '<div class="mini-meta">' + (c.match_score || 0) + '% · ' + (c.current_role || 'Role') + '</div>' +
        '</div>' +
        '<button class="mini-remove" onclick="removeFromShortlist(\'' + sl.id + '\',\'' + cid + '\')" aria-label="Remove">' + RI.close + '</button>' +
      '</div>';
    }).join('');

    if (candidateIds.length === 0) {
      miniCards = '<div class="shortlist-empty-msg">No candidates yet. Search and add candidates to this shortlist.</div>';
    }

    return '<div class="shortlist-card">' +
      '<div class="shortlist-card-header">' +
        '<div class="shortlist-card-title">' +
          '<h3>' + (sl.name || 'Unnamed Shortlist') + '</h3>' +
          '<span class="shortlist-count">' + candidateCount + ' candidate' + (candidateCount !== 1 ? 's' : '') + '</span>' +
        '</div>' +
        '<div class="shortlist-card-meta">' +
          '<span class="shortlist-date">Created ' + formatDate(sl.created_at || sl.created) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="shortlist-candidates-list">' + miniCards + '</div>' +
      '<div class="shortlist-card-actions">' +
        '<button class="btn-view-shortlist" onclick="viewShortlist(\'' + sl.id + '\')">' + RI.users + ' View All</button>' +
        '<button class="btn-export-csv" onclick="exportShortlist(\'' + sl.id + '\',\'csv\')">' + RI.download + ' CSV</button>' +
        '<button class="btn-export-pdf" onclick="exportShortlist(\'' + sl.id + '\',\'pdf\')">' + RI.download + ' PDF</button>' +
        '<button class="btn-delete-shortlist" onclick="deleteShortlist(\'' + sl.id + '\')">' + RI.trash + ' Delete</button>' +
      '</div>' +
    '</div>';
  }).join('');

  if (recruiterLocalShortlists.length === 0) {
    shortlistCardsHtml = '<div class="shortlist-empty-state"><div class="placeholder-icon">' + RI.star + '</div><h3>No shortlists yet</h3><p>Create a shortlist to start organizing your top candidates.</p></div>';
  }

  var content =
    '<div class="shortlists-header">' +
      '<h2 class="section-title">Your Shortlists</h2>' +
      '<button class="btn-create-shortlist" onclick="showCreateShortlistModal()">' + RI.plus + ' Create New Shortlist</button>' +
    '</div>' +
    '<div id="createShortlistFormArea"></div>' +
    '<div class="shortlists-grid" id="shortlistsGrid">' + shortlistCardsHtml + '</div>' +
    '<div id="shortlistDetailView"></div>';

  var app = document.getElementById('app');
  app.innerHTML = recruiterShell('Shortlists', content, 'shortlists');
}

function showCreateShortlistModal() {
  var formArea = document.getElementById('createShortlistFormArea');
  if (!formArea) return;

  if (formArea.innerHTML.trim() !== '') {
    formArea.innerHTML = '';
    return;
  }

  formArea.innerHTML =
    '<div class="create-shortlist-form">' +
      '<input type="text" id="newShortlistName" class="recruiter-input" placeholder="Enter shortlist name…" autofocus />' +
      '<button class="btn-confirm-create" onclick="confirmCreateShortlist()">Create</button>' +
      '<button class="btn-cancel-create" onclick="cancelCreateShortlist()">Cancel</button>' +
    '</div>';

  var input = document.getElementById('newShortlistName');
  if (input) {
    input.focus();
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') confirmCreateShortlist();
      if (e.key === 'Escape') cancelCreateShortlist();
    });
  }
}

function confirmCreateShortlist() {
  var input = document.getElementById('newShortlistName');
  if (!input) return;
  var name = input.value.trim();
  if (!name) {
    showToast('Enter a name for the shortlist', 'warning');
    return;
  }
  createShortlist(name);
  cancelCreateShortlist();
}

function cancelCreateShortlist() {
  var formArea = document.getElementById('createShortlistFormArea');
  if (formArea) formArea.innerHTML = '';
}

function createShortlist(name) {
  var newSl = {
    id: 'sl_' + Date.now(),
    name: name,
    candidates: [],
    count: 0,
    created_at: new Date().toISOString()
  };
  recruiterLocalShortlists.push(newSl);
  showToast('Shortlist "' + name + '" created!', 'success');
  renderRecruiterShortlists();
}

function deleteShortlist(id) {
  recruiterLocalShortlists = recruiterLocalShortlists.filter(function (sl) { return sl.id !== id; });
  showToast('Shortlist deleted', 'info');
  renderRecruiterShortlists();
}

function removeFromShortlist(shortlistId, candidateId) {
  for (var i = 0; i < recruiterLocalShortlists.length; i++) {
    if (recruiterLocalShortlists[i].id === shortlistId) {
      recruiterLocalShortlists[i].candidates = (recruiterLocalShortlists[i].candidates || []).filter(function (cid) { return cid !== candidateId; });
      recruiterLocalShortlists[i].count = recruiterLocalShortlists[i].candidates.length;
      break;
    }
  }
  showToast('Candidate removed', 'info');
  renderRecruiterShortlists();
}

function viewShortlist(id) {
  var sl = null;
  for (var i = 0; i < recruiterLocalShortlists.length; i++) {
    if (recruiterLocalShortlists[i].id === id) { sl = recruiterLocalShortlists[i]; break; }
  }
  if (!sl) { showToast('Shortlist not found', 'error'); return; }

  var candidates = (typeof MOCK_RECRUITER_CANDIDATES !== 'undefined') ? MOCK_RECRUITER_CANDIDATES : [];
  var candidateIds = sl.candidates || [];

  var listHtml = candidateIds.map(function (cid, idx) {
    var c = null;
    for (var j = 0; j < candidates.length; j++) {
      if (candidates[j].id === cid) { c = candidates[j]; break; }
    }
    if (!c) return '';
    var initials = getInitials(c.full_name);
    var tier = c.fit_label || 'Mid Fit';
    return '<div class="shortlist-detail-row">' +
      '<span class="detail-rank">' + (idx + 1) + '</span>' +
      '<div class="detail-avatar" style="background:' + tierColor(tier) + '22;color:' + tierColor(tier) + '">' + initials + '</div>' +
      '<div class="detail-info">' +
        '<div class="detail-name">' + (c.full_name || 'Unknown') + '</div>' +
        '<div class="detail-role">' + (c.current_role || 'Role') + ' · ' + (c.total_exp_years || 0) + ' yrs</div>' +
      '</div>' +
      '<div class="detail-score">' +
        '<span class="detail-percentage">' + (c.match_score || 0) + '%</span>' +
        '<span class="detail-tier" style="color:' + tierColor(tier) + '">' + tier + '</span>' +
      '</div>' +
      '<button class="btn-view-profile small" onclick="openProfileDrawer(\'' + c.id + '\')">View</button>' +
      '<button class="mini-remove" onclick="removeFromShortlist(\'' + sl.id + '\',\'' + cid + '\')" aria-label="Remove">' + RI.close + '</button>' +
    '</div>';
  }).join('');

  if (candidateIds.length === 0) {
    listHtml = '<div class="shortlist-empty-msg">No candidates in this shortlist yet.</div>';
  }

  var detailView = document.getElementById('shortlistDetailView');
  if (!detailView) return;

  detailView.innerHTML =
    '<div class="shortlist-detail-panel">' +
      '<div class="shortlist-detail-header">' +
        '<button class="btn-back-shortlists" onclick="closeShortlistDetail()">&larr; Back</button>' +
        '<h2>' + (sl.name || 'Shortlist') + '</h2>' +
        '<div class="shortlist-detail-actions">' +
          '<button class="btn-export-csv" onclick="exportShortlist(\'' + sl.id + '\',\'csv\')">' + RI.download + ' Export CSV</button>' +
          '<button class="btn-export-pdf" onclick="exportShortlist(\'' + sl.id + '\',\'pdf\')">' + RI.download + ' Export PDF</button>' +
        '</div>' +
      '</div>' +
      '<div class="shortlist-detail-list">' + listHtml + '</div>' +
    '</div>';

  /* Hide the grid */
  var grid = document.getElementById('shortlistsGrid');
  if (grid) grid.style.display = 'none';
  detailView.style.display = 'block';
}

function closeShortlistDetail() {
  var detailView = document.getElementById('shortlistDetailView');
  if (detailView) {
    detailView.innerHTML = '';
    detailView.style.display = 'none';
  }
  var grid = document.getElementById('shortlistsGrid');
  if (grid) grid.style.display = '';
}

function exportShortlist(id, format) {
  showToast('Export as ' + format.toUpperCase() + ' coming soon', 'info');
}
