/**
 * Editor page: create a pack from scratch or copy a built-in one, add, edit,
 * delete and reorder its puzzles, preview and test-play them, then save to
 * the browser or export/import as JSON. Validates with `lib/validatePack.js`
 * before export or test play.
 */
import { useEffect, useRef, useState } from 'react';
import { listPacks, loadPack, saveEditorPack, deleteEditorPack } from '../services/puzzleService.js';
import { validatePack, validatePuzzle } from '../lib/validatePack.js';
import { slugify } from '../lib/slugify.js';
import WordCloud from '../components/WordCloud.jsx';
import PuzzleForm from '../components/PuzzleForm.jsx';
import GameRound from '../components/GameRound.jsx';
import config from '../lib/config.js';

const DRAFT_KEY = 'cloudburst.drafts';

const SILENT_SOUND = {
  muted: true,
  toggleMuted: () => {},
  tick: () => {},
  buzz: () => {},
  correct: () => {},
  wrong: () => {},
  fanfare: () => {},
};

function emptyPuzzle() {
  return {
    id: `puzzle-${Date.now()}`,
    category: '',
    answer: '',
    aliases: [],
    strict: false,
    words: Array(8).fill(''),
  };
}

function readDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeDraft(pack) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(pack));
  } catch {
    // Storage unavailable; edits still work for this session.
  }
}

export default function Editor() {
  const [pack, setPack] = useState(() => readDraft());
  const [availablePacks, setAvailablePacks] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copyFrom, setCopyFrom] = useState('');
  const [testingPuzzle, setTestingPuzzle] = useState(null);
  const [saveMessage, setSaveMessage] = useState('');
  const fileInputRef = useRef(null);
  const testDialogRef = useRef(null);

  useEffect(() => {
    const dialog = testDialogRef.current;
    if (!dialog) return;
    if (testingPuzzle && !dialog.open) {
      dialog.showModal();
    } else if (!testingPuzzle && dialog.open) {
      dialog.close();
    }
  }, [testingPuzzle]);

  useEffect(() => {
    listPacks().then(setAvailablePacks);
  }, []);

  useEffect(() => {
    if (pack) writeDraft(pack);
  }, [pack]);

  const validation = pack ? validatePack(pack) : null;

  const handleCreate = () => {
    setPack({ schemaVersion: 1, id: 'new-pack', title: 'New pack', puzzles: [emptyPuzzle()] });
    setSelectedIndex(0);
    setSaveMessage('');
  };

  const handleCopy = async () => {
    if (!copyFrom) return;
    const source = await loadPack(copyFrom);
    setPack({ ...source, id: `${source.id}-copy`, title: `${source.title} (copy)` });
    setSelectedIndex(0);
    setSaveMessage('');
  };

  const handleTitleChange = (title) => {
    setPack((p) => ({ ...p, title, id: slugify(title) }));
  };

  const updatePuzzle = (index, updatedPuzzle) => {
    setPack((p) => {
      const puzzles = [...p.puzzles];
      puzzles[index] = updatedPuzzle;
      return { ...p, puzzles };
    });
  };

  const addPuzzle = () => {
    setPack((p) => ({ ...p, puzzles: [...p.puzzles, emptyPuzzle()] }));
    setSelectedIndex(pack.puzzles.length);
  };

  const deletePuzzle = (index) => {
    setPack((p) => ({ ...p, puzzles: p.puzzles.filter((_, i) => i !== index) }));
    setSelectedIndex(0);
  };

  const movePuzzle = (index, delta) => {
    const target = index + delta;
    if (!pack || target < 0 || target >= pack.puzzles.length) return;
    setPack((p) => {
      const puzzles = [...p.puzzles];
      [puzzles[index], puzzles[target]] = [puzzles[target], puzzles[index]];
      return { ...p, puzzles };
    });
    setSelectedIndex(target);
  };

  const handleSave = async () => {
    if (!validation.valid) return;
    await saveEditorPack(pack);
    setAvailablePacks(await listPacks());
    setSaveMessage(`Saved "${pack.title}" — it now appears on the home page.`);
  };

  const handleDiscard = () => {
    setPack(null);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Storage unavailable; nothing to clear.
    }
    setSaveMessage('');
  };

  const handleExport = () => {
    if (!validation.valid) return;
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pack.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const imported = JSON.parse(text);
      setPack(imported);
      setSelectedIndex(0);
      setSaveMessage(`Imported "${imported.title || imported.id}".`);
    } catch {
      setSaveMessage('That file is not valid JSON.');
    }
    event.target.value = '';
  };

  const handleDeletePublished = async () => {
    await deleteEditorPack(pack.id);
    setAvailablePacks(await listPacks());
    setSaveMessage(`Removed "${pack.title}" from the home page.`);
  };

  if (!pack) {
    return (
      <div className="editor-page">
        <h1>Pack Editor</h1>
        <div className="card editor-page__start">
          <button type="button" className="btn" onClick={handleCreate}>
            Create a new pack
          </button>

          <div className="editor-page__copy">
            <label htmlFor="copy-from">Or copy an existing pack</label>
            <select id="copy-from" value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)}>
              <option value="">Choose a pack…</option>
              {availablePacks.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn--secondary" onClick={handleCopy} disabled={!copyFrom}>
              Copy to edit
            </button>
          </div>

          <div className="editor-page__import">
            <label htmlFor="import-file">Or import a pack file</label>
            <input
              id="import-file"
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="file-input"
            />
          </div>
        </div>
      </div>
    );
  }

  const currentPuzzle = pack.puzzles[selectedIndex] || null;
  const currentErrors = currentPuzzle ? validatePuzzle(currentPuzzle) : [];

  return (
    <div className="editor-page">
      <div className="editor-page__header">
        <label className="editor-page__title-field">
          Pack title
          <input type="text" value={pack.title} onChange={(e) => handleTitleChange(e.target.value)} />
        </label>
        <p className="editor-page__id">id: {pack.id}</p>
      </div>

      {!validation.valid && (
        <div className="card editor-page__pack-errors" role="alert">
          <p>This pack can&rsquo;t be exported or saved yet:</p>
          <ul>
            {Object.entries(validation.errors).map(([key, errs]) => (
              <li key={key}>
                {key}: {errs.join(' ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="editor-page__layout">
        <div className="editor-page__puzzle-list card">
          <h2>Puzzles</h2>
          <ul>
            {pack.puzzles.map((puzzle, index) => (
              <li key={puzzle.id} className={index === selectedIndex ? 'is-selected' : ''}>
                <button
                  type="button"
                  className="editor-page__puzzle-select"
                  onClick={() => setSelectedIndex(index)}
                  aria-current={index === selectedIndex ? 'true' : undefined}
                >
                  {puzzle.answer || '(no answer yet)'}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => movePuzzle(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move "${puzzle.answer || 'this puzzle'}" up`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => movePuzzle(index, 1)}
                  disabled={index === pack.puzzles.length - 1}
                  aria-label={`Move "${puzzle.answer || 'this puzzle'}" down`}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => deletePuzzle(index)}
                  aria-label={`Delete "${puzzle.answer || 'this puzzle'}"`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn" onClick={addPuzzle}>
            Add puzzle
          </button>
        </div>

        {currentPuzzle && (
          <div className="editor-page__editing">
            <PuzzleForm
              puzzle={currentPuzzle}
              onChange={(updated) => updatePuzzle(selectedIndex, updated)}
              errors={currentErrors}
            />

            <div className="card editor-page__preview">
              <h2>Preview</h2>
              <WordCloud words={currentPuzzle.words} revealedCount={currentPuzzle.words.length} />
              <button
                type="button"
                className="btn"
                onClick={() => setTestingPuzzle(currentPuzzle)}
                disabled={currentErrors.length > 0}
              >
                Test play
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="editor-page__actions card">
        {saveMessage && <p role="status">{saveMessage}</p>}
        <div className="editor-page__action-buttons">
          <button type="button" className="btn" onClick={handleSave} disabled={!validation.valid}>
            Save to home page
          </button>
          <button type="button" className="btn btn--secondary" onClick={handleExport} disabled={!validation.valid}>
            Export as .json
          </button>
          <button type="button" className="btn btn--secondary" onClick={handleDeletePublished}>
            Remove from home page
          </button>
          <button type="button" className="btn btn--danger" onClick={handleDiscard}>
            Discard draft
          </button>
        </div>
      </div>

      <dialog ref={testDialogRef} className="editor-page__test-dialog" aria-label="Test play" onClose={() => setTestingPuzzle(null)}>
        {testingPuzzle && (
          <div className="editor-page__test-panel">
            <GameRound
              key={testingPuzzle.id}
              puzzle={testingPuzzle}
              config={config}
              puzzleNumber={1}
              totalPuzzles={1}
              runningScore={0}
              sound={SILENT_SOUND}
              onFinish={() => {}}
              onNext={() => setTestingPuzzle(null)}
            />
            <button type="button" className="btn btn--secondary" onClick={() => setTestingPuzzle(null)}>
              Close test play
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
