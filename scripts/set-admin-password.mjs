/**
 * Sets the puzzle editor's admin password. Hashes the given password with
 * SHA-256 and writes it to .admin.json — the plaintext password is never
 * written anywhere, only its hash. Rebuild (npm run build) for a production
 * build to pick up the change; the dev server picks it up on save.
 *
 * Usage: node scripts/set-admin-password.mjs <new-password>
 */
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run set-admin-password -- <new-password>');
  process.exit(1);
}

const hash = createHash('sha256').update(password).digest('hex');
const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(projectRoot, '.admin.json');

writeFileSync(target, JSON.stringify({ passwordHash: hash }, null, 2) + '\n');
console.log('Admin password updated. Restart the dev server or rebuild for it to take effect.');
