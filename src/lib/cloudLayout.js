/**
 * Pure word cloud layout. Computes font sizes and non-overlapping positions
 * for a list of words, placed largest-first on an outward spiral from the
 * centre. No React, no canvas side effects beyond text measurement.
 */

/**
 * @typedef {object} LayoutWord
 * @property {string} text - The word or phrase.
 * @property {number} index - Position in the reveal order (0 = vaguest).
 * @property {number} fontSize - Computed font size in pixels.
 * @property {number} x - Centre x position in pixels, relative to the layout box.
 * @property {number} y - Centre y position in pixels, relative to the layout box.
 * @property {number} width - Measured box width in pixels.
 * @property {number} height - Measured box height in pixels.
 */

/**
 * Font size for a word at a given reveal position, rising with position.
 * @param {number} i - Zero-based reveal index.
 * @param {number} n - Total number of words.
 * @param {number} minSize - Smallest font size in pixels.
 * @param {number} maxSize - Largest font size in pixels.
 * @returns {number} Font size in pixels.
 */
export function fontSizeFor(i, n, minSize, maxSize) {
  if (n <= 1) return maxSize;
  const t = i / (n - 1);
  return minSize + (maxSize - minSize) * Math.pow(t, 1.3);
}

/**
 * Measure a word's rendered box using a canvas 2D context.
 * @param {CanvasRenderingContext2D} ctx - A 2D canvas context with font already set.
 * @param {string} text - The word or phrase to measure.
 * @param {number} fontSize - Font size in pixels.
 * @param {string} fontFamily - Font family string.
 * @returns {{width: number, height: number}} Measured box size with padding.
 */
export function measureWord(ctx, text, fontSize, fontFamily) {
  ctx.font = `${fontSize}px ${fontFamily}`;
  const metrics = ctx.measureText(text);
  const padding = fontSize * 0.3;
  return {
    width: metrics.width + padding * 2,
    height: fontSize * 1.2 + padding,
  };
}

/**
 * Check whether two axis-aligned boxes (centre x/y, width, height) overlap.
 * @param {LayoutWord} a - First box.
 * @param {LayoutWord} b - Second box.
 * @returns {boolean} True if the boxes overlap.
 */
function boxesOverlap(a, b) {
  return (
    Math.abs(a.x - b.x) * 2 < a.width + b.width &&
    Math.abs(a.y - b.y) * 2 < a.height + b.height
  );
}

/**
 * Find the first non-overlapping position for a box by walking an outward
 * Archimedean spiral from the centre.
 * @param {{width: number, height: number}} box - The box to place.
 * @param {LayoutWord[]} placed - Already-placed boxes to avoid.
 * @param {number} boundsWidth - Available width in pixels.
 * @param {number} boundsHeight - Available height in pixels.
 * @returns {{x: number, y: number} | null} Centre position, or null if it never fits.
 */
function placeOnSpiral(box, placed, boundsWidth, boundsHeight) {
  const centreX = boundsWidth / 2;
  const centreY = boundsHeight / 2;
  const maxRadius = Math.hypot(boundsWidth, boundsHeight) / 2;
  const step = 4;
  const angleStep = 0.35;

  for (let radius = 0; radius <= maxRadius; radius += step) {
    const steps = Math.max(1, Math.round((2 * Math.PI * radius) / (step * 6)) || 1);
    for (let s = 0; s < steps || radius === 0; s++) {
      const angle = s * angleStep + radius * 0.02;
      const x = centreX + radius * Math.cos(angle);
      const y = centreY + radius * Math.sin(angle);

      const candidate = { x, y, width: box.width, height: box.height };
      const withinBounds =
        x - box.width / 2 >= 0 &&
        x + box.width / 2 <= boundsWidth &&
        y - box.height / 2 >= 0 &&
        y + box.height / 2 <= boundsHeight;

      if (withinBounds && !placed.some((p) => boxesOverlap(candidate, p))) {
        return { x, y };
      }
      if (radius === 0) break;
    }
  }
  return null;
}

/**
 * Lay out every word in a puzzle. Places largest words first on the spiral,
 * but keeps the original reveal order in the returned list.
 * @param {string[]} words - Words in vaguest-to-most-obvious reveal order.
 * @param {object} options
 * @param {CanvasRenderingContext2D} options.ctx - A 2D canvas context for measurement.
 * @param {number} options.boundsWidth - Available layout width in pixels.
 * @param {number} options.boundsHeight - Available layout height in pixels.
 * @param {number} [options.minSize] - Smallest font size in pixels.
 * @param {number} [options.maxSize] - Largest font size in pixels.
 * @param {string} [options.fontFamily] - Font family for measurement and display.
 * @param {number} [options.scale] - Multiplier applied to all font sizes, for shrink-to-fit.
 * @returns {LayoutWord[]} Words with computed font size and position, in reveal order.
 */
export function layoutWords(words, options) {
  const {
    ctx,
    boundsWidth,
    boundsHeight,
    minSize = 18,
    maxSize = 64,
    fontFamily = '"Trebuchet MS", system-ui, sans-serif',
    scale = 1,
  } = options;

  const n = words.length;
  const withSize = words.map((text, index) => ({
    text,
    index,
    fontSize: fontSizeFor(index, n, minSize, maxSize) * scale,
  }));

  const byLargestFirst = [...withSize].sort((a, b) => b.fontSize - a.fontSize);

  const placed = [];
  for (const word of byLargestFirst) {
    const box = measureWord(ctx, word.text, word.fontSize, fontFamily);
    const position = placeOnSpiral(box, placed, boundsWidth, boundsHeight);
    const { x, y } = position || { x: boundsWidth / 2, y: boundsHeight / 2 };
    placed.push({ ...word, x, y, width: box.width, height: box.height });
  }

  return placed.sort((a, b) => a.index - b.index);
}

/**
 * Decide whether a layout fits within bounds, used to detect the need to
 * shrink and relayout.
 * @param {LayoutWord[]} layout - A computed layout.
 * @param {number} boundsWidth - Available width in pixels.
 * @param {number} boundsHeight - Available height in pixels.
 * @returns {boolean} True if every word is fully within bounds.
 */
export function fitsWithinBounds(layout, boundsWidth, boundsHeight) {
  return layout.every(
    (w) =>
      w.x - w.width / 2 >= 0 &&
      w.x + w.width / 2 <= boundsWidth &&
      w.y - w.height / 2 >= 0 &&
      w.y + w.height / 2 <= boundsHeight
  );
}

/**
 * Check whether any two words in a layout overlap, e.g. because the spiral
 * search ran out of room and a word fell back to a shared default position.
 * @param {LayoutWord[]} layout - A computed layout.
 * @returns {boolean} True if any pair of words overlaps.
 */
export function hasOverlaps(layout) {
  for (let i = 0; i < layout.length; i++) {
    for (let j = i + 1; j < layout.length; j++) {
      if (boxesOverlap(layout[i], layout[j])) return true;
    }
  }
  return false;
}

/**
 * Lay out words, shrinking all font sizes together and retrying until the
 * layout fits and has no overlaps, or a minimum scale is reached.
 * @param {string[]} words - Words in reveal order.
 * @param {object} options - Same options as {@link layoutWords}.
 * @returns {LayoutWord[]} Best-effort layout, fitted to bounds where possible.
 */
export function layoutWordsFitted(words, options) {
  let scale = 1;
  let layout = layoutWords(words, { ...options, scale });

  while (
    (!fitsWithinBounds(layout, options.boundsWidth, options.boundsHeight) ||
      hasOverlaps(layout)) &&
    scale > 0.25
  ) {
    scale -= 0.05;
    layout = layoutWords(words, { ...options, scale });
  }

  return layout;
}
