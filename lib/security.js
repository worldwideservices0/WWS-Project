/* ==========================================================================
   Worldwide Services — Auth, Password Hashing & Single-Admin Lock Module
   ONLY worldwideservices0011@gmail.com is accepted. Zero external packages.
   ========================================================================== */
"use strict";

const crypto = require("node:crypto");

// Hard single-admin email allowlist (also locked via SQLite CHECK in Turso!)
const ALLOWED_ADMIN_EMAIL = "worldwideservices0011@gmail.com";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RATE_BUCKETS = new Map();

function normalizeEmail(raw) {
  return String(raw || "").trim().toLowerCase();
}

function isAllowedAdminEmail(email) {
  return normalizeEmail(email) === ALLOWED_ADMIN_EMAIL;
}

function getSessionSecret() {
  const envSecret = String(process.env.SESSION_SECRET || "").trim();
  if (envSecret && envSecret.length >= 16) return envSecret;
  // Derive deterministic fallback only for local dev when SESSION_SECRET isn't set yet
  const token = String(process.env.TURSO_AUTH_TOKEN || "dev-only-ephemeral");
  return crypto.createHash("sha256").update(`wws-session::${token}`).digest("hex");
}

function safeEqualText(a, b) {
  const ba = Buffer.from(String(a || ""), "utf8");
  const bb = Buffer.from(String(b || ""), "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function hashSecret(secret, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(secret), salt, 64).toString("hex");
  return { hash: derived, salt };
}

function verifySecret(secret, storedHash, storedSalt) {
  if (!secret || !storedHash || !storedSalt) return false;
  const derived = crypto.scryptSync(String(secret), storedSalt, 64);
  const target = Buffer.from(storedHash, "hex");
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

function signSessionToken(email, tokenVersion) {
  const payload = {
    sub: normalizeEmail(email),
    tv: Number(tokenVersion) || 1,
    exp: Date.now() + SESSION_TTL_MS
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url");
  if (!safeEqualText(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload || payload.exp < Date.now()) return null;
    if (!isAllowedAdminEmail(payload.sub)) return null;
    return payload;
  } catch {
    return null;
  }
}

function checkRateLimit(key, maxHits, windowMs) {
  const now = Date.now();
  const bucket = RATE_BUCKETS.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }
  bucket.count += 1;
  RATE_BUCKETS.set(key, bucket);
  if (RATE_BUCKETS.size > 500) {
    for (const [k, v] of RATE_BUCKETS) {
      if (now > v.resetAt) RATE_BUCKETS.delete(k);
    }
  }
  return bucket.count <= maxHits;
}

function validatePassword(pw) {
  const s = String(pw || "");
  if (s.length < 6) return "Password must be at least 6 characters.";
  if (s.length > 128) return "Password must be 128 characters or fewer.";
  return null;
}

function generateResetCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function makeTicketId() {
  const yr = new Date().getFullYear();
  return `WWS-${yr}-${crypto.randomInt(1000, 9999)}`;
}

function signResetToken(resetId, expiresAt) {
  const payload = {
    purpose: "pwd-reset",
    rid: String(resetId || ""),
    exp: Number(expiresAt) || Date.now() + 10 * 60 * 1000
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

function verifyResetToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url");
  if (!safeEqualText(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload || payload.purpose !== "pwd-reset" || !payload.rid) return null;
    if (Number(payload.exp) < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

module.exports = {
  ALLOWED_ADMIN_EMAIL,
  normalizeEmail,
  isAllowedAdminEmail,
  safeEqualText,
  hashSecret,
  verifySecret,
  signSessionToken,
  verifySessionToken,
  signResetToken,
  verifyResetToken,
  checkRateLimit,
  validatePassword,
  generateResetCode,
  makeTicketId
};
