/* ==========================================================================
   Worldwide Services — Database Connection Config
   --------------------------------------------------------------------------
   Supported modes:
     "auto"  -> Uses live Turso backend (/api/*) whenever served over
                http:// or https:// (node server.js, Vercel, Render, VPS).
                Falls back to browser localStorage preview ONLY on file://.
     "api"   -> Forces backend REST API (set baseUrl if hosted separately).
     "local" -> Forces local browser preview only.

   SECURITY: NEVER paste TURSO_AUTH_TOKEN into this file!
             Put TURSO_AUTH_TOKEN in .env or host Environment Variables.
   ========================================================================== */

window.WWS_DB_CONFIG = {
  mode: "auto",
  allowedAdminEmail: "worldwideservices0011@gmail.com",
  api: {
    baseUrl: "" // Empty = same-origin "/api" (recommended for server.js & Vercel)
  }
};
