/**
 * Game page: plays a round of a chosen pack. Phase 2 plays a single sample
 * puzzle end to end to prove the loop; Phase 3 wires this up to a full
 * 10-puzzle game drawn from `puzzleService`.
 */
import { useParams } from 'react-router-dom';
import { useGameRound } from '../hooks/useGameRound.js';
import { useSpaceBuzzer } from '../hooks/useSpaceBuzzer.js';
import WordCloud from '../components/WordCloud.jsx';
import AnswerBox from '../components/AnswerBox.jsx';
import ScoreBar from '../components/ScoreBar.jsx';
import config from '../lib/config.js';

const SAMPLE_PUZZLE = {
  id: 'home-alone',
  category: 'Film',
  answer: 'Home Alone',
  aliases: [],
  strict: false,
  words: [
    'Family',
    'Airport',
    'Pizza',
    'Attic',
    'Church',
    'Tarantula',
    'Paint tins',
    'Burglars',
    'Kevin',
    'McCallister',
  ],
};

export default function Game() {
  const { packId } = useParams();
  const round = useGameRound(SAMPLE_PUZZLE, config);

  useSpaceBuzzer({
    active: round.phase === 'revealing' || round.phase === 'grace',
    onBuzz: round.buzz,
  });

  return (
    <div className="game-page">
      <p className="game-page__pack-label">Pack: {packId}</p>

      <ScoreBar
        category={SAMPLE_PUZZLE.category}
        puzzleNumber={1}
        totalPuzzles={1}
        score={round.score ?? 0}
        guessEnabled={round.phase === 'revealing' || round.phase === 'grace'}
        onGuess={round.buzz}
      />

      {round.phase === 'countdown' && (
        <p className="game-page__countdown" aria-live="assertive">
          {round.countdownValue}
        </p>
      )}

      {round.phase !== 'countdown' && round.phase !== 'solved' && round.phase !== 'expired' && (
        <WordCloud words={SAMPLE_PUZZLE.words} revealedCount={round.revealedCount} />
      )}

      {round.phase === 'answering' && (
        <AnswerBox
          category={SAMPLE_PUZZLE.category}
          answerTimeMs={config.answerTimeMs}
          wasWrong={round.lastGuessWasWrong}
          onSubmit={round.submitGuess}
          onTimeout={round.answerTimeout}
        />
      )}

      {round.phase === 'solved' && (
        <div className="card">
          <h2>Correct!</h2>
          <p>The answer was {SAMPLE_PUZZLE.answer}.</p>
          <p>You scored {round.score} points.</p>
        </div>
      )}

      {round.phase === 'expired' && (
        <div className="card">
          <h2>Time's up</h2>
          <p>The answer was {SAMPLE_PUZZLE.answer}.</p>
          <p>You scored 0 points.</p>
        </div>
      )}
    </div>
  );
}
