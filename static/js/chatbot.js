/**
 * HealthMate AI - Conversational Wellness Chatbot
 * Uses Gemini API via Flask endpoint: POST /api/ai/chat
 * Strictly adheres to AI Safety & Clinical Guidelines:
 * - Never diagnoses disease
 * - Never prescribes medicine
 * - Encourages professional consultation
 * - Detects acute emergency keywords and renders prominent emergency dispatch cards
 * - Fully multilingual (English & Kannada)
 */

class HealthMateChatbot {
  constructor() {
    this.isOpen = false;
    this.history = [];
    this.isGenerating = false;
  }

  init() {
    this.injectWidgetHTML();
    this.setupEventListeners();
  }

  injectWidgetHTML() {
    if (document.getElementById("healthmateChatWidget")) return;

    const widget = document.createElement("div");
    widget.id = "healthmateChatWidget";
    widget.className = "hm-chat-widget";
    widget.innerHTML = `
      <!-- Floating Action Button -->
      <button class="hm-chat-fab" id="hmChatFab" aria-label="Open AI Health Assistant" title="Ask AI Health Assistant">
        <span class="hm-chat-fab-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </span>
        <span class="hm-chat-fab-label" data-i18n="chatTitle">AI Wellness Assistant</span>
      </button>

      <!-- Expandable Chat Panel -->
      <div class="hm-chat-panel" id="hmChatPanel" style="display: none;" role="dialog" aria-modal="true" aria-labelledby="hmChatTitle">
        <div class="hm-chat-header">
          <div class="hm-chat-header-info">
            <div class="hm-chat-avatar">🤖</div>
            <div>
              <h3 class="hm-chat-title" id="hmChatTitle" data-i18n="chatTitle">AI Health & Wellness Chatbot</h3>
              <p class="hm-chat-subtitle" data-i18n="chatSubtitle">Powered by Gemini API • Wellness guidance only</p>
            </div>
          </div>
          <div class="hm-chat-header-actions">
            <button class="hm-chat-close-btn" id="hmChatCloseBtn" aria-label="Close Chat">&times;</button>
          </div>
        </div>

        <!-- Strict Non-Diagnostic Clinical Safety Notice -->
        <div class="hm-chat-disclaimer-bar">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span data-i18n="chatDisclaimer">Educational wellness advice only. Not a medical doctor. For urgent issues, call emergency services.</span>
        </div>

        <!-- Messages Container -->
        <div class="hm-chat-messages" id="hmChatMessages" role="log" aria-live="polite">
          <div class="hm-chat-msg bot">
            <div class="hm-chat-bubble">
              Hello! I am your <strong>HealthMate AI Wellness Companion</strong>. You can ask me anything about daily hydration, restful sleep hygiene, nutrition, or physical activity habits.<br><br>
              <em>How may I help your healthy routine today?</em>
            </div>
          </div>
        </div>

        <!-- Prompt Suggestions Chips -->
        <div class="hm-chat-suggestions" id="hmChatSuggestions">
          <button class="hm-suggestion-chip" data-prompt="How much water should I drink each day for optimal hydration?" data-i18n="chatPromptHydration">💧 Daily hydration target?</button>
          <button class="hm-suggestion-chip" data-prompt="What are proven sleep hygiene habits for restful deep sleep?" data-i18n="chatPromptSleep">🌙 How to sleep better?</button>
          <button class="hm-suggestion-chip" data-prompt="How can I reduce physical fatigue from sitting at a computer all day?" data-i18n="chatPromptDesk">🧘 Ergonomic desk fatigue tips?</button>
        </div>

        <!-- Input Bar -->
        <form class="hm-chat-input-bar" id="hmChatForm">
          <input 
            type="text" 
            id="hmChatInput" 
            class="hm-chat-input" 
            placeholder="Ask a wellness question..." 
            data-i18n-placeholder="chatPlaceholder"
            autocomplete="off" 
            required 
          />
          <button type="submit" class="hm-chat-send-btn" id="hmChatSendBtn" aria-label="Send">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </form>
      </div>
    `;

    document.body.appendChild(widget);

    // Apply translations
    if (window.HealthMateI18n) {
      window.HealthMateI18n.applyTranslations();
    }
  }

  setupEventListeners() {
    const fab = document.getElementById("hmChatFab");
    const closeBtn = document.getElementById("hmChatCloseBtn");
    const panel = document.getElementById("hmChatPanel");
    const form = document.getElementById("hmChatForm");
    const input = document.getElementById("hmChatInput");

    if (fab) {
      fab.addEventListener("click", () => {
        this.toggleChat();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        this.closeChat();
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (text && !this.isGenerating) {
          input.value = "";
          this.sendMessage(text);
        }
      });
    }

    // Suggested prompt click handlers
    document.querySelectorAll(".hm-suggestion-chip").forEach((chip) => {
      chip.addEventListener("click", (e) => {
        const prompt = e.currentTarget.getAttribute("data-prompt");
        if (prompt && !this.isGenerating) {
          this.sendMessage(prompt);
        }
      });
    });

    // Listen to language changes to update greeting or placeholders
    window.addEventListener("healthmate:languageChanged", (e) => {
      const lang = e.detail.language;
      const chipHydration = document.querySelector('[data-i18n="chatPromptHydration"]');
      const chipSleep = document.querySelector('[data-i18n="chatPromptSleep"]');
      const chipDesk = document.querySelector('[data-i18n="chatPromptDesk"]');

      if (lang === "kn") {
        if (chipHydration) chipHydration.setAttribute("data-prompt", "ದಿನಕ್ಕೆ ಎಷ್ಟು ನೀರು ಕುಡಿಯುವುದು ಉತ್ತಮ?");
        if (chipSleep) chipSleep.setAttribute("data-prompt", "ಉತ್ತಮ ಮತ್ತು ಗಾಢ ನಿದ್ರೆಗಾಗಿ ಸಲಹೆಗಳು ಯಾವುವು?");
        if (chipDesk) chipDesk.setAttribute("data-prompt", "ಕಂಪ್ಯೂಟರ್ ಮುಂದೆ ಕುಳಿತು ಕೆಲಸ ಮಾಡುವ ಆಯಾಸ ಕಡಿಮೆ ಮಾಡುವುದು ಹೇಗೆ?");
      } else {
        if (chipHydration) chipHydration.setAttribute("data-prompt", "How much water should I drink each day for optimal hydration?");
        if (chipSleep) chipSleep.setAttribute("data-prompt", "What are proven sleep hygiene habits for restful deep sleep?");
        if (chipDesk) chipDesk.setAttribute("data-prompt", "How can I reduce physical fatigue from sitting at a computer all day?");
      }
    });
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    const panel = document.getElementById("hmChatPanel");
    if (panel) {
      panel.style.display = this.isOpen ? "flex" : "none";
      if (this.isOpen) {
        document.getElementById("hmChatInput").focus();
        this.scrollToBottom();
      }
    }
  }

  closeChat() {
    this.isOpen = false;
    const panel = document.getElementById("hmChatPanel");
    if (panel) panel.style.display = "none";
  }

  scrollToBottom() {
    const container = document.getElementById("hmChatMessages");
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  appendMessage(role, htmlContent, isEmergency = false) {
    const container = document.getElementById("hmChatMessages");
    if (!container) return;

    const msgDiv = document.createElement("div");
    msgDiv.className = `hm-chat-msg ${role} ${isEmergency ? "is-emergency-alert" : ""}`;

    const bubble = document.createElement("div");
    bubble.className = `hm-chat-bubble ${isEmergency ? "emergency-bubble" : ""}`;
    bubble.innerHTML = htmlContent;

    msgDiv.appendChild(bubble);
    container.appendChild(msgDiv);
    this.scrollToBottom();
  }

  async sendMessage(text) {
    // Render User Message
    this.appendMessage("user", this.escapeHtml(text));
    this.history.push({ role: "user", content: text });

    // Show Typing Indicator
    const typingId = "hmChatTypingIndicator";
    const container = document.getElementById("hmChatMessages");
    const typingDiv = document.createElement("div");
    typingDiv.id = typingId;
    typingDiv.className = "hm-chat-msg bot";
    typingDiv.innerHTML = `
      <div class="hm-chat-bubble typing-indicator">
        <span></span><span></span><span></span>
      </div>
    `;
    container.appendChild(typingDiv);
    this.scrollToBottom();

    this.isGenerating = true;
    const currentLang = window.HealthMateI18n ? window.HealthMateI18n.getLanguage() : "en";

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          language: currentLang,
          history: this.history.slice(-6)
        })
      });

      // Remove typing indicator
      const typingEl = document.getElementById(typingId);
      if (typingEl) typingEl.remove();

      if (res.ok) {
        const data = await res.json();
        const replyText = data.reply || "I am here to support your healthy lifestyle habits. Please ask any wellness question!";
        const isEmergency = data.is_emergency || data.emergency_detected || false;

        let formattedReply = this.formatBotResponse(replyText);

        if (isEmergency) {
          formattedReply = `
            <div class="emergency-badge-banner">
              <strong>🚨 IMMEDIATE ATTENTION ADVISED</strong>
            </div>
            ${formattedReply}
            <div class="emergency-quick-actions">
              <a href="tel:112" class="btn-emergency-call">📞 Call 112</a>
              <a href="tel:108" class="btn-emergency-call">🚑 Call 108</a>
              <a href="/emergency" class="btn-emergency-link">Emergency Guide &rarr;</a>
            </div>
          `;
        }

        this.appendMessage("bot", formattedReply, isEmergency);
        this.history.push({ role: "assistant", content: replyText });
      } else {
        const errData = await res.json().catch(() => ({}));
        this.appendMessage(
          "bot",
          `⚠️ ${errData.message || "An error occurred while connecting to the AI wellness service. Please try again."}`
        );
      }
    } catch (err) {
      console.error("Chat error:", err);
      const typingEl = document.getElementById(typingId);
      if (typingEl) typingEl.remove();
      this.appendMessage(
        "bot",
        "Connection error: Could not reach the HealthMate AI server. Please check your internet connection."
      );
    } finally {
      this.isGenerating = false;
    }
  }

  formatBotResponse(text) {
    // Simple markdown parser for bold, bullets, newlines
    let formatted = this.escapeHtml(text);
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    formatted = formatted.replace(/\*(.*?)\*/g, "<em>$1</em>");
    formatted = formatted.replace(/\n\n/g, "<br><br>");
    formatted = formatted.replace(/\n- (.*?)/g, "<br>• $1");
    formatted = formatted.replace(/\n/g, "<br>");
    return formatted;
  }

  escapeHtml(str) {
    const div = document.createElement("div");
    div.innerText = str;
    return div.innerHTML;
  }
}

// Global Chatbot Instance
window.HealthMateChat = new HealthMateChatbot();

document.addEventListener("DOMContentLoaded", () => {
  window.HealthMateChat.init();
});
