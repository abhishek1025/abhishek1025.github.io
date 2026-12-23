import { useEffect, useRef, useState } from 'react';
import Elevation from './Elevation';
import Terminal from './Terminal';
import Cutaway from './lab/Cutaway';
import Whiteboard from './lab/Whiteboard';
import Inspection from './lab/Inspection';
import Movies from './lab/Movies';
import Permissions from './lab/Permissions';
import NightShift from './lab/NightShift';

const rooms = [
  [
    'draw',
    'Drawing Studio',
    'Sketch together',
    'Each canvas shows local strokes immediately. The other view waits for the selected delay, so you can see what network latency feels like.',
  ],
  [
    'camp',
    'Control Room',
    'Test an inspection',
    'Interrupting a save leaves the stage unchanged. A retry advances the same inspection once. This simulates a failure before the save completes.',
  ],
  [
    'movies',
    'Cinema',
    'Rank films',
    'Each genre shared with a pick adds one point. The list excludes your picks and sorts equal scores by title.',
  ],
  [
    'auth',
    'Security Room',
    'Change permissions',
    'Each role has a separate set of allowed HTTP methods. Change one grant and compare the response for the same request under another role.',
  ],
  [
    'debug',
    'Maintenance',
    'Restore the skyline',
    'Each cable has up to four ports. After every turn, the game traces matching connections from the generator. Only buildings with a complete path light up.',
  ],
] as const;

export default function Lab() {
  const [selected, select] = useState(-1);
  const [highlight, light] = useState(-1);
  const [shell, toggle] = useState(false);
  const root = useRef<HTMLElement>(null);
  const lastRoom = useRef(-1);
  const room = rooms[selected];
  useEffect(() => {
    const lab = root.current!;
    const map = lab.querySelector<HTMLElement>('.room-map')!;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        map
          .querySelectorAll('.room-art path:not(.hit)')
          .forEach((path) => path.setAttribute('pathLength', '1'));
        map.classList.add('drafted', 'drafting');
        observer.disconnect();
      }
    });
    observer.observe(map);
    function follow() {
      const index = rooms.findIndex(([id]) => location.hash === '#lab-' + id);
      if (index < 0 && location.hash !== '#lab') {
        if (!location.hash) select(-1);
        return;
      }
      if (index >= 0) map.classList.remove('drafting');
      light(-1);
      toggle(false);
      select(index);
      requestAnimationFrame(() => {
        lab.scrollIntoView({ behavior: 'instant' });
        const focus =
          index < 0
            ? map.querySelectorAll<HTMLAnchorElement>('.lab-room')[lastRoom.current]
            : lab.querySelector<HTMLElement>('.room-return h3');
        focus?.focus({ preventScroll: true });
        lastRoom.current = index;
      });
    }
    follow();
    window.addEventListener('hashchange', follow);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', follow);
    };
  }, []);
  return (
    <section className="lab" id="lab" ref={root} aria-labelledby="lab-title">
      <div className="wrap">
        <p className="eyebrow">03 / ENGINEERING LAB</p>
        <div className="elevation-heading">
          <h2 id="lab-title">
            Inside the <em>systems.</em>
          </h2>
          <Elevation kind="arch" />
        </div>
        <div className="room-map" hidden={!!room}>
          <div className="lab-building">
            <Cutaway ids={rooms.map(([id]) => id)} highlight={highlight} />
            <div className="room-directory" role="group" aria-label="Engineering lab rooms">
              <p>Choose a room to try an experiment.</p>
              {rooms.map(([id, name, action], i) => (
                <a
                  key={id}
                  href={'#lab-' + id}
                  className="lab-room"
                  onPointerEnter={() => light(i)}
                  onPointerLeave={() => light(-1)}
                  onFocus={() => light(i)}
                  onBlur={() => light(-1)}
                >
                  <small>0{i + 1}</small>
                  <span>
                    {name}
                    <small>{action}</small>
                  </span>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </div>
        </div>
        <div
          className="lab-workspace"
          hidden={!room}
          onKeyDown={(e) => {
            if (shell && e.key === 'Escape') {
              toggle(false);
              root.current?.querySelector<HTMLButtonElement>('#shell-toggle')?.focus();
            }
          }}
        >
          <div className="room-return">
            <a href="#lab">← All rooms</a>
            <h3 tabIndex={-1}>
              0{selected + 1} / {room?.[1]}
            </h3>
            {room && <a href={'#lab-' + rooms[(selected + 1) % rooms.length][0]}>Next room →</a>}
          </div>
          <div className="bench">
            <Whiteboard hidden={selected !== 0} />
            <article id="lab-camp" hidden={selected !== 1}>
              <Inspection />
            </article>
            <article id="lab-movies" hidden={selected !== 2}>
              <Movies />
            </article>
            <article id="lab-auth" hidden={selected !== 3}>
              <Permissions />
            </article>
            <article id="lab-debug" hidden={selected !== 4}>
              <NightShift />
            </article>
          </div>
          <div className="lab-notes">
            <details key={selected}>
              <summary>How it works</summary>
              <p>{room?.[3]}</p>
            </details>
            <div hidden={selected !== 1}>
              <button
                id="shell-toggle"
                aria-label="Control room terminal"
                aria-expanded={shell}
                aria-controls="shell"
                onClick={() => toggle(!shell)}
              >
                {shell ? '× Close' : '>_'}
              </button>
              <Terminal visible={shell} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
