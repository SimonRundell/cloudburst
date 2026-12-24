/**
 * App root: sets up client-side routing between the Home, Game, Results and
 * Editor pages.
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Game from './pages/Game.jsx';
import Results from './pages/Results.jsx';
import Editor from './pages/Editor.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <main className="app-shell__main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/play/:packId" element={<Game />} />
            <Route path="/results" element={<Results />} />
            <Route path="/editor" element={<Editor />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
