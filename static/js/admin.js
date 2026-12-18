/**
 * HealthMate AI – Admin Credential Verification Logic
 */

(function () {
  'use strict';

  let allDoctors = [];

  const statTotal = document.getElementById('statTotalDoctors');
  const statVerified = document.getElementById('statVerifiedDoctors');
  const statPending = document.getElementById('statPendingDoctors');
  const statAppointments = document.getElementById('statTotalAppointments');

  const pendingBadgeCount = document.getElementById('pendingBadgeCount');
  const verifiedBadgeCount = document.getElementById('verifiedBadgeCount');

  const pendingTableBody = document.getElementById('pendingTableBody');
  const verifiedTableBody = document.getElementById('verifiedTableBody');
  const btnRefresh = document.getElementById('btnRefreshAdmin');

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
    const toast = document.getElementById('adminToast');
    const msgEl = document.getElementById('adminToastMessage');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  /**
   * Load Admin Data
   */
  async function loadAdminData() {
    try {
      const res = await fetch('/api/admin/doctors');
      const data = await res.json();

      if (res.ok && data.success) {
        allDoctors = data.doctors || [];
        const stats = data.stats || {};

        if (statTotal) statTotal.textContent = stats.total_doctors || allDoctors.length;
        if (statVerified) statVerified.textContent = stats.verified_doctors || 0;
        if (statPending) statPending.textContent = stats.pending_verifications || 0;
        if (statAppointments) statAppointments.textContent = stats.total_appointments || 0;

        renderTables();
      } else {
        showToast('Failed to load administrator data.');
      }
    } catch (err) {
      console.error('Admin fetch error:', err);
      showToast('Network error loading admin verification portal.');
    }
  }

  /**
   * Render Pending & Verified Tables
   */
  function renderTables() {
    const pendingList = allDoctors.filter(d => d.verification_status === 'pending');
    const verifiedList = allDoctors.filter(d => d.verified === true || d.verification_status === 'verified');

    if (pendingBadgeCount) pendingBadgeCount.textContent = `${pendingList.length} Pending`;
    if (verifiedBadgeCount) verifiedBadgeCount.textContent = `${verifiedList.length} Verified`;

    // 1. Pending Table
    if (pendingTableBody) {
      if (pendingList.length === 0) {
        pendingTableBody.innerHTML = `
          <tr>
            <td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">
              ✓ No pending doctor applications. All registered practitioners are audited and verified.
            </td>
          </tr>
        `;
      } else {
        pendingTableBody.innerHTML = pendingList.map(doc => `
          <tr data-id="${doc.id}">
            <td>
              <strong style="color: var(--text-main); font-size: 0.95rem; display: block;">${escapeHTML(doc.name)}</strong>
              <span style="font-size: 0.78rem; font-family: monospace; color: var(--primary-700); font-weight: 700;">
                License: ${escapeHTML(doc.registration_number || 'N/A')}
              </span>
            </td>
            <td><span class="badge badge-primary">${escapeHTML(doc.specialty || doc.specialization)}</span></td>
            <td><span style="font-size: 0.82rem; color: var(--text-secondary);">${escapeHTML(doc.qualifications)}</span></td>
            <td><strong>${doc.experience || 5}</strong> yrs</td>
            <td>
              <span style="font-size: 0.82rem; display: block;">${escapeHTML(doc.hospital || 'Private Clinic')}</span>
              <span style="font-size: 0.78rem; color: var(--text-muted);">${escapeHTML(doc.location)}</span>
            </td>
            <td><strong style="color: #047857;">$${doc.fee}</strong></td>
            <td><span class="badge-pending">⏳ Pending Audit</span></td>
            <td style="text-align: right; white-space: nowrap;">
              <button type="button" class="btn btn-primary btn-approve-doc" data-id="${doc.id}" style="padding: 0.4rem 0.75rem; font-size: 0.78rem; background: #059669; border-color: #059669;">
                ✓ Verify &amp; Approve Doctor
              </button>
              <button type="button" class="btn btn-secondary btn-reject-doc" data-id="${doc.id}" style="padding: 0.4rem 0.65rem; font-size: 0.78rem; color: #dc2626;">
                ✕ Reject
              </button>
            </td>
          </tr>
        `).join('');

        // Attach action listeners
        pendingTableBody.querySelectorAll('.btn-approve-doc').forEach(btn => {
          btn.addEventListener('click', async () => {
            const docId = btn.getAttribute('data-id');
            await approveDoctor(docId);
          });
        });

        pendingTableBody.querySelectorAll('.btn-reject-doc').forEach(btn => {
          btn.addEventListener('click', async () => {
            const docId = btn.getAttribute('data-id');
            await rejectDoctor(docId);
          });
        });
      }
    }

    // 2. Verified Table
    if (verifiedTableBody) {
      if (verifiedList.length === 0) {
        verifiedTableBody.innerHTML = `
          <tr>
            <td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">
              No verified doctors in registry.
            </td>
          </tr>
        `;
      } else {
        verifiedTableBody.innerHTML = verifiedList.map(doc => `
          <tr data-id="${doc.id}">
            <td>
              <strong style="color: var(--text-main); font-size: 0.95rem;">${escapeHTML(doc.name)}</strong>
            </td>
            <td><span style="font-size: 0.82rem; font-family: monospace; color: var(--primary-700);">${escapeHTML(doc.registration_number)}</span></td>
            <td><span class="badge badge-primary">${escapeHTML(doc.specialty)}</span></td>
            <td><span style="font-size: 0.82rem;">${escapeHTML(doc.qualifications)}</span></td>
            <td><span style="font-size: 0.82rem;">${escapeHTML(doc.hospital ? `${doc.hospital}, ${doc.location}` : doc.location)}</span></td>
            <td><strong style="color: #047857;">$${doc.fee}</strong></td>
            <td><span class="badge-verified">✓ Verified Practitioner</span></td>
            <td style="text-align: right;">
              <button type="button" class="btn btn-secondary btn-reject-doc" data-id="${doc.id}" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; color: #dc2626;">
                Revoke Status
              </button>
            </td>
          </tr>
        `).join('');

        verifiedTableBody.querySelectorAll('.btn-reject-doc').forEach(btn => {
          btn.addEventListener('click', async () => {
            const docId = btn.getAttribute('data-id');
            await rejectDoctor(docId);
          });
        });
      }
    }
  }

  /**
   * Approve Doctor Credentials
   */
  async function approveDoctor(docId) {
    try {
      const res = await fetch(`/api/admin/doctors/${docId}/approve`, {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message || 'Doctor verified and approved.');
        await loadAdminData();
      } else {
        showToast(data.message || 'Approval failed.');
      }
    } catch (err) {
      console.error('Approve error:', err);
      showToast('Network error during approval.');
    }
  }

  /**
   * Reject Doctor Application
   */
  async function rejectDoctor(docId) {
    try {
      const res = await fetch(`/api/admin/doctors/${docId}/reject`, {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message || 'Doctor application rejected.');
        await loadAdminData();
      } else {
        showToast(data.message || 'Rejection failed.');
      }
    } catch (err) {
      console.error('Reject error:', err);
      showToast('Network error during rejection.');
    }
  }

  if (btnRefresh) {
    btnRefresh.addEventListener('click', () => {
      loadAdminData();
      showToast('Data refreshed.');
    });
  }

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    loadAdminData();
  });

})();
