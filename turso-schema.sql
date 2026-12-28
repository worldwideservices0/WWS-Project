-- ==========================================================================
-- Worldwide Services — Turso (libSQL / SQLite) Schema
-- Database: libsql://world-db-world-wide-services.aws-ap-south-1.turso.io
--
-- Security guarantee:
--   admin_account enforces id = 1 AND lower(email) = 'worldwideservices0011@gmail.com'
--   so it is impossible at the database level to create a second admin account
--   or register any other email address.
--
-- Note: The API server also runs these CREATE IF NOT EXISTS statements
-- automatically on startup, or you can run this file directly via Turso CLI:
--   turso db shell world-db < turso-schema.sql
-- ==========================================================================

CREATE TABLE IF NOT EXISTS service_requests (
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
);

CREATE INDEX IF NOT EXISTS idx_service_requests_created_at
  ON service_requests (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_service_requests_status
  ON service_requests (status);

-- Single-admin-only lock table (ONLY worldwideservices0011@gmail.com permitted)
CREATE TABLE IF NOT EXISTS admin_account (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  email TEXT NOT NULL UNIQUE CHECK (lower(email) = 'worldwideservices0011@gmail.com'),
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  token_version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Single-use hashed 6-digit password reset codes (15-min expiry, max 5 attempts)
CREATE TABLE IF NOT EXISTS password_resets (
  id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  code_salt TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
