/**
 * Pick a game's puzzles from a pack: a random, non-repeating subset, or all
 * of them if the pack holds fewer than requested.
 */

/**
 * Fisher-Yates shuffle, does not mutate the input.
 * @param {Array} items - Items to shuffle.
 * @returns {Array} A new, shuffled array.
 */
function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Select the puzzles for one game.
 * @param {object[]} puzzles - All puzzles in a pack.
 * @param {number} count - How many puzzles a game should draw.
 * @returns {object[]} Selected puzzles, in play order, with no repeats.
 */
export function selectPuzzles(puzzles, count) {
  const shuffled = shuffle(puzzles);
  return shuffled.slice(0, Math.min(count, puzzles.length));
}
