/**
 * HealthMate AI – My Appointments Hub Logic
 */

(function () {
  'use strict';

  let allAppointments = [];
  let currentFilter = 'all';
  let targetCancelId = null;

  const container = document.getElementById('appointmentsContainer');
  const countAll = document.getElementById('countAll');
  const countConfirmed = document.getElementById('countConfirmed');
  const countPending = document.getElementById('countPending');
  const countCancelled = document.getElementById('countCancelled');

  const modalSharedReport = document.getElementById('modalSharedReport');
  const sharedReportContent = document.getElementById('sharedReportContent');

  const modalCancel = document.getElementById('modalCancelConfirmation');
  const cancelTargetDocName = document.getElementById('cancelTargetDocName');
  const cancelFeeDisplay = document.getElementById('cancelFeeDisplay');
  const btnConfirmCancel = document.getElementById('btnConfirmCancelAppointment');

  const modalVideoCall = document.getElementById('modalVideoCall');
  const videoDoctorName = document.getElementById('videoDoctorName');
  const videoReportStatus = document.getElementById('videoReportStatus');

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const toast = document.getElementById('appointmentToast');
    const msgEl = document.getElementById('appointmentToastMessage');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  function openModal(el) {
    if (el) el.classList.add('active');
  }

  function closeModal(el) {
    if (el) el.classList.remove('active');
  }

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
   * Load Appointments from API
   */
  async function loadAppointments() {
    try {
      const res = await fetch('/api/appointments');
      const data = await res.json();
      if (data.success && Array.isArray(data.appointments)) {
        allAppointments = data.appointments;
        updateCounts();
        renderAppointments();
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
    }
  }

  function updateCounts() {
    if (countAll) countAll.textContent = allAppointments.length;
    if (countConfirmed) countConfirmed.textContent = allAppointments.filter(a => a.status === 'Confirmed').length;
    if (countPending) countPending.textContent = allAppointments.filter(a => a.status === 'Pending').length;
    if (countCancelled) countCancelled.textContent = allAppointments.filter(a => a.status === 'Cancelled').length;
  }

  /**
   * Render Appointments list
   */
  function renderAppointments() {
    if (!container) return;

    const filtered = allAppointments.filter(apt => {
      if (currentFilter === 'all') return true;
      return apt.status.toLowerCase() === currentFilter.toLowerCase();
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3.5rem 1.5rem; background: #ffffff; border-radius: var(--radius-md); border: 1px dashed var(--border-subtle);">
          <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">📅</div>
          <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--text-main);">No ${currentFilter === 'all' ? '' : currentFilter} consultations found</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.35rem;">You do not have any appointments in this category.</p>
          <a href="/doctors" class="btn btn-primary" style="margin-top: 1rem; display: inline-flex;">+ Book a Consultation</a>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(apt => {
      let badgeClass = 'badge-primary';
      if (apt.status === 'Confirmed') badgeClass = 'badge-success';
      if (apt.status === 'Pending') badgeClass = 'badge-warning';
      if (apt.status === 'Cancelled') badgeClass = 'badge-danger';

      const isCancellable = apt.status === 'Confirmed' || apt.status === 'Pending';

      const reportBadge = apt.share_report
        ? `<button type="button" class="btn btn-secondary btn-view-report" data-id="${apt.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem; color: #047857; background: #d1fae5; border: 1px solid #a7f3d0; border-radius: 9999px; font-weight: 700; cursor: pointer;">
             📊 AI Report Attached →
           </button>`
        : `<span style="font-size: 0.75rem; color: var(--text-muted);">Report Not Shared</span>`;

      return `
        <div class="appointment-card" data-apt-id="${apt.id}">
          <div class="apt-main-info">
            <div class="doctor-avatar-circle" style="width: 58px; height: 58px; font-size: 1.35rem;">
              ${escapeHTML(apt.doctor_name ? apt.doctor_name.replace('Dr.', '').trim().slice(0, 2).toUpperCase() : 'DR')}
            </div>
            <div>
              <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.25rem;">
                <h3 style="font-size: 1.1rem; font-weight: 800; color: var(--text-main); margin: 0;">${escapeHTML(apt.doctor_name)}</h3>
                <span class="badge ${badgeClass}">${escapeHTML(apt.status)}</span>
              </div>
              <div style="font-size: 0.85rem; font-weight: 700; color: var(--primary-700);">${escapeHTML(apt.doctor_specialty || 'Medical Specialist')}</div>
              <div class="apt-meta-details">
                <span>📅 <strong>${escapeHTML(apt.appointment_date)}</strong> at <strong>${escapeHTML(apt.appointment_time)}</strong></span>
                <span>🎥 ${escapeHTML(apt.consultation_type || 'Video Call')}</span>
                <span>💵 $${apt.fee} (${escapeHTML(apt.payment_status || 'Simulated Paid')})</span>
                <span>Ref: <font style="font-family: monospace; color: var(--primary-700); font-weight: 700;">${apt.id}</font></span>
              </div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.75rem;">
            <div>${reportBadge}</div>
            <div class="apt-actions">
              ${apt.status === 'Confirmed' ? `
                <button type="button" class="btn btn-primary btn-join-call" data-doc="${escapeHTML(apt.doctor_name)}" data-report="${apt.share_report ? 'yes' : 'no'}" style="padding: 0.45rem 0.9rem; font-size: 0.82rem;">
                  🎥 Join Video Call
                </button>
              ` : ''}

              ${isCancellable ? `
                <button type="button" class="btn btn-secondary btn-cancel-apt" data-id="${apt.id}" data-doc="${escapeHTML(apt.doctor_name)}" data-fee="${apt.fee}" style="padding: 0.45rem 0.85rem; font-size: 0.82rem; color: #dc2626;">
                  ✕ Cancel
                </button>
              ` : `
                <span style="font-size: 0.8rem; color: var(--text-muted); font-style: italic;">No further action</span>
              `}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Attach Report Modal handlers
    container.querySelectorAll('.btn-view-report').forEach(btn => {
      btn.addEventListener('click', () => {
        const aptId = btn.getAttribute('data-id');
        openSharedReportModal(aptId);
      });
    });

    // Attach Video Call handlers
    container.querySelectorAll('.btn-join-call').forEach(btn => {
      btn.addEventListener('click', () => {
        const docName = btn.getAttribute('data-doc');
        const reportSynced = btn.getAttribute('data-report') === 'yes';
        if (videoDoctorName) videoDoctorName.textContent = `Connecting to ${docName}`;
        if (videoReportStatus) videoReportStatus.textContent = reportSynced ? 'AI Wellness Report Synced with Physician' : 'Standard Patient Consultation';
        openModal(modalVideoCall);
      });
    });

    // Attach Cancel handlers
    container.querySelectorAll('.btn-cancel-apt').forEach(btn => {
      btn.addEventListener('click', () => {
        const aptId = btn.getAttribute('data-id');
        const docName = btn.getAttribute('data-doc');
        const fee = btn.getAttribute('data-fee');
        targetCancelId = aptId;
        if (cancelTargetDocName) cancelTargetDocName.textContent = docName;
        if (cancelFeeDisplay) cancelFeeDisplay.textContent = fee;
        openModal(modalCancel);
      });
    });
  }

  /**
   * Filter Tab Switchers
   */
  document.querySelectorAll('.btn-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.btn-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.getAttribute('data-filter') || 'all';
      renderAppointments();
    });
  });

  /**
   * Open Shared AI Report Modal
   */
  function openSharedReportModal(aptId) {
    const apt = allAppointments.find(a => a.id === aptId);
    if (!apt || !sharedReportContent) return;

    const report = apt.health_report_summary || {
      wellness_score: 83,
      score_grade: 'Excellent',
      overview: 'Overall healthy lifestyle metrics with optimal sleep continuity.',
      primaryConcern: 'Sleep Problems'
    };

    sharedReportContent.innerHTML = `
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: var(--radius-sm); padding: 1rem; margin-bottom: 1.25rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="color: #166534; font-size: 0.95rem;">Attached AI Wellness Summary</strong>
          <span class="badge badge-success">${escapeHTML(report.score_grade || 'Optimal')}</span>
        </div>
        <div style="font-size: 0.82rem; color: #15803d; margin-top: 0.35rem;">
          Shared with <strong>${escapeHTML(apt.doctor_name)}</strong> for appointment <strong>${escapeHTML(apt.id)}</strong>.
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.25rem;">
        <div style="background: var(--surface-alt); padding: 0.85rem; border-radius: var(--radius-sm); text-align: center;">
          <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Wellness Score</span>
          <strong style="font-size: 1.4rem; color: var(--primary-700);">${report.wellness_score || 83}<font size="2">/100</font></strong>
        </div>
        <div style="background: var(--surface-alt); padding: 0.85rem; border-radius: var(--radius-sm); text-align: center;">
          <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Primary Goal</span>
          <strong style="font-size: 0.9rem; color: var(--text-main);">${escapeHTML(report.primaryConcern || 'General Wellness')}</strong>
        </div>
        <div style="background: var(--surface-alt); padding: 0.85rem; border-radius: var(--radius-sm); text-align: center;">
          <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Patient ID</span>
          <strong style="font-size: 0.9rem; font-family: monospace; color: var(--text-main);">${escapeHTML(apt.patient_id)}</strong>
        </div>
      </div>

      <div>
        <h4 style="font-size: 0.9rem; font-weight: 700; margin-bottom: 0.4rem; color: var(--text-main);">Clinical Observation Summary</h4>
        <p style="font-size: 0.88rem; line-height: 1.6; color: var(--text-secondary); background: #f8fafc; padding: 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); margin: 0;">
          ${escapeHTML(report.overview || 'Patient demonstrates consistent adherence to target hydration thresholds and regular circadian sleep schedule. Baseline metrics indicate positive lifestyle trend.')}
        </p>
      </div>
    `;

    openModal(modalSharedReport);
  }

  /**
   * Cancel Appointment Action
   */
  if (btnConfirmCancel) {
    btnConfirmCancel.addEventListener('click', async () => {
      if (!targetCancelId) return;

      btnConfirmCancel.disabled = true;
      btnConfirmCancel.textContent = 'Cancelling...';

      try {
        const res = await fetch(`/api/appointments/${targetCancelId}/cancel`, {
          method: 'POST'
        });
        const data = await res.json();

        if (res.ok && data.success) {
          closeModal(modalCancel);
          showToast(`Appointment ${targetCancelId} has been cancelled.`);
          // Update local appointment state
          const apt = allAppointments.find(a => a.id === targetCancelId);
          if (apt) apt.status = 'Cancelled';
          updateCounts();
          renderAppointments();
        } else {
          showToast(data.message || 'Failed to cancel appointment.');
        }
      } catch (err) {
        console.error('Cancellation error:', err);
        showToast('Network error while cancelling appointment.');
      } finally {
        btnConfirmCancel.disabled = false;
        btnConfirmCancel.textContent = 'Yes, Cancel Appointment';
        targetCancelId = null;
      }
    });
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    loadAppointments();
  });

})();
