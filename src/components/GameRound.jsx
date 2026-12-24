/**
 * Plays a single puzzle round: countdown, word reveal, buzz-in, answer and
 * scoring, then reports the result so the parent `Game` page can move on to
 * the next puzzle or finish the game.
 */
import { useEffect, useRef, useState } from 'react';
import { useGameRound } from '../hooks/useGameRound.js';
import { useSpaceBuzzer } from '../hooks/useSpaceBuzzer.js';
import WordCloud from './WordCloud.jsx';
import AnswerBox from './AnswerBox.jsx';
import ScoreBar from './ScoreBar.jsx';
import AnswerFeedback from './AnswerFeedback.jsx';

/**
 * @param {object} props
 * @param {object} props.puzzle - The puzzle to play.
 * @param {import('../lib/config.js').default} props.config - Timing and scoring configuration.
 * @param {number} props.puzzleNumber - 1-based index of this puzzle in the game.
 * @param {number} props.totalPuzzles - Total puzzles in this game.
 * @param {number} props.runningScore - Score accumulated before this puzzle.
 * @param {ReturnType<import('../hooks/useSound.js').useSound>} props.sound - Shared sound controls.
 * @param {(result: {puzzleId: string, category: string, answer: string, score: number, correct: boolean, elapsedMs: number}) => void} props.onFinish - Called once this round ends.
 * @param {() => void} props.onNext - Called when the player chooses to continue.
 * @returns {JSX.Element} The round.
 */
export default function GameRound({
  puzzle,
  config,
  puzzleNumber,
  totalPuzzles,
  runningScore,
  sound,
  onFinish,
  onNext,
}) {
  const round = useGameRound(puzzle, config);
  const finishedRef = useRef(false);
  const lastRevealedRef = useRef(0);
  const lastWrongRef = useRef(0);
  const [feedback, setFeedback] = useState(null);

  useSpaceBuzzer({
    active: round.phase === 'revealing' || round.phase === 'grace',
    onBuzz: round.buzz,
  });

  useEffect(() => {
    if (round.revealedCount > lastRevealedRef.current) {
      lastRevealedRef.current = round.revealedCount;
      sound.tick();
    }
  }, [round.revealedCount, sound]);

  useEffect(() => {
    if (round.wrongGuesses > lastWrongRef.current) {
      lastWrongRef.current = round.wrongGuesses;
      sound.wrong();
      setFeedback('wrong');
    }
  }, [round.wrongGuesses, sound]);

  useEffect(() => {
    if (finishedRef.current) return;
    if (round.phase === 'solved') {
      finishedRef.current = true;
      sound.correct();
      setFeedback('correct');
      onFinish({
        puzzleId: puzzle.id,
        category: puzzle.category,
        answer: puzzle.answer,
        score: round.score,
        correct: true,
        elapsedMs: round.elapsedMs,
      });
    } else if (round.phase === 'expired') {
      finishedRef.current = true;
      onFinish({
        puzzleId: puzzle.id,
        category: puzzle.category,
        answer: puzzle.answer,
        score: 0,
        correct: false,
        elapsedMs: round.elapsedMs,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.phase]);

  const handleBuzz = () => {
    sound.buzz();
    round.buzz();
  };

  return (
    <div className="game-page">
      {feedback && <AnswerFeedback type={feedback} onDone={() => setFeedback(null)} />}

      <ScoreBar
        category={puzzle.category}
        puzzleNumber={puzzleNumber}
        totalPuzzles={totalPuzzles}
        score={runningScore}
        guessEnabled={round.phase === 'revealing' || round.phase === 'grace'}
        onGuess={handleBuzz}
      />

      {round.phase === 'countdown' && (
        <p className="game-page__countdown" aria-live="assertive">
          {round.countdownValue}
        </p>
      )}

      {round.phase !== 'countdown' && round.phase !== 'solved' && round.phase !== 'expired' && (
        <WordCloud words={puzzle.words} revealedCount={round.revealedCount} />
      )}

      {round.phase === 'answering' && (
        <AnswerBox
          category={puzzle.category}
          answerTimeMs={config.answerTimeMs}
          wasWrong={round.lastGuessWasWrong}
          onSubmit={round.submitGuess}
          onTimeout={round.answerTimeout}
        />
      )}

      {round.phase === 'solved' && (
        <div className="card">
          <h2>Correct!</h2>
          <p>The answer was {puzzle.answer}.</p>
          <p>You scored {round.score} points.</p>
          <button type="button" className="btn" onClick={onNext} autoFocus>
            {puzzleNumber < totalPuzzles ? 'Next puzzle' : 'See results'}
          </button>
        </div>
      )}

      {round.phase === 'expired' && (
        <div className="card">
          <h2>Time&rsquo;s up</h2>
          <p>The answer was {puzzle.answer}.</p>
          <p>You scored 0 points.</p>
          <button type="button" className="btn" onClick={onNext} autoFocus>
            {puzzleNumber < totalPuzzles ? 'Next puzzle' : 'See results'}
          </button>
        </div>
      )}
    </div>
  );
}
