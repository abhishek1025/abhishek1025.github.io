import { useEffect, useRef, useState } from 'react';
import Blueprint from './Blueprint';

type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  stack: string;
  source?: string;
  live?: string;
};
const recordings: Record<string, string[]> = {
  draw: ['draw-together-demo.mp4', 'draw-together.jpg', 'Two guests editing the same board'],
  hub: [
    'developers-hub.webm',
    'hub-question-preview.jpg',
    'Opening a JavaScript question and reading its answer',
  ],
};
const number = (index: number) => String(index + 1).padStart(2, '0');

export default function ProjectIndex({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [selected, select] = useState(0);
  const [recording, showRecording] = useState(false);
  const [seen, enter] = useState(false);
  function follow(i: number) {
    if (i !== selected) showRecording(false);
    select(i);
    const target = document.getElementById('preview-' + projects[i].id)!;
    history.replaceState(history.state, '', '#' + target.id);
    if (matchMedia('(max-width:760px)').matches)
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }
  useEffect(() => {
    const board = root.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        enter(true);
        observer.disconnect();
      }
    });
    observer.observe(board);
    function restore() {
      const index = projects.findIndex((p) => location.hash === '#preview-' + p.id);
      if (index < 0) return;
      select(index);
      showRecording(false);
      requestAnimationFrame(() =>
        (matchMedia('(max-width:760px)').matches
          ? document.getElementById(location.hash.slice(1))
          : document.getElementById('work')
        )?.scrollIntoView({ behavior: 'instant' }),
      );
    }
    restore();
    window.addEventListener('hashchange', restore);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', restore);
    };
  }, [projects]);
  return (
    <div ref={root} className={'drawing-index' + (seen ? ' in-view' : '')}>
      {projects.map((p, i) => {
        const open = selected === i;
        const movie = recordings[p.id];
        const watching = recording && open;
        return (
          <article key={p.id} className="drawing-entry" id={'preview-' + p.id}>
            <h3>
              <button
                className="drawing-choice"
                id={'title-' + p.id}
                aria-expanded={open}
                aria-controls={'sheet-' + p.id}
                onClick={() => follow(i)}
                onKeyDown={(event) => {
                  const next = {
                    ArrowDown: (i + 1) % projects.length,
                    ArrowUp: (i + projects.length - 1) % projects.length,
                    Home: 0,
                    End: projects.length - 1,
                  }[event.key];
                  if (next === undefined) return;
                  event.preventDefault();
                  follow(next);
                  document.getElementById('title-' + projects[next].id)?.focus({ preventScroll: true });
                }}
              >
                <span className="sheet-number">{number(i)}</span>
                <span>
                  <span className="sheet-title">{p.title}</span>
                  <span className="sheet-category">{p.category}</span>
                </span>
                <span className="sheet-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>
            </h3>
            <div
              id={'sheet-' + p.id}
              aria-labelledby={'title-' + p.id}
              role="region"
              className="drawing-sheet"
              hidden={!open}
            >
              <div className="sheet-bar">
                <span>
                  FIG. {number(i)} / {['Studio', 'Site plan', 'Signal relay', 'Access plan'][i]}
                </span>
                {movie && (
                  <div className="sheet-modes">
                    <button aria-pressed={!watching} onClick={() => showRecording(false)}>
                      Blueprint
                    </button>
                    <button aria-pressed={watching} onClick={() => showRecording(true)}>
                      Recording
                    </button>
                  </div>
                )}
              </div>
              {watching && movie ? (
                <div className="recording-view">
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={'/assets/' + movie[1]}
                    src={'/assets/' + movie[0]}
                    aria-label={movie[2]}
                  />
                  <small>{movie[2]}</small>
                </div>
              ) : (
                <Blueprint id={p.id} />
              )}
              <p className="sheet-summary">{p.summary}</p>
              <p className="sheet-stack">{p.stack}</p>
              <div className="case-links">
                <a href={p.id + '.html'}>View project →</a>
                <a
                  href={p.live ?? '#lab-' + p.id}
                  target={p.live ? '_blank' : undefined}
                  rel={p.live ? 'noopener noreferrer' : undefined}
                >
                  {p.live ? 'Live demo ↗' : 'Try in lab ↗'}
                </a>
                {p.source && (
                  <a
                    className="sheet-source"
                    href={p.source}
                    title="View source on GitHub"
                    aria-label={'View source for ' + p.title + ' on GitHub'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="20"
                      height="20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                    >
                      <path d="M9 22v-4a3 3 0 0 1 .8-2.1C5 15.5 3 13.5 3 9.8c0-1.4.5-2.7 1.4-3.7C4 5 4 3.6 4.6 2.3c1.5 0 3.2.9 4.1 1.6a14 14 0 0 1 6.6 0c1-.7 2.6-1.6 4.1-1.6.6 1.3.6 2.7.2 3.8A5.4 5.4 0 0 1 21 10c0 3.6-2 5.5-6.8 5.9A3 3 0 0 1 15 18v4M9 19c-5 1.8-4-3-7-3" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
