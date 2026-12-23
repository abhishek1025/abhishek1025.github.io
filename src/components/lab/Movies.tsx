import { useState } from 'react';
import { films } from './data';

export default function Movies() {
  const [picks, setPicks] = useState([0]);
  const genres = picks.flatMap((i) => films[i].slice(1));
  const ranking = films
    .map(([name, ...tags], i) => ({
      name,
      i,
      score: genres.filter((g) => tags.includes(g)).length,
      tags,
    }))
    .filter((f) => !picks.includes(f.i) && f.score)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, 3);
  return (
    <>
      <div className="bench-top">
        <h3>Rank the next film</h3>
        <button data-reset onClick={() => setPicks([0])}>
          Reset
        </button>
      </div>
      <p>Pick films you like. Each shared genre adds one point per pick. Ties are sorted by title.</p>
      <div className="tools" id="films">
        {films.slice(0, 6).map(([name], i) => (
          <button
            key={name}
            aria-pressed={picks.includes(i)}
            onClick={() => setPicks(picks.includes(i) ? picks.filter((x) => x !== i) : [...picks, i])}
          >
            {name}
          </button>
        ))}
      </div>
      <ol id="ranking" aria-live="polite">
        {!genres.length && <li>Choose a film to start.</li>}
        {ranking.map((f) => (
          <li key={f.name}>
            {f.name} · {f.tags.filter((g) => genres.includes(g)).join(', ')} ({f.score})
            <meter aria-label={f.name + ' similarity'} max={genres.length} value={f.score} />
          </li>
        ))}
      </ol>
      <small>
        This small genre model runs in your browser. The MovieLens coursework used viewer ratings and
        collaborative filtering.
      </small>
    </>
  );
}
