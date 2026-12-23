import { useEffect, useRef } from 'react';

type Stroke = { owner: number; delay?: number; points: { x: number; y: number; at: number }[] };
type Pen = { x: number; y: number; active: Stroke | null };

function connect(root: HTMLElement) {
  // Each guest renders its own strokes immediately and receives the other guest's points later.
  const views = Array.from(root.querySelectorAll('canvas'));
  const latency = root.querySelector<HTMLInputElement>('#latency')!;
  const clear = root.querySelector<HTMLButtonElement>('#clear')!;
  const undo = root.querySelector<HTMLButtonElement>('#undo')!;
  const pens: Pen[] = views.map(() => ({ x: 420, y: 210, active: null }));
  const strokes: Stroke[] = [];
  let frame = 0;
  function draw() {
    frame = 0;
    let waiting = false;
    const now = performance.now();
    views.forEach((canvas, id) => {
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, 840, 420);
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      for (const stroke of strokes) {
        ctx.strokeStyle = stroke.owner ? '#a64729' : '#215c44';
        ctx.beginPath();
        for (const point of stroke.points) {
          if (stroke.owner !== id && point.at > now) {
            waiting = true;
            break;
          }
          ctx.lineTo(point.x, point.y);
          ctx.lineTo(point.x + 0.01, point.y);
        }
        ctx.stroke();
      }
      if (document.activeElement === canvas && canvas.matches(':focus-visible')) {
        ctx.beginPath();
        ctx.arc(pens[id].x, pens[id].y, 10, 0, Math.PI * 2);
        ctx.strokeStyle = '#181b19';
        ctx.stroke();
      }
    });
    root.querySelector('#sync')!.textContent = waiting ? 'Sending…' : 'In sync';
    if (waiting) schedule();
  }
  function schedule() {
    clear.disabled = undo.disabled = !strokes.length;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function begin(id: number) {
    const stroke: Stroke = { owner: id, points: [], delay: Number(latency.value) };
    strokes.push(stroke);
    pens[id].active = stroke;
    if (strokes.length > 150) strokes.shift();
    return stroke;
  }
  function point(pen: Pen) {
    pen.active?.points.push({ x: pen.x, y: pen.y, at: performance.now() + (pen.active.delay ?? 0) });
    schedule();
  }
  views.forEach((canvas, id) => {
    const pen = pens[id];
    function move(event: PointerEvent) {
      const box = canvas.getBoundingClientRect();
      pen.x = ((event.clientX - box.left) * 840) / box.width;
      pen.y = ((event.clientY - box.top) * 420) / box.height;
      point(pen);
    }
    canvas.onpointerdown = (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      begin(id);
      move(event);
    };
    canvas.onpointermove = (event) => {
      if (canvas.hasPointerCapture(event.pointerId)) move(event);
    };
    canvas.onlostpointercapture = () => {
      pen.active = null;
    };
    canvas.onfocus = schedule;
    canvas.onblur = () => {
      pen.active = null;
      schedule();
    };
    canvas.onkeydown = (event) => {
      if (event.key === ' ') {
        event.preventDefault();
        if (event.repeat) return;
        if (pen.active) pen.active = null;
        else {
          begin(id);
          point(pen);
        }
        canvas.setAttribute('aria-description', pen.active ? 'Drawing' : 'Pen lifted');
      } else if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        const step = event.shiftKey ? 40 : 12;
        pen.x = Math.max(
          0,
          Math.min(
            840,
            pen.x + step * (Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')),
          ),
        );
        pen.y = Math.max(
          0,
          Math.min(
            420,
            pen.y + step * (Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp')),
          ),
        );
        point(pen);
      }
    };
  });
  latency.oninput = () => (root.querySelector('#ms')!.textContent = latency.value + ' ms');
  root.querySelector<HTMLButtonElement>('#shape')!.onclick = () => {
    const id = strokes.length % 2;
    const stroke = begin(id);
    const n = strokes.length - 1;
    for (let i = 0; i <= 6; i++) {
      const angle = (i * Math.PI) / 3;
      stroke.points.push({
        x: 180 + (n % 4) * 155 + 85 * Math.cos(angle),
        y: 135 + (Math.floor(n / 4) % 2) * 150 + 85 * Math.sin(angle),
        at: performance.now() + (stroke.delay ?? 0),
      });
    }
    pens[id].active = null;
    schedule();
  };
  function remove(all: boolean) {
    if (all) strokes.length = 0;
    else strokes.pop();
    pens.forEach((pen) => (pen.active = null));
    schedule();
  }
  clear.onclick = () => remove(true);
  undo.onclick = () => remove(false);
  // Seed the board with a connected pair of shapes.
  for (const [owner, path] of [
    [
      0,
      [
        [115, 140],
        [330, 140],
        [330, 280],
        [115, 280],
        [115, 140],
      ],
    ],
    [
      1,
      [
        [515, 210],
        [620, 110],
        [725, 210],
        [620, 310],
        [515, 210],
      ],
    ],
    [
      0,
      [
        [330, 210],
        [506, 210],
        [482, 190],
        [506, 210],
        [482, 230],
      ],
    ],
  ] as const) {
    strokes.push({ owner, points: path.map(([x, y]) => ({ x, y, at: 0 })) });
  }
  draw();

  return () => {
    cancelAnimationFrame(frame);
    for (const c of views) {
      c.onpointerdown = c.onpointermove = c.onlostpointercapture = null;
      c.onfocus = c.onblur = c.onkeydown = null;
    }
    latency.oninput =
      clear.onclick =
      undo.onclick =
      root.querySelector<HTMLButtonElement>('#shape')!.onclick =
        null;
  };
}
export default function Whiteboard({ hidden }: { hidden: boolean }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => connect(root.current!), []);
  return (
    <article id="lab-draw" ref={root} aria-labelledby="board-title" hidden={hidden}>
      <div className="bench-top">
        <h3 id="board-title">One board, two views</h3>
        <span className="signal" id="sync">
          In sync
        </span>
      </div>
      <p>Draw in either view. Change the delivery delay to see how a stroke reaches the other side.</p>
      <div className="boards">
        <label>
          01 / You
          <canvas width="840" height="420" tabIndex={0} aria-label="First drawing surface">
            Use Add shape below to send a drawing.
          </canvas>
        </label>
        <label>
          02 / Guest
          <canvas width="840" height="420" tabIndex={0} aria-label="Second drawing surface">
            Use Add shape below to send a drawing.
          </canvas>
        </label>
      </div>
      <div className="tools">
        <button id="shape">Add shape</button>
        <button id="undo">Undo</button>
        <button id="clear">Clear</button>
        <label>
          Delay <input id="latency" type="range" min="0" max="1000" defaultValue={100} step="50" />{' '}
          <output id="ms">100 ms</output>
        </label>
      </div>
      <small>
        Local simulation of two guests. Use the arrow keys to move the pen and Space to start or stop
        drawing.
      </small>
    </article>
  );
}
