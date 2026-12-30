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

    let authView = "login"; // "setup" | "login" | "reset"
    let authStatus = { initialized: true, allowedEmail: DB.allowedAdminEmail, setupKeyRequired: false, resetEmailEnabled: false, resetKeyEnabled: false };

    const authHeading = document.getElementById("auth-heading");
    const authSub = document.getElementById("auth-sub");
    const setupKeyField = document.getElementById("setup-key-field");
    const resetFields = document.getElementById("reset-fields");
    const confirmField = document.getElementById("confirm-field");
    const pwLabel = document.getElementById("password-label");
    const pwInput = document.getElementById("auth-password");
    const confirmInput = document.getElementById("auth-confirm");
    const emailInput = document.getElementById("auth-email");
    const submitBtn = document.getElementById("auth-submit-btn");
    const toggleResetBtn = document.getElementById("toggle-reset-btn");
    const errBox = document.getElementById("auth-error");
    const infoBox = document.getElementById("auth-info");

    function renderAuthView(view) {
      authView = view;
      errBox.hidden = true;
      infoBox.hidden = true;
      if (emailInput) emailInput.value = authStatus.allowedEmail || DB.allowedAdminEmail;

      if (view === "setup") {
        authHeading.textContent = "Create Admin Password";
        authSub.innerHTML = `First-time setup locked exclusively to <strong>${esc(DB.allowedAdminEmail)}</strong>.`;
        setupKeyField.hidden = !authStatus.setupKeyRequired;
        resetFields.hidden = true;
        confirmField.hidden = false;
        confirmInput.required = true;
        pwLabel.textContent = "New Password (min 6 chars)";
        pwInput.autocomplete = "new-password";
        submitBtn.textContent = "Create Account & Enter";
        toggleResetBtn.hidden = true;
      } else if (view === "reset") {
        authHeading.textContent = "Recreate Admin Password";
        authSub.innerHTML = `Reset strictly for <strong>${esc(DB.allowedAdminEmail)}</strong> using a 6-digit email code or server recovery key.`;
        setupKeyField.hidden = true;
        resetFields.hidden = false;
        confirmField.hidden = false;
        confirmInput.required = true;
        pwLabel.textContent = "New Password (min 6 chars)";
        pwInput.autocomplete = "new-password";
        submitBtn.textContent = "Save New Password & Sign In";
        toggleResetBtn.hidden = false;
        toggleResetBtn.textContent = "← Back to Sign In";
      } else {
        authHeading.textContent = "Admin Sign In";
        authSub.innerHTML = `Single-account access locked exclusively to <strong>${esc(DB.allowedAdminEmail)}</strong>.`;
        setupKeyField.hidden = true;
        resetFields.hidden = true;
        confirmField.hidden = true;
        confirmInput.required = false;
        pwLabel.textContent = "Password";
        pwInput.autocomplete = "current-password";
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
      renderAuthView(authView === "reset" ? "login" : "reset");
    });

    document.getElementById("send-code-btn")?.addEventListener("click", async () => {
      errBox.hidden = true;
      infoBox.hidden = true;
      try {
        const res = await DB.requestPasswordReset(emailInput.value);
        infoBox.textContent = res.message || `6-digit reset code sent to ${DB.allowedAdminEmail}.`;
        infoBox.hidden = false;
      } catch (err) {
        errBox.textContent = err.message || "Could not send reset code.";
        errBox.hidden = false;
      }
    });

    /* Unified Auth Form (Setup / Login / Reset) */
    document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox.hidden = true;
      infoBox.hidden = true;
      const email = emailInput.value.trim();
      const pw = pwInput.value;
      const orig = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Please wait...";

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
        } else if (authView === "reset") {
          if (pw !== confirmInput.value) throw new Error("Passwords do not match.");
          await DB.resetPassword({
            email,
            code: document.getElementById("auth-reset-code")?.value.trim() || "",
            resetKey: document.getElementById("auth-reset-key")?.value || "",
            newPassword: pw
          });
          showDashboard();
          showToast("Password recreated & signed in.");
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
