# HealthMate AI – AI-Based Patient Health Analysis & Doctor Consultation Platform

**HealthMate AI** is a full-stack healthcare wellness and teleconsultation web application built with **Python Flask**, **SQLite**, **Google Gemini AI**, **ReportLab**, and a responsive white-and-light-blue clinical UI. It empowers patients to track daily lifestyle habits, receive non-diagnostic AI wellness insights, export clinical-grade PDF reports, manage smart reminders, consult verified doctors with explicit consent-based report sharing, and switch seamlessly between **English** and **Kannada (ಕನ್ನಡ)**.

> **Clinical Disclaimer:** HealthMate AI is an informational wellness tracking platform. It does **not** diagnose diseases, prescribe medications, or replace emergency medical services.

---

## ✨ Features

1. **Patient Portal & Authentication**: Secure sign-in (`/login`), registration (`/register`), and logout (`/logout`) with **Werkzeug password hashing** and Flask HTTP-only session cookies.
2. **Patient Health Dashboard** (`/dashboard`): Personalized overview with daily vitals cards, 7-day charts, wellness tips, and quick actions.
3. **Daily Health Tracker** (`/tracker`): Log water intake, sleep duration, daily steps, exercise minutes, food habits, stress level, mood, and weight with SQLite persistence.
4. **AI Health Analysis** (`/ai-analysis`): 10-section personalized wellness analysis powered by **Google Gemini API** (with automatic structured demo mode when `GEMINI_API_KEY` is not set).
5. **Health History & PDF Reports** (`/history`): Filter entries (Last 7 days, Last 30 days, Custom range), view comparative charts, preview PDF reports inline, and download **ReportLab PDF** summaries.
6. **Doctor Consultation Module** (`/doctors`, `/appointments`): Search and filter verified doctors by specialty, location, and consultation fee; book appointments with **explicit consent** to share wellness summaries; simulated payment; cancel appointments.
7. **Doctor Portal & Admin Verification** (`/doctor/portal`, `/admin`): Separate practitioner registration/login; new doctors remain `pending` until explicitly verified/approved by an administrator.
8. **Smart Health Reminders** (`/reminders`): Manage hydration, exercise, sleep, and patient/doctor-entered medication schedules with enable/disable toggles and in-app notifications.
9. **Weekly Lifestyle Comparison**: Compares current week vs. previous week lifestyle metrics (explicitly **not** a medical risk score).
10. **Multilingual Health Assistant**: Instant **English** and **Kannada (ಕನ್ನಡ)** UI & chatbot support.
11. **AI Health Chatbot**: Floating Gemini-powered wellness assistant with automatic acute emergency keyword detection.
12. **Profile & Privacy Settings** (`/profile`): Update personal details, change password/PIN, toggle report-sharing consent, and request permanent GDPR-style data deletion.
13. **Emergency Clinical Helplines** (`/emergency`): Prominent non-emergency disclaimer and one-tap emergency helpline numbers (`112`, `108`, `14416`, Poison Control).

---

## 🛠️ Technology Stack

- **Backend**: Python 3.9+, Flask 3.1, Werkzeug Security (`generate_password_hash` / `check_password_hash`)
- **Database**: SQLite (`healthmate.db`, auto-initialized on startup) + MySQL schema (`schema.sql`)
- **AI Engine**: Google Gemini API (`google-generativeai`, `gemini-1.5-flash`) with offline structured fallback
- **PDF Generation**: Python ReportLab (`pdf_report_generator.py`)
- **Frontend**: HTML5, CSS3 (Responsive Healthcare Design System), Vanilla JavaScript, Chart.js

---

## 📦 Installation Instructions

1. **Navigate to the project directory**:
   ```powershell
   cd c:\Users\hp\.gemini\antigravity\scratch\healthmate-ai
   ```

2. **Create and activate a Python virtual environment** (if not already active):
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

3. **Install dependencies**:
   ```powershell
   python -m pip install -r requirements.txt
   ```

---

## ⚙️ Gemini API Setup

1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Obtain a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
3. Open `.env` and set your key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   SECRET_KEY=replace-with-a-long-random-secret-key
   ```
   > **Note:** Never commit `.env` to version control (`.gitignore` already excludes `.env`). If `GEMINI_API_KEY` is omitted or left as the placeholder, HealthMate AI automatically runs in **Demo AI Mode** with realistic structured wellness responses.

---

## 🗄️ Database Setup

- **Automatic SQLite Setup (Default)**:
  No manual steps are required. Running `app.py` automatically creates `healthmate.db` via `database.py`, builds all 6 tables (`patients`, `health_entries`, `ai_analyses`, `doctors`, `appointments`, `reminders`), and seeds **synthetic demo accounts** with hashed passwords.
- **Optional MySQL Setup**:
  A production MySQL schema is provided in `schema.sql` (`mysql -u root -p < schema.sql`).

---

## ▶️ How to Run the Application

1. Start the Flask server:
   ```powershell
   .\.venv\Scripts\python.exe app.py
   ```
2. Open your browser and visit:
   ```
   http://127.0.0.1:5000/
   ```
3. Run the automated backend & security test suite:
   ```powershell
   .\.venv\Scripts\python.exe test_server.py
   .\.venv\Scripts\python.exe verify_frontend.py
   ```

---

## 🧪 Demo Account Instructions

All demo accounts use **synthetic, non-real data**:

- **Patient Demo Account** (or click **"Quick Demo Login"** on `/login`):
  - **Email / Patient ID**: `alex.morgan@example.com` or `HM-DEMO01`
  - **PIN / Password**: `1234`
- **Doctor Demo Accounts** (on `/doctor/portal`):
  - **Email / License**: `dr.sarah.jenkins@healthmate.ai` or `MED-KA-49821`
  - **Password**: `doctor123`
- **Admin Verification Dashboard**:
  - Visit `/admin` to inspect pending doctor registrations (e.g. *Dr. Elena Rostova, MD*) and approve or reject credentials.
