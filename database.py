"""
HealthMate AI – SQLite Database Layer
Provides persistent local SQLite storage for patients, health tracker entries,
AI wellness analyses, doctors, appointments, and smart reminders.
Includes secure password hashing via Werkzeug and synthetic demo account seeding.
"""

import json
import os
import sqlite3
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash

DB_PATH = os.environ.get(
    "HEALTHMATE_DB_PATH",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "healthmate.db")
)


def get_db_connection():
    """Returns a SQLite connection with Row factory and foreign keys enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    """Creates database tables if they do not exist and seeds synthetic demo data."""
    conn = get_db_connection()
    cur = conn.cursor()

    # 1. Patients table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id TEXT PRIMARY KEY,
            full_name TEXT NOT NULL,
            age INTEGER NOT NULL,
            sex TEXT NOT NULL,
            primary_concern TEXT NOT NULL,
            location TEXT NOT NULL,
            email TEXT UNIQUE,
            password_hash TEXT NOT NULL,
            consent_given INTEGER NOT NULL DEFAULT 1,
            share_report_consent INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT
        )
    """)

    # 2. Daily Health Tracker entries
    cur.execute("""
        CREATE TABLE IF NOT EXISTS health_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT NOT NULL,
            entry_date TEXT NOT NULL,
            water_litres REAL DEFAULT 0,
            sleep_hours REAL DEFAULT 0,
            steps INTEGER DEFAULT 0,
            exercise_minutes INTEGER DEFAULT 0,
            food_habits TEXT DEFAULT 'Average',
            stress_level TEXT DEFAULT 'Low',
            mood TEXT DEFAULT 'Normal',
            weight REAL DEFAULT 0,
            notes TEXT DEFAULT '',
            created_at TEXT NOT NULL,
            FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
        )
    """)

    # 3. AI Health Analyses
    cur.execute("""
        CREATE TABLE IF NOT EXISTS ai_analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT NOT NULL,
            analysis_json TEXT NOT NULL,
            model_used TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
        )
    """)

    # 4. Doctors table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS doctors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            avatar TEXT NOT NULL,
            specialty TEXT NOT NULL,
            specialization TEXT NOT NULL,
            qualifications TEXT NOT NULL,
            experience INTEGER NOT NULL DEFAULT 5,
            location TEXT NOT NULL,
            hospital TEXT NOT NULL,
            fee INTEGER NOT NULL DEFAULT 75,
            rating REAL NOT NULL DEFAULT 5.0,
            reviews_count INTEGER NOT NULL DEFAULT 0,
            availability TEXT NOT NULL,
            timings TEXT NOT NULL,
            slots_json TEXT NOT NULL,
            verification_status TEXT NOT NULL DEFAULT 'pending',
            verified INTEGER NOT NULL DEFAULT 0,
            registration_number TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            phone TEXT NOT NULL,
            about TEXT NOT NULL,
            registered_at TEXT NOT NULL,
            verified_at TEXT,
            rejected_at TEXT
        )
    """)

    # 5. Appointments table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS appointments (
            id TEXT PRIMARY KEY,
            patient_id TEXT NOT NULL,
            patient_name TEXT NOT NULL,
            patient_email TEXT,
            doctor_id INTEGER NOT NULL,
            doctor_name TEXT NOT NULL,
            doctor_specialty TEXT NOT NULL,
            doctor_location TEXT DEFAULT '',
            appointment_date TEXT NOT NULL,
            appointment_time TEXT NOT NULL,
            consultation_type TEXT NOT NULL DEFAULT 'Video Call',
            fee INTEGER NOT NULL DEFAULT 75,
            payment_status TEXT NOT NULL DEFAULT 'Simulated Paid',
            transaction_id TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Confirmed',
            share_report INTEGER NOT NULL DEFAULT 0,
            health_report_summary_json TEXT,
            created_at TEXT NOT NULL,
            cancelled_at TEXT,
            FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
        )
    """)

    # 6. Smart Health Reminders table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS reminders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            frequency TEXT NOT NULL,
            time TEXT NOT NULL,
            enabled INTEGER NOT NULL DEFAULT 1,
            source TEXT NOT NULL DEFAULT 'standard',
            prescribed_by TEXT DEFAULT '',
            created_at TEXT NOT NULL,
            FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
        )
    """)

    conn.commit()

    # Safe non-destructive schema migrations for existing healthmate.db
    _ensure_column(conn, "patients", "phone", "TEXT DEFAULT ''")
    _ensure_column(conn, "patients", "date_of_birth", "TEXT DEFAULT ''")
    _ensure_column(conn, "patients", "profile_photo", "TEXT DEFAULT ''")
    _ensure_column(conn, "doctors", "profile_photo", "TEXT DEFAULT ''")
    _ensure_column(conn, "reminders", "reminder_date", "TEXT DEFAULT ''")
    _ensure_column(conn, "reminders", "status", "TEXT NOT NULL DEFAULT 'active'")
    _ensure_column(conn, "reminders", "notes", "TEXT DEFAULT ''")

    seed_demo_data(conn)
    conn.close()


def _ensure_column(conn, table_name, column_name, column_def):
    """Adds a column to an existing SQLite table only if missing (preserves all existing rows)."""
    cols = [r["name"] for r in conn.execute(f"PRAGMA table_info({table_name})").fetchall()]
    if column_name not in cols:
        conn.execute(f"ALTER TABLE {table_name} ADD COLUMN {column_name} {column_def}")
        conn.commit()


def seed_demo_data(conn):
    """Seeds synthetic demo data only if tables are empty (never uses real patient info)."""
    cur = conn.cursor()
    now = datetime.utcnow().isoformat()

    # Seed synthetic demo patient if missing
    cur.execute("SELECT id FROM patients WHERE id = ?", ("HM-DEMO01",))
    if not cur.fetchone():
        demo_pw_hash = generate_password_hash("1234")
        cur.execute("""
            INSERT INTO patients (
                id, full_name, age, sex, primary_concern, location, email,
                password_hash, consent_given, share_report_consent, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "HM-DEMO01",
            "Alex Morgan",
            29,
            "Female",
            "Sleep Problems",
            "Bengaluru, Karnataka",
            "alex.morgan@example.com",
            demo_pw_hash,
            1,
            1,
            now
        ))

        # Seed 14 days of synthetic tracker entries for Weekly Comparison & History
        for days_ago in range(13, -1, -1):
            d = (datetime.utcnow() - timedelta(days=days_ago)).strftime("%Y-%m-%d")
            is_current_week = days_ago < 7
            cur.execute("""
                INSERT INTO health_entries (
                    patient_id, entry_date, water_litres, sleep_hours, steps,
                    exercise_minutes, food_habits, stress_level, mood, weight, notes, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                "HM-DEMO01",
                d,
                2.6 if is_current_week else 2.1,
                7.5 if is_current_week else 6.8,
                8420 if is_current_week else 7150,
                45 if is_current_week else 30,
                "Healthy" if is_current_week else "Average",
                "Low" if is_current_week else "Medium",
                "Happy" if is_current_week else "Normal",
                68.5,
                "Synthetic demo wellness entry",
                now
            ))

        # Seed default reminders for demo patient
        demo_reminders = [
            ("Drink 250ml Water", "water", "Every 2 hours", "09:00 AM", 1, "standard", ""),
            ("Afternoon Hydration Check", "water", "Daily", "02:30 PM", 1, "standard", ""),
            ("30-Minute Brisk Walk or Stretch", "exercise", "Daily", "05:30 PM", 1, "standard", ""),
            ("Prepare for Sleep (Screen-off)", "sleep", "Nightly", "10:15 PM", 1, "standard", ""),
            ("Vitamin D3 1000 IU (Demo Schedule)", "medication", "Daily with breakfast", "08:30 AM", 1, "patient_or_doctor_prescribed", "Dr. Sarah Jenkins, MD")
        ]
        for title, cat, freq, t, en, src, presc in demo_reminders:
            cur.execute("""
                INSERT INTO reminders (
                    patient_id, title, category, frequency, time, enabled, source, prescribed_by, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, ("HM-DEMO01", title, cat, freq, t, en, src, presc, now))

    # Seed sample doctors if table is empty
    cur.execute("SELECT COUNT(*) as cnt FROM doctors")
    if cur.fetchone()["cnt"] == 0:
        doc_pw_hash = generate_password_hash("doctor123")
        sample_doctors = [
            (
                "Dr. Sarah Jenkins, MD", "SJ", "Internal & Preventive Medicine", "Internal Medicine",
                "MBBS, MD, FACP", 14, "Bengaluru, KA", "City Preventive Health Center", 75, 4.92, 148,
                "Available Today", "Mon - Fri, 09:00 AM - 05:00 PM",
                json.dumps(["09:30 AM", "11:00 AM", "02:30 PM", "04:15 PM"]),
                "verified", 1, "MED-KA-49821", "dr.sarah.jenkins@healthmate.ai", doc_pw_hash,
                "+91 80 4123 2341",
                "Board-certified internist focusing on preventive cardiology, metabolic optimization, and lifestyle intervention."
            ),
            (
                "Dr. Robert Fox, MD", "RF", "Sleep Medicine & Neurologist", "Neurology",
                "MBBS, MD, PhD", 12, "Mysuru, KA", "Mysuru Neuro & Sleep Institute", 95, 4.95, 210,
                "Tomorrow", "Tue - Sat, 10:00 AM - 06:00 PM",
                json.dumps(["10:30 AM", "01:00 PM", "03:30 PM", "05:00 PM"]),
                "verified", 1, "MED-KA-67124", "dr.robert.fox@healthmate.ai", doc_pw_hash,
                "+91 821 432 8710",
                "Specializes in circadian rhythm disorders, insomnia management, and behavioral sleep wellness."
            ),
            (
                "Dr. Priya Patel, MS RD", "PP", "Clinical Nutrition & Metabolic Health", "Clinical Nutrition",
                "MS Clinical Nutrition, RD", 9, "Bengaluru, KA", "Indiranagar Wellness Clinic", 60, 4.88, 95,
                "Available Today", "Mon - Thu, 08:30 AM - 04:30 PM",
                json.dumps(["09:00 AM", "11:30 AM", "02:00 PM", "03:45 PM"]),
                "verified", 1, "MED-KA-89302", "dr.priya.patel@healthmate.ai", doc_pw_hash,
                "+91 80 6700 3490",
                "Metabolic health specialist assisting patients with balanced nutrition and anti-inflammatory meal planning."
            ),
            (
                "Dr. Marcus Vance, MD", "MV", "Dermatology & Skin Barrier Care", "Dermatology",
                "MD, FAAD", 11, "Hubballi, KA", "North Karnataka Skin Center", 85, 4.91, 132,
                "Available Today", "Mon - Sat, 11:00 AM - 07:00 PM",
                json.dumps(["11:00 AM", "01:30 PM", "04:00 PM", "06:00 PM"]),
                "verified", 1, "MED-KA-55410", "dr.marcus.vance@healthmate.ai", doc_pw_hash,
                "+91 836 555 8120",
                "Focuses on preventive skin health, hydration barrier optimization, and lifestyle dermatology."
            ),
            (
                "Dr. Elena Rostova, MD", "ER", "Cardiology & Heart Wellness", "Cardiology",
                "MBBS, MD, FACC", 16, "Bengaluru, KA", "HeartCare Wellness Institute", 120, 4.97, 304,
                "Pending Verification", "Mon - Fri, 09:00 AM - 04:00 PM",
                json.dumps(["09:00 AM", "10:30 AM", "01:30 PM", "03:00 PM"]),
                "pending", 0, "MED-KA-99214", "dr.elena.rostova@healthmate.ai", doc_pw_hash,
                "+91 80 3900 1122",
                "Preventive cardiologist focused on hypertension lifestyle management and aerobic fitness."
            )
        ]

        for d in sample_doctors:
            cur.execute("""
                INSERT INTO doctors (
                    name, avatar, specialty, specialization, qualifications, experience,
                    location, hospital, fee, rating, reviews_count, availability, timings,
                    slots_json, verification_status, verified, registration_number, email,
                    password_hash, phone, about, registered_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (*d, now))

    # Seed sample appointments for demo patient if empty
    cur.execute("SELECT COUNT(*) as cnt FROM appointments")
    if cur.fetchone()["cnt"] == 0:
        cur.execute("""
            INSERT INTO appointments (
                id, patient_id, patient_name, patient_email, doctor_id, doctor_name,
                doctor_specialty, doctor_location, appointment_date, appointment_time,
                consultation_type, fee, payment_status, transaction_id, status,
                share_report, health_report_summary_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "APT-2026-101", "HM-DEMO01", "Alex Morgan", "alex.morgan@example.com",
            1, "Dr. Sarah Jenkins, MD", "Internal & Preventive Medicine", "Bengaluru, KA",
            "2026-12-15", "10:30 AM", "Video Call", 75, "Simulated Paid", "TXN-SIM-781923",
            "Confirmed", 1,
            json.dumps({
                "wellness_score": 83,
                "score_grade": "Excellent",
                "primaryConcern": "Sleep Problems",
                "avg_sleep": 7.5,
                "avg_water": 2.6,
                "avg_steps": 8420
            }),
            now
        ))

        cur.execute("""
            INSERT INTO appointments (
                id, patient_id, patient_name, patient_email, doctor_id, doctor_name,
                doctor_specialty, doctor_location, appointment_date, appointment_time,
                consultation_type, fee, payment_status, transaction_id, status,
                share_report, health_report_summary_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "APT-2026-102", "HM-DEMO01", "Alex Morgan", "alex.morgan@example.com",
            2, "Dr. Robert Fox, MD", "Sleep Medicine & Neurologist", "Mysuru, KA",
            "2026-12-18", "01:00 PM", "Video Call", 95, "Simulated Paid", "TXN-SIM-992014",
            "Pending", 0, None, now
        ))

    conn.commit()


def row_to_doctor(row):
    """Converts a SQLite doctor Row into a clean dict without exposing password_hash."""
    d = dict(row)
    d.pop("password_hash", None)
    d["verified"] = bool(d.get("verified", 0))
    d["reviews"] = d.get("reviews_count", 0)
    try:
        d["slots"] = json.loads(d.pop("slots_json", "[]"))
    except Exception:
        d["slots"] = []
    return d


def row_to_patient(row):
    """Converts a SQLite patient Row into a clean dict without exposing password_hash."""
    p = dict(row)
    p.pop("password_hash", None)
    return {
        "id": p["id"],
        "fullName": p["full_name"],
        "age": p["age"],
        "dateOfBirth": p.get("date_of_birth") or "",
        "sex": p["sex"],
        "primaryConcern": p["primary_concern"],
        "location": p["location"],
        "email": p["email"],
        "phone": p.get("phone") or "",
        "profilePhoto": p.get("profile_photo") or "",
        "consentGiven": bool(p.get("consent_given", 1)),
        "shareReportConsent": bool(p.get("share_report_consent", 0)),
        "registeredAt": p.get("created_at"),
        "updatedAt": p.get("updated_at")
    }


def row_to_appointment(row, include_shared_report=True):
    """Converts a SQLite appointment Row into a clean dict, respecting share_report consent."""
    a = dict(row)
    share_report = bool(a.get("share_report", 0))
    a["share_report"] = share_report
    raw_summary = a.pop("health_report_summary_json", None)
    if include_shared_report and share_report and raw_summary:
        try:
            a["health_report_summary"] = json.loads(raw_summary)
        except Exception:
            a["health_report_summary"] = None
    else:
        a["health_report_summary"] = None
    return a
