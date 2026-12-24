/**
 * Renders a puzzle's words as a cloud. Positions and sizes are computed once
 * per word list / container size via `lib/cloudLayout.js`, so words never
 * move once shown. Visibility is driven separately by `revealedCount`.
 */
import { useEffect, useRef, useState } from 'react';
import { layoutWordsFitted } from '../lib/cloudLayout.js';

let sharedCanvas = null;

/**
 * Get a single shared off-screen canvas for text measurement.
 * @returns {CanvasRenderingContext2D} A 2D context.
 */
function getMeasureContext() {
  if (!sharedCanvas) sharedCanvas = document.createElement('canvas');
  return sharedCanvas.getContext('2d');
}

/**
 * @param {object} props
 * @param {string[]} props.words - Words in vaguest-to-most-obvious reveal order.
 * @param {number} props.revealedCount - How many words, from the start, are currently shown.
 * @returns {JSX.Element} The word cloud.
 */
export default function WordCloud({ words, revealedCount }) {
  const containerRef = useRef(null);
  const [layout, setLayout] = useState([]);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setBounds({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (bounds.width === 0 || bounds.height === 0) return;
    const ctx = getMeasureContext();
    setLayout(
      layoutWordsFitted(words, {
        ctx,
        boundsWidth: bounds.width,
        boundsHeight: bounds.height,
      })
    );
  }, [words, bounds.width, bounds.height]);

  return (
    <div className="word-cloud" ref={containerRef}>
      <p className="visually-hidden" aria-live="polite">
        {revealedCount > 0 ? `Word ${revealedCount}: ${words[revealedCount - 1]}` : ''}
      </p>
      {layout.map((word) => {
        const shown = word.index < revealedCount;
        const weight = 400 + Math.round((word.index / Math.max(1, words.length - 1)) * 400);
        return (
          <span
            key={word.text}
            className={`word-cloud__word${shown ? ' word-cloud__word--shown' : ''}`}
            style={{
              left: word.x,
              top: word.y,
              fontSize: `${word.fontSize}px`,
              fontWeight: weight,
            }}
            aria-hidden={!shown}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
}
