/**
 * HealthMate AI – Smart Health Reminders Manager
 * Supports Medicine, Water, Exercise, Sleep, and General Health Routine reminders.
 * Includes Add, Edit, Delete, Date/Time selection, Active/Completed status,
 * and real Browser Notification API + backend /api/reminders/due polling.
 */

class HealthMateRemindersManager {
  constructor() {
    this.reminders = [];
    this.currentFilter = 'all';
    this.notifiedKeys = new Set();
    this.pollTimer = null;
  }

  async init() {
    this.setupSidebarToggle();
    this.updateNotificationStatusUI();
    await this.fetchReminders();
    this.renderReminders();
    this.setupEventListeners();
    this.startDueScheduler();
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

  updateNotificationStatusUI() {
    const el = document.getElementById('browserNotificationStatus');
    if (!el) return;
    if (!('Notification' in window)) {
      el.textContent = 'Browser Notifications: Not supported by this browser.';
      return;
    }
    const perm = Notification.permission;
    if (perm === 'granted') {
      el.textContent = 'Browser Notifications: Enabled (real alerts will fire at scheduled times).';
    } else if (perm === 'denied') {
      el.textContent = 'Browser Notifications: Blocked in browser settings.';
    } else {
      el.textContent = 'Browser Notifications: Click "Enable Browser Notifications" to allow alerts.';
    }
  }

  async requestNotificationPermission() {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop/browser notifications.');
      return;
    }
    const permission = await Notification.requestPermission();
    this.updateNotificationStatusUI();
    if (permission === 'granted') {
      new Notification('HealthMate AI Reminders Active', {
        body: 'You will receive real notifications at your scheduled reminder times.'
      });
    }
  }

  async fetchReminders() {
    try {
      const res = await fetch('/api/reminders');
      if (res.ok) {
        const data = await res.json();
        this.reminders = data.reminders || [];
      }
    } catch (err) {
      console.warn('Could not fetch reminders:', err);
    }
  }

  renderReminders() {
    const container = document.getElementById('remindersListAll');
    if (!container) return;

    const filtered = this.reminders.filter((r) => {
      const status = (r.status || 'active').toLowerCase();
      if (this.currentFilter === 'active') return status === 'active';
      if (this.currentFilter === 'completed') return status === 'completed';
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:1.5rem; color:#64748b;">No reminders in this view. Click "+ Add Reminder" to create one.</div>';
      return;
    }

    container.innerHTML = '';
    filtered.forEach((rem) => {
      container.appendChild(this.createReminderCard(rem));
    });
  }

  createReminderCard(rem) {
    const card = document.createElement('div');
    const isCompleted = (rem.status || 'active') === 'completed';
    card.className = `reminder-card ${rem.enabled && !isCompleted ? 'enabled' : 'disabled'}`;

    const catLabels = {
      medication: 'Medicine',
      water: 'Water Intake',
      exercise: 'Exercise',
      sleep: 'Sleep',
      routine: 'Health Routine'
    };
    const catIcons = {
      medication: '💊',
      water: '💧',
      exercise: '🏃',
      sleep: '🌙',
      routine: '🌿'
    };

    const label = catLabels[rem.category] || 'Health Routine';
    const icon = catIcons[rem.category] || '🔔';
    const datePart = rem.reminder_date ? `${rem.reminder_date} • ` : '';

    card.innerHTML = `
      <div class="reminder-card-left">
        <div class="reminder-icon-box ${rem.category}" style="font-size:1.25rem;">${icon}</div>
        <div class="reminder-info">
          <div class="reminder-header-row" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <h4 class="reminder-title" style="${isCompleted ? 'text-decoration:line-through; color:#64748b;' : ''}">${rem.title}</h4>
            <span class="accent-pink-pill" style="padding:2px 8px; font-size:0.72rem;">${label}</span>
            <span class="badge ${isCompleted ? 'badge-neutral' : 'badge-primary'}">${isCompleted ? 'Completed' : 'Active'}</span>
          </div>
          <div class="reminder-meta">
            <span>⏰ ${datePart}${rem.time || '09:00'}</span>
            <span>•</span>
            <span>${rem.frequency || 'Daily'}</span>
          </div>
          ${rem.prescribedBy ? `<div class="reminder-prescribed-by">Scheduled by: <strong>${rem.prescribedBy}</strong></div>` : ''}
        </div>
      </div>
      <div class="reminder-card-actions" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary btn-complete-rem" style="padding:4px 10px; font-size:0.76rem;">
          ${isCompleted ? 'Reopen' : 'Complete'}
        </button>
        <button type="button" class="btn btn-secondary btn-edit-rem" style="padding:4px 10px; font-size:0.76rem;">
          Edit
        </button>
        <button type="button" class="btn btn-secondary btn-del-rem" style="padding:4px 10px; font-size:0.76rem; color:#dc2626;">
          Delete
        </button>
      </div>
    `;

    card.querySelector('.btn-complete-rem').addEventListener('click', () => {
      const nextStatus = isCompleted ? 'active' : 'completed';
      this.updateReminder(rem.id, { status: nextStatus, enabled: nextStatus === 'active' });
    });

    card.querySelector('.btn-edit-rem').addEventListener('click', () => {
      this.openEditModal(rem);
    });

    card.querySelector('.btn-del-rem').addEventListener('click', () => {
      this.deleteReminder(rem.id);
    });

    return card;
  }

  openAddModal() {
    document.getElementById('modalReminderHeading').textContent = 'Add Health Reminder';
    document.getElementById('editReminderId').value = '';
    document.getElementById('formAddReminder').reset();
    document.getElementById('inputReminderTime').value = '09:00';
    document.getElementById('selectReminderStatus').value = 'active';
    document.getElementById('modalAddReminder').style.display = 'flex';
  }

  openEditModal(rem) {
    document.getElementById('modalReminderHeading').textContent = 'Edit Health Reminder';
    document.getElementById('editReminderId').value = rem.id;
    document.getElementById('inputReminderTitle').value = rem.title || '';
    document.getElementById('selectReminderCategory').value = rem.category || 'routine';
    document.getElementById('inputReminderDate').value = rem.reminder_date || '';
    // Normalize 12h time to HH:MM if needed
    let timeVal = rem.time || '09:00';
    if (timeVal.includes('AM') || timeVal.includes('PM')) {
      const m = timeVal.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (m) {
        let h = parseInt(m[1], 10);
        if (m[3].toUpperCase() === 'PM' && h < 12) h += 12;
        if (m[3].toUpperCase() === 'AM' && h === 12) h = 0;
        timeVal = `${String(h).padStart(2, '0')}:${m[2]}`;
      }
    }
    document.getElementById('inputReminderTime').value = timeVal;
    document.getElementById('selectReminderFrequency').value = rem.frequency || 'Daily';
    document.getElementById('selectReminderStatus').value = rem.status || 'active';
    document.getElementById('inputReminderPrescribedBy').value = rem.prescribedBy || '';
    document.getElementById('modalAddReminder').style.display = 'flex';
  }

  async saveReminderForm(payload, editId) {
    const url = editId ? `/api/reminders/${editId}` : '/api/reminders';
    const method = editId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      await this.fetchReminders();
      this.renderReminders();
      return true;
    }
    return false;
  }

  async updateReminder(id, payload) {
    const res = await fetch(`/api/reminders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      await this.fetchReminders();
      this.renderReminders();
    }
  }

  async deleteReminder(id) {
    if (!confirm('Delete this reminder?')) return;
    const res = await fetch(`/api/reminders/${id}`, { method: 'DELETE' });
    if (res.ok) {
      this.reminders = this.reminders.filter((r) => r.id !== id);
      this.renderReminders();
    }
  }

  startDueScheduler() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    const checkDue = async () => {
      try {
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10);
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const res = await fetch(`/api/reminders/due?date=${dateStr}&time=${encodeURIComponent(timeStr)}`);
        if (!res.ok) return;
        const data = await res.json();
        (data.due || []).forEach((rem) => {
          const key = `${rem.id}-${dateStr}-${timeStr}`;
          if (this.notifiedKeys.has(key)) return;
          this.notifiedKeys.add(key);
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`HealthMate Reminder: ${rem.title}`, {
              body: `Scheduled for ${rem.time} (${rem.frequency})`
            });
          }
        });
      } catch (e) {}
    };
    this.pollTimer = setInterval(checkDue, 30000);
  }

  setupEventListeners() {
    const btnPerm = document.getElementById('btnEnableBrowserNotifications');
    if (btnPerm) {
      btnPerm.addEventListener('click', () => this.requestNotificationPermission());
    }

    const btnOpen = document.getElementById('btnOpenAddReminderModal');
    if (btnOpen) btnOpen.addEventListener('click', () => this.openAddModal());

    ['btnCloseAddReminderModal', 'btnCancelReminderModal'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          document.getElementById('modalAddReminder').style.display = 'none';
        });
      }
    });

    document.querySelectorAll('.reminder-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.reminder-filter-btn').forEach((b) => {
          b.classList.remove('active', 'btn-primary');
          b.classList.add('btn-secondary');
        });
        btn.classList.add('active', 'btn-primary');
        btn.classList.remove('btn-secondary');
        this.currentFilter = btn.getAttribute('data-filter');
        this.renderReminders();
      });
    });

    const form = document.getElementById('formAddReminder');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('editReminderId').value.trim();
        const payload = {
          title: document.getElementById('inputReminderTitle').value.trim(),
          category: document.getElementById('selectReminderCategory').value,
          reminder_date: document.getElementById('inputReminderDate').value,
          time: document.getElementById('inputReminderTime').value,
          frequency: document.getElementById('selectReminderFrequency').value,
          status: document.getElementById('selectReminderStatus').value,
          prescribedBy: document.getElementById('inputReminderPrescribedBy').value.trim()
        };
        if (!payload.title) return;
        const ok = await this.saveReminderForm(payload, editId || null);
        if (ok) {
          document.getElementById('modalAddReminder').style.display = 'none';
        }
      });
    }
  }
}

window.HealthMateReminders = new HealthMateRemindersManager();
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('remindersListAll')) {
    window.HealthMateReminders.init();
  }
});
