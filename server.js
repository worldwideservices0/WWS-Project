/* ==========================================================================
   Worldwide Services — Zero-Dependency Standalone Server (Node 18+)
   Serves static website + Turso-backed /api/* endpoints.
   Usage:
     node server.js                    -> Starts web + API server
     node server.js --reset-password   -> Recreates admin password in Turso
   ========================================================================== */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const readline = require("node:readline");
const { handleApi } = require("./lib/wws-api");
const { ensureSchema, query } = require("./lib/turso");
const sec = require("./lib/security");

const ROOT = __dirname;

/* Tiny built-in .env loader (no dotenv dependency needed) */
function loadEnvFile() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile();

/* CLI Helper: node server.js --reset-password */
async function cliResetPassword() {
  await ensureSchema();
  let newPw = process.env.NEW_PASSWORD || "";
  if (!newPw) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    newPw = await new Promise((resolve) =>
      rl.question(`Enter new password for ${sec.ALLOWED_ADMIN_EMAIL} (min 6 chars): `, (ans) => {
        rl.close();
        resolve(ans);
      })
    );
  }
  const err = sec.validatePassword(newPw);
  if (err) {
    console.error("Error:", err);
    process.exit(1);
  }
  const { hash, salt } = sec.hashSecret(newPw);
  const existing = await query("SELECT token_version FROM admin_account WHERE id = 1 LIMIT 1");
  if (!existing.rows.length) {
    await query(
      "INSERT INTO admin_account (id, email, password_hash, password_salt, token_version) VALUES (1, ?, ?, ?, 1)",
      [sec.ALLOWED_ADMIN_EMAIL, hash, salt]
    );
    console.log(`Created admin account for ${sec.ALLOWED_ADMIN_EMAIL} in Turso.`);
  } else {
    const nextTv = Number(existing.rows[0].token_version) + 1;
    await query(
      "UPDATE admin_account SET password_hash = ?, password_salt = ?, token_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = 1",
      [hash, salt, nextTv]
    );
    console.log(`Updated password for ${sec.ALLOWED_ADMIN_EMAIL} (all previous sessions invalidated).`);
  }
}

/* Safe static allowlist (never serves .env, lib/, api/, server.js, *.sql, etc.) */
const PUBLIC_FILES = new Set([
  "/index.html",
  "/admin.html",
  "/google2ef255338ad60dba.html",
  "/favicon.svg",
  "/site.webmanifest",
  "/robots.txt",
  "/sitemap.xml"
]);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

function serveStatic(req, res, pathname) {
  if (pathname === "/favicon.ico") {
    res.statusCode = 204;
    res.end();
    return;
  }
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (normalized === "/admin.html") {
    res.statusCode = 301;
    res.setHeader("Location", "/admin");
    res.end();
    return;
  }
  let target = normalized === "/" || normalized === "/index" ? "/index.html"
    : normalized === "/admin" ? "/admin.html"
    : normalized;

  // Refresh-safe SPA fallback for clean page routes (never exposes dotfiles, /api, /lib, or missing assets)
  const isCleanPageRoute =
    !PUBLIC_FILES.has(target) &&
    !target.startsWith("/assets/") &&
    !target.startsWith("/api/") &&
    !target.startsWith("/lib/") &&
    !target.startsWith("/.") &&
    !path.extname(target);
  if (isCleanPageRoute && String(req.headers.accept || "").includes("text/html")) {
    target = "/index.html";
  }

  if (!PUBLIC_FILES.has(target) && !target.startsWith("/assets/")) {
    res.statusCode = 404;
    res.end("Not Found");
    return;
  }
  const safePath = path.normalize(target).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(ROOT, safePath);
  if (!fullPath.startsWith(path.join(ROOT, "assets")) && !PUBLIC_FILES.has(target)) {
    res.statusCode = 403;
    res.end("Forbidden");
    return;
  }
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    res.statusCode = 404;
    res.end("Not Found");
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' https://*.turso.io https://api.resend.com;");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  if (target === "/admin.html") {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Cache-Control", "no-store");
  }
  fs.createReadStream(fullPath).pipe(res);
}

if (process.argv.includes("--reset-password")) {
  cliResetPassword().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
  });
} else {
  const port = Number(process.env.PORT || 3000);
  const server = http.createServer((req, res) => {
    let pathname = "/";
    try {
      pathname = decodeURIComponent(new URL(req.url || "/", `http://${req.headers.host || "localhost"}`).pathname);
    } catch {
      res.statusCode = 400;
      res.end("Bad Request");
      return;
    }
    if (pathname.startsWith("/api/")) {
      return handleApi(req, res);
    }
    return serveStatic(req, res, pathname);
  });
  server.listen(port, () => {
    console.log(`Worldwide Services server running at http://localhost:${port}`);
    console.log(`Admin Dashboard: http://localhost:${port}/admin`);
    console.log(`Allowed Admin Email: ${sec.ALLOWED_ADMIN_EMAIL}`);
    if (!process.env.TURSO_AUTH_TOKEN) {
      console.warn("WARNING: TURSO_AUTH_TOKEN is not set yet. Copy .env.example to .env and add your Turso token.");
    }

    /* Keep-alive ping driven by .env / environment variables.
       Defaults to every 10 minutes; uses KEEP_ALIVE_URL or Render's RENDER_EXTERNAL_URL. */
    const keepAliveBase = String(process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || "").trim().replace(/\/+$/, "");
    const intervalMins = Math.max(1, Number(process.env.KEEP_ALIVE_INTERVAL_MINUTES || 10) || 10);
    if (keepAliveBase && process.env.DISABLE_KEEP_ALIVE !== "true") {
      const pingUrl = keepAliveBase.endsWith("/api/ping") ? keepAliveBase : `${keepAliveBase}/api/ping`;
      const intervalMs = intervalMins * 60 * 1000;
      const runPing = async () => {
        try {
          const r = await fetch(pingUrl, { signal: AbortSignal.timeout(10000) });
          console.log(`[KEEP-ALIVE] ${pingUrl} -> ${r.status}`);
        } catch (err) {
          console.warn(`[KEEP-ALIVE] failed: ${err.message}`);
        }
      };
      const timer = setInterval(runPing, intervalMs);
      if (typeof timer.unref === "function") timer.unref();
      console.log(`Keep-alive ping active every ${intervalMins}m -> ${pingUrl}`);
    }
  });
}
