// Small architectural studies for the section rules, drawn on a shared baseline.
const repeat = (n: number) => Array.from({ length: n }, (_, i) => i);
export default function Elevation({
  kind,
}: {
  kind: 'bridge' | 'tower' | 'library' | 'terrace' | 'arch' | 'spire';
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 112"
      className="elevation"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.1"
      strokeLinejoin="round"
    >
      <path
        opacity=".5"
        strokeWidth=".7"
        d="M2 98H358M8 105H349M25 110V21M336 110V21M18 28H32M329 28H343M180 0V111"
        strokeDasharray="5 3"
      />
      <circle cx="232" cy="49" r="36" fill="var(--wash)" stroke="none" />
      <path d="M3 98H357M19 110L29 100M330 110L340 100" />
      {kind === 'bridge' && (
        <g>
          <path d="M13 56H347M13 63H347M13 51H347" />
          {repeat(5).map((i) => (
            <g key={i} transform={`translate(${15 + 66 * i} 0)`}>
              <path d="M0 98V63H66V98H61C56 57 10 57 5 98ZM1 95C7 54 59 54 65 95M0 63V34M-3 36H3L2 29H-2Z" />
              {repeat(8).map((j) => (
                <path key={j} d={`M${j * 8} 51v12`} />
              ))}
            </g>
          ))}
        </g>
      )}
      {kind === 'tower' &&
        [34, 61, 89, 119, 151, 183, 217, 247, 277, 305].map((x, i) => {
          const y = [76, 52, 64, 34, 48, 12, 59, 37, 55, 68][i];
          return (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path
                fill="var(--paper)"
                d={`M0 ${98 - y}V0L21 -5L31 1V${98 - y}ZM21 -5V${98 - y}M12 -2V-11`}
              />
              {repeat(4).map((j) => (
                <path key={j} d={`M${4 + j * 4} 2V${98 - y}`} opacity=".6" />
              ))}
            </g>
          );
        })}
      {kind === 'library' && (
        <g fill="var(--paper)">
          <path d="M54 98V58H306V98ZM80 59L180 18L280 59ZM98 55L180 23L262 55ZM76 58H284V64H76ZM73 92H287V98H73Z" />
          {repeat(10).map((i) => (
            <path
              key={i}
              transform={`translate(${88 + 19.5 * i} 64)`}
              d="M0 0H9L7 4V24L9 28H0L2 24V4Z"
            />
          ))}
          <circle cx="180" cy="42" r="8" />
        </g>
      )}
      {kind === 'terrace' &&
        repeat(5).map((i) => (
          <g key={i} fill="var(--paper)" transform={`translate(${40 + 56 * i} 0)`}>
            <path d="M0 98V47H6V27H12V43L28 31L56 47V98ZM0 50H56V55H0ZM0 73H56V77H0ZM6 98V85Q13 75 20 85V98M28 95V82H49V95ZM38 82V95" />
            {repeat(3).map((j) => (
              <rect key={j} x={6 + 16 * j} y="58" width="11" height="12" />
            ))}
          </g>
        ))}
      {kind === 'arch' && (
        <g>
          {repeat(8).map((i) => (
            <path key={i} d={`M${88 + i * 8} 98a${92 - i * 8} ${92 - i * 8} 0 0 1 ${184 - i * 16} 0`} />
          ))}
          <path d="M75 98L180 6L285 98M180 6V98M40 66H320" strokeDasharray="3 4" />
        </g>
      )}
      {kind === 'spire' && (
        <g>
          <path d="M38 98L103 66L150 98L224 64L323 98M103 66L224 64M135 98Q176 85 180 6Q184 85 225 98M180 6V1" />
          {repeat(10).map((i) => (
            <path
              key={i}
              d={`M${180 - i * i * 0.35} ${24 + i * 7}l${i * i * 0.7} 7h${-i * i * 0.7}l${i * i * 0.7} -7`}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
