/**
 * A short burst of falling confetti pieces for a correct answer. Purely
 * decorative: marked `aria-hidden` since the sound and text in
 * `AnswerFeedback` already announce the result.
 */
import { useMemo } from 'react';

const COLOURS = [
  'var(--colour-block-1)',
  'var(--colour-block-2)',
  'var(--colour-block-3)',
  'var(--colour-block-4)',
  'var(--colour-block-5)',
  'var(--colour-primary-ink)',
];
const PIECE_COUNT = 28;

/**
 * Build a set of randomised confetti pieces, generated once per burst.
 * @returns {object[]} Piece descriptors with position, colour and timing.
 */
function randomPieces() {
  return Array.from({ length: PIECE_COUNT }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    colour: COLOURS[i % COLOURS.length],
    delay: Math.random() * 0.25,
    duration: 0.9 + Math.random() * 0.6,
    rotate: Math.round(Math.random() * 360),
    drift: Math.round((Math.random() - 0.5) * 140),
  }));
}

/**
 * @returns {JSX.Element} A burst of confetti pieces.
 */
export default function Confetti() {
  const pieces = useMemo(randomPieces, []);

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti__piece"
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.colour,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            '--confetti-drift': `${piece.drift}px`,
            '--confetti-rotate': `${piece.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}
