/**
 * Score and personal-best data access, backed by localStorage. Components
 * call these async functions only, never localStorage directly, so the
 * internals can later be swapped to call a PHP API without touching any
 * component.
 */

const BESTS_KEY = 'cloudburst.bests';
const SETTINGS_KEY = 'cloudburst.settings';

/**
 * Read a JSON value from localStorage, falling back when storage is
 * unavailable or the value is missing or corrupt.
 * @param {string} key - Storage key.
 * @param {*} fallback - Value to return if reading fails.
 * @returns {*} Parsed value or the fallback.
 */
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Write a JSON value to localStorage, silently doing nothing if storage is
 * unavailable.
 * @param {string} key - Storage key.
 * @param {*} value - Value to serialise and store.
 * @returns {void}
 */
function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable; game still plays without saved bests.
  }
}

/**
 * @typedef {object} GameResult
 * @property {string} packId - The pack that was played.
 * @property {number} total - Total score for the game.
 * @property {number} fastestMs - Fastest correct-answer time in the game.
 * @property {{puzzleId: string, score: number, correct: boolean}[]} breakdown - Per-puzzle results.
 */

/**
 * Get the personal best total score for a pack.
 * @param {string} packId - The pack identifier.
 * @returns {Promise<number | null>} Best total score, or null if never played.
 */
export async function getBest(packId) {
  const bests = readJson(BESTS_KEY, {});
  return bests[packId] ?? null;
}

/**
 * Get all personal bests, keyed by pack id.
 * @returns {Promise<Record<string, number>>} Bests by pack id.
 */
export async function getAllBests() {
  return readJson(BESTS_KEY, {});
}

/**
 * Record a completed game's result, updating the personal best if beaten.
 * @param {GameResult} result - The finished game's result.
 * @returns {Promise<{isNewBest: boolean, best: number}>} Whether this beat the previous best, and the current best.
 */
export async function recordResult(result) {
  const bests = readJson(BESTS_KEY, {});
  const previousBest = bests[result.packId] ?? 0;
  const isNewBest = result.total > previousBest;
  if (isNewBest) {
    bests[result.packId] = result.total;
    writeJson(BESTS_KEY, bests);
  }
  return { isNewBest, best: isNewBest ? result.total : previousBest };
}

/**
 * Get saved settings such as mute state.
 * @returns {Promise<{muted: boolean}>} Current settings.
 */
export async function getSettings() {
  return readJson(SETTINGS_KEY, { muted: false });
}

/**
 * Save settings such as mute state.
 * @param {{muted: boolean}} settings - Settings to persist.
 * @returns {Promise<void>} Resolves once saved.
 */
export async function saveSettings(settings) {
  writeJson(SETTINGS_KEY, settings);
}
