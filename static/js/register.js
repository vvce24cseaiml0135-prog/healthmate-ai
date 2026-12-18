/**
 * HealthMate AI – Patient Registration Script
 * Handles real-time validation, accessible error announcements,
 * profile persistence in browser storage, and seamless dashboard routing.
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('patientRegistrationForm');
  const submitButton = document.getElementById('btnSubmitRegistration');
  const submitText = document.getElementById('submitText');
  const submitSpinner = document.getElementById('submitSpinner');
  const consentCheckbox = document.getElementById('consentCheckbox');

  // Input Field References
  const fields = {
    fullName: {
      input: document.getElementById('fullName'),
      error: document.getElementById('fullNameError'),
      group: document.getElementById('fullNameGroup'),
      validate: (value) => {
        const trimmed = value.trim();
        if (!trimmed) {
          return 'Full name is required to personalize your health analysis.';
        }
        if (trimmed.length < 2) {
          return 'Please enter at least 2 characters for your full name.';
        }
        if (!/^[a-zA-Z\s'.\-]+$/.test(trimmed)) {
          return 'Please enter a valid name using letters and spaces.';
        }
        return null;
      }
    },
    age: {
      input: document.getElementById('age'),
      error: document.getElementById('ageError'),
      group: document.getElementById('ageGroup'),
      validate: (value) => {
        const trimmed = value.trim();
        if (!trimmed) {
          return 'Please enter your age.';
        }
        const ageNum = Number(trimmed);
        if (!Number.isInteger(ageNum) || isNaN(ageNum)) {
          return 'Please enter a valid whole number for age.';
        }
        if (ageNum < 1 || ageNum > 120) {
          return 'Please enter a realistic age between 1 and 120 years.';
        }
        return null;
      }
    },
    sex: {
      input: document.getElementById('sex'),
      error: document.getElementById('sexError'),
      group: document.getElementById('sexGroup'),
      validate: (value) => {
        if (!value || value === '') {
          return 'Please select your biological sex or preferred option.';
        }
        return null;
      }
    },
    primaryConcern: {
      input: document.getElementById('primaryConcern'),
      error: document.getElementById('primaryConcernError'),
      group: document.getElementById('primaryConcernGroup'),
      validate: (value) => {
        if (!value || value === '') {
          return 'Please select your primary health or wellness focus.';
        }
        return null;
      }
    },
    location: {
      input: document.getElementById('location'),
      error: document.getElementById('locationError'),
      group: document.getElementById('locationGroup'),
      validate: (value) => {
        const trimmed = value.trim();
        if (!trimmed) {
          return 'Please enter your location (City, State/Region).';
        }
        if (trimmed.length < 2) {
          return 'Location must be at least 2 characters.';
        }
        return null;
      }
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError'),
      group: document.getElementById('emailGroup'),
      validate: (value) => {
        const trimmed = value.trim();
        if (!trimmed) {
          return null; // Optional field
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmed)) {
          return 'Please enter a valid email format (e.g. name@domain.com).';
        }
        return null;
      }
    }
  };

  // Pre-fill form if existing session/local profile found
  prefillExistingProfile();

  // Header Dashboard link handler
  const btnHeaderToDashboard = document.getElementById('btnHeaderToDashboard');
  if (btnHeaderToDashboard) {
    btnHeaderToDashboard.addEventListener('click', (e) => {
      e.preventDefault();
      navigateToDashboard();
    });
  }

  /**
   * Real-time Validation Event Listeners
   */
  Object.keys(fields).forEach((fieldName) => {
    const field = fields[fieldName];
    if (!field.input) return;

    // Validate on blur
    field.input.addEventListener('blur', () => {
      validateSingleField(fieldName);
    });

    // Clear error on input/change
    field.input.addEventListener('input', () => {
      if (field.group.classList.contains('has-error')) {
        validateSingleField(fieldName);
      }
    });

    if (field.input.tagName.toLowerCase() === 'select') {
      field.input.addEventListener('change', () => {
        validateSingleField(fieldName);
      });
    }
  });

  // Consent checkbox event listener
  if (consentCheckbox) {
    consentCheckbox.addEventListener('change', () => {
      const consentGroup = document.getElementById('consentGroup');
      const consentError = document.getElementById('consentError');
      if (consentCheckbox.checked) {
        consentGroup.classList.remove('has-error');
        if (consentError) consentError.style.display = 'none';
      }
    });
  }

  /**
   * Validate a single form field
   */
  function validateSingleField(fieldName) {
    const field = fields[fieldName];
    if (!field || !field.input) return true;

    const errorMessage = field.validate(field.input.value);
    if (errorMessage) {
      showFieldError(field, errorMessage);
      return false;
    } else {
      clearFieldError(field);
      return true;
    }
  }

  function showFieldError(field, message) {
    field.group.classList.add('has-error');
    if (field.error) {
      field.error.textContent = message;
      field.error.style.display = 'flex';
    }
    field.input.setAttribute('aria-invalid', 'true');
  }

  function clearFieldError(field) {
    field.group.classList.remove('has-error');
    if (field.error) {
      field.error.textContent = '';
      field.error.style.display = 'none';
    }
    field.input.removeAttribute('aria-invalid');
  }

  /**
   * Validate entire form
   */
  function validateForm() {
    let isValid = true;
    let firstInvalidField = null;

    // Validate all structured fields
    Object.keys(fields).forEach((fieldName) => {
      const isFieldValid = validateSingleField(fieldName);
      if (!isFieldValid) {
        isValid = false;
        if (!firstInvalidField) {
          firstInvalidField = fields[fieldName].input;
        }
      }
    });

    // Validate Consent Checkbox
    const consentGroup = document.getElementById('consentGroup');
    const consentError = document.getElementById('consentError');
    if (!consentCheckbox.checked) {
      isValid = false;
      consentGroup.classList.add('has-error');
      if (consentError) {
        consentError.textContent = 'You must give consent to proceed with the AI health analysis.';
        consentError.style.display = 'flex';
      }
      if (!firstInvalidField) {
        firstInvalidField = consentCheckbox;
      }
    } else {
      consentGroup.classList.remove('has-error');
      if (consentError) {
        consentError.style.display = 'none';
      }
    }

    if (!isValid && firstInvalidField) {
      firstInvalidField.focus();
      // Visual shake effect on form card
      const formCard = document.querySelector('.form-card');
      if (formCard) {
        formCard.classList.remove('shake');
        void formCard.offsetWidth; // Trigger reflow
        formCard.classList.add('shake');
      }
    }

    return isValid;
  }

  /**
   * Form Submission Handler
   */
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!validateForm()) {
        return;
      }

      // Collect Patient Profile Data
      const patientProfile = {
        fullName: fields.fullName.input.value.trim(),
        age: parseInt(fields.age.input.value.trim(), 10),
        sex: fields.sex.input.value,
        primaryConcern: fields.primaryConcern.input.value,
        location: fields.location.input.value.trim(),
        email: fields.email.input.value.trim() || null,
        consentGiven: consentCheckbox.checked,
        registrationDate: new Date().toISOString(),
        id: 'HM-' + Math.random().toString(36).substr(2, 9).toUpperCase()
      };

      // Set Loading UI State
      setButtonLoading(true);

      // Persist to backend SQLite & establish session
      try {
        const res = await fetch('/api/patient/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patientProfile)
        });
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            Object.assign(patientProfile, data.profile);
          }
        }
      } catch (err) {
        console.warn('Backend registration offline fallback:', err);
      }

      // Store in Browser Storage (both localStorage & sessionStorage for high reliability)
      try {
        localStorage.setItem('healthmate_patient_profile', JSON.stringify(patientProfile));
        sessionStorage.setItem('healthmate_patient_profile', JSON.stringify(patientProfile));
      } catch (err) {
        console.warn('Storage warning:', err);
      }

      // Simulate quick clinical analysis initialization and navigate to dashboard
      setTimeout(() => {
        navigateToDashboard();
      }, 500);
    });
  }

  function setButtonLoading(isLoading) {
    if (isLoading) {
      submitButton.disabled = true;
      submitButton.setAttribute('aria-disabled', 'true');
      submitSpinner.style.display = 'inline-block';
      submitText.textContent = 'Initializing AI Dashboard...';
    } else {
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-disabled');
      submitSpinner.style.display = 'none';
      submitText.textContent = 'Continue to Health Dashboard';
    }
  }

  function navigateToDashboard() {
    // Check if we are running in file:// or via local web server
    const isFileProtocol = window.location.protocol === 'file:';
    if (isFileProtocol) {
      // In file protocol, look for dashboard.html relative to this page
      window.location.href = 'dashboard.html';
    } else {
      // Running under Flask or HTTP server
      window.location.href = '/dashboard';
    }
  }

  /**
   * Pre-fill existing profile if patient returns to edit
   */
  function prefillExistingProfile() {
    try {
      const stored = sessionStorage.getItem('healthmate_patient_profile') || 
                     localStorage.getItem('healthmate_patient_profile');
      if (!stored) return;

      const profile = JSON.parse(stored);
      if (profile.fullName && fields.fullName.input) fields.fullName.input.value = profile.fullName;
      if (profile.age && fields.age.input) fields.age.input.value = profile.age;
      if (profile.sex && fields.sex.input) fields.sex.input.value = profile.sex;
      if (profile.primaryConcern && fields.primaryConcern.input) fields.primaryConcern.input.value = profile.primaryConcern;
      if (profile.location && fields.location.input) fields.location.input.value = profile.location;
      if (profile.email && fields.email.input) fields.email.input.value = profile.email;
      if (profile.consentGiven && consentCheckbox) consentCheckbox.checked = true;
    } catch (e) {
      console.warn('Could not read existing profile', e);
    }
  }
});
