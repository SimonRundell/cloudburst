/**
 * Listens for the space bar as the "buzz in" key while a round is revealing
 * or in grace. Ignores key repeat and prevents the default scroll. Inactive
 * while answering, so space types normally inside the answer box.
 */
import { useEffect } from 'react';

/**
 * @param {object} options
 * @param {boolean} options.active - Whether space should currently buzz.
 * @param {() => void} options.onBuzz - Called once per real space press while active.
 * @returns {void}
 */
export function useSpaceBuzzer({ active, onBuzz }) {
  useEffect(() => {
    if (!active) return undefined;

    const handleKeyDown = (event) => {
      if (event.code !== 'Space' || event.repeat) return;
      event.preventDefault();
      onBuzz();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, onBuzz]);
}
