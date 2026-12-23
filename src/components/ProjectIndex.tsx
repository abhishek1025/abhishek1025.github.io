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
  figure: string;
  recording?: { file: string; poster: string; caption: string };
};
const number = (index: number) => String(index + 1).padStart(2, '0');

export default function ProjectIndex({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [selected, select] = useState(0);
  const [recording, showRecording] = useState(true);
  const [failed, setFailed] = useState<string>();
  const [seen, enter] = useState(false);
  function follow(i: number) {
    if (i !== selected) showRecording(true);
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
      showRecording(true);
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
        const movie = p.recording;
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
                  FIG. {number(i)} / {watching && movie ? 'Demo' : p.figure}
                </span>
                {movie && (
                  <div className="sheet-modes">
                    <button aria-pressed={!watching} onClick={() => showRecording(false)}>
                      Blueprint
                    </button>
                    <button
                      aria-pressed={watching}
                      onClick={() => {
                        setFailed(undefined);
                        showRecording(true);
                      }}
                    >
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
                    preload="none"
                    onError={() => {
                      setFailed(p.id);
                      showRecording(false);
                    }}
                    poster={'/assets/' + movie.poster}
                    src={'/assets/' + movie.file}
                    aria-label={movie.caption}
                  />
                  <small>{movie.caption}</small>
                </div>
              ) : (
                <Blueprint id={p.id} />
              )}
              <p className="sheet-summary">{p.summary}</p>
              {p.live && (
                <p className="sheet-stack">
                  {' '}
                  {failed === p.id ? (
                    <span role="status">
                      Recording unavailable. Explore the blueprint or read the case study.
                    </span>
                  ) : (
                    'The live service may take a moment to start.'
                  )}
                </p>
              )}
              <p className="sheet-stack">{p.stack}</p>
              <div className="case-links">
                <a href={p.id + '.html'}>Read case study →</a>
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
                    Source ↗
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
