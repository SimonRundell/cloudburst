/**
 * A single pack summary shown on the Home page: title, personal best and a
 * link to play. Cycles through five flat poster colours by index so the
 * pack list reads as a grid of colour blocks.
 */
import { Link } from 'react-router-dom';

const VARIANTS = ['', 'pack-card--b', 'pack-card--c', 'pack-card--d', 'pack-card--e'];

/**
 * @param {object} props
 * @param {string} props.id - Pack identifier.
 * @param {string} props.title - Pack title.
 * @param {number|null} props.best - Personal best score for this pack, or null if never played.
 * @param {number} props.index - Position in the pack list, used to cycle the colour.
 * @returns {JSX.Element} The pack card.
 */
export default function PackCard({ id, title, best, index }) {
  const variant = VARIANTS[index % VARIANTS.length];

  return (
    <div className={`card pack-card ${variant}`.trim()}>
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
