import { useState, type ReactNode } from 'react';
const count = (n: number) => Array.from({ length: n }, (_, i) => i);
function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx="21" ry="5" fill="var(--wash)" stroke="none" />
      <path
        d="M0 -14C-26 -12 -27 -40 -17 -53C-14 -79 11 -85 16 -52C35 -33 19 -9 0 -14Z"
        fill="var(--paper)"
      />
      <path d="M0 0V-57M0 -22L13 -36M0 -33L-11 -45M0 -46L7 -54" />
    </g>
  );
}
function Plate({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg
      viewBox="0 0 600 310"
      className="plan-art"
      role="img"
      aria-label={label}
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g opacity=".45" strokeWidth=".9">
        <path d="M10 18H590M10 291H590M28 6V304M572 6V304M300 5V305" strokeDasharray="6 6" />
        {[28, 572].map((x) =>
          [18, 291].map((y) => <path key={x + '-' + y} d={`M${x - 8} ${y}h16m-8 -8v16`} />),
        )}
      </g>
      {children}
    </svg>
  );
}
function Pencil({ name, second = false }: { name: string; second?: boolean }) {
  return (
    <g className={second ? 'pencil second' : 'pencil first'}>
      <path d="M0 0L5 24L11 15L23 12Z" fill="currentColor" stroke="var(--paper)" strokeWidth="2" />
      <rect x="14" y="18" width="53" height="23" rx="4" fill="currentColor" />
      <text x="40" y="34" textAnchor="middle" stroke="none" fill="var(--paper)" fontSize="14">
        {name}
      </text>
    </g>
  );
}
function Studio() {
  const [revision, redraw] = useState(0);
  return (
    <>
      <div
        className="plan-canvas studio-plan"
        key={revision}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const box = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--guide-x', e.clientX - box.left + 'px');
          e.currentTarget.style.setProperty('--guide-y', e.clientY - box.top + 'px');
        }}
      >
        <Plate label="Two collaborators drawing the roof and windows of a house">
          <circle cx="400" cy="120" r="86" fill="var(--wash)" stroke="none" />
          <g strokeWidth="1" opacity=".6">
            <path
              d="M70 261H530M60 269H540M123 50V285M469 93V285M218 22V277M320 90V285M100 132H502"
              strokeDasharray="7 5"
            />
            <path d="M123 280H469M116 287L130 273M462 287L476 273" />
          </g>
          <Tree x={90} y={256} s={1.35} />
          <Tree x={483} y={253} s={1.5} />
          <Tree x={528} y={257} s={0.9} />
          <g className="ink-house">
            <path pathLength="1" d="M124 257V140L217 60L310 140V257Z" fill="var(--paper)" />
            <path pathLength="1" d="M217 60H363L455 140H310Z" fill="var(--wash)" />
            {count(22).map((i) => (
              <path
                key={i}
                pathLength="1"
                d={`M${219 + i * 6.7} 61l90 78`}
                opacity=".58"
                strokeWidth=".95"
              />
            ))}
            <path
              pathLength="1"
              d="M110 145L217 51L322 145H470L366 51H217M217 51V60M121 257H464M132 257V143L217 71L301 143V257"
            />
            <path pathLength="1" d="M149 257V150L217 92L284 150V257Z" fill="var(--wash)" />
            <path
              pathLength="1"
              d="M149 157H284M149 190H284M217 92V257M172 132V257M194 112V257M239 112V257M261 132V257M214 190V257M149 249H284"
            />
            <path pathLength="1" d="M310 145H455V257H310Z" fill="var(--paper)" />
            {count(19).map((i) => (
              <path key={i} pathLength="1" d={`M${316 + i * 7.4} 146V257`} opacity=".42" />
            ))}
            <path pathLength="1" d="M328 256V184H438V256Z" fill="var(--wash)" />
            <path
              pathLength="1"
              d="M328 201H438M351 184V256M380 184V256M410 184V256M319 184H448V178H319ZM109 258H469V263H109Z"
            />
            <path
              pathLength="1"
              d="M156 245L187 208M157 233L171 217M246 244L275 208M355 230L374 211M390 247L406 229"
              opacity=".6"
            />
          </g>
          <Pencil name="Abhi" />
          <Pencil name="Guest" second />
        </Plate>
      </div>
      <div className="plan-tools">
        <span>Two cursors, one house</span>
        <button onClick={() => redraw(revision + 1)}>↻ Redraw</button>
      </div>
    </>
  );
}
function Block({ x, y, h = 68, scale = 1 }: { x: number; y: number; h?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={`M0 0l100 47 72 -34v${-h}l-100 -47 -72 34Z`} fill="var(--paper)" />
      <path d={`M100 47l72 -34v${-h}l-72 34Z`} fill="var(--wash)" />
      <g transform={`translate(0 ${-h})`}>
        <path d="M0 0l100 47 72 -34 -100 -47Z M11 0l89 41 60 -28 -88 -41Z M0 6l100 47 72 -34" />
        {count(Math.floor(h / 24)).map((r) => (
          <g key={r} transform={`translate(0 ${12 + 24 * r})`}>
            {count(6).map((j) => (
              <path
                key={j}
                d={`M${7 + j * 15} ${3.3 + j * 7.05}l10 4.7v13l-10 -4.7Z`}
                fill="var(--wash)"
              />
            ))}
            {count(4).map((j) => (
              <path
                key={j}
                d={`M${107 + j * 16} ${44 - j * 7.5}l10 -4.7v13l-10 4.7Z`}
                fill="var(--paper)"
              />
            ))}
          </g>
        ))}
      </g>
    </g>
  );
}
const sites = [
  [282, 79, 'Roof drainage', 'Cleared'],
  [145, 161, 'West stairwell', 'Repair needed'],
  [397, 193, 'East entrance', 'Awaiting review'],
] as const;
const messages = [
  [160, 129, 'Question', 'How do I undo only my own changes?'],
  [300, 56, 'Answer', 'Keep a history for each person.'],
  [440, 129, 'Reply', 'Check for newer edits before undoing.'],
] as const;
const routes = ['M160 129Q197 44 300 56', 'M300 56Q403 44 440 129', 'M440 129Q300 -20 160 129'];
function Relay({ point }: { point: number }) {
  return (
    <g>
      <circle cx="300" cy="151" r="103" fill="var(--wash)" stroke="none" />
      <g opacity=".45" strokeDasharray="6 6" strokeWidth="1">
        <path d="M43 129H557M300 15V290M130 103V280M470 103V280M49 220H551" />
      </g>
      <path d="M45 258H555M64 265H536M123 276H477M129 270l-12 12M477 270l-12 12" />
      {[false, true].map((mirror) => (
        <g key={String(mirror)} transform={mirror ? 'translate(600 0) scale(-1 1)' : undefined}>
          <path
            d="M92 251H168V258H92ZM103 251L126 194H134L157 251ZM111 251L130 207L149 251ZM117 234H143L122 247H138L117 234"
            fill="var(--paper)"
          />
          <circle cx="130" cy="200" r="8" fill="var(--wash)" />
          <g transform="translate(130 174) rotate(35)">
            <path d="M-64 0L0 -54L64 0M0 -54V0" />
            <path d="M-64 0Q0 82 64 0Z" fill="var(--paper)" />
            {[-46, -25, 0, 25, 46].map((x) => (
              <path key={x} d={`M${x} 0Q${x * 0.55} 36 0 41`} opacity=".65" />
            ))}
            <ellipse rx="64" ry="9" fill="var(--wash)" />
            <path d="M-64 0H64M0 -54V0" />
          </g>
          <Tree x={62} y={258} s={0.64} />
          <Tree x={202} y={258} s={0.48} />
          <path d="M276 39Q265 56 276 73M268 33Q253 56 268 79M260 27Q240 56 260 85" />
        </g>
      ))}
      <g transform="translate(300 0)">
        <path
          d="M0 56V113M-5 109V83H5V109M-42 251L-9 115H9L42 251ZM-49 251H49V258H-49Z"
          fill="var(--paper)"
        />
        {count(4).map((i) => {
          const a = 9 + i * 8.25,
            b = a + 8.25;
          return (
            <path
              key={i}
              transform={`translate(0 ${115 + i * 34})`}
              d={`M-${a} 0H${a}L-${b} 34H${b}L-${a} 0`}
            />
          );
        })}
        {[109, 177].map((y, i) => (
          <g key={y} transform={`translate(0 ${y}) scale(${i ? 1.4 : 1} 1)`}>
            <path d="M-27 0V-10H27V0M-27 -5H27M-28 0H28L20 7H-20Z" fill="var(--wash)" />
            {count(9).map((j) => (
              <path key={j} d={`M${j * 6 - 24} 0v-10`} strokeWidth=".8" />
            ))}
          </g>
        ))}
      </g>
      {routes.map((d, i) => (
        <path key={d} d={d} strokeDasharray="3 5" opacity={point === i ? 1 : 0.32} />
      ))}
      <circle
        key={point}
        className="message-dot"
        style={{ offsetPath: `path("${routes[point]}")` }}
        r="4"
        fill="currentColor"
      />
    </g>
  );
}
function SitePlan({ hub }: { hub: boolean }) {
  const [point, inspect] = useState(0);
  const points = hub ? messages : sites;
  return (
    <>
      <div className="plan-canvas">
        <Plate
          label={
            hub
              ? 'Two satellite dishes and a radio tower relay a question, answer and reply'
              : 'Isometric inspection site with three checkpoints'
          }
        >
          {hub ? (
            <Relay point={point} />
          ) : (
            <g>
              <path d="M38 169L296 47L562 172L305 295Z" fill="var(--wash)" fillOpacity=".5" />
              <path d="M38 169v8L305 303L562 180V172M305 295V303M69 171L296 64L531 174L304 282Z" />
              <g opacity=".55" strokeDasharray="5 5">
                <path d="M37 50L557 295M48 286L543 52M24 132L376 297M203 299L579 122" />
              </g>
              <Tree x={181} y={134} s={0.75} />
              <Tree x={410} y={135} s={0.85} />
              <Block x={211} y={123} h={68} scale={0.93} />
              <Block x={83} y={180} h={55} scale={0.88} />
              <Block x={345} y={191} h={55} scale={0.94} />
              <Tree x={256} y={243} s={0.85} />
              <Tree x={283} y={256} s={0.65} />
              <Tree x={480} y={205} s={0.65} />
              <path d="M145 161L282 79L397 193L301 239Z" strokeDasharray="4 5" />
            </g>
          )}
        </Plate>
        {points.map(([x, y, label], i) => (
          <button
            key={label}
            className="plan-point"
            aria-label={label}
            aria-pressed={point === i}
            style={{ left: x / 6 + '%', top: y / 3.1 + '%' }}
            onClick={() => inspect(i)}
          >
            {hub ? ['?', '!', '↩'][i] : i + 1}
          </button>
        ))}
      </div>
      <div className="plan-tools" aria-live="polite">
        <span>
          {points[point][2]} · {points[point][3]}
        </span>
        <button onClick={() => inspect((point + 1) % 3)}>{hub ? 'Next message' : 'Next point'} →</button>
      </div>
    </>
  );
}
function Access() {
  const [role, setRole] = useState(0);
  return (
    <>
      <div className="plan-canvas">
        <Plate label={'Doors unlocked for ' + ['viewer', 'editor', 'admin'][role]}>
          <circle cx="304" cy="132" r="108" fill="var(--wash)" stroke="none" />
          <path
            d="M55 257H545M70 265H530M80 108L300 35L520 108ZM113 101L300 44L487 101ZM74 108H526V119H74ZM85 119V257H515V119Z"
            fill="var(--paper)"
          />
          <path d="M64 126H536M75 250H525M98 110V40M501 110V40" strokeDasharray="6 5" />
          {[92, 225, 359, 492].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 119)`}
              d="M0 0H16L13 10V124L16 138H0L3 124V10ZM3 10H13M3 124H13M8 12V121"
            />
          ))}
          {['Read', 'Edit', 'Delete'].map((label, i) => (
            <g key={label} transform={`translate(${167 + i * 133} 0)`}>
              <path
                d="M-45 256V184A45 45 0 0 1 45 184V256ZM-37 256V185A37 37 0 0 1 37 185H-37"
                fill="var(--wash)"
              />
              {count(7).map((j) => (
                <path key={j} transform={`rotate(${(j - 3) * 23} 0 185)`} d="M0 185V149" />
              ))}
              <path d="M-37 256V185H37V256Z" fill={role >= i ? 'var(--accent)' : 'var(--paper)'} />
              {role >= i ? (
                <g fill="var(--paper)">
                  <path className="door-leaf" d="M-36 185L-11 196V264L-36 256Z" />
                  <path className="door-leaf" d="M36 185L11 196V264L36 256Z" />
                </g>
              ) : (
                <path d="M-9 232V216H9V232ZM-6 216V211A6 6 0 0 1 6 211V216M0 222V226" />
              )}
              <text x="0" y="287" textAnchor="middle" fill="currentColor" stroke="none" fontSize="17">
                {label}
              </text>
            </g>
          ))}
        </Plate>
      </div>
      <div className="plan-tools">
        <span aria-live="polite">{role + 1}/3 open</span>
        <div>
          {['Viewer', 'Editor', 'Admin'].map((r, i) => (
            <button key={r} onClick={() => setRole(i)} aria-pressed={i === role}>
              {r}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
export default function Blueprint({ id }: { id: string }) {
  if (id === 'draw') return <Studio />;
  if (id === 'auth') return <Access />;
  return <SitePlan hub={id === 'hub'} />;
}
