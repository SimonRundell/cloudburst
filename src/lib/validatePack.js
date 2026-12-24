/**
 * Pure validation for puzzle packs, used before export or play in the editor.
 */

const STOP_WORDS = new Set(['the', 'of', 'and', 'a', 'an']);

/**
 * Split an answer into its significant words, dropping common stop words.
 * @param {string} answer - The puzzle's accepted answer.
 * @returns {string[]} Lower-case significant words.
 */
function significantWords(answer) {
  return answer
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter((w) => w && !STOP_WORDS.has(w));
}

/**
 * Validate a single puzzle.
 * @param {object} puzzle - A puzzle from a pack.
 * @returns {string[]} Human-readable problems with this puzzle, empty if valid.
 */
export function validatePuzzle(puzzle) {
  const errors = [];

  if (!puzzle.answer || !puzzle.answer.trim()) {
    errors.push('Answer is missing.');
  }
  if (!puzzle.category || !puzzle.category.trim()) {
    errors.push('Category is missing.');
  }

  const words = puzzle.words || [];
  if (words.length < 8 || words.length > 15) {
    errors.push(`Puzzle has ${words.length} words; needs 8 to 15.`);
  }

  const seen = new Set();
  for (const word of words) {
    if (!word || !word.trim()) {
      errors.push('A word is blank.');
      continue;
    }
    const key = word.trim().toLowerCase();
    if (seen.has(key)) {
      errors.push(`Word "${word}" is duplicated.`);
    }
    seen.add(key);
  }

  if (puzzle.answer) {
    const sigWords = significantWords(puzzle.answer);
    for (const word of words) {
      if (!word) continue;
      const lower = word.toLowerCase();
      for (const sig of sigWords) {
        if (sig.length > 2 && lower.includes(sig)) {
          errors.push(`Word "${word}" gives away the answer ("${sig}").`);
        }
      }
    }
  }

  return errors;
}

/**
 * Validate an entire pack.
 * @param {object} pack - A puzzle pack.
 * @returns {{valid: boolean, errors: Record<string, string[]>}} Per-puzzle errors, keyed by puzzle id or index.
 */
export function validatePack(pack) {
  const errors = {};

  if (!pack.id || !pack.title) {
    errors._pack = ['Pack is missing an id or title.'];
  }

  (pack.puzzles || []).forEach((puzzle, i) => {
    const puzzleErrors = validatePuzzle(puzzle);
    if (puzzleErrors.length > 0) {
      errors[puzzle.id || `#${i}`] = puzzleErrors;
    }
  });

  return { valid: Object.keys(errors).length === 0, errors };
}
