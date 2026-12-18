/**
 * HealthMate AI - Multilingual Localization Assistant
 * Supports: English ('en') and Kannada ('kn' - ಕನ್ನಡ)
 * Translates labels, navigation, tracker metrics, AI wellness explanations, and emergency notices.
 */

const HealthMateTranslations = {
  en: {
    // Brand & Common
    appName: "HealthMate AI",
    tagline: "Intelligent Clinical Wellness & Health Companion",
    emergencyHelp: "Emergency Help",
    langEn: "English",
    langKn: "ಕನ್ನಡ",
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    confirm: "Confirm",
    delete: "Delete",
    close: "Close",
    statusActive: "Active",
    statusInactive: "Inactive",
    demoDataNotice: "Demonstration Profile Active",

    // Navigation
    navDashboard: "Dashboard",
    navTracker: "Daily Health Tracker",
    navAIAnalysis: "AI Health Analysis",
    navHistory: "Health History",
    navDoctors: "Find Doctors",
    navAppointments: "My Appointments",
    navReminders: "Smart Reminders",
    navEmergency: "Emergency Help",
    navProfile: "Profile Settings",
    navLogout: "Logout",

    // Dashboard Hero & Metrics
    welcomeBack: "Welcome back",
    dailyOverviewSubtitle: "Here is your comprehensive daily health overview, clinical progress charts, and personalized care plan.",
    logHealthDataBtn: "Log Today's Health Data",
    viewAIRecommendationsBtn: "View AI Recommendations",
    patientProfile: "Patient Profile",
    verifiedPatient: "Verified Patient",
    fullName: "Full Name",
    age: "Age",
    sex: "Sex",
    location: "Location",
    primaryConcern: "Primary Concern",

    // Vitals Cards
    vitalSleep: "Sleep Duration",
    vitalWater: "Water Intake",
    vitalSteps: "Daily Steps",
    vitalExercise: "Exercise Duration",
    vitalWeight: "Weight",
    vitalStress: "Stress Level",
    vitalMood: "Mood",

    // Feature 2: Weekly Health Comparison
    weeklyComparisonTitle: "Weekly Lifestyle Comparison",
    weeklyComparisonSubtitle: "Comparing your current 7-day habits against the previous 7 days to spot healthy lifestyle patterns.",
    weeklyComparisonDisclaimer: "Notice: This comparison highlights lifestyle habit variances over time and is NOT a medical risk score or clinical diagnosis.",
    currentWeekAvg: "Current Week Avg",
    prevWeekAvg: "Previous Week Avg",
    lifestyleTrend: "Lifestyle Trend",
    improvement: "Improvement",
    stableHabit: "Consistent",
    needsFocus: "Room for Improvement",
    comparisonSleepExplanation: "Sleep duration change reflects your recent sleep routine consistency.",
    comparisonWaterExplanation: "Hydration tracking shows how well you are meeting daily fluid targets.",
    comparisonStepsExplanation: "Step count comparison shows changes in everyday physical mobility.",
    comparisonExerciseExplanation: "Active workout duration helps evaluate your weekly aerobic routine.",

    // Feature 1: Smart Reminders
    remindersTitle: "Smart Health Reminders",
    remindersSubtitle: "Stay consistent with hydration, movement, sleep, and patient/doctor entered medication schedules.",
    remWaterTitle: "Hydration Reminders",
    remExerciseTitle: "Daily Exercise & Movement",
    remSleepTitle: "Sleep & Wind-down Schedule",
    remMedsTitle: "Prescribed Medication Schedules",
    remMedsNotice: "Medication alerts are strictly based on schedules entered by you or your verified doctor. HealthMate never automatically prescribes medication.",
    addReminderBtn: "Add Custom Reminder",
    testReminderBtn: "Test In-App Reminder",
    reminderEnabled: "Reminder Active",
    reminderDisabled: "Disabled",
    enableAll: "Enable All",

    // Feature 4: AI Health Chatbot
    chatTitle: "AI Health & Wellness Chatbot",
    chatSubtitle: "Powered by Gemini API • General wellness guidance only",
    chatPlaceholder: "Ask a wellness question (e.g., 'Tips to improve sleep hygiene', 'How to stay hydrated')...",
    chatDisclaimer: "HealthMate AI provides educational wellness suggestions, not medical diagnosis or prescription. For serious symptoms, consult a doctor or emergency services.",
    chatEmergencyWarning: "EMERGENCY SYMPTOM DETECTED: If you are experiencing severe chest pain, breathing difficulty, or sudden numbness, call 112 / 108 immediately.",
    chatSendBtn: "Send",
    chatPromptHydration: "💧 Daily hydration target?",
    chatPromptSleep: "🌙 How to sleep better?",
    chatPromptDesk: "🧘 Ergonomic desk fatigue tips?",

    // Feature 5: Profile & Settings
    profileSettingsTitle: "Profile & Privacy Settings",
    profileTabPersonal: "Personal Details",
    profileTabSecurity: "Security PIN / Password",
    profileTabPrivacy: "Privacy & Consent",
    profileTabDataErasure: "Request Data Deletion",
    currentPasswordLabel: "Current Password / PIN",
    newPasswordLabel: "New Password / PIN",
    confirmNewPasswordLabel: "Confirm New Password",
    updatePasswordBtn: "Update Security Credentials",
    dataErasureNotice: "Permanently erase your patient profile, daily tracking records, and consultation history. This action is irreversible.",
    typeDeletePrompt: "Please type DELETE to confirm permanent erasure:",
    deleteDataBtn: "Permanently Erase My Data",

    // Feature 6: Emergency Information
    emergencyTitle: "Emergency Clinical Services",
    emergencyHeroWarning: "CRITICAL NOTICE: HealthMate AI is an informational wellness platform, NOT an emergency medical service. If you are experiencing a life-threatening medical emergency, call local emergency services immediately.",
    emergencyDial112: "National Universal Emergency",
    emergencyDial108: "Medical Ambulance Service",
    emergencyDial14416: "Tele-MANAS Mental Health Helpline",
    emergencyDialPoison: "National Poison Information",
    emergencyDialPhysician: "24/7 Clinical Triage Helpline",
    emergencySymptomsTitle: "When to Seek Immediate Emergency Room Care",
    emergencySymptom1: "Crushing chest pain, pressure, or tightness radiating to arm or jaw",
    emergencySymptom2: "Sudden difficulty breathing, shortness of breath, or choking",
    emergencySymptom3: "Sudden weakness, facial drooping, or numbness on one side of the body",
    emergencySymptom4: "Severe, sudden unbearable headache or loss of consciousness",
    emergencySymptom5: "Uncontrolled profuse bleeding or suspected accidental poisoning",
    emergencyFirstAidTitle: "Immediate First-Aid Actions While Waiting for Ambulance",
    emergencyFirstAid1: "Stay calm and keep the patient seated or lying down comfortably.",
    emergencyFirstAid2: "Loosen tight clothing around the neck and chest to aid breathing.",
    emergencyFirstAid3: "Do not administer food, water, or unprescribed pills.",
    emergencyFirstAid4: "Keep doors unlocked and ensure the address is clearly visible for responders.",

    // Shared Patient Navigation & Dashboard
    navAIChat: "AI Chat",
    patientDashboard: "Patient Dashboard",
    patientId: "Patient ID",
    email: "Email",
    verifiedLocalContacts: "View verified local emergency contacts",
    viewEmergencyContacts: "View contacts",
    profileUnavailable: "Profile unavailable",
    notAvailable: "Not available",
    yearsAbbrev: "years",
    todayHealthOverview: "Today's Health Overview",
    todayHealthOverviewHelp: "Select a metric or log today's health data to record your values.",
    noDataRecorded: "No data recorded",
    waterGoal: "Daily Goal: 3.0 Liters",
    sleepGoal: "Target: 8.0 hours",
    stepsGoal: "Goal: 10,000 steps",
    exerciseGoal: "Target: 60 minutes active",
    weightNotRecorded: "Weight not recorded",
    weightRecorded: "Recorded weight",
    loggedToday: "Logged today",
    logged: "Logged",
    goalReached: "of goal",
    sleepGoalReached: "Sleep target reached",
    sleepGoalNotReached: "Below sleep target",
    averageSteps: "7-Day Average Steps",
    averageSleep: "Average Sleep Duration",
    averageWater: "Average Water Intake",
    totalExercise: "Total Active Time",
    chartStepsTab: "Steps & Activity",
    chartSleepTab: "Sleep & Hydration",
    chartTooltip: "Chart details",
    chartNoData: "Daily chart data is not available yet. Review your recorded entries in Health History.",
    weeklyComparisonNoData: "Not enough recorded health data to compare weeks.",
    previousWeek: "Previous:",
    dailyWellnessTip: "Daily Wellness Tip",
    wellnessTipDefault: "A healthy routine begins with regular hydration, movement, and rest.",
    nextTip: "Next Tip",
    nextTipTitle: "Read another wellness tip",
    newTipDisplayed: "A new wellness tip is displayed.",
    healthDataFormHelp: "Record your health data for today. Your dashboard will update after saving.",
    waterIntakeLabel: "Water Intake (Liters)",
    waterPlaceholder: "Enter litres",
    sleepDurationLabel: "Sleep Duration (Hours)",
    sleepPlaceholder: "Enter hours",
    exerciseDurationLabel: "Exercise Duration (Minutes)",
    exercisePlaceholder: "Enter minutes",
    weightOptional: "Weight (kg) — Optional",
    weightPlaceholder: "Enter weight",
    stepsPlaceholder: "Enter steps",
    openTracker: "Open Daily Health Tracker",
    saveHealthData: "Save Health Data",
    healthDataSaved: "Health data saved.",
    healthDataSaveError: "Health data could not be saved. Please try again.",
    profileLoadError: "Your profile could not be loaded. Please refresh the page.",
    healthLoadError: "Today's health data could not be loaded. Please refresh the page.",
    aiStatusTitle: "AI Connection Status",
    aiStatusChecking: "Checking AI connection...",
    aiStatusCheckingMessage: "Checking the current AI provider configuration.",
    aiConnectedGemini: "Gemini API configured",
    aiConnectedClaude: "Claude API configured",
    aiProviderConfigured: "Configuration is present. A live connection is confirmed when an AI request succeeds. Model:",
    aiUnavailable: "AI service unavailable",
    aiUnavailableMessage: "No live AI provider is currently configured. AI features may not respond until configuration is available.",
    aiStatusLoadError: "The AI status could not be checked. Please try again.",
    currentHealthParameters: "Current Health Parameters",
    openAIAnalysis: "Open AI Health Analysis",
    reportEmptyState: "Recorded health reports are available on the Health History page.",
    appointmentsEmptyState: "Your appointments are managed on the appointments page.",
    footerRegister: "Register New Patient",
    backToTop: "Back to Top",
    privacy: "Privacy",
    support: "Support",
    dashboardError: "Some dashboard information could not be loaded.",
    closeModal: "Close modal",
    closeSidebar: "Close sidebar",
    concernFitness: "Physical Fitness",
    concernGeneral: "General Wellness",
    concernNutrition: "Nutrition",
    concernOther: "Other",
    concernSleep: "Sleep Problems",
    concernStress: "Stress Management",
    concernWeight: "Weight Management",
    confirmLogout: "Confirm Logout",
    dashboardDocumentTitle: "Patient Dashboard – HealthMate AI",
    editProfile: "Edit Profile",
    editProfileHelp: "Update your profile details. Changes will be saved to your account.",
    emailOptional: "Email Address (Optional)",
    healthProgressSubtitle: "Review recorded wellness trends across activity, rest, and hydration.",
    healthProgressTitle: "Health Progress & Weekly Charts",
    healthSummaryReport: "Health Summary Report",
    locationCityState: "Location (City, State)",
    logOut: "Log Out",
    openAppointments: "Open Appointments",
    openHealthHistory: "Open Health History",
    openPDFReports: "Open PDF Reports",
    sevenDayRetrospective: "7-Day Retrospective",
    sexFemale: "Female",
    sexMale: "Male",
    sexOther: "Other",
    sexPreferNotToSay: "Prefer not to say",
    stayOnDashboard: "Stay on Dashboard",
    switchPatient: "Switch Patient",
    toggleNavigation: "Toggle navigation menu",
    updateProfile: "Update Profile",
    logWaterTitle: "Click to log water intake",
    logSleepTitle: "Click to log sleep duration",
    logStepsTitle: "Click to log daily steps",
    logExerciseTitle: "Click to log exercise duration",
    logWeightTitle: "Click to log weight",
    hoursAbbrev: "hours",
    litresAbbrev: "L",
    stepsUnit: "steps",
    minutesAbbrev: "minutes",
    weeklyComparisonLoadError: "Weekly health comparison could not be loaded.",
    profileSaved: "Profile updated successfully.",
    profileSaveError: "Profile changes could not be saved. Please try again.",
    footerCopyright: "© 2026 HealthMate AI. All rights reserved. Wellness and health management.",
    modalAppointmentsTitle: "My Scheduled Appointments",
    languageSelector: "Language selector",
    mainNavigation: "Main navigation",
    dashboardNavigation: "Dashboard navigation",
    clinicalCompanion: "Your health companion",
    actionCompleted: "Action completed successfully",
    viewEditProfileTitle: "View and edit patient profile",
    healthHistoryLoadError: "Health history could not be loaded. Please refresh the page.",
    welcomeHeading: "Welcome",
    kilogramsAbbrev: "kg",
    logoutConfirmQuestion: "Are you sure you want to log out of your HealthMate AI dashboard?",
    logoutConfirmReturn: "You can return to the registration page to register as a new patient or log back into your existing record.",
    quickActionsTitle: "Quick Actions",
    quickActionsSubtitle: "One-click clinical tasks",
    analyseHealthWithAI: "Analyse My Health with AI",
    viewHealthReports: "View Health Reports",
    findDoctor: "Find a Doctor",
    myAppointments: "My Appointments"
  },

  kn: {
    // Brand & Common
    appName: "ಹೆಲ್ತ್‌ಮೇಟ್ AI",
    tagline: "ಬುದ್ಧಿವಂತ ವೈದ್ಯಕೀಯ ಕ್ಷೇಮ ಮತ್ತು ಆರೋಗ್ಯ ಸಹಾಯಕ",
    emergencyHelp: "ತುರ್ತು ನೆರವು",
    langEn: "English",
    langKn: "ಕನ್ನಡ",
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    save: "ಉಳಿಸಿ",
    cancel: "ರದ್ದುಮಾಡಿ",
    confirm: "ದೃಢೀಕರಿಸಿ",
    delete: "ಅಳಿಸಿ",
    close: "ಮುಚ್ಚಿ",
    statusActive: "ಸಕ್ರಿಯ",
    statusInactive: "ನಿಷ್ಕ್ರಿಯ",
    demoDataNotice: "ಮಾದರಿ ಪ್ರೊಫೈಲ್ ಸಕ್ರಿಯವಾಗಿದೆ",

    // Navigation
    navDashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    navTracker: "ದೈನಂದಿನ ಆರೋಗ್ಯ ಟ್ರ್ಯಾಕರ್",
    navAIAnalysis: "AI ಆರೋಗ್ಯ ವಿಶ್ಲೇಷಣೆ",
    navHistory: "ಆರೋಗ್ಯ ಇತಿಹಾಸ",
    navDoctors: "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ",
    navAppointments: "ನನ್ನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು",
    navReminders: "ಸ್ಮಾರ್ಟ್ ಜ್ಞಾಪನೆಗಳು",
    navEmergency: "ತುರ್ತು ನೆರವು",
    navProfile: "ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    navLogout: "ಲಾಗ್‌ಔಟ್",

    // Dashboard Hero & Metrics
    welcomeBack: "ಮರಳಿ ಸ್ವಾಗತ",
    dailyOverviewSubtitle: "ಇಲ್ಲಿ ನಿಮ್ಮ ಸಮಗ್ರ ದೈನಂದಿನ ಆರೋಗ್ಯ ಅವಲೋಕನ, ಪ್ರಗತಿ ಚಾರ್ಟ್‌ಗಳು ಮತ್ತು ಕಾಳಜಿ ಯೋಜನೆ ಲಭ್ಯವಿದೆ.",
    logHealthDataBtn: "ಇಂದಿನ ಆರೋಗ್ಯ ವಿವರ ದಾಖಲಿಸಿ",
    viewAIRecommendationsBtn: "AI ಶಿಫಾರಸುಗಳನ್ನು ವೀಕ್ಷಿಸಿ",
    patientProfile: "ರೋಗಿಯ ಪ್ರೊಫೈಲ್",
    verifiedPatient: "ಪರಿಶೀಲಿತ ರೋಗಿ",
    fullName: "ಪೂರ್ಣ ಹೆಸರು",
    age: "ವಯಸ್ಸು",
    sex: "ಲಿಂಗ",
    location: "ಸ್ಥಳ",
    primaryConcern: "ಮುಖ್ಯ ಆರೋಗ್ಯ ಕಾಳಜಿ",

    // Vitals Cards
    vitalSleep: "ನಿದ್ರೆಯ ಅವಧಿ",
    vitalWater: "ನೀರಿನ ಸೇವನೆ",
    vitalSteps: "ದೈನಂದಿನ ಹೆಜ್ಜೆಗಳು",
    vitalExercise: "ವ್ಯಾಯಾಮದ ಅವಧಿ",
    vitalWeight: "ತೂಕ",
    vitalStress: "ಒತ್ತಡದ ಮಟ್ಟ",
    vitalMood: "ಮನಸ್ಥಿತಿ",

    // Feature 2: Weekly Health Comparison
    weeklyComparisonTitle: "ವಾರದ ಜೀವನಶೈಲಿ ಹೋಲಿಕೆ",
    weeklyComparisonSubtitle: "ಆರೋಗ್ಯಕರ ಅಭ್ಯಾಸಗಳನ್ನು ಗುರುತಿಸಲು ಪ್ರಸ್ತುತ 7 ದಿನಗಳ ಅಭ್ಯಾಸಗಳನ್ನು ಹಿಂದಿನ 7 ದಿನಗಳೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತಿದೆ.",
    weeklyComparisonDisclaimer: "ಗಮನಿಸಿ: ಈ ಹೋಲಿಕೆಯು ಕೇವಲ ಜೀವನಶೈಲಿ ಅಭ್ಯಾಸಗಳ ಬದಲಾವಣೆಯನ್ನು ತೋರಿಸುತ್ತದೆ. ಇದು ಯಾವುದೇ ವೈದ್ಯಕೀಯ ಅಪಾಯದ ಸ್ಕೋರ್ ಅಥವಾ ರೋಗನಿರ್ಣಯವಲ್ಲ.",
    currentWeekAvg: "ಪ್ರಸ್ತುತ ವಾರದ ಸರಾಸರಿ",
    prevWeekAvg: "ಹಿಂದಿನ ವಾರದ ಸರಾಸರಿ",
    lifestyleTrend: "ಜೀವನಶೈಲಿ ಪ್ರವೃತ್ತಿ",
    improvement: "ಸುಧಾರಣೆ",
    stableHabit: "ಸ್ಥಿರವಾಗಿದೆ",
    needsFocus: "ಸುಧಾರಣೆಗೆ ಅವಕಾಶವಿದೆ",
    comparisonSleepExplanation: "ನಿದ್ರೆಯ ಅವಧಿಯ ಬದಲಾವಣೆಯು ನಿಮ್ಮ ದಿನಚರಿಯ ಸ್ಥಿರತೆಯನ್ನು ಪ್ರತಿಬಿಂಬಿಸುತ್ತದೆ.",
    comparisonWaterExplanation: "ನೀರಿನ ಸೇವನೆಯು ದೈನಂದಿನ ಜಲಸಂಚಯನ ಗುರಿಯನ್ನು ಹೇಗೆ ತಲುಪುತ್ತಿದ್ದೀರಿ ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತದೆ.",
    comparisonStepsExplanation: "ಹೆಜ್ಜೆಗಳ ಸಂಖ್ಯೆಯು ನಿಮ್ಮ ದೈನಂದಿನ ಶಾರೀರಿಕ ಚಲನವಲನದ ಬದಲಾವಣೆಯನ್ನು ತಿಳಿಸುತ್ತದೆ.",
    comparisonExerciseExplanation: "ವ್ಯಾಯಾಮದ ಅವಧಿಯು ನಿಮ್ಮ ವಾರದ ಏರೋಬಿಕ್ ಚಟುವಟಿಕೆಯನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡುತ್ತದೆ.",

    // Feature 1: Smart Reminders
    remindersTitle: "ಸ್ಮಾರ್ಟ್ ಆರೋಗ್ಯ ಜ್ಞಾಪನೆಗಳು",
    remindersSubtitle: "ನೀರು ಕುಡಿಯುವುದು, ವ್ಯಾಯಾಮ, ನಿದ್ರೆ ಮತ್ತು ವೈದ್ಯರು ನಿಗದಿಪಡಿಸಿದ ಔಷಧಿ ವೇಳಾಪಟ್ಟಿಗಳನ್ನು ಸರಿಯಾಗಿ ಪಾಲಿಸಿ.",
    remWaterTitle: "ನೀರು ಕುಡಿಯುವ ಜ್ಞಾಪನೆ",
    remExerciseTitle: "ದೈನಂದಿನ ವ್ಯಾಯಾಮ ಮತ್ತು ನಡಿಗೆ",
    remSleepTitle: "ನಿದ್ರೆ ಮತ್ತು ವಿಶ್ರಾಂತಿ ವೇಳಾಪಟ್ಟಿ",
    remMedsTitle: "ಔಷಧಿ ಸೇವನೆ ವೇಳಾಪಟ್ಟಿ",
    remMedsNotice: "ಔಷಧಿ ಎಚ್ಚರಿಕೆಗಳು ನೀವು ಅಥವಾ ನಿಮ್ಮ ವೈದ್ಯರು ನಮೂದಿಸಿದ ವೇಳಾಪಟ್ಟಿಯ ಮೇಲೆ ಮಾತ್ರ ಆಧಾರಿತವಾಗಿವೆ. ಹೆಲ್ತ್‌ಮೇಟ್ ಎಂದಿಗೂ ತಾನಾಗಿಯೇ ಔಷಧಿಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ.",
    addReminderBtn: "ಹೊಸ ಜ್ಞಾಪನೆ ಸೇರಿಸಿ",
    testReminderBtn: "ಅಧಿಸೂಚನೆ ಪರೀಕ್ಷಿಸಿ",
    reminderEnabled: "ಸಕ್ರಿಯವಾಗಿದೆ",
    reminderDisabled: "ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ",
    enableAll: "ಎಲ್ಲವನ್ನೂ ಸಕ್ರಿಯಗೊಳಿಸಿ",

    // Feature 4: AI Health Chatbot
    chatTitle: "AI ಆರೋಗ್ಯ ಮತ್ತು ಕ್ಷೇಮ ಚಾಟ್‌ಬಾಟ್",
    chatSubtitle: "ಜೆಮಿನಿ AI ಚಾಲಿತ • ಸಾಮಾನ್ಯ ಕ್ಷೇಮ ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ",
    chatPlaceholder: "ಕ್ಷೇಮ ಪ್ರಶ್ನೆ ಕೇಳಿ (ಉದಾ: 'ಉತ್ತಮ ನಿದ್ರೆ ಹೇಗೆ ಪಡೆಯುವುದು?', 'ದಿನಕ್ಕೆ ಎಷ್ಟು ನೀರು ಕುಡಿಯಬೇಕು?')...",
    chatDisclaimer: "ಹೆಲ್ತ್‌ಮೇಟ್ AI ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಕ್ಷೇಮ ಸಲಹೆಗಳನ್ನು ನೀಡುತ್ತದೆ, ರೋಗನಿರ್ಣಯ ಅಥವಾ ಔಷಧಿಯನ್ನಲ್ಲ. ಗಂಭೀರ ರೋಗಲಕ್ಷಣಗಳಿಗಾಗಿ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    chatEmergencyWarning: "ತುರ್ತು ಲಕ್ಷಣ ಪತ್ತೆಯಾಗಿದೆ: ನಿಮಗೆ ತೀವ್ರ ಎದೆನೋವು ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ಇದ್ದರೆ, ತಕ್ಷಣ 112 / 108 ಗೆ ಕರೆ ಮಾಡಿ.",
    chatSendBtn: "ಕಳುಹಿಸಿ",
    chatPromptHydration: "💧 ದಿನಕ್ಕೆ ಎಷ್ಟು ನೀರು ಕುಡಿಯಬೇಕು?",
    chatPromptSleep: "🌙 ಉತ್ತಮ ನಿದ್ರೆಗೆ ಸಲಹೆಗಳು?",
    chatPromptDesk: "🧘 ಆಯಾಸ ಕಡಿಮೆ ಮಾಡುವುದು ಹೇಗೆ?",

    // Feature 5: Profile & Settings
    profileSettingsTitle: "ಪ್ರೊಫೈಲ್ ಮತ್ತು ಗೌಪ್ಯತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    profileTabPersonal: "ವೈಯಕ್ತಿಕ ವಿವರಗಳು",
    profileTabSecurity: "ಸುರಕ್ಷತಾ ಪಿನ್ / ಪಾಸ್‌ವರ್ಡ್",
    profileTabPrivacy: "ಗೌಪ್ಯತೆ ಮತ್ತು ಒಪ್ಪಿಗೆ",
    profileTabDataErasure: "ಮಾಹಿತಿ ಅಳಿಸುವಿಕೆ ವಿನಂತಿ",
    currentPasswordLabel: "ಪ್ರಸ್ತುತ ಪಾಸ್‌ವರ್ಡ್ / ಪಿನ್",
    newPasswordLabel: "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ / ಪಿನ್",
    confirmNewPasswordLabel: "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
    updatePasswordBtn: "ಪಾಸ್‌ವರ್ಡ್ ನವೀಕರಿಸಿ",
    dataErasureNotice: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್, ದೈನಂದಿನ ಟ್ರ್ಯಾಕಿಂಗ್ ದಾಖಲೆಗಳು ಮತ್ತು ಸಮಾಲೋಚನೆ ಇತಿಹಾಸವನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ. ಈ ಕ್ರಿಯೆಯನ್ನು ಹಿಂಪಡೆಯಲಾಗುವುದಿಲ್ಲ.",
    typeDeletePrompt: "ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲು DELETE ಎಂದು ಟೈಪ್ ಮಾಡಿ:",
    deleteDataBtn: "ನನ್ನ ಡೇಟಾವನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ",

    // Feature 6: Emergency Information
    emergencyTitle: "ತುರ್ತು ವೈದ್ಯಕೀಯ ಸೇವೆಗಳು",
    emergencyHeroWarning: "ಮುಖ್ಯ ಎಚ್ಚರಿಕೆ: ಹೆಲ್ತ್‌ಮೇಟ್ AI ಸಾಮಾನ್ಯ ಕ್ಷೇಮ ವೇದಿಕೆಯಾಗಿದ್ದು, ತುರ್ತು ವೈದ್ಯಕೀಯ ಸೇವೆಯಲ್ಲ. ನೀವು ಜೀವಕ್ಕೆ ಅಪಾಯವಿರುವ ಸ್ಥಿತಿಯಲ್ಲಿದ್ದರೆ, ತಕ್ಷಣ ಸ್ಥಳೀಯ ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡಿ.",
    emergencyDial112: "ರಾಷ್ಟ್ರೀಯ ಸಾರ್ವತ್ರಿಕ ತುರ್ತು ಸಂಖ್ಯೆ",
    emergencyDial108: "ಆಂಬ್ಯುಲೆನ್ಸ್ ಸೇವೆ",
    emergencyDial14416: "ಟೆಲಿ-ಮಾನಸ್ ಮಾನಸಿಕ ಆರೋಗ್ಯ ಸಹಾಯವಾಣಿ",
    emergencyDialPoison: "ವಿಷ ನಿಯಂತ್ರಣ ಕೇಂದ್ರ",
    emergencyDialPhysician: "24/7 ವೈದ್ಯಕೀಯ ಸಹಾಯವಾಣಿ",
    emergencySymptomsTitle: "ತಕ್ಷಣ ತುರ್ತು ಚಿಕಿತ್ಸೆ ಪಡೆಯಬೇಕಾದ ಸಂದರ್ಭಗಳು",
    emergencySymptom1: "ತೀವ್ರ ಎದೆನೋವು, ಕೈ ಅಥವಾ ದವಡೆಗೆ ಹರಡುವ ಒತ್ತಡ",
    emergencySymptom2: "ಉಸಿರಾಟದ ತೀವ್ರ ತೊಂದರೆ ಅಥವಾ ಉಸಿರುಗಟ್ಟುವಿಕೆ",
    emergencySymptom3: "ಮುಖದ ಒಂದು ಭಾಗ ಜೋತುಬೀಳುವುದು ಅಥವಾ ಹಠಾತ್ ದೌರ್ಬಲ್ಯ",
    emergencySymptom4: "ತೀವ್ರ ತಲೆನೋವು ಅಥವಾ ಪ್ರಜ್ಞೆ ತಪ್ಪುವುದು",
    emergencySymptom5: "ವಿಷ ಸೇವನೆ ಅಥವಾ ನಿಲ್ಲದ ರಕ್ತಸ್ರಾವ",
    emergencyFirstAidTitle: "ಆಂಬ್ಯುಲೆನ್ಸ್ ಬರುವವರೆಗೆ ಮಾಡಬೇಕಾದ ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ",
    emergencyFirstAid1: "ಶಾಂತರಾಗಿರಿ ಮತ್ತು ರೋಗಿಯನ್ನು ಆರಾಮದಾಯಕವಾಗಿ ಕೂರಿಸಿ ಅಥವಾ ಮಲಗಿಸಿ.",
    emergencyFirstAid2: "ಉಸಿರಾಟ ಸರಾಗವಾಗಲು ಕುತ್ತಿಗೆ ಮತ್ತು ಎದೆಯ ಬಿಗಿಯಾದ ಬಟ್ಟೆಗಳನ್ನು ಸಡಿಲಗೊಳಿಸಿ.",
    emergencyFirstAid3: "ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ ನೀರು, ಆಹಾರ ಅಥವಾ ಮಾತ್ರೆಗಳನ್ನು ನೀಡಬೇಡಿ.",
    emergencyFirstAid4: "ಆಂಬ್ಯುಲೆನ್ಸ್ ಸಿಬ್ಬಂದಿ ತಕ್ಷಣ ಗುರುತಿಸಲು ಬಾಗಿಲು ತೆರೆದಿಡಿ.",

    // Shared Patient Navigation & Dashboard
    navAIChat: "AI ಸಂಭಾಷಣೆ",
    patientDashboard: "ರೋಗಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    patientId: "ರೋಗಿ ಗುರುತು ಸಂಖ್ಯೆ",
    email: "ಇಮೇಲ್",
    verifiedLocalContacts: "ಪರಿಶೀಲಿತ ಸ್ಥಳೀಯ ತುರ್ತು ಸಂಪರ್ಕಗಳನ್ನು ನೋಡಿ",
    viewEmergencyContacts: "ಸಂಪರ್ಕಗಳನ್ನು ನೋಡಿ",
    profileUnavailable: "ಪ್ರೊಫೈಲ್ ಲಭ್ಯವಿಲ್ಲ",
    notAvailable: "ಲಭ್ಯವಿಲ್ಲ",
    yearsAbbrev: "ವರ್ಷ",
    todayHealthOverview: "ಇಂದಿನ ಆರೋಗ್ಯ ಅವಲೋಕನ",
    todayHealthOverviewHelp: "ನಿಮ್ಮ ಆರೋಗ್ಯದ ವಿವರಗಳನ್ನು ದಾಖಲಿಸಲು ಅಳತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಇಂದಿನ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಿ.",
    noDataRecorded: "ಯಾವುದೇ ಮಾಹಿತಿ ದಾಖಲಾಗಿಲ್ಲ",
    waterGoal: "ದೈನಂದಿನ ಗುರಿ: 3.0 ಲೀಟರ್",
    sleepGoal: "ಗುರಿ: 8.0 ಗಂಟೆ",
    stepsGoal: "ಗುರಿ: 10,000 ಹೆಜ್ಜೆಗಳು",
    exerciseGoal: "ಗುರಿ: 60 ನಿಮಿಷಗಳ ಚಟುವಟಿಕೆ",
    weightNotRecorded: "ತೂಕ ದಾಖಲಾಗಿಲ್ಲ",
    weightRecorded: "ತೂಕ ದಾಖಲಾಗಿದೆ",
    loggedToday: "ಇಂದು ದಾಖಲಾಗಿದೆ",
    logged: "ದಾಖಲಾಗಿದೆ",
    goalReached: "ಗುರಿಯಲ್ಲಿ",
    sleepGoalReached: "ನಿದ್ರೆಯ ಗುರಿ ತಲುಪಿದೆ",
    sleepGoalNotReached: "ನಿದ್ರೆಯ ಗುರಿ ತಲುಪಿಲ್ಲ",
    averageSteps: "7 ದಿನಗಳ ಸರಾಸರಿ ಹೆಜ್ಜೆಗಳು",
    averageSleep: "ಸರಾಸರಿ ನಿದ್ರೆಯ ಅವಧಿ",
    averageWater: "ಸರಾಸರಿ ನೀರಿನ ಸೇವನೆ",
    totalExercise: "ಒಟ್ಟು ಚಟುವಟಿಕೆಯ ಸಮಯ",
    chartStepsTab: "ಹೆಜ್ಜೆಗಳು ಮತ್ತು ಚಟುವಟಿಕೆ",
    chartSleepTab: "ನಿದ್ರೆ ಮತ್ತು ನೀರಿನ ಸೇವನೆ",
    chartTooltip: "ಚಾರ್ಟ್ ವಿವರಗಳು",
    chartNoData: "ದೈನಂದಿನ ಚಾರ್ಟ್ ಮಾಹಿತಿ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ. ದಾಖಲಿಸಿದ ವಿವರಗಳನ್ನು ಆರೋಗ್ಯ ಇತಿಹಾಸದಲ್ಲಿ ನೋಡಿ.",
    weeklyComparisonNoData: "ವಾರಗಳನ್ನು ಹೋಲಿಸಲು ಸಾಕಷ್ಟು ಆರೋಗ್ಯದ ವಿವರಗಳು ದಾಖಲಾಗಿಲ್ಲ.",
    previousWeek: "ಹಿಂದಿನದು:",
    dailyWellnessTip: "ದೈನಂದಿನ ಕ್ಷೇಮ ಸಲಹೆ",
    wellnessTipDefault: "ನಿಯಮಿತವಾಗಿ ನೀರು ಕುಡಿಯುವುದು, ಚಲನವಲನ ಮತ್ತು ವಿಶ್ರಾಂತಿ ಆರೋಗ್ಯಕರ ದಿನಚರಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತವೆ.",
    nextTip: "ಮುಂದಿನ ಸಲಹೆ",
    nextTipTitle: "ಮತ್ತೊಂದು ಕ್ಷೇಮ ಸಲಹೆ ಓದಿ",
    newTipDisplayed: "ಹೊಸ ಕ್ಷೇಮ ಸಲಹೆಯನ್ನು ತೋರಿಸಲಾಗಿದೆ.",
    healthDataFormHelp: "ಇಂದಿನ ಆರೋಗ್ಯದ ವಿವರಗಳನ್ನು ದಾಖಲಿಸಿ. ಉಳಿಸಿದ ನಂತರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ನವೀಕರಿಸುತ್ತದೆ.",
    waterIntakeLabel: "ನೀರಿನ ಸೇವನೆ (ಲೀಟರ್)",
    waterPlaceholder: "ಲೀಟರ್ ನಮೂದಿಸಿ",
    sleepDurationLabel: "ನಿದ್ರೆಯ ಅವಧಿ (ಗಂಟೆಗಳು)",
    sleepPlaceholder: "ಗಂಟೆಗಳನ್ನು ನಮೂದಿಸಿ",
    exerciseDurationLabel: "ವ್ಯಾಯಾಮದ ಅವಧಿ (ನಿಮಿಷಗಳು)",
    exercisePlaceholder: "ನಿಮಿಷಗಳನ್ನು ನಮೂದಿಸಿ",
    weightOptional: "ತೂಕ (ಕೆ.ಜಿ.) — ಐಚ್ಛಿಕ",
    weightPlaceholder: "ತೂಕ ನಮೂದಿಸಿ",
    stepsPlaceholder: "ಹೆಜ್ಜೆಗಳ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ",
    openTracker: "ದೈನಂದಿನ ಆರೋಗ್ಯ ದಾಖಲೆಯನ್ನು ತೆರೆಯಿರಿ",
    saveHealthData: "ಆರೋಗ್ಯದ ವಿವರಗಳನ್ನು ಉಳಿಸಿ",
    healthDataSaved: "ಆರೋಗ್ಯದ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
    healthDataSaveError: "ಆರೋಗ್ಯದ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    profileLoadError: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.",
    healthLoadError: "ಇಂದಿನ ಆರೋಗ್ಯದ ವಿವರಗಳನ್ನು ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.",
    aiStatusTitle: "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಸಂಪರ್ಕದ ಸ್ಥಿತಿ",
    aiStatusChecking: "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    aiStatusCheckingMessage: "ಪ್ರಸ್ತುತ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಸೇವೆಯ ಸಂಯೋಜನೆಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ.",
    aiConnectedGemini: "ಜೆಮಿನಿ API ಸಂಯೋಜಿಸಲಾಗಿದೆ",
    aiConnectedClaude: "ಕ್ಲಾಡ್ API ಸಂಯೋಜಿಸಲಾಗಿದೆ",
    aiProviderConfigured: "ಸಂಯೋಜನೆ ಇದೆ. AI ವಿನಂತಿ ಯಶಸ್ವಿಯಾದಾಗ ಮಾತ್ರ ಸಂಪರ್ಕ ದೃಢವಾಗುತ್ತದೆ. ಮಾದರಿ:",
    aiUnavailable: "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ",
    aiUnavailableMessage: "ಪ್ರಸ್ತುತ ಯಾವುದೇ ನೇರ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಸೇವೆ ಸಂಯೋಜಿಸಿಲ್ಲ. ಸಂಯೋಜನೆ ಲಭ್ಯವಾಗುವವರೆಗೆ ಈ ಸೌಲಭ್ಯಗಳು ಕಾರ್ಯನಿರ್ವಹಿಸದಿರಬಹುದು.",
    aiStatusLoadError: "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಸೇವೆಯ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    currentHealthParameters: "ಪ್ರಸ್ತುತ ಆರೋಗ್ಯದ ವಿವರಗಳು",
    openAIAnalysis: "ಆರೋಗ್ಯ ವಿಶ್ಲೇಷಣೆಯನ್ನು ತೆರೆಯಿರಿ",
    reportEmptyState: "ದಾಖಲಿಸಿದ ಆರೋಗ್ಯ ವರದಿಗಳು ಆರೋಗ್ಯ ಇತಿಹಾಸ ಪುಟದಲ್ಲಿವೆ.",
    appointmentsEmptyState: "ನಿಮ್ಮ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳನ್ನು ಪ್ರತ್ಯೇಕ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಪುಟದಲ್ಲಿ ನಿರ್ವಹಿಸಿ.",
    footerRegister: "ಹೊಸ ರೋಗಿಯನ್ನು ನೋಂದಾಯಿಸಿ",
    backToTop: "ಮೇಲಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    privacy: "ಗೌಪ್ಯತೆ",
    support: "ಸಹಾಯ",
    dashboardError: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನ ಕೆಲವು ಮಾಹಿತಿಯನ್ನು ತೆರೆಯಲಾಗಲಿಲ್ಲ.",
    closeModal: "ವಿಂಡೋ ಮುಚ್ಚಿ",
    closeSidebar: "ಪಕ್ಕದ ಪಟ್ಟಿಯನ್ನು ಮುಚ್ಚಿ",
    concernFitness: "ದೈಹಿಕ ಕ್ಷಮತೆ",
    concernGeneral: "ಸಾಮಾನ್ಯ ಕ್ಷೇಮ",
    concernNutrition: "ಪೋಷಣೆ",
    concernOther: "ಇತರೆ",
    concernSleep: "ನಿದ್ರೆಯ ಸಮಸ್ಯೆಗಳು",
    concernStress: "ಒತ್ತಡ ನಿರ್ವಹಣೆ",
    concernWeight: "ತೂಕ ನಿರ್ವಹಣೆ",
    confirmLogout: "ನಿರ್ಗಮನವನ್ನು ದೃಢೀಕರಿಸಿ",
    dashboardDocumentTitle: "ರೋಗಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ – ಹೆಲ್ತ್‌ಮೇಟ್ AI",
    editProfile: "ಪ್ರೊಫೈಲ್ ತಿದ್ದುಪಡಿ",
    editProfileHelp: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಿ. ಬದಲಾವಣೆಗಳನ್ನು ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ.",
    emailOptional: "ಇಮೇಲ್ ವಿಳಾಸ (ಐಚ್ಛಿಕ)",
    healthProgressSubtitle: "ದಾಖಲಿಸಿದ ಚಟುವಟಿಕೆ, ವಿಶ್ರಾಂತಿ ಮತ್ತು ನೀರಿನ ಸೇವನೆಯ ಪ್ರವೃತ್ತಿಗಳನ್ನು ನೋಡಿ.",
    healthProgressTitle: "ಆರೋಗ್ಯದ ಪ್ರಗತಿ ಮತ್ತು ವಾರದ ಚಾರ್ಟ್‌ಗಳು",
    healthSummaryReport: "ಆರೋಗ್ಯ ಸಾರಾಂಶ ವರದಿ",
    locationCityState: "ಸ್ಥಳ (ನಗರ, ರಾಜ್ಯ)",
    logOut: "ನಿರ್ಗಮಿಸಿ",
    openAppointments: "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ",
    openHealthHistory: "ಆರೋಗ್ಯ ಇತಿಹಾಸ ತೆರೆಯಿರಿ",
    openPDFReports: "PDF ವರದಿಗಳನ್ನು ತೆರೆಯಿರಿ",
    sevenDayRetrospective: "7 ದಿನಗಳ ಹಿಂದಿನ ಅವಲೋಕನ",
    sexFemale: "ಮಹಿಳೆ",
    sexMale: "ಪುರುಷ",
    sexOther: "ಇತರೆ",
    sexPreferNotToSay: "ಹೇಳಲು ಇಷ್ಟವಿಲ್ಲ",
    stayOnDashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲೇ ಇರಿ",
    switchPatient: "ರೋಗಿಯನ್ನು ಬದಲಿಸಿ",
    toggleNavigation: "ನ್ಯಾವಿಗೇಶನ್ ಮೆನು ತೆರೆದು ಮುಚ್ಚಿ",
    updateProfile: "ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಿ",
    logWaterTitle: "ನೀರಿನ ಸೇವನೆಯನ್ನು ದಾಖಲಿಸಲು ಆಯ್ಕೆಮಾಡಿ",
    logSleepTitle: "ನಿದ್ರೆಯ ಅವಧಿಯನ್ನು ದಾಖಲಿಸಲು ಆಯ್ಕೆಮಾಡಿ",
    logStepsTitle: "ದೈನಂದಿನ ಹೆಜ್ಜೆಗಳನ್ನು ದಾಖಲಿಸಲು ಆಯ್ಕೆಮಾಡಿ",
    logExerciseTitle: "ವ್ಯಾಯಾಮದ ಅವಧಿಯನ್ನು ದಾಖಲಿಸಲು ಆಯ್ಕೆಮಾಡಿ",
    logWeightTitle: "ತೂಕವನ್ನು ದಾಖಲಿಸಲು ಆಯ್ಕೆಮಾಡಿ",
    hoursAbbrev: "ಗಂಟೆ",
    litresAbbrev: "ಲೀಟರ್",
    stepsUnit: "ಹೆಜ್ಜೆಗಳು",
    minutesAbbrev: "ನಿಮಿಷ",
    weeklyComparisonLoadError: "ವಾರದ ಆರೋಗ್ಯ ಹೋಲಿಕೆಯನ್ನು ತೆರೆಯಲಾಗಲಿಲ್ಲ.",
    profileSaved: "ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲಾಗಿದೆ.",
    profileSaveError: "ಪ್ರೊಫೈಲ್ ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    footerCopyright: "© 2026 ಹೆಲ್ತ್‌ಮೇಟ್ AI. ಎಲ್ಲ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ. ಕ್ಷೇಮ ಮತ್ತು ಆರೋಗ್ಯ ನಿರ್ವಹಣೆ.",
    modalAppointmentsTitle: "ನನ್ನ ನಿಗದಿತ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು",
    languageSelector: "ಭಾಷೆಯ ಆಯ್ಕೆ",
    mainNavigation: "ಮುಖ್ಯ ನ್ಯಾವಿಗೇಶನ್",
    dashboardNavigation: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ನ್ಯಾವಿಗೇಶನ್",
    clinicalCompanion: "ನಿಮ್ಮ ಆರೋಗ್ಯ ಸಹಾಯಕ",
    actionCompleted: "ಕಾರ್ಯ ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ",
    viewEditProfileTitle: "ರೋಗಿಯ ಪ್ರೊಫೈಲ್ ನೋಡಿ ಮತ್ತು ತಿದ್ದುಪಡಿ ಮಾಡಿ",
    healthHistoryLoadError: "ಆರೋಗ್ಯ ಇತಿಹಾಸ ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.",
    welcomeHeading: "ಸ್ವಾಗತ",
    kilogramsAbbrev: "ಕಿ.ಗ್ರಾಂ",
    logoutConfirmQuestion: "ನಿಮ್ಮ ಹೆಲ್ತ್‌ಮೇಟ್ AI ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ ನಿರ್ಗಮಿಸಲು ನೀವು ಖಚಿತವಾಗಿದ್ದೀರಾ?",
    logoutConfirmReturn: "ಹೊಸ ರೋಗಿಯಾಗಿ ನೋಂದಾಯಿಸಲು ಅಥವಾ ನಿಮ್ಮ ಈಗಿನ ಖಾತೆಗೆ ಮತ್ತೆ ಪ್ರವೇಶಿಸಲು ನೋಂದಣಿ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಬಹುದು.",
    quickActionsTitle: "ತ್ವರಿತ ಕಾರ್ಯಗಳು",
    quickActionsSubtitle: "ಒಂದು ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಆರೋಗ್ಯ ಸೇವೆಗಳು",
    analyseHealthWithAI: "AI ಮೂಲಕ ನನ್ನ ಆರೋಗ್ಯವನ್ನು ವಿಶ್ಲೇಷಿಸಿ",
    viewHealthReports: "ಆರೋಗ್ಯ ವರದಿಗಳನ್ನು ನೋಡಿ",
    findDoctor: "ವೈದ್ಯರನ್ನು ಹುಡುಕಿ",
    myAppointments: "ನನ್ನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು"
  }
};

class HealthMateI18nManager {
  constructor() {
    const storedLanguage = localStorage.getItem("healthmate_lang");
    this.currentLanguage = storedLanguage === "kn" || storedLanguage === "en" ? storedLanguage : "en";
  }

  init() {
    this.normalizePatientNavigation();
    this.ensureLanguageSwitcher();
    this.applyTranslations();
    this.setupLanguageSwitchers();
    this.loadPatientSidebarProfile();
  }

  getLanguage() {
    return this.currentLanguage;
  }

  setLanguage(lang) {
    if (lang !== "en" && lang !== "kn") {
      lang = "en";
    }
    this.currentLanguage = lang;
    localStorage.setItem("healthmate_lang", lang);
    this.applyTranslations();

    // Trigger custom event so reactive components (charts, chatbot) can refresh
    window.dispatchEvent(new CustomEvent("healthmate:languageChanged", { detail: { language: lang } }));
  }

  t(key) {
    const dict = HealthMateTranslations[this.currentLanguage] || HealthMateTranslations.en;
    return dict[key] || HealthMateTranslations.en[key] || key;
  }

  applyTranslations() {
    document.documentElement.lang = this.currentLanguage === "kn" ? "kn" : "en";

    // Translate standard elements with [data-i18n]
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const translation = this.t(key);
      if (translation) {
        el.textContent = translation;
      }
    });

    // Translate placeholder attributes with [data-i18n-placeholder]
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const translation = this.t(key);
      if (translation) {
        el.setAttribute("placeholder", translation);
      }
    });

    // Translate title attributes with [data-i18n-title]
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      const translation = this.t(key);
      if (translation) {
        el.setAttribute("title", translation);
      }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      el.setAttribute("aria-label", this.t(key));
    });

    // Update active state on any language switch buttons
    document.querySelectorAll(".lang-switch-btn").forEach((btn) => {
      const targetLang = btn.getAttribute("data-lang");
      if (targetLang === this.currentLanguage) {
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
      } else {
        btn.classList.remove("active");
        btn.setAttribute("aria-pressed", "false");
      }
    });
  }

  setupLanguageSwitchers() {
    document.querySelectorAll(".lang-switch-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const targetLang = btn.getAttribute("data-lang");
        this.setLanguage(targetLang);
      });
    });
  }

  normalizePatientNavigation() {
    if (document.body.dataset.userRole === "doctor" || window.location.pathname.startsWith("/doctor/")) return;
    const nav = document.querySelector(".dashboard-sidebar .sidebar-nav");
    if (!nav) return;

    const links = [
      ["/dashboard", "dashboard", "navDashboard", '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>'],
      ["/ai-analysis", "ai-analysis", "navAIAnalysis", '<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>'],
      ["/ai-chat", "ai-chat", "navAIChat", '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'],
      ["/doctors", "find-doctors", "navDoctors", '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'],
      ["/history", "health-history", "navHistory", '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/>'],
      ["/reminders", "smart-reminders", "navReminders", '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'],
      ["/emergency", "emergency", "navEmergency", '<polygon points="12 2 2 22 22 22 12 2"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'],
      ["/profile", "my-profile", "navProfile", '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>']
    ];
    const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
    const navLinks = links.map(([href, navKey, i18nKey, icon]) => {
      const active = currentPath === href;
      const emergencyStyle = href === "/emergency" ? ' style="color:#dc2626;font-weight:600;"' : "";
      return `<a href="${href}" class="sidebar-link${active ? " active" : ""}" data-nav="${navKey}" id="navSidebar${navKey.replace(/(^|-)([a-z])/g, (_, __, letter) => letter.toUpperCase())}"${active ? ' aria-current="page"' : ""}><svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="${href === "/emergency" ? "#dc2626" : "currentColor"}" stroke-width="2">${icon}</svg><span data-i18n="${i18nKey}"${emergencyStyle}>${this.t(i18nKey)}</span></a>`;
    });
    nav.innerHTML = `${navLinks.join("")}<a href="/logout" class="sidebar-link sidebar-link-logout" data-nav="logout" id="navSidebarLogout"><svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg><span data-i18n="navLogout">${this.t("navLogout")}</span></a>`;
  }

  ensureLanguageSwitcher() {
    if (document.querySelector(".lang-switcher")) return;
    const nav = document.querySelector(".dashboard-sidebar .sidebar-nav");
    if (!nav) return;
    const switcher = document.createElement("div");
    switcher.className = "lang-switcher sidebar-language-switcher";
    switcher.setAttribute("aria-label", this.t("languageSelector"));
    switcher.innerHTML = '<button type="button" class="lang-switch-btn" data-lang="en" aria-label="English">EN</button><button type="button" class="lang-switch-btn" data-lang="kn" aria-label="Kannada">ಕನ್ನಡ</button>';
    const logout = nav.querySelector(".sidebar-link-logout");
    nav.insertBefore(switcher, logout || null);
  }

  async loadPatientSidebarProfile() {
    if (!document.querySelector(".dynamic-patient-name") || document.body.classList.contains("dashboard-page")) return;
    try {
      const response = await fetch("/api/patient/profile", { credentials: "same-origin" });
      const result = await response.json();
      if (!response.ok || !result.success || result.role !== "patient" || !result.profile) {
        throw new Error(result.message || "Patient profile could not be loaded.");
      }

      const profile = result.profile;
      document.querySelectorAll(".dynamic-patient-name").forEach((el) => {
        el.textContent = profile.fullName || this.t("profileUnavailable");
      });
      const initials = (profile.fullName || "").split(/\s+/).filter(Boolean).map((part) => part[0].toUpperCase()).slice(0, 2).join("") || "—";
      document.querySelectorAll(".dynamic-avatar-initial").forEach((el) => {
        el.textContent = initials;
      });
      const id = document.getElementById("sidebarUserId");
      if (id) id.textContent = profile.id ? `${this.t("patientId")}: ${profile.id}` : "";
    } catch (error) {
      console.error("Patient sidebar profile could not be loaded:", error);
    }
  }
}

// Global instance
window.HealthMateI18n = new HealthMateI18nManager();

document.addEventListener("DOMContentLoaded", () => {
  window.HealthMateI18n.init();
});
