/* ==========================================================================
   Worldwide Services — Admin Dashboard Controller
   Dropdown-first manual lead entry (zero-typing), responsive mobile cards,
   XSS-safe rendering, live filtering/sorting, quick-note templates, CSV export.
   ========================================================================== */

(function () {
  "use strict";

  const DB = window.WWS_DB;
  if (!DB) return;

  const DATA = window.WWS_DATA || {};
  const CACHE_KEY = "wws_admin_leads_cache_v1";
  const STATUSES = ["New", "Contacted", "Scheduled", "Completed", "Cancelled"];
  const STATUS_ORDER = { New: 0, Contacted: 1, Scheduled: 2, Completed: 3, Cancelled: 4 };
  const PRIORITY_HUBS = ["Koramangala", "HSR Layout", "Electronic City", "Whitefield", "HBR Layout"];
  const DATE_FMT = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
  });

  const SOURCE_LABELS = {
    "phone-call": "Phone Call",
    "whatsapp": "WhatsApp",
    "walk-in": "Walk-In",
    "google-business": "Google",
    "referral": "Referral",
    "repeat-customer": "Repeat",
    "drawer-form": "Website",
    "inline-form": "Website",
    "website-form": "Website",
    "admin-manual": "Manual",
    "sample-data": "Sample"
  };

  const EXTRA_ISSUES = {
    "AMC Maintenance Plan": [
      "Annual AMC enquiry — residential",
      "Quarterly AC & appliance checkup",
      "Multi-appliance AMC quote"
    ],
    "New Appliance Enquiry": [
      "Replacement washing machine",
      "Replacement refrigerator",
      "Replacement AC (split / window)",
      "Replacement microwave / TV"
    ],
    "__default__": [
      "Inspection requested",
      "Not powering on / dead unit",
      "Service / deep cleaning",
      "Installation / uninstallation"
    ]
  };

  let leads = [];
  let statusFilter = "all";
  let editingLeadId = null;
  let hasLoadedOnce = false;
  let isSyncing = false;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  function fmtDate(iso) {
    if (!iso) return "—";
    try {
      return DATE_FMT.format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function readCache() {
    if (DB.mode === "local") return null;
    try {
      const parsed = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  function writeCache(rows) {
    if (DB.mode === "local") return;
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(rows)); } catch {}
  }
  function clearCache() {
    try { sessionStorage.removeItem(CACHE_KEY); } catch {}
  }

  function setSyncing(flag) {
    isSyncing = flag;
    const countEl = document.getElementById("row-count");
    if (countEl) countEl.classList.toggle("is-syncing", flag);
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 2500);
  }

  function cleanPhoneWa(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (digits.length === 10) return "91" + digits;
    return digits;
  }

  function sourceLabel(src) {
    if (!src) return "";
    return SOURCE_LABELS[src] || src;
  }

  /* Populate dropdowns from WWS_DATA (single source of truth!) */
  function populateLocalitySelect() {
    const sel = document.getElementById("m-locality");
    if (!sel) return;
    const parts = [`<option value="">Select area...</option>`];
    parts.push(`<optgroup label="Top Hubs">${PRIORITY_HUBS.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join("")}</optgroup>`);

    const zones = DATA.localities || {};
    Object.entries(zones).forEach(([zone, areas]) => {
      const unique = areas.filter((a) => !PRIORITY_HUBS.includes(a));
      if (!unique.length) return;
      parts.push(`<optgroup label="${esc(zone)} Bengaluru">${unique.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join("")}</optgroup>`);
    });
    parts.push(`<option value="__other__">Other / Custom Area (type)...</option>`);
    sel.innerHTML = parts.join("");
  }

  function getIssueChoices(appliance) {
    const q = String(appliance || "").toLowerCase();
    const est = DATA.estimator || {};
    if (q.includes("wash") && est.washer) return est.washer.issues.map((i) => i.label);
    if ((q.includes("fridge") || q.includes("refrigerator")) && est.fridge) return est.fridge.issues.map((i) => i.label);
    if ((q.includes("air conditioner") || q.includes("(ac)")) && est.ac) return est.ac.issues.map((i) => i.label);
    if (q.includes("microwave") && est.microwave) return est.microwave.issues.map((i) => i.label);
    if (q.includes("tv") && est.tv) return est.tv.issues.map((i) => i.label);
    if (EXTRA_ISSUES[appliance]) return EXTRA_ISSUES[appliance];
    return EXTRA_ISSUES.__default__;
  }

  function populateIssueSelect(appliance) {
    const sel = document.getElementById("m-issue");
    const custom = document.getElementById("m-issue-custom");
    if (!sel) return;
    const items = getIssueChoices(appliance);
    const opts = [`<option value="Inspection requested">Inspection requested</option>`];
    items.forEach((label) => {
      if (label !== "Inspection requested") {
        opts.push(`<option value="${esc(label)}">${esc(label)}</option>`);
      }
    });
    opts.push(`<option value="__other__">Other issue / error code (type)...</option>`);
    sel.innerHTML = opts.join("");
    if (custom) { custom.hidden = true; custom.value = ""; }
  }

  function syncLocalityFilterOptions() {
    const sel = document.getElementById("locality-filter");
    if (!sel) return;
    const current = sel.value || "all";
    const counts = new Map();
    leads.forEach((l) => {
      const area = String(l.locality || "").trim();
      if (!area) return;
      counts.set(area, (counts.get(area) || 0) + 1);
    });
    const sorted = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    sel.innerHTML =
      `<option value="all">All Areas</option>` +
      sorted.map(([area, cnt]) => `<option value="${esc(area)}">${esc(area)} (${cnt})</option>`).join("");
    if (counts.has(current)) sel.value = current;
    else sel.value = "all";
  }

  function updateKPIs() {
    const ids = ["kpi-total", "kpi-new", "kpi-scheduled", "kpi-completed"];
    if (!hasLoadedOnce) {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) { el.textContent = "—"; el.classList.add("is-loading"); }
      });
      return;
    }
    const counts = { total: leads.length, New: 0, Scheduled: 0, Completed: 0 };
    for (let i = 0; i < leads.length; i++) {
      const st = leads[i].status;
      if (st === "New" || st === "Scheduled" || st === "Completed") counts[st]++;
    }
    const map = { "kpi-total": counts.total, "kpi-new": counts.New, "kpi-scheduled": counts.Scheduled, "kpi-completed": counts.Completed };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) { el.textContent = val; el.classList.remove("is-loading"); }
    });
    document.querySelectorAll(".kpi-card[data-kpi-status]").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.kpiStatus === statusFilter);
    });
  }

  function syncFilterUI() {
    document.querySelectorAll("#status-pills .pill").forEach((p) => {
      p.setAttribute("aria-pressed", String(p.dataset.status === statusFilter));
    });
    document.querySelectorAll(".kpi-card[data-kpi-status]").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.kpiStatus === statusFilter);
    });
    const q = (document.getElementById("search-input")?.value || "").trim();
    const app = document.getElementById("appliance-filter")?.value || "all";
    const loc = document.getElementById("locality-filter")?.value || "all";
    const sort = document.getElementById("sort-select")?.value || "newest";
    const dirty = Boolean(q || app !== "all" || loc !== "all" || statusFilter !== "all" || sort !== "newest");
    const resetBtn = document.getElementById("clear-filters-btn");
    if (resetBtn) resetBtn.hidden = !dirty;
  }

  function getFilteredLeads() {
    const q = (document.getElementById("search-input")?.value || "").trim().toLowerCase();
    const app = document.getElementById("appliance-filter")?.value || "all";
    const loc = document.getElementById("locality-filter")?.value || "all";
    const sort = document.getElementById("sort-select")?.value || "newest";

    const list = leads.filter((l) => {
      const stOk = statusFilter === "all" || l.status === statusFilter;
      const appOk = app === "all" || String(l.appliance || "").toLowerCase().includes(app.toLowerCase());
      const locOk = loc === "all" || String(l.locality || "").trim().toLowerCase() === loc.toLowerCase();
      const qOk =
        !q ||
        [l.ticket_id, l.name, l.phone, l.email, l.appliance, l.issue, l.locality, l.notes, l.source]
          .some((v) => String(v || "").toLowerCase().includes(q));
      return stOk && appOk && locOk && qOk;
    });

    list.sort((a, b) => {
      if (sort === "oldest") return new Date(a.created_at) - new Date(b.created_at);
      if (sort === "status") {
        const d = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
        return d !== 0 ? d : new Date(b.created_at) - new Date(a.created_at);
      }
      if (sort === "locality") return String(a.locality || "").localeCompare(String(b.locality || ""));
      return new Date(b.created_at) - new Date(a.created_at);
    });
    return list;
  }

  function renderTable() {
    const tbody = document.getElementById("leads-tbody");
    const empty = document.getElementById("empty-state");
    const countEl = document.getElementById("row-count");
    syncFilterUI();
    if (!hasLoadedOnce) {
      if (countEl) countEl.textContent = "Loading leads";
      setSyncing(true);
      if (tbody) tbody.innerHTML = "";
      if (empty) empty.hidden = true;
      return;
    }
    const filtered = getFilteredLeads();
    if (countEl) countEl.textContent = `${filtered.length} of ${leads.length} shown`;
    setSyncing(isSyncing);

    if (!filtered.length) {
      tbody.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    tbody.innerHTML = filtered
      .map((l) => {
        const wa = cleanPhoneWa(l.phone);
        const waText = encodeURIComponent(`Hi ${l.name}, this is Worldwide Services regarding your request ${l.ticket_id} (${l.appliance}).`);
        const statusOpts = STATUSES.map(
          (st) => `<option value="${st}"${l.status === st ? " selected" : ""}>${st}</option>`
        ).join("");
        const src = sourceLabel(l.source);
        return `
        <tr data-id="${esc(l.id)}">
          <td data-col="ticket">
            <div class="ticket-id tabular">${esc(l.ticket_id || "—")}</div>
            <div class="meta-time">${esc(fmtDate(l.created_at))}</div>
            ${src ? `<span class="source-tag">${esc(src)}</span>` : ""}
          </td>
          <td data-col="customer">
            <div class="cust-name">${esc(l.name)}</div>
            ${l.email ? `<div class="cust-email">${esc(l.email)}</div>` : ""}
          </td>
          <td data-col="phone">
            <div class="phone-links">
              <a class="phone-tel" href="tel:${esc(l.phone)}">${esc(l.phone)}</a>
              ${wa ? `<a class="phone-wa" href="https://wa.me/${esc(wa)}?text=${waText}" target="_blank" rel="noopener">WhatsApp →</a>` : ""}
            </div>
          </td>
          <td data-col="appliance">
            <div style="font-weight:600;">${esc(l.appliance)}</div>
            <div class="issue-text">${esc(l.issue || "Inspection requested")}</div>
            ${l.notes ? `<div class="note-preview">Note: ${esc(l.notes)}</div>` : ""}
          </td>
          <td data-col="locality">
            <div style="font-weight:500;">${esc(l.locality)}</div>
            <div class="meta-time">${esc(l.preferred_slot || "Flexible")}</div>
          </td>
          <td data-col="status">
            <select class="status-select status-${esc(l.status || "New")}" data-action="status" aria-label="Status for ${esc(l.name)}">
              ${statusOpts}
            </select>
          </td>
          <td data-col="actions">
            <div class="row-actions">
              <a class="btn btn--wa btn--sm mobile-call-btn" href="tel:${esc(l.phone)}">Call</a>
              <button type="button" class="btn btn--outline btn--sm" data-action="note">Notes</button>
              <button type="button" class="btn btn--danger btn--sm" data-action="delete">Delete</button>
            </div>
          </td>
        </tr>`;
      })
      .join("");
  }

  async function loadLeads() {
    if (!hasLoadedOnce) {
      const cached = readCache();
      if (cached) {
        leads = cached;
        hasLoadedOnce = true;
        syncLocalityFilterOptions();
        updateKPIs();
        renderTable();
      } else {
        updateKPIs();
        renderTable();
      }
    }
    setSyncing(true);
    try {
      leads = await DB.listLeads();
      hasLoadedOnce = true;
      writeCache(leads);
      syncLocalityFilterOptions();
      updateKPIs();
      renderTable();
    } catch (err) {
      if (err.message === "AUTH_REQUIRED") {
        clearCache();
        leads = [];
        hasLoadedOnce = false;
        showAuth();
      } else {
        showToast(err.message || "Failed to load leads.");
      }
    } finally {
      setSyncing(false);
    }
  }

  function showAuth() {
    document.getElementById("dashboard-shell").hidden = true;
    document.getElementById("auth-screen").hidden = false;
  }

  function showDashboard() {
    document.getElementById("auth-screen").hidden = true;
    document.getElementById("dashboard-shell").hidden = false;

    const pill = document.getElementById("mode-pill");
    const notice = document.getElementById("local-notice");
    const signout = document.getElementById("signout-btn");
    const changePwBtn = document.getElementById("change-pw-btn");

    if (DB.mode === "local") {
      pill.textContent = "Local Preview";
      pill.classList.remove("mode-pill--live");
      notice.hidden = false;
      signout.hidden = true;
      if (changePwBtn) changePwBtn.hidden = true;
    } else {
      pill.textContent = "Turso Live";
      pill.classList.add("mode-pill--live");
      notice.hidden = true;
      signout.hidden = false;
      if (changePwBtn) changePwBtn.hidden = false;
    }
    loadLeads();
  }

  /* CSV Export with Excel formula-injection safety */
  function csvCell(v) {
    let s = String(v ?? "").replace(/\r?\n/g, " ");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  }

  function exportCsv() {
    const rows = getFilteredLeads();
    if (!rows.length) { showToast("No rows to export."); return; }
    const header = ["Ticket ID", "Submitted At", "Name", "Phone", "Email", "Appliance", "Issue", "Locality", "Preferred Slot", "Source", "Status", "Notes"];
    const lines = [header.map(csvCell).join(",")];
    rows.forEach((l) => {
      lines.push([l.ticket_id, l.created_at, l.name, l.phone, l.email, l.appliance, l.issue, l.locality, l.preferred_slot, l.source, l.status, l.notes].map(csvCell).join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wws-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} row${rows.length === 1 ? "" : "s"} to CSV.`);
  }

  document.addEventListener("DOMContentLoaded", async () => {
    populateLocalitySelect();
    populateIssueSelect("");

    if (DB.mode === "local") DB.seedDemoIfEmpty();

    let authView = "login"; // "setup" | "login" | "reset-code" | "reset-password" | "reset-success"
    let authStatus = { initialized: true, allowedEmail: DB.allowedAdminEmail, setupKeyRequired: false, resetEmailEnabled: false, resetKeyEnabled: false };
    let verifiedResetToken = "";
    let verifiedRecoveryKey = "";
    let expiryTimer = null;
    let resendTimer = null;
    let resetCodeExpiresAt = 0;
    const OTP_TOTAL_MS = 10 * 60 * 1000;

    const EYE_OPEN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const EYE_OFF_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.4 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.4 10.4 0 0 1 12 4c6.4 0 10 7 10 7a21.8 21.8 0 0 1-3.17 4.49"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;

    /* Initialize eye toggle icons on every password field */
    document.querySelectorAll(".pw-toggle[data-pw-toggle]").forEach((btn) => {
      btn.innerHTML = EYE_OPEN_SVG;
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.pwToggle);
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.setAttribute("aria-pressed", String(show));
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
        btn.innerHTML = show ? EYE_OFF_SVG : EYE_OPEN_SVG;
      });
    });

    const authHeading = document.getElementById("auth-heading");
    const authSub = document.getElementById("auth-sub");
    const emailField = document.getElementById("email-field");
    const setupKeyField = document.getElementById("setup-key-field");
    const resetFlow = document.getElementById("reset-flow");
    const resetStepCode = document.getElementById("reset-step-code");
    const verifiedPill = document.getElementById("verified-pill");
    const verifiedPillText = document.getElementById("verified-pill-text");
    const resetSuccess = document.getElementById("reset-success");
    const stepper1 = document.getElementById("stepper-1");
    const stepper2 = document.getElementById("stepper-2");
    const stepperFill = document.getElementById("stepper-fill");
    const otpStatus = document.getElementById("otp-status");
    const otpSpinner = document.getElementById("otp-spinner");
    const otpStatusText = document.getElementById("otp-status-text");
    const otpGroup = document.getElementById("otp-group");
    const otpInputs = [...document.querySelectorAll(".otp-digit")];
    const otpHidden = document.getElementById("auth-reset-code");
    const otpExpiryEl = document.getElementById("otp-expiry");
    const otpProgressFill = document.getElementById("otp-progress-fill");
    const resendBtn = document.getElementById("resend-code-btn");
    const verifyCodeBtn = document.getElementById("verify-code-btn");
    const pwField = document.getElementById("password-field");
    const confirmField = document.getElementById("confirm-field");
    const pwLabel = document.getElementById("password-label");
    const pwInput = document.getElementById("auth-password");
    const confirmInput = document.getElementById("auth-confirm");
    const pwStrength = document.getElementById("pw-strength");
    const pwStrengthLabel = document.getElementById("pw-strength-label");
    const pwStrengthBars = [...document.querySelectorAll("#pw-strength .pw-strength-bars span")];
    const pwMatchHint = document.getElementById("pw-match-hint");
    const emailInput = document.getElementById("auth-email");
    const submitBtn = document.getElementById("auth-submit-btn");
    const toggleResetBtn = document.getElementById("toggle-reset-btn");
    const errBox = document.getElementById("auth-error");
    const infoBox = document.getElementById("auth-info");

    function clearResetTimers() {
      clearInterval(expiryTimer);
      clearInterval(resendTimer);
      expiryTimer = null;
      resendTimer = null;
    }

    function setOtpStatus(text, { loading = false, error = false } = {}) {
      if (otpStatusText) otpStatusText.textContent = text;
      if (otpSpinner) otpSpinner.hidden = !loading;
      if (otpStatus) otpStatus.classList.toggle("is-error", error);
    }

    function startExpiryTimer(expiresAt) {
      clearInterval(expiryTimer);
      resetCodeExpiresAt = expiresAt || Date.now() + OTP_TOTAL_MS;
      const tick = () => {
        const leftMs = Math.max(0, resetCodeExpiresAt - Date.now());
        const totalSec = Math.ceil(leftMs / 1000);
        const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
        const ss = String(totalSec % 60).padStart(2, "0");
        if (otpExpiryEl) {
          otpExpiryEl.textContent = leftMs > 0 ? `Valid for ${mm}:${ss}` : "Code expired — resend below";
          otpExpiryEl.classList.toggle("is-expired", leftMs <= 0);
        }
        if (otpProgressFill) {
          otpProgressFill.style.transform = `scaleX(${Math.min(1, leftMs / OTP_TOTAL_MS).toFixed(4)})`;
        }
        if (leftMs <= 0) clearInterval(expiryTimer);
      };
      tick();
      expiryTimer = setInterval(tick, 1000);
    }

    function startResendCooldown(seconds = 45) {
      clearInterval(resendTimer);
      let left = seconds;
      if (!resendBtn) return;
      const tick = () => {
        if (left > 0) {
          resendBtn.disabled = true;
          resendBtn.textContent = `Resend in ${left}s`;
          left -= 1;
        } else {
          resendBtn.disabled = false;
          resendBtn.textContent = "Resend Code";
          clearInterval(resendTimer);
        }
      };
      tick();
      resendTimer = setInterval(tick, 1000);
    }

    function getOtpValue() {
      const code = otpInputs.map((i) => i.value.replace(/\D/g, "")).join("");
      if (otpHidden) otpHidden.value = code;
      return code;
    }

    function clearOtpInputs() {
      otpInputs.forEach((i) => { i.value = ""; i.classList.remove("is-filled"); });
      if (otpHidden) otpHidden.value = "";
    }

    function shakeOtp() {
      if (!otpGroup) return;
      otpGroup.classList.remove("is-shake");
      void otpGroup.offsetWidth;
      otpGroup.classList.add("is-shake");
    }

    async function sendResetOtp() {
      errBox.hidden = true;
      infoBox.hidden = true;
      setOtpStatus(`Sending 6-digit code to ${DB.allowedAdminEmail}…`, { loading: true });
      if (resendBtn) resendBtn.disabled = true;
      try {
        const res = await DB.requestPasswordReset(emailInput.value || DB.allowedAdminEmail);
        setOtpStatus("Code sent! Check your inbox and enter the 6 digits below.");
        startExpiryTimer(res.expiresAt || Date.now() + OTP_TOTAL_MS);
        startResendCooldown(res.cooldownSeconds || 45);
        clearOtpInputs();
        otpInputs[0]?.focus();
      } catch (err) {
        setOtpStatus(err.message || "Could not send code. Check email settings or use recovery key.", { error: true });
        startResendCooldown(15);
      }
    }

    function updatePasswordStrength() {
      if (!pwStrength || authView === "login") return;
      const val = pwInput.value || "";
      let score = 0;
      if (val.length >= 6) score++;
      if (val.length >= 10) score++;
      if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
      if (/\d/.test(val) || /[^A-Za-z0-9]/.test(val)) score++;
      const colors = ["#d95829", "#d97706", "#0284c7", "#15756f"];
      const labels = ["Weak", "Fair", "Good", "Strong"];
      pwStrengthBars.forEach((bar, i) => {
        bar.style.backgroundColor = val && i < score ? colors[Math.max(0, score - 1)] : "var(--line)";
      });
      if (pwStrengthLabel) {
        pwStrengthLabel.textContent = val ? labels[Math.max(0, score - 1)] : "";
        pwStrengthLabel.style.color = val ? colors[Math.max(0, score - 1)] : "var(--ink-subtle)";
      }
      if (pwMatchHint && !confirmField.hidden) {
        const cv = confirmInput.value || "";
        if (!cv) { pwMatchHint.hidden = true; return; }
        const ok = cv === val && val.length >= 6;
        pwMatchHint.hidden = false;
        pwMatchHint.textContent = ok ? "Passwords match ✓" : "Passwords do not match";
        pwMatchHint.className = `pw-match-hint ${ok ? "is-ok" : "is-bad"}`;
      }
    }
    pwInput?.addEventListener("input", updatePasswordStrength);
    confirmInput?.addEventListener("input", updatePasswordStrength);

    function renderAuthView(view) {
      authView = view;
      errBox.hidden = true;
      infoBox.hidden = true;
      if (emailInput) emailInput.value = authStatus.allowedEmail || DB.allowedAdminEmail;

      if (view !== "reset-code") {
        // Keep timers clean when leaving reset flow
        if (view === "login" || view === "setup") clearResetTimers();
      }

      if (view === "setup") {
        authHeading.textContent = "Create Admin Password";
        authSub.innerHTML = `First-time setup locked exclusively to <strong>${esc(DB.allowedAdminEmail)}</strong>.`;
        emailField.hidden = false;
        setupKeyField.hidden = !authStatus.setupKeyRequired;
        resetFlow.hidden = true;
        pwField.hidden = false;
        pwInput.required = true;
        confirmField.hidden = false;
        confirmInput.required = true;
        pwStrength.hidden = false;
        pwLabel.textContent = "New Password (min 6 chars)";
        pwInput.autocomplete = "new-password";
        submitBtn.hidden = false;
        submitBtn.textContent = "Create Account & Enter";
        toggleResetBtn.hidden = true;
        updatePasswordStrength();
      } else if (view === "reset-code") {
        verifiedResetToken = "";
        verifiedRecoveryKey = "";
        authHeading.textContent = "Reset Admin Password";
        authSub.innerHTML = `We auto-send a 6-digit code to <strong>${esc(DB.allowedAdminEmail)}</strong> (valid 10 min).`;
        emailField.hidden = true;
        setupKeyField.hidden = true;
        resetFlow.hidden = false;
        resetStepCode.hidden = false;
        verifiedPill.hidden = true;
        resetSuccess.hidden = true;
        pwField.hidden = true;
        pwInput.required = false;
        confirmField.hidden = true;
        confirmInput.required = false;
        pwStrength.hidden = true;
        submitBtn.hidden = true;
        stepper1.className = "stepper-item is-active";
        stepper1.querySelector(".stepper-dot").textContent = "1";
        stepper2.className = "stepper-item";
        stepperFill.className = "stepper-fill is-half";
        toggleResetBtn.hidden = false;
        toggleResetBtn.textContent = "← Back to Sign In";
        sendResetOtp();
      } else if (view === "reset-password") {
        clearResetTimers();
        authHeading.textContent = "Set New Password";
        authSub.innerHTML = `Choose a strong new password for <strong>${esc(DB.allowedAdminEmail)}</strong>.`;
        emailField.hidden = true;
        setupKeyField.hidden = true;
        resetFlow.hidden = false;
        resetStepCode.hidden = true;
        verifiedPill.hidden = false;
        verifiedPillText.textContent = verifiedRecoveryKey
          ? "Recovery key ready — set your new password"
          : "Code verified — set your new password";
        resetSuccess.hidden = true;
        stepper1.className = "stepper-item is-done";
        stepper1.querySelector(".stepper-dot").textContent = "✓";
        stepper2.className = "stepper-item is-active";
        stepperFill.className = "stepper-fill is-full";
        pwField.hidden = false;
        pwField.classList.remove("step-animate-in");
        void pwField.offsetWidth;
        pwField.classList.add("step-animate-in");
        pwInput.value = "";
        confirmInput.value = "";
        pwInput.required = true;
        confirmField.hidden = false;
        confirmField.classList.add("step-animate-in");
        confirmInput.required = true;
        pwStrength.hidden = false;
        if (pwMatchHint) pwMatchHint.hidden = true;
        pwLabel.textContent = "New Password (min 6 chars)";
        pwInput.autocomplete = "new-password";
        submitBtn.hidden = false;
        submitBtn.textContent = "Save New Password & Sign In";
        toggleResetBtn.hidden = false;
        toggleResetBtn.textContent = "← Start Over / Sign In";
        updatePasswordStrength();
        setTimeout(() => pwInput.focus(), 60);
      } else if (view === "reset-success") {
        clearResetTimers();
        authHeading.textContent = "All Set!";
        authSub.textContent = "Your password has been updated securely.";
        emailField.hidden = true;
        setupKeyField.hidden = true;
        resetFlow.hidden = false;
        resetStepCode.hidden = true;
        verifiedPill.hidden = true;
        resetSuccess.hidden = false;
        stepper1.className = "stepper-item is-done";
        stepper1.querySelector(".stepper-dot").textContent = "✓";
        stepper2.className = "stepper-item is-done";
        stepper2.querySelector(".stepper-dot").textContent = "✓";
        stepperFill.className = "stepper-fill is-full";
        pwField.hidden = true;
        confirmField.hidden = true;
        pwStrength.hidden = true;
        submitBtn.hidden = true;
        toggleResetBtn.hidden = true;
      } else {
        authHeading.textContent = "Admin Sign In";
        authSub.innerHTML = `Single-account access locked exclusively to <strong>${esc(DB.allowedAdminEmail)}</strong>.`;
        emailField.hidden = false;
        setupKeyField.hidden = true;
        resetFlow.hidden = true;
        pwField.hidden = false;
        pwInput.required = true;
        confirmField.hidden = true;
        confirmInput.required = false;
        pwStrength.hidden = true;
        pwLabel.textContent = "Password";
        pwInput.autocomplete = "current-password";
        submitBtn.hidden = false;
        submitBtn.textContent = "Sign In";
        toggleResetBtn.hidden = false;
        toggleResetBtn.textContent = "Forgot / Recreate Password?";
      }
    }

    if (DB.requiresAuth()) {
      // Fast path: if already signed in, open dashboard & fetch leads immediately
      // without blocking on an extra /api/auth/status round-trip!
      if (DB.getSession()) {
        showDashboard();
      } else {
        let connectError = "";
        try {
          authStatus = await DB.getAuthStatus();
        } catch (err) {
          connectError = err.message || "Could not connect to Turso API backend.";
        }
        showAuth();
        renderAuthView(!authStatus.initialized ? "setup" : "login");
        if (connectError && errBox) {
          errBox.textContent = connectError;
          errBox.hidden = false;
        }
      }
    } else {
      showDashboard();
    }

    toggleResetBtn?.addEventListener("click", () => {
      const inReset = authView.startsWith("reset");
      renderAuthView(inReset ? "login" : "reset-code");
    });

    resendBtn?.addEventListener("click", () => {
      if (resendBtn.disabled) return;
      sendResetOtp();
    });

    async function handleVerifyCode() {
      const code = getOtpValue();
      errBox.hidden = true;
      if (code.length !== 6) {
        errBox.textContent = "Please enter all 6 digits from the email.";
        errBox.hidden = false;
        shakeOtp();
        return;
      }
      const orig = verifyCodeBtn.textContent;
      verifyCodeBtn.disabled = true;
      verifyCodeBtn.textContent = "Verifying…";
      try {
        const res = await DB.verifyResetCode(emailInput.value || DB.allowedAdminEmail, code);
        verifiedResetToken = res.resetToken;
        verifiedRecoveryKey = "";
        renderAuthView("reset-password");
      } catch (err) {
        errBox.textContent = err.message || "Incorrect or expired code.";
        errBox.hidden = false;
        shakeOtp();
        otpInputs.forEach((i) => i.select());
      } finally {
        verifyCodeBtn.disabled = false;
        verifyCodeBtn.textContent = orig;
      }
    }

    verifyCodeBtn?.addEventListener("click", handleVerifyCode);

    document.getElementById("use-key-btn")?.addEventListener("click", () => {
      const k = (document.getElementById("auth-reset-key")?.value || "").trim();
      errBox.hidden = true;
      if (!k) {
        errBox.textContent = "Enter your server ADMIN_RESET_KEY first.";
        errBox.hidden = false;
        return;
      }
      verifiedRecoveryKey = k;
      verifiedResetToken = "";
      renderAuthView("reset-password");
    });

    /* 6-Box OTP Keyboard + Paste + Auto-Verify */
    otpInputs.forEach((inp, idx) => {
      inp.addEventListener("input", () => {
        const clean = inp.value.replace(/\D/g, "");
        if (clean.length > 1) {
          clean.slice(0, 6).split("").forEach((ch, ci) => {
            if (otpInputs[ci]) { otpInputs[ci].value = ch; otpInputs[ci].classList.add("is-filled"); }
          });
          otpInputs[Math.min(clean.length, 5)]?.focus();
        } else {
          inp.value = clean;
          inp.classList.toggle("is-filled", Boolean(clean));
          if (clean && idx < otpInputs.length - 1) otpInputs[idx + 1].focus();
        }
        if (getOtpValue().length === 6) handleVerifyCode();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !inp.value && idx > 0) {
          otpInputs[idx - 1].value = "";
          otpInputs[idx - 1].classList.remove("is-filled");
          otpInputs[idx - 1].focus();
        } else if (e.key === "ArrowLeft" && idx > 0) {
          otpInputs[idx - 1].focus();
        } else if (e.key === "ArrowRight" && idx < otpInputs.length - 1) {
          otpInputs[idx + 1].focus();
        } else if (e.key === "Enter") {
          e.preventDefault();
          handleVerifyCode();
        }
      });
      inp.addEventListener("paste", (e) => {
        const txt = (e.clipboardData || window.clipboardData)?.getData("text") || "";
        const digits = txt.replace(/\D/g, "").slice(0, 6);
        if (!digits) return;
        e.preventDefault();
        digits.split("").forEach((ch, ci) => {
          if (otpInputs[ci]) { otpInputs[ci].value = ch; otpInputs[ci].classList.add("is-filled"); }
        });
        otpInputs[Math.min(digits.length - 1, 5)]?.focus();
        if (digits.length === 6) handleVerifyCode();
      });
    });

    /* Unified Auth Form (Setup / Login / Reset Step 2) */
    document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (authView === "reset-code") {
        handleVerifyCode();
        return;
      }
      errBox.hidden = true;
      infoBox.hidden = true;
      const email = emailInput.value.trim();
      const pw = pwInput.value;
      const orig = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Please wait…";

      try {
        if (authView === "setup") {
          if (pw !== confirmInput.value) throw new Error("Passwords do not match.");
          await DB.setupAdmin({
            email,
            password: pw,
            setupKey: document.getElementById("auth-setup-key")?.value || ""
          });
          showDashboard();
          showToast("Admin account created in Turso.");
        } else if (authView === "reset-password") {
          if (pw !== confirmInput.value) throw new Error("Passwords do not match.");
          await DB.resetPassword({
            email,
            resetToken: verifiedResetToken || undefined,
            resetKey: verifiedRecoveryKey || undefined,
            newPassword: pw
          });
          verifiedResetToken = "";
          verifiedRecoveryKey = "";
          renderAuthView("reset-success");
          setTimeout(() => {
            showDashboard();
            showToast("Password updated & signed in.");
          }, 950);
        } else {
          await DB.signIn(email, pw);
          showDashboard();
        }
      } catch (err) {
        errBox.textContent = err.message || "Authentication failed.";
        errBox.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = orig;
      }
    });

    /* Modal Backdrop Click + Escape Key Support */
    function bindBackdropClose(modal, closeFn) {
      if (!modal) return;
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeFn();
      });
    }

    /* Change Password Modal (Logged In) */
    const pwModal = document.getElementById("pw-modal");
    const closePw = () => { pwModal.hidden = true; document.getElementById("pw-error").hidden = true; document.getElementById("pw-form").reset(); };
    document.getElementById("change-pw-btn")?.addEventListener("click", () => { pwModal.hidden = false; document.getElementById("pw-current").focus(); });
    document.getElementById("pw-close-btn")?.addEventListener("click", closePw);
    document.getElementById("pw-cancel-btn")?.addEventListener("click", closePw);
    bindBackdropClose(pwModal, closePw);
    document.getElementById("pw-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pErr = document.getElementById("pw-error");
      pErr.hidden = true;
      const cur = document.getElementById("pw-current").value;
      const nw = document.getElementById("pw-new").value;
      const cf = document.getElementById("pw-confirm").value;
      if (nw !== cf) { pErr.textContent = "New passwords do not match."; pErr.hidden = false; return; }
      try {
        await DB.changePassword(cur, nw);
        closePw();
        showToast("Admin password updated.");
      } catch (err) {
        pErr.textContent = err.message || "Could not update password.";
        pErr.hidden = false;
      }
    });

    document.getElementById("signout-btn")?.addEventListener("click", () => {
      clearCache();
      leads = [];
      hasLoadedOnce = false;
      DB.signOut();
      showAuth();
    });

    /* Filters, Sorting, KPI Quick Filters & Actions */
    let searchTimer = null;
    document.getElementById("search-input")?.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(renderTable, 120);
    });
    document.getElementById("appliance-filter")?.addEventListener("change", renderTable);
    document.getElementById("locality-filter")?.addEventListener("change", renderTable);
    document.getElementById("sort-select")?.addEventListener("change", renderTable);
    document.getElementById("export-csv-btn")?.addEventListener("click", exportCsv);

    const doRefresh = () => { loadLeads(); showToast("Refreshed."); };
    document.getElementById("refresh-btn")?.addEventListener("click", doRefresh);
    document.getElementById("dock-refresh-btn")?.addEventListener("click", doRefresh);

    document.getElementById("clear-filters-btn")?.addEventListener("click", () => {
      const s = document.getElementById("search-input");
      const a = document.getElementById("appliance-filter");
      const l = document.getElementById("locality-filter");
      const o = document.getElementById("sort-select");
      if (s) s.value = "";
      if (a) a.value = "all";
      if (l) l.value = "all";
      if (o) o.value = "newest";
      statusFilter = "all";
      renderTable();
    });

    document.getElementById("status-pills")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      statusFilter = btn.dataset.status;
      renderTable();
    });

    document.querySelectorAll(".kpi-card[data-kpi-status]").forEach((card) => {
      card.addEventListener("click", () => {
        statusFilter = card.dataset.kpiStatus || "all";
        renderTable();
      });
    });

    document.getElementById("clear-samples-btn")?.addEventListener("click", async () => {
      const samples = leads.filter((l) => l.source === "sample-data");
      if (!samples.length) { showToast("No sample rows left."); return; }
      for (const s of samples) await DB.deleteLead(s.id);
      await loadLeads();
      showToast(`Removed ${samples.length} sample row(s).`);
    });

    /* Inline Table / Card Actions (optimistic instant UI!) */
    const tbody = document.getElementById("leads-tbody");
    tbody?.addEventListener("change", async (e) => {
      const sel = e.target.closest('[data-action="status"]');
      if (!sel) return;
      const tr = sel.closest("tr");
      const id = tr.dataset.id;
      const status = sel.value;
      const item = leads.find((l) => l.id === id);
      const prevStatus = item?.status || "New";
      if (item) item.status = status;
      sel.className = `status-select status-${status}`;
      updateKPIs();
      writeCache(leads);
      try {
        await DB.updateLead(id, { status });
        showToast(`Status updated to ${status}.`);
      } catch (err) {
        if (item) item.status = prevStatus;
        sel.value = prevStatus;
        sel.className = `status-select status-${prevStatus}`;
        updateKPIs();
        writeCache(leads);
        showToast(err.message || "Update failed.");
      }
    });

    tbody?.addEventListener("click", async (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const tr = btn.closest("tr");
      const id = tr.dataset.id;
      const lead = leads.find((l) => l.id === id);
      if (!lead) return;

      if (btn.dataset.action === "delete") {
        if (!confirm(`Delete request ${lead.ticket_id} from ${lead.name}?`)) return;
        const prevLeads = leads.slice();
        leads = leads.filter((l) => l.id !== id);
        syncLocalityFilterOptions();
        updateKPIs();
        renderTable();
        writeCache(leads);
        try {
          await DB.deleteLead(id);
          showToast("Lead deleted.");
        } catch (err) {
          leads = prevLeads;
          syncLocalityFilterOptions();
          updateKPIs();
          renderTable();
          writeCache(leads);
          showToast(err.message || "Delete failed.");
        }
      }

      if (btn.dataset.action === "note") {
        editingLeadId = id;
        document.getElementById("note-modal-title").textContent = `Update — ${lead.ticket_id}`;
        document.getElementById("note-meta").textContent = `${lead.name} · ${lead.phone} · ${lead.appliance} (${lead.locality})`;
        document.getElementById("note-status").value = lead.status || "New";
        document.getElementById("note-preset").value = "";
        document.getElementById("note-textarea").value = lead.notes || "";
        document.getElementById("note-modal").hidden = false;
      }
    });

    /* Notes / Status Quick-Edit Modal */
    const noteModal = document.getElementById("note-modal");
    const closeNote = () => { noteModal.hidden = true; editingLeadId = null; };
    document.getElementById("note-close-btn")?.addEventListener("click", closeNote);
    document.getElementById("note-cancel-btn")?.addEventListener("click", closeNote);
    bindBackdropClose(noteModal, closeNote);

    document.getElementById("note-preset")?.addEventListener("change", (e) => {
      const tpl = e.target.value;
      if (!tpl) return;
      const ta = document.getElementById("note-textarea");
      if (ta) {
        const cur = ta.value.trim();
        ta.value = cur ? `${cur}\n${tpl}` : tpl;
      }
      e.target.value = "";
    });

    document.getElementById("note-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!editingLeadId) return;
      const notes = document.getElementById("note-textarea").value.trim().slice(0, 1000);
      const status = document.getElementById("note-status").value;
      const saveBtn = document.getElementById("note-save-btn");
      const orig = saveBtn.textContent;
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";
      try {
        await DB.updateLead(editingLeadId, { status, notes });
        const item = leads.find((l) => l.id === editingLeadId);
        if (item) { item.notes = notes; item.status = status; }
        writeCache(leads);
        closeNote();
        updateKPIs();
        renderTable();
        showToast("Lead updated.");
      } catch (err) {
        showToast(err.message || "Could not update lead.");
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = orig;
      }
    });

    /* Add Manual Lead Modal (Dropdown-First, Minimal Typing) */
    const addModal = document.getElementById("add-modal");
    const addForm = document.getElementById("add-form");
    const addError = document.getElementById("add-error");
    const mAppliance = document.getElementById("m-appliance");
    const mApplianceCustom = document.getElementById("m-appliance-custom");
    const mLocality = document.getElementById("m-locality");
    const mLocalityCustom = document.getElementById("m-locality-custom");
    const mIssue = document.getElementById("m-issue");
    const mIssueCustom = document.getElementById("m-issue-custom");
    const mNotePreset = document.getElementById("m-note-preset");
    const mNoteCustomWrap = document.getElementById("m-note-custom-wrap");
    const mNoteCustom = document.getElementById("m-note-custom");

    function resetAddFormUI() {
      addForm.reset();
      if (addError) { addError.hidden = true; addError.textContent = ""; }
      mApplianceCustom.hidden = true; mApplianceCustom.required = false;
      mLocalityCustom.hidden = true; mLocalityCustom.required = false;
      populateIssueSelect("");
      mNoteCustomWrap.hidden = true;
      document.getElementById("m-slot").value = "Same Day — Next Available";
      document.getElementById("m-source").value = "phone-call";
      document.getElementById("m-status").value = "New";
    }

    const openAdd = () => {
      resetAddFormUI();
      addModal.hidden = false;
      // Avoid jarring mobile keyboard pop-up before seeing the dropdown layout
      if (window.innerWidth > 760) {
        setTimeout(() => document.getElementById("m-name")?.focus(), 40);
      }
    };
    const closeAdd = () => { addModal.hidden = true; };

    ["add-lead-btn", "add-lead-btn-mobile", "dock-add-btn"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", openAdd);
    });
    document.getElementById("add-close-btn")?.addEventListener("click", closeAdd);
    document.getElementById("add-cancel-btn")?.addEventListener("click", closeAdd);
    bindBackdropClose(addModal, closeAdd);

    mAppliance?.addEventListener("change", () => {
      const isOther = mAppliance.value === "__other__";
      mApplianceCustom.hidden = !isOther;
      mApplianceCustom.required = isOther;
      if (isOther) mApplianceCustom.focus();
      populateIssueSelect(isOther ? "" : mAppliance.value);
    });

    mLocality?.addEventListener("change", () => {
      const isOther = mLocality.value === "__other__";
      mLocalityCustom.hidden = !isOther;
      mLocalityCustom.required = isOther;
      if (isOther) mLocalityCustom.focus();
    });

    mIssue?.addEventListener("change", () => {
      const isOther = mIssue.value === "__other__";
      mIssueCustom.hidden = !isOther;
      if (isOther) mIssueCustom.focus();
    });

    mNotePreset?.addEventListener("change", () => {
      const isOther = mNotePreset.value === "__other__";
      mNoteCustomWrap.hidden = !isOther;
      if (isOther) mNoteCustom?.focus();
    });

    addForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (addError) addError.hidden = true;

      const appliance = mAppliance.value === "__other__" ? mApplianceCustom.value.trim() : mAppliance.value;
      const locality = mLocality.value === "__other__" ? mLocalityCustom.value.trim() : mLocality.value;
      const issue = mIssue.value === "__other__" ? (mIssueCustom.value.trim() || "Inspection requested") : mIssue.value;
      const status = document.getElementById("m-status").value || "New";
      const note = mNotePreset.value === "__other__" ? mNoteCustom.value.trim() : mNotePreset.value;
      const submitBtnEl = document.getElementById("add-submit-btn");

      const showErr = (msg) => {
        if (addError) { addError.textContent = msg; addError.hidden = false; }
        else showToast(msg);
      };

      if (!appliance) { showErr("Please select or enter an appliance."); return; }
      if (!locality) { showErr("Please select or enter a Bengaluru area."); return; }

      const orig = submitBtnEl.textContent;
      submitBtnEl.disabled = true;
      submitBtnEl.textContent = "Saving...";
      try {
        const created = await DB.createLead({
          name: document.getElementById("m-name").value,
          phone: document.getElementById("m-phone").value,
          appliance,
          locality,
          issue,
          preferred_slot: document.getElementById("m-slot").value,
          source: document.getElementById("m-source").value
        });
        if (created?.id && (status !== "New" || note)) {
          const patch = {};
          if (status !== "New") patch.status = status;
          if (note) patch.notes = note;
          await DB.updateLead(created.id, patch);
          Object.assign(created, patch);
        }
        // Instant local prepend — avoids an extra full GET /api/leads round-trip!
        if (created?.id && !leads.some((l) => l.id === created.id)) {
          leads.unshift({
            ...created,
            phone: created.phone || document.getElementById("m-phone").value.trim(),
            name: created.name || document.getElementById("m-name").value.trim(),
            issue: created.issue || issue,
            source: created.source || document.getElementById("m-source").value,
            status: created.status || status,
            notes: created.notes || note || "",
            created_at: created.created_at || new Date().toISOString()
          });
          hasLoadedOnce = true;
          writeCache(leads);
          syncLocalityFilterOptions();
          updateKPIs();
          renderTable();
        } else {
          await loadLeads();
        }
        closeAdd();
        showToast(`Lead saved${created?.ticket_id ? " · " + created.ticket_id : ""}.`);
      } catch (err) {
        showErr(err.message || "Could not add lead.");
      } finally {
        submitBtnEl.disabled = false;
        submitBtnEl.textContent = orig;
      }
    });

    /* Close topmost open modal on Escape */
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (addModal && !addModal.hidden) closeAdd();
      else if (noteModal && !noteModal.hidden) closeNote();
      else if (pwModal && !pwModal.hidden) closePw();
    });

    /* Instant cross-tab live sync in local mode */
    if (DB.mode === "local") {
      window.addEventListener("storage", (e) => {
        if (e.key === DB.storageKey) {
          loadLeads();
          showToast("New customer request received!");
        }
      });
    }
  });
})();
