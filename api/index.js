/* ==========================================================================
   Vercel Serverless Entrypoint — /api/(.*)
   Zero dependencies. Reads TURSO_DATABASE_URL & TURSO_AUTH_TOKEN from env.
   ========================================================================== */
"use strict";

const { handleApi } = require("../lib/wws-api");

module.exports = async function handler(req, res) {
  return handleApi(req, res);
};
