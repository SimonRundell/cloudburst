/**
 * Admin password check for the puzzle editor. The password itself is never
 * stored anywhere — only a SHA-256 hash, imported at build time from
 * .admin.json (set via `npm run set-admin-password -- <password>`).
 *
 * This is a deterrent, not real security: anything imported at build time
 * ends up in the JavaScript bundle, so the hash is visible to anyone who
 * opens dev tools, and the check itself can be patched around by someone
 * who knows how. It stops casual snooping; it does not stop a determined
 * attacker.
 */
import admin from '../../.admin.json';

/**
 * SHA-256 hash a string, returned as lowercase hex.
 * @param {string} text - Text to hash.
 * @returns {Promise<string>} Hex-encoded digest.
 */
async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Check a candidate password against the stored admin password hash.
 * @param {string} candidate - The password the user typed.
 * @returns {Promise<boolean>} True if it matches.
 */
export async function checkAdminPassword(candidate) {
  const hash = await sha256Hex(candidate);
  return hash === admin.passwordHash;
}
