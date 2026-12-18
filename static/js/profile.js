/**
 * HealthMate AI – Profile & Privacy Settings Manager
 * Supports both Patient and Doctor profiles, profile photo preview/save,
 * phone number, date of birth, password change, privacy consent, and GDPR data deletion.
 */

class HealthMateProfileManager {
  constructor() {
    this.profile = {};
    this.role = 'patient';
    this.photoDataUrl = '';
  }

  async init() {
    this.setupSidebarToggle();
    this.setupTabs();
    await this.loadProfileData();
    this.setupForms();
  }

  setupSidebarToggle() {
    const menuBtn = document.getElementById('menuToggleBtn');
    const closeBtn = document.getElementById('sidebarCloseBtn');
    const sidebar = document.getElementById('dashboardSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');

    if (menuBtn && sidebar) {
      menuBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
        if (backdrop) backdrop.classList.add('active');
      });
    }
    [closeBtn, backdrop].forEach((el) => {
      if (el && sidebar) {
        el.addEventListener('click', () => {
          sidebar.classList.remove('open');
          if (backdrop) backdrop.classList.remove('active');
        });
      }
    });
  }

  setupTabs() {
    const tabButtons = document.querySelectorAll('.profile-tab-btn');
    const tabPanels = document.querySelectorAll('.profile-tab-panel');
    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        tabButtons.forEach((b) => b.classList.remove('active'));
        tabPanels.forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = document.getElementById(`tabPanel-${targetTab}`);
        if (panel) panel.classList.add('active');
      });
    });
  }

  async loadProfileData() {
    try {
      const res = await fetch('/api/patient/profile');
      if (!res.ok) return;
      const data = await res.json();
      this.role = data.role || 'patient';
      this.profile = data.profile || {};
      this.photoDataUrl = this.profile.profilePhoto || this.profile.profile_photo || '';

      if (this.role === 'doctor') {
        this.configureDoctorView(this.profile);
      } else {
        this.populatePatientFields(this.profile);
      }
      this.renderPhotoPreview(this.photoDataUrl, this.profile.fullName || this.profile.name || 'HM');
    } catch (err) {
      console.warn('Could not load profile:', err);
    }
  }

  renderPhotoPreview(photoUrl, name) {
    const box = document.getElementById('profilePhotoPreview');
    if (!box) return;
    if (photoUrl) {
      box.innerHTML = `<img src="${photoUrl}" alt="Profile Photo" style="width:100%; height:100%; object-fit:cover;">`;
    } else {
      const initials = (name || 'HM').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
      box.textContent = initials || 'HM';
    }
  }

  populatePatientFields(p) {
    document.getElementById('profileRoleBadge').textContent = 'Patient Account';
    document.getElementById('profileInputFullName').value = p.fullName || '';
    document.getElementById('profileInputAge').value = p.age || '';
    document.getElementById('profileInputDob').value = p.dateOfBirth || '';
    document.getElementById('profileSelectSex').value = p.sex || 'Prefer not to say';
    document.getElementById('profileInputPhone').value = p.phone || '';
    document.getElementById('profileInputLocation').value = p.location || '';
    document.getElementById('profileInputEmail').value = p.email || '';
    document.getElementById('profileInputConcern').value = p.primaryConcern || '';
    document.getElementById('checkConsentShareReport').checked = !!p.shareReportConsent;
    document.getElementById('profileHeaderPatientName').textContent = p.fullName || 'Patient';
    document.getElementById('profileHeaderPatientId').textContent = `Patient ID: ${p.id || 'HM-DEMO01'}`;
  }

  configureDoctorView(d) {
    document.getElementById('profileRoleBadge').textContent = 'Doctor Account';
    document.getElementById('formUpdateProfilePersonal').style.display = 'none';
    document.getElementById('formUpdateDoctorProfile').style.display = 'block';

    // Hide patient-only tabs & sidebar items for doctors
    document.querySelectorAll('.patient-only-tab, .patient-only-nav').forEach((el) => {
      el.style.display = 'none';
    });
    const dashLink = document.querySelector('#profileSidebarNav a[href="/dashboard"]');
    if (dashLink) dashLink.setAttribute('href', '/doctor/dashboard');

    document.getElementById('docProfileName').value = d.name || '';
    document.getElementById('docProfileSpecialty').value = d.specialty || '';
    document.getElementById('docProfileQuals').value = d.qualifications || '';
    document.getElementById('docProfileExp').value = d.experience || 0;
    document.getElementById('docProfileFee').value = d.fee || 0;
    document.getElementById('docProfileLocation').value = d.location || '';
    document.getElementById('docProfilePhone').value = d.phone || '';

    document.getElementById('profileHeaderPatientName').textContent = d.name || 'Doctor';
    document.getElementById('profileHeaderPatientId').textContent = `License: ${d.registration_number || '—'}`;
  }

  setupForms() {
    const photoInput = document.getElementById('inputProfilePhoto');
    if (photoInput) {
      photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          this.photoDataUrl = reader.result;
          this.renderPhotoPreview(this.photoDataUrl, this.profile.fullName || this.profile.name || 'HM');
        };
        reader.readAsDataURL(file);
      });
    }

    const formPersonal = document.getElementById('formUpdateProfilePersonal');
    if (formPersonal) {
      formPersonal.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          fullName: document.getElementById('profileInputFullName').value.trim(),
          age: parseInt(document.getElementById('profileInputAge').value, 10),
          dateOfBirth: document.getElementById('profileInputDob').value,
          sex: document.getElementById('profileSelectSex').value,
          phone: document.getElementById('profileInputPhone').value.trim(),
          location: document.getElementById('profileInputLocation').value.trim(),
          email: document.getElementById('profileInputEmail').value.trim(),
          primaryConcern: document.getElementById('profileInputConcern').value.trim(),
          profilePhoto: this.photoDataUrl
        };
        const res = await fetch('/api/patient/update-profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (res.ok) {
          this.showToast('Personal details saved to database!', 'success');
          localStorage.setItem('healthmate_patient_profile', JSON.stringify(result.profile));
          this.populatePatientFields(result.profile);
        } else {
          this.showToast(result.message || 'Failed to update profile.', 'error');
        }
      });
    }

    const formDoctor = document.getElementById('formUpdateDoctorProfile');
    if (formDoctor) {
      formDoctor.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          name: document.getElementById('docProfileName').value.trim(),
          specialty: document.getElementById('docProfileSpecialty').value.trim(),
          qualifications: document.getElementById('docProfileQuals').value.trim(),
          experience: parseInt(document.getElementById('docProfileExp').value, 10) || 0,
          fee: parseInt(document.getElementById('docProfileFee').value, 10) || 0,
          location: document.getElementById('docProfileLocation').value.trim(),
          phone: document.getElementById('docProfilePhone').value.trim(),
          profilePhoto: this.photoDataUrl
        };
        const res = await fetch('/api/doctor/update-profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (res.ok) {
          this.showToast('Doctor profile saved to database!', 'success');
          this.configureDoctorView(result.doctor);
        } else {
          this.showToast(result.message || 'Failed to update doctor profile.', 'error');
        }
      });
    }

    const formPassword = document.getElementById('formChangePassword');
    if (formPassword) {
      formPassword.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPass = document.getElementById('inputCurrentPassword').value.trim();
        const newPass = document.getElementById('inputNewPassword').value.trim();
        const confirmPass = document.getElementById('inputConfirmNewPassword').value.trim();
        if (newPass !== confirmPass) {
          this.showToast('New passwords do not match.', 'error');
          return;
        }
        const res = await fetch('/api/patient/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ current_password: currentPass, new_password: newPass })
        });
        const result = await res.json();
        if (res.ok) {
          this.showToast('Password updated successfully!', 'success');
          formPassword.reset();
        } else {
          this.showToast(result.message || 'Failed to change password.', 'error');
        }
      });
    }

    const formPrivacy = document.getElementById('formPrivacySettings');
    if (formPrivacy) {
      formPrivacy.addEventListener('submit', async (e) => {
        e.preventDefault();
        const consent = document.getElementById('checkConsentShareReport').checked;
        const res = await fetch('/api/patient/update-profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shareReportConsent: consent })
        });
        if (res.ok) {
          this.showToast('Privacy preferences saved.', 'success');
        }
      });
    }

    const btnOpenDeleteModal = document.getElementById('btnOpenDeleteModal');
    const modalDelete = document.getElementById('modalDeleteDataConfirm');
    const btnCancelDelete = document.getElementById('btnCancelDeleteData');
    const formDelete = document.getElementById('formConfirmDataDeletion');

    if (btnOpenDeleteModal && modalDelete) {
      btnOpenDeleteModal.addEventListener('click', () => { modalDelete.style.display = 'flex'; });
    }
    if (btnCancelDelete && modalDelete) {
      btnCancelDelete.addEventListener('click', () => { modalDelete.style.display = 'none'; });
    }
    if (formDelete) {
      formDelete.addEventListener('submit', async (e) => {
        e.preventDefault();
        const confirmWord = document.getElementById('inputConfirmDeleteString').value.trim();
        const res = await fetch('/api/patient/delete-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ confirmation: confirmWord })
        });
        const result = await res.json();
        if (res.ok) {
          localStorage.clear();
          sessionStorage.clear();
          window.location.href = '/register';
        } else {
          alert(result.message || 'Deletion failed.');
        }
      });
    }
  }

  showToast(message, type = 'info') {
    let container = document.getElementById('healthmateNotificationContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'healthmateNotificationContainer';
      container.className = 'healthmate-notification-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `healthmate-notification-toast animate-slide-in toast-${type}`;
    toast.innerHTML = `<div class="toast-content"><div class="toast-title">${type === 'success' ? 'Saved' : 'Notice'}</div><div class="toast-message">${message}</div></div><button class="toast-close-btn">&times;</button>`;
    container.appendChild(toast);
    toast.querySelector('.toast-close-btn').addEventListener('click', () => toast.remove());
    setTimeout(() => { if (toast.parentElement) toast.remove(); }, 4500);
  }
}

window.HealthMateProfile = new HealthMateProfileManager();
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('formUpdateProfilePersonal')) {
    window.HealthMateProfile.init();
  }
});
