/**
 * Puzzle data access. Components call these async functions only, never
 * Axios or fetch directly, so the internals can later be swapped to call a
 * PHP API without touching any component.
 */
import axios from 'axios';

/**
 * @typedef {object} PackSummary
 * @property {string} id - Pack identifier.
 * @property {string} title - Display title.
 * @property {string} file - Pack JSON filename under /packs.
 */

/**
 * List the built-in packs available under /public/packs, plus any packs
 * saved in the browser by the editor.
 * @returns {Promise<PackSummary[]>} Available pack summaries.
 */
export async function listPacks() {
  const { data } = await axios.get('/packs/index.json');
  const builtIn = data.packs || [];
  const editorPacks = listEditorPackSummaries();
  return [...builtIn, ...editorPacks];
}

/**
 * Load a full pack by id, checking editor-saved packs first.
 * @param {string} packId - The pack identifier.
 * @returns {Promise<object>} The full pack, including its puzzles.
 */
export async function loadPack(packId) {
  const editorPack = getEditorPack(packId);
  if (editorPack) return editorPack;

  const { data: index } = await axios.get('/packs/index.json');
  const summary = (index.packs || []).find((p) => p.id === packId);
  if (!summary) throw new Error(`Pack "${packId}" not found.`);

  const { data: pack } = await axios.get(`/packs/${summary.file}`);
  return pack;
}

const EDITOR_PACKS_KEY = 'cloudburst.editorPacks';

/**
 * Read all editor-saved packs from localStorage.
 * @returns {Record<string, object>} Packs keyed by id.
 */
function readEditorPacks() {
  try {
    const raw = localStorage.getItem(EDITOR_PACKS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Persist all editor-saved packs to localStorage.
 * @param {Record<string, object>} packs - Packs keyed by id.
 * @returns {void}
 */
function writeEditorPacks(packs) {
  try {
    localStorage.setItem(EDITOR_PACKS_KEY, JSON.stringify(packs));
  } catch {
    // Storage unavailable; editor packs simply won't persist across reloads.
  }
}

/**
 * Save or update a pack created in the editor.
 * @param {object} pack - The full pack to save.
 * @returns {Promise<void>} Resolves once saved.
 */
export async function saveEditorPack(pack) {
  const packs = readEditorPacks();
  packs[pack.id] = pack;
  writeEditorPacks(packs);
}

/**
 * Delete an editor-saved pack.
 * @param {string} packId - The pack identifier.
 * @returns {Promise<void>} Resolves once deleted.
 */
export async function deleteEditorPack(packId) {
  const packs = readEditorPacks();
  delete packs[packId];
  writeEditorPacks(packs);
}

/**
 * Get one editor-saved pack by id, or null if it doesn't exist.
 * @param {string} packId - The pack identifier.
 * @returns {object | null} The pack, or null.
 */
export function getEditorPack(packId) {
  const packs = readEditorPacks();
  return packs[packId] || null;
}

/**
 * List summaries of all editor-saved packs, in the same shape as built-in pack summaries.
 * @returns {PackSummary[]} Editor pack summaries.
 */
export function listEditorPackSummaries() {
  const packs = readEditorPacks();
  return Object.values(packs).map((pack) => ({
    id: pack.id,
    title: pack.title,
    file: null,
    isEditorPack: true,
  }));
}
