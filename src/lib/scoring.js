/**
 * Pure scoring functions for a Cloudburst round. No React, no side effects,
 * so these can be unit tested on their own.
 */

/**
 * @typedef {object} ScoringConfig
 * @property {number} revealIntervalMs - Gap between word reveals.
 * @property {number} graceMs - Grace period after the last word before the round expires.
 * @property {number} maxPoints - Points awarded for an instant correct answer.
 * @property {number} minPoints - Points awarded for a correct answer right at the end of grace.
 * @property {number} wrongPenalty - Points deducted per wrong guess.
 */

/**
 * Total duration of a round, from the first word reveal to the end of grace.
 * @param {number} wordCount - Number of words in the puzzle.
 * @param {ScoringConfig} config - Scoring configuration.
 * @returns {number} Duration in milliseconds.
 */
export function roundDuration(wordCount, config) {
  return (wordCount - 1) * config.revealIntervalMs + config.graceMs;
}

/**
 * Score a correct answer given elapsed reveal/grace time and prior wrong guesses.
 * @param {object} params
 * @param {number} params.wordCount - Number of words in the puzzle.
 * @param {number} params.elapsedMs - Time spent revealing or in grace, never typing time.
 * @param {number} params.wrongGuesses - Number of incorrect guesses made before this one.
 * @param {ScoringConfig} params.config - Scoring configuration.
 * @returns {number} Final score, never negative.
 */
export function scoreRound({ wordCount, elapsedMs, wrongGuesses, config }) {
  const duration = roundDuration(wordCount, config);
  const clampedElapsed = Math.min(Math.max(elapsedMs, 0), duration);
  const base = Math.round(
    config.maxPoints - (config.maxPoints - config.minPoints) * (clampedElapsed / duration)
  );
  return Math.max(0, base - wrongGuesses * config.wrongPenalty);
}
