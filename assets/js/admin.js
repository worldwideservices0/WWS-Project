/* ==========================================================================
   Worldwide Services — Admin Dashboard Controller
   XSS-safe table rendering, live filtering, inline status update, CSV export
   with formula-injection protection, and cross-tab sync in local mode.
   ========================================================================== */

(function () {
  "use strict";

  const DB = window.WWS_DB;
  if (!DB) return;

  const STATUSES = ["New", "Contacted", "Scheduled", "Completed", "Cancelled"];
  let leads = [];
  let statusFilter = "all";
  let editingLeadId = null;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  function fmtDate(iso) {
    if (!iso) return "—";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function cleanPhoneWa(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (digits.length === 10) return "91" + digits;
    return digits;
  }

  function updateKPIs() {
    const total = leads.length;
    const countOf = (st) => leads.filter((l) => l.status === st).length;
    document.getElementById("kpi-total").textContent = total;
    document.getElementById("kpi-new").textContent = countOf("New");
    document.getElementById("kpi-scheduled").textContent = countOf("Scheduled");
    document.getElementById("kpi-completed").textContent = countOf("Completed");
  }

  function getFilteredLeads() {
    const q = (document.getElementById("search-input")?.value || "").trim().toLowerCase();
    const app = document.getElementById("appliance-filter")?.value || "all";
    return leads.filter((l) => {
      const stOk = statusFilter === "all" || l.status === statusFilter;
      const appOk = app === "all" || String(l.appliance || "").toLowerCase().includes(app.toLowerCase());
      const qOk =
        !q ||
        [l.ticket_id, l.name, l.phone, l.email, l.appliance, l.issue, l.locality, l.notes]
          .some((v) => String(v || "").toLowerCase().includes(q));
      return stOk && appOk && qOk;
    });
  }

  function renderTable() {
    const tbody = document.getElementById("leads-tbody");
    const empty = document.getElementById("empty-state");
    const countEl = document.getElementById("row-count");
    const filtered = getFilteredLeads();
    if (countEl) countEl.textContent = `${filtered.length} of ${leads.length} shown`;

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
        return `
        <tr data-id="${esc(l.id)}">
          <td>
            <div class="ticket-id tabular">${esc(l.ticket_id || "—")}</div>
            <div class="meta-time">${esc(fmtDate(l.created_at))}</div>
          </td>
          <td>
            <div class="cust-name">${esc(l.name)}</div>
            ${l.email ? `<div class="cust-email">${esc(l.email)}</div>` : ""}
          </td>
          <td>
            <div class="phone-links">
              <a class="phone-tel" href="tel:${esc(l.phone)}">${esc(l.phone)}</a>
              ${wa ? `<a class="phone-wa" href="https://wa.me/${esc(wa)}?text=${waText}" target="_blank" rel="noopener">WhatsApp →</a>` : ""}
            </div>
          </td>
          <td>
            <div style="font-weight:600;">${esc(l.appliance)}</div>
            <div class="issue-text">${esc(l.issue || "Inspection requested")}</div>
            ${l.notes ? `<div class="note-preview">Note: ${esc(l.notes)}</div>` : ""}
          </td>
          <td>
            <div style="font-weight:500;">${esc(l.locality)}</div>
            <div class="meta-time">${esc(l.preferred_slot || "Flexible")}</div>
          </td>
          <td>
            <select class="status-select status-${esc(l.status || "New")}" data-action="status" aria-label="Status for ${esc(l.name)}">
              ${statusOpts}
            </select>
          </td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn--outline btn--sm" data-action="note">Notes</button>
              <button type="button" class="btn btn--danger btn--sm" data-action="delete">Delete</button>
            </div>
          </td>
        </tr>`;
      })
      .join("");
  }

  async function loadLeads() {
    try {
      leads = await DB.listLeads();
      updateKPIs();
      renderTable();
    } catch (err) {
      if (err.message === "AUTH_REQUIRED") {
        showAuth();
      } else {
        showToast(err.message || "Failed to load leads.");
      }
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
    const header = ["Ticket ID", "Submitted At", "Name", "Phone", "Email", "Appliance", "Issue", "Locality", "Preferred Slot", "Status", "Notes"];
    const lines = [header.map(csvCell).join(",")];
    rows.forEach((l) => {
      lines.push([l.ticket_id, l.created_at, l.name, l.phone, l.email, l.appliance, l.issue, l.locality, l.preferred_slot, l.status, l.notes].map(csvCell).join(","));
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
    // Seed sample rows on first local run so table is immediately demonstrable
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
      let connectError = "";
      try {
        authStatus = await DB.getAuthStatus();
      } catch (err) {
        connectError = err.message || "Could not connect to Turso API backend.";
      }
      if (!authStatus.initialized) {
        showAuth();
        renderAuthView("setup");
      } else if (!DB.getSession()) {
        showAuth();
        renderAuthView("login");
      } else {
        showDashboard();
      }
      if (connectError && errBox) {
        errBox.textContent = connectError;
        errBox.hidden = false;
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

    /* Change Password Modal (Logged In) */
    const pwModal = document.getElementById("pw-modal");
    const closePw = () => { pwModal.hidden = true; document.getElementById("pw-error").hidden = true; document.getElementById("pw-form").reset(); };
    document.getElementById("change-pw-btn")?.addEventListener("click", () => { pwModal.hidden = false; document.getElementById("pw-current").focus(); });
    document.getElementById("pw-close-btn")?.addEventListener("click", closePw);
    document.getElementById("pw-cancel-btn")?.addEventListener("click", closePw);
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
      DB.signOut();
      showAuth();
    });

    /* Filters & Actions */
    document.getElementById("search-input")?.addEventListener("input", renderTable);
    document.getElementById("appliance-filter")?.addEventListener("change", renderTable);
    document.getElementById("refresh-btn")?.addEventListener("click", () => { loadLeads(); showToast("Refreshed."); });
    document.getElementById("export-csv-btn")?.addEventListener("click", exportCsv);

    document.getElementById("status-pills")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      statusFilter = btn.dataset.status;
      document.querySelectorAll("#status-pills .pill").forEach((p) => p.setAttribute("aria-pressed", String(p === btn)));
      renderTable();
    });

    document.getElementById("clear-samples-btn")?.addEventListener("click", async () => {
      const samples = leads.filter((l) => l.source === "sample-data");
      if (!samples.length) { showToast("No sample rows left."); return; }
      for (const s of samples) await DB.deleteLead(s.id);
      await loadLeads();
      showToast(`Removed ${samples.length} sample row(s).`);
    });

    /* Inline Table Actions */
    const tbody = document.getElementById("leads-tbody");
    tbody?.addEventListener("change", async (e) => {
      const sel = e.target.closest('[data-action="status"]');
      if (!sel) return;
      const tr = sel.closest("tr");
      const id = tr.dataset.id;
      const status = sel.value;
      try {
        await DB.updateLead(id, { status });
        const item = leads.find((l) => l.id === id);
        if (item) item.status = status;
        sel.className = `status-select status-${status}`;
        updateKPIs();
        showToast(`Status updated to ${status}.`);
      } catch (err) {
        showToast(err.message || "Update failed.");
        loadLeads();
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
        try {
          await DB.deleteLead(id);
          await loadLeads();
          showToast("Lead deleted.");
        } catch (err) {
          showToast(err.message || "Delete failed.");
        }
      }

      if (btn.dataset.action === "note") {
        editingLeadId = id;
        document.getElementById("note-modal-title").textContent = `Notes — ${lead.ticket_id}`;
        document.getElementById("note-meta").textContent = `${lead.name} · ${lead.phone} · ${lead.appliance} (${lead.locality})`;
        document.getElementById("note-textarea").value = lead.notes || "";
        document.getElementById("note-modal").hidden = false;
      }
    });

    /* Notes Modal */
    const closeNote = () => { document.getElementById("note-modal").hidden = true; editingLeadId = null; };
    document.getElementById("note-close-btn")?.addEventListener("click", closeNote);
    document.getElementById("note-cancel-btn")?.addEventListener("click", closeNote);
    document.getElementById("note-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!editingLeadId) return;
      const notes = document.getElementById("note-textarea").value.trim().slice(0, 1000);
      try {
        await DB.updateLead(editingLeadId, { notes });
        const item = leads.find((l) => l.id === editingLeadId);
        if (item) item.notes = notes;
        closeNote();
        renderTable();
        showToast("Notes saved.");
      } catch (err) {
        showToast(err.message || "Could not save notes.");
      }
    });

    /* Add Manual Lead Modal */
    const addModal = document.getElementById("add-modal");
    const closeAdd = () => { addModal.hidden = true; };
    document.getElementById("add-lead-btn")?.addEventListener("click", () => { addModal.hidden = false; document.getElementById("m-name").focus(); });
    document.getElementById("add-close-btn")?.addEventListener("click", closeAdd);
    document.getElementById("add-cancel-btn")?.addEventListener("click", closeAdd);
    document.getElementById("add-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await DB.createLead({
          name: document.getElementById("m-name").value,
          phone: document.getElementById("m-phone").value,
          appliance: document.getElementById("m-appliance").value,
          locality: document.getElementById("m-locality").value,
          issue: document.getElementById("m-issue").value,
          preferred_slot: document.getElementById("m-slot").value,
          source: "admin-manual"
        });
        e.target.reset();
        closeAdd();
        await loadLeads();
        showToast("Lead added to database.");
      } catch (err) {
        showToast(err.message || "Could not add lead.");
      }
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
