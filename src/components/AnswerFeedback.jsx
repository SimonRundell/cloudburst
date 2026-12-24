/**
 * A large, brief overlay announcing "Correct!" or "Wrong!", with confetti on
 * a correct answer. Shows for a fixed duration then calls back so the
 * parent can clear it.
 */
import { useEffect } from 'react';
import Confetti from './Confetti.jsx';

const VISIBLE_MS = 2000;

/**
 * @param {object} props
 * @param {'correct'|'wrong'} props.type - Which feedback to show.
 * @param {() => void} props.onDone - Called once the display time has elapsed.
 * @returns {JSX.Element} The feedback overlay.
 */
export default function AnswerFeedback({ type, onDone }) {
  const isCorrect = type === 'correct';

  useEffect(() => {
    const timer = setTimeout(onDone, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className={`answer-feedback answer-feedback--${type}`}
      role="status"
      aria-live="assertive"
    >
      {isCorrect && <Confetti />}
      <span className="answer-feedback__text">
        <span className="answer-feedback__icon" aria-hidden="true">
          {isCorrect ? '✓' : '✗'}
        </span>
        {isCorrect ? 'Correct!' : 'Wrong!'}
      </span>
    </div>
  );
}
