import { useState } from 'react';
import './night-shift.css';

// The last node on each route is an outlet just above the board.
// Start from connected paths and rotate a subset so every board has a solution.
const levels = [
  {
    name: 'First light',
    routes: [
      [12, 11, 10, 5, 0, -5],
      [12, 7, 2, -3],
      [12, 13, 14, 9, 4, -1],
    ],
    offsets: { 5: 1, 7: 1, 9: 1 },
  },
  {
    name: 'The interchange',
    routes: [
      [12, 11, 6, 5, 0, -5],
      [6, 1, 2, -3],
      [12, 13, 14, 9, 8, 3, 4, -1],
    ],
    offsets: { 0: 1, 1: 3, 6: 1, 11: 2, 14: 3, 8: 2, 4: 1 },
  },
  {
    name: 'Night service',
    routes: [
      [12, 7, 6, 11, 10, 5, 0, -5],
      [6, 1, 2, -3],
      [7, 8, 13, 14, 9, 4, -1],
    ],
    offsets: { 5: 1, 10: 2, 11: 1, 6: 2, 1: 2, 7: 3, 8: 3, 13: 2, 14: 1, 9: 1 },
  },
];
const directions = ['north', 'east', 'south', 'west'];
const stations = ['Studio', 'Clock tower', 'High-rise'];
const steps = [-5, 1, 5, -1];
function rotate(mask: number, turns: number) {
  const n = turns % 4;
  return ((mask << n) | (mask >> (4 - n))) & 15;
}
function wiring(routes: number[][]) {
  const cells = Array<number>(15).fill(0);
  cells[12] = 4;
  for (const route of routes) {
    route.slice(1).forEach((to, i) => {
      const from = route[i],
        d = steps.indexOf(to - from);
      cells[from] |= 1 << d;
      if (to >= 0) cells[to] |= 1 << ((d + 2) % 4);
    });
  }
  return cells;
}
function powered(cells: number[]) {
  const live = new Set<number>();
  if (cells[12] & 4) live.add(12);
  for (const i of live) {
    steps.forEach((step, d) => {
      if ((d === 1 && i % 5 === 4) || (d === 3 && i % 5 === 0)) return;
      if (cells[i] & (1 << d) && cells[i + step] & (1 << ((d + 2) % 4))) live.add(i + step);
    });
  }
  return live;
}
function Skyline({ lit }: { lit: boolean[] }) {
  return (
    <svg
      className="shift-city"
      viewBox="0 0 500 108"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path
        opacity=".35"
        d="M0 90H500M87 90V65H110V43H137V90M137 68H165V90M165 54H193V90M307 90V57H338V90M338 39H369V90M369 70H408V90"
      />
      {lit.map((on, i) => (
        <g key={i} transform={`translate(${50 + 200 * i} 0)`} className={on ? 'on' : ''}>
          {i === 0 ? (
            <path d="M-35 90V51L0 26L35 51V90ZM-42 51L0 20L42 51M-35 56H35" />
          ) : i === 1 ? (
            <>
              <path d="M-29 90V40H29V90ZM-34 40L0 9L34 40ZM0 9V0M-29 64H29" />
              <circle cy="51" r="9" />
              <path d="M0 45V51L5 53" />
            </>
          ) : (
            <path d="M-32 90V27H-21V16H19V27H32V90ZM0 16V3M-32 33H32" />
          )}
          {Array.from({ length: i === 2 ? 5 : 2 }, (_, r) =>
            [-18, 0, 18].map((x) => (
              <rect key={r + '-' + x} x={x - 4} y={79 - r * 10} width="8" height="6" />
            )),
          )}
          <path d="M0 90V108" strokeWidth="3" />
          <circle cy="93" r="4" fill="var(--paper)" />
        </g>
      ))}
    </svg>
  );
}
export default function NightShift() {
  const [level, setLevel] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const current = levels[level];
  const target = wiring(current.routes);
  const offsets: Partial<Record<number, number>> = current.offsets;
  const cells = target.map((mask, i) =>
    rotate(mask, (offsets[i] ?? 0) + history.filter((x) => x === i).length),
  );
  const live = powered(cells);
  const lit = [0, 2, 4].map((i) => live.has(i) && Boolean(cells[i] & 1));
  const count = lit.filter(Boolean).length;
  const won = count === 3;
  const suggestion = cells.findIndex((m, i) => m !== target[i]);
  function change(moves: number[]) {
    setHistory(moves);
    setHint(false);
  }
  return (
    <div className="night-shift">
      <div className="switchboard">
        <Skyline lit={lit} />
        <div className="circuit" role="group" aria-label="Power grid">
          {cells.map((mask, i) => {
            if (!mask) return <span key={i} aria-hidden="true" />;
            const ports = directions.filter((_, d) => mask & (1 << d)).join(', ');
            return (
              <button
                key={i}
                data-cell={i}
                className={(live.has(i) ? 'live ' : '') + (hint && suggestion === i ? 'suggested' : '')}
                aria-label={`Row ${1 + Math.floor(i / 5)}, column ${1 + (i % 5)}. ${ports}. ${live.has(i) ? 'Powered' : 'Disconnected'}. Rotate clockwise`}
                aria-disabled={won}
                onClick={() => {
                  if (!won) change([...history, i]);
                }}
              >
                <svg
                  viewBox="0 0 60 60"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  {steps.map((_, d) =>
                    mask & (1 << d) ? (
                      <path key={d} d="M30 30V0" transform={`rotate(${90 * d} 30 30)`} />
                    ) : null,
                  )}
                  <circle cx="30" cy="30" r="6" fill="var(--paper)" strokeWidth="2" />
                  {live.has(i) && <circle cx="30" cy="30" r="2.6" fill="currentColor" stroke="none" />}
                </svg>
              </button>
            );
          })}
        </div>
        <div className="power-source">⚡ Generator</div>
      </div>
      <div className="shift-controls">
        <small>MAINTENANCE / 0{level + 1} OF 03</small>
        <h3>Night Shift</h3>
        <p>
          Rotate the cables to bring power from the generator to all three buildings. Each tap turns a
          tile clockwise.
        </p>
        <div role="status">
          <strong>{won ? (level === 2 ? 'Melbourne is lit!' : 'Block restored!') : current.name}</strong>
          <div>
            {count}/3 online · {history.length} turns
          </div>
          <span className="sr-only">{stations.filter((_, i) => lit[i]).join(', ')}</span>
          {hint && !won && (
            <div>
              Turn row {1 + Math.floor(suggestion / 5)}, column {1 + (suggestion % 5)} clockwise.
            </div>
          )}
        </div>
        <div className="tools">
          {won ? (
            <button
              className="primary"
              onClick={() => {
                change([]);
                setLevel((level + 1) % levels.length);
              }}
            >
              {level === 2 ? 'Play again' : 'Next block →'}
            </button>
          ) : (
            <>
              <button disabled={!history.length} onClick={() => change(history.slice(0, -1))}>
                Undo
              </button>
              <button onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Hint'}</button>
            </>
          )}
          <button onClick={() => change([])}>Reset</button>
        </div>
      </div>
    </div>
  );
}
