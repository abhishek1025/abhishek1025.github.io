(() => {
  const theme = document.querySelector('.theme');
  function setTheme(dark) {
    document.documentElement.classList.toggle('night', dark);
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    theme.textContent = dark ? '☀' : '◐';
  }
  theme.hidden = false;
  let dark = false;
  try { dark = localStorage.getItem('as-theme') === 'dark'; } catch {}
  setTheme(dark);
  theme.onclick = () => {
    dark = !dark;
    setTheme(dark);
    try { localStorage.setItem('as-theme', dark ? 'dark' : 'light'); } catch {}
  };

  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  document.querySelector('header').append(progress);
  function updateProgress() {
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))) + ')';
  }
  window.addEventListener('scroll', updateProgress, {passive:true});
  new ResizeObserver(updateProgress).observe(document.body);
  updateProgress();

  const toggle = document.querySelector('#shell-toggle');
  if (!toggle) return;
  const shell = document.querySelector('#shell');
  const log = document.querySelector('#history');
  const input = document.querySelector('#prompt');
  function write(text) {
    const line = document.createElement('div');
    line.textContent = text;
    log.append(line);
    if (log.children.length > 40) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }
  write('Welcome to my portfolio. Type help to explore.');
  toggle.hidden = false;
  const desk = document.querySelector('#desk');
  const sketch = document.querySelector('#desk-toggle');
  const code = document.querySelector('#code-toggle');
  sketch.hidden = code.hidden = false;
  let previous = 'sketch';
  function switchView(view) {
    if (view !== 'shell') previous = view;
    shell.hidden = view !== 'shell';
    desk.hidden = view !== 'sketch';
    sketch.setAttribute('aria-pressed',String(!desk.hidden));
    code.setAttribute('aria-pressed',String(view === 'code'));
    toggle.setAttribute('aria-expanded', String(!shell.hidden));
    toggle.textContent = shell.hidden ? '>_ Terminal' : '× Close';
    document.querySelector('.hero-editor pre').hidden = view !== 'code';
    if (!shell.hidden) input.focus();
  }
  sketch.onclick = () => switchView('sketch');
  code.onclick = () => switchView('code');
  toggle.onclick = () => switchView(shell.hidden ? 'shell' : previous);
  switchView('sketch');
  const routes = {projects:'work', education:'education', experience:'experience', contact:'contact', lab:'lab', debug:'lab-debug', about:'about'};
  function run(value) {
    const cmd = value.trim().toLowerCase();
    input.value = '';
    if (!cmd) return;
    write('$ ' + cmd);
    if (Object.hasOwn(routes,cmd)) {
      input.blur();
      location.hash = routes[cmd];
    } else if (cmd === 'help') write(Object.keys(routes).join(' · ') + ' · skills · theme · clear\nHint: try whoami or sudo.');
    else if (cmd === 'skills') write('React / TypeScript / Node.js / .NET / Python / SQL');
    else if (cmd === 'theme') theme.click();
    else if (cmd === 'clear') log.replaceChildren();
    else if (cmd === 'whoami') write('A curious visitor. Achievement unlocked: source explorer ✦');
    else if (cmd === 'sudo') write('Permission denied. The coffee machine has admin rights.');
    else if (cmd === '42') write('The answer is 42. The question is still in the backlog.');
    else write('Unknown command. Try help.');
  }
  document.querySelector('#command').onsubmit = event => {event.preventDefault(); run(input.value);};
  shell.querySelectorAll('#shortcuts button').forEach(button => button.onclick = () => run(button.textContent));
  shell.onkeydown = event => {
    if (event.key === 'Escape') { toggle.click(); toggle.focus(); }
  };
})();
