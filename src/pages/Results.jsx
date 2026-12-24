/**
 * Results page: shows the total score, fastest answer, a per-puzzle
 * breakdown and the personal best for the pack just played.
 */
import { Link, useLocation, useNavigate } from 'react-router-dom';

/**
 * Format milliseconds as a short "x.xs" string.
 * @param {number|null} ms - Duration in milliseconds, or null if there isn't one.
 * @returns {string} Formatted duration, or an em dash if there isn't one.
 */
function formatSeconds(ms) {
  if (ms == null) return '—';
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state;

  if (!result) {
    return (
      <div className="card">
        <h1>No game to show</h1>
        <p>Play a pack first to see your results here.</p>
        <Link className="btn" to="/">
          Back to packs
        </Link>
      </div>
    );
  }

  const { packId, total, fastestMs, breakdown, isNewBest, best } = result;

  return (
    <div className="results-page">
      <h1>Results</h1>

      <div className="card results-page__summary">
        <p className="results-page__total">Total score: {total}</p>
        <p>Fastest correct answer: {formatSeconds(fastestMs)}</p>
        <p>
          Personal best for this pack: {best}
          {isNewBest && <span className="results-page__new-best"> — new best!</span>}
        </p>
      </div>

      <table className="results-page__breakdown">
        <caption className="visually-hidden">Per-puzzle results</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Answer</th>
            <th scope="col">Result</th>
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {breakdown.map((row) => (
            <tr key={row.puzzleId}>
              <td>{row.category}</td>
              <td>{row.answer}</td>
              <td>{row.correct ? 'Correct' : 'Missed'}</td>
              <td>{row.score}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="results-page__actions">
        <button type="button" className="btn" onClick={() => navigate(`/play/${packId}`)}>
          Play again
        </button>
        <Link className="btn btn--secondary" to="/">
          Back to packs
        </Link>
      </div>
    </div>
  );
}
