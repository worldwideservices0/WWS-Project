/* ==========================================================================
   Zero-Dependency Turso (libSQL) HTTP v2 Pipeline Client
   Works identically on Node.js 18+, Vercel Serverless, Render, Railway, VPS.
   Never imports native binaries and never exposes TURSO_AUTH_TOKEN to browsers.
   ========================================================================== */
"use strict";

function normalizeTursoHttpUrl(rawUrl) {
  const url = String(rawUrl || "").trim();
  if (!url) throw new Error("Missing TURSO_DATABASE_URL environment variable.");
  return url
    .replace(/^libsql:\/\//i, "https://")
    .replace(/^wss:\/\//i, "https://")
    .replace(/^ws:\/\//i, "http://")
    .replace(/\/+$/, "");
}

function encodeArg(val) {
  if (val === null || val === undefined) return { type: "null" };
  if (typeof val === "boolean") return { type: "integer", value: val ? "1" : "0" };
  if (typeof val === "number") {
    if (Number.isInteger(val)) return { type: "integer", value: String(val) };
    return { type: "float", value: val };
  }
  return { type: "text", value: String(val) };
}

function decodeValue(cell) {
  if (!cell || cell.type === "null") return null;
  if (cell.type === "integer") return Number(cell.value);
  if (cell.type === "float") return Number(cell.value);
  return cell.value;
}

function getConfig() {
  const url = normalizeTursoHttpUrl(
    process.env.TURSO_DATABASE_URL || "libsql://world-db-world-wide-services.aws-ap-south-1.turso.io"
  );
  const authToken = String(process.env.TURSO_AUTH_TOKEN || "").trim();
  if (!authToken) {
    throw new Error("TURSO_AUTH_TOKEN is not set. Add it to .env or your host environment variables.");
  }
  return { url, authToken };
}

async function pipeline(statements) {
  const { url, authToken } = getConfig();
  const requests = statements.map((s) => ({
    type: "execute",
    stmt: {
      sql: s.sql,
      args: (s.args || []).map(encodeArg)
    }
  }));
  requests.push({ type: "close" });

  const res = await fetch(`${url}/v2/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ requests })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Turso HTTP error ${res.status}: ${errText.slice(0, 240)}`);
  }

  const data = await res.json();
  const results = data.results || [];
  return statements.map((_, idx) => {
    const item = results[idx];
    if (!item) throw new Error("Incomplete Turso pipeline response.");
    if (item.type === "error") {
      throw new Error(item.error?.message || "Turso SQL execution failed.");
    }
    const result = item.response?.result || {};
    const cols = (result.cols || []).map((c) => c.name);
    const rows = (result.rows || []).map((row) => {
      const obj = {};
      cols.forEach((col, ci) => { obj[col] = decodeValue(row[ci]); });
      return obj;
    });
    return {
      cols,
      rows,
      affectedRowCount: result.affected_row_count || 0
    };
  });
}

async function query(sql, args = []) {
  const [res] = await pipeline([{ sql, args }]);
  return res;
}

let schemaReadyPromise = null;
async function ensureSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = pipeline([
      {
        sql: `CREATE TABLE IF NOT EXISTS service_requests (
          id TEXT PRIMARY KEY,
          ticket_id TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 120),
          phone TEXT NOT NULL CHECK (length(trim(phone)) BETWEEN 7 AND 24),
          email TEXT NOT NULL DEFAULT '' CHECK (length(email) <= 160),
          appliance TEXT NOT NULL CHECK (length(trim(appliance)) BETWEEN 2 AND 120),
          issue TEXT NOT NULL DEFAULT '' CHECK (length(issue) <= 600),
          locality TEXT NOT NULL CHECK (length(trim(locality)) BETWEEN 2 AND 120),
          preferred_slot TEXT NOT NULL DEFAULT 'Same Day — Next Available',
          source TEXT NOT NULL DEFAULT 'website-form',
          status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Scheduled', 'Completed', 'Cancelled')),
          notes TEXT NOT NULL DEFAULT '' CHECK (length(notes) <= 1000),
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        )`
      },
      {
        sql: `CREATE INDEX IF NOT EXISTS idx_service_requests_created_at ON service_requests (created_at DESC)`
      },
      {
        sql: `CREATE INDEX IF NOT EXISTS idx_service_requests_status ON service_requests (status)`
      },
      {
        sql: `CREATE TABLE IF NOT EXISTS admin_account (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          email TEXT NOT NULL UNIQUE CHECK (lower(email) = 'worldwideservices0011@gmail.com'),
          password_hash TEXT NOT NULL,
          password_salt TEXT NOT NULL,
          token_version INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
          updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        )`
      },
      {
        sql: `CREATE TABLE IF NOT EXISTS password_resets (
          id TEXT PRIMARY KEY,
          code_hash TEXT NOT NULL,
          code_salt TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          expires_at INTEGER NOT NULL,
          used INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        )`
      }
    ]).catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

module.exports = { query, pipeline, ensureSchema, normalizeTursoHttpUrl };
