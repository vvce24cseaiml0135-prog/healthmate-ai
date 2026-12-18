-- =============================================================================
-- HealthMate AI – MySQL Database Schema
-- Production-ready schema for Future MySQL & Flask Integration
-- =============================================================================

CREATE DATABASE IF NOT EXISTS healthmate_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE healthmate_db;

-- -----------------------------------------------------------------------------
-- 1. Patients Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_uid VARCHAR(32) NOT NULL UNIQUE COMMENT 'Unique public identifier (e.g. HM-78F9A2)',
  full_name VARCHAR(150) NOT NULL,
  age TINYINT UNSIGNED NOT NULL CHECK (age BETWEEN 1 AND 120),
  sex ENUM('Male', 'Female', 'Other', 'Prefer not to say') NOT NULL,
  primary_concern ENUM(
    'General Wellness',
    'Sleep Problems',
    'Stress Management',
    'Weight Management',
    'Nutrition',
    'Physical Fitness',
    'Other'
  ) NOT NULL,
  location VARCHAR(120) NOT NULL COMMENT 'City, State/Region',
  email VARCHAR(191) DEFAULT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_patient_email (email),
  INDEX idx_primary_concern (primary_concern)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 2. Daily Health Vitals Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patient_vitals (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  heart_rate_bpm SMALLINT UNSIGNED DEFAULT NULL,
  systolic_bp SMALLINT UNSIGNED DEFAULT NULL,
  diastolic_bp SMALLINT UNSIGNED DEFAULT NULL,
  sleep_hours DECIMAL(4,2) DEFAULT NULL,
  wellness_score TINYINT UNSIGNED DEFAULT NULL CHECK (wellness_score BETWEEN 0 AND 100),
  daily_steps INT UNSIGNED DEFAULT NULL,
  logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  INDEX idx_patient_date (patient_id, logged_at)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 3. Doctors Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  rating DECIMAL(3,2) DEFAULT 4.90,
  review_count INT DEFAULT 0,
  available_status ENUM('Available Today', 'Tomorrow', 'On Leave') DEFAULT 'Available Today',
  bio TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Seed Sample Certified Doctors
INSERT INTO doctors (full_name, specialty, rating, review_count, available_status)
VALUES 
  ('Dr. Sarah Jenkins, MD', 'Internal & Preventive Medicine', 4.92, 148, 'Available Today'),
  ('Dr. Robert Fox, MD', 'Sleep Medicine & Neurologist', 4.95, 210, 'Tomorrow'),
  ('Dr. Priya Patel, MS RD', 'Clinical Nutrition & Metabolic Health', 4.88, 95, 'Available Today')
ON DUPLICATE KEY UPDATE specialty = VALUES(specialty);

-- -----------------------------------------------------------------------------
-- 4. Doctor Consultations Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_consultations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  consultation_type ENUM('Video Call', 'Audio Call', 'In-Person') DEFAULT 'Video Call',
  status ENUM('Requested', 'Confirmed', 'Completed', 'Cancelled') DEFAULT 'Requested',
  scheduled_time DATETIME DEFAULT NULL,
  patient_notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 5. AI Health Assessments & Insights Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_assessments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  concern_category VARCHAR(80) NOT NULL,
  ai_summary TEXT NOT NULL,
  recommendations_json JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
) ENGINE=InnoDB;
