/**
 * HealthMate AI – Doctor Dashboard Controller
 * Loads authenticated doctor credentials and consultation requests.
 * Enforces explicit patient consent display for shared wellness reports.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Mobile sidebar toggle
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

  await loadDoctorProfile();
  await loadDoctorAppointments();
});

async function loadDoctorProfile() {
  try {
    const res = await fetch('/api/patient/profile');
    if (!res.ok) {
      window.location.href = '/doctor/login';
      return;
    }
    const data = await res.json();
    if (data.role !== 'doctor' || !data.profile) {
      window.location.href = '/dashboard';
      return;
    }
    const doc = data.profile;
    document.getElementById('docHeaderName').textContent = doc.name;
    document.getElementById('docHeaderAvatar').textContent = doc.avatar || 'DR';
    document.getElementById('docWelcomeName').textContent = doc.name;
    document.getElementById('docLicenseBadge').textContent = doc.registration_number || 'Licensed';
    document.getElementById('docCredSpecialty').textContent = doc.specialty || '—';
    document.getElementById('docCredQuals').textContent = doc.qualifications || '—';
    document.getElementById('docCredExp').textContent = `${doc.experience || 0} yrs`;
    document.getElementById('docCredLoc').textContent = doc.location || '—';

    const pill = document.getElementById('docVerificationPill');
    if (doc.verified) {
      pill.textContent = '✓ Verified Clinical Practitioner';
      pill.style.background = '#ecfdf5';
      pill.style.color = '#047857';
      pill.style.borderColor = '#a7f3d0';
    } else {
      pill.textContent = '⏳ Pending Admin Verification';
      pill.style.background = '#fffbeb';
      pill.style.color = '#b45309';
      pill.style.borderColor = '#fde68a';
    }
  } catch (err) {
    console.error('Error loading doctor profile:', err);
  }
}

async function loadDoctorAppointments() {
  const container = document.getElementById('docAppointmentsContainer');
  const countBadge = document.getElementById('docAptCountBadge');
  try {
    const res = await fetch('/api/appointments');
    if (!res.ok) {
      container.innerHTML = '<p style="color:#dc2626;">Unable to load appointments.</p>';
      return;
    }
    const data = await res.json();
    const list = data.appointments || [];
    if (countBadge) countBadge.textContent = `${list.length} Consultations`;

    if (list.length === 0) {
      container.innerHTML = '<p style="color:#64748b; font-size:0.9rem;">No patient consultation requests yet.</p>';
      return;
    }

    container.innerHTML = list.map((apt) => {
      const hasConsent = Boolean(apt.share_report && apt.health_report_summary);
      const reportHtml = hasConsent
        ? `<div style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:10px; padding:0.85rem; margin-top:0.75rem; font-size:0.84rem;">
             <strong style="color:#0369a1;">Authorized Patient Wellness Summary (Consent Granted):</strong><br>
             Concern: ${apt.health_report_summary.primaryConcern || 'General'} |
             Wellness Score: ${apt.health_report_summary.wellness_score ?? 'N/A'}/100 |
             Avg Sleep: ${apt.health_report_summary.avg_sleep ?? 'N/A'}h |
             Avg Water: ${apt.health_report_summary.avg_water ?? 'N/A'}L
           </div>`
        : `<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:0.75rem; margin-top:0.75rem; font-size:0.82rem; color:#64748b;">
             🔒 Patient has not authorized sharing their health report for this consultation.
           </div>`;

      return `
        <div style="border:1px solid #e2e8f0; border-radius:12px; padding:1rem; background:#ffffff;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <strong style="font-size:1rem; color:#0f172a;">${apt.patient_name}</strong>
              <span style="font-size:0.82rem; color:#64748b; margin-left:8px;">${apt.appointment_date} at ${apt.appointment_time} (${apt.consultation_type})</span>
            </div>
            <span class="badge ${apt.status === 'Confirmed' ? 'badge-primary' : 'badge-neutral'}">${apt.status}</span>
          </div>
          ${reportHtml}
        </div>
      `;
    }).join('');
  } catch (err) {
    console.error('Error loading doctor appointments:', err);
  }
}
