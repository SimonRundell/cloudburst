/**
 * Pure answer-checking functions. Normalises guesses and accepted answers,
 * then allows small spelling slips by Levenshtein distance.
 */

/**
 * Lower-case, strip accents, expand "&", remove punctuation, collapse spaces
 * and drop a leading "the"/"a"/"an".
 * @param {string} text - Raw guess or accepted answer.
 * @returns {string} Normalised text.
 */
export function normalise(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|a|an)\s+/, '');
}

/**
 * Levenshtein edit distance between two strings.
 * @param {string} a - First string.
 * @param {string} b - Second string.
 * @returns {number} Minimum number of single-character edits to turn a into b.
 */
export function levenshtein(a, b) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dist = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i++) dist[i][0] = i;
  for (let j = 0; j < cols; j++) dist[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dist[i][j] = Math.min(
        dist[i - 1][j] + 1,
        dist[i][j - 1] + 1,
        dist[i - 1][j - 1] + cost
      );
    }
  }

  return dist[rows - 1][cols - 1];
}

/**
 * How many edits are allowed for an accepted answer of this length.
 * @param {string} normalisedAnswer - A normalised accepted answer.
 * @returns {number} Allowed edit distance.
 */
export function editsAllowed(normalisedAnswer) {
  const len = normalisedAnswer.length;
  if (len <= 4) return 0;
  if (len <= 10) return 1;
  return 2;
}

/**
 * Extract the sequence of digit runs in a string, e.g. "toy story 2" -> ["2"].
 * @param {string} text - Normalised text.
 * @returns {string[]} Digit runs in order.
 */
function digitRuns(text) {
  return text.match(/\d+/g) || [];
}

/**
 * Check whether numbers in the guess match the numbers in the accepted answer exactly.
 * @param {string} normalisedGuess - Normalised guess.
 * @param {string} normalisedAnswer - Normalised accepted answer.
 * @returns {boolean} True if the digit runs are identical.
 */
function numbersMatch(normalisedGuess, normalisedAnswer) {
  const guessDigits = digitRuns(normalisedGuess);
  const answerDigits = digitRuns(normalisedAnswer);
  if (guessDigits.length !== answerDigits.length) return false;
  return guessDigits.every((d, i) => d === answerDigits[i]);
}

/**
 * Check a single guess against one accepted answer (the main answer or an alias).
 * @param {string} normalisedGuess - Normalised guess.
 * @param {string} rawAnswer - An accepted answer, not yet normalised.
 * @param {boolean} strict - If true, no spelling slips are allowed.
 * @returns {boolean} True if the guess is accepted.
 */
function matchesOne(normalisedGuess, rawAnswer, strict) {
  const normalisedAnswer = normalise(rawAnswer);
  if (normalisedGuess === normalisedAnswer) return true;
  if (strict) return false;
  if (!numbersMatch(normalisedGuess, normalisedAnswer)) return false;

  const allowed = editsAllowed(normalisedAnswer);
  if (allowed === 0) return false;
  return levenshtein(normalisedGuess, normalisedAnswer) <= allowed;
}

/**
 * Check a player's guess against a puzzle's answer and aliases.
 * @param {string} guess - Raw player input.
 * @param {object} puzzle - The puzzle being answered.
 * @param {string} puzzle.answer - The main accepted answer.
 * @param {string[]} [puzzle.aliases] - Other accepted answers.
 * @param {boolean} [puzzle.strict] - If true, no spelling slips are allowed.
 * @returns {boolean} True if the guess is correct.
 */
export function checkAnswer(guess, puzzle) {
  const normalisedGuess = normalise(guess);
  if (!normalisedGuess) return false;

  const strict = Boolean(puzzle.strict);
  const candidates = [puzzle.answer, ...(puzzle.aliases || [])];
  return candidates.some((candidate) => matchesOne(normalisedGuess, candidate, strict));
}
