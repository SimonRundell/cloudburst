/**
 * A single pack summary shown on the Home page: title, personal best and a
 * link to play.
 */
import { Link } from 'react-router-dom';

/**
 * @param {object} props
 * @param {string} props.id - Pack identifier.
 * @param {string} props.title - Pack title.
 * @param {number|null} props.best - Personal best score for this pack, or null if never played.
 * @returns {JSX.Element} The pack card.
 */
export default function PackCard({ id, title, best }) {
  return (
    <div className="card pack-card">
      <h2 className="pack-card__title">{title}</h2>
      <p className="pack-card__best">
        {best != null ? `Personal best: ${best}` : 'Not played yet'}
      </p>
      <Link className="btn pack-card__play" to={`/play/${id}`} aria-label={`Play ${title}`}>
        Play
      </Link>
    </div>
  );
}
