/* ==========================================================================
   Worldwide Services — Zero-Dependency Standalone SSR + API Server (Node 18+)
   Serves:
     - Full homepage (index.html)
     - 144+ SSR SEO routes (services, brands, localities, directories, blog)
     - Dynamic XML sitemap index + sub-sitemaps (/sitemap.xml, /sitemap-*.xml)
     - Genuine HTTP 404 responses for unknown URLs (zero soft-404s)
     - Gzip compression & cache headers for Core Web Vitals
     - Turso-backed /api/* endpoints + /admin dashboard
   ========================================================================== */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const zlib = require("node:zlib");
const readline = require("node:readline");
const { handleApi } = require("./lib/wws-api");
const { ensureSchema, query } = require("./lib/turso");
const sec = require("./lib/security");
const { getPageByPath } = require("./lib/seo/registry");
const { renderPage, render404Page } = require("./lib/seo/templates");
const { getSitemapXml } = require("./lib/seo/sitemap");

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

/* Safe static allowlist (never serves .env, lib/, api/, scripts/, server.js, *.sql, etc.) */
const PUBLIC_FILES = new Set([
  "/index.html",
  "/admin.html",
  "/google2ef255338ad60dba.html",
  "/favicon.svg",
  "/site.webmanifest",
  "/robots.txt"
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
  ".avif": "image/avif",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

const COMPRESSIBLE = new Set([".html", ".css", ".js", ".svg", ".xml", ".txt", ".webmanifest"]);
const CSP_HEADER =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' https://*.turso.io https://api.resend.com;";

function applySecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy", CSP_HEADER);
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
}

function sendBuffer(req, res, statusCode, contentType, bodyBuf, cacheControl, compress = true, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", contentType);
  if (cacheControl) res.setHeader("Cache-Control", cacheControl);
  applySecurityHeaders(res);
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);

  const acceptEnc = String(req.headers["accept-encoding"] || "");
  if (compress && bodyBuf.length > 512 && /\bgzip\b/i.test(acceptEnc)) {
    const gz = zlib.gzipSync(bodyBuf);
    res.setHeader("Content-Encoding", "gzip");
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader("Content-Length", gz.length);
    return res.end(req.method === "HEAD" ? undefined : gz);
  }
  res.setHeader("Content-Length", bodyBuf.length);
  return res.end(req.method === "HEAD" ? undefined : bodyBuf);
}

/* Pre-render static SSR cache map for zero-overhead millisecond responses */
const ssrHtmlCache = new Map();

function serveStaticOrSsr(req, res, pathname) {
  if (pathname === "/favicon.ico") {
    res.statusCode = 204;
    res.end();
    return;
  }

  /* 1. Dynamic XML Sitemap Index & Sub-Sitemaps */
  const sitemapXml = getSitemapXml(pathname);
  if (sitemapXml) {
    return sendBuffer(
      req,
      res,
      200,
      "application/xml; charset=utf-8",
      Buffer.from(sitemapXml, "utf8"),
      "public, max-age=3600",
      true
    );
  }

  /* 2. Canonical Redirects (zero duplicate URLs!) */
  if (pathname === "/admin.html" || pathname === "/admin/") {
    res.statusCode = 301;
    res.setHeader("Location", "/admin");
    return res.end();
  }
  if (pathname === "/index" || pathname === "/index.html" || pathname === "/index/") {
    res.statusCode = 301;
    res.setHeader("Location", "/");
    return res.end();
  }

  /* 3. Admin Dashboard */
  if (pathname === "/admin") {
    const adminPath = path.join(ROOT, "admin.html");
    if (!fs.existsSync(adminPath)) {
      return sendBuffer(req, res, 404, "text/plain; charset=utf-8", Buffer.from("Not Found"), "no-store", false);
    }
    return sendBuffer(
      req,
      res,
      200,
      "text/html; charset=utf-8",
      fs.readFileSync(adminPath),
      "no-store",
      true,
      { "X-Robots-Tag": "noindex, nofollow" }
    );
  }

  /* 4. Homepage */
  if (pathname === "/") {
    const homePath = path.join(ROOT, "index.html");
    return sendBuffer(
      req,
      res,
      200,
      "text/html; charset=utf-8",
      fs.readFileSync(homePath),
      "no-cache",
      true
    );
  }

  /* 5. SSR Published SEO Routes (with trailing-slash 301 canonicalization) */
  if (!pathname.startsWith("/assets/") && !PUBLIC_FILES.has(pathname)) {
    const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
    const seoPage = getPageByPath(withSlash);
    if (seoPage && seoPage.type !== "home") {
      if (!pathname.endsWith("/")) {
        res.statusCode = 301;
        res.setHeader("Location", withSlash);
        return res.end();
      }
      let html = ssrHtmlCache.get(seoPage.path);
      if (!html) {
        html = renderPage(seoPage);
        if (html) ssrHtmlCache.set(seoPage.path, html);
      }
      if (html) {
        return sendBuffer(
          req,
          res,
          200,
          "text/html; charset=utf-8",
          Buffer.from(html, "utf8"),
          "public, max-age=300",
          true
        );
      }
    }

    /* 6. Genuine HTTP 404 for unknown URLs (never soft-404 index.html!) */
    const notFoundHtml = render404Page(pathname);
    return sendBuffer(
      req,
      res,
      404,
      "text/html; charset=utf-8",
      Buffer.from(notFoundHtml, "utf8"),
      "no-store",
      true,
      { "X-Robots-Tag": "noindex, follow" }
    );
  }

  /* 7. Allowlisted Public Static Files & /assets/* */
  const safePath = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(ROOT, safePath);
  if (!fullPath.startsWith(path.join(ROOT, "assets")) && !PUBLIC_FILES.has(pathname)) {
    return sendBuffer(req, res, 403, "text/plain; charset=utf-8", Buffer.from("Forbidden"), "no-store", false);
  }
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return sendBuffer(req, res, 404, "text/plain; charset=utf-8", Buffer.from("Not Found"), "no-store", false);
  }

  const ext = path.extname(fullPath).toLowerCase();
  const isImage = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"].includes(ext);
  const cacheControl =
    pathname === "/google2ef255338ad60dba.html" ? "no-cache" :
    isImage ? "public, max-age=604800" :
    ext === ".css" || ext === ".js" ? "public, max-age=3600" :
    "public, max-age=300";

  return sendBuffer(
    req,
    res,
    200,
    MIME[ext] || "application/octet-stream",
    fs.readFileSync(fullPath),
    cacheControl,
    COMPRESSIBLE.has(ext)
  );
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
    return serveStaticOrSsr(req, res, pathname);
  });
  server.listen(port, () => {
    console.log(`Worldwide Services server running at http://localhost:${port}`);
    console.log(`Admin Dashboard: http://localhost:${port}/admin`);
    console.log(`Allowed Admin Email: ${sec.ALLOWED_ADMIN_EMAIL}`);
    if (!process.env.TURSO_AUTH_TOKEN) {
      console.warn("WARNING: TURSO_AUTH_TOKEN is not set yet. Copy .env.example to .env and add your Turso token.");
    }

    /* Keep-alive ping driven by .env / environment variables. */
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
