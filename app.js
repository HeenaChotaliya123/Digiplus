// ─── DigiPlus Service Desk — Core App Logic ────────────────────────────────

// ── State ──────────────────────────────────────────────────────────────────
let tickets = [];
let currentView = "dashboard"; // dashboard | new | detail
let selectedTicketId = null;
let isAnalyzing = false;
let toastTimeout = null;

// ── Init ───────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  loadTickets();
  renderApp();
  setupNav();
  setupApiKeyModal();
});

// ── Storage ────────────────────────────────────────────────────────────────
function loadTickets() {
  try {
    tickets = JSON.parse(localStorage.getItem("sd_tickets") || "[]");
  } catch {
    tickets = [];
  }
}

function saveTickets() {
  localStorage.setItem("sd_tickets", JSON.stringify(tickets));
}

function generateId() {
  const num = (tickets.length + 1).toString().padStart(4, "0");
  return `TKT-${num}`;
}

// ── Navigation ─────────────────────────────────────────────────────────────
function setupNav() {
  document.getElementById("nav-dashboard").addEventListener("click", () => navigate("dashboard"));
  document.getElementById("nav-new").addEventListener("click", () => navigate("new"));
  document.getElementById("nav-settings").addEventListener("click", openApiKeyModal);
}

function navigate(view, ticketId = null) {
  currentView = view;
  selectedTicketId = ticketId;
  renderApp();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ── Render ─────────────────────────────────────────────────────────────────
function renderApp() {
  const main = document.getElementById("main-content");

  // Update nav active state
  document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
  if (currentView === "dashboard") document.getElementById("nav-dashboard").classList.add("active");
  if (currentView === "new") document.getElementById("nav-new").classList.add("active");

  switch (currentView) {
    case "dashboard":
      main.innerHTML = renderDashboard();
      setupDashboardEvents();
      break;
    case "new":
      main.innerHTML = renderNewTicketForm();
      setupFormEvents();
      break;
    case "detail":
      main.innerHTML = renderTicketDetail();
      setupDetailEvents();
      break;
  }
}

// ── Dashboard View ─────────────────────────────────────────────────────────
function renderDashboard() {
  const total = tickets.length;
  const open = tickets.filter(t => t.status === "Open").length;
  const inProgress = tickets.filter(t => t.status === "In Progress").length;
  const resolved = tickets.filter(t => t.status === "Resolved").length;

  const filterVal = document.getElementById("status-filter")?.value || "all";

  let filtered = [...tickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (filterVal !== "all") filtered = filtered.filter(t => t.status === filterVal);

  const cards = filtered.length
    ? filtered.map(renderTicketCard).join("")
    : `<div class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>No tickets yet</h3>
        <p>Submit your first support request to get started.</p>
        <button class="btn-primary" onclick="navigate('new')">+ New Ticket</button>
       </div>`;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Manage and track all support incidents</p>
      </div>
      <button class="btn-primary" onclick="navigate('new')">+ New Ticket</button>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-value">${total}</div>
        <div class="stat-label">Total</div>
      </div>
      <div class="stat-card open">
        <div class="stat-icon">🔴</div>
        <div class="stat-value">${open}</div>
        <div class="stat-label">Open</div>
      </div>
      <div class="stat-card progress">
        <div class="stat-icon">🟡</div>
        <div class="stat-value">${inProgress}</div>
        <div class="stat-label">In Progress</div>
      </div>
      <div class="stat-card resolved">
        <div class="stat-icon">🟢</div>
        <div class="stat-value">${resolved}</div>
        <div class="stat-label">Resolved</div>
      </div>
    </div>

    <div class="filter-bar">
      <label class="filter-label">Filter by status:</label>
      <select id="status-filter" class="filter-select" onchange="applyFilter(this.value)">
        <option value="all" ${filterVal === "all" ? "selected" : ""}>All</option>
        <option value="Open" ${filterVal === "Open" ? "selected" : ""}>Open</option>
        <option value="In Progress" ${filterVal === "In Progress" ? "selected" : ""}>In Progress</option>
        <option value="Resolved" ${filterVal === "Resolved" ? "selected" : ""}>Resolved</option>
      </select>
    </div>

    <div class="tickets-list">${cards}</div>
  `;
}

function renderTicketCard(ticket) {
  const priorityClass = ticket.priority.toLowerCase().replace(" ", "-");
  const statusClass = ticket.status.toLowerCase().replace(" ", "-");
  const date = new Date(ticket.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
  const hasAI = !!ticket.aiAnalysis;

  return `
    <div class="ticket-card" onclick="navigate('detail', '${ticket.id}')" tabindex="0"
         onkeydown="if(event.key==='Enter') navigate('detail','${ticket.id}')">
      <div class="ticket-card-header">
        <div class="ticket-id-row">
          <span class="ticket-id">${ticket.id}</span>
          ${hasAI ? '<span class="ai-badge">🤖 AI Analyzed</span>' : ""}
        </div>
        <span class="priority-badge priority-${priorityClass}">${ticket.priority}</span>
      </div>
      <h3 class="ticket-title">${escapeHtml(ticket.title)}</h3>
      <p class="ticket-desc">${escapeHtml(ticket.description.substring(0, 100))}${ticket.description.length > 100 ? "…" : ""}</p>
      <div class="ticket-card-footer">
        <span class="category-tag">${ticket.category}</span>
        <span class="status-badge status-${statusClass}">${ticket.status}</span>
        <span class="ticket-date">${date}</span>
      </div>
    </div>
  `;
}

function applyFilter(value) {
  const filterEl = document.getElementById("status-filter");
  if (filterEl) filterEl.value = value;
  document.getElementById("main-content").innerHTML = renderDashboard();
  setupDashboardEvents();
}

function setupDashboardEvents() {
  const filter = document.getElementById("status-filter");
  if (filter) filter.addEventListener("change", e => applyFilter(e.target.value));
}

// ── New Ticket Form ────────────────────────────────────────────────────────
function renderNewTicketForm() {
  const categories = getKBCategories();
  const catOptions = categories.map(c => `<option value="${c}">${c}</option>`).join("");

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">New Support Ticket</h1>
        <p class="page-subtitle">Describe your issue and we'll help you resolve it</p>
      </div>
      <button class="btn-outline" onclick="navigate('dashboard')">← Back</button>
    </div>

    <div class="form-card">
      <form id="ticket-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="f-title">Issue Title <span class="required">*</span></label>
          <input id="f-title" type="text" class="form-input" placeholder="Brief description of the issue"
                 maxlength="120" autocomplete="off" />
          <div class="field-error" id="err-title"></div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="f-category">Category <span class="required">*</span></label>
            <select id="f-category" class="form-input form-select">
              <option value="">— Select category —</option>
              ${catOptions}
              <option value="Other">Other</option>
            </select>
            <div class="field-error" id="err-category"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="f-priority">Priority <span class="required">*</span></label>
            <select id="f-priority" class="form-input form-select">
              <option value="">— Select priority —</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
            <div class="field-error" id="err-priority"></div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-name">Your Name <span class="required">*</span></label>
          <input id="f-name" type="text" class="form-input" placeholder="Full name"
                 maxlength="80" autocomplete="name" />
          <div class="field-error" id="err-name"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-email">Email Address <span class="required">*</span></label>
          <input id="f-email" type="email" class="form-input" placeholder="your@email.com"
                 autocomplete="email" />
          <div class="field-error" id="err-email"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-desc">Description <span class="required">*</span></label>
          <textarea id="f-desc" class="form-input form-textarea"
                    placeholder="Describe the issue in detail: what happened, when, any error messages…"
                    maxlength="2000" rows="5"></textarea>
          <div class="char-count"><span id="char-count">0</span>/2000</div>
          <div class="field-error" id="err-desc"></div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn-outline" onclick="navigate('dashboard')">Cancel</button>
          <button type="submit" class="btn-primary" id="submit-btn">
            <span id="submit-text">Submit Ticket</span>
          </button>
        </div>
      </form>
    </div>
  `;
}

function setupFormEvents() {
  const form = document.getElementById("ticket-form");
  const desc = document.getElementById("f-desc");

  desc.addEventListener("input", () => {
    document.getElementById("char-count").textContent = desc.value.length;
  });

  // Clear errors on input
  ["f-title", "f-category", "f-priority", "f-name", "f-email", "f-desc"].forEach(id => {
    document.getElementById(id)?.addEventListener("input", () => clearError(id.replace("f-", "err-")));
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validateForm()) return;
    await submitTicket();
  });
}

function validateForm() {
  let valid = true;
  const title = document.getElementById("f-title").value.trim();
  const category = document.getElementById("f-category").value;
  const priority = document.getElementById("f-priority").value;
  const name = document.getElementById("f-name").value.trim();
  const email = document.getElementById("f-email").value.trim();
  const desc = document.getElementById("f-desc").value.trim();

  if (title.length < 5) {
    showError("err-title", "Title must be at least 5 characters.");
    valid = false;
  }
  if (!category) {
    showError("err-category", "Please select a category.");
    valid = false;
  }
  if (!priority) {
    showError("err-priority", "Please select a priority.");
    valid = false;
  }
  if (name.length < 2) {
    showError("err-name", "Please enter your name.");
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("err-email", "Please enter a valid email address.");
    valid = false;
  }
  if (desc.length < 10) {
    showError("err-desc", "Description must be at least 10 characters.");
    valid = false;
  }
  return valid;
}

async function submitTicket() {
  const btn = document.getElementById("submit-btn");
  const btnText = document.getElementById("submit-text");
  btn.disabled = true;
  btnText.textContent = "Submitting…";

  const ticket = {
    id: generateId(),
    title: document.getElementById("f-title").value.trim(),
    category: document.getElementById("f-category").value,
    priority: document.getElementById("f-priority").value,
    name: document.getElementById("f-name").value.trim(),
    email: document.getElementById("f-email").value.trim(),
    description: document.getElementById("f-desc").value.trim(),
    status: "Open",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiAnalysis: null,
    resolution: ""
  };

  tickets.push(ticket);
  saveTickets();

  showToast(`Ticket ${ticket.id} submitted successfully! 🎉`, "success");
  navigate("detail", ticket.id);
}

// ── Ticket Detail View ─────────────────────────────────────────────────────
function renderTicketDetail() {
  const ticket = tickets.find(t => t.id === selectedTicketId);
  if (!ticket) return `<div class="empty-state"><p>Ticket not found.</p><button class="btn-primary" onclick="navigate('dashboard')">← Back</button></div>`;

  const priorityClass = ticket.priority.toLowerCase().replace(" ", "-");
  const statusClass = ticket.status.toLowerCase().replace(" ", "-");
  const date = new Date(ticket.createdAt).toLocaleString("en-IN");
  const updated = new Date(ticket.updatedAt).toLocaleString("en-IN");

  const kbMatches = searchKB(ticket.title + " " + ticket.description);
  const kbHtml = kbMatches.length
    ? kbMatches.map(a => `
        <div class="kb-article">
          <div class="kb-header">
            <span class="kb-id">${a.id}</span>
            <span class="kb-category">${a.category}</span>
            <span class="kb-severity sev-${a.severity.toLowerCase()}">${a.severity}</span>
          </div>
          <h4 class="kb-title">${a.title}</h4>
          <p class="kb-solution">${a.solution}</p>
        </div>`).join("")
    : `<p class="no-kb">No directly matching articles found for this ticket.</p>`;

  const aiHtml = ticket.aiAnalysis
    ? renderAIAnalysis(ticket.aiAnalysis)
    : `<div class="ai-placeholder">
        <div class="ai-placeholder-icon">🤖</div>
        <p>AI analysis hasn't been run yet for this ticket.</p>
        <button class="btn-ai" id="run-ai-btn" onclick="runAIAnalysis()">
          <span id="ai-btn-text">▶ Run AI Analysis</span>
        </button>
        ${!localStorage.getItem("gemini_api_key") ? '<p class="ai-hint">💡 Add a Gemini API key in Settings for full AI analysis, or use rule-based mode.</p>' : ""}
       </div>`;

  const statusOptions = ["Open", "In Progress", "Resolved"]
    .map(s => `<option value="${s}" ${ticket.status === s ? "selected" : ""}>${s}</option>`)
    .join("");

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${escapeHtml(ticket.title)}</h1>
        <p class="page-subtitle">${ticket.id} · Submitted ${date}</p>
      </div>
      <button class="btn-outline" onclick="navigate('dashboard')">← Back</button>
    </div>

    <div class="detail-grid">
      <!-- Left Column -->
      <div class="detail-main">
        <!-- Ticket Info -->
        <div class="detail-card">
          <h2 class="card-title">Ticket Information</h2>
          <div class="info-grid">
            <div class="info-item"><span class="info-label">Status</span>
              <span class="status-badge status-${statusClass}">${ticket.status}</span></div>
            <div class="info-item"><span class="info-label">Priority</span>
              <span class="priority-badge priority-${priorityClass}">${ticket.priority}</span></div>
            <div class="info-item"><span class="info-label">Category</span>
              <span class="info-value">${ticket.category}</span></div>
            <div class="info-item"><span class="info-label">Reporter</span>
              <span class="info-value">${escapeHtml(ticket.name)}</span></div>
            <div class="info-item"><span class="info-label">Email</span>
              <span class="info-value">${escapeHtml(ticket.email)}</span></div>
            <div class="info-item"><span class="info-label">Last Updated</span>
              <span class="info-value">${updated}</span></div>
          </div>
          <div class="desc-section">
            <span class="info-label">Description</span>
            <p class="desc-text">${escapeHtml(ticket.description)}</p>
          </div>
        </div>

        <!-- AI Analysis -->
        <div class="detail-card">
          <h2 class="card-title">🤖 AI Analysis</h2>
          <div id="ai-section">${aiHtml}</div>
        </div>

        <!-- Resolution -->
        <div class="detail-card">
          <h2 class="card-title">✅ Resolution / Outcome</h2>
          <div class="resolution-form">
            <div class="form-group">
              <label class="form-label" for="res-status">Update Status</label>
              <select id="res-status" class="form-input form-select">${statusOptions}</select>
            </div>
            <div class="form-group">
              <label class="form-label" for="res-notes">Resolution Notes</label>
              <textarea id="res-notes" class="form-input form-textarea" rows="3"
                placeholder="Describe how the issue was resolved…">${escapeHtml(ticket.resolution || "")}</textarea>
            </div>
            <button class="btn-primary" onclick="saveResolution()">Save Resolution</button>
            ${ticket.status === "Resolved" ? '<span class="resolved-check">✓ Marked as Resolved</span>' : ""}
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div class="detail-sidebar">
        <div class="detail-card">
          <h2 class="card-title">📚 Knowledge Base Matches</h2>
          <div class="kb-list">${kbHtml}</div>
        </div>
      </div>
    </div>
  `;
}

function renderAIAnalysis(ai) {
  const stepsHtml = (ai.steps || [])
    .map((s, i) => `<li class="ai-step"><span class="step-num">${i + 1}</span>${escapeHtml(s)}</li>`)
    .join("");

  const sourceLabel = ai.source === "gemini" ? "🤖 Gemini AI" : "⚙️ Rule-based";
  const confColor = ai.confidence >= 70 ? "conf-high" : ai.confidence >= 50 ? "conf-med" : "conf-low";

  return `
    <div class="ai-result">
      ${ai.apiError ? `<div class="ai-warning">⚠️ API Error: ${escapeHtml(ai.apiError)} — using rule-based fallback.</div>` : ""}
      <div class="ai-meta">
        <span class="ai-source-badge">${sourceLabel}</span>
        <span class="confidence-badge ${confColor}">Confidence: ${ai.confidence}%</span>
        <span class="sentiment-badge">Sentiment: ${ai.sentiment}</span>
      </div>

      <div class="ai-summary">${escapeHtml(ai.summary)}</div>

      <div class="ai-section">
        <h4>🔍 Root Cause</h4>
        <p>${escapeHtml(ai.rootCause || "Unknown")}</p>
      </div>

      ${ai.suggestedPriority && ai.suggestedPriority !== "" ? `
      <div class="ai-section">
        <h4>⚡ Suggested Priority</h4>
        <span class="priority-badge priority-${ai.suggestedPriority.toLowerCase()}">${ai.suggestedPriority}</span>
      </div>` : ""}

      <div class="ai-section">
        <h4>🛠️ Resolution Steps</h4>
        <ol class="ai-steps">${stepsHtml}</ol>
      </div>

      ${ai.preventionTip ? `
      <div class="ai-section prevention">
        <h4>💡 Prevention Tip</h4>
        <p>${escapeHtml(ai.preventionTip)}</p>
      </div>` : ""}

      <button class="btn-outline btn-sm" onclick="runAIAnalysis()">🔄 Re-analyze</button>
    </div>
  `;
}

function setupDetailEvents() {
  // Events set up via inline onclick for simplicity
}

async function runAIAnalysis() {
  const ticket = tickets.find(t => t.id === selectedTicketId);
  if (!ticket || isAnalyzing) return;

  isAnalyzing = true;
  const section = document.getElementById("ai-section");
  section.innerHTML = `
    <div class="ai-loading">
      <div class="spinner"></div>
      <p>Analyzing ticket with AI…</p>
    </div>`;

  const kbMatches = searchKB(ticket.title + " " + ticket.description);

  try {
    const analysis = await analyzeTicket(ticket, kbMatches);
    ticket.aiAnalysis = analysis;
    ticket.updatedAt = new Date().toISOString();
    saveTickets();
    section.innerHTML = renderAIAnalysis(analysis);
    showToast("AI analysis complete! 🤖", "success");
  } catch (err) {
    section.innerHTML = `<div class="ai-error">Analysis failed: ${escapeHtml(err.message)}</div>
      <button class="btn-ai" onclick="runAIAnalysis()">Retry</button>`;
    showToast("AI analysis failed.", "error");
  } finally {
    isAnalyzing = false;
  }
}

function saveResolution() {
  const ticket = tickets.find(t => t.id === selectedTicketId);
  if (!ticket) return;

  const status = document.getElementById("res-status").value;
  const notes = document.getElementById("res-notes").value.trim();

  if (!notes && status === "Resolved") {
    showToast("Please add resolution notes before marking as Resolved.", "error");
    document.getElementById("res-notes").focus();
    return;
  }

  ticket.status = status;
  ticket.resolution = notes;
  ticket.updatedAt = new Date().toISOString();
  saveTickets();
  showToast(`Ticket updated: ${status}`, "success");
  navigate("detail", ticket.id);
}

// ── API Key Modal ──────────────────────────────────────────────────────────
function setupApiKeyModal() {
  const modal = document.getElementById("api-modal");
  const overlay = document.getElementById("modal-overlay");
  const saveBtn = document.getElementById("save-api-key");
  const clearBtn = document.getElementById("clear-api-key");
  const input = document.getElementById("api-key-input");

  overlay.addEventListener("click", closeApiKeyModal);
  document.getElementById("close-modal").addEventListener("click", closeApiKeyModal);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeApiKeyModal(); });

  saveBtn.addEventListener("click", () => {
    const key = input.value.trim();
    if (!key) {
      showToast("Please paste your API key first.", "error");
      return;
    }
    localStorage.setItem("gemini_api_key", key);
    showToast("API key saved! AI analysis is now enabled. 🎉", "success");
    closeApiKeyModal();
  });

  clearBtn.addEventListener("click", () => {
    localStorage.removeItem("gemini_api_key");
    input.value = "";
    showToast("API key cleared. Using rule-based fallback.", "info");
  });
}

function openApiKeyModal() {
  const key = localStorage.getItem("gemini_api_key") || "";
  document.getElementById("api-key-input").value = key;
  document.getElementById("api-modal").classList.add("open");
  document.getElementById("modal-overlay").classList.add("open");
}

function closeApiKeyModal() {
  document.getElementById("api-modal").classList.remove("open");
  document.getElementById("modal-overlay").classList.remove("open");
}

// ── Utilities ──────────────────────────────────────────────────────────────
function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.classList.add("visible"); }
}

function clearError(id) {
  const el = document.getElementById(id);
  if (el) { el.textContent = ""; el.classList.remove("visible"); }
}

function escapeHtml(str = "") {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(msg, type = "info") {
  clearTimeout(toastTimeout);
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.className = `toast toast-${type} visible`;
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 3500);
}
