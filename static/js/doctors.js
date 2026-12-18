/**
 * HealthMate AI – Find Doctors & Appointment Booking Logic
 */

(function () {
  'use strict';

  // Global State
  let allDoctors = [];
  let selectedDoctor = null;
  let selectedSlot = '';

  // DOM Elements
  const doctorsGrid = document.getElementById('doctorsGrid');
  const searchInput = document.getElementById('searchDoctorName');
  const specialtySelect = document.getElementById('filterSpecialty');
  const locationSelect = document.getElementById('filterLocation');
  const feeSelect = document.getElementById('filterFee');
  const btnReset = document.getElementById('btnResetFilters');
  const countNumber = document.getElementById('countNumber');

  // Modals
  const modalProfile = document.getElementById('modalDoctorProfile');
  const profileModalBody = document.getElementById('profileModalBody');
  const btnProfileModalBook = document.getElementById('btnProfileModalBook');

  const modalBook = document.getElementById('modalBookAppointment');
  const bookingDoctorSummary = document.getElementById('bookingDoctorSummary');
  const bookDateInput = document.getElementById('bookDateInput');
  const slotsChoiceGrid = document.getElementById('slotsChoiceGrid');
  const selectedSlotInput = document.getElementById('selectedSlotInput');
  const shareReportCheckbox = document.getElementById('shareReportCheckbox');
  const sharingDoctorNameTarget = document.getElementById('sharingDoctorNameTarget');
  const feeDisplayAmount = document.getElementById('feeDisplayAmount');
  const feeTotalAmount = document.getElementById('feeTotalAmount');
  const appointmentBookingForm = document.getElementById('appointmentBookingForm');

  const modalConfirm = document.getElementById('modalBookingConfirmation');
  const confirmDocName = document.getElementById('confirmDocName');
  const confirmDateTime = document.getElementById('confirmDateTime');
  const confirmAptId = document.getElementById('confirmAptId');
  const confirmTxnId = document.getElementById('confirmTxnId');
  const confirmReportStatus = document.getElementById('confirmReportStatus');

  /**
   * Helper: Escape HTML string
   */
  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Toast helper
   */
  function showToast(message) {
    const toast = document.getElementById('doctorToast');
    const msgEl = document.getElementById('doctorToastMessage');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  /**
   * Modal management
   */
  function openModal(el) {
    if (el) el.classList.add('active');
  }

  function closeModal(el) {
    if (el) el.classList.remove('active');
  }

  // Bind close buttons
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-close');
      const target = document.getElementById(modalId);
      if (target) closeModal(target);
    });
  });

  // Mobile sidebar toggle
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const sidebar = document.getElementById('dashboardSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const closeBtn = document.getElementById('sidebarCloseBtn');

  if (toggleBtn && sidebar && backdrop) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      backdrop.classList.add('show');
    });
    const hideSidebar = () => {
      sidebar.classList.remove('open');
      backdrop.classList.remove('show');
    };
    if (closeBtn) closeBtn.addEventListener('click', hideSidebar);
    backdrop.addEventListener('click', hideSidebar);
  }

  /**
   * Fetch doctors list from backend
   */
  async function loadDoctors() {
    try {
      const res = await fetch('/api/doctors?status=verified');
      const data = await res.json();
      if (data.success && Array.isArray(data.doctors)) {
        allDoctors = data.doctors;
        renderDoctorsList(allDoctors);
      } else {
        showToast('Failed to load specialists.');
      }
    } catch (err) {
      console.error('Error fetching doctors:', err);
      // Fallback demo data
      allDoctors = [];
      renderDoctorsList(allDoctors);
    }
  }

  /**
   * Render doctor cards
   */
  function renderDoctorsList(list) {
    if (!doctorsGrid) return;
    if (countNumber) countNumber.textContent = list.length;

    if (list.length === 0) {
      doctorsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1.5rem; background: #ffffff; border-radius: var(--radius-md); border: 1px dashed var(--border-subtle);">
          <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🔍</div>
          <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main);">No verified doctors matched your criteria</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.35rem;">Try clearing your search query or selecting a broader specialization filter.</p>
          <button type="button" class="btn btn-secondary" id="btnEmptyReset" style="margin-top: 1rem;">Reset Search Filters</button>
        </div>
      `;
      const btnEmptyReset = document.getElementById('btnEmptyReset');
      if (btnEmptyReset) btnEmptyReset.addEventListener('click', resetFilters);
      return;
    }

    doctorsGrid.innerHTML = list.map(doc => {
      const isVerified = doc.verified !== false && doc.verification_status !== 'pending';
      const badgeHtml = isVerified
        ? `<span class="badge-verified">✓ Verified Practitioner</span>`
        : `<span class="badge-pending">⏳ Pending Verification</span>`;

      const slots = doc.slots || ['09:30 AM', '11:00 AM', '02:30 PM'];
      const slotsHtml = slots.slice(0, 3).map(s => `<span class="slot-pill">${escapeHTML(s)}</span>`).join('');

      return `
        <div class="doctor-card" data-id="${doc.id}">
          <div>
            <div class="doctor-card-header">
              <div class="doctor-avatar-circle">${escapeHTML(doc.avatar || 'DR')}</div>
              <div class="doctor-primary-info">
                <div class="doctor-name-row">
                  <h3 class="doctor-name">${escapeHTML(doc.name)}</h3>
                  ${badgeHtml}
                </div>
                <div class="doctor-specialty">${escapeHTML(doc.specialty || doc.specialization)}</div>
                <div class="doctor-qualifications">${escapeHTML(doc.qualifications || 'MBBS, MD')}</div>
              </div>
            </div>

            <!-- Doctor Meta Matrix -->
            <div class="doctor-meta-grid">
              <div class="doctor-meta-item" title="Clinical Experience">
                <span class="doctor-meta-icon">⏳</span>
                <span><strong>${doc.experience || 10}+ Years</strong> Exp.</span>
              </div>
              <div class="doctor-meta-item" title="Consultation Fee">
                <span class="doctor-meta-icon">💵</span>
                <span class="doctor-fee-tag">$${doc.fee || 75} / visit</span>
              </div>
              <div class="doctor-meta-item" title="Hospital Location" style="grid-column: 1 / -1;">
                <span class="doctor-meta-icon">📍</span>
                <span>${escapeHTML(doc.hospital ? `${doc.hospital}, ${doc.location}` : doc.location)}</span>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem;">
              <span class="doctor-timing-badge">📅 ${escapeHTML(doc.timings || 'Mon-Fri 09:00 - 17:00')}</span>
              <span style="font-size: 0.78rem; font-weight: 700; color: #f59e0b;">★ ${doc.rating || 4.9} <font color="#64748b">(${doc.reviews || doc.reviews_count || 120})</font></span>
            </div>

            <div class="doctor-slots-container">
              <span style="font-size: 0.72rem; color: var(--text-muted); width: 100%; display: block; margin-bottom: 0.2rem;">Available Today:</span>
              ${slotsHtml}
            </div>
          </div>

          <!-- Actions -->
          <div class="doctor-card-actions">
            <button type="button" class="btn-card-profile" data-action="profile" data-id="${doc.id}">
              <span>View Profile</span>
            </button>
            <button type="button" class="btn-card-book" data-action="book" data-id="${doc.id}">
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attach card action handlers
    doctorsGrid.querySelectorAll('[data-action="profile"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const docId = parseInt(btn.getAttribute('data-id'), 10);
        openDoctorProfileModal(docId);
      });
    });

    doctorsGrid.querySelectorAll('[data-action="book"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const docId = parseInt(btn.getAttribute('data-id'), 10);
        openAppointmentBookingModal(docId);
      });
    });
  }

  /**
   * Filter and Search Logic
   */
  function applyFilters() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const specialty = (specialtySelect?.value || 'all').toLowerCase();
    const location = (locationSelect?.value || 'all').toLowerCase();
    const maxFee = parseFloat(feeSelect?.value || 0);

    const filtered = allDoctors.filter(doc => {
      // 1. Search Query
      if (query) {
        const haystack = `${doc.name} ${doc.specialty} ${doc.qualifications} ${doc.location} ${doc.hospital}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      // 2. Specialty
      if (specialty !== 'all') {
        const docSpec = `${doc.specialty} ${doc.specialization}`.toLowerCase();
        if (!docSpec.includes(specialty)) return false;
      }
      // 3. Location
      if (location !== 'all') {
        if (!doc.location.toLowerCase().includes(location)) return false;
      }
      // 4. Max Fee
      if (maxFee > 0 && doc.fee > maxFee) {
        return false;
      }
      return true;
    });

    renderDoctorsList(filtered);
  }

  function resetFilters() {
    if (searchInput) searchInput.value = '';
    if (specialtySelect) specialtySelect.value = 'all';
    if (locationSelect) locationSelect.value = 'all';
    if (feeSelect) feeSelect.value = '0';
    renderDoctorsList(allDoctors);
  }

  // Search input listeners
  if (searchInput) searchInput.addEventListener('input', applyFilters);
  if (specialtySelect) specialtySelect.addEventListener('change', applyFilters);
  if (locationSelect) locationSelect.addEventListener('change', applyFilters);
  if (feeSelect) feeSelect.addEventListener('change', applyFilters);
  if (btnReset) btnReset.addEventListener('click', resetFilters);

  /**
   * Open Doctor Profile Modal
   */
  function openDoctorProfileModal(docId) {
    const doc = allDoctors.find(d => d.id === docId);
    if (!doc || !profileModalBody) return;

    selectedDoctor = doc;
    profileModalBody.innerHTML = `
      <div style="display: flex; gap: 1.25rem; align-items: center; border-bottom: 1px solid var(--border-subtle); padding-bottom: 1.25rem; margin-bottom: 1.25rem;">
        <div class="doctor-avatar-circle" style="width: 76px; height: 76px; font-size: 1.75rem;">
          ${escapeHTML(doc.avatar || 'DR')}
        </div>
        <div>
          <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.25rem;">
            <h3 style="font-size: 1.35rem; font-weight: 800; color: var(--text-main); margin: 0;">${escapeHTML(doc.name)}</h3>
            <span class="badge-verified">✓ Verified</span>
          </div>
          <div style="font-size: 0.95rem; font-weight: 700; color: var(--primary-700);">${escapeHTML(doc.specialty)}</div>
          <div style="font-size: 0.82rem; color: var(--text-muted);">${escapeHTML(doc.qualifications)} • ${doc.experience || 10}+ Years Clinical Practice</div>
        </div>
      </div>

      <div style="margin-bottom: 1.25rem;">
        <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 0.4rem; color: var(--text-main);">Clinical Bio &amp; Expertise</h4>
        <p style="font-size: 0.88rem; line-height: 1.6; color: var(--text-secondary); margin: 0;">
          ${escapeHTML(doc.about || `${doc.name} is a certified specialist dedicated to preventive wellness and patient-centered healthcare.`)}
        </p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; background: var(--surface-alt); border-radius: var(--radius-sm); padding: 1rem; margin-bottom: 1.25rem;">
        <div>
          <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Primary Affiliation:</span>
          <strong style="font-size: 0.88rem; color: var(--text-main);">${escapeHTML(doc.hospital || 'Hospital Network')}</strong>
        </div>
        <div>
          <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Location:</span>
          <strong style="font-size: 0.88rem; color: var(--text-main);">${escapeHTML(doc.location)}</strong>
        </div>
        <div>
          <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Medical License / Reg No:</span>
          <strong style="font-size: 0.85rem; font-family: monospace; color: var(--primary-700);">${escapeHTML(doc.registration_number || 'MED-VERIFIED-2026')}</strong>
        </div>
        <div>
          <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Consultation Fee:</span>
          <strong style="font-size: 0.95rem; color: #047857;">$${doc.fee || 75} / session</strong>
        </div>
      </div>

      <div>
        <h4 style="font-size: 0.9rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-main);">Available Telehealth Slots</h4>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          ${(doc.slots || ['09:30 AM', '11:00 AM', '02:30 PM']).map(s => `<span class="slot-pill" style="padding: 0.4rem 0.75rem; font-size: 0.82rem; font-weight: 600;">⏰ ${escapeHTML(s)}</span>`).join('')}
        </div>
      </div>
    `;

    if (btnProfileModalBook) {
      btnProfileModalBook.onclick = () => {
        closeModal(modalProfile);
        openAppointmentBookingModal(doc.id);
      };
    }

    openModal(modalProfile);
  }

  /**
   * Open Appointment Booking Modal
   */
  function openAppointmentBookingModal(docId) {
    const doc = allDoctors.find(d => d.id === docId);
    if (!doc) return;

    selectedDoctor = doc;
    selectedSlot = '';

    // Fill doctor summary header
    if (bookingDoctorSummary) {
      bookingDoctorSummary.innerHTML = `
        <div class="doctor-avatar-circle" style="width: 52px; height: 52px; font-size: 1.25rem;">
          ${escapeHTML(doc.avatar || 'DR')}
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-main); margin: 0;">${escapeHTML(doc.name)}</h4>
          <div style="font-size: 0.82rem; color: var(--primary-700); font-weight: 700;">${escapeHTML(doc.specialty)} • $${doc.fee}/visit</div>
          <div style="font-size: 0.78rem; color: var(--text-muted);">${escapeHTML(doc.hospital || doc.location)}</div>
        </div>
      `;
    }

    // Set minimum date to tomorrow
    if (bookDateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      bookDateInput.min = `${yyyy}-${mm}-${dd}`;
      bookDateInput.value = `${yyyy}-${mm}-${dd}`;
    }

    // Populate slots
    if (slotsChoiceGrid) {
      const slots = doc.slots || ['09:30 AM', '11:00 AM', '02:30 PM', '04:15 PM'];
      slotsChoiceGrid.innerHTML = slots.map((s, idx) => `
        <button type="button" class="btn-slot-choice ${idx === 0 ? 'active' : ''}" data-slot="${escapeHTML(s)}">
          ${escapeHTML(s)}
        </button>
      `).join('');

      selectedSlot = slots[0];
      if (selectedSlotInput) selectedSlotInput.value = selectedSlot;

      slotsChoiceGrid.querySelectorAll('.btn-slot-choice').forEach(btn => {
        btn.addEventListener('click', () => {
          slotsChoiceGrid.querySelectorAll('.btn-slot-choice').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          selectedSlot = btn.getAttribute('data-slot');
          if (selectedSlotInput) selectedSlotInput.value = selectedSlot;
        });
      });
    }

    // Update sharing target name
    if (sharingDoctorNameTarget) {
      sharingDoctorNameTarget.textContent = doc.name;
    }

    // Update fees
    if (feeDisplayAmount) feeDisplayAmount.textContent = `$${doc.fee}.00`;
    if (feeTotalAmount) feeTotalAmount.textContent = `$${doc.fee}.00`;

    openModal(modalBook);
  }

  /**
   * Handle Appointment Booking Form Submission
   */
  if (appointmentBookingForm) {
    appointmentBookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!selectedDoctor) return;

      const appointmentDate = bookDateInput?.value;
      const slot = selectedSlotInput?.value || selectedSlot;
      const consultationType = document.getElementById('consultationModeSelect')?.value || 'Video Call';
      const shareReport = shareReportCheckbox ? shareReportCheckbox.checked : false;

      if (!appointmentDate || !slot) {
        showToast('Please select both a date and an available time slot.');
        return;
      }

      // Retrieve registered patient profile from localStorage
      let patientProfile = {};
      try {
        const stored = localStorage.getItem('healthmate_patient_profile');
        if (stored) patientProfile = JSON.parse(stored);
      } catch (err) {}

      // Retrieve latest AI report snapshot if sharing is enabled
      let healthSummary = null;
      if (shareReport) {
        try {
          const aiStored = localStorage.getItem('healthmate_latest_ai_analysis');
          if (aiStored) {
            const aiParsed = JSON.parse(aiStored);
            healthSummary = {
              wellness_score: aiParsed.score || 85,
              score_grade: aiParsed.grade || 'Good',
              overview: aiParsed.analysis?.wellness_overview || 'Stable health indicators.',
              primaryConcern: patientProfile.primaryConcern || 'General Wellness'
            };
          } else {
            healthSummary = {
              wellness_score: 83,
              score_grade: 'Excellent',
              primaryConcern: patientProfile.primaryConcern || 'General Wellness'
            };
          }
        } catch (err) {}
      }

      const payload = {
        doctor_id: selectedDoctor.id,
        appointment_date: appointmentDate,
        appointment_time: slot,
        consultation_type: consultationType,
        patient_name: patientProfile.fullName || 'Alex Morgan',
        patient_id: patientProfile.id || 'HM-DEMO01',
        patient_email: patientProfile.email || 'alex.morgan@example.com',
        share_report: shareReport,
        health_report_summary: healthSummary
      };

      const btnSubmit = document.getElementById('btnSubmitBooking');
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Processing Payment (Simulated)...';
      }

      try {
        const res = await fetch('/api/appointments/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const result = await res.json();

        if (res.ok && result.success && result.appointment) {
          closeModal(modalBook);

          // Populate Confirmation Screen
          const apt = result.appointment;
          if (confirmDocName) confirmDocName.textContent = `Consultation with ${apt.doctor_name}`;
          if (confirmDateTime) confirmDateTime.textContent = `📅 ${apt.appointment_date} at ${apt.appointment_time} • ${apt.consultation_type}`;
          if (confirmAptId) confirmAptId.textContent = apt.id;
          if (confirmTxnId) confirmTxnId.textContent = apt.transaction_id;
          if (confirmReportStatus) {
            confirmReportStatus.textContent = apt.share_report ? '✓ Attached (Voluntary Consent)' : 'Not Shared';
            confirmReportStatus.style.color = apt.share_report ? '#047857' : '#64748b';
          }

          openModal(modalConfirm);
          showToast('Consultation booked and simulated payment authorized!');
        } else {
          showToast(result.message || 'Booking failed. Please try again.');
        }
      } catch (err) {
        console.error('Booking submission error:', err);
        showToast('Network error while processing booking.');
      } finally {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.textContent = 'Pay & Confirm Appointment (Simulated)';
        }
      }
    });
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    loadDoctors();
  });

})();
