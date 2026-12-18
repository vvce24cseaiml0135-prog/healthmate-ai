/**
 * HealthMate AI – Doctor Portal Logic
 */

(function () {
  'use strict';

  const tabBtnLogin = document.getElementById('tabBtnLogin');
  const tabBtnRegister = document.getElementById('tabBtnRegister');
  const loginSection = document.getElementById('doctorLoginSection');
  const registerSection = document.getElementById('doctorRegisterSection');

  const loginForm = document.getElementById('doctorLoginForm');
  const registerForm = document.getElementById('doctorRegisterForm');

  const sessionDisplay = document.getElementById('doctorSessionDisplay');
  const sessionDocName = document.getElementById('sessionDocName');
  const sessionDocSpecialty = document.getElementById('sessionDocSpecialty');
  const sessionDocAvatar = document.getElementById('sessionDocAvatar');
  const sessionVerificationBadge = document.getElementById('sessionVerificationBadge');
  const sessionDocMessage = document.getElementById('sessionDocMessage');
  const btnSignOut = document.getElementById('btnDoctorSignOut');

  function showToast(message) {
    const toast = document.getElementById('portalToast');
    const msgEl = document.getElementById('portalToastMessage');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  // Tab Switchers
  if (tabBtnLogin && tabBtnRegister) {
    tabBtnLogin.addEventListener('click', () => {
      tabBtnLogin.classList.add('active');
      tabBtnRegister.classList.remove('active');
      loginSection.style.display = 'block';
      registerSection.style.display = 'none';
    });

    tabBtnRegister.addEventListener('click', () => {
      tabBtnRegister.classList.add('active');
      tabBtnLogin.classList.remove('active');
      registerSection.style.display = 'block';
      loginSection.style.display = 'none';
    });
  }

  /**
   * Handle Doctor Login
   */
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const identifier = document.getElementById('doctorLoginIdentifier')?.value.trim();
      const password = document.getElementById('doctorLoginPin')?.value.trim() || '';
      if (!identifier) {
        showToast('Please enter your license number or doctor email.');
        return;
      }
      await executeDoctorLogin(identifier, password);
    });
  }

  // One-click demo logins
  document.querySelectorAll('.btn-demo-doc').forEach(btn => {
    btn.addEventListener('click', async () => {
      const identifier = btn.getAttribute('data-identifier');
      const input = document.getElementById('doctorLoginIdentifier');
      if (input) input.value = identifier;
      await executeDoctorLogin(identifier, 'doctor123');
    });
  });

  async function executeDoctorLogin(identifier, password = '') {
    try {
      const res = await fetch('/api/doctors/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json();

      if (res.ok && data.success && data.doctor) {
        const doc = data.doctor;
        localStorage.setItem('healthmate_doctor_profile', JSON.stringify(doc));
        showToast(`Signed in as ${doc.name}. Redirecting to Doctor Dashboard...`);
        setTimeout(() => {
          window.location.href = '/doctor/dashboard';
        }, 450);
      } else {
        showToast(data.message || 'Login failed.');
      }
    } catch (err) {
      console.error('Doctor login error:', err);
      showToast('Error connecting to doctor authentication server.');
    }
  }

  if (btnSignOut) {
    btnSignOut.addEventListener('click', () => {
      sessionDisplay.style.display = 'none';
      loginForm.style.display = 'flex';
      showToast('Signed out of doctor portal.');
    });
  }

  /**
   * Handle Doctor Registration
   */
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('regDocName')?.value.trim();
      const license = document.getElementById('regDocLicense')?.value.trim();
      const qualifications = document.getElementById('regDocQualifications')?.value.trim();
      const specialty = document.getElementById('regDocSpecialty')?.value.trim();
      const experience = document.getElementById('regDocExperience')?.value;
      const fee = document.getElementById('regDocFee')?.value;
      const location = document.getElementById('regDocLocation')?.value.trim();
      const email = document.getElementById('regDocEmail')?.value.trim();
      const phone = document.getElementById('regDocPhone')?.value.trim();
      const bio = document.getElementById('regDocBio')?.value.trim();

      const btnSubmit = document.getElementById('btnSubmitDocReg');
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Submitting Registration...';
      }

      const payload = {
        name,
        registration_number: license,
        qualifications,
        specialty,
        experience,
        fee,
        location,
        email,
        phone,
        about: bio
      };

      try {
        const res = await fetch('/api/doctors/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();

        if (res.ok && result.success && result.doctor) {
          showToast('Registration submitted! Account status: Pending Verification.');
          // Switch to login tab and show the new doctor
          tabBtnLogin.click();
          await executeDoctorLogin(result.doctor.email || result.doctor.registration_number);
        } else {
          showToast(result.message || 'Registration failed.');
        }
      } catch (err) {
        console.error('Registration error:', err);
        showToast('Network error submitting doctor registration.');
      } finally {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.textContent = 'Register as Medical Practitioner';
        }
      }
    });
  }

})();
