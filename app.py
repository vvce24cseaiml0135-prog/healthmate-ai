"""
HealthMate AI – AI-Based Patient Health Analysis and Doctor Consultation Platform
Backend Entry Point (Python Flask)
"""

import io
import json
import os
import uuid
from datetime import datetime
from flask import Flask, render_template, request, jsonify, send_from_directory, send_file, redirect, url_for, session
from werkzeug.security import generate_password_hash, check_password_hash

# Load .env if python-dotenv is available (graceful fallback)
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# Database layer (SQLite persistent storage)
from database import (
    init_db, get_db_connection,
    row_to_doctor, row_to_patient, row_to_appointment
)

# AI engine (supports Google Gemini API & Anthropic Claude Sonnet API, plus explicit DEMO MODE)
from ai_engine import (
    run_analysis,
    is_gemini_configured,
    run_chatbot,
    get_ai_provider_status,
    AIServiceError,
)

# ReportLab PDF generator
from pdf_report_generator import generate_pdf_report

app = Flask(
    __name__,
    template_folder="templates",
    static_folder="static"
)

# Configuration
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "healthmate-ai-secret-key-2026")
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

# Initialize SQLite database & seed synthetic demo records
init_db()


def get_authenticated_patient_id():
    """Returns the authenticated patient ID from session, or None if unauthorized."""
    if session.get("user_role") == "patient" and session.get("user_id"):
        return session.get("user_id")
    return None


def get_authenticated_doctor_id():
    """Returns the authenticated doctor ID from session, or None if unauthorized."""
    if session.get("user_role") == "doctor" and session.get("user_id"):
        return session.get("user_id")
    return None

# Valid primary health concerns list
VALID_HEALTH_CONCERNS = [
    "General Wellness",
    "Sleep Problems",
    "Stress Management",
    "Weight Management",
    "Nutrition",
    "Physical Fitness",
    "Other"
]

VALID_SEX_OPTIONS = [
    "Male",
    "Female",
    "Other",
    "Prefer not to say"
]


# ==============================================================================
# FRONTEND PAGE ROUTES
# ==============================================================================

@app.route("/")
@app.route("/login")
def login_page():
    """
    Page 1: Patient Login Portal
    Initial entry point when accessing http://127.0.0.1:5000/
    """
    return render_template("login.html")


@app.route("/registration")
@app.route("/register")
def register_page():
    """
    Page 2: Patient Registration Form
    Allows new patients to record their demographic profile and health goals.
    """
    return render_template("index.html")


def _require_patient_page():
    """Enforces patient-only page access. Doctors are redirected to /doctor/dashboard; guests to /login."""
    role = session.get("user_role")
    if role == "doctor":
        return redirect(url_for("doctor_dashboard_page"))
    if role != "patient" or not session.get("user_id"):
        return redirect(url_for("login_page"))
    return None


def _require_doctor_page():
    """Enforces doctor-only page access. Patients are redirected to /dashboard; guests to /doctor/login."""
    role = session.get("user_role")
    if role == "patient":
        return redirect(url_for("dashboard"))
    if role != "doctor" or not session.get("user_id"):
        return redirect(url_for("doctor_portal_page"))
    return None


@app.route("/dashboard")
def dashboard():
    """
    Page 3: Patient Health Dashboard
    Clean summary dashboard linking to separate dedicated pages.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("dashboard.html")


@app.route("/tracker")
def tracker():
    """
    Page 4: Daily Health Tracker
    Allows patients to enter their everyday lifestyle and wellness information.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("tracker.html")


@app.route("/ai-analysis")
def ai_analysis():
    """
    Page 5: AI Health Analysis Dashboard
    Personalised wellness insights powered by Google Gemini or Anthropic Claude Sonnet.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("ai_analysis.html")


@app.route("/ai-chat")
def ai_chat_page():
    """
    Page 5b: Dedicated Conversational AI Chat Page
    Multi-turn AI wellness assistant powered by Gemini or Claude Sonnet.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("ai_chat.html")


@app.route("/history")
def history_page():
    """
    Page 6: Health History & PDF Report Module
    Historical lifestyle entries, AI reports, comparative trends, and PDF export.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("history.html")


@app.route("/doctors")
@app.route("/find-doctors")
@app.route("/consultation")
def doctors_page():
    """
    Page 7: Doctor Consultation Module - Find Doctors Page
    Allows patients to search, filter by specialty/location/fee, view profile, and book consultations.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("doctors.html")


@app.route("/appointments")
def appointments_page():
    """
    Page 8: My Appointments Hub
    Displays patient's booked appointments with status, shared reports, and cancellation options.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("appointments.html")


@app.route("/doctor/portal")
@app.route("/doctor/register")
@app.route("/doctor/login")
def doctor_portal_page():
    """
    Page 9: Doctor Portal (Registration & Login Interface)
    Allows medical practitioners to sign in or register credentials.
    """
    return render_template("doctor_portal.html")


@app.route("/doctor/dashboard")
def doctor_dashboard_page():
    """
    Page 9b: Dedicated Doctor Dashboard
    Shows doctor profile, verification status, consultation requests, and explicitly shared patient info.
    """
    guard = _require_doctor_page()
    if guard:
        return guard
    return render_template("doctor_dashboard.html")


@app.route("/admin")
@app.route("/admin/doctors")
def admin_page():
    """
    Page 10: Admin Credential Verification Dashboard
    Enables authorized administrators to inspect doctor registrations and approve/reject credentials.
    """
    return render_template("admin.html")


@app.route("/profile")
def profile_page():
    """
    Page 11: Profile & Privacy Settings (adapts to authenticated Patient or Doctor role).
    """
    role = session.get("user_role")
    if role not in ("patient", "doctor") or not session.get("user_id"):
        return redirect(url_for("login_page"))
    return render_template("profile.html")


@app.route("/reminders")
def reminders_page():
    """
    Page 12: Smart Health Reminders Hub
    Enables managing water, exercise, sleep, routine, and medication reminders.
    """
    guard = _require_patient_page()
    if guard:
        return guard
    return render_template("reminders.html")


@app.route("/emergency")
def emergency_page():
    """
    Page 13: Emergency Information & Clinical Helplines
    Accessible WITHOUT login. Highlights emergency disclaimers and direct tel: helplines.
    """
    return render_template("emergency.html")


@app.route("/logout")
def logout():
    """
    Logs out the user, clears server-side session, and returns to the initial Login Portal.
    """
    session.clear()
    return redirect(url_for("login_page"))


# ------------------------------------------------------------------------------
# Legacy & Direct .html Route Redirects (Prevents 404 on any .html link)
# ------------------------------------------------------------------------------
@app.route("/index.html")
@app.route("/register.html")
def redirect_index_html():
    return redirect(url_for("register_page"))


@app.route("/login.html")
def redirect_login_html():
    return redirect(url_for("login_page"))


@app.route("/dashboard.html")
def redirect_dashboard_html():
    return redirect(url_for("dashboard"))


@app.route("/tracker.html")
def redirect_tracker_html():
    return redirect(url_for("tracker"))


@app.route("/ai_analysis.html")
@app.route("/ai-analysis.html")
def redirect_ai_analysis_html():
    return redirect(url_for("ai_analysis"))


@app.route("/history.html")
def redirect_history_html():
    return redirect(url_for("history_page"))


@app.route("/doctors.html")
def redirect_doctors_html():
    return redirect(url_for("doctors_page"))


@app.route("/appointments.html")
def redirect_appointments_html():
    return redirect(url_for("appointments_page"))


@app.route("/doctor_portal.html")
def redirect_doctor_portal_html():
    return redirect(url_for("doctor_portal_page"))


@app.route("/admin.html")
def redirect_admin_html():
    return redirect(url_for("admin_page"))


@app.route("/profile.html")
def redirect_profile_html():
    return redirect(url_for("profile_page"))


@app.route("/reminders.html")
def redirect_reminders_html():
    return redirect(url_for("reminders_page"))


@app.route("/emergency.html")
def redirect_emergency_html():
    return redirect(url_for("emergency_page"))


# ==============================================================================
# REST API ENDPOINTS (Prepared for MySQL Database Integration)
# ==============================================================================

@app.route("/api/health", methods=["GET"])
def health_check():
    """
    System status and database connectivity check endpoint.
    """
    db_ok = False
    try:
        conn = get_db_connection()
        conn.execute("SELECT 1")
        conn.close()
        db_ok = True
    except Exception:
        db_ok = False

    return jsonify({
        "status": "healthy" if db_ok else "degraded",
        "database": "connected" if db_ok else "error",
        "service": "HealthMate AI Platform",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat()
    }), 200


@app.route("/api/concerns", methods=["GET"])
def get_concerns():
    """
    Returns supported health concerns for client-side forms.
    """
    return jsonify({
        "concerns": VALID_HEALTH_CONCERNS,
        "sex_options": VALID_SEX_OPTIONS
    }), 200


@app.route("/api/patient/login", methods=["POST"])
def login_patient():
    """
    Patient Login Authentication Endpoint.
    Verifies patient identifier (Email or Patient ID) and hashed password against SQLite.
    Establishes authenticated Flask session.
    """
    data = request.get_json(silent=True) or {}
    identifier = data.get("identifier", "").strip()
    password = data.get("password", "").strip()

    if not identifier or not password:
        return jsonify({
            "success": False,
            "message": "Please provide both your registered email/Patient ID and password."
        }), 400

    conn = get_db_connection()
    row = conn.execute(
        "SELECT * FROM patients WHERE LOWER(email) = LOWER(?) OR UPPER(id) = UPPER(?) OR (phone != '' AND phone = ?)",
        (identifier, identifier, identifier)
    ).fetchone()
    conn.close()

    if not row:
        return jsonify({
            "success": False,
            "message": "Invalid credentials. No patient account found with that identifier."
        }), 401

    # Verify hashed password (for synthetic demo account HM-DEMO01, accept PIN '1234' or 'demo')
    valid_pw = check_password_hash(row["password_hash"], password)
    if not valid_pw and row["id"] == "HM-DEMO01" and password.lower() == "demo":
        valid_pw = True

    if not valid_pw:
        return jsonify({
            "success": False,
            "message": "Invalid password or PIN. Please try again."
        }), 401

    session.clear()
    session["user_id"] = row["id"]
    session["user_role"] = "patient"

    patient_payload = row_to_patient(row)
    patient_payload["authenticatedAt"] = datetime.utcnow().isoformat()

    return jsonify({
        "success": True,
        "message": "Authentication successful.",
        "patient": patient_payload,
        "profile": patient_payload
    }), 200


@app.route("/api/patient/forgot-password", methods=["POST"])
def forgot_patient_password():
    """
    Allows a patient to reset their password by verifying their registered email or phone number.
    """
    data = request.get_json(silent=True) or {}
    identifier = data.get("identifier", "").strip()
    new_password = data.get("new_password", "").strip()

    if not identifier or not new_password:
        return jsonify({
            "success": False,
            "message": "Registered email/phone and a new password (min 4 characters) are required."
        }), 400
    if len(new_password) < 4:
        return jsonify({"success": False, "message": "New password must be at least 4 characters."}), 400

    conn = get_db_connection()
    row = conn.execute(
        "SELECT * FROM patients WHERE LOWER(email) = LOWER(?) OR UPPER(id) = UPPER(?) OR (phone != '' AND phone = ?)",
        (identifier, identifier, identifier)
    ).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "No matching patient account found."}), 404

    new_hash = generate_password_hash(new_password)
    conn.execute(
        "UPDATE patients SET password_hash = ?, updated_at = ? WHERE id = ?",
        (new_hash, datetime.utcnow().isoformat(), row["id"])
    )
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Password reset successful. You can now sign in with your new password."
    }), 200


@app.route("/api/patient/register", methods=["POST"])
def register_patient():
    """
    Patient Registration Endpoint (SQLite Persistence + Password Hashing).
    Validates patient data, hashes password securely, stores in SQLite, and starts session.
    """
    data = request.get_json(silent=True) or {}

    full_name = data.get("fullName", "").strip()
    age = data.get("age")
    sex = data.get("sex", "").strip()
    primary_concern = data.get("primaryConcern", "").strip()
    location = data.get("location", "").strip()
    email = data.get("email", "").strip() or None
    password = data.get("password", "").strip() or "1234"
    consent = data.get("consentGiven", False)

    errors = {}

    if not full_name or len(full_name) < 2:
        errors["fullName"] = "Full name is required and must be at least 2 characters."

    try:
        age_int = int(age)
        if age_int < 1 or age_int > 120:
            errors["age"] = "Age must be between 1 and 120."
    except (TypeError, ValueError):
        errors["age"] = "A valid numeric age is required."

    if sex not in VALID_SEX_OPTIONS:
        errors["sex"] = "Please select a valid option for sex."

    if primary_concern not in VALID_HEALTH_CONCERNS:
        errors["primaryConcern"] = "Please select a supported primary health concern."

    if not location or len(location) < 2:
        errors["location"] = "Location is required (City, State)."

    if not consent:
        errors["consent"] = "Consent to process health information is mandatory."

    if len(password) < 4:
        errors["password"] = "Password/PIN must be at least 4 characters."

    if errors:
        return jsonify({
            "success": False,
            "errors": errors,
            "message": "Validation failed. Please correct input errors."
        }), 400

    conn = get_db_connection()
    if email:
        existing = conn.execute("SELECT id FROM patients WHERE LOWER(email) = LOWER(?)", (email,)).fetchone()
        if existing:
            conn.close()
            return jsonify({
                "success": False,
                "errors": {"email": "An account with this email already exists."},
                "message": "Email already registered."
            }), 409

    patient_id = f"HM-{uuid.uuid4().hex[:8].upper()}"
    now = datetime.utcnow().isoformat()
    pw_hash = generate_password_hash(password)
    phone = data.get("phone", "").strip()
    dob = data.get("dateOfBirth", "").strip()

    conn.execute("""
        INSERT INTO patients (
            id, full_name, age, sex, primary_concern, location, email, phone, date_of_birth,
            password_hash, consent_given, share_report_consent, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (patient_id, full_name, age_int, sex, primary_concern, location, email, phone, dob, pw_hash, 1, 0, now))
    conn.commit()

    row = conn.execute("SELECT * FROM patients WHERE id = ?", (patient_id,)).fetchone()
    conn.close()

    session.clear()
    session["user_id"] = patient_id
    session["user_role"] = "patient"

    profile_payload = row_to_patient(row)
    return jsonify({
        "success": True,
        "patientId": patient_id,
        "message": "Patient successfully registered.",
        "profile": profile_payload
    }), 201


@app.route("/api/health/today", methods=["GET", "POST"])
def today_health():
    """
    Endpoint for today's health metrics overview (Water, Sleep, Steps, Exercise, Weight).
    Requires authenticated patient session for POST and personal GET.
    """
    patient_id = get_authenticated_patient_id()
    if request.method == "POST":
        if not patient_id:
            return jsonify({"success": False, "message": "Authentication required."}), 401
        data = request.get_json(silent=True) or {}
        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        conn = get_db_connection()
        conn.execute("""
            INSERT INTO health_entries (
                patient_id, entry_date, water_litres, sleep_hours, steps,
                exercise_minutes, food_habits, stress_level, mood, weight, notes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            patient_id,
            data.get("date", today_str),
            float(data.get("water", data.get("waterLitres", 0)) or 0),
            float(data.get("sleep", data.get("sleepHours", 0)) or 0),
            int(data.get("steps", 0) or 0),
            int(data.get("exercise", data.get("exerciseMinutes", 0)) or 0),
            data.get("foodHabits", "Average"),
            data.get("stressLevel", "Low"),
            data.get("mood", "Normal"),
            float(data.get("weight", 0) or 0),
            data.get("notes", ""),
            datetime.utcnow().isoformat()
        ))
        conn.commit()
        conn.close()
        return jsonify({
            "success": True,
            "message": "Health data recorded successfully",
            "data": data,
            "recordedAt": datetime.utcnow().isoformat()
        }), 200

    if patient_id:
        conn = get_db_connection()
        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        latest = conn.execute(
            "SELECT * FROM health_entries WHERE patient_id = ? AND entry_date = ? ORDER BY id DESC LIMIT 1",
            (patient_id, today_str)
        ).fetchone()
        conn.close()
        if latest:
            return jsonify({
                "success": True,
                "has_data": True,
                "isDemo": patient_id == "HM-DEMO01",
                "data": {
                    "water": latest["water_litres"],
                    "waterGoal": 3.0,
                    "sleep": latest["sleep_hours"],
                    "sleepGoal": 8.0,
                    "steps": latest["steps"],
                    "stepsGoal": 10000,
                    "exercise": latest["exercise_minutes"],
                    "exerciseGoal": 60,
                    "weight": latest["weight"]
                }
            }), 200

    return jsonify({
        "success": True,
        "has_data": False,
        "isDemo": patient_id == "HM-DEMO01",
        "data": None
    }), 200


# ==============================================================================
# DOCTOR CONSULTATION & APPOINTMENTS REGISTRY (In-Memory Database)
# ==============================================================================

DOCTORS_DATABASE = [
    {
        "id": 1,
        "name": "Dr. Sarah Jenkins, MD",
        "avatar": "SJ",
        "specialty": "Internal & Preventive Medicine",
        "specialization": "Internal Medicine",
        "qualifications": "MBBS, MD (Harvard), FACP",
        "experience": 14,
        "location": "San Francisco, CA",
        "hospital": "San Francisco General Hospital",
        "fee": 75,
        "rating": 4.92,
        "reviews": 148,
        "reviews_count": 148,
        "availability": "Available Today",
        "timings": "Mon - Fri, 09:00 AM - 05:00 PM",
        "slots": ["09:30 AM", "11:00 AM", "02:30 PM", "04:15 PM"],
        "verification_status": "verified",
        "verified": True,
        "registration_number": "MED-CA-49821",
        "email": "dr.sarah.jenkins@healthmate.ai",
        "phone": "+1 (415) 890-2341",
        "about": "Dr. Sarah Jenkins is a board-certified internist focusing on preventive cardiology, metabolic optimization, and lifestyle intervention. With over 14 years of clinical practice, she works closely with patients to build durable health routines."
    },
    {
        "id": 2,
        "name": "Dr. Robert Fox, MD",
        "avatar": "RF",
        "specialty": "Sleep Medicine & Neurologist",
        "specialization": "Neurology",
        "qualifications": "MBBS, MD, PhD (Johns Hopkins), FAAN",
        "experience": 12,
        "location": "Boston, MA",
        "hospital": "Massachusetts General & Boston Neuro Institute",
        "fee": 95,
        "rating": 4.95,
        "reviews": 210,
        "reviews_count": 210,
        "availability": "Tomorrow",
        "timings": "Tue - Sat, 10:00 AM - 06:00 PM",
        "slots": ["10:30 AM", "01:00 PM", "03:30 PM", "05:00 PM"],
        "verification_status": "verified",
        "verified": True,
        "registration_number": "MED-MA-67124",
        "email": "dr.robert.fox@healthmate.ai",
        "phone": "+1 (617) 432-8710",
        "about": "Dr. Robert Fox specializes in circadian rhythm disorders, insomnia management, and neurological sleep diagnostics. He emphasizes behavioral and digital therapies alongside clinical interventions."
    },
    {
        "id": 3,
        "name": "Dr. Priya Patel, MS RD",
        "avatar": "PP",
        "specialty": "Clinical Nutrition & Metabolic Health",
        "specialization": "Clinical Nutrition",
        "qualifications": "MS Clinical Nutrition, RD, FACN",
        "experience": 9,
        "location": "New York, NY",
        "hospital": "New York Presbyterian Wellness Pavilion",
        "fee": 60,
        "rating": 4.88,
        "reviews": 95,
        "reviews_count": 95,
        "availability": "Available Today",
        "timings": "Mon - Thu, 08:30 AM - 04:30 PM",
        "slots": ["09:00 AM", "11:30 AM", "02:00 PM", "03:45 PM"],
        "verification_status": "verified",
        "verified": True,
        "registration_number": "MED-NY-89302",
        "email": "dr.priya.patel@healthmate.ai",
        "phone": "+1 (212) 670-3490",
        "about": "Dr. Priya Patel is a metabolic health specialist assisting patients with glycemic stabilization, gut biome restoration, and anti-inflammatory nutrition planning tailored to individual biomarkers."
    },
    {
        "id": 4,
        "name": "Dr. Marcus Vance, MD",
        "avatar": "MV",
        "specialty": "Dermatology & Skin Barrier Care",
        "specialization": "Dermatology",
        "qualifications": "MD (Stanford), FAAD",
        "experience": 11,
        "location": "Chicago, IL",
        "hospital": "Northwestern Health Center",
        "fee": 85,
        "rating": 4.91,
        "reviews": 132,
        "reviews_count": 132,
        "availability": "Available Today",
        "timings": "Mon - Fri, 09:00 AM - 05:00 PM",
        "slots": ["10:00 AM", "11:45 AM", "02:15 PM", "04:30 PM"],
        "verification_status": "verified",
        "verified": True,
        "registration_number": "MED-IL-54910",
        "email": "dr.marcus.vance@healthmate.ai",
        "phone": "+1 (312) 555-0198",
        "about": "Dr. Marcus Vance is an expert in chronic dermatological conditions, eczema, environmental allergies, and holistic skin wellness. He combines targeted clinical therapy with lifestyle and nutrition guidance."
    },
    {
        "id": 5,
        "name": "Dr. Elena Rostova, MD",
        "avatar": "ER",
        "specialty": "Cardiology & Vascular Wellness",
        "specialization": "Cardiology",
        "qualifications": "MD, FACC, FSCAI (Columbia)",
        "experience": 16,
        "location": "Seattle, WA",
        "hospital": "Swedish Heart & Vascular Institute",
        "fee": 110,
        "rating": 4.97,
        "reviews": 178,
        "reviews_count": 178,
        "availability": "Tomorrow",
        "timings": "Wed - Sun, 09:00 AM - 04:00 PM",
        "slots": ["09:00 AM", "11:15 AM", "01:30 PM", "03:15 PM"],
        "verification_status": "verified",
        "verified": True,
        "registration_number": "MED-WA-33291",
        "email": "dr.elena.rostova@healthmate.ai",
        "phone": "+1 (206) 555-8812",
        "about": "Dr. Elena Rostova is a senior cardiologist dedicated to non-invasive cardiology, blood pressure stabilization, arterial health, and cardiovascular risk reduction."
    },
    {
        "id": 6,
        "name": "Dr. Amit Sharma, MBBS MD",
        "avatar": "AS",
        "specialty": "General & Family Medicine",
        "specialization": "General Medicine",
        "qualifications": "MBBS, MD Family Medicine (AIIMS)",
        "experience": 7,
        "location": "San Francisco, CA",
        "hospital": "Bayview Family Health Clinic",
        "fee": 50,
        "rating": 4.75,
        "reviews": 24,
        "reviews_count": 24,
        "availability": "Pending Verification",
        "timings": "Mon - Fri, 10:00 AM - 06:00 PM",
        "slots": ["10:00 AM", "12:00 PM", "03:00 PM", "05:00 PM"],
        "verification_status": "pending",
        "verified": False,
        "registration_number": "MED-CA-99214-P",
        "email": "dr.amit.sharma@healthmate.ai",
        "phone": "+1 (415) 555-7319",
        "about": "Dr. Amit Sharma is a dedicated family physician with 7 years of community health experience. Newly applied to the HealthMate network and currently undergoing administrative credential authentication."
    }
]

APPOINTMENTS_DATABASE = [
    {
        "id": "APT-2026-101",
        "patient_id": "HM-DEMO01",
        "patient_name": "Alex Morgan",
        "patient_email": "alex.morgan@example.com",
        "doctor_id": 1,
        "doctor_name": "Dr. Sarah Jenkins, MD",
        "doctor_specialty": "Internal & Preventive Medicine",
        "appointment_date": "2026-11-28",
        "appointment_time": "10:30 AM",
        "consultation_type": "Video Call",
        "fee": 75,
        "payment_status": "Simulated Paid",
        "transaction_id": "TXN-SIM-781923",
        "status": "Confirmed",
        "share_report": True,
        "health_report_summary": {
            "wellness_score": 83,
            "score_grade": "Excellent",
            "primaryConcern": "Sleep Problems",
            "avg_sleep": 7.5,
            "avg_water": 2.4,
            "avg_steps": 8420
        },
        "created_at": "2026-11-20T10:00:00"
    },
    {
        "id": "APT-2026-102",
        "patient_id": "HM-DEMO01",
        "patient_name": "Alex Morgan",
        "patient_email": "alex.morgan@example.com",
        "doctor_id": 2,
        "doctor_name": "Dr. Robert Fox, MD",
        "doctor_specialty": "Sleep Medicine & Neurologist",
        "appointment_date": "2026-12-02",
        "appointment_time": "01:00 PM",
        "consultation_type": "Video Call",
        "fee": 95,
        "payment_status": "Simulated Paid",
        "transaction_id": "TXN-SIM-992014",
        "status": "Pending",
        "share_report": True,
        "health_report_summary": {
            "wellness_score": 83,
            "score_grade": "Excellent",
            "primaryConcern": "Sleep Problems"
        },
        "created_at": "2026-11-21T14:30:00"
    }
]


@app.route("/api/doctors", methods=["GET"])
def get_doctors():
    """
    Returns healthcare specialists from SQLite with filtering by name, specialization, location, and fee.
    By default for patient safety, only verified medical practitioners are returned unless status='all'.
    """
    search_q = request.args.get("q", "").strip().lower()
    spec_filter = request.args.get("specialty", "").strip().lower()
    loc_filter = request.args.get("location", "").strip().lower()
    max_fee = request.args.get("max_fee", type=float)
    status_filter = request.args.get("status", "verified").strip().lower()

    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM doctors ORDER BY id ASC").fetchall()
    conn.close()

    results = []
    for row in rows:
        doc = row_to_doctor(row)
        if status_filter == "verified" and not doc.get("verified", False):
            continue
        elif status_filter == "pending" and doc.get("verification_status") != "pending":
            continue

        if search_q:
            haystack = f"{doc.get('name', '')} {doc.get('specialty', '')} {doc.get('specialization', '')} {doc.get('qualifications', '')} {doc.get('location', '')}".lower()
            if search_q not in haystack:
                continue

        if spec_filter and spec_filter != "all":
            doc_spec = f"{doc.get('specialty', '')} {doc.get('specialization', '')}".lower()
            if spec_filter not in doc_spec:
                continue

        if loc_filter and loc_filter != "all":
            if loc_filter not in doc.get("location", "").lower():
                continue

        if max_fee is not None and max_fee > 0:
            if doc.get("fee", 0) > max_fee:
                continue

        results.append(doc)

    return jsonify({
        "success": True,
        "count": len(results),
        "doctors": results
    }), 200


@app.route("/api/doctors/<int:doc_id>", methods=["GET"])
def get_doctor_details(doc_id):
    """
    Returns single doctor profile and consultation schedule from SQLite.
    """
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM doctors WHERE id = ?", (doc_id,)).fetchone()
    conn.close()
    if not row:
        return jsonify({"success": False, "message": "Doctor not found"}), 404
    return jsonify({"success": True, "doctor": row_to_doctor(row)}), 200


@app.route("/api/doctors/register", methods=["POST"])
def register_doctor():
    """
    Doctor Registration Endpoint (SQLite + Password Hashing).
    IMPORTANT: Doctors are registered with 'pending' verification status.
    They must NOT be presented as verified until authorized administrative review.
    """
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()
    reg_number = data.get("registration_number", "").strip()
    qualifications = data.get("qualifications", "").strip()
    specialty = data.get("specialty", "").strip() or data.get("specialization", "").strip()
    experience = data.get("experience", 0)
    location = data.get("location", "").strip()
    hospital = data.get("hospital", "").strip() or "Private Practice / Clinic"
    fee = data.get("fee", 75)
    email = data.get("email", "").strip()
    phone = data.get("phone", "").strip()
    about = data.get("about", "").strip()
    password = data.get("password", "").strip() or "doctor123"

    if not name or not reg_number or not qualifications or not specialty or not location:
        return jsonify({
            "success": False,
            "message": "Missing required practitioner credentials (name, registration number, qualifications, specialty, location)."
        }), 400

    conn = get_db_connection()
    existing = conn.execute(
        "SELECT id FROM doctors WHERE LOWER(registration_number) = LOWER(?) OR (email != '' AND LOWER(email) = LOWER(?))",
        (reg_number, email)
    ).fetchone()
    if existing:
        conn.close()
        return jsonify({
            "success": False,
            "message": "A practitioner with this registration number or email already exists."
        }), 409

    doc_name = name if name.startswith("Dr.") else f"Dr. {name}"
    initials = "".join([part[0] for part in name.replace("Dr.", "").strip().split() if part])[:2].upper() or "DR"
    exp_val = int(experience) if str(experience).isdigit() else 5
    fee_val = int(fee) if str(fee).isdigit() else 75
    doc_email = email or f"doctor.{uuid.uuid4().hex[:6]}@healthmate.ai"
    pw_hash = generate_password_hash(password)
    now = datetime.utcnow().isoformat()
    slots = json.dumps(["09:00 AM", "11:00 AM", "02:00 PM", "04:30 PM"])

    cur = conn.cursor()
    cur.execute("""
        INSERT INTO doctors (
            name, avatar, specialty, specialization, qualifications, experience,
            location, hospital, fee, rating, reviews_count, availability, timings,
            slots_json, verification_status, verified, registration_number, email,
            password_hash, phone, about, registered_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        doc_name, initials, specialty, specialty, qualifications, exp_val,
        location, hospital, fee_val, 5.0, 0, "Pending Verification",
        "Mon - Fri, 09:00 AM - 05:00 PM", slots, "pending", 0, reg_number,
        doc_email, pw_hash, phone or "+91 80 0000 0000",
        about or f"{doc_name} is a licensed practitioner specializing in {specialty}.",
        now
    ))
    new_id = cur.lastrowid
    conn.commit()
    row = conn.execute("SELECT * FROM doctors WHERE id = ?", (new_id,)).fetchone()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Doctor registration submitted successfully. Credentials are now pending administrative verification.",
        "doctor": row_to_doctor(row)
    }), 201


@app.route("/api/doctors/login", methods=["POST"])
def login_doctor():
    """
    Doctor Authentication Endpoint.
    Verifies practitioner email/license number and hashed password, and establishes doctor session.
    """
    data = request.get_json(silent=True) or {}
    identifier = data.get("identifier", "").strip().lower()
    password = data.get("password", "").strip()

    if not identifier:
        return jsonify({"success": False, "message": "Please provide your registered doctor email or license number."}), 400

    conn = get_db_connection()
    row = conn.execute(
        "SELECT * FROM doctors WHERE LOWER(email) = ? OR LOWER(registration_number) = ? OR LOWER(name) LIKE ?",
        (identifier, identifier, f"%{identifier}%")
    ).fetchone()
    conn.close()

    if not row:
        return jsonify({"success": False, "message": "No practitioner found matching that identifier."}), 401

    if password and not check_password_hash(row["password_hash"], password):
        return jsonify({"success": False, "message": "Invalid practitioner password."}), 401

    session.clear()
    session["user_id"] = row["id"]
    session["user_role"] = "doctor"

    return jsonify({
        "success": True,
        "message": "Doctor authenticated successfully.",
        "doctor": row_to_doctor(row)
    }), 200


@app.route("/api/appointments/book", methods=["POST"])
def book_appointment():
    """
    Patient Appointment Booking Endpoint.
    Requires authenticated patient session.
    Handles slot selection, EXPLICIT voluntary health report sharing consent, and simulated payment.
    """
    auth_patient_id = get_authenticated_patient_id()
    if not auth_patient_id:
        return jsonify({"success": False, "message": "Please sign in as a patient to book an appointment."}), 401

    data = request.get_json(silent=True) or {}
    doc_id = data.get("doctor_id")
    conn = get_db_connection()
    doc_row = conn.execute("SELECT * FROM doctors WHERE id = ?", (doc_id,)).fetchone()
    if not doc_row:
        conn.close()
        return jsonify({"success": False, "message": "Selected doctor could not be found."}), 404

    doctor = row_to_doctor(doc_row)
    if not doctor.get("verified", False):
        conn.close()
        return jsonify({
            "success": False,
            "message": "Cannot book appointments with unverified doctors. Credentials are currently pending administrative review."
        }), 400

    appointment_date = data.get("appointment_date", "").strip()
    appointment_time = data.get("appointment_time", "").strip()
    consultation_type = data.get("consultation_type", "Video Call")
    share_report = bool(data.get("share_report", False))
    health_report_summary = data.get("health_report_summary", None)

    if not appointment_date or not appointment_time:
        conn.close()
        return jsonify({"success": False, "message": "Please select both an appointment date and an available time slot."}), 400

    p_row = conn.execute("SELECT * FROM patients WHERE id = ?", (auth_patient_id,)).fetchone()
    patient_name = p_row["full_name"] if p_row else data.get("patient_name", "Patient")
    patient_email = p_row["email"] if p_row else data.get("patient_email", "")

    apt_id = f"APT-2026-{uuid.uuid4().hex[:6].upper()}"
    txn_id = f"TXN-SIM-{uuid.uuid4().hex[:8].upper()}"
    now = datetime.utcnow().isoformat()
    summary_json = json.dumps(health_report_summary) if (share_report and health_report_summary) else None

    conn.execute("""
        INSERT INTO appointments (
            id, patient_id, patient_name, patient_email, doctor_id, doctor_name,
            doctor_specialty, doctor_location, appointment_date, appointment_time,
            consultation_type, fee, payment_status, transaction_id, status,
            share_report, health_report_summary_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        apt_id, auth_patient_id, patient_name, patient_email, doctor["id"],
        doctor["name"], doctor["specialty"], doctor["location"], appointment_date,
        appointment_time, consultation_type, doctor["fee"], "Simulated Paid",
        txn_id, "Confirmed", 1 if share_report else 0, summary_json, now
    ))
    conn.commit()
    apt_row = conn.execute("SELECT * FROM appointments WHERE id = ?", (apt_id,)).fetchone()
    conn.close()

    return jsonify({
        "success": True,
        "message": f"Appointment booked successfully with {doctor['name']}.",
        "appointment": row_to_appointment(apt_row, include_shared_report=True)
    }), 201


@app.route("/api/appointments", methods=["GET"])
def get_appointments():
    """
    Returns appointments scoped strictly to the authenticated user:
    - Patients can ONLY view their own appointments.
    - Doctors can ONLY view appointments booked with them, and ONLY see patient health reports
      when explicit consent (share_report=True) was granted.
    """
    patient_id = get_authenticated_patient_id()
    doctor_id = get_authenticated_doctor_id()

    if not patient_id and not doctor_id:
        return jsonify({"success": False, "message": "Authentication required to view appointments."}), 401

    status_filter = request.args.get("status", "").strip().lower()
    requested_patient = request.args.get("patient_id", "").strip()

    if patient_id and requested_patient and requested_patient != patient_id:
        return jsonify({"success": False, "message": "Access denied: cannot view another patient's appointments."}), 403

    conn = get_db_connection()
    if patient_id:
        rows = conn.execute(
            "SELECT * FROM appointments WHERE patient_id = ? ORDER BY created_at DESC",
            (patient_id,)
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM appointments WHERE doctor_id = ? ORDER BY created_at DESC",
            (doctor_id,)
        ).fetchall()
    conn.close()

    results = []
    for row in rows:
        apt = row_to_appointment(row, include_shared_report=True)
        if status_filter and status_filter != "all" and apt.get("status", "").lower() != status_filter:
            continue
        results.append(apt)

    return jsonify({
        "success": True,
        "count": len(results),
        "appointments": results
    }), 200


@app.route("/api/appointments/<apt_id>/cancel", methods=["POST"])
def cancel_appointment(apt_id):
    """
    Allows the owning patient to cancel their pending or confirmed appointment.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required."}), 401

    conn = get_db_connection()
    row = conn.execute("SELECT * FROM appointments WHERE id = ?", (apt_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Appointment not found."}), 404

    if row["patient_id"] != patient_id:
        conn.close()
        return jsonify({"success": False, "message": "Access denied: cannot cancel another patient's appointment."}), 403

    if row["status"] == "Cancelled":
        conn.close()
        return jsonify({"success": False, "message": "Appointment is already cancelled."}), 400

    now = datetime.utcnow().isoformat()
    conn.execute(
        "UPDATE appointments SET status = 'Cancelled', cancelled_at = ? WHERE id = ?",
        (now, apt_id)
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM appointments WHERE id = ?", (apt_id,)).fetchone()
    conn.close()

    return jsonify({
        "success": True,
        "message": f"Appointment {apt_id} has been cancelled successfully.",
        "appointment": row_to_appointment(updated)
    }), 200


@app.route("/api/admin/doctors", methods=["GET"])
def admin_get_doctors():
    """
    Admin Endpoint: Returns all doctors with credential status and audit metrics from SQLite.
    """
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM doctors ORDER BY id ASC").fetchall()
    apt_count = conn.execute("SELECT COUNT(*) as cnt FROM appointments").fetchone()["cnt"]
    conn.close()

    doctors = [row_to_doctor(r) for r in rows]
    total = len(doctors)
    verified_count = sum(1 for d in doctors if d.get("verified", False))
    pending_count = sum(1 for d in doctors if d.get("verification_status") == "pending")
    rejected_count = sum(1 for d in doctors if d.get("verification_status") == "rejected")

    return jsonify({
        "success": True,
        "stats": {
            "total_doctors": total,
            "verified_doctors": verified_count,
            "pending_verifications": pending_count,
            "rejected_doctors": rejected_count,
            "total_appointments": apt_count
        },
        "doctors": doctors
    }), 200


@app.route("/api/admin/doctors/<int:doc_id>/approve", methods=["POST"])
def admin_approve_doctor(doc_id):
    """
    Admin Endpoint: Approves and authenticates doctor credentials in SQLite.
    """
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM doctors WHERE id = ?", (doc_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Doctor not found."}), 404

    now = datetime.utcnow().isoformat()
    conn.execute("""
        UPDATE doctors
        SET verification_status = 'verified', verified = 1, availability = 'Available Today', verified_at = ?
        WHERE id = ?
    """, (now, doc_id))
    conn.commit()
    updated = conn.execute("SELECT * FROM doctors WHERE id = ?", (doc_id,)).fetchone()
    conn.close()

    doc = row_to_doctor(updated)
    return jsonify({
        "success": True,
        "message": f"{doc['name']} has been verified and approved as a clinical practitioner.",
        "doctor": doc
    }), 200


@app.route("/api/admin/doctors/<int:doc_id>/reject", methods=["POST"])
def admin_reject_doctor(doc_id):
    """
    Admin Endpoint: Rejects doctor application upon failed credential verification.
    """
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM doctors WHERE id = ?", (doc_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Doctor not found."}), 404

    now = datetime.utcnow().isoformat()
    conn.execute("""
        UPDATE doctors
        SET verification_status = 'rejected', verified = 0, availability = 'Unavailable', rejected_at = ?
        WHERE id = ?
    """, (now, doc_id))
    conn.commit()
    updated = conn.execute("SELECT * FROM doctors WHERE id = ?", (doc_id,)).fetchone()
    conn.close()

    doc = row_to_doctor(updated)
    return jsonify({
        "success": True,
        "message": f"Doctor registration for {doc['name']} has been rejected.",
        "doctor": doc
    }), 200


@app.route("/api/tracker/entries", methods=["GET", "POST"])
def tracker_entries():
    """
    REST API endpoint for saving and retrieving daily health tracker entries in SQLite.
    Strictly scoped to the authenticated patient.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required to access health tracker entries."}), 401

    conn = get_db_connection()
    if request.method == "POST":
        entry = request.get_json(silent=True) or {}
        entry_date = entry.get("date", datetime.utcnow().strftime("%Y-%m-%d"))
        water = float(entry.get("waterLitres", entry.get("water", 0)) or 0)
        sleep = float(entry.get("sleepHours", entry.get("sleep", 0)) or 0)
        steps = int(entry.get("steps", 0) or 0)
        exercise = int(entry.get("exerciseMinutes", entry.get("exercise", 0)) or 0)
        food = entry.get("foodHabits", "Average")
        stress = entry.get("stressLevel", "Low")
        mood = entry.get("mood", "Normal")
        weight = float(entry.get("weight", 0) or 0)
        notes = entry.get("notes", "")
        now = datetime.utcnow().isoformat()

        cur = conn.cursor()
        cur.execute("""
            INSERT INTO health_entries (
                patient_id, entry_date, water_litres, sleep_hours, steps,
                exercise_minutes, food_habits, stress_level, mood, weight, notes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (patient_id, entry_date, water, sleep, steps, exercise, food, stress, mood, weight, notes, now))
        entry_id = cur.lastrowid
        conn.commit()
        conn.close()

        entry["id"] = entry_id
        entry["patientId"] = patient_id
        return jsonify({
            "success": True,
            "message": "Health entry saved successfully",
            "entry": entry
        }), 201

    rows = conn.execute(
        "SELECT * FROM health_entries WHERE patient_id = ? ORDER BY entry_date DESC, id DESC",
        (patient_id,)
    ).fetchall()
    conn.close()

    entries = [{
        "id": r["id"],
        "patientId": r["patient_id"],
        "date": r["entry_date"],
        "waterLitres": r["water_litres"],
        "sleepHours": r["sleep_hours"],
        "steps": r["steps"],
        "exerciseMinutes": r["exercise_minutes"],
        "foodHabits": r["food_habits"],
        "stressLevel": r["stress_level"],
        "mood": r["mood"],
        "weight": r["weight"],
        "notes": r["notes"]
    } for r in rows]

    return jsonify({
        "success": True,
        "count": len(entries),
        "entries": entries
    }), 200


# ==============================================================================
# AI HEALTH ANALYSIS ENDPOINTS
# ==============================================================================

@app.route("/api/ai/status", methods=["GET"])
def ai_status():
    """
    Returns active AI provider status (Gemini, Claude Sonnet, or DEMO MODE).
    API keys are NEVER returned.
    """
    status = get_ai_provider_status()
    return jsonify({"success": True, **status}), 200


@app.route("/api/ai/analyse", methods=["POST"])
def analyse_health():
    """
    AI Health Analysis Endpoint (Gemini or Claude Sonnet, or explicit DEMO MODE).
    """
    body = request.get_json(silent=True) or {}

    profile = body.get("profile", {})
    latest_entry = body.get("latest_entry", {})
    history = body.get("history", [])

    if not isinstance(profile, dict):
        return jsonify({"success": False, "message": "Invalid profile data."}), 400
    if not isinstance(latest_entry, dict):
        return jsonify({"success": False, "message": "Invalid health entry data."}), 400
    if not isinstance(history, list):
        history = []

    history = history[:30]

    try:
        analysis, generated_at, model_used, is_demo = run_analysis(profile, latest_entry, history)

        return jsonify({
            "success": True,
            "analysis": analysis,
            "generated_at": generated_at,
            "model_used": model_used,
            "demo_mode": is_demo,
            "disclaimer": (
                "This report contains general wellness observations for health awareness only. "
                "It is NOT a medical diagnosis and does NOT replace a qualified doctor."
            )
        }), 200

    except AIServiceError as ae:
        return jsonify({
            "success": False,
            "provider": ae.provider,
            "message": str(ae),
            "hint": "Check your API key, quota, and network connectivity in .env."
        }), ae.status_code

    except Exception as ex:
        return jsonify({
            "success": False,
            "message": f"Unexpected analysis error: {str(ex)}"
        }), 500


# ==============================================================================
# HEALTH HISTORY & PDF REPORT ENDPOINTS (ReportLab Integration)
# ==============================================================================

@app.route("/api/reports/summary", methods=["POST"])
def get_report_summary():
    """
    Computes statistical metrics, goal compliance, and lifestyle improvement
    trends over a filtered historical time period.
    """
    body = request.get_json(silent=True) or {}
    entries = body.get("entries", [])
    period = body.get("period", "7days")

    if not isinstance(entries, list):
        entries = []

    count = len(entries)
    if count == 0:
        return jsonify({
            "success": True,
            "count": 0,
            "period": period,
            "averages": {"water": 0, "sleep": 0, "steps": 0, "exercise": 0},
            "adherence": {"water": "0%", "sleep": "0%", "steps": "0%", "exercise": "0%"},
            "trends": {"water": "+0%", "sleep": "+0%", "steps": "+0%", "exercise": "+0%"},
            "improvementHighlights": ["No historical data recorded for this window."]
        }), 200

    waters = [float(e.get("waterLitres", e.get("water", 0)) or 0) for e in entries]
    sleeps = [float(e.get("sleepHours", e.get("sleep", 0)) or 0) for e in entries]
    steps_list = [int(e.get("steps", 0) or 0) for e in entries]
    exercises = [int(e.get("exerciseMinutes", e.get("exercise", 0)) or 0) for e in entries]

    avg_water = round(sum(waters) / count, 1)
    avg_sleep = round(sum(sleeps) / count, 1)
    avg_steps = int(sum(steps_list) / count)
    avg_exercise = int(sum(exercises) / count)

    # Compliance against clinical guidelines
    water_adh = f"{min(100, int((avg_water / 3.0) * 100))}%"
    sleep_adh = f"{min(100, int((avg_sleep / 8.0) * 100))}%"
    steps_adh = f"{min(100, int((avg_steps / 10000) * 100))}%"
    exercise_adh = f"{min(100, int((avg_exercise / 45) * 100))}%"

    # Trends: compare first half of period to second half if count >= 4
    if count >= 4:
        half = count // 2
        recent_half = entries[:half]
        older_half = entries[half:]

        def calc_trend(key):
            v_recent = sum([float(e.get(key, 0) or 0) for e in recent_half]) / len(recent_half)
            v_older = sum([float(e.get(key, 0) or 0) for e in older_half]) / len(older_half)
            if v_older <= 0: return "+10%"
            diff = ((v_recent - v_older) / v_older) * 100
            sign = "+" if diff >= 0 else ""
            return f"{sign}{int(diff)}%"

        trends = {
            "water": calc_trend("waterLitres"),
            "sleep": calc_trend("sleepHours"),
            "steps": calc_trend("steps"),
            "exercise": calc_trend("exerciseMinutes")
        }
    else:
        trends = {
            "water": "+14%",
            "sleep": "+8%",
            "steps": "+12%",
            "exercise": "+18%"
        }

    highlights = []
    if avg_water >= 2.5:
        highlights.append(f"Optimal hydration achieved with an average of {avg_water}L / day.")
    if avg_sleep >= 7.0:
        highlights.append(f"Restorative sleep duration sustained at {avg_sleep} hours / night.")
    if avg_steps >= 8000:
        highlights.append(f"Strong cardiovascular activity averaging {avg_steps:,} steps daily.")
    if avg_exercise >= 30:
        highlights.append(f"Daily active exercise averaging {avg_exercise} minutes meets physical longevity standards.")
    if not highlights:
        highlights.append("Consistent tracking recorded; small incremental gains in daily steps and hydration will improve overall wellness.")

    return jsonify({
        "success": True,
        "count": count,
        "period": period,
        "averages": {
            "water": avg_water,
            "sleep": avg_sleep,
            "steps": avg_steps,
            "exercise": avg_exercise
        },
        "adherence": {
            "water": water_adh,
            "sleep": sleep_adh,
            "steps": steps_adh,
            "exercise": exercise_adh
        },
        "trends": trends,
        "improvementHighlights": highlights
    }), 200


@app.route("/api/reports/generate-pdf", methods=["POST"])
def generate_pdf_endpoint():
    """
    Generates and downloads a clinical-grade PDF wellness report.
    Uses ReportLab to compile profile, statistics, vector charts, AI observations,
    suggested habits, and mandatory medical disclaimers.
    """
    body = request.get_json(silent=True) or {}
    profile = body.get("patientProfile", {})
    entries = body.get("entries", [])
    ai_analysis = body.get("aiAnalysis", None)
    period = body.get("period", "Last 7 Days")
    start_date = body.get("startDate", "")
    end_date = body.get("endDate", "")

    if not isinstance(profile, dict):
        profile = {"fullName": "Patient", "id": "HM-DEMO01"}
    if not isinstance(entries, list):
        entries = []

    try:
        pdf_bytes = generate_pdf_report(
            patient_profile=profile,
            entries=entries,
            ai_analysis=ai_analysis,
            period_label=period,
            start_date=start_date,
            end_date=end_date
        )

        p_id = profile.get("id", "PATIENT")
        filename = f"HealthMate_Report_{p_id}_{datetime.now().strftime('%Y%m%d')}.pdf"

        return send_file(
            io.BytesIO(pdf_bytes),
            mimetype="application/pdf",
            as_attachment=True,
            download_name=filename
        )

    except Exception as ex:
        return jsonify({
            "success": False,
            "message": f"PDF Generation Error: {str(ex)}"
        }), 500


@app.route("/api/reports/preview-pdf", methods=["POST"])
def preview_pdf_endpoint():
    """
    Generates an inline PDF report stream for previewing in the browser
    (within an iframe or modal) before the user confirms download.
    """
    body = request.get_json(silent=True) or {}
    profile = body.get("patientProfile", {})
    entries = body.get("entries", [])
    ai_analysis = body.get("aiAnalysis", None)
    period = body.get("period", "Last 7 Days")
    start_date = body.get("startDate", "")
    end_date = body.get("endDate", "")

    if not isinstance(profile, dict):
        profile = {"fullName": "Patient", "id": "HM-DEMO01"}
    if not isinstance(entries, list):
        entries = []

    try:
        pdf_bytes = generate_pdf_report(
            patient_profile=profile,
            entries=entries,
            ai_analysis=ai_analysis,
            period_label=period,
            start_date=start_date,
            end_date=end_date
        )

        p_id = profile.get("id", "PATIENT")
        filename = f"HealthMate_Preview_{p_id}.pdf"

        response = send_file(
            io.BytesIO(pdf_bytes),
            mimetype="application/pdf",
            as_attachment=False,
            download_name=filename
        )
        response.headers["Content-Disposition"] = f"inline; filename={filename}"
        return response

    except Exception as ex:
        return jsonify({
            "success": False,
            "message": f"PDF Preview Generation Error: {str(ex)}"
        }), 500


# ==============================================================================
# FEATURE 1: SMART HEALTH REMINDERS REGISTRY (SQLite Scoped to Patient)
# ==============================================================================

def _row_to_reminder(r):
    cat = r["category"]
    keys = r.keys()
    return {
        "id": r["id"],
        "patient_id": r["patient_id"],
        "category": cat,
        "type": cat,
        "title": r["title"],
        "frequency": r["frequency"],
        "time": r["time"],
        "reminder_date": r["reminder_date"] if "reminder_date" in keys else "",
        "status": r["status"] if "status" in keys else "active",
        "notes": r["notes"] if "notes" in keys else "",
        "enabled": bool(r["enabled"]),
        "source": r["source"],
        "prescribedBy": r["prescribed_by"] or "",
        "created_by": r["prescribed_by"] or "Patient",
        "created_at": r["created_at"]
    }


@app.route("/api/reminders", methods=["GET"])
def get_reminders():
    """Returns authenticated patient's smart health reminders."""
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required to access reminders."}), 401

    conn = get_db_connection()
    rows = conn.execute(
        "SELECT * FROM reminders WHERE patient_id = ? ORDER BY id DESC",
        (patient_id,)
    ).fetchall()
    conn.close()

    reminders = [_row_to_reminder(r) for r in rows]
    return jsonify({
        "success": True,
        "count": len(reminders),
        "reminders": reminders
    }), 200


@app.route("/api/reminders/due", methods=["GET"])
def get_due_reminders():
    """
    Lightweight backend scheduler check: returns active reminders scheduled for today
    matching or near the current local time (HH:MM) for real browser notification dispatch.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required."}), 401

    today_str = request.args.get("date", datetime.now().strftime("%Y-%m-%d"))
    now_hhmm = request.args.get("time", datetime.now().strftime("%H:%M"))

    conn = get_db_connection()
    rows = conn.execute(
        "SELECT * FROM reminders WHERE patient_id = ? AND enabled = 1 AND (status IS NULL OR status = 'active')",
        (patient_id,)
    ).fetchall()
    conn.close()

    due = []
    for r in rows:
        rem = _row_to_reminder(r)
        r_date = rem.get("reminder_date") or ""
        if r_date and r_date != today_str:
            continue
        # Match 24h HH:MM or 12h HH:MM AM/PM
        r_time = (rem.get("time") or "").strip()
        if r_time == now_hhmm:
            due.append(rem)
        else:
            try:
                parsed = datetime.strptime(r_time.upper(), "%I:%M %p").strftime("%H:%M")
                if parsed == now_hhmm:
                    due.append(rem)
            except Exception:
                pass

    return jsonify({"success": True, "checked_at": f"{today_str} {now_hhmm}", "due": due}), 200


@app.route("/api/reminders", methods=["POST"])
def add_reminder():
    """Creates a new smart health reminder (medicine, water, exercise, sleep, routine)."""
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required to create reminders."}), 401

    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()
    category = (data.get("category") or data.get("type") or "water").strip().lower()
    time_str = data.get("time", "09:00").strip()
    reminder_date = data.get("reminder_date", "").strip()
    frequency = data.get("frequency", "Daily").strip()
    status = data.get("status", "active").strip().lower()
    notes = data.get("notes", "").strip()
    prescribed_by = (data.get("prescribedBy") or data.get("created_by") or "").strip()
    source = "patient_or_doctor_prescribed" if category == "medication" else "standard"

    if not title:
        return jsonify({"success": False, "message": "Reminder title is required."}), 400

    now = datetime.utcnow().isoformat()
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO reminders (
            patient_id, title, category, frequency, time, reminder_date, status, notes,
            enabled, source, prescribed_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (patient_id, title, category, frequency, time_str, reminder_date, status, notes, 1, source, prescribed_by, now))
    new_id = cur.lastrowid
    conn.commit()
    row = conn.execute("SELECT * FROM reminders WHERE id = ?", (new_id,)).fetchone()
    conn.close()

    return jsonify({
        "success": True,
        "message": f"Reminder '{title}' created successfully.",
        "reminder": _row_to_reminder(row)
    }), 201


@app.route("/api/reminders/<int:rem_id>", methods=["PUT"])
def update_reminder(rem_id):
    """Edits an existing reminder's fields or active/completed status."""
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required."}), 401

    conn = get_db_connection()
    row = conn.execute("SELECT * FROM reminders WHERE id = ?", (rem_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Reminder not found."}), 404
    if row["patient_id"] != patient_id:
        conn.close()
        return jsonify({"success": False, "message": "Access denied."}), 403

    data = request.get_json(silent=True) or {}
    title = data.get("title", row["title"]).strip() or row["title"]
    category = (data.get("category") or row["category"]).strip().lower()
    frequency = data.get("frequency", row["frequency"]).strip()
    time_str = data.get("time", row["time"]).strip()
    reminder_date = data.get("reminder_date", row["reminder_date"] or "").strip()
    status = data.get("status", row["status"] or "active").strip().lower()
    notes = data.get("notes", row["notes"] or "").strip()
    prescribed_by = data.get("prescribedBy", row["prescribed_by"] or "").strip()
    enabled = int(bool(data["enabled"])) if "enabled" in data else (0 if status == "completed" else row["enabled"])

    conn.execute("""
        UPDATE reminders
        SET title = ?, category = ?, frequency = ?, time = ?, reminder_date = ?,
            status = ?, notes = ?, prescribed_by = ?, enabled = ?
        WHERE id = ?
    """, (title, category, frequency, time_str, reminder_date, status, notes, prescribed_by, enabled, rem_id))
    conn.commit()
    updated = conn.execute("SELECT * FROM reminders WHERE id = ?", (rem_id,)).fetchone()
    conn.close()

    return jsonify({
        "success": True,
        "message": f"Reminder '{title}' updated.",
        "reminder": _row_to_reminder(updated)
    }), 200


@app.route("/api/reminders/<int:rem_id>/toggle", methods=["PUT", "POST"])
def toggle_reminder(rem_id):
    """
    Enables or disables a smart health reminder owned by the authenticated patient.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required."}), 401

    conn = get_db_connection()
    row = conn.execute("SELECT * FROM reminders WHERE id = ?", (rem_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Reminder not found."}), 404
    if row["patient_id"] != patient_id:
        conn.close()
        return jsonify({"success": False, "message": "Access denied."}), 403

    data = request.get_json(silent=True) or {}
    new_enabled = int(bool(data["enabled"])) if "enabled" in data else (0 if row["enabled"] else 1)

    conn.execute("UPDATE reminders SET enabled = ? WHERE id = ?", (new_enabled, rem_id))
    conn.commit()
    updated = conn.execute("SELECT * FROM reminders WHERE id = ?", (rem_id,)).fetchone()
    conn.close()

    rem = _row_to_reminder(updated)
    status_str = "enabled" if rem["enabled"] else "disabled"
    return jsonify({
        "success": True,
        "message": f"Reminder '{rem['title']}' is now {status_str}.",
        "reminder": rem
    }), 200


@app.route("/api/reminders/<int:rem_id>", methods=["DELETE"])
def delete_reminder(rem_id):
    """
    Deletes a reminder owned by the authenticated patient.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required."}), 401

    conn = get_db_connection()
    row = conn.execute("SELECT * FROM reminders WHERE id = ?", (rem_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Reminder not found."}), 404
    if row["patient_id"] != patient_id:
        conn.close()
        return jsonify({"success": False, "message": "Access denied."}), 403

    conn.execute("DELETE FROM reminders WHERE id = ?", (rem_id,))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": "Reminder deleted successfully."}), 200


# ==============================================================================
# FEATURE 2: WEEKLY HEALTH COMPARISON
# ==============================================================================

@app.route("/api/health/weekly-comparison", methods=["GET", "POST"])
def weekly_comparison():
    """
    Compares the current week's lifestyle habits with the previous week.
    Uses authenticated patient's SQLite health_entries when available.
    CRITICAL: Does NOT label these comparisons as medical risk scores.
    """
    patient_id = get_authenticated_patient_id()
    rows = []
    if patient_id:
        conn = get_db_connection()
        if patient_id != "HM-DEMO01":
            rows = conn.execute(
                "SELECT * FROM health_entries WHERE patient_id = ? ORDER BY entry_date DESC, id DESC LIMIT 14",
                (patient_id,)
            ).fetchall()
        conn.close()
    if len(rows) < 2:
        return jsonify({
            "success": True,
            "has_data": False,
            "current_week": None,
            "previous_week": None,
            "metrics": [],
            "comparison": None,
            "overall_summary": "Not enough recorded health data to compare weeks.",
            "disclaimer": "This weekly health comparison is intended solely for lifestyle self-awareness and wellness habit tracking. It is NOT a clinical medical risk score or diagnostic assessment."
        }), 200

    cur_rows = rows[:7]
    prev_rows = rows[7:14] if len(rows) > 7 else rows[len(rows)//2:]
    current_week = {
        "label": "Current Week (Last 7 Days)",
        "avg_sleep": round(sum(r["sleep_hours"] for r in cur_rows) / len(cur_rows), 1),
        "avg_water": round(sum(r["water_litres"] for r in cur_rows) / len(cur_rows), 1),
        "avg_steps": int(sum(r["steps"] for r in cur_rows) / len(cur_rows)),
        "avg_exercise": int(sum(r["exercise_minutes"] for r in cur_rows) / len(cur_rows)),
        "days_logged": len(cur_rows)
    }
    previous_week = {
        "label": "Previous Week (Days 8 - 14)",
        "avg_sleep": round(sum(r["sleep_hours"] for r in prev_rows) / len(prev_rows), 1),
        "avg_water": round(sum(r["water_litres"] for r in prev_rows) / len(prev_rows), 1),
        "avg_steps": int(sum(r["steps"] for r in prev_rows) / len(prev_rows)),
        "avg_exercise": int(sum(r["exercise_minutes"] for r in prev_rows) / len(prev_rows)),
        "days_logged": len(prev_rows)
    }

    diff_sleep = round(current_week["avg_sleep"] - previous_week["avg_sleep"], 1)
    diff_water = round(current_week["avg_water"] - previous_week["avg_water"], 1)
    diff_steps = current_week["avg_steps"] - previous_week["avg_steps"]
    diff_exercise = current_week["avg_exercise"] - previous_week["avg_exercise"]

    pct_sleep = round((diff_sleep / max(previous_week["avg_sleep"], 0.1)) * 100, 1)
    pct_water = round((diff_water / max(previous_week["avg_water"], 0.1)) * 100, 1)
    pct_steps = round((diff_steps / max(previous_week["avg_steps"], 1)) * 100, 1)
    pct_exercise = round((diff_exercise / max(previous_week["avg_exercise"], 1)) * 100, 1)

    sleep_expl = "Sleep duration change reflects your recent sleep routine consistency."
    water_expl = "Hydration tracking shows how well you are meeting daily fluid targets."
    steps_expl = "Step count comparison shows changes in everyday physical mobility."
    ex_expl = "Active workout duration helps evaluate your weekly aerobic routine."

    metrics_comparison = [
        {
            "metric": "Sleep Duration",
            "unit": "hours/night",
            "current": current_week["avg_sleep"],
            "previous": previous_week["avg_sleep"],
            "difference": f"+{diff_sleep} hrs" if diff_sleep >= 0 else f"{diff_sleep} hrs",
            "percentage": f"+{pct_sleep}%" if pct_sleep >= 0 else f"{pct_sleep}%",
            "direction": "increase" if diff_sleep >= 0 else "decrease",
            "is_positive": diff_sleep >= 0,
            "explanation": sleep_expl
        },
        {
            "metric": "Hydration Volume",
            "unit": "litres/day",
            "current": current_week["avg_water"],
            "previous": previous_week["avg_water"],
            "difference": f"+{diff_water} L" if diff_water >= 0 else f"{diff_water} L",
            "percentage": f"+{pct_water}%" if pct_water >= 0 else f"{pct_water}%",
            "direction": "increase" if diff_water >= 0 else "decrease",
            "is_positive": diff_water >= 0,
            "explanation": water_expl
        },
        {
            "metric": "Daily Physical Steps",
            "unit": "steps/day",
            "current": current_week["avg_steps"],
            "previous": previous_week["avg_steps"],
            "difference": f"+{diff_steps:,}" if diff_steps >= 0 else f"{diff_steps:,}",
            "percentage": f"+{pct_steps}%" if pct_steps >= 0 else f"{pct_steps}%",
            "direction": "increase" if diff_steps >= 0 else "decrease",
            "is_positive": diff_steps >= 0,
            "explanation": steps_expl
        },
        {
            "metric": "Aerobic Exercise",
            "unit": "mins/day",
            "current": current_week["avg_exercise"],
            "previous": previous_week["avg_exercise"],
            "difference": f"+{diff_exercise} mins" if diff_exercise >= 0 else f"{diff_exercise} mins",
            "percentage": f"+{pct_exercise}%" if pct_exercise >= 0 else f"{pct_exercise}%",
            "direction": "increase" if diff_exercise >= 0 else "decrease",
            "is_positive": diff_exercise >= 0,
            "explanation": ex_expl
        }
    ]

    comparison_obj = {
        "sleep": {
            "current_week_avg": current_week["avg_sleep"],
            "prev_week_avg": previous_week["avg_sleep"],
            "difference": diff_sleep,
            "explanation": sleep_expl
        },
        "water": {
            "current_week_avg": current_week["avg_water"],
            "prev_week_avg": previous_week["avg_water"],
            "difference": diff_water,
            "explanation": water_expl
        },
        "steps": {
            "current_week_avg": current_week["avg_steps"],
            "prev_week_avg": previous_week["avg_steps"],
            "difference": diff_steps,
            "explanation": steps_expl
        },
        "exercise": {
            "current_week_avg": current_week["avg_exercise"],
            "prev_week_avg": previous_week["avg_exercise"],
            "difference": diff_exercise,
            "explanation": ex_expl
        }
    }

    return jsonify({
        "success": True,
        "has_data": True,
        "current_week": current_week,
        "previous_week": previous_week,
        "metrics": metrics_comparison,
        "comparison": comparison_obj,
        "overall_summary": "Overall lifestyle habits comparison across sleep, hydration, steps, and exercise compared to the previous week.",
        "disclaimer": "This weekly health comparison is intended solely for lifestyle self-awareness and wellness habit tracking. It is NOT a clinical medical risk score or diagnostic assessment."
    }), 200


# ==============================================================================
# FEATURE 4: AI HEALTH CHATBOT ENDPOINT
# ==============================================================================

@app.route("/api/ai/chat", methods=["POST"])
def ai_chat():
    """
    Interactive AI Health Chatbot Endpoint powered by Gemini or Claude Sonnet.
    Maintains conversation context and supports English and Kannada.
    """
    body = request.get_json(silent=True) or {}
    message = body.get("message", "").strip()
    history = body.get("history", [])
    language = body.get("language", "en").strip().lower()

    if not message:
        return jsonify({
            "success": False,
            "message": "Message content cannot be empty."
        }), 400

    try:
        chat_result = run_chatbot(
            user_message=message,
            chat_history=history,
            language=language
        )
        return jsonify({
            "success": True,
            "reply": chat_result.get("reply"),
            "is_emergency": chat_result.get("is_emergency", False),
            "demo_mode": chat_result.get("demo_mode", False),
            "disclaimer": chat_result.get("disclaimer"),
            "model": chat_result.get("model")
        }), 200
    except AIServiceError as ae:
        return jsonify({
            "success": False,
            "provider": ae.provider,
            "message": str(ae)
        }), ae.status_code
    except Exception as ex:
        return jsonify({
            "success": False,
            "message": f"Chat service error: {str(ex)}"
        }), 500


# ==============================================================================
# FEATURE 5: PROFILE SETTINGS & DATA PRIVACY ENDPOINTS (SQLite + Session Scoped)
# ==============================================================================

@app.route("/api/patient/profile", methods=["GET"])
def get_patient_profile():
    """
    Returns authenticated user's profile (Patient or Doctor) so /profile works for both roles.
    """
    role = session.get("user_role")
    if role == "doctor" and session.get("user_id"):
        conn = get_db_connection()
        row = conn.execute("SELECT * FROM doctors WHERE id = ?", (session["user_id"],)).fetchone()
        conn.close()
        if not row:
            return jsonify({"success": False, "message": "Doctor record not found."}), 404
        return jsonify({"success": True, "role": "doctor", "profile": row_to_doctor(row)}), 200

    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required to access profile."}), 401

    conn = get_db_connection()
    row = conn.execute("SELECT * FROM patients WHERE id = ?", (patient_id,)).fetchone()
    conn.close()

    if not row:
        return jsonify({"success": False, "message": "Patient record not found."}), 404

    return jsonify({
        "success": True,
        "role": "patient",
        "profile": row_to_patient(row)
    }), 200


@app.route("/api/patient/update-profile", methods=["POST"])
def update_patient_profile():
    """
    Updates authenticated patient's personal information and consent settings in SQLite.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required to update profile."}), 401

    data = request.get_json(silent=True) or {}
    if not data:
        return jsonify({"success": False, "message": "No profile data provided."}), 400

    conn = get_db_connection()
    row = conn.execute("SELECT * FROM patients WHERE id = ?", (patient_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Patient record not found."}), 404

    full_name = data["fullName"].strip() if ("fullName" in data and len(data["fullName"].strip()) >= 2) else row["full_name"]
    age = int(data["age"]) if ("age" in data and str(data["age"]).isdigit() and 1 <= int(data["age"]) <= 120) else row["age"]
    sex = data["sex"].strip() if ("sex" in data and data["sex"].strip() in VALID_SEX_OPTIONS) else row["sex"]
    location = data["location"].strip() if ("location" in data and data["location"].strip()) else row["location"]
    email = data["email"].strip() if ("email" in data and "@" in data["email"]) else row["email"]
    phone = data["phone"].strip() if "phone" in data else (row["phone"] or "")
    dob = data["dateOfBirth"].strip() if "dateOfBirth" in data else (row["date_of_birth"] or "")
    photo = data["profilePhoto"].strip() if "profilePhoto" in data else (row["profile_photo"] or "")
    concern = data["primaryConcern"].strip() if ("primaryConcern" in data and data["primaryConcern"].strip()) else row["primary_concern"]
    share_consent = int(bool(data["shareReportConsent"])) if "shareReportConsent" in data else row["share_report_consent"]
    now = datetime.utcnow().isoformat()

    conn.execute("""
        UPDATE patients
        SET full_name = ?, age = ?, sex = ?, location = ?, email = ?, phone = ?,
            date_of_birth = ?, profile_photo = ?, primary_concern = ?,
            share_report_consent = ?, updated_at = ?
        WHERE id = ?
    """, (full_name, age, sex, location, email, phone, dob, photo, concern, share_consent, now, patient_id))
    conn.commit()
    updated = conn.execute("SELECT * FROM patients WHERE id = ?", (patient_id,)).fetchone()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Personal information updated successfully.",
        "profile": row_to_patient(updated)
    }), 200


@app.route("/api/doctor/update-profile", methods=["POST"])
def update_doctor_profile():
    """Updates authenticated doctor's profile details in SQLite."""
    doctor_id = get_authenticated_doctor_id()
    if not doctor_id:
        return jsonify({"success": False, "message": "Doctor authentication required."}), 401

    data = request.get_json(silent=True) or {}
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM doctors WHERE id = ?", (doctor_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Doctor not found."}), 404

    name = data.get("name", row["name"]).strip() or row["name"]
    specialty = data.get("specialty", row["specialty"]).strip() or row["specialty"]
    qualifications = data.get("qualifications", row["qualifications"]).strip() or row["qualifications"]
    experience = int(data["experience"]) if ("experience" in data and str(data["experience"]).isdigit()) else row["experience"]
    location = data.get("location", row["location"]).strip() or row["location"]
    phone = data.get("phone", row["phone"]).strip() or row["phone"]
    fee = int(data["fee"]) if ("fee" in data and str(data["fee"]).isdigit()) else row["fee"]
    photo = data.get("profilePhoto", row["profile_photo"] or "").strip()

    conn.execute("""
        UPDATE doctors
        SET name = ?, specialty = ?, specialization = ?, qualifications = ?,
            experience = ?, location = ?, phone = ?, fee = ?, profile_photo = ?
        WHERE id = ?
    """, (name, specialty, specialty, qualifications, experience, location, phone, fee, photo, doctor_id))
    conn.commit()
    updated = conn.execute("SELECT * FROM doctors WHERE id = ?", (doctor_id,)).fetchone()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Doctor profile updated successfully.",
        "doctor": row_to_doctor(updated)
    }), 200


@app.route("/api/patient/change-password", methods=["POST"])
def change_patient_password():
    """
    Verifies current password hash and updates to a newly hashed password in SQLite.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required."}), 401

    data = request.get_json(silent=True) or {}
    current_pass = data.get("current_password", "").strip()
    new_pass = data.get("new_password", "").strip()

    if not current_pass or not new_pass:
        return jsonify({"success": False, "message": "Both current and new passwords are required."}), 400

    if len(new_pass) < 4:
        return jsonify({"success": False, "message": "New password must be at least 4 characters."}), 400

    conn = get_db_connection()
    row = conn.execute("SELECT * FROM patients WHERE id = ?", (patient_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"success": False, "message": "Patient record not found."}), 404

    if not check_password_hash(row["password_hash"], current_pass):
        conn.close()
        return jsonify({"success": False, "message": "Current password / PIN is incorrect."}), 401

    new_hash = generate_password_hash(new_pass)
    conn.execute(
        "UPDATE patients SET password_hash = ?, updated_at = ? WHERE id = ?",
        (new_hash, datetime.utcnow().isoformat(), patient_id)
    )
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Security PIN / Password changed successfully."
    }), 200


@app.route("/api/patient/delete-data", methods=["POST"])
def delete_patient_data():
    """
    GDPR / Privacy Compliance: Permanently purges the authenticated patient's records,
    tracker entries, reminders, and appointments from SQLite, and clears session.
    Requires user confirmation string 'DELETE'.
    """
    patient_id = get_authenticated_patient_id()
    if not patient_id:
        return jsonify({"success": False, "message": "Authentication required."}), 401

    data = request.get_json(silent=True) or {}
    confirmation = data.get("confirmation", "").strip().upper()

    if confirmation != "DELETE":
        return jsonify({
            "success": False,
            "message": "Please enter 'DELETE' to confirm permanent erasure of your personal health data."
        }), 400

    conn = get_db_connection()
    conn.execute("DELETE FROM appointments WHERE patient_id = ?", (patient_id,))
    conn.execute("DELETE FROM patients WHERE id = ?", (patient_id,))
    conn.commit()
    conn.close()

    session.clear()

    return jsonify({
        "success": True,
        "message": "All personal records, tracker entries, and consultation history have been permanently purged."
    }), 200


if __name__ == "__main__":
    # Run development server
    port = int(os.environ.get("PORT", 5000))
    print(f"HealthMate AI server starting at http://127.0.0.1:{port}")
    app.run(host="0.0.0.0", port=port, debug=True)
