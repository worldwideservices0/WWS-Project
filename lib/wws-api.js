/* ==========================================================================
   Worldwide Services — Unified Zero-Dependency API Router (Turso-backed)
   Mounted by both server.js (Node standalone) and api/index.js (Vercel).
   ========================================================================== */
"use strict";

const crypto = require("node:crypto");
const { query, pipeline, ensureSchema } = require("./turso");
const sec = require("./security");
const { audit } = require("./audit");

const ALLOWED_STATUSES = new Set(["New", "Contacted", "Scheduled", "Completed", "Cancelled"]);
const MAX_BODY_BYTES = 64 * 1024;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error("Request payload too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Invalid JSON body."));
      }
    });
    req.on("error", reject);
  });
}

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) return fwd.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

function getBearerToken(req) {
  const auth = req.headers["authorization"] || "";
  if (typeof auth === "string" && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  return null;
}

async function getAdminRow() {
  const res = await query(
    "SELECT id, email, password_hash, password_salt, token_version, created_at, updated_at FROM admin_account WHERE id = 1 LIMIT 1"
  );
  return res.rows[0] || null;
}

async function requireAdmin(req, res) {
  const token = getBearerToken(req);
  const payload = sec.verifySessionToken(token);
  if (!payload) {
    sendJson(res, 401, { error: "Authentication required." });
    return null;
  }
  const admin = await getAdminRow();
  if (!admin || !sec.isAllowedAdminEmail(admin.email)) {
    sendJson(res, 401, { error: "Admin account not initialized." });
    return null;
  }
  if (Number(admin.token_version) !== Number(payload.tv)) {
    sendJson(res, 401, { error: "Session expired after password change. Please sign in again." });
    return null;
  }
  return admin;
}

async function sendResetEmailViaResend(code) {
  const apiKey = String(process.env.RESEND_API_KEY || "").trim();
  const from = String(process.env.EMAIL_FROM || "").trim();
  if (!apiKey || !from) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [sec.ALLOWED_ADMIN_EMAIL],
      subject: "Worldwide Services — Admin Password Reset Code",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:460px;padding:24px;color:#121619;">
          <h2 style="margin:0 0 12px;">Password Reset Code</h2>
          <p style="margin:0 0 16px;color:#4b535a;">Use this one-time 6-digit code to recreate your Worldwide Services admin password. It expires in <strong>10 minutes</strong>.</p>
          <div style="font-size:32px;font-weight:700;letter-spacing:0.22em;padding:14px 18px;background:#f6f4ef;border-radius:8px;display:inline-block;">${code}</div>
          <p style="margin:18px 0 0;font-size:12px;color:#666e75;">If you didn't request this, you can safely ignore this email.</p>
        </div>`
    })
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Email send failed (${res.status}): ${t.slice(0, 160)}`);
  }
  return true;
}

async function handleApi(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const path = urlObj.pathname.replace(/\/+$/, "") || "/";
  const method = (req.method || "GET").toUpperCase();
  const ip = getClientIp(req);

  try {
    // Ultra-lightweight keep-alive endpoint (does not hit Turso DB)
    if (path === "/api/ping" && (method === "GET" || method === "HEAD")) {
      if (method === "HEAD") {
        res.statusCode = 204;
        res.setHeader("Cache-Control", "no-store");
        return res.end();
      }
      return sendJson(res, 200, { ok: true, service: "wws", ts: Date.now() });
    }

    // Health endpoint (verifies DB connectivity without exposing secrets)
    if (path === "/api/health" && method === "GET") {
      await ensureSchema();
      await query("SELECT 1 AS ok");
      return sendJson(res, 200, { ok: true, db: "turso", adminEmail: sec.ALLOWED_ADMIN_EMAIL });
    }

    await ensureSchema();

    /* -------------------- Auth Status -------------------- */
    if (path === "/api/auth/status" && method === "GET") {
      const admin = await getAdminRow();
      return sendJson(res, 200, {
        mode: "turso",
        initialized: Boolean(admin),
        allowedEmail: sec.ALLOWED_ADMIN_EMAIL,
        setupKeyRequired: Boolean(String(process.env.SETUP_SECRET || "").trim()),
        resetEmailEnabled: Boolean(String(process.env.RESEND_API_KEY || "").trim() && String(process.env.EMAIL_FROM || "").trim()),
        resetKeyEnabled: Boolean(String(process.env.ADMIN_RESET_KEY || "").trim())
      });
    }

    /* -------------------- First-Time Setup -------------------- */
    if (path === "/api/auth/setup" && method === "POST") {
      if (!sec.checkRateLimit(`setup:${ip}`, 10, 15 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many attempts. Please wait a few minutes." });
      }
      const body = await readJsonBody(req);
      if (!sec.isAllowedAdminEmail(body.email)) {
        return sendJson(res, 403, { error: `Only ${sec.ALLOWED_ADMIN_EMAIL} is allowed to create the admin account.` });
      }
      const existing = await getAdminRow();
      if (existing) {
        return sendJson(res, 409, { error: "The admin account already exists. Use Sign In or Reset Password." });
      }
      const setupSecret = String(process.env.SETUP_SECRET || "").trim();
      if (setupSecret && !sec.safeEqualText(body.setupKey || "", setupSecret)) {
        return sendJson(res, 403, { error: "Invalid setup secret." });
      }
      const pwErr = sec.validatePassword(body.password);
      if (pwErr) return sendJson(res, 400, { error: pwErr });

      const { hash, salt } = sec.hashSecret(body.password);
      await query(
        "INSERT INTO admin_account (id, email, password_hash, password_salt, token_version) VALUES (1, ?, ?, ?, 1)",
        [sec.ALLOWED_ADMIN_EMAIL, hash, salt]
      );
      const token = sec.signSessionToken(sec.ALLOWED_ADMIN_EMAIL, 1);
      return sendJson(res, 201, { token, email: sec.ALLOWED_ADMIN_EMAIL });
    }

    /* -------------------- Sign In -------------------- */
    if (path === "/api/auth/login" && method === "POST") {
      if (!sec.checkRateLimit(`login:${ip}`, 12, 10 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many login attempts. Try again in 10 minutes." });
      }
      const body = await readJsonBody(req);
      if (!sec.isAllowedAdminEmail(body.email)) {
        return sendJson(res, 403, { error: `Unauthorized email. Only ${sec.ALLOWED_ADMIN_EMAIL} is accepted.` });
      }
      const admin = await getAdminRow();
      if (!admin) {
        return sendJson(res, 400, { error: "Admin password not created yet. Complete first-time setup." });
      }
      if (!sec.verifySecret(body.password, admin.password_hash, admin.password_salt)) {
        return sendJson(res, 401, { error: "Incorrect password." });
      }
      const token = sec.signSessionToken(admin.email, admin.token_version);
      return sendJson(res, 200, { token, email: admin.email });
    }

    /* -------------------- Change Password (Logged In) -------------------- */
    if (path === "/api/auth/change-password" && method === "POST") {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const body = await readJsonBody(req);
      if (!sec.verifySecret(body.currentPassword, admin.password_hash, admin.password_salt)) {
        return sendJson(res, 401, { error: "Current password is incorrect." });
      }
      const pwErr = sec.validatePassword(body.newPassword);
      if (pwErr) return sendJson(res, 400, { error: pwErr });

      const { hash, salt } = sec.hashSecret(body.newPassword);
      const nextTv = Number(admin.token_version) + 1;
      await query(
        "UPDATE admin_account SET password_hash = ?, password_salt = ?, token_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = 1",
        [hash, salt, nextTv]
      );
      const token = sec.signSessionToken(admin.email, nextTv);
      return sendJson(res, 200, { ok: true, token, email: admin.email });
    }

    /* -------------------- Request 6-Digit Email Reset Code (Valid 10 min) -------------------- */
    if (path === "/api/auth/request-reset" && method === "POST") {
      if (!sec.checkRateLimit(`reset-req:${ip}`, 6, 15 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many reset requests. Please wait a few minutes." });
      }
      const body = await readJsonBody(req);
      if (!sec.isAllowedAdminEmail(body.email)) {
        return sendJson(res, 403, { error: `Only ${sec.ALLOWED_ADMIN_EMAIL} is accepted.` });
      }
      const admin = await getAdminRow();
      if (!admin) {
        return sendJson(res, 400, { error: "No password set yet. Use Create Admin Password first." });
      }
      const emailEnabled = Boolean(String(process.env.RESEND_API_KEY || "").trim() && String(process.env.EMAIL_FROM || "").trim());
      if (!emailEnabled) {
        return sendJson(res, 501, {
          error: "Email reset is not configured yet. Add RESEND_API_KEY and EMAIL_FROM, or use the recovery key below."
        });
      }
      const code = sec.generateResetCode();
      const { hash, salt } = sec.hashSecret(code);
      const expiresAt = Date.now() + 10 * 60 * 1000;
      await query("UPDATE password_resets SET used = 1 WHERE used = 0");
      await query(
        "INSERT INTO password_resets (id, code_hash, code_salt, attempts, expires_at, used) VALUES (?, ?, ?, 0, ?, 0)",
        [crypto.randomUUID(), hash, salt, expiresAt]
      );
      await sendResetEmailViaResend(code);
      return sendJson(res, 200, {
        ok: true,
        expiresAt,
        cooldownSeconds: 45,
        message: `6-digit code sent to ${sec.ALLOWED_ADMIN_EMAIL}. Valid for 10 minutes.`
      });
    }

    /* -------------------- Verify 6-Digit Reset Code (Step 1 -> resetToken) -------------------- */
    if (path === "/api/auth/verify-reset-code" && method === "POST") {
      if (!sec.checkRateLimit(`reset-verify:${ip}`, 12, 15 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many verification attempts. Please wait a few minutes." });
      }
      const body = await readJsonBody(req);
      if (!sec.isAllowedAdminEmail(body.email)) {
        return sendJson(res, 403, { error: `Only ${sec.ALLOWED_ADMIN_EMAIL} is accepted.` });
      }
      const code = String(body.code || "").replace(/\D/g, "");
      if (code.length !== 6) {
        return sendJson(res, 400, { error: "Enter the complete 6-digit code." });
      }
      const resRow = await query(
        "SELECT id, code_hash, code_salt, attempts, expires_at FROM password_resets WHERE used = 0 ORDER BY created_at DESC LIMIT 1"
      );
      const rec = resRow.rows[0];
      if (!rec) {
        return sendJson(res, 400, { error: "No active reset code found. Click Resend Code." });
      }
      if (Number(rec.expires_at) < Date.now()) {
        await query("UPDATE password_resets SET used = 1 WHERE id = ?", [rec.id]);
        return sendJson(res, 400, { error: "This code has expired (10 min limit). Click Resend Code." });
      }
      if (Number(rec.attempts) >= 5) {
        await query("UPDATE password_resets SET used = 1 WHERE id = ?", [rec.id]);
        return sendJson(res, 400, { error: "Too many wrong attempts. Click Resend Code for a new one." });
      }
      if (!sec.verifySecret(code, rec.code_hash, rec.code_salt)) {
        const nextAttempts = Number(rec.attempts) + 1;
        await query("UPDATE password_resets SET attempts = ? WHERE id = ?", [nextAttempts, rec.id]);
        const left = Math.max(0, 5 - nextAttempts);
        return sendJson(res, 401, {
          error: left > 0 ? `Incorrect code. ${left} attempt${left === 1 ? "" : "s"} remaining.` : "Incorrect code. Click Resend Code for a new one."
        });
      }
      const resetToken = sec.signResetToken(rec.id, Number(rec.expires_at));
      return sendJson(res, 200, { ok: true, resetToken, expiresAt: Number(rec.expires_at) });
    }

    /* -------------------- Recreate Password (Verified resetToken OR Code OR ADMIN_RESET_KEY) -------------------- */
    if (path === "/api/auth/reset-password" && method === "POST") {
      if (!sec.checkRateLimit(`reset-do:${ip}`, 10, 15 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many attempts. Wait 15 minutes." });
      }
      const body = await readJsonBody(req);
      if (!sec.isAllowedAdminEmail(body.email)) {
        return sendJson(res, 403, { error: `Only ${sec.ALLOWED_ADMIN_EMAIL} is accepted.` });
      }
      const pwErr = sec.validatePassword(body.newPassword);
      if (pwErr) return sendJson(res, 400, { error: pwErr });

      const resetKeyEnv = String(process.env.ADMIN_RESET_KEY || "").trim();
      let verified = false;

      if (body.resetToken) {
        const tp = sec.verifyResetToken(body.resetToken);
        if (!tp) {
          return sendJson(res, 401, { error: "Reset session expired. Please verify a new code." });
        }
        const recRow = await query(
          "SELECT id, expires_at, used FROM password_resets WHERE id = ? LIMIT 1",
          [tp.rid]
        );
        const rec = recRow.rows[0];
        if (!rec || Number(rec.used) !== 0 || Number(rec.expires_at) < Date.now()) {
          return sendJson(res, 400, { error: "This reset code was already used or expired. Request a new code." });
        }
        await query("UPDATE password_resets SET used = 1 WHERE id = ?", [rec.id]);
        verified = true;
      } else if (body.resetKey && resetKeyEnv && sec.safeEqualText(body.resetKey, resetKeyEnv)) {
        verified = true;
      } else if (body.code) {
        const resRow = await query(
          "SELECT id, code_hash, code_salt, attempts, expires_at FROM password_resets WHERE used = 0 ORDER BY created_at DESC LIMIT 1"
        );
        const rec = resRow.rows[0];
        if (!rec || Number(rec.expires_at) < Date.now() || Number(rec.attempts) >= 5) {
          return sendJson(res, 400, { error: "Reset code expired or exhausted. Request a new code." });
        }
        if (!sec.verifySecret(String(body.code).trim(), rec.code_hash, rec.code_salt)) {
          await query("UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?", [rec.id]);
          return sendJson(res, 401, { error: "Invalid 6-digit reset code." });
        }
        await query("UPDATE password_resets SET used = 1 WHERE id = ?", [rec.id]);
        verified = true;
      }

      if (!verified) {
        return sendJson(res, 401, { error: "Provide a valid 6-digit email code or recovery key." });
      }

      const { hash, salt } = sec.hashSecret(body.newPassword);
      const admin = await getAdminRow();
      if (!admin) {
        await query(
          "INSERT INTO admin_account (id, email, password_hash, password_salt, token_version) VALUES (1, ?, ?, ?, 1)",
          [sec.ALLOWED_ADMIN_EMAIL, hash, salt]
        );
        return sendJson(res, 200, { ok: true, token: sec.signSessionToken(sec.ALLOWED_ADMIN_EMAIL, 1), email: sec.ALLOWED_ADMIN_EMAIL });
      }
      const nextTv = Number(admin.token_version) + 1;
      await query(
        "UPDATE admin_account SET password_hash = ?, password_salt = ?, token_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = 1",
        [hash, salt, nextTv]
      );
      return sendJson(res, 200, { ok: true, token: sec.signSessionToken(sec.ALLOWED_ADMIN_EMAIL, nextTv), email: sec.ALLOWED_ADMIN_EMAIL });
    }

    /* -------------------- Public Lead Creation -------------------- */
    if (path === "/api/leads" && method === "POST") {
      if (!sec.checkRateLimit(`lead:${ip}`, 20, 10 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many submissions. Please call us directly." });
      }
      const body = await readJsonBody(req);
      if (body.honeypot) return sendJson(res, 200, { ticket_id: sec.makeTicketId(), ignored: true });

      const name = sanitizeInput(String(body.name || "")).trim().slice(0, 120);
      const phone = sanitizeInput(String(body.phone || "")).trim().slice(0, 24);
      const email = sanitizeInput(String(body.email || "")).trim().slice(0, 160);
      const appliance = sanitizeInput(String(body.appliance || "")).trim().slice(0, 120);
      const issue = sanitizeInput(String(body.issue || "")).trim().slice(0, 600);
      const locality = sanitizeInput(String(body.locality || "")).trim().slice(0, 120);
      const preferredSlot = sanitizeInput(String(body.preferred_slot || "Same Day — Next Available")).trim().slice(0, 80);
      const source = sanitizeInput(String(body.source || "website-form")).trim().slice(0, 40);

      if (name.length < 2) return sendJson(res, 400, { error: "Please enter your full name." });
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) return sendJson(res, 400, { error: "Please enter a valid phone number." });
      if (appliance.length < 2) return sendJson(res, 400, { error: "Please select an appliance." });
      if (locality.length < 2) return sendJson(res, 400, { error: "Please enter your locality." });

      const id = crypto.randomUUID();
      const ticketId = sec.makeTicketId();
      const createdAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
      await query(
        `INSERT INTO service_requests
          (id, ticket_id, name, phone, email, appliance, issue, locality, preferred_slot, source, status, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?)`,
        [id, ticketId, name, phone, email, appliance, issue, locality, preferredSlot, source, createdAt]
      );
      return sendJson(res, 201, {
        lead: {
          id,
          ticket_id: ticketId,
          name,
          phone,
          email,
          appliance,
          issue,
          locality,
          preferred_slot: preferredSlot,
          source,
          status: "New",
          notes: "",
          created_at: createdAt
        }
      });
    }

    /* -------------------- Admin: List Leads (Single Turso Pipeline Call) -------------------- */
    if (path === "/api/leads" && method === "GET") {
      const token = getBearerToken(req);
      const payload = sec.verifySessionToken(token);
      if (!payload) {
        return sendJson(res, 401, { error: "Authentication required." });
      }
      const [adminRes, leadsRes] = await pipeline([
        {
          sql: "SELECT id, email, token_version FROM admin_account WHERE id = 1 LIMIT 1",
          args: []
        },
        {
          sql: "SELECT id, ticket_id, name, phone, email, appliance, issue, locality, preferred_slot, source, status, notes, created_at FROM service_requests ORDER BY created_at DESC LIMIT 500",
          args: []
        }
      ]);
      const admin = adminRes.rows[0] || null;
      if (!admin || !sec.isAllowedAdminEmail(admin.email)) {
        return sendJson(res, 401, { error: "Admin account not initialized." });
      }
      if (Number(admin.token_version) !== Number(payload.tv)) {
        return sendJson(res, 401, { error: "Session expired after password change. Please sign in again." });
      }
      return sendJson(res, 200, { leads: leadsRes.rows });
    }

    /* -------------------- Admin: Update / Delete Single Lead -------------------- */
    const leadMatch = path.match(/^\/api\/leads\/([^/]+)$/);
    if (leadMatch) {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const id = decodeURIComponent(leadMatch[1]);

      if (method === "PATCH") {
        audit("Admin Lead Update", { ip: getClientIp(req), leadId: id });
        const body = await readJsonBody(req);
        const sets = [];
        const args = [];
        if (body.status !== undefined) {
          if (!ALLOWED_STATUSES.has(body.status)) {
            return sendJson(res, 400, { error: "Invalid status value." });
          }
          sets.push("status = ?");
          args.push(body.status);
        }
        if (body.notes !== undefined) {
          sets.push("notes = ?");
          args.push(String(body.notes || "").slice(0, 1000));
        }
        if (!sets.length) return sendJson(res, 400, { error: "Nothing to update." });
        args.push(id);
        const r = await query(`UPDATE service_requests SET ${sets.join(", ")} WHERE id = ?`, args);
        if (!r.affectedRowCount) return sendJson(res, 404, { error: "Lead not found." });
        return sendJson(res, 200, { ok: true });
      }

      if (method === "DELETE") {
        audit("Admin Lead Deletion", { ip: getClientIp(req), leadId: id });
        const r = await query("DELETE FROM service_requests WHERE id = ?", [id]);
        if (!r.affectedRowCount) return sendJson(res, 404, { error: "Lead not found." });
        return sendJson(res, 200, { ok: true });
      }
    }

    return sendJson(res, 404, { error: "API route not found." });
  } catch (err) {
    console.error("[WWS API]", err.message);
    return sendJson(res, 500, { error: err.message || "Internal server error." });
  }
}

const sanitizeInput = (val) => {
  if (typeof val !== "string") return String(val || "");
  return val.replace(/\x00/g, "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "");
};

module.exports = { handleApi, sanitizeInput };


