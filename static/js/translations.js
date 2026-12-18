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
    emergencyFirstAid4: "Keep doors unlocked and ensure the address is clearly visible for responders."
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
    emergencyFirstAid4: "ಆಂಬ್ಯುಲೆನ್ಸ್ ಸಿಬ್ಬಂದಿ ತಕ್ಷಣ ಗುರುತಿಸಲು ಬಾಗಿಲು ತೆರೆದಿಡಿ."
  }
};

class HealthMateI18nManager {
  constructor() {
    this.currentLanguage = localStorage.getItem("healthmate_lang") || "en";
  }

  init() {
    this.applyTranslations();
    this.setupLanguageSwitchers();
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
}

// Global instance
window.HealthMateI18n = new HealthMateI18nManager();

document.addEventListener("DOMContentLoaded", () => {
  window.HealthMateI18n.init();
});
