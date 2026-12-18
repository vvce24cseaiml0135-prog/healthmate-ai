/**
 * HealthMate AI – AI Health Analysis Frontend
 * Communicates exclusively with /api/ai/analyse (Flask backend).
 * The Gemini API key is NEVER stored here — only on the server side.
 */

'use strict';

// ── Constants ──────────────────────────────────────────────────────────────
const LS_PROFILE      = 'healthmate_patient_profile';
const LS_HISTORY      = 'healthmate_health_history';
const LS_SAVED_AI     = 'healthmate_ai_analyses';
const API_ANALYSE_URL = '/api/ai/analyse';
const MAX_SAVED       = 10;

// ── State ──────────────────────────────────────────────────────────────────
let currentAnalysis = null;
let progressTimer   = null;

// ── DOM helpers ───────────────────────────────────────────────────────────
const $  = id => document.getElementById(id);
const qs = sel => document.querySelector(sel);

// ── Initialise on DOMContentLoaded ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  loadPatientProfile();
  loadLatestHealthData();
  renderSavedAnalyses();
  attachEventListeners();
  checkApiKeyStatus();
});

// ── Sidebar (mobile toggle) ───────────────────────────────────────────────
function initSidebar() {
  const sidebar   = $('dashboardSidebar');
  const backdrop  = $('sidebarBackdrop');
  const openBtn   = $('mobileSidebarOpen');
  const closeBtn  = $('sidebarCloseBtn');

  if (openBtn)   openBtn.addEventListener('click',  () => openSidebar(sidebar, backdrop));
  if (closeBtn)  closeBtn.addEventListener('click', () => closeSidebar(sidebar, backdrop));
  if (backdrop)  backdrop.addEventListener('click', () => closeSidebar(sidebar, backdrop));
}

function openSidebar(s, b)  { s && s.classList.add('open');    b && b.classList.add('active'); }
function closeSidebar(s, b) { s && s.classList.remove('open'); b && b.classList.remove('active'); }

// ── Load patient profile from localStorage ────────────────────────────────
function loadPatientProfile() {
  const profile = getProfile();

  // Sidebar patient info
  const nameEl   = document.querySelectorAll('.dynamic-patient-name');
  const avatarEl = document.querySelectorAll('.dynamic-avatar-initial');
  const idEl     = $('sidebarUserId');

  if (profile) {
    const initials = (profile.fullName || 'HM').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    nameEl.forEach(el   => el.textContent = profile.fullName || 'Patient');
    avatarEl.forEach(el => el.textContent = initials);
    if (idEl) idEl.textContent = `ID: ${profile.id || 'HM-DEMO01'}`;
  }

  // Populate summary pills
  populateInputPills(profile, getLatestEntry());
}

// ── Retrieve profile / latest tracker entry ───────────────────────────────
function getProfile() {
  try { return JSON.parse(localStorage.getItem(LS_PROFILE)) || null; } catch { return null; }
}

function getLatestEntry() {
  try {
    const history = JSON.parse(localStorage.getItem(LS_HISTORY)) || [];
    return history.length > 0 ? history[0] : null;    // Sorted desc, [0] is newest
  } catch { return null; }
}

function loadLatestHealthData() {
  const entry = getLatestEntry();
  if (!entry) {
    const notice = $('noDataNotice');
    if (notice) notice.classList.add('visible');
  }
}

// ── Fill the "Data to be analysed" pill grid ──────────────────────────────
function populateInputPills(profile, entry) {
  const pills = {
    pillAge:      profile?.age       ? `${profile.age} years`         : '—',
    pillSex:      profile?.sex                                         || '—',
    pillConcern:  profile?.primaryConcern                              || '—',
    pillWater:    entry?.waterLitres ? `${entry.waterLitres} L`        : '—',
    pillSleep:    entry?.sleepHours  ? `${entry.sleepHours} hrs`       : '—',
    pillSteps:    entry?.steps       ? entry.steps.toLocaleString()    : '—',
    pillExercise: entry?.exerciseMinutes ? `${entry.exerciseMinutes} min` : '—',
    pillFood:     entry?.foodHabits                                    || '—',
    pillStress:   entry?.stressLevel                                   || '—',
    pillMood:     entry?.mood                                          || '—',
  };

  Object.entries(pills).forEach(([id, val]) => {
    const el = $(id);
    if (el) el.textContent = val;
  });

  // Update data-completeness badge
  const filledCount = Object.values(pills).filter(v => v !== '—').length;
  const pct = Math.round((filledCount / Object.keys(pills).length) * 100);
  const badge = $('dataCompletenessBadge');
  if (badge) badge.textContent = `${pct}% Data Available`;
}

// ── Event listeners ───────────────────────────────────────────────────────
function attachEventListeners() {
  const analyseBtn    = $('btnAnalyse');
  const refreshBtn    = $('btnRefreshAnalysis');
  const saveBtn       = $('btnSaveAnalysis');
  const clearHistBtn  = $('btnClearHistory');

  if (analyseBtn)   analyseBtn.addEventListener('click',   runAnalysis);
  if (refreshBtn)   refreshBtn.addEventListener('click',   runAnalysis);
  if (saveBtn)      saveBtn.addEventListener('click',      saveCurrentAnalysis);
  if (clearHistBtn) clearHistBtn.addEventListener('click', clearAllHistory);
}

// ── Check whether Gemini API key is configured (server-side check) ─────────
async function checkApiKeyStatus() {
  try {
    const res  = await fetch('/api/ai/status');
    const data = await res.json();
    if (!data.gemini_configured) {
      showApiKeyNotice();
    }
  } catch {
    // Server unreachable – show notice silently
    showApiKeyNotice();
  }
}

function showApiKeyNotice() {
  const notice = $('apiKeyNotice');
  if (notice) notice.classList.add('visible');
}

// ── Main analysis runner ───────────────────────────────────────────────────
async function runAnalysis() {
  const profile = getProfile();
  const entry   = getLatestEntry();

  // Build payload from available data
  const history = (() => {
    try { return (JSON.parse(localStorage.getItem(LS_HISTORY)) || []).slice(0, 7); } catch { return []; }
  })();

  const payload = {
    profile: profile || {},
    latest_entry: entry || {},
    history: history,
  };

  // Show loading state
  showLoading();

  try {
    const res  = await fetch(API_ANALYSE_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    const data = await res.json();
    stopLoading();

    if (!res.ok || !data.success) {
      showError(data.message || 'Analysis failed. Please try again.');
      return;
    }

    currentAnalysis = data.analysis;
    renderAnalysis(data.analysis, data.generated_at, data.model_used);

  } catch (err) {
    stopLoading();
    showError('Could not reach the HealthMate server. Please ensure the Flask app is running.');
    console.error('[AI Analysis]', err);
  }
}

// ── Loading UI ─────────────────────────────────────────────────────────────
function showLoading() {
  hideAll();
  const overlay = $('aiLoadingOverlay');
  if (overlay) overlay.classList.add('visible');

  // Animate progress bar
  let pct = 0;
  const bar = $('aiLoadingBar');
  const steps = [
    'Reading your health profile…',
    'Analysing lifestyle patterns…',
    'Generating personalised insights…',
    'Applying safety guidelines…',
    'Preparing your wellness report…',
  ];
  let stepIdx = 0;
  const stepEl = $('aiLoadingStep');

  progressTimer = setInterval(() => {
    pct = Math.min(pct + (Math.random() * 12 + 3), 95);
    if (bar) bar.style.width = `${pct}%`;

    if (stepIdx < steps.length && pct > (stepIdx + 1) * 18) {
      if (stepEl) stepEl.textContent = steps[stepIdx];
      stepIdx++;
    }
  }, 420);

  // Disable buttons during load
  ['btnAnalyse', 'btnRefreshAnalysis'].forEach(id => {
    const btn = $(id);
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
  });
}

function stopLoading() {
  clearInterval(progressTimer);
  const overlay = $('aiLoadingOverlay');
  if (overlay) overlay.classList.remove('visible');

  const bar = $('aiLoadingBar');
  if (bar) { bar.style.width = '100%'; }

  ['btnAnalyse', 'btnRefreshAnalysis'].forEach(id => {
    const btn = $(id);
    if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); }
  });
}

function hideAll() {
  $('aiLoadingOverlay')?.classList.remove('visible');
  $('aiErrorBox')?.classList.remove('visible');
  $('aiResultsContainer')?.classList.remove('visible');
  $('aiPlaceholder')?.classList.add('hidden');
}

function showError(msg) {
  hideAll();
  const box = $('aiErrorBox');
  if (box) {
    box.classList.add('visible');
    const msgEl = $('aiErrorMsg');
    if (msgEl) msgEl.textContent = msg;
  }
}

// ── Render Full Analysis ───────────────────────────────────────────────────
function renderAnalysis(analysis, generatedAt, modelUsed) {
  const container = $('aiResultsContainer');
  if (!container) return;
  container.classList.add('visible');

  // Timestamp & model info
  const ts = new Date(generatedAt || Date.now());
  const tsStr = ts.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  setInner('aiTimestamp', `Generated: ${tsStr}`);
  setInner('aiModelUsed', modelUsed ? `Model: ${modelUsed}` : '');

  // ① Overall Wellness Score
  const score = analysis.wellness_score || 0;
  setInner('aiScoreNumber', score);
  setInner('aiScoreGrade', analysis.score_grade || 'Wellness Score');
  setInner('aiScoreTitle', analysis.score_title || 'Your Wellness Overview');
  setInner('aiScoreDesc',  analysis.wellness_overview || '');

  // ② Sleep
  renderSection('aiSleepStatus', 'aiSleepContent', analysis.sleep_analysis, 'sleep');

  // ③ Hydration
  renderSection('aiHydrationStatus', 'aiHydrationContent', analysis.hydration_analysis, 'hydration');

  // ④ Physical Activity
  renderSection('aiActivityStatus', 'aiActivityContent', analysis.physical_activity_analysis, 'activity');

  // ⑤ Food Habits
  renderSection('aiFoodStatus', 'aiFoodContent', analysis.food_habits_analysis, 'food');

  // ⑥ Stress & Mood
  renderSection('aiStressStatus', 'aiStressContent', analysis.stress_mood_analysis, 'stress');

  // ⑦ Positive Habits
  renderBulletList('aiPositivesList', analysis.positive_habits || [], 'dot-green');

  // ⑧ Areas for Improvement
  renderBulletList('aiImprovementsList', analysis.areas_for_improvement || [], 'dot-orange');

  // ⑨ Daily Suggestions
  renderSuggestions('aiSuggestionsList', analysis.daily_suggestions || []);

  // ⑩ Weekly Progress Bars
  renderProgressBars('aiProgressBars', analysis.weekly_progress || {});

  // Show save button
  const saveBtn = $('btnSaveAnalysis');
  if (saveBtn) saveBtn.style.display = 'inline-flex';

  // Scroll into view
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Helper: set innerHTML safely ──────────────────────────────────────────
function setInner(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

// ── Helper: render a text section card ────────────────────────────────────
function renderSection(statusId, contentId, sectionData, _type) {
  if (!sectionData) return;

  const statusEl  = $(statusId);
  const contentEl = $(contentId);

  if (statusEl && sectionData.status) {
    statusEl.textContent = sectionData.status;
    statusEl.className = 'ai-card-status ' + statusClass(sectionData.status);
  }

  if (contentEl) {
    // Build HTML from summary + points
    let html = '';
    if (sectionData.summary)  html += `<p>${escHtml(sectionData.summary)}</p>`;
    if (sectionData.points && sectionData.points.length) {
      html += '<ul class="ai-insight-list">' +
        sectionData.points.map(pt => `<li><span class="insight-dot dot-blue"></span>${escHtml(pt)}</li>`).join('') +
        '</ul>';
    }
    contentEl.innerHTML = html || '<p>No data available for this section.</p>';
  }
}

// ── Helper: map status text → CSS class ──────────────────────────────────
function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('good') || s.includes('optimal') || s.includes('excellent')) return 'status-good';
  if (s.includes('fair') || s.includes('average') || s.includes('moderate')) return 'status-fair';
  if (s.includes('needs') || s.includes('poor') || s.includes('low'))        return 'status-needs';
  return 'status-info';
}

// ── Helper: render bullet list ────────────────────────────────────────────
function renderBulletList(containerId, items, dotClass) {
  const el = $(containerId);
  if (!el) return;
  if (!items.length) { el.innerHTML = '<li><span class="insight-dot dot-blue"></span>No specific observations noted.</li>'; return; }
  el.innerHTML = items.map(item =>
    `<li><span class="insight-dot ${dotClass}"></span>${escHtml(item)}</li>`
  ).join('');
}

// ── Helper: render suggestion pills ──────────────────────────────────────
function renderSuggestions(containerId, suggestions) {
  const el = $(containerId);
  if (!el) return;
  if (!suggestions.length) { el.innerHTML = '<p style="color:var(--text-muted);font-size:.875rem;">No suggestions available.</p>'; return; }
  el.innerHTML = suggestions.map((s, i) =>
    `<div class="suggestion-pill">
       <span class="sug-num">${i + 1}</span>
       <span>${escHtml(s)}</span>
     </div>`
  ).join('');
}

// ── Helper: render weekly progress bars ──────────────────────────────────
function renderProgressBars(containerId, progress) {
  const el = $(containerId);
  if (!el) return;

  const metrics = [
    { key: 'hydration',    label: 'Hydration Goal',   color: 'bar-blue',   unit: '%' },
    { key: 'sleep',        label: 'Sleep Quality',    color: 'bar-purple', unit: '%' },
    { key: 'steps',        label: 'Steps Goal',       color: 'bar-green',  unit: '%' },
    { key: 'exercise',     label: 'Exercise Goal',    color: 'bar-orange', unit: '%' },
    { key: 'nutrition',    label: 'Nutrition Score',  color: 'bar-red',    unit: '%' },
  ];

  el.innerHTML = metrics.map(m => {
    const pct = Math.min(Math.max(progress[m.key] ?? 0, 0), 100);
    return `<div class="ai-metric-bar">
      <div class="ai-metric-bar-label"><span>${m.label}</span><span>${pct}${m.unit}</span></div>
      <div class="ai-metric-bar-track">
        <div class="ai-metric-bar-fill ${m.color}" style="width:${pct}%"></div>
      </div>
    </div>`;
  }).join('');

  // Animate bars after a tick so CSS transitions fire
  setTimeout(() => {
    el.querySelectorAll('.ai-metric-bar-fill').forEach(bar => {
      const target = bar.style.width;
      bar.style.width = '0%';
      setTimeout(() => { bar.style.width = target; }, 50);
    });
  }, 100);
}

// ── Save analysis to localStorage ────────────────────────────────────────
function saveCurrentAnalysis() {
  if (!currentAnalysis) { showToast('No analysis to save.', 'error'); return; }

  try {
    const saved = getSavedAnalyses();
    const entry = {
      id:          Date.now(),
      savedAt:     new Date().toISOString(),
      score:       currentAnalysis.wellness_score || 0,
      score_grade: currentAnalysis.score_grade || '',
      analysis:    currentAnalysis,
    };

    saved.unshift(entry);
    if (saved.length > MAX_SAVED) saved.pop();
    localStorage.setItem(LS_SAVED_AI, JSON.stringify(saved));

    showToast('✅ Analysis saved successfully!', 'success');
    renderSavedAnalyses();
  } catch (err) {
    showToast('Could not save analysis.', 'error');
  }
}

// ── Render saved analyses history ─────────────────────────────────────────
function renderSavedAnalyses() {
  const listEl = $('aiHistoryList');
  if (!listEl) return;

  const saved = getSavedAnalyses();
  if (!saved.length) {
    listEl.innerHTML = '<div class="ai-history-empty">No saved analyses yet. Run an analysis and click "Save".</div>';
    return;
  }

  listEl.innerHTML = saved.map(item => {
    const dt   = new Date(item.savedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const grade = item.score_grade || 'Wellness Analysis';
    return `<div class="ai-history-item">
      <div class="ai-history-item-info">
        <div class="ai-history-item-date">${dt}</div>
        <div class="ai-history-item-score">Score: ${item.score}/100 — ${grade}</div>
      </div>
      <div class="ai-history-item-actions">
        <button class="btn-view-history" onclick="restoreAnalysis(${item.id})">View</button>
        <button class="btn-delete-history" onclick="deleteAnalysis(${item.id})">Delete</button>
      </div>
    </div>`;
  }).join('');
}

function getSavedAnalyses() {
  try { return JSON.parse(localStorage.getItem(LS_SAVED_AI)) || []; } catch { return []; }
}

// ── Restore a saved analysis into view ────────────────────────────────────
window.restoreAnalysis = function(id) {
  const saved  = getSavedAnalyses();
  const item   = saved.find(s => s.id === id);
  if (!item) return;
  currentAnalysis = item.analysis;
  renderAnalysis(item.analysis, item.savedAt, null);
  showToast('📋 Saved analysis loaded.', 'info');
};

// ── Delete a saved analysis ───────────────────────────────────────────────
window.deleteAnalysis = function(id) {
  const saved = getSavedAnalyses().filter(s => s.id !== id);
  localStorage.setItem(LS_SAVED_AI, JSON.stringify(saved));
  renderSavedAnalyses();
  showToast('Deleted.', 'info');
};

function clearAllHistory() {
  if (!confirm('Delete all saved analyses?')) return;
  localStorage.removeItem(LS_SAVED_AI);
  renderSavedAnalyses();
  showToast('All analyses cleared.', 'info');
}

// ── Toast notification ────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  let toast = $('aiToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'aiToast';
    toast.className = 'ai-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = `ai-toast toast-${type} show`;
  setTimeout(() => { toast.classList.remove('show'); }, 3500);
}

// ── Escape HTML to prevent XSS ────────────────────────────────────────────
function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
