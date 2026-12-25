/**
 * The buzz-in answer box. Opens with focus, accepts Enter to submit (empty
 * Enter does nothing), cannot be cancelled with Escape, and times out after
 * `answerTimeMs` if the player hasn't pressed Enter.
 */
import { useEffect, useRef, useState } from 'react';

/**
 * @param {object} props
 * @param {string} props.category - The puzzle category, shown as a label.
 * @param {number} props.answerTimeMs - How long the player has to answer.
 * @param {boolean} props.wasWrong - True right after a wrong guess, for feedback text.
 * @param {(guess: string) => void} props.onSubmit - Called with the trimmed guess on Enter.
 * @param {() => void} props.onTimeout - Called once if the time runs out with no submit.
 * @returns {JSX.Element} The answer box.
 */
export default function AnswerBox({ category, answerTimeMs, wasWrong, onSubmit, onTimeout }) {
  const [value, setValue] = useState('');
  const inputRef = useRef(null);
  const timeoutRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    timeoutRef.current = setTimeout(onTimeout, answerTimeMs);

    const start = performance.now();
    let frameId;
    const tick = () => {
      const remaining = Math.max(0, 1 - (performance.now() - start) / answerTimeMs);
      if (barRef.current) barRef.current.style.width = `${remaining * 100}%`;
      if (remaining > 0) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);

    return () => {
      clearTimeout(timeoutRef.current);
      cancelAnimationFrame(frameId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      return;
    }
    if (event.key !== 'Enter') return;
    const guess = value.trim();
    if (!guess) return;
    clearTimeout(timeoutRef.current);
    onSubmit(guess);
  };

  return (
    <div className="answer-box card" role="group" aria-label="Answer box">
      <p className="answer-box__category">{category}</p>
      <label htmlFor="answer-input" className="answer-box__label">
        Your answer
      </label>
      <input
        id="answer-input"
        ref={inputRef}
        type="text"
        className="answer-box__input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />
      <div className="answer-box__timer" aria-hidden="true">
        <div className="answer-box__timer-bar" ref={barRef} />
      </div>
      <p className="answer-box__hint" aria-live="polite">
        {wasWrong ? 'Not quite — keep watching the cloud.' : 'Press Enter to submit.'}
      </p>
    </div>
  );
}
