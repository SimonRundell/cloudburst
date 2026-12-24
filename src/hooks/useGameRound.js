/**
 * Game round state machine for a single puzzle.
 *
 * States: countdown -> revealing <-> answering
 *                       revealing -> grace     <-> answering
 *                       answering -> solved
 *                       grace     -> expired
 *
 * Time is measured from performance.now() deltas, accumulated only while
 * revealing or in grace (never while answering, counting down, or while the
 * browser tab is hidden).
 */
import { useReducer, useEffect, useRef, useCallback } from 'react';
import { scoreRound, roundDuration } from '../lib/scoring.js';
import { checkAnswer } from '../lib/answerMatch.js';

const COUNTDOWN_STEPS = [3, 2, 1];
const COUNTDOWN_STEP_MS = 800;

/**
 * @typedef {object} RoundState
 * @property {'countdown'|'revealing'|'answering'|'grace'|'solved'|'expired'} phase - Current machine state.
 * @property {number} countdownValue - Number shown during countdown, 0 once revealing starts.
 * @property {number} elapsedMs - Time spent revealing or in grace so far.
 * @property {number} revealedCount - How many words are currently shown.
 * @property {number} wrongGuesses - Count of wrong or timed-out answers this round.
 * @property {'revealing'|'grace'|null} answeringFrom - Which phase the player buzzed in from, while answering.
 * @property {number|null} score - Final score, set once solved.
 * @property {boolean} lastGuessWasWrong - True right after a wrong guess, for feedback.
 */

function initialState() {
  return {
    phase: 'countdown',
    countdownValue: COUNTDOWN_STEPS[0],
    elapsedMs: 0,
    revealedCount: 0,
    wrongGuesses: 0,
    answeringFrom: null,
    score: null,
    lastGuessWasWrong: false,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'COUNTDOWN_TICK': {
      const nextValue = state.countdownValue - 1;
      if (nextValue <= 0) {
        return { ...state, phase: 'revealing', countdownValue: 0 };
      }
      return { ...state, countdownValue: nextValue };
    }

    case 'TICK': {
      if (state.phase !== 'revealing' && state.phase !== 'grace') return state;

      const elapsedMs = state.elapsedMs + action.deltaMs;
      const { wordCount, config } = action;
      const revealedCount = Math.min(
        wordCount,
        Math.floor(elapsedMs / config.revealIntervalMs) + 1
      );
      const lastWordAt = (wordCount - 1) * config.revealIntervalMs;

      if (state.phase === 'revealing' && elapsedMs >= lastWordAt) {
        return { ...state, elapsedMs, revealedCount: wordCount, phase: 'grace' };
      }

      const duration = roundDuration(wordCount, config);
      if (state.phase === 'grace' && elapsedMs >= duration) {
        return { ...state, elapsedMs, revealedCount: wordCount, phase: 'expired' };
      }

      return { ...state, elapsedMs, revealedCount };
    }

    case 'BUZZ': {
      if (state.phase !== 'revealing' && state.phase !== 'grace') return state;
      return { ...state, phase: 'answering', answeringFrom: state.phase, lastGuessWasWrong: false };
    }

    case 'SUBMIT_CORRECT': {
      if (state.phase !== 'answering') return state;
      return { ...state, phase: 'solved', score: action.score };
    }

    case 'SUBMIT_WRONG':
    case 'ANSWER_TIMEOUT': {
      if (state.phase !== 'answering') return state;
      return {
        ...state,
        phase: state.answeringFrom,
        answeringFrom: null,
        wrongGuesses: state.wrongGuesses + 1,
        lastGuessWasWrong: true,
      };
    }

    default:
      return state;
  }
}

/**
 * Run a single puzzle round: countdown, word reveal, buzz-in, answer and
 * scoring. Pauses whenever the browser tab is hidden.
 * @param {object} puzzle - The puzzle being played, with a `words` array.
 * @param {import('../lib/config.js').default} config - Timing and scoring configuration.
 * @returns {object} Round state plus `buzz`, `submitGuess` and `answerDeadlineMs` controls.
 */
export function useGameRound(puzzle, config) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const lastTickRef = useRef(null);
  const pausedRef = useRef(false);
  const wordCount = puzzle.words.length;

  useEffect(() => {
    const handleVisibility = () => {
      pausedRef.current = document.hidden;
      if (!document.hidden) lastTickRef.current = performance.now();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    if (state.phase !== 'countdown') return undefined;
    const timer = setTimeout(() => dispatch({ type: 'COUNTDOWN_TICK' }), COUNTDOWN_STEP_MS);
    return () => clearTimeout(timer);
  }, [state.phase, state.countdownValue]);

  useEffect(() => {
    if (state.phase !== 'revealing' && state.phase !== 'grace') {
      lastTickRef.current = null;
      return undefined;
    }

    lastTickRef.current = performance.now();
    let frameId;

    const tick = (now) => {
      if (!pausedRef.current && lastTickRef.current != null) {
        const deltaMs = now - lastTickRef.current;
        dispatch({ type: 'TICK', deltaMs, wordCount, config });
      }
      lastTickRef.current = now;
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [state.phase, wordCount, config]);

  const buzz = useCallback(() => dispatch({ type: 'BUZZ' }), []);

  const submitGuess = useCallback(
    (guess) => {
      if (!guess || !guess.trim()) return;
      if (checkAnswer(guess, puzzle)) {
        const score = scoreRound({
          wordCount,
          elapsedMs: state.elapsedMs,
          wrongGuesses: state.wrongGuesses,
          config,
        });
        dispatch({ type: 'SUBMIT_CORRECT', score });
      } else {
        dispatch({ type: 'SUBMIT_WRONG' });
      }
    },
    [puzzle, wordCount, state.elapsedMs, state.wrongGuesses, config]
  );

  const answerTimeout = useCallback(() => dispatch({ type: 'ANSWER_TIMEOUT' }), []);

  return { ...state, wordCount, buzz, submitGuess, answerTimeout };
}
