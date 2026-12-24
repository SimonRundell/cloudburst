/**
 * Game sound effects generated with the Web Audio API, so there are no audio
 * files to ship. Audio only starts after a user gesture (handled by the
 * caller triggering the first play from a click or keydown), and the mute
 * setting is persisted through `scoreService`.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { getSettings, saveSettings } from '../services/scoreService.js';

/**
 * Lazily create (or reuse) a single shared AudioContext.
 * @param {{current: AudioContext|null}} ctxRef - Ref holding the context.
 * @returns {AudioContext} The audio context.
 */
function getContext(ctxRef) {
  if (!ctxRef.current) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    ctxRef.current = new AudioContextClass();
  }
  if (ctxRef.current.state === 'suspended') {
    ctxRef.current.resume();
  }
  return ctxRef.current;
}

/**
 * Play a single tone.
 * @param {AudioContext} ctx - The audio context.
 * @param {object} options
 * @param {number} options.frequency - Tone frequency in Hz.
 * @param {number} options.durationMs - Tone duration in milliseconds.
 * @param {OscillatorType} [options.type] - Oscillator waveform.
 * @param {number} [options.gain] - Peak gain, 0 to 1.
 * @param {number} [options.startAt] - Delay in seconds from now before the tone starts.
 * @returns {void}
 */
function playTone(ctx, { frequency, durationMs, type = 'sine', gain = 0.15, startAt = 0 }) {
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;

  const start = ctx.currentTime + startAt;
  const end = start + durationMs / 1000;

  gainNode.gain.setValueAtTime(0, start);
  gainNode.gain.linearRampToValueAtTime(gain, start + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

/**
 * Provides game sound effects and a persisted mute toggle.
 * @returns {{muted: boolean, toggleMuted: () => void, tick: () => void, buzz: () => void, correct: () => void, wrong: () => void, fanfare: () => void}} Sound controls.
 */
export function useSound() {
  const ctxRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    getSettings().then((settings) => {
      setMuted(Boolean(settings.muted));
      loadedRef.current = true;
    });
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    saveSettings({ muted });
  }, [muted]);

  const play = useCallback(
    (effect) => {
      if (muted) return;
      try {
        const ctx = getContext(ctxRef);
        effect(ctx);
      } catch {
        // Web Audio unavailable; the game still plays without sound.
      }
    },
    [muted]
  );

  const tick = useCallback(
    () => play((ctx) => playTone(ctx, { frequency: 880, durationMs: 60, gain: 0.06 })),
    [play]
  );

  const buzz = useCallback(
    () => play((ctx) => playTone(ctx, { frequency: 220, durationMs: 150, type: 'square', gain: 0.12 })),
    [play]
  );

  const correct = useCallback(
    () =>
      play((ctx) => {
        playTone(ctx, { frequency: 523.25, durationMs: 120, gain: 0.15 });
        playTone(ctx, { frequency: 659.25, durationMs: 160, gain: 0.15, startAt: 0.1 });
        playTone(ctx, { frequency: 783.99, durationMs: 220, gain: 0.15, startAt: 0.2 });
      }),
    [play]
  );

  const wrong = useCallback(
    () =>
      play((ctx) =>
        playTone(ctx, { frequency: 110, durationMs: 220, type: 'sawtooth', gain: 0.12 })
      ),
    [play]
  );

  const fanfare = useCallback(
    () =>
      play((ctx) => {
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) =>
          playTone(ctx, { frequency, durationMs: 220, gain: 0.16, startAt: i * 0.12 })
        );
      }),
    [play]
  );

  return { muted, toggleMuted, tick, buzz, correct, wrong, fanfare };
}
