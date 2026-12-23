const repeat = (n: number) => Array.from({ length: n }, (_, i) => i);
const paper = 'var(--paper)',
  glass = 'var(--wash)';

function Studio() {
  return (
    <>
      <path d="M62 103V51a35 35 0 0 1 70 0v52Z" fill={glass} />
      <path d="M62 51H132M97 16V103M62 77H132M79 22V103M115 22V103M72 64l15-15m-16 24 11-11M57 104h80" />
      <path d="M157 32h61v45h-61zM164 68V51l21-12 25 12v17zm0-17h46m-31 17V55h12v13M171 28v9m32-9v9" />
    </>
  );
}
function Control() {
  return (
    <>
      {repeat(2).map((i) => (
        <g key={i} transform={`translate(${52 + i * 47} 27)`}>
          <path d="M0 10L14 0H52V106L38 116H0ZM0 10H38L52 0M38 10V116" fill={paper} />
          {repeat(7).map((j) => (
            <g key={j} transform={`translate(4 ${16 + j * 14})`}>
              <path d="M0 0h30v10H0zM4 5h12" />
              <circle
                className="led"
                style={{ animationDelay: (j + i) * -0.43 + 's' }}
                cx="25"
                cy="5"
                r="1.7"
                fill="currentColor"
              />
            </g>
          ))}
        </g>
      ))}
      <path d="M172 16H251V57H172ZM179 36h12l6-11 8 22 8-15 5 4h26M184 57v14m45-14v14" />
      <path d="M142 118h123v6H142zM148 124v32h7v-32m96 0v32h7v-32" fill={glass} />
      {[152, 210].map((x) => (
        <g key={x} transform={`translate(${x} 75)`}>
          <path d="M0 0h51v33H0zM25 33v9m-11 0h22" fill={glass} />
          <path d="M7 9h30M7 15h19M7 21h35M7 26h12" />
        </g>
      ))}
      <path d="M181 146v-25q0-6 6-6h23q6 0 6 6v25zM198 146v14m-16 3 16-4 16 4" fill={paper} />
    </>
  );
}
function Cinema() {
  return (
    <>
      <path d="M72 21H260V110H72ZM78 27H254V104H78Z" fill={glass} />
      <path d="M78 86l53-38 53 43 32-30 38 28M100 104l64-44 54 44" />
      <circle cx="194" cy="48" r="11" />
      <path d="M51 10h30l-14 72 9 54H51zM251 10h30v126h-25l9-54z" fill={paper} />
      <path d="M60 10v125M70 10l-7 72 5 54M272 10v125M262 10l7 72-6 54M51 82h16m198 0h16" />
    </>
  );
}
function Security() {
  return (
    <>
      {[69, 142, 215].map((x, i) => (
        <g key={x} transform={`translate(${x} 28)`}>
          <path d="M0 112V26a26 26 0 0 1 52 0v86ZM0 27h52M26 27V0M8 8l18 19 18-19" fill={glass} />
          <path d="M3 112V31h46v81Z" fill={paper} />
          {i === 0 ? (
            <path d="M3 31l31 11v79L3 112ZM27 75v6" fill={glass} />
          ) : (
            <path d="M18 67h16v14H18zM21 67v-5a5 5 0 0 1 10 0v5m-5 6v3" />
          )}
        </g>
      ))}
      <path d="M113 158h145M137 158v-39h12v39M214 158v-39h12v39M149 126h65v6h-65z" fill={paper} />
      {repeat(6).map((i) => (
        <path key={i} d={`M${155 + i * 10} 132l6-6`} />
      ))}
    </>
  );
}
function Workshop() {
  return (
    <>
      <path d="M56 18h133v76H56zM61 85h123M61 26h123M77 26v12m26-12v12m33-12v12" fill={glass} />
      <path
        d="M68 38h20v9H68zM76 47v28h4V47M99 38v11l5 4 5-4V38q13 11-2 20v17h-6V58Q86 49 99 38ZM132 39h8v19h-8zM136 58v17"
        fill={paper}
      />
      <circle cx="165" cy="56" r="13" />
      <circle cx="165" cy="56" r="5" />
      <path
        d="M43 108h154v7H43zM49 115v42h7v-42m129 0v42h6v-42M65 115h54v37H65zM65 133h54M87 123h10m-10 19h10"
        fill={paper}
      />
      <path d="M212 12v76q0 12 12 12h34v45m-36-133v70q0 8 8 8h38v55M231 16h43v43h-43z" fill={paper} />
      <g transform="translate(252 37)">
        <g className="rotor">
          {[0, 90, 180, 270].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0 0Q-15-18 0-17Q9-16 0 0Z" fill={glass} />
          ))}
        </g>
        <circle r="3" fill={paper} />
      </g>
      <circle cx="223" cy="133" r="21" fill={glass} />
      <circle cx="223" cy="133" r="14" />
      <path d="M223 133l7-8M199 155h49" />
    </>
  );
}
// Plan coordinates are distances along the two 30° axes. z increases downwards.
const slope = 1 / Math.sqrt(3);
type Vertex = [number, number, number];
const project = ([u, v, z]: Vertex) => [400 + u - v, 22 + (u + v) * slope + z];
const line = (...points: Vertex[]) => 'M' + points.map((p) => project(p).join(' ')).join('L');
const face = (...points: Vertex[]) => line(...points) + 'Z';
const span = 360,
  depth = 96,
  rise = 184;

function Block({ at, size }: { at: Vertex; size: Vertex }) {
  const [u, v, z] = at,
    [w, d, h] = size;
  return (
    <g>
      <path
        fill={paper}
        d={face([u, v, z - h], [u + w, v, z - h], [u + w, v + d, z - h], [u, v + d, z - h])}
      />
      <path
        fill={glass}
        d={face([u + w, v, z - h], [u + w, v + d, z - h], [u + w, v + d, z], [u + w, v, z])}
      />
      <path
        fill={paper}
        d={face([u, v + d, z - h], [u + w, v + d, z - h], [u + w, v + d, z], [u, v + d, z])}
      />
    </g>
  );
}
function Table({ at }: { at: Vertex }) {
  const [u, v, z] = at;
  return (
    <g>
      {[0, 85].map((x) =>
        [0, 32].map((y) => <Block key={x + y} at={[u + x, v + y, z]} size={[4, 4, 41]} />),
      )}
      <Block at={[u - 3, v - 3, z - 41]} size={[95, 42, 5]} />
      <path
        d={face(
          [u + 14, v + 3, z - 46],
          [u + 70, v + 3, z - 46],
          [u + 70, v + 29, z - 46],
          [u + 14, v + 29, z - 46],
        )}
        fill={glass}
      />
      <path
        d={line(
          [u + 22, v + 20, z - 46],
          [u + 37, v + 20, z - 46],
          [u + 37, v + 8, z - 46],
          [u + 61, v + 8, z - 46],
        )}
      />
    </g>
  );
}
function Furniture({ ground = false }: { ground?: boolean }) {
  return ground ? (
    <g>
      <Table at={[258, 36, rise * 2]} />
      <Block at={[184, 55, rise * 2]} size={[41, 38, 55]} />
      {repeat(3).map((i) => (
        <path key={i} d={line([190, 93, 324 + 14 * i], [219, 93, 324 + 14 * i])} />
      ))}
      <g transform="translate(800 0) scale(-1 1)">
        {[201, 283].map((u) => (
          <g key={u}>
            <Block at={[u, 65, 368]} size={[18, 30, 50]} />
            <Block at={[u - 3, 61, 318]} size={[24, 38, 5]} />
          </g>
        ))}
        <Block at={[219, 82, 334]} size={[64, 4, 7]} />
      </g>
    </g>
  ) : (
    <g>
      <g transform="translate(800 0) scale(-1 1)">
        <Table at={[235, 20, rise]} />
        <Block at={[272, 68, rise]} size={[22, 21, 25]} />
        <Block at={[272, 86, rise - 25]} size={[22, 3, 20]} />
        <Block at={[119, 23, rise]} size={[35, 24, 39]} />
      </g>
      {[22, 61].map((v) =>
        repeat(6).map((i) => {
          const u = 100 + i * 39;
          return (
            <g key={v + '-' + i}>
              <Block at={[u, v, rise]} size={[28, 23, 16]} />
              <Block at={[u, v + 20, rise - 16]} size={[28, 5, 19]} />
            </g>
          );
        }),
      )}
    </g>
  );
}
function Storey({ ground = false }: { ground?: boolean }) {
  const z = ground ? rise * 2 : rise;
  const footprint: Vertex[] = [
    [0, 0, z],
    [span, 0, z],
    [span, depth, z],
    [depth, depth, z],
    [depth, span, z],
    [0, span, z],
  ];
  if (ground) footprint.splice(3, 1, [span - 42, depth + 42, z], [depth + 42, span - 42, z]);
  return (
    <>
      <path className="slab" d={face(...footprint)} fill={glass} />
      {footprint.slice(1, -1).map((a, i) => {
        const b = footprint[i + 2];
        return (
          <path
            key={i}
            className="slab"
            d={face(a, b, [b[0], b[1], z + 12], [a[0], a[1], z + 12])}
            fill={paper}
          />
        );
      })}
      {[1, -1].map((side) => (
        <g key={side} transform={side === 1 ? '' : 'translate(800 0) scale(-1 1)'}>
          <path d={face([0, 0, z], [span, 0, z], [span, 0, z - rise], [0, 0, z - rise])} fill={paper} />
          <path
            d={face([0, 0, z - rise], [span, 0, z - rise], [span, -9, z - rise], [0, -9, z - rise])}
            fill={glass}
          />
          <path d={line([0, 0, z - 8], [span, 0, z - 8])} />
          <g opacity=".4" strokeWidth="1">
            {repeat(11).map((i) => (
              <path key={i} d={line([120 + i * 24, 0, z], [120 + i * 24, depth, z])} />
            ))}
            {[24, 48, 72].map((d) => (
              <path key={d} d={line([depth, d, z], [span, d, z])} />
            ))}
          </g>
          <path
            d={face([span, 0, z], [span, 12, z], [span, 12, z - rise], [span, 0, z - rise])}
            fill={glass}
          />
          <path
            d={face([span, 12, z], [span, 18, z - 4], [span, 18, z - rise - 4], [span, 12, z - rise])}
            fill={paper}
          />
        </g>
      ))}
    </>
  );
}

function Staircase() {
  const n = 14,
    run = 11,
    width = 50;
  const step = (i: number, d = 0): Vertex => [depth + i * run, depth + d, rise + (i * rise) / n];
  return (
    <g>
      {repeat(n).map((i) => {
        const [u, v, z] = step(i + 1);
        return (
          <g key={i}>
            <path
              d={face(step(i), step(i, width), [u, v + width, z - rise / n], [u, v, z - rise / n])}
              fill={paper}
            />
            <path
              d={face(
                [u, v, z - rise / n],
                [u, v + width, z - rise / n],
                step(i + 1, width),
                step(i + 1),
              )}
              fill={glass}
            />
          </g>
        );
      })}
      <path d={line(step(0, width), step(n, width))} strokeWidth="4" />
      {[0, width].map((d) => (
        <g key={d}>
          {repeat(8).map((i) => {
            const a = step(i * 2, d);
            return <path key={i} d={line(a, [a[0], a[1], a[2] - 31])} />;
          })}
          <path
            d={line([depth, depth + d, rise - 31], [depth + n * run, depth + d, 2 * rise - 31])}
            strokeWidth="3"
          />
        </g>
      ))}
    </g>
  );
}
function Rail({ start, end }: { start: number; end: number }) {
  return (
    <>
      {repeat(13).map((i) => {
        const u = start + ((end - start) * i) / 12;
        return <path key={i} d={line([u, depth, rise], [u, depth, rise - 26])} />;
      })}
      <path d={line([start, depth, rise - 26], [end, depth, rise - 26])} strokeWidth="2.5" />
    </>
  );
}
const zones = [
  [172, 247, 'M40 230L212 130V315L308 370L136 469L40 414Z'],
  [346, 103, 'M212 130L400 22V317L308 370L212 315Z'],
  [593, 173, 'M400 22L760 230V414L664 469L400 317Z'],
  [233, 498, 'M40 414L136 469L322 362V528L136 629L40 580Z'],
  [618, 520, 'M510 381L664 469L760 414V595L665 639L565 584Z'],
] as const;

export default function Cutaway({ ids, highlight }: { ids: string[]; highlight: number }) {
  return (
    <svg
      className="room-art"
      viewBox="0 0 800 692"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g opacity=".4" strokeWidth="1" strokeDasharray="7 6">
        <path d="M400 0V688M18 215L784 657M782 215L16 657M40 163V628M760 163V628M4 598H796" />
      </g>
      <Storey ground />
      <g className="fittings">
        <g transform="matrix(.94 -.543 0 .82 45 482)">
          <Security />
        </g>
        <g transform="matrix(.94 .543 0 .82 496 333)">
          <Workshop />
        </g>
      </g>
      <g className="fittings">
        <Furniture ground />
      </g>
      <Storey />
      <g className="fittings">
        <g transform="matrix(.69 -.398 0 .94 26 275)">
          <Studio />
        </g>
        <g transform="matrix(.64 -.37 0 .92 194 175)">
          <Control />
        </g>
        <g transform="matrix(1.04 .6 0 1 414 48)">
          <Cinema />
        </g>
      </g>
      <path
        d={face([188, 0, 0], [188, 50, 0], [188, 50, rise], [188, 0, rise])}
        fill={glass}
        transform="translate(800 0) scale(-1 1)"
      />
      <path
        d={line([188, 50, 0], [188, 50, rise])}
        strokeWidth="4"
        transform="translate(800 0) scale(-1 1)"
      />
      <g className="fittings">
        <Furniture />
      </g>
      <Rail start={depth} end={span} />
      <g transform="translate(800 0) scale(-1 1)">
        <Rail start={depth + 50} end={span} />
      </g>
      <Staircase />
      {zones.map(([x, y, d], i) => (
        <a
          key={ids[i]}
          href={'#lab-' + ids[i]}
          tabIndex={-1}
          className={'room-zone' + (highlight === i ? ' lit' : '')}
        >
          <path className="hit" d={d} stroke="none" fill="currentColor" />
          <circle cx={x} cy={y} r="23" fill={paper} strokeWidth="2" />
          <text
            x={x}
            y={y + 1}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="20"
            fontFamily="monospace"
            fill="currentColor"
            stroke="none"
          >
            0{i + 1}
          </text>
        </a>
      ))}
    </svg>
  );
}
