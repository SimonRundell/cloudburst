/**
 * App root: sets up client-side routing between the Home, Game, Results and
 * Editor pages, plus the shared footer and floating branding badge.
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Game from './pages/Game.jsx';
import Results from './pages/Results.jsx';
import Editor from './pages/Editor.jsx';
import CMFloatAd from './cmFloatAd.jsx';
import NavBar from './components/NavBar.jsx';
import AdminGate from './components/AdminGate.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <NavBar />
        <main className="app-shell__main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/play/:packId" element={<Game />} />
            <Route path="/results" element={<Results />} />
            <Route
              path="/editor"
              element={
                <AdminGate>
                  <Editor />
                </AdminGate>
              }
            />
          </Routes>
        </main>

        <footer className="app-footer">
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="app-footer__licence"
          >
            <img src="/CC_BY_NC_SA.png" alt="Creative Commons Attribution-NonCommercial-ShareAlike 4.0" height="31" />
            <span>CC BY-NC-SA 4.0</span>
          </a>
          <a
            href="https://buymeacoffee.com/simonrundell"
            target="_blank"
            rel="noopener noreferrer"
            className="app-footer__coffee"
          >
            <img src="/BuyMeACoffee.png" alt="" height="31" />
            <span>Buy Simon Rundell a coffee</span>
          </a>
        </footer>
      </div>

      <CMFloatAd />
    </BrowserRouter>
  );
}
