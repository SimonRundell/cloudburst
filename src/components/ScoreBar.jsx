/**
 * Top bar during a round: category, puzzle number, running score and the
 * on-screen Guess button (the mouse/touch equivalent of pressing space).
 */

/**
 * @param {object} props
 * @param {string} props.category - The current puzzle's category.
 * @param {number} props.puzzleNumber - 1-based index of the current puzzle.
 * @param {number} props.totalPuzzles - Total puzzles in this game.
 * @param {number} props.score - Running total score so far.
 * @param {boolean} props.guessEnabled - Whether the Guess button should be clickable.
 * @param {() => void} props.onGuess - Called when Guess is pressed.
 * @returns {JSX.Element} The score bar.
 */
export default function ScoreBar({ category, puzzleNumber, totalPuzzles, score, guessEnabled, onGuess }) {
  return (
    <div className="score-bar">
      <div className="score-bar__info">
        <span className="score-bar__category">{category}</span>
        <span className="score-bar__puzzle-number">
          Puzzle {puzzleNumber} of {totalPuzzles}
        </span>
        <span className="score-bar__score">Score: {score}</span>
      </div>
      <button
        type="button"
        className="btn score-bar__guess"
        onClick={onGuess}
        disabled={!guessEnabled}
      >
        Guess
      </button>
    </div>
  );
}
