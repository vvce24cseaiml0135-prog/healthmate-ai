/**
 * HealthMate AI – Daily Health Tracker Logic
 * 
 * Features:
 * 1. 10 Form Inputs: Date, Water (glasses/litres), Sleep, Steps, Exercise,
 *    Food Habits, Fruits/Veg, Stress, Mood, Weight (optional).
 * 2. Saves daily records to browser localStorage (`healthmate_health_history`).
 * 3. Prevents duplicate date entries while supporting seamless editing.
 * 4. Displays latest health metrics on the Dashboard (`healthmate_today_health_data`).
 * 5. Weekly and monthly health history table with Edit and Delete actions.
 * 6. Chart.js trend visualizations for steps, exercise, sleep, water, and mood/stress.
 * 7. Non-diagnostic lifestyle wellness scoring.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Patient Profile & Dates
  const profile = loadPatientProfile();
  renderPatientHeaders(profile);

  // 2. Initialize Seed Data if first time
  initSeedHistoryIfEmpty();

  // 3. Setup Form Date & Duplicate / Edit Detection
  initDateAndFormState();

  // 4. Setup Interactive Form Selectors (Food, Stress, Mood, Fruit/Veg, Units)
  initInteractiveFormControls();

  // 5. Setup Form Submit & Reset
  initFormSubmission();

  // 6. Setup History Table & Timeframe Filters (Weekly / Monthly)
  initHistoryTableAndTimeframes();

  // 7. Setup Chart.js Trend Visualizations
  initTrendCharts();

  // 8. Setup Sidebar & Page Navigation
  initTrackerNavigation();
});

/**
 * -----------------------------------------------------------------------------
 * 1. Profile Loading & Header Display
 * -----------------------------------------------------------------------------
 */
function loadPatientProfile() {
  try {
    const raw = sessionStorage.getItem('healthmate_patient_profile') || 
                localStorage.getItem('healthmate_patient_profile');
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Storage read error:', e);
  }

  return {
    fullName: 'Alex Morgan',
    age: 29,
    sex: 'Prefer not to say',
    primaryConcern: 'Sleep Problems',
    location: 'San Francisco, CA',
    id: 'HM-DEMO01',
    isDemo: true
  };
}

function renderPatientHeaders(profile) {
  const nameDisplays = document.querySelectorAll('.dynamic-patient-name');
  nameDisplays.forEach(el => el.textContent = profile.fullName);

  const avatarDisplays = document.querySelectorAll('.dynamic-avatar-initial');
  const initials = profile.fullName
    .split(' ')
    .filter(n => n.length > 0)
    .map(n => n[0].toUpperCase())
    .slice(0, 2)
    .join('') || 'HM';
  avatarDisplays.forEach(el => el.textContent = initials);

  const sidebarUserId = document.getElementById('sidebarUserId');
  if (sidebarUserId) sidebarUserId.textContent = `ID: ${profile.id || 'HM-DEMO01'}`;

  const topbarDateText = document.getElementById('topbarDateText');
  if (topbarDateText) {
    const now = new Date();
    topbarDateText.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
}

/**
 * -----------------------------------------------------------------------------
 * 2. Pre-seed 7-Day Demo History if LocalStorage is Empty
 * -----------------------------------------------------------------------------
 */
function initSeedHistoryIfEmpty() {
  try {
    const stored = localStorage.getItem('healthmate_health_history');
    if (stored && JSON.parse(stored).length > 0) {
      return; // Already initialized
    }
  } catch (e) {}

  const seed = [];
  const today = new Date();

  const sampleSteps = [7800, 9200, 8400, 10500, 8900, 9600, 8420];
  const sampleSleep = [7.2, 7.8, 6.9, 8.1, 7.5, 8.4, 7.5];
  const sampleWater = [2.2, 2.6, 2.4, 2.8, 2.5, 2.7, 2.5];
  const sampleExercise = [35, 50, 40, 65, 45, 60, 45];
  const sampleFood = ['Average', 'Healthy', 'Healthy', 'Healthy', 'Average', 'Healthy', 'Healthy'];
  const sampleFruitVeg = ['1-2 servings', '3-4 servings', '3-4 servings', '5+ servings', '1-2 servings', '3-4 servings', '3-4 servings'];
  const sampleStress = ['Medium', 'Low', 'Medium', 'Low', 'Low', 'Low', 'Low'];
  const sampleMood = ['Normal', 'Happy', 'Normal', 'Happy', 'Happy', 'Happy', 'Happy'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = formatDateISO(d);

    const idx = 6 - i;
    seed.push({
      id: 'ENT-' + dateStr,
      date: dateStr,
      water: sampleWater[idx],
      waterUnit: 'litres',
      sleep: sampleSleep[idx],
      steps: sampleSteps[idx],
      exercise: sampleExercise[idx],
      exerciseType: 'Walking',
      foodHabits: sampleFood[idx],
      fruitVeg: sampleFruitVeg[idx],
      stressLevel: sampleStress[idx],
      mood: sampleMood[idx],
      weight: 68.5,
      isDemo: true,
      updatedAt: d.toISOString()
    });
  }

  // Save seed to storage
  localStorage.setItem('healthmate_health_history', JSON.stringify(seed));

  // Also sync the most recent day into today's overview
  const latest = seed[seed.length - 1];
  localStorage.setItem('healthmate_today_health_data', JSON.stringify({
    water: latest.water,
    waterGoal: 3.0,
    sleep: latest.sleep,
    sleepGoal: 8.0,
    steps: latest.steps,
    stepsGoal: 10000,
    exercise: latest.exercise,
    exerciseGoal: 60,
    weight: latest.weight,
    isUserLogged: false
  }));
}

function getHealthHistory() {
  try {
    const raw = localStorage.getItem('healthmate_health_history');
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('History read error:', e);
  }
  return [];
}

function saveHealthHistory(history) {
  try {
    localStorage.setItem('healthmate_health_history', JSON.stringify(history));
  } catch (e) {
    console.warn('History write error:', e);
  }
}

/**
 * -----------------------------------------------------------------------------
 * 3. Date & Form State (Duplicate Prevention & Edit Detection)
 * -----------------------------------------------------------------------------
 */
let isEditingExisting = false;

function initDateAndFormState() {
  const inputDate = document.getElementById('inputDate');
  if (!inputDate) return;

  // Set default to today
  const todayStr = formatDateISO(new Date());
  inputDate.value = todayStr;
  inputDate.max = todayStr; // Cannot log in the future

  // Check if today already has an entry
  checkDateEntry(todayStr);

  inputDate.addEventListener('change', () => {
    checkDateEntry(inputDate.value);
  });
}

function checkDateEntry(selectedDate) {
  const history = getHealthHistory();
  const existing = history.find(entry => entry.date === selectedDate);

  const alertBox = document.getElementById('existingEntryAlert');
  const submitText = document.getElementById('submitBtnText');
  const modeBadge = document.getElementById('formModeBadge');
  const titleText = document.getElementById('formTitleText');

  if (existing) {
    isEditingExisting = true;
    if (alertBox) alertBox.classList.add('visible');
    if (submitText) submitText.textContent = `Update Entry for ${existing.date}`;
    if (modeBadge) {
      modeBadge.textContent = 'Editing Existing Log';
      modeBadge.className = 'badge badge-success';
    }
    if (titleText) titleText.textContent = `Edit Health Parameters for ${existing.date}`;

    // Populate form with existing values
    populateFormWithEntry(existing);
  } else {
    isEditingExisting = false;
    if (alertBox) alertBox.classList.remove('visible');
    if (submitText) submitText.textContent = "Save Today's Health Entry";
    if (modeBadge) {
      modeBadge.textContent = 'New Entry';
      modeBadge.className = 'badge badge-primary';
    }
    if (titleText) titleText.textContent = 'Record Daily Health Parameters';
  }

  updateLivePreview();
}

function populateFormWithEntry(entry) {
  const inputWater = document.getElementById('inputWater');
  if (inputWater) inputWater.value = entry.water;

  const inputSleep = document.getElementById('inputSleep');
  if (inputSleep) inputSleep.value = entry.sleep;

  const inputSteps = document.getElementById('inputSteps');
  if (inputSteps) inputSteps.value = entry.steps;

  const inputExercise = document.getElementById('inputExercise');
  if (inputExercise) inputExercise.value = entry.exercise;

  const selectExType = document.getElementById('selectExerciseType');
  if (selectExType && entry.exerciseType) selectExType.value = entry.exerciseType;

  const inputWeight = document.getElementById('inputWeight');
  if (inputWeight) inputWeight.value = entry.weight || '';

  // Selectable Cards
  selectCardOption('foodHabitsSelector', 'inputFoodHabits', entry.foodHabits || 'Healthy');
  selectCardOption('fruitVegSelector', 'inputFruitVeg', entry.fruitVeg || '3-4 servings');
  selectCardOption('stressLevelSelector', 'inputStressLevel', entry.stressLevel || 'Low');
  selectCardOption('moodSelector', 'inputMood', entry.mood || 'Happy');

  updateLivePreview();
}

/**
 * -----------------------------------------------------------------------------
 * 4. Interactive Form Controls
 * -----------------------------------------------------------------------------
 */
let currentWaterUnit = 'litres'; // 'litres' or 'glasses'

function initInteractiveFormControls() {
  // Water Unit Switcher
  const btnLiters = document.getElementById('btnUnitLiters');
  const btnGlasses = document.getElementById('btnUnitGlasses');
  const inputWater = document.getElementById('inputWater');
  const hintWater = document.getElementById('waterUnitHint');

  if (btnLiters && btnGlasses && inputWater) {
    btnLiters.addEventListener('click', () => {
      if (currentWaterUnit === 'glasses') {
        const glasses = parseFloat(inputWater.value) || 0;
        inputWater.value = (glasses * 0.25).toFixed(1); // 1 glass = 0.25L
        inputWater.step = '0.1';
        inputWater.max = '15';
      }
      currentWaterUnit = 'litres';
      btnLiters.classList.add('active');
      btnLiters.style.background = '#ffffff';
      btnGlasses.classList.remove('active');
      btnGlasses.style.background = 'transparent';
      if (hintWater) hintWater.textContent = 'Goal: 3.0 Litres (12 Glasses)';
      updateLivePreview();
    });

    btnGlasses.addEventListener('click', () => {
      if (currentWaterUnit === 'litres') {
        const liters = parseFloat(inputWater.value) || 0;
        inputWater.value = Math.round(liters / 0.25);
        inputWater.step = '1';
        inputWater.max = '60';
      }
      currentWaterUnit = 'glasses';
      btnGlasses.classList.add('active');
      btnGlasses.style.background = '#ffffff';
      btnLiters.classList.remove('active');
      btnLiters.style.background = 'transparent';
      if (hintWater) hintWater.textContent = '1 glass ≈ 250ml (12 glasses = 3.0L)';
      updateLivePreview();
    });
  }

  // Quick increment pills for water
  document.querySelectorAll('[data-add-water]').forEach(btn => {
    btn.addEventListener('click', () => {
      const add = parseFloat(btn.getAttribute('data-add-water'));
      let cur = parseFloat(inputWater.value) || 0;
      if (currentWaterUnit === 'glasses') {
        inputWater.value = Math.round(cur + add / 0.25);
      } else {
        inputWater.value = (cur + add).toFixed(1);
      }
      updateLivePreview();
    });
  });

  const btnSetWaterGoal = document.getElementById('btnSetWaterGoal');
  if (btnSetWaterGoal && inputWater) {
    btnSetWaterGoal.addEventListener('click', () => {
      inputWater.value = currentWaterUnit === 'glasses' ? '12' : '3.0';
      updateLivePreview();
    });
  }

  // Quick pills for sleep
  document.querySelectorAll('[data-set-sleep]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inputSleep = document.getElementById('inputSleep');
      if (inputSleep) {
        inputSleep.value = btn.getAttribute('data-set-sleep');
        updateLivePreview();
      }
    });
  });

  // Quick pills for steps
  const inputSteps = document.getElementById('inputSteps');
  document.querySelectorAll('[data-add-steps]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!inputSteps) return;
      const add = parseInt(btn.getAttribute('data-add-steps'), 10);
      inputSteps.value = (parseInt(inputSteps.value, 10) || 0) + add;
      updateLivePreview();
    });
  });

  const btnGoalSteps = document.querySelector('[data-set-steps]');
  if (btnGoalSteps && inputSteps) {
    btnGoalSteps.addEventListener('click', () => {
      inputSteps.value = '10000';
      updateLivePreview();
    });
  }

  // Quick pills for exercise
  const inputExercise = document.getElementById('inputExercise');
  document.querySelectorAll('[data-set-exercise]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (inputExercise) {
        inputExercise.value = btn.getAttribute('data-set-exercise');
        updateLivePreview();
      }
    });
  });

  // Option Card Groups
  setupOptionGroup('foodHabitsSelector', 'inputFoodHabits');
  setupOptionGroup('fruitVegSelector', 'inputFruitVeg');
  setupOptionGroup('stressLevelSelector', 'inputStressLevel');
  setupOptionGroup('moodSelector', 'inputMood');

  // Live input change listeners
  ['inputWater', 'inputSleep', 'inputSteps', 'inputExercise', 'inputWeight'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateLivePreview);
  });
}

function setupOptionGroup(containerId, hiddenInputId) {
  const container = document.getElementById(containerId);
  const hiddenInput = document.getElementById(hiddenInputId);
  if (!container || !hiddenInput) return;

  const cards = container.querySelectorAll('.option-selectable-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      hiddenInput.value = card.getAttribute('data-value');
      updateLivePreview();
    });
  });
}

function selectCardOption(containerId, hiddenInputId, value) {
  const container = document.getElementById(containerId);
  const hiddenInput = document.getElementById(hiddenInputId);
  if (!container || !hiddenInput) return;

  hiddenInput.value = value;
  const cards = container.querySelectorAll('.option-selectable-card');
  cards.forEach(card => {
    if (card.getAttribute('data-value') === value) {
      card.classList.add('selected');
    } else {
      card.classList.remove('selected');
    }
  });
}

/**
 * Live Lifestyle Score Calculator (Non-Diagnostic)
 */
function updateLivePreview() {
  const inputWater = document.getElementById('inputWater');
  const inputSleep = document.getElementById('inputSleep');
  const inputSteps = document.getElementById('inputSteps');
  const inputDiet = document.getElementById('inputFoodHabits');

  let waterLiters = parseFloat(inputWater ? inputWater.value : 2.5) || 2.5;
  if (currentWaterUnit === 'glasses') {
    waterLiters = waterLiters * 0.25;
  }
  const sleepHrs = parseFloat(inputSleep ? inputSleep.value : 7.5) || 7.5;
  const steps = parseInt(inputSteps ? inputSteps.value : 8420, 10) || 8420;
  const diet = inputDiet ? inputDiet.value : 'Healthy';

  // Preview boxes
  const prevWater = document.getElementById('previewWater');
  if (prevWater) prevWater.textContent = `${waterLiters.toFixed(1)} L`;

  const prevSleep = document.getElementById('previewSleep');
  if (prevSleep) prevSleep.textContent = `${sleepHrs.toFixed(1)} hrs`;

  const prevSteps = document.getElementById('previewSteps');
  if (prevSteps) prevSteps.textContent = Number(steps).toLocaleString();

  const prevDiet = document.getElementById('previewDiet');
  if (prevDiet) prevDiet.textContent = diet;

  // Calculate score (0-100 lifestyle index)
  let score = 50;
  if (waterLiters >= 2.5) score += 15;
  else if (waterLiters >= 1.5) score += 8;

  if (sleepHrs >= 7.0 && sleepHrs <= 9.0) score += 15;
  else if (sleepHrs >= 6.0) score += 8;

  if (steps >= 10000) score += 15;
  else if (steps >= 7000) score += 10;
  else if (steps >= 4000) score += 5;

  if (diet === 'Healthy') score += 5;
  else if (diet === 'Unhealthy') score -= 10;

  score = Math.min(100, Math.max(20, score));

  const liveCircle = document.getElementById('liveScoreCircle');
  if (liveCircle) liveCircle.textContent = score;

  const liveBadge = document.getElementById('lifestyleGradeBadge');
  const liveTitle = document.getElementById('liveScoreTitle');
  const liveDesc = document.getElementById('liveScoreDesc');

  if (score >= 85) {
    if (liveBadge) liveBadge.textContent = 'Optimal Adherence';
    if (liveTitle) liveTitle.textContent = 'Excellent Balance';
    if (liveDesc) liveDesc.textContent = 'Hydration, activity, and sleep aligned with healthy longevity guidelines.';
  } else if (score >= 70) {
    if (liveBadge) liveBadge.textContent = 'Good Progress';
    if (liveTitle) liveTitle.textContent = 'Steady Wellness';
    if (liveDesc) liveDesc.textContent = 'Solid baseline parameters. A slight increase in steps or sleep will reach optimal.';
  } else {
    if (liveBadge) liveBadge.textContent = 'Attention Recommended';
    if (liveTitle) liveTitle.textContent = 'Rest & Recovery Needed';
    if (liveDesc) liveDesc.textContent = 'Consider hydrating earlier in the day and prioritizing a 7-8 hour sleep window.';
  }
}

/**
 * -----------------------------------------------------------------------------
 * 5. Form Submission (Save & Edit Records)
 * -----------------------------------------------------------------------------
 */
function initFormSubmission() {
  const form = document.getElementById('dailyHealthTrackerForm');
  const btnReset = document.getElementById('btnResetForm');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const inputDate = document.getElementById('inputDate').value;
      let waterVal = parseFloat(document.getElementById('inputWater').value) || 2.5;
      if (currentWaterUnit === 'glasses') {
        waterVal = parseFloat((waterVal * 0.25).toFixed(1));
      }

      const sleepVal = parseFloat(document.getElementById('inputSleep').value) || 7.5;
      const stepsVal = parseInt(document.getElementById('inputSteps').value, 10) || 8000;
      const exerciseVal = parseInt(document.getElementById('inputExercise').value, 10) || 30;
      const exerciseTypeVal = document.getElementById('selectExerciseType').value || 'Walking';
      const foodVal = document.getElementById('inputFoodHabits').value || 'Healthy';
      const fruitVegVal = document.getElementById('inputFruitVeg').value || '3-4 servings';
      const stressVal = document.getElementById('inputStressLevel').value || 'Low';
      const moodVal = document.getElementById('inputMood').value || 'Happy';
      const weightVal = parseFloat(document.getElementById('inputWeight').value) || null;

      const newEntry = {
        id: 'ENT-' + inputDate,
        date: inputDate,
        water: waterVal,
        waterUnit: 'litres',
        sleep: sleepVal,
        steps: stepsVal,
        exercise: exerciseVal,
        exerciseType: exerciseTypeVal,
        foodHabits: foodVal,
        fruitVeg: fruitVegVal,
        stressLevel: stressVal,
        mood: moodVal,
        weight: weightVal,
        isDemo: false,
        updatedAt: new Date().toISOString()
      };

      // Retrieve existing history
      let history = getHealthHistory();

      // Duplicate prevention: check if date already exists
      const existingIdx = history.findIndex(entry => entry.date === inputDate);
      if (existingIdx >= 0) {
        // Update in-place
        history[existingIdx] = newEntry;
        showTrackerToast(`Health entry for ${inputDate} updated successfully!`);
      } else {
        // Prepend new entry
        history.unshift(newEntry);
        showTrackerToast(`Health entry for ${inputDate} saved successfully!`);
      }

      // Sort by date descending
      history.sort((a, b) => new Date(b.date) - new Date(a.date));

      // Save to localStorage
      saveHealthHistory(history);

      // Also sync latest entry into today's overview for the Dashboard
      const latest = history[0];
      localStorage.setItem('healthmate_today_health_data', JSON.stringify({
        water: latest.water,
        waterGoal: 3.0,
        sleep: latest.sleep,
        sleepGoal: 8.0,
        steps: latest.steps,
        stepsGoal: 10000,
        exercise: latest.exercise,
        exerciseGoal: 60,
        weight: latest.weight,
        isUserLogged: true,
        loggedAt: new Date().toISOString()
      }));

      // Update UI
      renderHistoryTable();
      updateTrendCharts();
      checkDateEntry(inputDate);
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      const todayStr = formatDateISO(new Date());
      document.getElementById('inputDate').value = todayStr;
      checkDateEntry(todayStr);
      showTrackerToast('Form reset to default parameters');
    });
  }
}

/**
 * -----------------------------------------------------------------------------
 * 6. History Table & Timeframe Switcher
 * -----------------------------------------------------------------------------
 */
let currentTimeframe = 'weekly'; // 'weekly' (7 days) or 'monthly' (30 days)

function initHistoryTableAndTimeframes() {
  const btnWeekly = document.getElementById('btnTimeframeWeekly');
  const btnMonthly = document.getElementById('btnTimeframeMonthly');

  if (btnWeekly && btnMonthly) {
    btnWeekly.addEventListener('click', () => {
      currentTimeframe = 'weekly';
      btnWeekly.classList.add('active');
      btnWeekly.setAttribute('aria-selected', 'true');
      btnMonthly.classList.remove('active');
      btnMonthly.setAttribute('aria-selected', 'false');

      const badge = document.getElementById('chartStepsBadge');
      if (badge) badge.textContent = '7-Day View';

      updateTrendCharts();
      showTrackerToast('Switched to 7-Day Weekly trends');
    });

    btnMonthly.addEventListener('click', () => {
      currentTimeframe = 'monthly';
      btnMonthly.classList.add('active');
      btnMonthly.setAttribute('aria-selected', 'true');
      btnWeekly.classList.remove('active');
      btnWeekly.setAttribute('aria-selected', 'false');

      const badge = document.getElementById('chartStepsBadge');
      if (badge) badge.textContent = '30-Day View';

      updateTrendCharts();
      showTrackerToast('Switched to 30-Day Monthly trends');
    });
  }

  renderHistoryTable();
}

function renderHistoryTable() {
  const tbody = document.getElementById('historyTableBody');
  const badge = document.getElementById('historyCountBadge');
  if (!tbody) return;

  const history = getHealthHistory();
  if (badge) badge.textContent = `${history.length} Entries Logged`;

  if (!history.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="11" style="text-align: center; color: var(--text-muted); padding: 2rem;">
          No entries recorded yet. Submit your first daily entry above.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = history.map(item => {
    const foodClass = (item.foodHabits || '').toLowerCase();
    const stressClass = item.stressLevel === 'Low' ? 'stress-low' : item.stressLevel === 'Medium' ? 'stress-med' : 'stress-high';

    return `
      <tr>
        <td><strong>${escapeHTML(item.date)}</strong></td>
        <td>${Number(item.water).toFixed(1)} L</td>
        <td>${Number(item.sleep).toFixed(1)} hrs</td>
        <td>${Number(item.steps).toLocaleString()}</td>
        <td>${item.exercise}m <span style="font-size: 0.75rem; color: var(--text-muted);">(${escapeHTML(item.exerciseType || 'Walk')})</span></td>
        <td><span class="badge-table ${foodClass}">${escapeHTML(item.foodHabits)}</span></td>
        <td>${escapeHTML(item.fruitVeg || '3-4')}</td>
        <td><span class="badge-table ${stressClass}">${escapeHTML(item.stressLevel)}</span></td>
        <td>${getMoodEmoji(item.mood)} ${escapeHTML(item.mood)}</td>
        <td>${item.weight ? Number(item.weight).toFixed(1) + ' kg' : '--'}</td>
        <td>
          <div class="history-actions-cell">
            <button type="button" class="btn-table-action edit" data-edit-date="${item.date}" title="Edit this entry">Edit</button>
            <button type="button" class="btn-table-action delete" data-delete-date="${item.date}" title="Delete this entry">✕</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Attach Edit actions
  tbody.querySelectorAll('[data-edit-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetDate = btn.getAttribute('data-edit-date');
      const inputDate = document.getElementById('inputDate');
      if (inputDate) {
        inputDate.value = targetDate;
        checkDateEntry(targetDate);
        const formSec = document.getElementById('tracker-form');
        if (formSec) formSec.scrollIntoView({ behavior: 'smooth' });
        showTrackerToast(`Loaded entry for ${targetDate} for editing`);
      }
    });
  });

  // Attach Delete actions
  tbody.querySelectorAll('[data-delete-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetDate = btn.getAttribute('data-delete-date');
      if (confirm(`Are you sure you want to delete the entry for ${targetDate}?`)) {
        let hist = getHealthHistory();
        hist = hist.filter(entry => entry.date !== targetDate);
        saveHealthHistory(hist);
        renderHistoryTable();
        updateTrendCharts();
        showTrackerToast(`Entry for ${targetDate} removed`);
      }
    });
  });
}

function getMoodEmoji(mood) {
  switch (mood) {
    case 'Happy': return '😊';
    case 'Normal': return '😐';
    case 'Sad': return '😔';
    case 'Stressed': return '😰';
    default: return '🙂';
  }
}

/**
 * -----------------------------------------------------------------------------
 * 7. Chart.js Trend Visualizations
 * -----------------------------------------------------------------------------
 */
let chartStepsInstance = null;
let chartSleepWaterInstance = null;
let chartMoodStressInstance = null;

function initTrendCharts() {
  updateTrendCharts();
}

function updateTrendCharts() {
  const history = getHealthHistory();
  if (!history.length) return;

  // Filter records based on timeframe
  const daysLimit = currentTimeframe === 'monthly' ? 30 : 7;
  // Get records in chronological order (oldest to newest for charting)
  const chartRecords = history.slice(0, daysLimit).reverse();

  const labels = chartRecords.map(r => {
    const parts = r.date.split('-');
    return parts.length === 3 ? `${parts[1]}/${parts[2]}` : r.date;
  });

  const stepsData = chartRecords.map(r => r.steps || 0);
  const exerciseData = chartRecords.map(r => r.exercise || 0);
  const sleepData = chartRecords.map(r => r.sleep || 0);
  const waterData = chartRecords.map(r => r.water || 0);

  // 1. Steps & Exercise Chart
  const canvasSteps = document.getElementById('chartStepsExercise');
  if (canvasSteps && typeof Chart !== 'undefined') {
    if (chartStepsInstance) chartStepsInstance.destroy();

    chartStepsInstance = new Chart(canvasSteps, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Daily Steps',
            data: stepsData,
            backgroundColor: '#38bdf8',
            borderRadius: 4
          },
          {
            label: 'Exercise (mins)',
            data: exerciseData,
            backgroundColor: '#0284c7',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  // 2. Sleep & Water Trends Chart
  const canvasSleep = document.getElementById('chartSleepWater');
  if (canvasSleep && typeof Chart !== 'undefined') {
    if (chartSleepWaterInstance) chartSleepWaterInstance.destroy();

    chartSleepWaterInstance = new Chart(canvasSleep, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Sleep Duration (hrs)',
            data: sleepData,
            borderColor: '#7c3aed',
            backgroundColor: 'rgba(124, 58, 237, 0.12)',
            fill: true
          },
          {
            label: 'Water Intake (L)',
            data: waterData,
            borderColor: '#0284c7',
            backgroundColor: 'rgba(2, 132, 199, 0.12)',
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }

  // 3. Mood & Stress Doughnut Chart
  const canvasMood = document.getElementById('chartMoodStress');
  if (canvasMood && typeof Chart !== 'undefined') {
    if (chartMoodStressInstance) chartMoodStressInstance.destroy();

    const moodCounts = { Happy: 0, Normal: 0, Sad: 0, Stressed: 0 };
    chartRecords.forEach(r => {
      if (moodCounts[r.mood] !== undefined) moodCounts[r.mood]++;
      else moodCounts['Normal']++;
    });

    chartMoodStressInstance = new Chart(canvasMood, {
      type: 'doughnut',
      data: {
        labels: ['Happy 😊', 'Normal 😐', 'Sad 😔', 'Stressed 😰'],
        datasets: [{
          data: [moodCounts.Happy, moodCounts.Normal, moodCounts.Sad, moodCounts.Stressed],
          backgroundColor: ['#10b981', '#38bdf8', '#fbbf24', '#f87171']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }
}

/**
 * -----------------------------------------------------------------------------
 * 8. Sidebar & Page Navigation
 * -----------------------------------------------------------------------------
 */
function initTrackerNavigation() {
  const sidebar = document.getElementById('dashboardSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const closeBtn = document.getElementById('sidebarCloseBtn');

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

      if (window.innerWidth <= 992) closeSidebar();

      switch (navTarget) {
        case 'dashboard':
          e.preventDefault();
          navigateToDashboard();
          break;

        case 'daily-tracker':
          e.preventDefault();
          const formSec = document.getElementById('tracker-form');
          if (formSec) formSec.scrollIntoView({ behavior: 'smooth' });
          break;

        case 'ai-analysis':
          e.preventDefault();
          navigateToDashboardSection('ai-insights');
          break;

        case 'health-history':
          e.preventDefault();
          const histSec = document.getElementById('historySection');
          if (histSec) histSec.scrollIntoView({ behavior: 'smooth' });
          break;

        case 'find-doctors':
          e.preventDefault();
          navigateToDashboardSection('doctors');
          break;

        case 'my-appointments':
          e.preventDefault();
          navigateToDashboard();
          break;

        case 'my-profile':
          e.preventDefault();
          navigateToDashboard();
          break;

        case 'logout':
          e.preventDefault();
          if (confirm('Are you sure you want to log out?')) {
            sessionStorage.removeItem('healthmate_patient_profile');
            navigateToRegistration();
          }
          break;

        default:
          break;
      }
    });
  });

  // Topbar and breadcrumb return links
  const btnBack = document.getElementById('btnBackToDashboard');
  const breadcrumbLink = document.getElementById('breadcrumbDashboardLink');
  const sidebarBrandLink = document.getElementById('sidebarBrandLink');

  [btnBack, breadcrumbLink, sidebarBrandLink].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        navigateToDashboard();
      });
    }
  });
}

function navigateToDashboard() {
  const isFile = window.location.protocol === 'file:';
  window.location.href = isFile ? 'dashboard.html' : '/dashboard';
}

function navigateToDashboardSection(sectionId) {
  const isFile = window.location.protocol === 'file:';
  window.location.href = (isFile ? 'dashboard.html' : '/dashboard') + '#' + sectionId;
}

function navigateToRegistration() {
  const isFile = window.location.protocol === 'file:';
  window.location.href = isFile ? 'index.html' : '/register';
}

/**
 * Toast Notice Helper
 */
function showTrackerToast(msg) {
  const toast = document.getElementById('trackerToast');
  const msgEl = document.getElementById('trackerToastMessage');
  if (!toast || !msgEl) return;

  msgEl.textContent = msg;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/**
 * Date Formatter: YYYY-MM-DD
 */
function formatDateISO(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Utility: HTML Escaping
 */
function escapeHTML(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
