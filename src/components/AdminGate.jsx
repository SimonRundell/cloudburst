/**
 * Password gate in front of the puzzle editor. Not real security (see
 * lib/auth.js) — just enough to stop casual clicking-around. Once unlocked,
 * stays unlocked for the rest of the browser tab's life (sessionStorage).
 */
import { useState } from 'react';
import { checkAdminPassword } from '../lib/auth.js';

const SESSION_KEY = 'cloudburst.adminUnlocked';

/**
 * @returns {boolean} Whether the gate was already unlocked earlier this tab.
 */
function readUnlocked() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * @returns {void}
 */
function rememberUnlocked() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Storage unavailable; the gate just reappears next time.
  }
}

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.children - Rendered once unlocked.
 * @returns {JSX.Element} The gated content, or a password prompt.
 */
export default function AdminGate({ children }) {
  const [unlocked, setUnlocked] = useState(readUnlocked);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  if (unlocked) return children;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setChecking(true);
    setError('');
    const ok = await checkAdminPassword(password);
    setChecking(false);
    if (ok) {
      rememberUnlocked();
      setUnlocked(true);
    } else {
      setError('Incorrect password.');
      setPassword('');
    }
  };

  return (
    <div className="admin-gate">
      <form className="admin-gate__form card" onSubmit={handleSubmit}>
        <h1>Editor locked</h1>
        <p>Enter the admin password to open the puzzle editor.</p>
        <label className="puzzle-form__field">
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
            autoComplete="current-password"
          />
        </label>
        {error && (
          <p className="answer-box__hint" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn" disabled={checking || !password}>
          {checking ? 'Checking…' : 'Unlock'}
        </button>
      </form>
    </div>
  );
}
