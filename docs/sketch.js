(() => {
  const svg = document.querySelector('#sketch');
  const projects = [['Draw Together','draw'],['Camp Inspection','camp'],['Developers Hub','hub']];
  const open = document.querySelector('#open-project');
  const scenes = Array.from(svg.querySelector('#scenes').children);
  let current = 0;
  function select(delta) {
    current = (current + delta + projects.length) % projects.length;
    const [title,file] = projects[current];
    open.href = file + '.html';
    open.textContent = title + ' ↗';
    scenes.forEach((scene,index) => scene.toggleAttribute('hidden', index !== current));
  }
  document.querySelector('#prev-project').onclick = () => select(-1);
  document.querySelector('#next-project').onclick = () => select(1);
  const pen = document.querySelector('#pen');
  const erase = document.querySelector('#erase');
  const ink = svg.querySelector('#ink');
  let line;
  function togglePen() {
    const active = svg.classList.toggle('drawing');
    pen.setAttribute('aria-pressed', String(active));
    line = null;
  }
  pen.onclick = togglePen;
  erase.onclick = () => {
    ink.replaceChildren();
    line = null;
    erase.disabled = true;
    pen.focus();
  };
  function position(event) {
    const {x,y} = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return Math.round(x) + ' ' + Math.round(y);
  }
  svg.onpointerdown = event => {
    if (!svg.classList.contains('drawing') || !event.isPrimary || event.button !== 0) return;
    svg.setPointerCapture(event.pointerId);
    line = document.createElementNS(svg.namespaceURI,'path');
    line.setAttribute('d','M' + position(event) + 'l.1 .1');
    ink.append(line);
    erase.disabled = false;
  };
  svg.onpointermove = event => {
    if (line && svg.hasPointerCapture(event.pointerId)) line.setAttribute('d',line.getAttribute('d')+'L'+position(event));
  };
  svg.onlostpointercapture = () => {line = null;};
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && svg.classList.contains('drawing')) togglePen();
  });
})();
