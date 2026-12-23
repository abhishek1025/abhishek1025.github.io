import { useEffect, useRef, useState } from 'react';

const routes: Record<string, string> = {
  projects: 'work',
  education: 'education',
  experience: 'experience',
  contact: 'contact',
  lab: 'lab',
  debug: 'lab-debug',
  about: 'about',
};
const responses: Record<string, string> = {
  help: Object.keys(routes).join(' · ') + ' · skills · theme · clear\nHint: try whoami or sudo.',
  skills: 'React / TypeScript / Node.js / .NET / Python / SQL',
  whoami: 'A curious visitor. Achievement unlocked: source explorer ✦',
  sudo: 'Permission denied. The coffee machine has admin rights.',
  '42': 'The answer is 42. The question is still in the backlog.',
};

export default function Terminal({ visible }: { visible: boolean }) {
  const [lines, setLines] = useState(['Welcome to my portfolio. Type help to explore.']);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (visible) input.current?.focus();
  }, [visible]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);
  function run(value: string) {
    const cmd = value.trim().toLowerCase();
    if (input.current) input.current.value = '';
    if (!cmd) return;
    if (cmd === 'clear') {
      setLines([]);
      return;
    }
    const next = ['$ ' + cmd];
    if (Object.hasOwn(routes, cmd)) {
      input.current?.blur();
      location.hash = routes[cmd];
    } else if (cmd === 'theme') document.querySelector<HTMLButtonElement>('.theme')?.click();
    else next.push(Object.hasOwn(responses, cmd) ? responses[cmd] : 'Unknown command. Try help.');
    setLines((old) => [...old, ...next].slice(-40));
  }
  return (
    <div id="shell" hidden={!visible}>
      <div role="log" ref={log} id="history">
        {lines.map((text, i) => (
          <div key={i}>{text}</div>
        ))}
      </div>
      <form
        id="command"
        onSubmit={(event) => {
          event.preventDefault();
          run(input.current?.value ?? '');
        }}
      >
        <label htmlFor="prompt">as ~ $</label>
        <input
          id="prompt"
          ref={input}
          maxLength={64}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Portfolio command"
          placeholder="Type help"
        />
        <button>Run ↵</button>
      </form>
      <div id="shortcuts">
        {['help', 'projects', 'lab', 'debug'].map((cmd) => (
          <button key={cmd} onClick={() => run(cmd)}>
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
