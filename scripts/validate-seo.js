/* ==========================================================================
   Worldwide Services — Automated Technical & Content SEO Validator (Phase 20)
   Boots an ephemeral local server on a free port (or connects to BASE_URL),
   tests EVERY published SEO URL, redirects, genuine 404s, dynamic sitemaps,
   robots.txt, JSON-LD, exact 3x `worldwideservicess` inside <main>, P1/P3/final
   internal-link rules, unique metadata, reachability from /, and reports exact
   pass/fail counts.
   ========================================================================== */
"use strict";

const http = require("node:http");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { PUBLISHED_PAGES, getInventorySummary, BRAND_INVENTORY, LOCALITY_INVENTORY } = require("../lib/seo/registry");

const ROOT = path.resolve(__dirname, "..");

function stripTags(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function getMainHtml(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  return m ? m[1] : "";
}

function extractHrefs(html) {
  const out = [];
  const re = /<a\b[^>]*\bhref="([^"]+)"/gi;
  let m;
  while ((m = re.exec(html))) out.push(m[1]);
  return out;
}

function normalizeInternalPath(href) {
  if (!href) return null;
  if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:") || href.startsWith("#")) return null;
  if (href.startsWith("https://worldwideservicess.in")) {
    const u = new URL(href);
    return u.pathname;
  }
  if (/^https?:\/\//i.test(href)) return null;
  return href.split("#")[0].split("?")[0] || "/";
}

function fetchRaw(baseUrl, reqPath, follow = false) {
  return new Promise((resolve, reject) => {
    const u = new URL(reqPath, baseUrl);
    const req = http.get(
      {
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        headers: { "Accept-Encoding": "gzip" }
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          const enc = String(res.headers["content-encoding"] || "");
          const body = enc === "gzip" ? require("node:zlib").gunzipSync(buf).toString("utf8") : buf.toString("utf8");
          if (follow && [301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
            return resolve(fetchRaw(baseUrl, res.headers.location, false));
          }
          resolve({ status: res.statusCode, headers: res.headers, body, rawBytes: buf.length, enc });
        });
      }
    );
    req.on("error", reject);
  });
}

async function waitForServer(baseUrl, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetchRaw(baseUrl, "/api/ping");
      if (r.status === 200) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Server failed to start within timeout.");
}

async function run() {
  const port = 4399;
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ["server.js"], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), DISABLE_KEEP_ALIVE: "true" },
    stdio: ["ignore", "pipe", "pipe"]
  });

  const errors = [];
  const warnings = [];
  const titles = new Map();
  const descriptions = new Map();
  const canonicals = new Map();
  const graph = new Map(); // path -> Set(internal paths linked)

  try {
    await waitForServer(baseUrl);

    /* 1. Validate robots.txt & sitemap index + sub-sitemaps */
    const robots = await fetchRaw(baseUrl, "/robots.txt");
    if (robots.status !== 200 || !robots.body.includes("Sitemap: https://worldwideservicess.in/sitemap.xml")) {
      errors.push(`robots.txt invalid: HTTP ${robots.status}`);
    }

    const sitemapIndex = await fetchRaw(baseUrl, "/sitemap.xml");
    if (sitemapIndex.status !== 200 || !sitemapIndex.body.includes("<sitemapindex")) {
      errors.push(`sitemap.xml invalid: HTTP ${sitemapIndex.status}`);
    }
    const subSitemaps = [...sitemapIndex.body.matchAll(/<loc>https:\/\/worldwideservicess\.in(\/[^<]+)<\/loc>/g)].map((m) => m[1]);
    const sitemapUrls = new Set();
    for (const sm of subSitemaps) {
      const r = await fetchRaw(baseUrl, sm);
      if (r.status !== 200 || !r.body.includes("<urlset")) {
        errors.push(`Sub-sitemap ${sm} invalid: HTTP ${r.status}`);
      }
      for (const m of r.body.matchAll(/<loc>https:\/\/worldwideservicess\.in(\/[^<]*)<\/loc>/g)) {
        sitemapUrls.add(m[1]);
      }
    }

    /* 2. Validate canonical redirects & genuine 404 */
    const redirCheck = await fetchRaw(baseUrl, "/refrigerator-repair-bangalore");
    if (redirCheck.status !== 301 || redirCheck.headers.location !== "/refrigerator-repair-bangalore/") {
      errors.push(`Expected 301 trailing-slash redirect on /refrigerator-repair-bangalore, got ${redirCheck.status} -> ${redirCheck.headers.location}`);
    }
    const idxRedir = await fetchRaw(baseUrl, "/index.html");
    if (idxRedir.status !== 301 || idxRedir.headers.location !== "/") {
      errors.push(`Expected 301 on /index.html -> /, got ${idxRedir.status}`);
    }
    const notFound = await fetchRaw(baseUrl, "/nonexistent-fake-appliance-xyz/");
    if (notFound.status !== 404 || !notFound.body.includes("noindex")) {
      errors.push(`Expected genuine HTTP 404 with noindex on unknown route, got ${notFound.status}`);
    }
    const gscFile = await fetchRaw(baseUrl, "/google2ef255338ad60dba.html");
    if (gscFile.status !== 200 || gscFile.body.trim() !== "google-site-verification: google2ef255338ad60dba.html") {
      errors.push(`GSC HTML verification file failed: HTTP ${gscFile.status}`);
    }

    /* 3. Validate EVERY published page */
    const validPaths = new Set(PUBLISHED_PAGES.map((p) => p.path));
    const allowedSpecial = new Set(["/admin", "/favicon.svg", "/site.webmanifest", "/sitemap.xml", "/robots.txt"]);
    const brokenLinks = [];

    for (const page of PUBLISHED_PAGES) {
      const res = await fetchRaw(baseUrl, page.path);
      if (res.status !== 200) {
        errors.push(`[HTTP ${res.status}] ${page.path}`);
        continue;
      }
      const html = res.body;

      // Sitemap inclusion
      if (!sitemapUrls.has(page.path)) errors.push(`[MISSING_IN_SITEMAP] ${page.path}`);

      // Gzip check
      if (res.enc !== "gzip") warnings.push(`[NO_GZIP] ${page.path}`);

      // Title, Description, Canonical, Robots, H1
      const tMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
      const title = tMatch ? tMatch[1].trim() : "";
      if (!title) errors.push(`[NO_TITLE] ${page.path}`);
      else if (titles.has(title)) errors.push(`[DUPE_TITLE] ${page.path} === ${titles.get(title)}`);
      else titles.set(title, page.path);

      const dMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
      const desc = dMatch ? dMatch[1].trim() : "";
      if (!desc) errors.push(`[NO_DESC] ${page.path}`);
      else if (descriptions.has(desc)) errors.push(`[DUPE_DESC] ${page.path} === ${descriptions.get(desc)}`);
      else descriptions.set(desc, page.path);

      const cMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
      const expectedCanonical = page.path === "/" ? "https://worldwideservicess.in/" : `https://worldwideservicess.in${page.path}`;
      if (!cMatch || cMatch[1] !== expectedCanonical) {
        errors.push(`[BAD_CANONICAL] ${page.path}: got ${cMatch ? cMatch[1] : "none"}`);
      } else if (canonicals.has(cMatch[1])) {
        errors.push(`[DUPE_CANONICAL] ${page.path}`);
      } else canonicals.set(cMatch[1], page.path);

      const h1s = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
      if (h1s.length !== 1) errors.push(`[H1_COUNT=${h1s.length}] ${page.path}`);

      // JSON-LD validity
      const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
      if (!ldMatches.length) errors.push(`[NO_JSONLD] ${page.path}`);
      for (const ldm of ldMatches) {
        try { JSON.parse(ldm[1]); } catch (e) { errors.push(`[BAD_JSONLD] ${page.path}: ${e.message}`); }
      }

      // Main body keyword rule: EXACTLY 3x lowercase `worldwideservicess` (exclude mailto email address text)
      const mainHtml = getMainHtml(html);
      const mainText = stripTags(mainHtml.replace(/<a\b[^>]*href="mailto:[^"]*"[^>]*>[\s\S]*?<\/a>/gi, " "));
      const kwExact = (mainText.match(/worldwideservicess/g) || []).length;
      if (kwExact !== 3) {
        errors.push(`[KW_COUNT=${kwExact}] ${page.path} (expected exactly 3 in <main>)`);
      }

      // Check paragraph-based linking rules on non-home pages
      if (page.path !== "/") {
        const p1 = mainHtml.match(/<p class="seo-p1"[^>]*>([\s\S]*?)<\/p>/i);
        if (!p1 || !/<a\b[^>]*href="(https:\/\/worldwideservicess\.in\/|\/)"/i.test(p1[1])) {
          errors.push(`[MISSING_P1_HOME_LINK] ${page.path}`);
        }
        const finalP = mainHtml.match(/<p class="seo-final-p"[^>]*>([\s\S]*?)<\/p>/i);
        if (!finalP) {
          errors.push(`[MISSING_FINAL_P] ${page.path}`);
        } else {
          const finalLinks = extractHrefs(finalP[1]);
          if (finalLinks.length !== 1) {
            errors.push(`[FINAL_P_LINKS=${finalLinks.length}] ${page.path} (expected exactly 1)`);
          }
          if (!stripTags(finalP[1]).includes("worldwideservicess")) {
            errors.push(`[FINAL_P_MISSING_KW] ${page.path}`);
          }
        }
      } else {
        const finalP = mainHtml.match(/<p class="seo-final-p"[^>]*>([\s\S]*?)<\/p>/i);
        if (!finalP || extractHrefs(finalP[1]).length !== 1) {
          errors.push(`[HOME_FINAL_P_INVALID]`);
        }
      }

      // Collect & verify internal links
      const links = new Set();
      for (const href of extractHrefs(html)) {
        const norm = normalizeInternalPath(href);
        if (!norm) continue;
        links.add(norm);
        if (!validPaths.has(norm) && !allowedSpecial.has(norm)) {
          brokenLinks.push(`${page.path} -> ${norm}`);
        }
      }
      graph.set(page.path, links);
    }

    if (brokenLinks.length) {
      errors.push(`[BROKEN_INTERNAL_LINKS=${brokenLinks.length}] sample: ${brokenLinks.slice(0, 5).join(" | ")}`);
    }

    // 4. Verify sitemap has ZERO extra non-published URLs
    const extraInSitemap = [...sitemapUrls].filter((u) => !validPaths.has(u));
    if (extraInSitemap.length) {
      errors.push(`[EXTRA_SITEMAP_URLS] ${extraInSitemap.join(", ")}`);
    }

    // 5. BFS reachability from homepage "/"
    const visited = new Set(["/"]);
    const queue = ["/"];
    while (queue.length) {
      const cur = queue.shift();
      for (const next of graph.get(cur) || []) {
        if (validPaths.has(next) && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    const unreachable = [...validPaths].filter((p) => !visited.has(p));
    if (unreachable.length) {
      errors.push(`[UNREACHABLE_FROM_HOME=${unreachable.length}] sample: ${unreachable.slice(0, 5).join(", ")}`);
    }

    const summary = getInventorySummary();
    console.log("=== SEO VALIDATION REPORT ===");
    console.log("INVENTORY:", JSON.stringify(summary));
    console.log("SUB_SITEMAPS:", JSON.stringify(subSitemaps));
    console.log("SITEMAP_TOTAL_URLS:", sitemapUrls.size);
    console.log("UNIQUE_TITLES:", titles.size, "UNIQUE_DESCS:", descriptions.size, "UNIQUE_CANONICALS:", canonicals.size);
    console.log("REACHABLE_FROM_HOME:", visited.size, "/", validPaths.size);
    console.log("REDIRECT_301_NO_SLASH:", redirCheck.status, redirCheck.headers.location);
    console.log("REDIRECT_301_INDEX_HTML:", idxRedir.status, idxRedir.headers.location);
    console.log("NOT_FOUND_404:", notFound.status);
    console.log("GSC_FILE_STATUS:", gscFile.status);
    console.log("WARNINGS:", warnings.length);
    console.log("ERRORS:", errors.length);
    if (errors.length) {
      console.error(errors.join("\n"));
      process.exitCode = 1;
    } else {
      console.log("ALL_CHECKS_PASSED");
    }
  } finally {
    child.kill("SIGTERM");
  }
}

run().catch((err) => {
  console.error("VALIDATOR_FAILED:", err);
  process.exit(1);
});
