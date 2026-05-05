// Fail-fast environment validator to make deployment errors explicit in logs.
// This avoids silent startup hangs that surface as 504 Gateway Time-out.

// Ensure .env is loaded first (dotenv may already be loaded by Strapi, but this is safe)
require('dotenv').config();

const required = [
  'APP_KEYS',
  'ADMIN_JWT_SECRET',
  'API_TOKEN_SALT',
  'TRANSFER_TOKEN_SALT',
  'ENCRYPTION_KEY',
];

/**
 * Check for placeholder-like secret values.
 * @param {string|undefined|null} v
 * @returns {boolean}
 */
function looksLikePlaceholder(v) {
  if (!v) return true;
  const low = String(v).toLowerCase();
  return low.includes('tobemodified') || low.includes('tobemod') || low.includes('tobemodified');
}

const missing = required.filter((k) => !process.env[k] || looksLikePlaceholder(process.env[k]));

// Database checks: if using postgres or mysql, ensure minimal connection info is present.
const dbClient = (process.env.DATABASE_CLIENT || '').toLowerCase();
if (dbClient === 'postgres' || dbClient === 'postgresql' || dbClient === 'mysql') {
  const dbMissing = !process.env.DATABASE_URL && !process.env.DATABASE_HOST && !process.env.DATABASE_NAME;
  if (dbMissing) missing.push('DATABASE_URL or DATABASE_HOST/DATABASE_NAME');
}

if (missing.length) {
  const msg = `Missing or placeholder environment variables: ${missing.join(', ')}.\n` +
    `Set these in Strapi Cloud (Project > Settings > Environment variables) or provide a valid .env before deployment.`;
  // Print a clear error and throw to cause the process to exit early with a visible log.
  // Strapi Cloud will show this error instead of timing out with a 504.
  // eslint-disable-next-line no-console
  console.error('\n[ENV VALIDATION ERROR] ' + msg + '\n');
  throw new Error(msg);
}

// If all good, expose a small helper in case other code wants to check again.
module.exports = {
  validate: () => true,
};
