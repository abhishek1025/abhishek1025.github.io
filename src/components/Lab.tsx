import { useEffect, useRef, useState } from 'react';
import Elevation from './Elevation';
import Terminal from './Terminal';
import Cutaway from './lab/Cutaway';
import { rooms } from '../data/rooms';
import Bench from './lab/Bench';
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
          <Bench selected={selected} />
          {room && (
            <div className="room-links">
              <a href={'/lab/' + room[0] + '.html'} target="_blank" rel="noopener">
                Open fresh experiment ↗
              </a>
              {room[0] !== 'debug' && <a href={'/' + room[0] + '.html'}>Read case study →</a>}
            </div>
          )}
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
