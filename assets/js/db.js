/* ==========================================================================
   Worldwide Services — Frontend Database Adapter (Turso API + Local Preview)
   Zero SDK bloat. Strictly enforces single admin email on client & server.
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.WWS_DB_CONFIG || { mode: "auto" };
  const ALLOWED_ADMIN_EMAIL = String(CFG.allowedAdminEmail || "worldwideservices0011@gmail.com").trim().toLowerCase();
  const STORAGE_KEY = "wws_service_requests_v1";
  const SESSION_KEY = "wws_admin_session_v1";

  const isFileProtocol = window.location.protocol === "file:";
  const effectiveMode =
    CFG.mode === "local" ? "local" :
    CFG.mode === "api" ? "api" :
    (isFileProtocol ? "local" : "api");

  const apiRoot = () => {
    const base = String(CFG.api?.baseUrl || "").replace(/\/+$/, "");
    return `${base}/api`;
  };

  function makeTicketId() {
    return `WWS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function makeUuidFallback() {
    if (crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
  }

  function checkAllowedEmail(email) {
    if (String(email || "").trim().toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
      throw new Error(`Only ${ALLOWED_ADMIN_EMAIL} is accepted for admin access.`);
    }
  }

  function readLocal() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }
  function writeLocal(rows) { localStorage.setItem(STORAGE_KEY, JSON.stringify(rows)); }

  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
  }
  function setSession(s) {
    if (!s) sessionStorage.removeItem(SESSION_KEY);
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  }

  async function apiFetch(path, { method = "GET", body, auth = false } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (auth) {
      const sess = getSession();
      if (!sess?.token) throw new Error("AUTH_REQUIRED");
      headers.Authorization = `Bearer ${sess.token}`;
    }
    const res = await fetch(`${apiRoot()}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (auth && res.status === 401) {
      setSession(null);
      throw new Error("AUTH_REQUIRED");
    }
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  const DB = {
    mode: effectiveMode,
    allowedAdminEmail: ALLOWED_ADMIN_EMAIL,
    storageKey: STORAGE_KEY,

    requiresAuth() { return this.mode === "api"; },
    getSession,
    signOut() { setSession(null); },

    async getAuthStatus() {
      if (this.mode === "local") {
        return { mode: "local", initialized: true, allowedEmail: ALLOWED_ADMIN_EMAIL, resetEmailEnabled: false, resetKeyEnabled: false, setupKeyRequired: false };
      }
      return apiFetch("/auth/status");
    },

    async setupAdmin({ email, password, setupKey }) {
      checkAllowedEmail(email);
      const data = await apiFetch("/auth/setup", { method: "POST", body: { email, password, setupKey } });
      const sess = { token: data.token, email: data.email };
      setSession(sess);
      return sess;
    },

    async signIn(email, password) {
      checkAllowedEmail(email);
      if (this.mode === "local") return { token: "local", email: ALLOWED_ADMIN_EMAIL };
      const data = await apiFetch("/auth/login", { method: "POST", body: { email, password } });
      const sess = { token: data.token, email: data.email };
      setSession(sess);
      return sess;
    },

    async changePassword(currentPassword, newPassword) {
      const data = await apiFetch("/auth/change-password", {
        method: "POST",
        auth: true,
        body: { currentPassword, newPassword }
      });
      if (data.token) setSession({ token: data.token, email: data.email });
      return data;
    },

    async requestPasswordReset(email) {
      checkAllowedEmail(email);
      return apiFetch("/auth/request-reset", { method: "POST", body: { email } });
    },

    async verifyResetCode(email, code) {
      checkAllowedEmail(email);
      return apiFetch("/auth/verify-reset-code", { method: "POST", body: { email, code } });
    },

    async resetPassword({ email, resetToken, code, resetKey, newPassword }) {
      checkAllowedEmail(email);
      const data = await apiFetch("/auth/reset-password", {
        method: "POST",
        body: { email, resetToken, code, resetKey, newPassword }
      });
      if (data.token) setSession({ token: data.token, email: data.email });
      return data;
    },

    async createLead(rawInput) {
      if (rawInput.honeypot) return { ticket_id: makeTicketId(), ignored: true };
      const lead = {
        name: String(rawInput.name || "").trim().slice(0, 120),
        phone: String(rawInput.phone || "").trim().slice(0, 24),
        email: String(rawInput.email || "").trim().slice(0, 160),
        appliance: String(rawInput.appliance || "").trim().slice(0, 120),
        issue: String(rawInput.issue || "").trim().slice(0, 600),
        locality: String(rawInput.locality || "").trim().slice(0, 120),
        preferred_slot: String(rawInput.preferred_slot || "Same Day — Next Available").trim().slice(0, 80),
        source: String(rawInput.source || "website-form").trim().slice(0, 40),
        honeypot: rawInput.honeypot || ""
      };
      if (lead.name.length < 2) throw new Error("Please enter your full name.");
      const digits = lead.phone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) throw new Error("Please enter a valid phone number.");
      if (lead.appliance.length < 2) throw new Error("Please choose or enter an appliance.");
      if (lead.locality.length < 2) throw new Error("Please enter your locality or area.");

      if (this.mode === "local") {
        const row = {
          id: makeUuidFallback(),
          ticket_id: makeTicketId(),
          ...lead,
          status: "New",
          notes: "",
          created_at: new Date().toISOString()
        };
        const rows = readLocal();
        rows.unshift(row);
        writeLocal(rows);
        return row;
      }

      const data = await apiFetch("/leads", { method: "POST", body: lead });
      return data.lead || { ticket_id: data.ticket_id || makeTicketId() };
    },

    async listLeads() {
      if (this.mode === "local") {
        return readLocal().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      }
      const data = await apiFetch("/leads", { auth: true });
      return data.leads || [];
    },

    async updateLead(id, patch) {
      if (this.mode === "local") {
        const rows = readLocal();
        const idx = rows.findIndex((r) => r.id === id);
        if (idx === -1) throw new Error("Lead not found.");
        rows[idx] = { ...rows[idx], ...patch };
        writeLocal(rows);
        return rows[idx];
      }
      return apiFetch(`/leads/${encodeURIComponent(id)}`, { method: "PATCH", auth: true, body: patch });
    },

    async deleteLead(id) {
      if (this.mode === "local") {
        writeLocal(readLocal().filter((r) => r.id !== id));
        return true;
      }
      return apiFetch(`/leads/${encodeURIComponent(id)}`, { method: "DELETE", auth: true });
    },

    seedDemoIfEmpty() {
      if (this.mode !== "local") return 0;
      if (readLocal().length) return 0;
      const now = Date.now();
      const samples = [
        {
          id: makeUuidFallback(), ticket_id: "WWS-2026-1042",
          name: "Sample: Rohan Menon", phone: "+91 98450 00001", email: "rohan.sample@example.com",
          appliance: "Washing Machine (Front-Load)", issue: "OE drainage error after wash cycle",
          locality: "HSR Layout", preferred_slot: "Same Day — Next Available",
          source: "sample-data", status: "New", notes: "Delete once real Turso leads arrive.",
          created_at: new Date(now - 1000 * 60 * 35).toISOString()
        },
        {
          id: makeUuidFallback(), ticket_id: "WWS-2026-1041",
          name: "Sample: Priya Nair", phone: "+91 98450 00002", email: "",
          appliance: "Refrigerator (Double-Door)", issue: "Freezer cools, lower compartment warm",
          locality: "Indiranagar", preferred_slot: "Morning (9 AM – 12 PM)",
          source: "sample-data", status: "Scheduled", notes: "Technician assigned — call 15 mins prior.",
          created_at: new Date(now - 1000 * 60 * 180).toISOString()
        }
      ];
      writeLocal(samples);
      return samples.length;
    }
  };

  window.WWS_DB = DB;
})();
