/**
 * Edits a single puzzle: category, answer, aliases, strict mode, and the
 * ordered word list with move-up/move-down controls.
 */

/**
 * @param {object} props
 * @param {object} props.puzzle - The puzzle being edited.
 * @param {(puzzle: object) => void} props.onChange - Called with the updated puzzle on every edit.
 * @param {string[]} [props.errors] - Validation messages for this puzzle.
 * @returns {JSX.Element} The puzzle form.
 */
export default function PuzzleForm({ puzzle, onChange, errors = [] }) {
  const words = puzzle.words || [];

  const update = (patch) => onChange({ ...puzzle, ...patch });

  const updateWord = (index, value) => {
    const next = [...words];
    next[index] = value;
    update({ words: next });
  };

  const addWord = () => update({ words: [...words, ''] });

  const removeWord = (index) => update({ words: words.filter((_, i) => i !== index) });

  const moveWord = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= words.length) return;
    const next = [...words];
    [next[index], next[target]] = [next[target], next[index]];
    update({ words: next });
  };

  return (
    <div className="puzzle-form">
      {errors.length > 0 && (
        <ul className="puzzle-form__errors" role="alert">
          {errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      )}

      <label className="puzzle-form__field">
        Category
        <input
          type="text"
          value={puzzle.category || ''}
          onChange={(e) => update({ category: e.target.value })}
        />
      </label>

      <label className="puzzle-form__field">
        Answer
        <input
          type="text"
          value={puzzle.answer || ''}
          onChange={(e) => update({ answer: e.target.value })}
        />
      </label>

      <label className="puzzle-form__field">
        Aliases (comma separated)
        <input
          type="text"
          value={(puzzle.aliases || []).join(', ')}
          onChange={(e) =>
            update({
              aliases: e.target.value
                .split(',')
                .map((a) => a.trim())
                .filter(Boolean),
            })
          }
        />
      </label>

      <label className="puzzle-form__checkbox">
        <input
          type="checkbox"
          checked={Boolean(puzzle.strict)}
          onChange={(e) => update({ strict: e.target.checked })}
        />
        Strict (no spelling slips allowed)
      </label>

      <fieldset className="puzzle-form__words">
        <legend>Words ({words.length} of 8–15), vaguest first</legend>
        {words.map((word, index) => (
          <div className="puzzle-form__word-row" key={index}>
            <label className="visually-hidden" htmlFor={`word-${index}`}>
              Word {index + 1}
            </label>
            <input
              id={`word-${index}`}
              type="text"
              value={word}
              onChange={(e) => updateWord(index, e.target.value)}
            />
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => moveWord(index, -1)}
              disabled={index === 0}
              aria-label={`Move word ${index + 1} up`}
            >
              ↑
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => moveWord(index, 1)}
              disabled={index === words.length - 1}
              aria-label={`Move word ${index + 1} down`}
            >
              ↓
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => removeWord(index)}
              aria-label={`Delete word ${index + 1}`}
            >
              Delete
            </button>
          </div>
        ))}
        <button type="button" className="btn btn--secondary" onClick={addWord}>
          Add word
        </button>
      </fieldset>
    </div>
  );
}
