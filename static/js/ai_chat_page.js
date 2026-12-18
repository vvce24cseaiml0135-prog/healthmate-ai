/**
 * HealthMate AI – Dedicated AI Chat Page Controller
 * Maintains multi-turn conversation history, displays typing indicators,
 * surfaces real API errors clearly, and supports English & Kannada.
 */

document.addEventListener('DOMContentLoaded', async () => {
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

  const messagesBox = document.getElementById('chatPageMessages');
  const chatForm = document.getElementById('chatPageForm');
  const chatInput = document.getElementById('chatPageInput');
  const clearBtn = document.getElementById('btnClearChatPage');
  const providerBadge = document.getElementById('aiChatProviderBadge');

  let chatHistory = [];
  let isSending = false;

  // Check active AI provider status (Gemini / Claude / DEMO MODE)
  try {
    const res = await fetch('/api/ai/status');
    if (res.ok) {
      const st = await res.json();
      if (providerBadge) {
        providerBadge.textContent = st.demo_mode ? 'DEMO MODE (No API Key)' : `Active: ${st.active_model}`;
      }
    }
  } catch (e) {}

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.innerText = str;
    return d.innerHTML;
  }

  function formatReply(text) {
    return escapeHtml(text)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n- /g, '<br>• ')
      .replace(/\n/g, '<br>');
  }

  function appendBubble(role, html, isEmergency = false, meta = '') {
    const row = document.createElement('div');
    row.className = `hm-chat-msg ${role}`;
    const bubble = document.createElement('div');
    bubble.className = `hm-chat-bubble ${isEmergency ? 'emergency-bubble' : ''}`;
    bubble.innerHTML = html + (meta ? `<div style="font-size:0.7rem; color:#64748b; margin-top:6px;">${escapeHtml(meta)}</div>` : '');
    row.appendChild(bubble);
    messagesBox.appendChild(row);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  async function sendQuestion(text) {
    if (!text || isSending) return;
    isSending = true;

    appendBubble('user', escapeHtml(text));
    const currentHistory = [...chatHistory];
    chatHistory.push({ role: 'user', content: text });

    const typing = document.createElement('div');
    typing.id = 'chatPageTyping';
    typing.className = 'hm-chat-msg bot';
    typing.innerHTML = '<div class="hm-chat-bubble typing-indicator"><span></span><span></span><span></span></div>';
    messagesBox.appendChild(typing);
    messagesBox.scrollTop = messagesBox.scrollHeight;

    const lang = window.HealthMateI18n ? window.HealthMateI18n.getLanguage() : 'en';

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: lang,
          history: currentHistory
        })
      });
      const data = await res.json().catch(() => ({}));
      typing.remove();

      if (!res.ok || !data.success) {
        appendBubble('bot', `<span style="color:#dc2626;">⚠️ AI Error: ${escapeHtml(data.message || 'Unable to reach AI service.')}</span>`);
      } else {
        let html = formatReply(data.reply || '');
        if (data.is_emergency) {
          html = `<div class="emergency-badge-banner">🚨 IMMEDIATE ATTENTION ADVISED</div>${html}<div class="emergency-quick-actions"><a href="tel:112" class="btn-emergency-call">Call 112</a><a href="tel:108" class="btn-emergency-call">Call 108</a><a href="/emergency" class="btn-emergency-link">Emergency Help &rarr;</a></div>`;
        }
        appendBubble('bot', html, data.is_emergency, data.model || '');
        chatHistory.push({ role: 'assistant', content: data.reply || '' });
      }
    } catch (err) {
      typing.remove();
      appendBubble('bot', '<span style="color:#dc2626;">Network error: Could not connect to HealthMate AI backend.</span>');
    } finally {
      isSending = false;
    }
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatInput.value.trim();
    if (val) {
      chatInput.value = '';
      sendQuestion(val);
    }
  });

  document.querySelectorAll('.page-suggestion-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.getAttribute('data-prompt');
      if (prompt) sendQuestion(prompt);
    });
  });

  clearBtn.addEventListener('click', () => {
    chatHistory = [];
    messagesBox.innerHTML = '';
    appendBubble('bot', 'Chat cleared. How can I help with your wellness today?');
  });
});
