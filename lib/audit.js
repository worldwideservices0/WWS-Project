/* ==========================================================================
   Worldwide Services — Admin Audit Log (in-memory, zero dependencies)
   Logs all authenticated admin actions: logins, password changes, resets,
   lead status updates and deletions. Each entry is stamped with a monotonic
   timestamp and serialised to JSON before console logging.
   ========================================================================== */
"use strict";

const MAX_RECORDS = 500;
const auditRecords = [];

function audit(event, data = {}) {
  const rec = {
    ts: Date.now(),
    event: String(event),
    ...data
  };
  auditRecords.push(rec);
  if (auditRecords.length > MAX_RECORDS) {
    auditRecords.splice(0, auditRecords.length - MAX_RECORDS);
  }
  console.log(`[AUDIT] ${event} ${JSON.stringify(data)}`);
}

function getRecent(limit = 50) {
  return auditRecords.slice(-limit);
}

module.exports = { audit, getRecent };
