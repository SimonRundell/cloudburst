/**
 * Game page: loads a pack, draws this game's puzzles, and plays through them
 * one at a time via `GameRound`, then records the result and moves on to
 * the Results page.
 */
import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { loadPack } from '../services/puzzleService.js';
import { recordResult } from '../services/scoreService.js';
import { selectPuzzles } from '../lib/selectPuzzles.js';
import { useSound } from '../hooks/useSound.js';
import GameRound from '../components/GameRound.jsx';
import config from '../lib/config.js';

export default function Game() {
  const { packId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const sound = useSound();

  const [puzzles, setPuzzles] = useState(null);
  const [error, setError] = useState(null);
  const [index, setIndex] = useState(0);
  const breakdownRef = useRef([]);
  const fastestRef = useRef(null);

  // location.key changes on every navigation, even to the same path (e.g.
  // "Play again"), so this also resets state for a repeat play of one pack.
  useEffect(() => {
    let cancelled = false;
    breakdownRef.current = [];
    fastestRef.current = null;
    setIndex(0);
    setPuzzles(null);
    setError(null);

    loadPack(packId)
      .then((pack) => {
        if (cancelled) return;
        setPuzzles(selectPuzzles(pack.puzzles, config.puzzlesPerGame));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load this pack.');
      });

    return () => {
      cancelled = true;
    };
  }, [packId, location.key]);

  if (error) {
    return (
      <div className="card">
        <h1>Couldn&rsquo;t load this pack</h1>
        <p role="alert">{error}</p>
      </div>
    );
  }

  if (!puzzles) {
    return <p>Loading…</p>;
  }

  const runningScore = breakdownRef.current.reduce((sum, r) => sum + r.score, 0);

  const handleFinish = (result) => {
    breakdownRef.current = [...breakdownRef.current, result];
    if (result.correct && (fastestRef.current == null || result.elapsedMs < fastestRef.current)) {
      fastestRef.current = result.elapsedMs;
    }
  };

  const handleNext = async () => {
    const isLastPuzzle = index + 1 >= puzzles.length;
    if (isLastPuzzle) {
      sound.fanfare();
      const total = breakdownRef.current.reduce((sum, r) => sum + r.score, 0);
      const { isNewBest, best } = await recordResult({
        packId,
        total,
        fastestMs: fastestRef.current,
        breakdown: breakdownRef.current,
      });
      navigate('/results', {
        state: {
          packId,
          total,
          fastestMs: fastestRef.current,
          breakdown: breakdownRef.current,
          isNewBest,
          best,
        },
      });
      return;
    }
    setIndex((i) => i + 1);
  };

  const currentPuzzle = puzzles[index];

  return (
    <GameRound
      key={currentPuzzle.id}
      puzzle={currentPuzzle}
      config={config}
      puzzleNumber={index + 1}
      totalPuzzles={puzzles.length}
      runningScore={runningScore}
      sound={sound}
      onFinish={handleFinish}
      onNext={handleNext}
    />
  );
}
