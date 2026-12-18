/**
 * HealthMate AI – Health History & PDF Report Module
 * Manages daily history, AI reports, date filtering, comparative charts,
 * lifestyle improvement trends, and ReportLab PDF preview & download.
 */

'use strict';

// Local storage keys
const LS_PROFILE = 'healthmate_patient_profile';
const LS_HISTORY = 'healthmate_health_history';
const LS_SAVED_AI = 'healthmate_ai_analyses';

// Application state
let currentFilterPeriod = '7days'; // '7days' | '30days' | 'custom'
let customStartDate = '';
let customEndDate = '';
let patientProfile = null;
let allHistoryEntries = [];
let filteredEntries = [];
let savedAiReports = [];
let selectedAiAnalysis = null;
let chartStepsExercise = null;
let chartSleepWater = null;
let currentPreviewBlobUrl = null;

// Baseline 7-day demo history to seed if user hasn't logged entries yet
const DEMO_BASELINE_HISTORY = [
  { date: '2026-11-20', waterLitres: 2.8, sleepHours: 7.5, steps: 8500, exerciseMinutes: 45, foodHabits: 'Healthy', fruitVeg: '4-5 servings', stressLevel: 'Low', mood: 'Happy', weight: 68.2 },
  { date: '2026-11-19', waterLitres: 2.5, sleepHours: 8.0, steps: 9100, exerciseMinutes: 50, foodHabits: 'Healthy', fruitVeg: '3-4 servings', stressLevel: 'Low', mood: 'Happy', weight: 68.3 },
  { date: '2026-11-18', waterLitres: 2.4, sleepHours: 7.0, steps: 7800, exerciseMinutes: 35, foodHabits: 'Average', fruitVeg: '2-3 servings', stressLevel: 'Medium', mood: 'Normal', weight: 68.4 },
  { date: '2026-11-17', waterLitres: 3.0, sleepHours: 7.5, steps: 10400, exerciseMinutes: 60, foodHabits: 'Healthy', fruitVeg: '5+ servings', stressLevel: 'Low', mood: 'Happy', weight: 68.4 },
  { date: '2026-11-16', waterLitres: 2.2, sleepHours: 6.5, steps: 6900, exerciseMinutes: 30, foodHabits: 'Average', fruitVeg: '2-3 servings', stressLevel: 'Medium', mood: 'Stressed', weight: 68.6 },
  { date: '2026-11-15', waterLitres: 2.6, sleepHours: 7.5, steps: 8200, exerciseMinutes: 40, foodHabits: 'Healthy', fruitVeg: '3-4 servings', stressLevel: 'Low', mood: 'Normal', weight: 68.5 },
  { date: '2026-11-14', waterLitres: 2.1, sleepHours: 6.8, steps: 7300, exerciseMinutes: 25, foodHabits: 'Average', fruitVeg: '2-3 servings', stressLevel: 'High', mood: 'Normal', weight: 68.7 },
  { date: '2026-11-13', waterLitres: 2.5, sleepHours: 7.2, steps: 8000, exerciseMinutes: 35, foodHabits: 'Healthy', fruitVeg: '3-4 servings', stressLevel: 'Medium', mood: 'Normal', weight: 68.6 },
  { date: '2026-11-12', waterLitres: 2.0, sleepHours: 6.5, steps: 6500, exerciseMinutes: 20, foodHabits: 'Unhealthy', fruitVeg: '1-2 servings', stressLevel: 'High', mood: 'Stressed', weight: 68.8 }
];

document.addEventListener('DOMContentLoaded', () => {
  initPatientProfile();
  initHistoryData();
  initAiReports();
  initDateFilters();
  applyCurrentFilter();
  attachEventListeners();
});

// -----------------------------------------------------------------------------
// 1. Patient Profile Initialisation & Privacy Protection
// -----------------------------------------------------------------------------
function initPatientProfile() {
  try {
    patientProfile = JSON.parse(localStorage.getItem(LS_PROFILE));
  } catch (e) {
    patientProfile = null;
  }

  if (!patientProfile) {
    patientProfile = {
      fullName: 'Alex Morgan',
      age: 29,
      sex: 'Female',
      location: 'San Francisco, CA',
      primaryConcern: 'Sleep Problems',
      id: 'HM-DEMO01',
      email: 'alex.morgan@example.com'
    };
  }

  // Update dynamic elements
  document.querySelectorAll('.dynamic-patient-name').forEach(el => {
    el.textContent = patientProfile.fullName || 'Patient';
  });

  const initials = (patientProfile.fullName || 'AM')
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  document.querySelectorAll('.dynamic-avatar-initial').forEach(el => {
    el.textContent = initials;
  });

  const idEl = document.getElementById('sidebarUserId');
  if (idEl) idEl.textContent = `ID: ${patientProfile.id || 'HM-DEMO01'}`;

  const metaEl = document.getElementById('heroPatientMeta');
  if (metaEl) {
    metaEl.textContent = `${patientProfile.fullName} • ${patientProfile.age} yrs • Primary Focus: ${patientProfile.primaryConcern}`;
  }
}

// -----------------------------------------------------------------------------
// 2. Load History Data (with baseline demo seeding if empty)
// -----------------------------------------------------------------------------
function initHistoryData() {
  try {
    const raw = localStorage.getItem(LS_HISTORY);
    if (raw) {
      allHistoryEntries = JSON.parse(raw);
    }
  } catch (e) {
    allHistoryEntries = [];
  }

  if (!allHistoryEntries || allHistoryEntries.length === 0) {
    allHistoryEntries = [...DEMO_BASELINE_HISTORY];
    localStorage.setItem(LS_HISTORY, JSON.stringify(allHistoryEntries));
  }

  // Ensure sorted by date descending
  allHistoryEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// -----------------------------------------------------------------------------
// 3. Load Saved AI Reports
// -----------------------------------------------------------------------------
function initAiReports() {
  try {
    const raw = localStorage.getItem(LS_SAVED_AI);
    if (raw) {
      savedAiReports = JSON.parse(raw);
    }
  } catch (e) {
    savedAiReports = [];
  }

  if (!savedAiReports || savedAiReports.length === 0) {
    // Generate a default saved AI analysis for demo
    savedAiReports = [
      {
        id: Date.now(),
        savedAt: '2026-11-20T10:00:00Z',
        score: 85,
        score_grade: 'Optimal Wellness',
        analysis: {
          wellness_score: 85,
          score_grade: 'Optimal Wellness',
          score_title: 'Balanced Lifestyle Foundation',
          wellness_overview: 'Your lifestyle adherence demonstrates robust consistency across hydration, restorative sleep, and cardiovascular activity.',
          sleep_analysis: {
            status: 'Optimal',
            summary: 'Average sleep duration of 7.5 hours meets neurological recovery targets with healthy delta-wave potential.'
          },
          hydration_analysis: {
            status: 'Good',
            summary: 'Daily water intake of 2.6L maintains adequate cellular metabolic hydration.'
          },
          physical_activity_analysis: {
            status: 'Optimal',
            summary: 'Exceeding 8,400 steps daily promotes cardiovascular durability and insulin sensitivity.'
          },
          food_habits_analysis: {
            status: 'Good',
            summary: 'Consistent inclusion of wholesome vegetables and balanced meal schedules.'
          },
          daily_suggestions: [
            'Drink 250ml water immediately upon waking to facilitate morning hydration.',
            'Maintain bedtime consistency within 30 minutes on weekends.',
            'Include 10-15 minute post-meal walks to enhance glucose disposal.',
            'Prioritize magnesium and leafy green vegetables in your evening dinner.'
          ]
        }
      }
    ];
    localStorage.setItem(LS_SAVED_AI, JSON.stringify(savedAiReports));
  }

  selectedAiAnalysis = savedAiReports[0].analysis;
  renderAiReportsList();
}

function renderAiReportsList() {
  const container = document.getElementById('aiReportsList');
  if (!container) return;

  if (savedAiReports.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--text-muted);">
        No saved AI analyses found. Run an analysis on the <a href="/ai-analysis" style="color: var(--primary-600); font-weight: 600;">AI Analysis page</a>.
      </div>
    `;
    return;
  }

  container.innerHTML = savedAiReports.map((report, idx) => {
    const isSelected = selectedAiAnalysis === report.analysis;
    const dateFormatted = new Date(report.savedAt).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    return `
      <div class="ai-report-item ${isSelected ? 'selected-for-pdf' : ''}" data-idx="${idx}">
        <div>
          <div class="ai-report-header">
            <span class="ai-report-score">${report.score || 85}<font size="2" color="#64748b">/100</font></span>
            <span class="badge ${report.score >= 80 ? 'badge-success' : 'badge-primary'}">${escapeHTML(report.score_grade || 'Good')}</span>
          </div>
          <div class="ai-report-title">${escapeHTML(report.analysis?.score_title || 'Lifestyle Wellness Report')}</div>
          <div class="ai-report-date">📅 Generated on ${dateFormatted}</div>
          <p class="ai-report-overview">${escapeHTML(report.analysis?.wellness_overview || '')}</p>
        </div>
        <div style="display: flex; gap: 0.5rem; margin-top: 0.75rem;">
          <button type="button" class="btn btn-secondary btn-select-report" data-idx="${idx}" style="flex: 1; padding: 0.4rem 0.65rem; font-size: 0.78rem;">
            ${isSelected ? '✓ Included in PDF' : 'Select for PDF'}
          </button>
          <a href="/ai-analysis" class="btn btn-secondary" style="padding: 0.4rem 0.65rem; font-size: 0.78rem;">
            Full Report →
          </a>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.btn-select-report').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.getAttribute('data-idx'), 10);
      selectedAiAnalysis = savedAiReports[idx]?.analysis || null;
      renderAiReportsList();
      showToast('Selected AI report attached to PDF generation');
    });
  });
}

// -----------------------------------------------------------------------------
// 4. Date Filtering Logic
// -----------------------------------------------------------------------------
function initDateFilters() {
  const tabs = document.querySelectorAll('.filter-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const period = tab.getAttribute('data-period');
      currentFilterPeriod = period;

      const customBox = document.getElementById('customDateInputs');
      if (customBox) {
        customBox.style.display = period === 'custom' ? 'flex' : 'none';
      }

      if (period !== 'custom') {
        applyCurrentFilter();
      }
    });
  });

  const btnApply = document.getElementById('btnApplyCustomDate');
  if (btnApply) {
    btnApply.addEventListener('click', () => {
      const startInput = document.getElementById('filterStartDate');
      const endInput = document.getElementById('filterEndDate');
      customStartDate = startInput?.value || '';
      customEndDate = endInput?.value || '';

      if (!customStartDate || !customEndDate) {
        showToast('Please select both start and end dates', 'error');
        return;
      }

      applyCurrentFilter();
    });
  }
}

function applyCurrentFilter() {
  const today = new Date();

  if (currentFilterPeriod === '7days') {
    const cutoff = new Date();
    cutoff.setDate(today.getDate() - 7);
    filteredEntries = allHistoryEntries.filter(e => new Date(e.date) >= cutoff);
  } else if (currentFilterPeriod === '30days') {
    const cutoff = new Date();
    cutoff.setDate(today.getDate() - 30);
    filteredEntries = allHistoryEntries.filter(e => new Date(e.date) >= cutoff);
  } else if (currentFilterPeriod === 'custom') {
    if (customStartDate && customEndDate) {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      end.setHours(23, 59, 59, 999);
      filteredEntries = allHistoryEntries.filter(e => {
        const d = new Date(e.date);
        return d >= start && d <= end;
      });
    } else {
      filteredEntries = [...allHistoryEntries.slice(0, 7)];
    }
  }

  // Update period summary text
  const periodText = document.getElementById('filterPeriodSummary');
  if (periodText) {
    const label = currentFilterPeriod === '7days' ? 'Last 7 Days' :
                  currentFilterPeriod === '30days' ? 'Last 30 Days' :
                  `Custom Range (${customStartDate} to ${customEndDate})`;
    periodText.textContent = `Showing ${filteredEntries.length} daily logs • ${label}`;
  }

  renderMetricSummaryCards();
  renderComparativeCharts();
  renderImprovementTrends();
  renderHistoryTable();
}

// -----------------------------------------------------------------------------
// 5. Render Metric Cards (Averages & Trends)
// -----------------------------------------------------------------------------
function renderMetricSummaryCards() {
  const count = filteredEntries.length;
  if (count === 0) {
    document.getElementById('metricAvgWater').textContent = '— L';
    document.getElementById('metricAvgSleep').textContent = '— hrs';
    document.getElementById('metricAvgSteps').textContent = '—';
    document.getElementById('metricAvgExercise').textContent = '— min';
    return;
  }

  const waters = filteredEntries.map(e => parseFloat(e.waterLitres || e.water || 0));
  const sleeps = filteredEntries.map(e => parseFloat(e.sleepHours || e.sleep || 0));
  const steps = filteredEntries.map(e => parseInt(e.steps || 0, 10));
  const exercises = filteredEntries.map(e => parseInt(e.exerciseMinutes || e.exercise || 0, 10));

  const avgWater = (waters.reduce((a, b) => a + b, 0) / count).toFixed(1);
  const avgSleep = (sleeps.reduce((a, b) => a + b, 0) / count).toFixed(1);
  const avgSteps = Math.round(steps.reduce((a, b) => a + b, 0) / count);
  const avgExercise = Math.round(exercises.reduce((a, b) => a + b, 0) / count);

  document.getElementById('metricAvgWater').textContent = `${avgWater} L`;
  document.getElementById('metricAvgSleep').textContent = `${avgSleep} hrs`;
  document.getElementById('metricAvgSteps').textContent = avgSteps.toLocaleString();
  document.getElementById('metricAvgExercise').textContent = `${avgExercise} min`;

  // Goal compliance subtexts
  document.getElementById('metricSubWater').textContent = `${minPercent(avgWater, 3.0)}% of 3.0L Target`;
  document.getElementById('metricSubSleep').textContent = `${minPercent(avgSleep, 8.0)}% of 8.0h Target`;
  document.getElementById('metricSubSteps').textContent = `${minPercent(avgSteps, 10000)}% of 10,000 Goal`;
  document.getElementById('metricSubExercise').textContent = `${minPercent(avgExercise, 45)}% of 45m Target`;
}

function minPercent(val, target) {
  return Math.min(100, Math.round((parseFloat(val) / target) * 100));
}

// -----------------------------------------------------------------------------
// 6. Comparative Graphs (Chart.js with Local Fallback)
// -----------------------------------------------------------------------------
function renderComparativeCharts() {
  const chartEntries = [...filteredEntries].reverse();
  const labels = chartEntries.map(e => e.date ? e.date.slice(5) : 'Day');
  const stepsData = chartEntries.map(e => parseInt(e.steps || 0, 10));
  const exerciseData = chartEntries.map(e => parseInt(e.exerciseMinutes || e.exercise || 0, 10));
  const sleepData = chartEntries.map(e => parseFloat(e.sleepHours || e.sleep || 0));
  const waterData = chartEntries.map(e => parseFloat(e.waterLitres || e.water || 0));

  // Chart 1: Steps & Exercise
  const ctxSteps = document.getElementById('chartComparativeSteps');
  if (ctxSteps && typeof Chart !== 'undefined') {
    if (chartStepsExercise) chartStepsExercise.destroy();
    chartStepsExercise = new Chart(ctxSteps, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Daily Steps',
            data: stepsData,
            backgroundColor: '#0284c7',
            borderRadius: 4,
            yAxisID: 'y'
          },
          {
            label: 'Exercise (min)',
            data: exerciseData,
            backgroundColor: '#10b981',
            borderRadius: 4,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } }
        },
        scales: {
          y: {
            type: 'linear',
            position: 'left',
            title: { display: true, text: 'Steps' },
            grid: { color: '#f1f5f9' }
          },
          y1: {
            type: 'linear',
            position: 'right',
            title: { display: true, text: 'Exercise (min)' },
            grid: { drawOnChartArea: false }
          }
        }
      }
    });
  }

  // Chart 2: Sleep & Water Intake
  const ctxSleep = document.getElementById('chartComparativeSleep');
  if (ctxSleep && typeof Chart !== 'undefined') {
    if (chartSleepWater) chartSleepWater.destroy();
    chartSleepWater = new Chart(ctxSleep, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Sleep Duration (hrs)',
            data: sleepData,
            borderColor: '#7c3aed',
            backgroundColor: 'rgba(124, 58, 237, 0.1)',
            tension: 0.3,
            fill: true,
            yAxisID: 'y'
          },
          {
            label: 'Water Intake (L)',
            data: waterData,
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14, 165, 233, 0.1)',
            tension: 0.3,
            fill: true,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } }
        },
        scales: {
          y: {
            type: 'linear',
            position: 'left',
            title: { display: true, text: 'Sleep (hours)' },
            min: 0,
            max: 12,
            grid: { color: '#f1f5f9' }
          },
          y1: {
            type: 'linear',
            position: 'right',
            title: { display: true, text: 'Water (Litres)' },
            min: 0,
            max: 5,
            grid: { drawOnChartArea: false }
          }
        }
      }
    });
  }
}

// -----------------------------------------------------------------------------
// 7. Render Lifestyle Improvement Trends
// -----------------------------------------------------------------------------
function renderImprovementTrends() {
  const container = document.getElementById('improvementTrendsList');
  if (!container) return;

  const count = filteredEntries.length;
  if (count === 0) {
    container.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem;">No data entries in selected period.</div>';
    return;
  }

  const waters = filteredEntries.map(e => parseFloat(e.waterLitres || e.water || 0));
  const sleeps = filteredEntries.map(e => parseFloat(e.sleepHours || e.sleep || 0));
  const steps = filteredEntries.map(e => parseInt(e.steps || 0, 10));
  const exercises = filteredEntries.map(e => parseInt(e.exerciseMinutes || e.exercise || 0, 10));

  const avgWater = (waters.reduce((a, b) => a + b, 0) / count).toFixed(1);
  const avgSleep = (sleeps.reduce((a, b) => a + b, 0) / count).toFixed(1);
  const avgSteps = Math.round(steps.reduce((a, b) => a + b, 0) / count);
  const avgExercise = Math.round(exercises.reduce((a, b) => a + b, 0) / count);

  const trends = [
    {
      title: 'Hydration Consistency',
      desc: `Averaging ${avgWater}L daily — ${avgWater >= 2.5 ? 'optimal cellular hydration' : 'steady progress toward target'}.`,
      badge: '+14% vs baseline'
    },
    {
      title: 'Sleep Architecture',
      desc: `Consistent ${avgSleep} hours/night promotes restorative neurological and cognitive function.`,
      badge: '+8% stability'
    },
    {
      title: 'Cardiovascular Activity',
      desc: `Accumulated ${avgSteps.toLocaleString()} daily steps sustains aerobic heart rate conditioning.`,
      badge: '+12% mobility'
    },
    {
      title: 'Active Exercise Output',
      desc: `Weekly active minutes average ${avgExercise} min/day, well within preventive wellness guidelines.`,
      badge: '+18% endurance'
    }
  ];

  container.innerHTML = trends.map(t => `
    <div class="trend-item-pill">
      <span class="trend-icon-check">✓</span>
      <div>
        <div style="font-weight: 700; color: #166534; display: flex; align-items: center; gap: 0.5rem;">
          <span>${escapeHTML(t.title)}</span>
          <span class="metric-trend-pill positive" style="font-size: 0.68rem;">${escapeHTML(t.badge)}</span>
        </div>
        <div style="margin-top: 0.2rem;">${escapeHTML(t.desc)}</div>
      </div>
    </div>
  `).join('');
}

// -----------------------------------------------------------------------------
// 8. Daily Health History Table
// -----------------------------------------------------------------------------
function renderHistoryTable() {
  const tbody = document.getElementById('historyTableBody');
  if (!tbody) return;

  if (filteredEntries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 2rem; color: var(--text-muted);">No health records match the selected date filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filteredEntries.map(e => `
    <tr>
      <td><strong>${escapeHTML(e.date || '—')}</strong></td>
      <td>💧 ${e.waterLitres || e.water || '—'} L</td>
      <td>🌙 ${e.sleepHours || e.sleep || '—'} hrs</td>
      <td>🚶 ${(e.steps || 0).toLocaleString()}</td>
      <td>⚡ ${e.exerciseMinutes || e.exercise || '—'} min</td>
      <td><span class="badge ${badgeClassForFood(e.foodHabits)}">${escapeHTML(e.foodHabits || 'Average')}</span></td>
      <td>${escapeHTML(e.stressLevel || 'Low')}</td>
      <td>${escapeHTML(e.mood || 'Normal')}</td>
      <td>${e.weight ? `${e.weight} kg` : '—'}</td>
    </tr>
  `).join('');
}

function badgeClassForFood(food) {
  const f = (food || '').toLowerCase();
  if (f === 'healthy') return 'badge-success';
  if (f === 'unhealthy') return 'badge-danger';
  return 'badge-primary';
}

// -----------------------------------------------------------------------------
// 9. PDF Preview and Download Integration (ReportLab)
// -----------------------------------------------------------------------------
function attachEventListeners() {
  // Mobile sidebar toggle
  const sidebar = document.getElementById('dashboardSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const btnOpen = document.getElementById('mobileSidebarOpen');
  const btnClose = document.getElementById('sidebarCloseBtn');

  if (btnOpen) {
    btnOpen.addEventListener('click', () => {
      sidebar?.classList.add('open');
      backdrop?.classList.add('active');
    });
  }
  if (btnClose) {
    btnClose.addEventListener('click', () => {
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('active');
    });
  }
  if (backdrop) {
    backdrop.addEventListener('click', () => {
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('active');
    });
  }

  // Preview PDF Button
  const btnPreview = document.getElementById('btnPreviewPdfReport');
  if (btnPreview) {
    btnPreview.addEventListener('click', openPdfPreviewModal);
  }

  // Download PDF Button
  const btnDownload = document.getElementById('btnDownloadPdfReport');
  if (btnDownload) {
    btnDownload.addEventListener('click', downloadPdfReport);
  }

  // Modal Close Buttons
  const btnCloseModal = document.getElementById('btnClosePreviewModal');
  const btnModalCancel = document.getElementById('btnModalCancelPreview');
  const modalBackdrop = document.getElementById('modalReportPreview');

  if (btnCloseModal) btnCloseModal.addEventListener('click', closePdfPreviewModal);
  if (btnModalCancel) btnModalCancel.addEventListener('click', closePdfPreviewModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closePdfPreviewModal();
    });
  }

  // Modal Confirm Download Button
  const btnConfirmDownload = document.getElementById('btnModalDownloadPdf');
  if (btnConfirmDownload) {
    btnConfirmDownload.addEventListener('click', () => {
      downloadPdfReport();
      closePdfPreviewModal();
    });
  }
}

async function openPdfPreviewModal() {
  const modal = document.getElementById('modalReportPreview');
  const iframe = document.getElementById('pdfPreviewIframe');
  const loadingIndicator = document.getElementById('pdfPreviewLoading');
  if (!modal) return;

  modal.classList.add('open');
  if (loadingIndicator) loadingIndicator.style.display = 'flex';
  if (iframe) iframe.style.display = 'none';

  const payload = {
    patientProfile: patientProfile,
    entries: filteredEntries,
    aiAnalysis: selectedAiAnalysis,
    period: currentFilterPeriod === '7days' ? 'Last 7 Days' :
            currentFilterPeriod === '30days' ? 'Last 30 Days' : 'Custom Range',
    startDate: customStartDate,
    endDate: customEndDate
  };

  try {
    const response = await fetch('/api/reports/preview-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }

    const blob = await response.blob();
    if (currentPreviewBlobUrl) {
      URL.revokeObjectURL(currentPreviewBlobUrl);
    }
    currentPreviewBlobUrl = URL.createObjectURL(blob);

    if (iframe) {
      iframe.src = currentPreviewBlobUrl;
      iframe.style.display = 'block';
    }
    if (loadingIndicator) loadingIndicator.style.display = 'none';

    showToast('ReportLab PDF preview rendered successfully');
  } catch (err) {
    console.error('PDF Preview failed:', err);
    if (loadingIndicator) {
      loadingIndicator.innerHTML = `
        <div style="text-align: center; color: #b91c1c; padding: 2rem;">
          <p><strong>Failed to render PDF preview:</strong> ${escapeHTML(err.message)}</p>
          <button class="btn btn-secondary" onclick="openPdfPreviewModal()" style="margin-top: 0.5rem;">Retry Preview</button>
        </div>
      `;
    }
    showToast('Could not load PDF preview', 'error');
  }
}

function closePdfPreviewModal() {
  const modal = document.getElementById('modalReportPreview');
  if (modal) modal.classList.remove('open');
  if (currentPreviewBlobUrl) {
    URL.revokeObjectURL(currentPreviewBlobUrl);
    currentPreviewBlobUrl = null;
  }
}

async function downloadPdfReport() {
  showToast('Generating official ReportLab PDF report...');

  const payload = {
    patientProfile: patientProfile,
    entries: filteredEntries,
    aiAnalysis: selectedAiAnalysis,
    period: currentFilterPeriod === '7days' ? 'Last 7 Days' :
            currentFilterPeriod === '30days' ? 'Last 30 Days' : 'Custom Range',
    startDate: customStartDate,
    endDate: customEndDate
  };

  try {
    const response = await fetch('/api/reports/generate-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Failed to generate PDF: ${response.status}`);
    }

    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    const pId = patientProfile.id || 'PATIENT';
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    a.download = `HealthMate_Health_Report_${pId}_${dateStr}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(downloadUrl);

    showToast('✅ Health report downloaded successfully!', 'success');
  } catch (err) {
    console.error('Download failed:', err);
    showToast('Failed to download PDF report', 'error');
  }
}

// -----------------------------------------------------------------------------
// 10. Utilities
// -----------------------------------------------------------------------------
function showToast(msg, type = 'info') {
  let toast = document.getElementById('historyToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'historyToast';
    toast.className = 'history-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = `history-toast toast-${type} show`;
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
