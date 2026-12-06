/**
 * MySQL errors that mean "the database is not reachable / not ready yet"
 * (server off, wrong credentials, database or tables not created yet).
 * Routes answer these with 503 and a clear message instead of a vague 500.
 */
const DB_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'ER_NO_SUCH_TABLE',
]);

function isDbUnavailable(error) {
  if (!error) return false;
  if (DB_UNAVAILABLE_CODES.has(error.code)) return true;
  // mysql2 pools wrap connection failures in an AggregateError on some platforms
  return Array.isArray(error.errors) && error.errors.some((e) => DB_UNAVAILABLE_CODES.has(e.code));
}

const DB_UNAVAILABLE_MESSAGE =
  'Server belum terhubung ke database. Pastikan MySQL sudah berjalan, lalu coba lagi sebentar.';

module.exports = { isDbUnavailable, DB_UNAVAILABLE_MESSAGE };
