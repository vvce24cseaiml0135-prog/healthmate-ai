/**
 * HealthMate AI – Patient Portal Login Handler
 * Validates patient credentials, handles demo access, synchronizes profile
 * in storage, and navigates seamlessly to /dashboard.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('patientLoginForm');
  const identifierInput = document.getElementById('loginIdentifier');
  const passwordInput = document.getElementById('loginPassword');
  const identifierError = document.getElementById('loginIdentifierError');
  const passwordError = document.getElementById('loginPasswordError');
  const submitBtn = document.getElementById('btnLoginSubmit');
  const submitText = document.getElementById('loginSubmitText');
  const submitSpinner = document.getElementById('loginSpinner');
  const btnQuickDemo = document.getElementById('btnQuickDemoLogin');

  // Pre-fill registered email if patient already registered in this browser
  try {
    const existing = localStorage.getItem('healthmate_patient_profile');
    if (existing) {
      const parsed = JSON.parse(existing);
      if (parsed.email && identifierInput && !identifierInput.value) {
        identifierInput.value = parsed.email;
      }
    }
  } catch (e) {
    console.warn('Storage read error:', e);
  }

  // Handle standard form submit
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors();

      const identifier = identifierInput?.value.trim();
      const password = passwordInput?.value.trim();
      let hasError = false;

      if (!identifier) {
        showError(identifierError, 'Please enter your registered email address or Patient ID.');
        hasError = true;
      }

      if (!password) {
        showError(passwordError, 'Please enter your password or PIN (or demo PIN: 1234).');
        hasError = true;
      }

      if (hasError) return;

      setLoading(true);

      // Perform API authentication
      try {
        const response = await fetch('/api/patient/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          setLoading(false);
          showError(passwordError, data.message || 'Invalid credentials. Please check your ID/email and PIN.');
          return;
        }
        if (data.patient) {
          localStorage.setItem('healthmate_patient_profile', JSON.stringify(data.patient));
          sessionStorage.setItem('healthmate_patient_profile', JSON.stringify(data.patient));
        }
      } catch (err) {
        console.warn('API login check offline, using local profile persistence:', err);
        ensurePatientProfile(identifier);
      }

      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 400);
    });
  }

  // Handle Quick Demo Login button
  if (btnQuickDemo) {
    btnQuickDemo.addEventListener('click', async () => {
      setLoading(true);
      const demoProfile = {
        fullName: 'Alex Morgan',
        age: 29,
        sex: 'Female',
        location: 'Bengaluru, Karnataka',
        primaryConcern: 'Sleep Problems',
        id: 'HM-DEMO01',
        email: 'alex.morgan@example.com',
        registeredAt: new Date().toISOString()
      };

      try {
        const response = await fetch('/api/patient/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: 'HM-DEMO01', password: '1234' })
        });
        if (response.ok) {
          const data = await response.json();
          if (data.patient) {
            Object.assign(demoProfile, data.patient);
          }
        }
      } catch (err) {
        console.warn('Demo API login offline fallback:', err);
      }

      try {
        localStorage.setItem('healthmate_patient_profile', JSON.stringify(demoProfile));
        sessionStorage.setItem('healthmate_patient_profile', JSON.stringify(demoProfile));
      } catch (err) {
        console.warn('Storage write error:', err);
      }

      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 400);
    });
  }

  function ensurePatientProfile(identifier) {
    try {
      const existing = localStorage.getItem('healthmate_patient_profile');
      if (existing) {
        const parsed = JSON.parse(existing);
        if (parsed && parsed.fullName) {
          // If identifier is an email, update if needed
          if (identifier.includes('@') && parsed.email !== identifier) {
            parsed.email = identifier;
            localStorage.setItem('healthmate_patient_profile', JSON.stringify(parsed));
          }
          return;
        }
      }

      // Default profile
      const defaultProfile = {
        fullName: 'Alex Morgan',
        age: 29,
        sex: 'Female',
        location: 'San Francisco, CA',
        primaryConcern: 'Sleep Problems',
        id: identifier.startsWith('HM-') ? identifier : 'HM-DEMO01',
        email: identifier.includes('@') ? identifier : 'alex.morgan@example.com',
        registeredAt: new Date().toISOString()
      };
      localStorage.setItem('healthmate_patient_profile', JSON.stringify(defaultProfile));
      sessionStorage.setItem('healthmate_patient_profile', JSON.stringify(defaultProfile));
    } catch (err) {
      console.warn('Storage error:', err);
    }
  }

  function showError(el, message) {
    if (el) {
      el.textContent = message;
      el.style.display = 'block';
    }
  }

  function clearErrors() {
    if (identifierError) {
      identifierError.textContent = '';
      identifierError.style.display = 'none';
    }
    if (passwordError) {
      passwordError.textContent = '';
      passwordError.style.display = 'none';
    }
  }

  function setLoading(isLoading) {
    if (submitBtn) {
      submitBtn.disabled = isLoading;
      submitBtn.setAttribute('aria-disabled', isLoading ? 'true' : 'false');
    }
    if (submitSpinner) {
      submitSpinner.style.display = isLoading ? 'inline-block' : 'none';
    }
    if (submitText) {
      submitText.textContent = isLoading ? 'Signing In...' : 'Sign In to Patient Dashboard';
    }
  }

  // Forgot Password Modal Handling
  const btnForgot = document.getElementById('btnForgotPassword');
  const modalForgot = document.getElementById('modalForgotPassword');
  const btnCloseForgot = document.getElementById('btnCloseForgotModal');
  const btnCancelForgot = document.getElementById('btnCancelForgot');
  const forgotForm = document.getElementById('forgotPasswordForm');
  const forgotStatus = document.getElementById('forgotStatusMsg');

  if (btnForgot && modalForgot) {
    btnForgot.addEventListener('click', () => {
      modalForgot.style.display = 'flex';
      if (forgotStatus) forgotStatus.textContent = '';
    });
  }
  [btnCloseForgot, btnCancelForgot].forEach((btn) => {
    if (btn && modalForgot) {
      btn.addEventListener('click', () => { modalForgot.style.display = 'none'; });
    }
  });
  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const idVal = document.getElementById('forgotIdentifier').value.trim();
      const newPw = document.getElementById('forgotNewPassword').value.trim();
      if (!idVal || newPw.length < 4) {
        forgotStatus.style.color = '#dc2626';
        forgotStatus.textContent = 'Enter your registered email/phone and a password of at least 4 characters.';
        return;
      }
      try {
        const res = await fetch('/api/patient/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: idVal, new_password: newPw })
        });
        const data = await res.json();
        forgotStatus.style.color = res.ok ? '#16a34a' : '#dc2626';
        forgotStatus.textContent = data.message || (res.ok ? 'Password reset!' : 'Reset failed.');
        if (res.ok) {
          setTimeout(() => { modalForgot.style.display = 'none'; }, 1200);
        }
      } catch (err) {
        forgotStatus.style.color = '#dc2626';
        forgotStatus.textContent = 'Network error while resetting password.';
      }
    });
  }
});
