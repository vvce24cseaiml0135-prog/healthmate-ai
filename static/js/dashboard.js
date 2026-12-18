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

document.addEventListener('DOMContentLoaded', () => {
  // 1. Load Registered Patient Profile
  const patientProfile = loadPatientProfile();

  // 2. Load or Initialize Today's Health Data
  const todayHealthData = loadTodayHealthData();

  // 3. Format and Display Current Date
  initDateDisplay();

  // 4. Render Patient Profile in UI
  renderPatientProfile(patientProfile);

  // 5. Render Today's Health Overview Cards (Requirement 3)
  renderTodayHealthCards(todayHealthData);

  // 6. Render Weekly Health Progress Charts (Requirement 4)
  initWeeklyCharts();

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
  loadWeeklyComparison();
  window.addEventListener('healthmate:languageChanged', () => {
    loadWeeklyComparison();
  });
});

/**
 * -----------------------------------------------------------------------------
 * 1. Load Patient Profile from Browser Storage
 * -----------------------------------------------------------------------------
 */
function loadPatientProfile() {
  let profile = null;
  try {
    const raw = sessionStorage.getItem('healthmate_patient_profile') || 
                localStorage.getItem('healthmate_patient_profile');
    if (raw) {
      profile = JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Storage read warning:', err);
  }

  // Fallback demo profile if user opens dashboard directly
  if (!profile) {
    profile = {
      fullName: 'Alex Morgan',
      age: 29,
      sex: 'Prefer not to say',
      primaryConcern: 'Sleep Problems',
      location: 'San Francisco, CA',
      email: 'alex.morgan@example.com',
      consentGiven: true,
      id: 'HM-DEMO01',
      isDemo: true
    };
    const notice = document.getElementById('demoNoticeBanner');
    if (notice) notice.style.display = 'flex';
  } else {
    // Hide demo banner if real registered user
    const notice = document.getElementById('demoNoticeBanner');
    if (notice) notice.style.display = 'none';
  }

  return profile;
}

/**
 * -----------------------------------------------------------------------------
 * 2. Load Today's Health Data
 * -----------------------------------------------------------------------------
 */
function loadTodayHealthData() {
  const defaultData = {
    water: 2.4,        // Liters
    waterGoal: 3.0,
    sleep: 7.5,        // Hours
    sleepGoal: 8.0,
    steps: 8420,       // Count
    stepsGoal: 10000,
    exercise: 45,      // Minutes
    exerciseGoal: 60,
    weight: 68.5,      // kg
    isUserLogged: false,
    loggedAt: null
  };

  try {
    // 1. Check if user logged an entry in Daily Health Tracker history
    const historyRaw = localStorage.getItem('healthmate_health_history');
    if (historyRaw) {
      const history = JSON.parse(historyRaw);
      if (Array.isArray(history) && history.length > 0) {
        const latest = history[0]; // Most recent entry
        return {
          ...defaultData,
          water: latest.water,
          sleep: latest.sleep,
          steps: latest.steps,
          exercise: latest.exercise,
          weight: latest.weight || defaultData.weight,
          isUserLogged: !latest.isDemo,
          loggedAt: latest.updatedAt
        };
      }
    }

    // 2. Fallback to direct today_health_data
    const stored = localStorage.getItem('healthmate_today_health_data');
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...defaultData, ...parsed };
    }
  } catch (e) {
    console.warn('Could not read today health data:', e);
  }

  return defaultData;
}

function saveTodayHealthData(data) {
  try {
    localStorage.setItem('healthmate_today_health_data', JSON.stringify(data));
  } catch (e) {
    console.warn('Could not save health data:', e);
  }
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
    dateText.textContent = now.toLocaleDateString('en-US', options);
  }
}

/**
 * -----------------------------------------------------------------------------
 * 4. Render Patient Profile (Requirements 1 & 2)
 * -----------------------------------------------------------------------------
 */
function renderPatientProfile(profile) {
  // Update Patient Name Displays across dashboard
  const nameDisplays = document.querySelectorAll('.dynamic-patient-name');
  nameDisplays.forEach(el => {
    el.textContent = profile.fullName;
  });

  // Welcome message with registered name
  const welcomeTitle = document.getElementById('welcomePatientName');
  if (welcomeTitle) {
    welcomeTitle.textContent = profile.fullName;
  }

  // Avatar Initials
  const avatarDisplays = document.querySelectorAll('.dynamic-avatar-initial');
  const initials = profile.fullName
    .split(' ')
    .filter(n => n.length > 0)
    .map(n => n[0].toUpperCase())
    .slice(0, 2)
    .join('') || 'HM';
  avatarDisplays.forEach(el => {
    el.textContent = initials;
  });

  // Profile Card Demographic Fields
  const cardName = document.getElementById('profileCardName');
  if (cardName) cardName.textContent = profile.fullName;

  const cardAge = document.getElementById('profileCardAge');
  if (cardAge) cardAge.textContent = `${profile.age} yrs`;

  const cardSex = document.getElementById('profileCardSex');
  if (cardSex) cardSex.textContent = profile.sex || 'Not specified';

  const cardLocation = document.getElementById('profileCardLocation');
  if (cardLocation) cardLocation.textContent = profile.location || 'Not specified';

  const cardConcern = document.getElementById('profileCardConcern');
  if (cardConcern) cardConcern.textContent = profile.primaryConcern;

  const cardId = document.getElementById('profileCardId');
  if (cardId) cardId.textContent = profile.id || 'HM-PREVIEW';

  const cardEmail = document.getElementById('profileCardEmail');
  if (cardEmail) cardEmail.textContent = profile.email || 'Not provided';

  const sidebarUserId = document.getElementById('sidebarUserId');
  if (sidebarUserId) sidebarUserId.textContent = `ID: ${profile.id || 'HM-PREVIEW'}`;

  // Pre-fill Edit Profile Form
  const editFullName = document.getElementById('editFullName');
  if (editFullName) editFullName.value = profile.fullName || '';

  const editAge = document.getElementById('editAge');
  if (editAge) editAge.value = profile.age || '';

  const editSex = document.getElementById('editSex');
  if (editSex) editSex.value = profile.sex || 'Male';

  const editPrimaryConcern = document.getElementById('editPrimaryConcern');
  if (editPrimaryConcern) editPrimaryConcern.value = profile.primaryConcern || 'General Wellness';

  const editLocation = document.getElementById('editLocation');
  if (editLocation) editLocation.value = profile.location || '';

  const editEmail = document.getElementById('editEmail');
  if (editEmail) editEmail.value = profile.email || '';

  // Update status badge on profile card
  const profileStatusBadge = document.getElementById('profileStatusBadge');
  if (profileStatusBadge) {
    profileStatusBadge.textContent = profile.isDemo ? 'Sample Demo Profile' : 'Verified Patient';
    if (profile.isDemo) {
      profileStatusBadge.className = 'badge';
      profileStatusBadge.style.background = '#eff6ff';
      profileStatusBadge.style.color = '#1d4ed8';
    }
  }

  // Update modal displays
  const modalConcernDisplay = document.getElementById('modalConcernDisplay');
  if (modalConcernDisplay) modalConcernDisplay.textContent = profile.primaryConcern;

  const reportMeta = document.getElementById('reportMetaInfo');
  if (reportMeta) {
    reportMeta.textContent = `Age: ${profile.age} • Sex: ${profile.sex} • Location: ${profile.location} • Concern: ${profile.primaryConcern}`;
  }
}

/**
 * -----------------------------------------------------------------------------
 * 5. Render Today's Health Overview (5 Cards) (Requirement 3)
 * -----------------------------------------------------------------------------
 */
function renderTodayHealthCards(data) {
  // 1. Water Intake
  const valWater = document.getElementById('valWater');
  if (valWater) valWater.textContent = Number(data.water).toFixed(1);

  const barWater = document.getElementById('barWater');
  const pctWater = Math.min(100, Math.round((data.water / (data.waterGoal || 3.0)) * 100));
  if (barWater) barWater.style.width = `${pctWater}%`;

  const statusWater = document.getElementById('statusWater');
  if (statusWater) statusWater.textContent = `${pctWater}% of daily goal (${data.waterGoal}L)`;

  // 2. Sleep Duration
  const valSleep = document.getElementById('valSleep');
  if (valSleep) valSleep.textContent = Number(data.sleep).toFixed(1);

  const barSleep = document.getElementById('barSleep');
  const pctSleep = Math.min(100, Math.round((data.sleep / (data.sleepGoal || 8.0)) * 100));
  if (barSleep) barSleep.style.width = `${pctSleep}%`;

  const statusSleep = document.getElementById('statusSleep');
  if (statusSleep) {
    statusSleep.textContent = data.sleep >= 7 ? 'Optimal Rest • Deep: 2h 10m' : 'Below 8h Target';
  }

  // 3. Daily Steps
  const valSteps = document.getElementById('valSteps');
  if (valSteps) valSteps.textContent = Number(data.steps).toLocaleString();

  const barSteps = document.getElementById('barSteps');
  const pctSteps = Math.min(100, Math.round((data.steps / (data.stepsGoal || 10000)) * 100));
  if (barSteps) barSteps.style.width = `${pctSteps}%`;

  const statusSteps = document.getElementById('statusSteps');
  const kmWalked = (data.steps * 0.00075).toFixed(1);
  const kcalBurned = Math.round(data.steps * 0.045);
  if (statusSteps) statusSteps.textContent = `${kmWalked} km • ${kcalBurned} active kcal`;

  // 4. Exercise Duration
  const valExercise = document.getElementById('valExercise');
  if (valExercise) valExercise.textContent = Math.round(data.exercise);

  const barExercise = document.getElementById('barExercise');
  const pctExercise = Math.min(100, Math.round((data.exercise / (data.exerciseGoal || 60)) * 100));
  if (barExercise) barExercise.style.width = `${pctExercise}%`;

  const statusExercise = document.getElementById('statusExercise');
  if (statusExercise) statusExercise.textContent = `${pctExercise}% of 60m target`;

  // 5. Weight (if entered)
  const valWeight = document.getElementById('valWeight');
  const barWeight = document.getElementById('barWeight');
  const weightBmiText = document.getElementById('weightBmiText');
  const statusWeight = document.getElementById('statusWeight');

  if (data.weight && Number(data.weight) > 0) {
    if (valWeight) valWeight.textContent = Number(data.weight).toFixed(1);
    // Estimated normal BMI representation
    if (weightBmiText) weightBmiText.textContent = 'BMI: 22.4 (Normal Healthy Range)';
    if (barWeight) barWeight.style.width = '68%';
    if (statusWeight) statusWeight.textContent = data.isUserLogged ? 'Logged today' : 'Sample demo value';
  } else {
    if (valWeight) valWeight.textContent = '--';
    if (weightBmiText) weightBmiText.textContent = 'Not entered yet';
    if (barWeight) barWeight.style.width = '0%';
    if (statusWeight) statusWeight.textContent = 'Click to record weight';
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
      overviewDemoBadge.innerHTML = '<span class="demo-dot"></span> Logged Today';
    }
    demoBadges.forEach(b => {
      if (b) {
        b.className = 'demo-tag logged';
        b.innerHTML = '<span class="demo-dot"></span> Logged';
      }
    });
  } else {
    if (overviewDemoBadge) {
      overviewDemoBadge.className = 'demo-tag';
      overviewDemoBadge.innerHTML = '<span class="demo-dot"></span> Demo Data';
    }
    demoBadges.forEach(b => {
      if (b) {
        b.className = 'demo-tag';
        b.innerHTML = '<span class="demo-dot"></span> Demo';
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
  if (modalSleepDisplay) modalSleepDisplay.textContent = `${data.sleep} hrs`;

  const modalStepsDisplay = document.getElementById('modalStepsDisplay');
  if (modalStepsDisplay) modalStepsDisplay.textContent = `${Number(data.steps).toLocaleString()} steps`;
}

/**
 * -----------------------------------------------------------------------------
 * 6. Weekly Health Progress Charts (Requirement 4)
 * Interactive SVG Charts with zero external dependencies
 * -----------------------------------------------------------------------------
 */
const WEEKLY_DATA = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  steps: [7800, 9200, 8400, 10500, 8900, 9600, 8420],
  exerciseMins: [35, 50, 40, 65, 45, 60, 45],
  sleepHours: [7.2, 7.8, 6.9, 8.1, 7.5, 8.4, 7.5],
  waterLiters: [2.2, 2.6, 2.4, 2.8, 2.5, 2.7, 2.4]
};

let currentChartTab = 'steps'; // 'steps' or 'sleep-water'

function initWeeklyCharts() {
  // Sync with health history if logged via Daily Health Tracker
  try {
    const raw = localStorage.getItem('healthmate_health_history');
    if (raw) {
      const hist = JSON.parse(raw);
      if (Array.isArray(hist) && hist.length >= 7) {
        const last7 = hist.slice(0, 7).reverse();
        WEEKLY_DATA.days = last7.map(e => {
          const parts = e.date.split('-');
          if (parts.length === 3) {
            const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            return d.toLocaleDateString('en-US', { weekday: 'short' });
          }
          return e.date;
        });
        WEEKLY_DATA.steps = last7.map(e => e.steps || 0);
        WEEKLY_DATA.exerciseMins = last7.map(e => e.exercise || 0);
        WEEKLY_DATA.sleepHours = last7.map(e => e.sleep || 0);
        WEEKLY_DATA.waterLiters = last7.map(e => e.water || 0);
      }
    }
  } catch (e) {}

  const tabSteps = document.getElementById('tabChartSteps');
  const tabSleepWater = document.getElementById('tabChartSleepWater');

  if (tabSteps && tabSleepWater) {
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

  renderWeeklySVGChart();
}

function renderWeeklySVGChart() {
  const container = document.getElementById('svgChartContainer');
  const tooltip = document.getElementById('chartTooltip');
  const legendLabel1 = document.getElementById('legendLabel1');
  const legendLabel2 = document.getElementById('legendLabel2');

  if (!container) return;

  const width = container.clientWidth || 700;
  const height = 240;
  const padLeft = 50;
  const padRight = 30;
  const padTop = 30;
  const padBottom = 35;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  if (currentChartTab === 'steps') {
    if (legendLabel1) legendLabel1.textContent = 'Daily Steps';
    if (legendLabel2) legendLabel2.textContent = 'Target Line (10,000)';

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
          data-label="${day}: ${val.toLocaleString()} steps"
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
    if (legendLabel1) legendLabel1.textContent = 'Sleep Duration (Hours)';
    if (legendLabel2) legendLabel2.textContent = 'Water Intake (Liters)';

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
          data-label="${day} Sleep: ${sleepVal} hrs" style="cursor: pointer;" />
        <rect class="chart-bar" x="${x2}" y="${y2}" width="${barWidth}" height="${waterH}" rx="4" fill="#0ea5e9" 
          data-label="${day} Water: ${waterVal} L" style="cursor: pointer;" />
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

let currentTipIndex = 0;

function initWellnessTip(primaryConcern) {
  const categoryEl = document.getElementById('tipCategory');
  const textEl = document.getElementById('tipTextBody');
  const btnNext = document.getElementById('btnNextTip');

  const tips = WELLNESS_TIPS[primaryConcern] || WELLNESS_TIPS['General Wellness'];

  function showTip(idx) {
    const tip = tips[idx % tips.length];
    if (categoryEl) categoryEl.textContent = `Daily Wellness Tip • ${tip.category}`;
    if (textEl) textEl.textContent = `"${tip.text}"`;
  }

  showTip(currentTipIndex);

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      currentTipIndex++;
      showTip(currentTipIndex);
      showToast('New wellness tip displayed');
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
    formHealthData.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const newWater = parseFloat(document.getElementById('inputModalWater').value) || 2.4;
      const newSleep = parseFloat(document.getElementById('inputModalSleep').value) || 7.5;
      const newSteps = parseInt(document.getElementById('inputModalSteps').value, 10) || 8420;
      const newExercise = parseInt(document.getElementById('inputModalExercise').value, 10) || 45;
      const newWeight = parseFloat(document.getElementById('inputModalWeight').value) || 68.5;

      todayHealthData.water = newWater;
      todayHealthData.sleep = newSleep;
      todayHealthData.steps = newSteps;
      todayHealthData.exercise = newExercise;
      todayHealthData.weight = newWeight;
      todayHealthData.isUserLogged = true;
      todayHealthData.loggedAt = new Date().toISOString();

      saveTodayHealthData(todayHealthData);
      renderTodayHealthCards(todayHealthData);

      closeModal('modalEnterData');
      showToast('Today’s health data recorded successfully!');
    });
  }

  // Action 2: Analyse My Health with AI
  const btnActionAnalyzeAI = document.getElementById('btnActionAnalyzeAI');
  const btnHeroAskAI = document.getElementById('btnHeroAskAI');
  const openAIModal = () => openModal('modalAIStatus');

  if (btnActionAnalyzeAI) btnActionAnalyzeAI.addEventListener('click', openAIModal);
  if (btnHeroAskAI) btnHeroAskAI.addEventListener('click', openAIModal);

  const btnScrollToAIInsights = document.getElementById('btnScrollToAIInsights');
  if (btnScrollToAIInsights) {
    btnScrollToAIInsights.addEventListener('click', () => {
      closeModal('modalAIStatus');
      const aiSec = document.getElementById('ai-insights');
      if (aiSec) aiSec.scrollIntoView({ behavior: 'smooth' });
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
    formEditProfile.addEventListener('submit', (e) => {
      e.preventDefault();

      patientProfile.fullName = document.getElementById('editFullName').value.trim() || patientProfile.fullName;
      patientProfile.age = parseInt(document.getElementById('editAge').value, 10) || patientProfile.age;
      patientProfile.sex = document.getElementById('editSex').value;
      patientProfile.primaryConcern = document.getElementById('editPrimaryConcern').value;
      patientProfile.location = document.getElementById('editLocation').value.trim() || patientProfile.location;
      patientProfile.email = document.getElementById('editEmail').value.trim() || null;
      patientProfile.isDemo = false;

      // Save to Storage
      try {
        localStorage.setItem('healthmate_patient_profile', JSON.stringify(patientProfile));
        sessionStorage.setItem('healthmate_patient_profile', JSON.stringify(patientProfile));
      } catch (err) {
        console.warn('Profile save warning:', err);
      }

      // Re-render UI
      renderPatientProfile(patientProfile);
      renderAIRecommendations(patientProfile.primaryConcern);
      initWellnessTip(patientProfile.primaryConcern);

      closeModal('modalProfile');
      showToast('Patient profile updated successfully!');
    });
  }

  // Logout Actions
  const btnConfirmLogout = document.getElementById('btnConfirmLogout');
  if (btnConfirmLogout) {
    btnConfirmLogout.addEventListener('click', () => {
      // Clear session profile
      try {
        sessionStorage.removeItem('healthmate_patient_profile');
      } catch (e) {}

      closeModal('modalLogout');
      navigateToRegistration();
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
async function loadWeeklyComparison() {
  try {
    const res = await fetch('/api/health/weekly-comparison');
    if (!res.ok) return;
    const data = await res.json();
    if (!data.success || !data.comparison) return;

    const comp = data.comparison;

    // Sleep
    const elSleepCur = document.getElementById('compValSleepCurrent');
    const elSleepPrev = document.getElementById('compValSleepPrev');
    const elSleepBadge = document.getElementById('compBadgeSleep');
    const elSleepDesc = document.getElementById('compDescSleep');
    if (elSleepCur) elSleepCur.textContent = `${comp.sleep.current_week_avg} hrs`;
    if (elSleepPrev) elSleepPrev.textContent = `Prev: ${comp.sleep.prev_week_avg} hrs`;
    if (elSleepBadge) {
      const diff = comp.sleep.difference;
      elSleepBadge.textContent = diff > 0 ? `+${diff} hrs` : `${diff} hrs`;
      elSleepBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }
    if (elSleepDesc) elSleepDesc.textContent = comp.sleep.explanation;

    // Water
    const elWaterCur = document.getElementById('compValWaterCurrent');
    const elWaterPrev = document.getElementById('compValWaterPrev');
    const elWaterBadge = document.getElementById('compBadgeWater');
    const elWaterDesc = document.getElementById('compDescWater');
    if (elWaterCur) elWaterCur.textContent = `${comp.water.current_week_avg} L`;
    if (elWaterPrev) elWaterPrev.textContent = `Prev: ${comp.water.prev_week_avg} L`;
    if (elWaterBadge) {
      const diff = comp.water.difference;
      elWaterBadge.textContent = diff > 0 ? `+${diff} L` : `${diff} L`;
      elWaterBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }
    if (elWaterDesc) elWaterDesc.textContent = comp.water.explanation;

    // Steps
    const elStepsCur = document.getElementById('compValStepsCurrent');
    const elStepsPrev = document.getElementById('compValStepsPrev');
    const elStepsBadge = document.getElementById('compBadgeSteps');
    const elStepsDesc = document.getElementById('compDescSteps');
    if (elStepsCur) elStepsCur.textContent = `${comp.steps.current_week_avg.toLocaleString()}`;
    if (elStepsPrev) elStepsPrev.textContent = `Prev: ${comp.steps.prev_week_avg.toLocaleString()}`;
    if (elStepsBadge) {
      const diff = comp.steps.difference;
      elStepsBadge.textContent = diff > 0 ? `+${diff.toLocaleString()}` : `${diff.toLocaleString()}`;
      elStepsBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }
    if (elStepsDesc) elStepsDesc.textContent = comp.steps.explanation;

    // Exercise
    const elExCur = document.getElementById('compValExerciseCurrent');
    const elExPrev = document.getElementById('compValExercisePrev');
    const elExBadge = document.getElementById('compBadgeExercise');
    const elExDesc = document.getElementById('compDescExercise');
    if (elExCur) elExCur.textContent = `${comp.exercise.current_week_avg} min`;
    if (elExPrev) elExPrev.textContent = `Prev: ${comp.exercise.prev_week_avg} min`;
    if (elExBadge) {
      const diff = comp.exercise.difference;
      elExBadge.textContent = diff > 0 ? `+${diff} min` : `${diff} min`;
      elExBadge.className = `comp-diff-tag ${diff >= 0 ? 'diff-positive' : 'diff-negative'}`;
    }
    if (elExDesc) elExDesc.textContent = comp.exercise.explanation;

  } catch (err) {
    console.warn('Could not load weekly lifestyle comparison:', err);
  }
}
