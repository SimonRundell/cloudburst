/**
 * Home page: lists available puzzle packs with personal bests, a mute
 * toggle, a link to the editor and a short how-to.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listPacks } from '../services/puzzleService.js';
import { getAllBests } from '../services/scoreService.js';
import { useSound } from '../hooks/useSound.js';
import PackCard from '../components/PackCard.jsx';

export default function Home() {
  const [packs, setPacks] = useState([]);
  const [bests, setBests] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { muted, toggleMuted } = useSound();

  useEffect(() => {
    let cancelled = false;

    Promise.all([listPacks(), getAllBests()])
      .then(([packList, bestsById]) => {
        if (cancelled) return;
        setPacks(packList);
        setBests(bestsById);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load puzzle packs.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="home-page">
      <div className="home-page__header">
        <img src="/favicon.png" alt="Cloudburst logo" className="home-page__logo" />
        <h1 className="home-page__title">Cloudburst</h1>
        <button type="button" className="btn btn--secondary" onClick={toggleMuted}>
          {muted ? 'Unmute sound' : 'Mute sound'}
        </button>
      </div>

      <p className="container--prose">
        Watch the word cloud grow, press <kbd>Space</kbd> (or tap Guess) the
        moment you know the answer, then type it in before the clock runs
        out. The later you buzz, the bigger the cloud, the clearer the clue
        — but the fewer points on offer.
      </p>

      {loading && <p>Loading packs…</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <div className="home-page__packs">
          {packs.map((pack, index) => (
            <PackCard
              key={pack.id}
              id={pack.id}
              title={pack.title}
              best={bests[pack.id] ?? null}
              index={index}
            />
          ))}
        </div>
      )}

      <p>
        <Link to="/editor">Open the puzzle editor</Link>
      </p>
    </div>
  );
}
