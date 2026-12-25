/**
 * A large, brief overlay announcing "Correct!" or "Wrong!", with confetti on
 * a correct answer. Shows for a fixed duration then calls back so the
 * parent can clear it.
 */
import { useEffect, useRef } from 'react';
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
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  // The timer must run once per mount regardless of how often the parent
  // re-renders (and thus passes a new onDone reference) — e.g. a "wrong"
  // popup shown mid-reveal, while the word cloud keeps ticking and
  // re-rendering the parent every couple of seconds.
  useEffect(() => {
    const timer = setTimeout(() => onDoneRef.current(), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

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
