import {
  INITIAL_DEMO_CONVERSATIONS,
  SPEAKER_PALETTE,
  answerOfflineQuestion,
  buildDemoProcessedConversation,
  formatTime,
  generateOfflineAction,
} from "./demo-data.js";

const STORAGE_KEY = "shalom_ai_conversations_v1";
const BACKEND_URL_KEY = "shalom_ai_backend_url_v1";

const state = {
  conversations: [],
  activeView: "home",
  activeConversationId: null,
  activeDetailTab: "summary",
  searchQuery: "",
  filter: "all",
  backendUrl: localStorage.getItem(BACKEND_URL_KEY) || "",
  backendHealthy: false,
  apiKeyConfigured: false,
  // Recording state
  mediaRecorder: null,
  audioChunks: [],
  audioStream: null,
  audioCtx: null,
  analyser: null,
  rafId: null,
  timerInterval: null,
  recordSeconds: 0,
  isRecording: false,
  isPaused: false,
  pendingAudioBlob: null,
  pendingAudioFilename: null,
  pendingAudioUrl: null,
  // Modals
  editingSpeakerId: null,
  deferredInstallPrompt: null,
  audioUrlMap: new Map(),
};

const els = {
  backBtn: document.getElementById("backBtn"),
  headerTitle: document.getElementById("headerTitle"),
  headerSubtitle: document.getElementById("headerSubtitle"),
  connectionDot: document.getElementById("connectionDot"),
  connectionText: document.getElementById("connectionText"),
  installPwaBtn: document.getElementById("installPwaBtn"),
  statTotalCalls: document.getElementById("statTotalCalls"),
  statTotalAgreements: document.getElementById("statTotalAgreements"),
  statOpenTasks: document.getElementById("statOpenTasks"),
  searchInput: document.getElementById("searchInput"),
  filterStrip: document.getElementById("filterStrip"),
  conversationList: document.getElementById("conversationList"),
  // Record
  recordTimer: document.getElementById("recordTimer"),
  recordStatusLabel: document.getElementById("recordStatusLabel"),
  waveformCanvas: document.getElementById("waveformCanvas"),
  mainRecordBtn: document.getElementById("mainRecordBtn"),
  pauseRecordBtn: document.getElementById("pauseRecordBtn"),
  cancelRecordBtn: document.getElementById("cancelRecordBtn"),
  audioFileInput: document.getElementById("audioFileInput"),
  selectedFileLabel: document.getElementById("selectedFileLabel"),
  languageSelect: document.getElementById("languageSelect"),
  contextNotesInput: document.getElementById("contextNotesInput"),
  processAudioBtn: document.getElementById("processAudioBtn"),
  runDemoProcessBtn: document.getElementById("runDemoProcessBtn"),
  processingBox: document.getElementById("processingBox"),
  processingTitle: document.getElementById("processingTitle"),
  processingStep: document.getElementById("processingStep"),
  // Detail
  detailHeaderCard: document.getElementById("detailHeaderCard"),
  audioPlayerBar: document.getElementById("audioPlayerBar"),
  detailAudioEl: document.getElementById("detailAudioEl"),
  detailTabs: document.getElementById("detailTabs"),
  detailTabContent: document.getElementById("detailTabContent"),
  // Settings
  backendUrlInput: document.getElementById("backendUrlInput"),
  saveSettingsBtn: document.getElementById("saveSettingsBtn"),
  resetDemoBtn: document.getElementById("resetDemoBtn"),
  healthResultBox: document.getElementById("healthResultBox"),
  // Modals & Toast
  speakerModal: document.getElementById("speakerModal"),
  speakerNameInput: document.getElementById("speakerNameInput"),
  speakerRoleInput: document.getElementById("speakerRoleInput"),
  closeSpeakerModal: document.getElementById("closeSpeakerModal"),
  saveSpeakerBtn: document.getElementById("saveSpeakerBtn"),
  actionModal: document.getElementById("actionModal"),
  actionModalTitle: document.getElementById("actionModalTitle"),
  actionOutputText: document.getElementById("actionOutputText"),
  closeActionModal: document.getElementById("closeActionModal"),
  copyActionBtn: document.getElementById("copyActionBtn"),
  whatsappActionBtn: document.getElementById("whatsappActionBtn"),
  shareActionBtn: document.getElementById("shareActionBtn"),
  toast: document.getElementById("toast"),
  bottomNav: document.getElementById("bottomNav"),
};

function apiBase() {
  return state.backendUrl.trim().replace(/\/+$/, "");
}

function loadConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        state.conversations = parsed;
        return;
      }
    }
  } catch {
    // Fallback to initial demo conversations
  }
  state.conversations = structuredClone(INITIAL_DEMO_CONVERSATIONS);
  saveConversations();
}

function saveConversations() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.conversations));
  } catch {
    // Ignore storage quota errors
  }
}

let toastTimer = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2800);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function speakerColorFor(conv, speakerId) {
  const idx = conv.speakers.findIndex((s) => s.id === speakerId);
  return SPEAKER_PALETTE[Math.max(0, idx) % SPEAKER_PALETTE.length];
}

function getActiveConversation() {
  return state.conversations.find((c) => c.id === state.activeConversationId) || null;
}

/* ---------------- Navigation ---------------- */

function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
  const target = document.getElementById(`view${viewName[0].toUpperCase()}${viewName.slice(1)}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  const isDetail = viewName === "detail";
  els.backBtn.classList.toggle("hidden", !isDetail);

  if (isDetail) {
    const conv = getActiveConversation();
    els.headerTitle.textContent = conv ? conv.analysis.title : "פרטי שיחה";
    els.headerSubtitle.textContent = conv
      ? `${conv.speakers.length} דוברים • ${formatTime(conv.durationSeconds)}`
      : "";
  } else {
    els.headerTitle.textContent = "SHALOM AI";
    els.headerSubtitle.textContent = "תמלול בעברית, דוברים והסכמות";
  }

  if (viewName === "home") renderHome();
  if (viewName === "detail") renderDetail();
  if (viewName === "record") drawIdleWaveform();
  if (viewName === "settings") els.backendUrlInput.value = state.backendUrl;
  window.scrollTo({ top: 0, behavior: "instant" });
}

/* ---------------- Health Check ---------------- */

async function checkBackendHealth(showBox = false) {
  const isStaticHost = location.hostname.endsWith(".github.io");
  if (!apiBase() && isStaticHost) {
    state.backendHealthy = false;
    state.apiKeyConfigured = false;
    els.connectionDot.className = "status-dot demo";
    els.connectionText.textContent = "פעיל (מצב דמו)";
    if (showBox) {
      els.healthResultBox.className = "health-box ok";
      els.healthResultBox.textContent =
        "האפליקציה פועלת במצב דמו מלא בדפדפן. לתמלול Gemini חי ניתן להזין כאן כתובת שרת Backend.";
    }
    return;
  }

  els.connectionDot.className = "status-dot";
  els.connectionText.textContent = "בודק...";

  try {
    const res = await fetch(`${apiBase()}/health`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.backendHealthy = data.status === "ok";
    state.apiKeyConfigured = Boolean(data.apiKeyConfigured);

    if (state.backendHealthy && state.apiKeyConfigured) {
      els.connectionDot.className = "status-dot online";
      els.connectionText.textContent = "שרת AI מחובר";
    } else if (state.backendHealthy) {
      els.connectionDot.className = "status-dot demo";
      els.connectionText.textContent = "מצב דמו";
    } else {
      throw new Error("תשובת שרת לא תקינה");
    }

    if (showBox) {
      els.healthResultBox.className = "health-box ok";
      els.healthResultBox.innerHTML = state.apiKeyConfigured
        ? `<strong>החיבור תקין!</strong> השרת פעיל ומפתח ה-Gemini מוגדר (${escapeHtml(data.transcribeModel)} / ${escapeHtml(data.analysisModel)}).`
        : `<strong>השרת פעיל במצב דמו.</strong> הוסף <code>GEMINI_API_KEY</code> בשרת כדי להפעיל תמלול אודיו חי.`;
    }
  } catch (err) {
    state.backendHealthy = false;
    state.apiKeyConfigured = false;
    els.connectionDot.className = "status-dot demo";
    els.connectionText.textContent = "מצב דמו מקומי";
    if (showBox) {
      els.healthResultBox.className = "health-box err";
      els.healthResultBox.textContent = `לא ניתן להתחבר לשרת (${err.message}). ניתן להמשיך להשתמש באפליקציה במצב דמו מקומי.`;
    }
  }
}

/* ---------------- Home Rendering ---------------- */

function renderHome() {
  const totalAgreements = state.conversations.reduce(
    (sum, c) => sum + (c.analysis?.agreements?.length || 0),
    0
  );
  const openTasks = state.conversations.reduce(
    (sum, c) =>
      sum + (c.analysis?.actionItems || []).filter((t) => !t.completed).length,
    0
  );

  els.statTotalCalls.textContent = String(state.conversations.length);
  els.statTotalAgreements.textContent = String(totalAgreements);
  els.statOpenTasks.textContent = String(openTasks);

  const q = state.searchQuery.trim().toLowerCase();
  const filtered = state.conversations.filter((conv) => {
    if (state.filter === "agreements" && !(conv.analysis?.agreements?.length > 0)) {
      return false;
    }
    if (
      state.filter === "tasks" &&
      !(conv.analysis?.actionItems || []).some((t) => !t.completed)
    ) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      conv.analysis?.title,
      conv.analysis?.executiveSummary,
      ...(conv.speakers || []).map((s) => s.label),
      ...(conv.analysis?.agreements || []).map((a) => `${a.title} ${a.details}`),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  if (filtered.length === 0) {
    els.conversationList.innerHTML = `
      <div class="empty-state">
        <strong>לא נמצאו שיחות תואמות</strong>
        <p style="margin:6px 0 0;font-size:0.84rem;">לחץ על לשונית <b>הקלטה</b> כדי להקליט שיחה חדשה או לייבא קובץ אודיו.</p>
      </div>
    `;
    return;
  }

  els.conversationList.innerHTML = filtered
    .map((conv) => {
      const dateStr = new Date(conv.createdAt).toLocaleDateString("he-IL", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
      const agreementsCount = conv.analysis?.agreements?.length || 0;
      const openTasksCount = (conv.analysis?.actionItems || []).filter((t) => !t.completed).length;

      return `
        <button class="conv-card" type="button" data-conv-id="${escapeHtml(conv.id)}">
          <div class="conv-card-top">
            <h3 class="conv-card-title">${escapeHtml(conv.analysis.title)}</h3>
            <span class="conv-card-meta">${escapeHtml(dateStr)}</span>
          </div>
          <p class="conv-card-summary">${escapeHtml(conv.analysis.executiveSummary)}</p>
          <div class="badge-row">
            <span class="badge badge-blue">${conv.speakers.length} דוברים</span>
            <span class="badge badge-teal">${agreementsCount} הסכמות</span>
            ${
              openTasksCount > 0
                ? `<span class="badge badge-amber">${openTasksCount} משימות פתוחות</span>`
                : `<span class="badge badge-green">הכל הושלם</span>`
            }
            <span class="badge badge-slate">${formatTime(conv.durationSeconds)}</span>
          </div>
        </button>
      `;
    })
    .join("");

  els.conversationList.querySelectorAll(".conv-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.activeConversationId = card.dataset.convId;
      state.activeDetailTab = "summary";
      switchView("detail");
    });
  });
}

/* ---------------- Detail Rendering ---------------- */

function renderDetail() {
  const conv = getActiveConversation();
  if (!conv) {
    switchView("home");
    return;
  }

  els.headerTitle.textContent = conv.analysis.title;
  els.headerSubtitle.textContent = `${conv.speakers.length} דוברים • ${formatTime(conv.durationSeconds)}`;

  const audioUrl = state.audioUrlMap.get(conv.id);
  if (audioUrl) {
    els.audioPlayerBar.classList.remove("hidden");
    if (els.detailAudioEl.src !== audioUrl) {
      els.detailAudioEl.src = audioUrl;
    }
  } else {
    els.audioPlayerBar.classList.add("hidden");
  }

  els.detailHeaderCard.innerHTML = `
    <h2>${escapeHtml(conv.analysis.title)}</h2>
    <div style="font-size:0.8rem;color:#64748B;">לחץ על שם דובר כדי לשנות אותו בכל השיחה, ההסכמות והמשימות:</div>
    <div class="speaker-chip-row">
      ${conv.speakers
        .map((s) => {
          const color = speakerColorFor(conv, s.id);
          return `
            <button class="speaker-chip" type="button" data-speaker-id="${escapeHtml(s.id)}">
              <span class="speaker-dot" style="background:${color}"></span>
              <span>${escapeHtml(s.label)}${s.role ? ` (${escapeHtml(s.role)})` : ""}</span>
              <span style="opacity:0.55">✎</span>
            </button>
          `;
        })
        .join("")}
    </div>
  `;

  els.detailHeaderCard.querySelectorAll(".speaker-chip").forEach((btn) => {
    btn.addEventListener("click", () => openSpeakerModal(btn.dataset.speakerId));
  });

  els.detailTabs.querySelectorAll(".detail-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === state.activeDetailTab);
  });

  renderDetailTab(conv);
}

function renderDetailTab(conv) {
  const tab = state.activeDetailTab;
  const { analysis } = conv;

  if (tab === "summary") {
    const insightLabels = {
      agreement_insight: ["תובנת הסכם", "badge-blue"],
      risk: ["סיכון", "badge-red"],
      opportunity: ["הזדמנות", "badge-green"],
      dynamic: ["דינמיקה", "badge-teal"],
      next_step: ["צעד הבא", "badge-amber"],
    };

    els.detailTabContent.innerHTML = `
      <div class="section-card">
        <h3>סיכום מנהלים</h3>
        <p>${escapeHtml(analysis.executiveSummary)}</p>
      </div>
      <div class="section-card">
        <h3>טון ודינמיקת השיחה</h3>
        <p>${escapeHtml(analysis.toneAndDynamics)}</p>
      </div>
      ${
        analysis.decisions?.length
          ? `<div class="section-card">
              <h3>החלטות שהתקבלו</h3>
              <ul class="bullet-list">${analysis.decisions.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>
            </div>`
          : ""
      }
      ${
        analysis.insights?.length
          ? `<div class="section-card">
              <h3>תובנות וסיכונים</h3>
              ${analysis.insights
                .map((ins) => {
                  const [label, cls] = insightLabels[ins.category] || ["תובנה", "badge-slate"];
                  return `
                    <div style="padding:10px 0;border-bottom:1px solid #F1F5F9;">
                      <span class="badge ${cls}" style="margin-bottom:5px;">${label}</span>
                      <div style="font-weight:700;font-size:0.88rem;margin-bottom:2px;">${escapeHtml(ins.title)}</div>
                      <p style="font-size:0.84rem;">${escapeHtml(ins.description)}</p>
                    </div>
                  `;
                })
                .join("")}
            </div>`
          : ""
      }
      ${
        analysis.openQuestions?.length
          ? `<div class="section-card">
              <h3>שאלות פתוחות להמשך</h3>
              <ul class="bullet-list">${analysis.openQuestions.map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ul>
            </div>`
          : ""
      }
    `;
    return;
  }

  if (tab === "agreements") {
    const statusMap = {
      agreed: ["הוסכם", "badge-green"],
      tentative: ["מותנה", "badge-amber"],
      needs_followup: ["דורש המשך", "badge-red"],
    };

    if (!analysis.agreements?.length) {
      els.detailTabContent.innerHTML = `<div class="empty-state">לא זוהו סעיפי הסכמה בשיחה זו.</div>`;
      return;
    }

    els.detailTabContent.innerHTML = analysis.agreements
      .map((agr) => {
        const [label, cls] = statusMap[agr.status] || ["הוסכם", "badge-blue"];
        return `
          <div class="agreement-card">
            <div class="agreement-top">
              <h4>${escapeHtml(agr.title)}</h4>
              <span class="badge ${cls}">${label}</span>
            </div>
            <p style="margin:0;font-size:0.87rem;line-height:1.52;color:#334155;">${escapeHtml(agr.details)}</p>
            <div class="agreement-meta">
              ${agr.parties?.length ? `<span class="badge badge-blue">צדדים: ${escapeHtml(agr.parties.join(", "))}</span>` : ""}
              ${agr.effectiveDate ? `<span class="badge badge-teal">מועד: ${escapeHtml(agr.effectiveDate)}</span>` : ""}
              ${agr.conditions ? `<span class="badge badge-amber">תנאי: ${escapeHtml(agr.conditions)}</span>` : ""}
            </div>
          </div>
        `;
      })
      .join("");
    return;
  }

  if (tab === "tasks") {
    if (!analysis.actionItems?.length) {
      els.detailTabContent.innerHTML = `<div class="empty-state">לא זוהו משימות פתוחות בשיחה זו.</div>`;
      return;
    }
    const prioMap = {
      high: ["עדיפות גבוהה", "badge-red"],
      medium: ["עדיפות בינונית", "badge-amber"],
      low: ["עדיפות נמוכה", "badge-slate"],
    };

    els.detailTabContent.innerHTML = analysis.actionItems
      .map((task) => {
        const [pLabel, pCls] = prioMap[task.priority] || ["רגילה", "badge-slate"];
        return `
          <label class="task-item ${task.completed ? "done" : ""}">
            <input type="checkbox" data-task-id="${escapeHtml(task.id)}" ${task.completed ? "checked" : ""} />
            <div class="task-body">
              <div class="task-title">${escapeHtml(task.title)}</div>
              <div class="badge-row">
                <span class="badge badge-blue">אחראי: ${escapeHtml(task.ownerName)}</span>
                ${task.dueDate ? `<span class="badge badge-teal">עד: ${escapeHtml(task.dueDate)}</span>` : ""}
                <span class="badge ${pCls}">${pLabel}</span>
              </div>
            </div>
          </label>
        `;
      })
      .join("");

    els.detailTabContent.querySelectorAll('input[type="checkbox"]').forEach((box) => {
      box.addEventListener("change", () => {
        const item = conv.analysis.actionItems.find((t) => t.id === box.dataset.taskId);
        if (item) {
          item.completed = box.checked;
          saveConversations();
          renderDetailTab(conv);
        }
      });
    });
    return;
  }

  if (tab === "transcript") {
    const speakerMap = Object.fromEntries(conv.speakers.map((s) => [s.id, s.label]));
    els.detailTabContent.innerHTML = conv.segments
      .map((seg) => {
        const color = speakerColorFor(conv, seg.speakerId);
        const label = speakerMap[seg.speakerId] || seg.speakerId;
        return `
          <div class="transcript-segment" data-start="${seg.startSeconds}">
            <div class="seg-head">
              <span class="seg-speaker" style="color:${color}">
                <span class="speaker-dot" style="background:${color}"></span>
                ${escapeHtml(label)}
              </span>
              <span class="seg-time">${formatTime(seg.startSeconds)}</span>
            </div>
            <p class="seg-text">${escapeHtml(seg.text)}</p>
          </div>
        `;
      })
      .join("");

    els.detailTabContent.querySelectorAll(".transcript-segment").forEach((segEl) => {
      segEl.addEventListener("click", () => {
        const sec = Number(segEl.dataset.start || 0);
        if (state.audioUrlMap.has(conv.id)) {
          els.detailAudioEl.currentTime = sec;
          els.detailAudioEl.play().catch(() => {});
        } else {
          showToast(`חותמת זמן: ${formatTime(sec)}`);
        }
      });
    });
    return;
  }

  if (tab === "actions") {
    const messages = conv.chatHistory || [];
    els.detailTabContent.innerHTML = `
      <div class="actions-grid">
        <button class="action-tile" type="button" data-action="whatsapp">
          <strong>הודעת וואטסאפ</strong>
          <span>סיכום קצר לשליחה מיידית</span>
        </button>
        <button class="action-tile" type="button" data-action="email">
          <strong>טיוטת אימייל</strong>
          <span>נוסח מקצועי ומסודר</span>
        </button>
        <button class="action-tile" type="button" data-action="protocol">
          <strong>מסמך הסכמות</strong>
          <span>פרוטוקול מלא של הפגישה</span>
        </button>
        <button class="action-tile" type="button" data-action="tasks_summary">
          <strong>סיכום משימות</strong>
          <span>חלוקה לפי אחראים</span>
        </button>
        <button class="action-tile" type="button" data-action="pdf" style="grid-column: span 2;">
          <strong>הדפסה / שמירה כ-PDF בעברית</strong>
          <span>שיתוף או הדפסה ישירה מהנייד</span>
        </button>
      </div>

      <div class="chat-box">
        <h3 style="margin:0 0 4px;font-size:0.95rem;font-weight:800;">צ'אט חכם על השיחה</h3>
        <p style="margin:0;font-size:0.78rem;color:#64748B;">שאל מי אמר מה, מה סוכם או איפה יש סיכונים.</p>
        <div class="chat-messages" id="chatMessages">
          ${
            messages.length === 0
              ? `<div class="chat-msg assistant">שאל אותי כל שאלה על השיחה הזו — למשל: "על איזה מחיר הסכמנו?" או "מה המשימות של שלום?"</div>`
              : messages
                  .map(
                    (m) =>
                      `<div class="chat-msg ${m.role}">${escapeHtml(m.content).replace(/\n/g, "<br>")}</div>`
                  )
                  .join("")
          }
        </div>
        <form class="chat-form" id="chatForm">
          <input id="chatQuestionInput" type="text" placeholder="כתוב שאלה בעברית..." required />
          <button class="btn-primary" type="submit">שלח</button>
        </form>
      </div>
    `;

    els.detailTabContent.querySelectorAll(".action-tile").forEach((btn) => {
      btn.addEventListener("click", () => handleActionTile(btn.dataset.action, conv));
    });

    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatQuestionInput");
    chatForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const question = chatInput.value.trim();
      if (!question) return;
      chatInput.value = "";
      await handleChatQuestion(question, conv);
    });
  }
}

async function handleActionTile(actionType, conv) {
  if (actionType === "pdf") {
    state.activeDetailTab = "summary";
    renderDetail();
    setTimeout(() => window.print(), 120);
    return;
  }

  showToast("מייצר תוצר...");
  try {
    if (state.backendHealthy && state.apiKeyConfigured) {
      const res = await fetch(`${apiBase()}/api/conversations/generate-action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType,
          analysis: conv.analysis,
          segments: conv.segments,
          speakers: conv.speakers,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        openActionModal(data.title, data.content);
        return;
      }
    }
  } catch {
    // Fall back to offline template below
  }

  const fallback = generateOfflineAction(actionType, conv);
  openActionModal(fallback.title, fallback.content);
}

async function handleChatQuestion(question, conv) {
  conv.chatHistory = conv.chatHistory || [];
  const historyBefore = [...conv.chatHistory];
  conv.chatHistory.push({ role: "user", content: question });
  saveConversations();
  renderDetailTab(conv);

  let answer = null;
  try {
    if (state.backendHealthy && state.apiKeyConfigured) {
      const res = await fetch(`${apiBase()}/api/conversations/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: historyBefore,
          analysis: conv.analysis,
          segments: conv.segments,
          speakers: conv.speakers,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        answer = data.answer;
      }
    }
  } catch {
    // Fallback below
  }

  if (!answer) {
    answer = answerOfflineQuestion(question, conv);
  }

  conv.chatHistory.push({ role: "assistant", content: answer });
  saveConversations();
  renderDetailTab(conv);
  const box = document.getElementById("chatMessages");
  if (box) box.scrollTop = box.scrollHeight;
}

/* ---------------- Speaker Rename Modal ---------------- */

function openSpeakerModal(speakerId) {
  const conv = getActiveConversation();
  if (!conv) return;
  const spk = conv.speakers.find((s) => s.id === speakerId);
  if (!spk) return;
  state.editingSpeakerId = speakerId;
  els.speakerNameInput.value = spk.label;
  els.speakerRoleInput.value = spk.role || "";
  els.speakerModal.classList.remove("hidden");
  els.speakerNameInput.focus();
}

function saveSpeakerRename() {
  const conv = getActiveConversation();
  if (!conv || !state.editingSpeakerId) return;
  const newName = els.speakerNameInput.value.trim();
  const newRole = els.speakerRoleInput.value.trim();
  if (!newName) return;

  const spk = conv.speakers.find((s) => s.id === state.editingSpeakerId);
  if (!spk) return;
  const oldName = spk.label;
  spk.label = newName;
  spk.role = newRole || undefined;

  conv.analysis.participants = structuredClone(conv.speakers);
  conv.analysis.agreements.forEach((a) => {
    a.parties = a.parties.map((p) => (p === oldName ? newName : p));
  });
  conv.analysis.actionItems.forEach((t) => {
    if (t.ownerSpeakerId === spk.id || t.ownerName === oldName) {
      t.ownerName = newName;
    }
  });

  saveConversations();
  els.speakerModal.classList.add("hidden");
  renderDetail();
  showToast(`הדובר עודכן ל-"${newName}" בכל השיחה`);
}

/* ---------------- Action Output Modal ---------------- */

function openActionModal(title, content) {
  els.actionModalTitle.textContent = title;
  els.actionOutputText.value = content;
  els.actionModal.classList.remove("hidden");
}

/* ---------------- Audio Recording & Waveform ---------------- */

function drawIdleWaveform() {
  const ctx = els.waveformCanvas.getContext("2d");
  const { width, height } = els.waveformCanvas;
  ctx.clearRect(0, 0, width, height);
  const bars = 36;
  const barW = 4;
  const gap = (width - bars * barW) / (bars - 1);
  ctx.fillStyle = "#BFDBFE";
  for (let i = 0; i < bars; i++) {
    const h = 8 + Math.sin(i * 0.45) * 4;
    const x = i * (barW + gap);
    ctx.beginPath();
    ctx.roundRect(x, (height - h) / 2, barW, h, 3);
    ctx.fill();
  }
}

function drawLiveWaveform() {
  if (!state.isRecording || !state.analyser) return;
  const ctx = els.waveformCanvas.getContext("2d");
  const { width, height } = els.waveformCanvas;
  const buffer = new Uint8Array(state.analyser.frequencyBinCount);
  state.analyser.getByteFrequencyData(buffer);

  ctx.clearRect(0, 0, width, height);
  const bars = 36;
  const barW = 4;
  const gap = (width - bars * barW) / (bars - 1);
  const step = Math.max(1, Math.floor(buffer.length / bars));

  for (let i = 0; i < bars; i++) {
    const val = state.isPaused ? 12 : buffer[i * step] || 0;
    const h = Math.max(8, (val / 255) * (height - 12));
    const x = i * (barW + gap);
    ctx.fillStyle = state.isPaused ? "#94A3B8" : i % 2 === 0 ? "#1D4ED8" : "#0D9488";
    ctx.beginPath();
    ctx.roundRect(x, (height - h) / 2, barW, h, 3);
    ctx.fill();
  }
  state.rafId = requestAnimationFrame(drawLiveWaveform);
}

async function toggleRecording() {
  if (state.isRecording) {
    stopRecording(false);
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    showToast("הדפדפן לא תומך בהקלטת מיקרופון (נדרש חיבור HTTPS). אפשר לייבא קובץ אודיו.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.audioStream = stream;
    state.audioChunks = [];
    state.recordSeconds = 0;
    state.isRecording = true;
    state.isPaused = false;

    const preferredMimes = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"];
    const mimeType = preferredMimes.find((m) => window.MediaRecorder?.isTypeSupported(m)) || "";
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    state.mediaRecorder = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) state.audioChunks.push(e.data);
    };

    recorder.onstop = () => {
      if (state.audioChunks.length > 0) {
        const type = recorder.mimeType || "audio/webm";
        const ext = type.includes("mp4") ? "m4a" : "webm";
        const blob = new Blob(state.audioChunks, { type });
        setPendingAudio(blob, `recording-${Date.now()}.${ext}`);
      }
    };

    recorder.start(250);

    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioContextCtor) {
      state.audioCtx = new AudioContextCtor();
      const source = state.audioCtx.createMediaStreamSource(stream);
      state.analyser = state.audioCtx.createAnalyser();
      state.analyser.fftSize = 128;
      source.connect(state.analyser);
      drawLiveWaveform();
    }

    els.mainRecordBtn.classList.add("recording");
    els.pauseRecordBtn.classList.remove("hidden");
    els.cancelRecordBtn.classList.remove("hidden");
    els.recordStatusLabel.textContent = "מקליט עכשיו... לחץ לעצירה";
    els.recordTimer.textContent = "00:00";

    state.timerInterval = setInterval(() => {
      if (!state.isPaused) {
        state.recordSeconds += 1;
        els.recordTimer.textContent = formatTime(state.recordSeconds);
      }
    }, 1000);
  } catch {
    showToast("לא ניתנה הרשאת מיקרופון. אשר גישה בהגדרות הדפדפן או ייבא קובץ אודיו.");
  }
}

function stopRecording(discard) {
  state.isRecording = false;
  state.isPaused = false;
  clearInterval(state.timerInterval);
  cancelAnimationFrame(state.rafId);

  if (discard) state.audioChunks = [];
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    state.mediaRecorder.stop();
  }
  state.audioStream?.getTracks().forEach((t) => t.stop());
  state.audioCtx?.close().catch(() => {});

  els.mainRecordBtn.classList.remove("recording");
  els.pauseRecordBtn.classList.add("hidden");
  els.cancelRecordBtn.classList.add("hidden");
  els.pauseRecordBtn.textContent = "השהה";
  els.recordStatusLabel.textContent = discard ? "ההקלטה בוטלה" : "ההקלטה מוכנה לעיבוד";
  drawIdleWaveform();
}

function setPendingAudio(blob, filename) {
  state.pendingAudioBlob = blob;
  state.pendingAudioFilename = filename;
  if (state.pendingAudioUrl) URL.revokeObjectURL(state.pendingAudioUrl);
  state.pendingAudioUrl = URL.createObjectURL(blob);
  els.selectedFileLabel.textContent = `קובץ נבחר: ${filename} (${(blob.size / 1024).toFixed(0)} KB)`;
  els.processAudioBtn.disabled = false;
}

async function processAudio(forceDemo = false) {
  const notes = els.contextNotesInput.value.trim();
  const languageCodes = els.languageSelect.value;

  els.processingBox.classList.remove("hidden");
  els.processAudioBtn.disabled = true;
  els.runDemoProcessBtn.disabled = true;
  els.processingTitle.textContent = forceDemo ? "מייצר עיבוד דוגמה..." : "מעלה ומעבד את ההקלטה...";
  els.processingStep.textContent = "תמלול בעברית, הפרדת דוברים וחילוץ הסכמות";

  try {
    let newConv;
    if (!forceDemo && state.pendingAudioBlob && state.backendHealthy && state.apiKeyConfigured) {
      const form = new FormData();
      form.append("audio", state.pendingAudioBlob, state.pendingAudioFilename || "recording.webm");
      form.append("languageCodes", languageCodes);
      if (notes) form.append("contextNotes", notes);

      const res = await fetch(`${apiBase()}/api/conversations/process`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      newConv = {
        id: `conv_${Date.now()}`,
        createdAt: new Date().toISOString(),
        durationSeconds: Math.max(
          state.recordSeconds,
          Math.ceil(data.segments?.[data.segments.length - 1]?.endSeconds || 10)
        ),
        isDemo: false,
        speakers: data.speakers,
        segments: data.segments,
        analysis: data.analysis,
        chatHistory: [],
      };
    } else {
      await new Promise((r) => setTimeout(r, 900));
      newConv = buildDemoProcessedConversation(notes);
      if (!forceDemo && !state.apiKeyConfigured) {
        showToast("השרת ללא מפתח Gemini — מוצג עיבוד דוגמה");
      }
    }

    if (state.pendingAudioUrl) {
      state.audioUrlMap.set(newConv.id, state.pendingAudioUrl);
      state.pendingAudioUrl = null;
    }

    state.conversations.unshift(newConv);
    saveConversations();

    state.pendingAudioBlob = null;
    state.pendingAudioFilename = null;
    state.recordSeconds = 0;
    els.recordTimer.textContent = "00:00";
    els.contextNotesInput.value = "";
    els.selectedFileLabel.textContent = "בחר קובץ אודיו מהמכשיר";

    state.activeConversationId = newConv.id;
    state.activeDetailTab = "summary";
    switchView("detail");
  } catch (err) {
    showToast(`שגיאה בעיבוד: ${err.message}`);
  } finally {
    els.processingBox.classList.add("hidden");
    els.processAudioBtn.disabled = !state.pendingAudioBlob;
    els.runDemoProcessBtn.disabled = false;
  }
}

/* ---------------- Event Listeners & Init ---------------- */

function bindEvents() {
  els.bottomNav.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  els.backBtn.addEventListener("click", () => switchView("home"));

  els.searchInput.addEventListener("input", () => {
    state.searchQuery = els.searchInput.value;
    renderHome();
  });

  els.filterStrip.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.filter = pill.dataset.filter;
      els.filterStrip.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      renderHome();
    });
  });

  els.detailTabs.querySelectorAll(".detail-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeDetailTab = tab.dataset.tab;
      renderDetail();
    });
  });

  els.mainRecordBtn.addEventListener("click", toggleRecording);

  els.pauseRecordBtn.addEventListener("click", () => {
    if (!state.mediaRecorder) return;
    if (state.isPaused) {
      state.mediaRecorder.resume?.();
      state.isPaused = false;
      els.pauseRecordBtn.textContent = "השהה";
      els.recordStatusLabel.textContent = "מקליט עכשיו...";
    } else {
      state.mediaRecorder.pause?.();
      state.isPaused = true;
      els.pauseRecordBtn.textContent = "המשך";
      els.recordStatusLabel.textContent = "ההקלטה מושהית";
    }
  });

  els.cancelRecordBtn.addEventListener("click", () => stopRecording(true));

  els.audioFileInput.addEventListener("change", () => {
    const file = els.audioFileInput.files?.[0];
    if (file) setPendingAudio(file, file.name);
  });

  els.processAudioBtn.addEventListener("click", () => processAudio(false));
  els.runDemoProcessBtn.addEventListener("click", () => processAudio(true));

  els.saveSettingsBtn.addEventListener("click", () => {
    state.backendUrl = els.backendUrlInput.value.trim();
    localStorage.setItem(BACKEND_URL_KEY, state.backendUrl);
    checkBackendHealth(true);
  });

  els.resetDemoBtn.addEventListener("click", () => {
    state.conversations = structuredClone(INITIAL_DEMO_CONVERSATIONS);
    saveConversations();
    showToast("שיחות הדוגמה שוחזרו");
    switchView("home");
  });

  els.closeSpeakerModal.addEventListener("click", () => els.speakerModal.classList.add("hidden"));
  els.saveSpeakerBtn.addEventListener("click", saveSpeakerRename);

  els.closeActionModal.addEventListener("click", () => els.actionModal.classList.add("hidden"));
  els.copyActionBtn.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(els.actionOutputText.value).catch(() => {});
    showToast("הטקסט הועתק ללוח");
  });
  els.whatsappActionBtn.addEventListener("click", () => {
    const text = encodeURIComponent(els.actionOutputText.value);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
  });
  els.shareActionBtn.addEventListener("click", async () => {
    if (navigator.share) {
      await navigator.share({
        title: els.actionModalTitle.textContent,
        text: els.actionOutputText.value,
      }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(els.actionOutputText.value).catch(() => {});
      showToast("הטקסט הועתק לשיתוף");
    }
  });

  // PWA install prompt
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
  });

  els.installPwaBtn.addEventListener("click", async () => {
    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
    } else {
      switchView("settings");
      showToast("עקוב אחר הוראות ההתקנה ל-iPhone או Android");
    }
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

loadConversations();
bindEvents();
renderHome();
drawIdleWaveform();
checkBackendHealth(false);
