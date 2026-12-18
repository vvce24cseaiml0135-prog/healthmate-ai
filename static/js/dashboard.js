/**
 * HealthMate AI – Comprehensive Patient Health Dashboard Logic
 * 
 * Features:
 * 1. Reads registered patient profile from localStorage / sessionStorage.
 * 2. Displays patient's registered name in welcome message.
 * 3. Populates patient profile card with real entered demographics.
 * 4. Manages Today's Health Overview (Water, Sleep, Steps, Exercise, Weight).
 * 5. Visualizes 7-day retrospective health progress with interactive SVG charts.
 * 6. Handles 5 Quick Actions (Log Data, AI Analysis, Reports, Find Doctor, Appointments).
 * 7. Implements 8 Sidebar navigation links with active tracking and smooth scrolling.
 * 8. Surfaces tailored Daily Wellness Tips with evidence-based guidance.
 * 9. Manages modals and profile synchronization.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Load Registered Patient Profile
  const patientProfile = await loadPatientProfile();

  // 2. Load or Initialize Today's Health Data
  const todayHealthData = await loadTodayHealthData();

  // 3. Format and Display Current Date
  initDateDisplay();

  // 4. Render Patient Profile in UI
  renderPatientProfile(patientProfile);

  // 5. Render Today's Health Overview Cards (Requirement 3)
  renderTodayHealthCards(todayHealthData);

  // 6. Render Weekly Health Progress Charts (Requirement 4)
  initWeeklyCharts(patientProfile.isDemo);

  // 7. Render Tailored Daily Wellness Tip (Requirement 7)
  initWellnessTip(patientProfile.primaryConcern);

  // 8. Render AI Clinical Recommendations (Baseline Protocol)
  renderAIRecommendations(patientProfile.primaryConcern);

  // 9. Initialize Interactive Modals & Quick Action Buttons (Requirement 5)
  initQuickActionsAndModals(patientProfile, todayHealthData);

  // 10. Initialize Sidebar Navigation (Requirement 6)
  initSidebarNavigation();

  // 11. Initialize Doctor Booking & Appointments
  initDoctorConsultations();

  // 12. Initialize AI Wellness Query Widget
  initAIQueryWidget(patientProfile);

  // 13. Initialize Weekly Health Lifestyle Comparison (Feature 2)
  loadWeeklyComparison(patientProfile.isDemo);
  window.addEventListener('healthmate:languageChanged', () => {
    renderPatientProfile(patientProfile);
    renderTodayHealthCards(todayHealthData);
    initWellnessTip(patientProfile.primaryConcern);
    renderAIRecommendations(patientProfile.primaryConcern);
    initWeeklyCharts(patientProfile.isDemo);
    loadWeeklyComparison(patientProfile.isDemo);
    const aiModal = document.getElementById('modalAIStatus');
    if (aiModal && aiModal.classList.contains('open')) loadAIProviderStatus();
  });
});

/**
 * -----------------------------------------------------------------------------
 * 1. Load Patient Profile from Browser Storage
 * -----------------------------------------------------------------------------
 */
async function loadPatientProfile() {
  try {
    const response = await fetch('/api/patient/profile', { credentials: 'same-origin' });
    const result = await response.json();
    if (!response.ok || !result.success || result.role !== 'patient' || !result.profile) {
      throw new Error(result.message || 'Patient profile could not be loaded.');
    }
    return {
      ...result.profile,
      isDemo: result.profile.isDemo === true || result.profile.id === 'HM-DEMO01'
    };
  } catch (err) {
    console.error('Patient profile could not be loaded:', err);
    showDashboardError('profileLoadError');
  }

  return {
    fullName: '',
    age: null,
    sex: '',
    primaryConcern: '',
    location: '',
    email: '',
    id: '',
    isDemo: true
  };
}

/**
 * -----------------------------------------------------------------------------
 * 2. Load Today's Health Data
 * -----------------------------------------------------------------------------
 */
async function loadTodayHealthData() {
  const defaultData = {
    water: null,
    waterGoal: 3.0,
    sleep: null,
    sleepGoal: 8.0,
    steps: null,
    stepsGoal: 10000,
    exercise: null,
    exerciseGoal: 60,
    weight: null,
    isUserLogged: false,
    loggedAt: null
  };

  try {
    const response = await fetch('/api/health/today', { credentials: 'same-origin' });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Health data could not be loaded.');
    }
    if (result.isDemo || !result.data) return defaultData;
    return { ...defaultData, ...result.data, isUserLogged: true };
  } catch (e) {
    console.error('Health data could not be loaded:', e);
    showDashboardError('healthLoadError');
  }

  return defaultData;
}

function showDashboardError(key) {
  const notice = document.getElementById('dashboardErrorNotice');
  if (!notice) return;
  notice.hidden = false;
  notice.setAttribute('data-i18n', key);
  notice.textContent = window.HealthMateI18n
    ? window.HealthMateI18n.t(key)
    : 'Some dashboard information could not be loaded. Please refresh and try again.';
}

/**
 * -----------------------------------------------------------------------------
 * 3. Date Formatting
 * -----------------------------------------------------------------------------
 */
function initDateDisplay() {
  const dateText = document.getElementById('topbarDateText');
  if (dateText) {
    const now = new Date();
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    const locale = window.HealthMateI18n && window.HealthMateI18n.getLanguage() === 'kn' ? 'kn-IN' : 'en-IN';
    dateText.textContent = now.toLocaleDateString(locale, options);
  }
}

/**
 * -----------------------------------------------------------------------------
 * 4. Render Patient Profile (Requirements 1 & 2)
 * -----------------------------------------------------------------------------
 */
function renderPatientProfile(profile) {
  const t = (key) => window.HealthMateI18n ? window.HealthMateI18n.t(key) : key;
  const displayName = profile.fullName || t('profileUnavailable');

  // Update Patient Name Displays across dashboard
  const nameDisplays = document.querySelectorAll('.dynamic-patient-name');
  nameDisplays.forEach(el => {
    el.textContent = displayName;
  });

  // Welcome message with registered name
  const welcomeTitle = document.getElementById('welcomePatientName');
  if (welcomeTitle) welcomeTitle.textContent = displayName;

  // Avatar Initials
  const avatarDisplays = document.querySelectorAll('.dynamic-avatar-initial');
  const initials = (profile.fullName || '')
    .split(' ')
    .filter(n => n.length > 0)
    .map(n => n[0].toUpperCase())
    .slice(0, 2)
    .join('') || '—';
  avatarDisplays.forEach(el => {
    el.textContent = initials;
  });

  // Profile Card Demographic Fields
  const cardName = document.getElementById('profileCardName');
  if (cardName) cardName.textContent = displayName;

  const cardAge = document.getElementById('profileCardAge');
  if (cardAge) cardAge.textContent = profile.age ? `${profile.age} ${t('yearsAbbrev')}` : t('notAvailable');

  const cardSex = document.getElementById('profileCardSex');
  if (cardSex) cardSex.textContent = profile.sex || t('notAvailable');

  const cardLocation = document.getElementById('profileCardLocation');
  if (cardLocation) cardLocation.textContent = profile.location || t('notAvailable');

  const cardConcern = document.getElementById('profileCardConcern');
  if (cardConcern) cardConcern.textContent = profile.primaryConcern || t('notAvailable');

  const cardId = document.getElementById('profileCardId');
  if (cardId) cardId.textContent = profile.id || t('notAvailable');

  const cardEmail = document.getElementById('profileCardEmail');
  if (cardEmail) cardEmail.textContent = profile.email || t('notAvailable');

  const sidebarUserId = document.getElementById('sidebarUserId');
  if (sidebarUserId) sidebarUserId.textContent = profile.id ? `${t('patientId')}: ${profile.id}` : '';

  // Pre-fill Edit Profile Form
  const editFullName = document.getElementById('editFullName');
  if (editFullName) editFullName.value = profile.fullName || '';

  const editAge = document.getElementById('editAge');
  if (editAge) editAge.value = profile.age || '';

  const editSex = document.getElementById('editSex');
  if (editSex && profile.sex) editSex.value = profile.sex;

  const editPrimaryConcern = document.getElementById('editPrimaryConcern');
  if (editPrimaryConcern && profile.primaryConcern) editPrimaryConcern.value = profile.primaryConcern;

  const editLocation = document.getElementById('editLocation');
  if (editLocation) editLocation.value = profile.location || '';

  const editEmail = document.getElementById('editEmail');
  if (editEmail) editEmail.value = profile.email || '';

  // Update status badge on profile card
  const profileStatusBadge = document.getElementById('profileStatusBadge');
  if (profileStatusBadge) {
    profileStatusBadge.textContent = profile.isDemo ? t('demoProfileLabel') : t('verifiedPatient');
    if (profile.isDemo) {
      profileStatusBadge.className = 'badge';
      profileStatusBadge.style.background = '#eff6ff';
      profileStatusBadge.style.color = '#1d4ed8';
    } else {
      profileStatusBadge.className = 'badge badge-primary';
    }
  }

  // Update modal displays
  const modalConcernDisplay = document.getElementById('modalConcernDisplay');
  if (modalConcernDisplay) modalConcernDisplay.textContent = profile.primaryConcern || t('notAvailable');

  const reportMeta = document.getElementById('reportMetaInfo');
  if (reportMeta) {
    reportMeta.textContent = `${t('age')}: ${profile.age || t('notAvailable')} • ${t('sex')}: ${profile.sex || t('notAvailable')} • ${t('location')}: ${profile.location || t('notAvailable')} • ${t('primaryConcern')}: ${profile.primaryConcern || t('notAvailable')}`;
  }
}

/**
 * -----------------------------------------------------------------------------
 * 5. Render Today's Health Overview (5 Cards) (Requirement 3)
 * -----------------------------------------------------------------------------
 */
function renderTodayHealthCards(data) {
  const t = (key) => window.HealthMateI18n ? window.HealthMateI18n.t(key) : key;
  if (!data.isUserLogged) {
    ['valWater', 'valSleep', 'valSteps', 'valExercise', 'valWeight'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '—';
    });
    ['statusWater', 'statusSleep', 'statusSteps', 'statusExercise', 'statusWeight'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = t('noDataRecorded');
    });
    ['barWater', 'barSleep', 'barSteps', 'barExercise', 'barWeight'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.width = '0%';
    });
    ['badgeWater', 'badgeSleep', 'badgeSteps', 'badgeExercise', 'badgeWeight'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
    const emptyBadge = document.getElementById('overviewDemoBadge');
    if (emptyBadge) {
      emptyBadge.hidden = false;
      emptyBadge.innerHTML = `<span class="demo-dot"></span> ${escapeHTML(t('noDataRecorded'))}`;
    }
    const weightText = document.getElementById('weightBmiText');
    if (weightText) weightText.textContent = t('weightNotRecorded');
    ['inputModalWater', 'inputModalSleep', 'inputModalSteps', 'inputModalExercise', 'inputModalWeight'].forEach(id => {
      const input = document.getElementById(id);
      if (input) input.value = '';
    });
    ['modalWaterDisplay', 'modalSleepDisplay', 'modalStepsDisplay'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '—';
    });
    return;
  }

  // 1. Water Intake
  const valWater = document.getElementById('valWater');
  if (valWater) valWater.textContent = Number(data.water).toFixed(1);

  const barWater = document.getElementById('barWater');
  const pctWater = Math.min(100, Math.round((data.water / (data.waterGoal || 3.0)) * 100));
  if (barWater) barWater.style.width = `${pctWater}%`;

  const statusWater = document.getElementById('statusWater');
  if (statusWater) statusWater.textContent = `${pctWater}% ${t('goalReached')}`;

  // 2. Sleep Duration
  const valSleep = document.getElementById('valSleep');
  if (valSleep) valSleep.textContent = Number(data.sleep).toFixed(1);

  const barSleep = document.getElementById('barSleep');
  const pctSleep = Math.min(100, Math.round((data.sleep / (data.sleepGoal || 8.0)) * 100));
  if (barSleep) barSleep.style.width = `${pctSleep}%`;

  const statusSleep = document.getElementById('statusSleep');
  if (statusSleep) {
    statusSleep.textContent = data.sleep >= 7 ? t('sleepGoalReached') : t('sleepGoalNotReached');
  }

  // 3. Daily Steps
  const valSteps = document.getElementById('valSteps');
  if (valSteps) valSteps.textContent = Number(data.steps).toLocaleString();

  const barSteps = document.getElementById('barSteps');
  const pctSteps = Math.min(100, Math.round((data.steps / (data.stepsGoal || 10000)) * 100));
  if (barSteps) barSteps.style.width = `${pctSteps}%`;

  const statusSteps = document.getElementById('statusSteps');
  if (statusSteps) statusSteps.textContent = `${pctSteps}% ${t('goalReached')}`;

  // 4. Exercise Duration
  const valExercise = document.getElementById('valExercise');
  if (valExercise) valExercise.textContent = Math.round(data.exercise);

  const barExercise = document.getElementById('barExercise');
  const pctExercise = Math.min(100, Math.round((data.exercise / (data.exerciseGoal || 60)) * 100));
  if (barExercise) barExercise.style.width = `${pctExercise}%`;

  const statusExercise = document.getElementById('statusExercise');
  if (statusExercise) statusExercise.textContent = `${pctExercise}% ${t('goalReached')}`;

  // 5. Weight (if entered)
  const valWeight = document.getElementById('valWeight');
  const barWeight = document.getElementById('barWeight');
  const weightBmiText = document.getElementById('weightBmiText');
  const statusWeight = document.getElementById('statusWeight');

  if (data.weight && Number(data.weight) > 0) {
    if (valWeight) valWeight.textContent = Number(data.weight).toFixed(1);
    if (weightBmiText) weightBmiText.textContent = t('weightRecorded');
    if (barWeight) barWeight.style.width = '100%';
    if (statusWeight) statusWeight.textContent = t('loggedToday');
  } else {
    if (valWeight) valWeight.textContent = '--';
    if (weightBmiText) weightBmiText.textContent = t('weightNotRecorded');
    if (barWeight) barWeight.style.width = '0%';
    if (statusWeight) statusWeight.textContent = t('noDataRecorded');
  }

  // Demo Data Badges Handling
  const demoBadges = [
    document.getElementById('badgeWater'),
    document.getElementById('badgeSleep'),
    document.getElementById('badgeSteps'),
    document.getElementById('badgeExercise'),
    document.getElementById('badgeWeight')
  ];

  const overviewDemoBadge = document.getElementById('overviewDemoBadge');

  if (data.isUserLogged) {
    if (overviewDemoBadge) {
      overviewDemoBadge.className = 'demo-tag logged';
      overviewDemoBadge.hidden = false;
      overviewDemoBadge.innerHTML = `<span class="demo-dot"></span> ${escapeHTML(t('loggedToday'))}`;
    }
    demoBadges.forEach(b => {
      if (b) {
        b.className = 'demo-tag logged';
        b.hidden = false;
        b.innerHTML = `<span class="demo-dot"></span> ${escapeHTML(t('logged'))}`;
      }
    });
  } else {
    if (overviewDemoBadge) {
      overviewDemoBadge.className = 'demo-tag';
      overviewDemoBadge.hidden = false;
      overviewDemoBadge.innerHTML = `<span class="demo-dot"></span> ${escapeHTML(t('noDataRecorded'))}`;
    }
    demoBadges.forEach(b => {
      if (b) {
        b.className = 'demo-tag';
        b.hidden = true;
      }
    });
  }

  // Sync Input fields in modal
  const inputWater = document.getElementById('inputModalWater');
  if (inputWater) inputWater.value = data.water;

  const inputSleep = document.getElementById('inputModalSleep');
  if (inputSleep) inputSleep.value = data.sleep;

  const inputSteps = document.getElementById('inputModalSteps');
  if (inputSteps) inputSteps.value = data.steps;

  const inputExercise = document.getElementById('inputModalExercise');
  if (inputExercise) inputExercise.value = data.exercise;

  const inputWeight = document.getElementById('inputModalWeight');
  if (inputWeight) inputWeight.value = data.weight || '';

  // Update modal preview values
  const modalWaterDisplay = document.getElementById('modalWaterDisplay');
  if (modalWaterDisplay) modalWaterDisplay.textContent = `${data.water} L`;

  const modalSleepDisplay = document.getElementById('modalSleepDisplay');
  if (modalSleepDisplay) modalSleepDisplay.textContent = `${data.sleep} ${window.HealthMateI18n ? window.HealthMateI18n.t('hoursAbbrev') : 'hrs'}`;

  const modalStepsDisplay = document.getElementById('modalStepsDisplay');
  if (modalStepsDisplay) modalStepsDisplay.textContent = `${Number(data.steps).toLocaleString()} ${window.HealthMateI18n ? window.HealthMateI18n.t('stepsUnit') : 'steps'}`;
}

/**
 * -----------------------------------------------------------------------------
 * 6. Weekly Health Progress Charts (Requirement 4)
 * Interactive SVG Charts with zero external dependencies
 * -----------------------------------------------------------------------------
 */
const WEEKLY_DATA = {
  days: [],
  steps: [],
  exerciseMins: [],
  sleepHours: [],
  waterLiters: []
};

let currentChartTab = 'steps'; // 'steps' or 'sleep-water'
let chartIsDemo = false;

async function initWeeklyCharts(isDemo = false) {
  const tabSteps = document.getElementById('tabChartSteps');
  const tabSleepWater = document.getElementById('tabChartSleepWater');

  if (tabSteps && tabSleepWater && !tabSteps.dataset.chartListenerBound) {
    tabSteps.dataset.chartListenerBound = 'true';
    tabSleepWater.dataset.chartListenerBound = 'true';
    tabSteps.addEventListener('click', () => {
      currentChartTab = 'steps';
      tabSteps.classList.add('active');
      tabSteps.setAttribute('aria-selected', 'true');
      tabSleepWater.classList.remove('active');
      tabSleepWater.setAttribute('aria-selected', 'false');
      renderWeeklySVGChart();
    });

    tabSleepWater.addEventListener('click', () => {
      currentChartTab = 'sleep-water';
      tabSleepWater.classList.add('active');
      tabSleepWater.setAttribute('aria-selected', 'true');
      tabSteps.classList.remove('active');
      tabSteps.setAttribute('aria-selected', 'false');
      renderWeeklySVGChart();
    });
  }

  chartIsDemo = isDemo;
  if (isDemo) {
    WEEKLY_DATA.days.length = 0;
    WEEKLY_DATA.steps.length = 0;
    WEEKLY_DATA.exerciseMins.length = 0;
    WEEKLY_DATA.sleepHours.length = 0;
    WEEKLY_DATA.waterLiters.length = 0;
    ['pillAvgSteps', 'pillAvgSleep', 'pillAvgWater', 'pillTotalExercise'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '—';
    });
    renderWeeklySVGChart();
    return;
  }

  try {
    const response = await fetch('/api/tracker/entries', { credentials: 'same-origin' });
    const result = await response.json();
    if (!response.ok || !result.success || !Array.isArray(result.entries)) {
      throw new Error(result.message || 'Health history could not be loaded.');
    }

    const dailyEntries = new Map();
    result.entries.forEach(entry => {
      if (!entry.date) return;
      const daily = dailyEntries.get(entry.date) || { count: 0, steps: 0, exercise: 0, sleep: 0, water: 0 };
      daily.count += 1;
      daily.steps += Number(entry.steps) || 0;
      daily.exercise += Number(entry.exerciseMinutes) || 0;
      daily.sleep += Number(entry.sleepHours) || 0;
      daily.water += Number(entry.waterLitres) || 0;
      dailyEntries.set(entry.date, daily);
    });

    const entries = Array.from(dailyEntries.entries())
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .slice(-7);
    const locale = window.HealthMateI18n && window.HealthMateI18n.getLanguage() === 'kn' ? 'kn-IN' : 'en-IN';
    WEEKLY_DATA.days = entries.map(([date]) => {
      const day = new Date(`${date}T00:00:00`);
      return day.toLocaleDateString(locale, { weekday: 'short' });
    });
    WEEKLY_DATA.steps = entries.map(([, day]) => Math.round(day.steps / day.count));
    WEEKLY_DATA.exerciseMins = entries.map(([, day]) => Math.round(day.exercise / day.count));
    WEEKLY_DATA.sleepHours = entries.map(([, day]) => Number((day.sleep / day.count).toFixed(1)));
    WEEKLY_DATA.waterLiters = entries.map(([, day]) => Number((day.water / day.count).toFixed(1)));

    const average = values => values.length
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null;
    const stepsAverage = average(WEEKLY_DATA.steps);
    const sleepAverage = average(WEEKLY_DATA.sleepHours);
    const waterAverage = average(WEEKLY_DATA.waterLiters);
    const exerciseTotal = WEEKLY_DATA.exerciseMins.reduce((sum, value) => sum + value, 0);
    const pills = {
      pillAvgSteps: stepsAverage === null ? '—' : Math.round(stepsAverage).toLocaleString(locale),
      pillAvgSleep: sleepAverage === null ? '—' : `${sleepAverage.toFixed(1)} ${window.HealthMateI18n.t('hoursAbbrev')}`,
      pillAvgWater: waterAverage === null ? '—' : `${waterAverage.toFixed(1)} L`,
      pillTotalExercise: entries.length ? `${exerciseTotal} ${window.HealthMateI18n.t('minutesAbbrev')}` : '—'
    };
    Object.entries(pills).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
    renderWeeklySVGChart();
  } catch (error) {
    console.error('Health history chart data could not be loaded:', error);
    showDashboardError('healthHistoryLoadError');
    renderWeeklySVGChart();
  }
}

function renderWeeklySVGChart() {
  const container = document.getElementById('svgChartContainer');
  const tooltip = document.getElementById('chartTooltip');
  const legendLabel1 = document.getElementById('legendLabel1');
  const legendLabel2 = document.getElementById('legendLabel2');
  const chartLegend = document.getElementById('chartLegend');

  if (!container) return;
  if (!WEEKLY_DATA.days.length) {
    const emptyKey = chartIsDemo ? 'demoHealthDataHidden' : 'chartNoData';
    container.innerHTML = `<p class="chart-empty-state" data-i18n="${emptyKey}">${escapeHTML(window.HealthMateI18n ? window.HealthMateI18n.t(emptyKey) : 'No health history recorded yet.')}</p>`;
    if (chartLegend) chartLegend.hidden = true;
    if (tooltip) tooltip.style.opacity = '0';
    return;
  }
  if (chartLegend) chartLegend.hidden = false;

  const width = container.clientWidth || 700;
  const height = 240;
  const padLeft = 50;
  const padRight = 30;
  const padTop = 30;
  const padBottom = 35;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  if (currentChartTab === 'steps') {
    const t = (key) => window.HealthMateI18n ? window.HealthMateI18n.t(key) : key;
    if (legendLabel1) legendLabel1.textContent = t('vitalSteps');
    if (legendLabel2) legendLabel2.textContent = t('stepsGoal');

    const maxVal = 12000;
    const barWidth = Math.max(16, Math.min(42, Math.floor(chartW / 10)));
    const stepX = chartW / 7;

    // Build SVG Elements
    let svg = `<svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="overflow: visible;">`;

    // Horizontal Grid Lines
    [0, 3000, 6000, 9000, 12000].forEach(val => {
      const y = padTop + chartH - (val / maxVal) * chartH;
      svg += `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3" />
        <text x="${padLeft - 8}" y="${y + 4}" fill="#94a3b8" font-size="11" text-anchor="end" font-family="inherit">${val.toLocaleString()}</text>
      `;
    });

    // Target Line at 10,000 steps
    const targetY = padTop + chartH - (10000 / maxVal) * chartH;
    svg += `
      <line x1="${padLeft}" y1="${targetY}" x2="${width - padRight}" y2="${targetY}" stroke="#10b981" stroke-width="2" stroke-dasharray="5,5" />
    `;

    // Bars
    WEEKLY_DATA.days.forEach((day, i) => {
      const val = WEEKLY_DATA.steps[i];
      const barH = (val / maxVal) * chartH;
      const x = padLeft + i * stepX + (stepX - barWidth) / 2;
      const y = padTop + chartH - barH;
      const isToday = i === 6;

      const fill = isToday ? 'url(#blueGradient)' : '#38bdf8';

      svg += `
        <rect class="chart-bar" x="${x}" y="${y}" width="${barWidth}" height="${barH}" rx="6" fill="${fill}" 
          data-label="${day}: ${val.toLocaleString()} ${t('stepsUnit')}"
          style="cursor: pointer; transition: opacity 0.2s;" />
        <text x="${x + barWidth / 2}" y="${height - 12}" fill="${isToday ? '#0284c7' : '#64748b'}" font-size="12" font-weight="${isToday ? '700' : '500'}" text-anchor="middle" font-family="inherit">${day}</text>
      `;
    });

    // Linear Gradient Definition
    svg += `
      <defs>
        <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0284c7" />
          <stop offset="100%" stop-color="#0ea5e9" />
        </linearGradient>
      </defs>
    `;

    svg += `</svg>`;
    container.innerHTML = svg;

  } else {
    // Sleep & Hydration Chart
    const t = (key) => window.HealthMateI18n ? window.HealthMateI18n.t(key) : key;
    if (legendLabel1) legendLabel1.textContent = `${t('vitalSleep')} (${t('hoursAbbrev')})`;
    if (legendLabel2) legendLabel2.textContent = `${t('vitalWater')} (L)`;

    const maxVal = 10;
    const stepX = chartW / 7;
    const barWidth = Math.max(12, Math.min(28, Math.floor(chartW / 14)));

    let svg = `<svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="overflow: visible;">`;

    // Horizontal Grid Lines
    [0, 2.5, 5, 7.5, 10].forEach(val => {
      const y = padTop + chartH - (val / maxVal) * chartH;
      svg += `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3" />
        <text x="${padLeft - 8}" y="${y + 4}" fill="#94a3b8" font-size="11" text-anchor="end" font-family="inherit">${val}</text>
      `;
    });

    // Grouped Bars for Sleep (purple) and Water (blue)
    WEEKLY_DATA.days.forEach((day, i) => {
      const sleepVal = WEEKLY_DATA.sleepHours[i];
      const waterVal = WEEKLY_DATA.waterLiters[i];

      const sleepH = (sleepVal / maxVal) * chartH;
      const waterH = (waterVal / maxVal) * chartH;

      const groupCenter = padLeft + i * stepX + stepX / 2;
      const x1 = groupCenter - barWidth - 2;
      const y1 = padTop + chartH - sleepH;

      const x2 = groupCenter + 2;
      const y2 = padTop + chartH - waterH;

      svg += `
        <rect class="chart-bar" x="${x1}" y="${y1}" width="${barWidth}" height="${sleepH}" rx="4" fill="#8b5cf6" 
          data-label="${day} ${t('vitalSleep')}: ${sleepVal} ${t('hoursAbbrev')}" style="cursor: pointer;" />
        <rect class="chart-bar" x="${x2}" y="${y2}" width="${barWidth}" height="${waterH}" rx="4" fill="#0ea5e9" 
          data-label="${day} ${t('vitalWater')}: ${waterVal} L" style="cursor: pointer;" />
        <text x="${groupCenter}" y="${height - 12}" fill="#64748b" font-size="12" font-weight="600" text-anchor="middle" font-family="inherit">${day}</text>
      `;
    });

    svg += `</svg>`;
    container.innerHTML = svg;
  }

  // Attach hover tooltips
  const bars = container.querySelectorAll('.chart-bar');
  bars.forEach(bar => {
    bar.addEventListener('mouseenter', (e) => {
      if (!tooltip) return;
      const label = bar.getAttribute('data-label');
      tooltip.textContent = label;
      tooltip.style.opacity = '1';
      const rect = bar.getBoundingClientRect();
      const parentRect = container.getBoundingClientRect();
      tooltip.style.left = `${rect.left - parentRect.left + rect.width / 2}px`;
      tooltip.style.top = `${rect.top - parentRect.top}px`;
      bar.style.opacity = '0.8';
    });

    bar.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.style.opacity = '0';
      bar.style.opacity = '1';
    });
  });
}

/**
 * -----------------------------------------------------------------------------
 * 7. Daily Wellness Tip (Requirement 7)
 * Tailored evidence-based clinical recommendations
 * -----------------------------------------------------------------------------
 */
const WELLNESS_TIPS = {
  'Sleep Problems': [
    {
      category: 'Circadian Alignment',
      text: 'Expose your eyes to 10-15 minutes of outdoor sunlight within an hour of waking to set your biological clock and lower nighttime sleep latency.'
    },
    {
      category: 'Adenosine Architecture',
      text: 'Stop caffeine intake by 1:00 PM. Caffeine has an average 6-hour half-life that degrades deep delta-wave sleep cycles even if you fall asleep promptly.'
    },
    {
      category: 'Bedroom Temperature',
      text: 'Keep your bedroom ambient temperature between 65°F and 68°F (18°C-20°C). Your body requires core temperature reduction to initiate restorative REM sleep.'
    }
  ],
  'Stress Management': [
    {
      category: 'Vagus Nerve Reset',
      text: 'Use the physiological sigh (two consecutive nasal inhales followed by an extended mouth exhale) to quickly trigger parasympathetic calmness.'
    },
    {
      category: 'Cognitive Offloading',
      text: 'Conduct a 5-minute brain-dump journaling session before bed to externalize working memory loops and decrease nocturnal cortisol spikes.'
    },
    {
      category: 'Micro-Movements',
      text: 'Take a 3-minute walking break every 90 minutes. Gentle movement metabolizes stress hormones and replenishes prefrontal executive stamina.'
    }
  ],
  'Weight Management': [
    {
      category: 'Satiety Signaling',
      text: 'Prioritize 25-30g of protein in your first meal of the day. This reduces grehlin (hunger hormone) fluctuations and protects lean muscle tissue.'
    },
    {
      category: 'Hydration Preloading',
      text: 'Drink 500ml of water 20 minutes before meals to support digestion and foster mindful appetite recognition.'
    },
    {
      category: 'Daily NEAT Focus',
      text: 'Accumulate small physical movements throughout the day (taking stairs, pacing during calls) to elevate daily energy expenditure effortlessly.'
    }
  ],
  'General Wellness': [
    {
      category: 'Cellular Hydration',
      text: 'Drink a glass of water first thing in the morning with a pinch of mineral salt to replenish fluids lost overnight during respiration.'
    },
    {
      category: 'Plant Diversity',
      text: 'Target 30 diverse plant species per week across fruits, vegetables, nuts, and spices to support your gut microbiome and immune defense.'
    },
    {
      category: 'Restorative Movement',
      text: 'Even 20 minutes of daily Zone 2 walking reduces cardiovascular risk and enhances mitochondrial energy production.'
    }
  ],
  'Nutrition': [
    {
      category: 'Fiber Synergy',
      text: 'Pair simple carbohydrates with fiber or healthy fats to blunt rapid blood sugar spikes and maintain stable afternoon focus.'
    },
    {
      category: 'Micronutrient Balance',
      text: 'Ensure consistent dietary sources of magnesium and potassium (leafy greens, avocados) for muscular relaxation and electrolyte balance.'
    }
  ],
  'Physical Fitness': [
    {
      category: 'Cardiovascular Foundation',
      text: 'Aim for 150 minutes of moderate aerobic activity weekly to strengthen your myocardium and enhance stroke volume.'
    },
    {
      category: 'Joint Mobility',
      text: 'Spend 5 minutes mobilizing hips and ankles after prolonged sitting to protect lumbar spine integrity during daily tasks.'
    }
  ],
  'Other': [
    {
      category: 'Holistic Check-in',
      text: 'Track your daily water, sleep, and activity levels consistently. Consistent biometric tracking empowers meaningful doctor consultations.'
    }
  ]
};

const WELLNESS_TIPS_KN = {
  'Sleep Problems': [
    { category: 'ನಿದ್ರೆಯ ದಿನಚರಿ', text: 'ಪ್ರತಿದಿನ ಒಂದೇ ಸಮಯಕ್ಕೆ ಮಲಗುವ ಮತ್ತು ಎದ್ದೇಳುವ ಅಭ್ಯಾಸ ಬೆಳೆಸಿಕೊಳ್ಳಿ.' },
    { category: 'ಬೆಳಕಿನ ಅಭ್ಯಾಸ', text: 'ಬೆಳಿಗ್ಗೆ ಸ್ವಲ್ಪ ಸಮಯ ಹೊರಗೆ ಬೆಳಕಿನಲ್ಲಿ ಕಳೆಯಿರಿ ಮತ್ತು ರಾತ್ರಿ ಮಲಗುವ ಮೊದಲು ಪರದೆಯ ಬಳಕೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ.' },
    { category: 'ಶಾಂತ ವಿಶ್ರಾಂತಿ', text: 'ಮಲಗುವ ಮೊದಲು ಶಾಂತವಾದ ದಿನಚರಿಯನ್ನು ಅನುಸರಿಸಿ; ನಿದ್ರೆಯ ಸಮಸ್ಯೆ ಮುಂದುವರಿದರೆ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.' }
  ],
  'Stress Management': [
    { category: 'ಉಸಿರಾಟದ ವಿರಾಮ', text: 'ಕೆಲವು ನಿಮಿಷ ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ; ಇದು ಮನಸ್ಸನ್ನು ಶಾಂತಗೊಳಿಸಲು ಸಹಾಯ ಮಾಡಬಹುದು.' },
    { category: 'ಬರಹದ ಅಭ್ಯಾಸ', text: 'ದಿನದ ಕೊನೆಯಲ್ಲಿ ನಿಮ್ಮ ಆಲೋಚನೆಗಳನ್ನು ಬರೆಯುವುದರಿಂದ ಮನಸ್ಸಿಗೆ ವಿಶ್ರಾಂತಿ ಸಿಗಬಹುದು.' },
    { category: 'ಚಲನೆಯ ವಿರಾಮ', text: 'ಬಹಳ ಹೊತ್ತು ಕುಳಿತಿದ್ದರೆ ಸ್ವಲ್ಪ ನಡೆದು ಅಥವಾ ಹಗುರವಾಗಿ ಚಲಿಸಿ ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳಿ.' }
  ],
  'Weight Management': [
    { category: 'ಸಮತೋಲಿತ ಆಹಾರ', text: 'ವಿವಿಧ ಪೌಷ್ಟಿಕ ಆಹಾರಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ದೇಹದ ಹಸಿವಿನ ಸೂಚನೆಗಳನ್ನು ಗಮನಿಸಿ.' },
    { category: 'ನೀರಿನ ಸೇವನೆ', text: 'ದಿನವಿಡೀ ನಿಯಮಿತವಾಗಿ ನೀರು ಕುಡಿಯಿರಿ; ನಿಮ್ಮ ಅಗತ್ಯಕ್ಕೆ ತಕ್ಕ ಪ್ರಮಾಣವನ್ನು ಆರಿಸಿ.' },
    { category: 'ದೈನಂದಿನ ಚಲನೆ', text: 'ನಿಮ್ಮ ಸಾಮರ್ಥ್ಯಕ್ಕೆ ತಕ್ಕಂತೆ ದಿನನಿತ್ಯದ ಚಲನವಲನವನ್ನು ಹೆಚ್ಚಿಸಿಕೊಳ್ಳಿ.' }
  ],
  'General Wellness': [
    { category: 'ನೀರಿನ ಸೇವನೆ', text: 'ಬಾಯಾರಿಕೆಗೆ ಅನುಗುಣವಾಗಿ ದಿನವಿಡೀ ನೀರು ಕುಡಿಯುವ ಅಭ್ಯಾಸ ಬೆಳೆಸಿಕೊಳ್ಳಿ.' },
    { category: 'ಆಹಾರ ವೈವಿಧ್ಯ', text: 'ನಿಮ್ಮ ಊಟದಲ್ಲಿ ವಿವಿಧ ಹಣ್ಣುಗಳು, ತರಕಾರಿಗಳು ಮತ್ತು ಧಾನ್ಯಗಳನ್ನು ಸೇರಿಸಿ.' },
    { category: 'ಆರಾಮದಾಯಕ ಚಲನೆ', text: 'ನಿಮ್ಮ ದಿನಚರಿಯಲ್ಲಿ ನಿಮಗೆ ಅನುಕೂಲವಾದ ಹಗುರವಾದ ಚಲನವಲನಕ್ಕೆ ಸಮಯ ಮೀಸಲಿಡಿ.' }
  ],
  'Nutrition': [
    { category: 'ನಾರಿನಾಂಶದ ಆಹಾರ', text: 'ನಿಮ್ಮ ಆಹಾರದಲ್ಲಿ ತರಕಾರಿಗಳು, ಹಣ್ಣುಗಳು ಮತ್ತು ಧಾನ್ಯಗಳಂತಹ ನಾರಿನಾಂಶದ ಆಹಾರಗಳನ್ನು ಸೇರಿಸಿ.' },
    { category: 'ವೈವಿಧ್ಯಮಯ ಆಹಾರ', text: 'ವಿವಿಧ ಪೌಷ್ಟಿಕ ಆಹಾರಗಳನ್ನು ಸೇವಿಸಿ ಮತ್ತು ಆಹಾರ ಬದಲಾವಣೆಗಳ ಬಗ್ಗೆ ವೈದ್ಯರ ಸಲಹೆ ಪಡೆಯಿರಿ.' }
  ],
  'Physical Fitness': [
    { category: 'ನಿಯಮಿತ ಚಲನೆ', text: 'ನಿಮ್ಮ ಸಾಮರ್ಥ್ಯಕ್ಕೆ ತಕ್ಕಂತೆ ನಡೆಯುವುದು ಅಥವಾ ಹಗುರವಾದ ವ್ಯಾಯಾಮವನ್ನು ದಿನಚರಿಯಲ್ಲಿ ಸೇರಿಸಿ.' },
    { category: 'ಚಲನೆಯ ವಿರಾಮ', text: 'ಬಹಳ ಹೊತ್ತು ಕುಳಿತಿದ್ದರೆ ಎದ್ದು ಸ್ವಲ್ಪ ನಡೆಯಿರಿ ಅಥವಾ ದೇಹವನ್ನು ಹಿಗ್ಗಿಸಿ.' }
  ],
  'Other': [
    { category: 'ಆರೋಗ್ಯದ ಗಮನ', text: 'ನೀರಿನ ಸೇವನೆ, ನಿದ್ರೆ ಮತ್ತು ಚಟುವಟಿಕೆಯನ್ನು ದಾಖಲಿಸಿ; ಆರೋಗ್ಯದ ಕಾಳಜಿ ಮುಂದುವರಿದರೆ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.' }
  ]
};

let currentTipIndex = 0;

function initWellnessTip(primaryConcern) {
  const categoryEl = document.getElementById('tipCategory');
  const textEl = document.getElementById('tipTextBody');
  const btnNext = document.getElementById('btnNextTip');

  const tips = WELLNESS_TIPS[primaryConcern] || WELLNESS_TIPS['General Wellness'];
  const kannadaTips = WELLNESS_TIPS_KN[primaryConcern] || WELLNESS_TIPS_KN['General Wellness'];

  function showTip(idx) {
    const tip = tips[idx % tips.length];
    const language = window.HealthMateI18n ? window.HealthMateI18n.getLanguage() : 'en';
    const translatedTip = language === 'kn' ? kannadaTips[idx % kannadaTips.length] : tip;
    const prefix = window.HealthMateI18n ? window.HealthMateI18n.t('dailyWellnessTip') : 'Daily Wellness Tip';
    if (categoryEl) categoryEl.textContent = `${prefix} • ${translatedTip.category}`;
    if (textEl) textEl.textContent = `"${translatedTip.text}"`;
  }

  showTip(currentTipIndex);

  if (btnNext && !btnNext.dataset.tipListenerBound) {
    btnNext.dataset.tipListenerBound = 'true';
    btnNext.addEventListener('click', () => {
      currentTipIndex++;
      showTip(currentTipIndex);
      showToast(window.HealthMateI18n ? window.HealthMateI18n.t('newTipDisplayed') : 'New wellness tip displayed');
    });
  }
}

/**
 * -----------------------------------------------------------------------------
 * 8. Personalized AI Health Recommendations (Baseline Protocol)
 * -----------------------------------------------------------------------------
 */
const CONCERN_RECOMMENDATIONS = {
  'Sleep Problems': [
    {
      title: 'Circadian Light Timing Protocol',
      desc: 'Anchor your wake time across all 7 days. Aim for 15-20 minutes of outdoor natural sunlight within 1 hour of rising to regulate melatonin rhythm.',
      icon: '🌙'
    },
    {
      title: 'Digital Wind-Down Routine',
      desc: 'Limit blue-light screen exposure 90 minutes prior to sleep. Keep ambient bedroom temperature cool (65°F - 68°F) for optimal REM sleep.',
      icon: '📱'
    },
    {
      title: 'Adenosine & Stimulant Buffer',
      desc: 'Avoid caffeinated drinks after 1:00 PM to allow restful natural adenosine accumulation for effortless sleep onset.',
      icon: '☕'
    }
  ],
  'Stress Management': [
    {
      title: 'Vagal Tone & Diaphragmatic Breath',
      desc: 'Practice 4-7-8 breathing (inhale 4s, hold 7s, exhale 8s) twice daily to down-regulate sympathetic cortisol levels.',
      icon: '🧘'
    },
    {
      title: 'Micro-Recovery Breaks',
      desc: 'Take 5-minute mental detours every 90 minutes of focused screen time to prevent mental fatigue and autonomic overload.',
      icon: '🌿'
    },
    {
      title: 'Cortisol Buffering via Low-Impact Movement',
      desc: 'Engage in low-intensity steady-state walking in green spaces to metabolize circulating adrenaline without joint strain.',
      icon: '🚶'
    }
  ],
  'Weight Management': [
    {
      title: 'Protein-First Satiety Architecture',
      desc: 'Prioritize 25-30g of high-quality protein per meal to elevate peptide YY and preserve lean muscle mass during energy deficits.',
      icon: '🥗'
    },
    {
      title: 'Non-Exercise Activity (NEAT)',
      desc: 'Accumulate 8,000 to 10,000 steps distributed evenly throughout the day rather than relying solely on intense gym sessions.',
      icon: '⚡'
    },
    {
      title: 'Hydration Pre-Loading',
      desc: 'Drink 500ml of water 20 minutes before main meals to optimize gastrointestinal digestion and calibrate mindful satiety cues.',
      icon: '💧'
    }
  ],
  'General Wellness': [
    {
      title: 'Comprehensive Preventive Screenings',
      desc: 'Ensure your baseline annual panels (Lipid, HbA1c, Vitamin D3, and complete blood count) are up-to-date with your physician.',
      icon: '📋'
    },
    {
      title: 'Hydration & Electrolyte Balance',
      desc: 'Aim for 2.5 to 3.0 liters of fluid daily, supplemented with mineral electrolytes if engaging in outdoor exercise.',
      icon: '💧'
    },
    {
      title: 'Restorative Recovery Periods',
      desc: 'Target 7.5 to 8.5 hours of consistent sleep each night to enhance natural cellular repair and neuroplastic recovery.',
      icon: '🛡️'
    }
  ],
  'Nutrition': [
    {
      title: 'Microbiome Diversity Target',
      desc: 'Target 30 different plant-based foods (vegetables, grains, nuts, seeds, legumes) weekly to cultivate a resilient gut microbiome.',
      icon: '🥦'
    },
    {
      title: 'Glycemic Curve Flattening',
      desc: 'Pair carbohydrates with fiber, healthy fats, or proteins to flatten postprandial glucose spikes and sustain steady afternoon energy.',
      icon: '🥑'
    },
    {
      title: 'Micronutrient Fortification',
      desc: 'Assess Magnesium glycinate and Omega-3 fatty acid intake to support cellular membrane fluidity and mitochondrial production.',
      icon: '💊'
    }
  ],
  'Physical Fitness': [
    {
      title: 'Zone 2 Cardiovascular Aerobic Base',
      desc: 'Complete 150 minutes of weekly Zone 2 conversational-pace cardio to increase mitochondrial density and capillary bed perfusion.',
      icon: '🏃'
    },
    {
      title: 'Progressive Resistance Training',
      desc: 'Engage major muscle groups 2-3 times weekly with progressive overload to safeguard bone mineral density and insulin sensitivity.',
      icon: '🏋️'
    },
    {
      title: 'Mobility & Joint Decompression',
      desc: 'Incorporate 10 minutes of spinal articulation and hip mobility exercises post-workout to maintain injury-free biomechanics.',
      icon: '🧘'
    }
  ],
  'Other': [
    {
      title: 'Daily Symptom Tracking',
      desc: 'Record any recurring physical sensations, energy dips, or environmental triggers daily in HealthMate AI to prepare for clinical review.',
      icon: '📝'
    },
    {
      title: 'Physician Telehealth Consultation',
      desc: 'Connect with one of our board-certified telehealth physicians to review your specific health history in detail.',
      icon: '🩺'
    },
    {
      title: 'Core Wellness Consistency',
      desc: 'Focus on sleep consistency, balanced whole food nutrition, and gentle daily mobility while awaiting your physician consultation.',
      icon: '✨'
    }
  ]
};

function renderAIRecommendations(concern) {
  const container = document.getElementById('aiRecommendationsList');
  if (!container) return;

  const recs = CONCERN_RECOMMENDATIONS[concern] || CONCERN_RECOMMENDATIONS['General Wellness'];
  
  container.innerHTML = recs.map(item => `
    <div class="rec-item">
      <div class="rec-icon" aria-hidden="true">${item.icon}</div>
      <div class="rec-content">
        <h4>${escapeHTML(item.title)}</h4>
        <p>${escapeHTML(item.desc)}</p>
      </div>
    </div>
  `).join('');
}

/**
 * -----------------------------------------------------------------------------
 * 9. Quick Action Buttons & Interactive Modals (Requirement 5)
 * -----------------------------------------------------------------------------
 */
function initQuickActionsAndModals(patientProfile, todayHealthData) {
  // Modal IDs
  const modalEnterData = document.getElementById('modalEnterData');
  const modalAIStatus = document.getElementById('modalAIStatus');
  const modalReports = document.getElementById('modalReports');
  const modalAppointments = document.getElementById('modalAppointments');
  const modalProfile = document.getElementById('modalProfile');
  const modalLogout = document.getElementById('modalLogout');

  // Generic modal close buttons
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-close-modal');
      closeModal(modalId);
    });
  });

  // Close modals on clicking backdrop
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove('open');
      }
    });
  });

  // Action 1: Enter Today's Health Data
  const btnActionEnterData = document.getElementById('btnActionEnterData');
  const btnHeroEnterData = document.getElementById('btnHeroEnterData');
  const healthCards = [
    document.getElementById('cardWater'),
    document.getElementById('cardSleep'),
    document.getElementById('cardSteps'),
    document.getElementById('cardExercise'),
    document.getElementById('cardWeight')
  ];

  const openHealthDataModal = () => openModal('modalEnterData');

  if (btnActionEnterData) btnActionEnterData.addEventListener('click', openHealthDataModal);
  if (btnHeroEnterData) btnHeroEnterData.addEventListener('click', openHealthDataModal);
  healthCards.forEach(card => {
    if (card) card.addEventListener('click', openHealthDataModal);
  });

  // Form Submission for Health Data
  const formHealthData = document.getElementById('formHealthData');
  if (formHealthData) {
    formHealthData.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newData = {
        water: Number(document.getElementById('inputModalWater').value),
        sleep: Number(document.getElementById('inputModalSleep').value),
        steps: Number(document.getElementById('inputModalSteps').value),
        exercise: Number(document.getElementById('inputModalExercise').value),
        weight: Number(document.getElementById('inputModalWeight').value) || 0
      };

      try {
        const response = await fetch('/api/health/today', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newData)
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Health data could not be saved.');
        }

        Object.assign(todayHealthData, newData, { isUserLogged: true, loggedAt: result.recordedAt });
        renderTodayHealthCards(todayHealthData);
        closeModal('modalEnterData');
        showToast(window.HealthMateI18n ? window.HealthMateI18n.t('healthDataSaved') : 'Health data saved.');
      } catch (error) {
        console.error('Health data could not be saved:', error);
        showToast(window.HealthMateI18n ? window.HealthMateI18n.t('healthDataSaveError') : 'Health data could not be saved.');
      }
    });
  }

  // Action 2: Analyse My Health with AI
  const btnActionAnalyzeAI = document.getElementById('btnActionAnalyzeAI');
  const btnHeroAskAI = document.getElementById('btnHeroAskAI');
  const openAIModal = () => {
    openModal('modalAIStatus');
    loadAIProviderStatus();
  };

  if (btnActionAnalyzeAI) btnActionAnalyzeAI.addEventListener('click', openAIModal);
  if (btnHeroAskAI) btnHeroAskAI.addEventListener('click', openAIModal);

  const btnScrollToAIInsights = document.getElementById('btnScrollToAIInsights');
  if (btnScrollToAIInsights) {
    btnScrollToAIInsights.addEventListener('click', () => {
      closeModal('modalAIStatus');
      window.location.assign('/ai-analysis');
    });
  }

  // Action 3: View Health Reports
  const btnActionViewReports = document.getElementById('btnActionViewReports');
  if (btnActionViewReports) {
    btnActionViewReports.addEventListener('click', () => openModal('modalReports'));
  }

  // Action 4: Find a Doctor
  const btnActionFindDoctor = document.getElementById('btnActionFindDoctor');
  if (btnActionFindDoctor) {
    btnActionFindDoctor.addEventListener('click', () => {
      const docSec = document.getElementById('doctors');
      if (docSec) docSec.scrollIntoView({ behavior: 'smooth' });
      showToast('Showing verified healthcare specialists');
    });
  }

  // Action 5: My Appointments
  const btnActionAppointments = document.getElementById('btnActionAppointments');
  if (btnActionAppointments) {
    btnActionAppointments.addEventListener('click', () => openModal('modalAppointments'));
  }

  const btnBookNewAppointmentModal = document.getElementById('btnBookNewAppointmentModal');
  if (btnBookNewAppointmentModal) {
    btnBookNewAppointmentModal.addEventListener('click', () => {
      closeModal('modalAppointments');
      const docSec = document.getElementById('doctors');
      if (docSec) docSec.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Profile Edit Modal Triggers
  const btnEditProfile = document.getElementById('btnEditProfile');
  const headerProfilePill = document.getElementById('headerProfilePill');
  const sidebarUserCard = document.getElementById('sidebarUserCard');

  const openProfileModal = () => openModal('modalProfile');
  if (btnEditProfile) btnEditProfile.addEventListener('click', openProfileModal);
  if (headerProfilePill) headerProfilePill.addEventListener('click', openProfileModal);
  if (sidebarUserCard) sidebarUserCard.addEventListener('click', openProfileModal);

  // Profile Edit Form Submit
  const formEditProfile = document.getElementById('formEditProfile');
  if (formEditProfile) {
    formEditProfile.addEventListener('submit', async (e) => {
      e.preventDefault();
      const profileChanges = {
        fullName: document.getElementById('editFullName').value.trim(),
        age: document.getElementById('editAge').value,
        sex: document.getElementById('editSex').value,
        primaryConcern: document.getElementById('editPrimaryConcern').value,
        location: document.getElementById('editLocation').value.trim(),
        email: document.getElementById('editEmail').value.trim()
      };

      try {
        const response = await fetch('/api/patient/update-profile', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profileChanges)
        });
        const result = await response.json();
        if (!response.ok || !result.success || !result.profile) {
          throw new Error(result.message || 'Profile changes could not be saved.');
        }

        Object.assign(patientProfile, result.profile, { isDemo: false });
        renderPatientProfile(patientProfile);
        renderAIRecommendations(patientProfile.primaryConcern);
        initWellnessTip(patientProfile.primaryConcern);
        closeModal('modalProfile');
        showToast(window.HealthMateI18n ? window.HealthMateI18n.t('profileSaved') : 'Profile updated.');
      } catch (error) {
        console.error('Profile changes could not be saved:', error);
        showToast(window.HealthMateI18n ? window.HealthMateI18n.t('profileSaveError') : 'Profile changes could not be saved.');
      }
    });
  }

  // Logout Actions
  const btnConfirmLogout = document.getElementById('btnConfirmLogout');
  if (btnConfirmLogout) {
    btnConfirmLogout.addEventListener('click', () => {
      closeModal('modalLogout');
      window.location.assign('/logout');
    });
  }
}

function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('open');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('open');
}

async function loadAIProviderStatus() {
  const heading = document.getElementById('aiStatusHeading');
  const message = document.getElementById('aiStatusMessage');
  const t = (key) => window.HealthMateI18n ? window.HealthMateI18n.t(key) : key;
  if (!heading || !message) return;

  heading.textContent = t('aiStatusChecking');
  message.textContent = t('aiStatusCheckingMessage');

  try {
    const response = await fetch('/api/ai/status', { credentials: 'same-origin' });
    const status = await response.json();
    if (!response.ok || !status.success) {
      throw new Error(status.message || 'AI status could not be loaded.');
    }

    if (status.provider === 'gemini' && !status.demo_mode) {
      heading.textContent = t('aiConnectedGemini');
      message.textContent = `${t('aiProviderConfigured')} ${status.active_model || ''}`.trim();
    } else if (status.provider === 'claude' && !status.demo_mode) {
      heading.textContent = t('aiConnectedClaude');
      message.textContent = `${t('aiProviderConfigured')} ${status.active_model || ''}`.trim();
    } else {
      heading.textContent = t('aiUnavailable');
      message.textContent = t('aiUnavailableMessage');
    }
  } catch (error) {
    console.error('AI provider status could not be loaded:', error);
    heading.textContent = t('aiUnavailable');
    message.textContent = t('aiStatusLoadError');
  }
}

/**
 * -----------------------------------------------------------------------------
 * 10. Sidebar Navigation (Requirement 6)
 * 8 items: Dashboard, Daily Health Tracker, AI Health Analysis, Health History,
 * Find Doctors, My Appointments, My Profile, Logout
 * -----------------------------------------------------------------------------
 */
function initSidebarNavigation() {
  const sidebar = document.getElementById('dashboardSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const closeBtn = document.getElementById('sidebarCloseBtn');

  // Mobile Drawer Toggle
  if (toggleBtn && sidebar && backdrop) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      backdrop.classList.add('open');
    });
  }

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  };

  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  if (backdrop) backdrop.addEventListener('click', closeSidebar);

  // Link Handlers
  const links = document.querySelectorAll('.sidebar-link');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const navTarget = link.getAttribute('data-nav');

      // Update active styling
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      if (window.innerWidth <= 992) {
        closeSidebar();
      }

      switch (navTarget) {
        case 'dashboard':
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;

        case 'daily-tracker':
          e.preventDefault();
          navigateToTracker();
          break;

        case 'ai-analysis':
          e.preventDefault();
          const aiSec = document.getElementById('ai-insights');
          if (aiSec) aiSec.scrollIntoView({ behavior: 'smooth' });
          break;

        case 'health-history':
          e.preventDefault();
          const histSec = document.getElementById('health-history');
          if (histSec) histSec.scrollIntoView({ behavior: 'smooth' });
          break;

        case 'find-doctors':
          e.preventDefault();
          const docSec = document.getElementById('doctors');
          if (docSec) docSec.scrollIntoView({ behavior: 'smooth' });
          break;

        case 'my-appointments':
          e.preventDefault();
          openModal('modalAppointments');
          break;

        case 'my-profile':
          e.preventDefault();
          openModal('modalProfile');
          break;

        case 'logout':
          e.preventDefault();
          openModal('modalLogout');
          break;

        default:
          break;
      }
    });
  });

  // Cross-page navigation links (Register / Switch patient)
  const regLinks = [
    document.getElementById('linkToRegistration'),
    document.getElementById('btnHeaderRegisterNew'),
    document.getElementById('btnReRegister'),
    document.getElementById('footerRegisterLink'),
    document.getElementById('sidebarBrandLink')
  ];

  regLinks.forEach(link => {
    if (link) {
      link.addEventListener('click', (e) => {
        // If sidebar brand link, prevent default and go to registration or top
        if (link.id === 'sidebarBrandLink') {
          e.preventDefault();
          navigateToRegistration();
        } else {
          e.preventDefault();
          navigateToRegistration();
        }
      });
    }
  });
}

function navigateToRegistration() {
  const isFileProtocol = window.location.protocol === 'file:';
  if (isFileProtocol) {
    window.location.href = 'index.html';
  } else {
    window.location.href = '/register';
  }
}

function navigateToTracker() {
  const isFileProtocol = window.location.protocol === 'file:';
  if (isFileProtocol) {
    window.location.href = 'tracker.html';
  } else {
    window.location.href = '/tracker';
  }
}

/**
 * -----------------------------------------------------------------------------
 * 11. Doctor Consultation & Appointments
 * -----------------------------------------------------------------------------
 */
function initDoctorConsultations() {
  const buttons = document.querySelectorAll('.btn-book');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const docName = btn.getAttribute('data-doctor') || 'Specialist';
      const originalText = btn.textContent;
      btn.textContent = 'Requested!';
      btn.classList.add('badge-success');
      btn.disabled = true;

      showToast(`Consultation requested with ${docName}`);

      // Add to modal appointments list
      const appList = document.getElementById('appointmentsList');
      if (appList) {
        const item = document.createElement('div');
        item.style.cssText = 'border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1rem; background: #f0fdf4;';
        item.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
            <strong style="color: var(--text-main); font-size: 0.95rem;">${escapeHTML(docName)}</strong>
            <span class="badge badge-success">Telehealth Scheduled</span>
          </div>
          <div style="font-size: 0.8rem; color: var(--text-secondary);">
            📅 Scheduled for Today at 4:30 PM • Video consultation link sent to registered email.
          </div>
        `;
        appList.prepend(item);
      }

      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('badge-success');
        btn.disabled = false;
      }, 4000);
    });
  }
  );
}

/**
 * -----------------------------------------------------------------------------
 * 12. Interactive AI Query Box (Informative / Baseline Guidance)
 * -----------------------------------------------------------------------------
 */
function initAIQueryWidget(profile) {
  const btnAsk = document.getElementById('btnAskAI');
  const inputAsk = document.getElementById('inputAskAI');
  const replyBox = document.getElementById('aiReplyBox');
  const replyText = document.getElementById('aiReplyText');

  if (!btnAsk || !inputAsk || !replyBox) return;

  const handleQuery = () => {
    const question = inputAsk.value.trim();
    if (!question) {
      inputAsk.focus();
      return;
    }

    btnAsk.disabled = true;
    btnAsk.textContent = 'Processing...';
    replyBox.style.display = 'block';
    replyText.textContent = 'Synthesizing evidence-based guidelines for your health profile...';

    setTimeout(() => {
      btnAsk.disabled = false;
      btnAsk.textContent = 'Ask AI';
      replyText.innerHTML = `
        <strong>HealthMate Clinical Insight:</strong><br>
        Regarding <em>"${escapeHTML(question)}"</em> in relation to your primary focus on <strong>${escapeHTML(profile.primaryConcern)}</strong>:<br><br>
        • <strong>Clinical Guideline:</strong> Peer-reviewed research highlights that incremental behavioral adjustments sustain better biological adaptations than sudden extreme alterations.<br>
        • <strong>Tracking Recommendation:</strong> Observe your metrics for 7 consecutive days in your HealthMate dashboard to establish your baseline variance.<br>
        • <em>Note: Live AI conversational reasoning will be activated in Phase 2. Always consult your physician for diagnostic decisions.</em>
      `;
      inputAsk.value = '';
    }, 600);
  };

  btnAsk.addEventListener('click', handleQuery);
  inputAsk.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleQuery();
  });
}

/**
 * Toast Notice Helper
 */
function showToast(message) {
  const toast = document.getElementById('dashboardToast');
  const msgEl = document.getElementById('toastMessage');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/**
 * Utility: HTML Escaping
 */
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/**
 * -----------------------------------------------------------------------------
 * Feature 2: Weekly Lifestyle Habit Comparison
 * Fetches current vs previous 7-day health metrics.
 * Explicitly NOT a medical risk score.
 * -----------------------------------------------------------------------------
 */
async function loadWeeklyComparison(isDemo = false) {
  try {
    const res = await fetch('/api/health/weekly-comparison', { credentials: 'same-origin' });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Weekly comparison could not be loaded.');
    }

    const metrics = document.querySelector('.comp-metric-grid');
    const emptyState = document.getElementById('weeklyComparisonEmpty');
    const t = (key) => window.HealthMateI18n ? window.HealthMateI18n.t(key) : key;
    if (isDemo) {
      if (metrics) metrics.hidden = true;
      if (emptyState) {
        emptyState.hidden = false;
        emptyState.setAttribute('data-i18n', 'demoHealthDataHidden');
        emptyState.textContent = t('demoHealthDataHidden');
      }
      return;
    }
    if (!data.has_data || !data.comparison) {
      if (metrics) metrics.hidden = true;
      if (emptyState) emptyState.hidden = false;
      return;
    }
    if (metrics) metrics.hidden = false;
    if (emptyState) emptyState.hidden = true;

    const comp = data.comparison;
    // Sleep
    const elSleepCur = document.getElementById('compValSleepCurrent');
    const elSleepPrev = document.getElementById('compValSleepPrev');
    const elSleepBadge = document.getElementById('compBadgeSleep');
    if (elSleepCur) elSleepCur.textContent = `${comp.sleep.current_week_avg} ${t('hoursAbbrev')}`;
    if (elSleepPrev) elSleepPrev.textContent = `${t('previousWeek')} ${comp.sleep.prev_week_avg} ${t('hoursAbbrev')}`;
    if (elSleepBadge) {
      const diff = comp.sleep.difference;
      elSleepBadge.textContent = diff > 0 ? `+${diff} ${t('hoursAbbrev')}` : `${diff} ${t('hoursAbbrev')}`;
      elSleepBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }

    // Water
    const elWaterCur = document.getElementById('compValWaterCurrent');
    const elWaterPrev = document.getElementById('compValWaterPrev');
    const elWaterBadge = document.getElementById('compBadgeWater');
    if (elWaterCur) elWaterCur.textContent = `${comp.water.current_week_avg} L`;
    if (elWaterPrev) elWaterPrev.textContent = `${t('previousWeek')} ${comp.water.prev_week_avg} L`;
    if (elWaterBadge) {
      const diff = comp.water.difference;
      elWaterBadge.textContent = diff > 0 ? `+${diff} L` : `${diff} L`;
      elWaterBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }

    // Steps
    const elStepsCur = document.getElementById('compValStepsCurrent');
    const elStepsPrev = document.getElementById('compValStepsPrev');
    const elStepsBadge = document.getElementById('compBadgeSteps');
    if (elStepsCur) elStepsCur.textContent = `${comp.steps.current_week_avg.toLocaleString()}`;
    if (elStepsPrev) elStepsPrev.textContent = `${t('previousWeek')} ${comp.steps.prev_week_avg.toLocaleString()}`;
    if (elStepsBadge) {
      const diff = comp.steps.difference;
      elStepsBadge.textContent = diff > 0 ? `+${diff.toLocaleString()}` : `${diff.toLocaleString()}`;
      elStepsBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }

    // Exercise
    const elExCur = document.getElementById('compValExerciseCurrent');
    const elExPrev = document.getElementById('compValExercisePrev');
    const elExBadge = document.getElementById('compBadgeExercise');
    if (elExCur) elExCur.textContent = `${comp.exercise.current_week_avg} ${t('minutesAbbrev')}`;
    if (elExPrev) elExPrev.textContent = `${t('previousWeek')} ${comp.exercise.prev_week_avg} ${t('minutesAbbrev')}`;
    if (elExBadge) {
      const diff = comp.exercise.difference;
      elExBadge.textContent = diff > 0 ? `+${diff} ${t('minutesAbbrev')}` : `${diff} ${t('minutesAbbrev')}`;
      elExBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }
  } catch (err) {
    console.error('Could not load weekly lifestyle comparison:', err);
    showDashboardError('weeklyComparisonLoadError');
  }
}
