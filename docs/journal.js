const field = document.querySelector('#mini-flow');
const nodes = [...field.querySelectorAll('[data-node]')];
const wires = [...field.querySelectorAll('[data-wire]')];
const wideLayout = [[0.2, 0.48], [0.5, 0.61], [0.8, 0.42]];
const narrowLayout = [[0.2, 0.34], [0.5, 0.68], [0.8, 0.34]];
const narrowBoard = matchMedia('(max-width: 460px)');
let positions = null;
let drag = null;

function paintFlow() {
  const width = field.clientWidth;
  const height = field.clientHeight;
  if (!width || !height) return;
  const layout = positions ?? (narrowBoard.matches ? narrowLayout : wideLayout);
  const centers = layout.map(([x, y], index) => {
    const node = nodes[index];
    const rx = node.offsetWidth / 2;
    const ry = node.offsetHeight / 2;
    const cx = Math.min(width - rx - 5, Math.max(rx + 5, x * width));
    const cy = Math.min(height - ry - 5, Math.max(ry + 5, y * height));
    node.style.left = `${cx}px`;
    node.style.top = `${cy}px`;
    return { cx, cy, rx, ry };
  });
  wires.forEach((wire, index) => {
    const a = centers[index];
    const b = centers[index + 1];
    const dx = b.cx - a.cx;
    const dy = b.cy - a.cy;
    const start = 1 / Math.max(Math.abs(dx) / (a.rx + 4), Math.abs(dy) / (a.ry + 4));
    const end = 1 / Math.max(Math.abs(dx) / (b.rx + 4), Math.abs(dy) / (b.ry + 4));
    wire.setAttribute('d', start + end >= 1 ? '' :
      `M${a.cx + dx * start} ${a.cy + dy * start}L${b.cx - dx * end} ${b.cy - dy * end}`);
  });
}

function moveNode(index, x, y) {
  const node = nodes[index];
  const width = field.clientWidth;
  const height = field.clientHeight;
  const minX = (node.offsetWidth / 2 + 5) / width;
  const minY = (node.offsetHeight / 2 + 5) / height;
  positions ??= [...(narrowBoard.matches ? narrowLayout : wideLayout)];
  positions[index] = [
    Math.min(1 - minX, Math.max(minX, x)),
    Math.min(1 - minY, Math.max(minY, y)),
  ];
  paintFlow();
}

nodes.forEach((node, index) => {
  node.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0) return;
    const rect = node.getBoundingClientRect();
    drag = { id: event.pointerId, dx: event.clientX - rect.left - rect.width / 2, dy: event.clientY - rect.top - rect.height / 2 };
    node.setPointerCapture(event.pointerId);
  });
  node.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const rect = field.getBoundingClientRect();
    moveNode(index, (event.clientX - rect.left - drag.dx) / rect.width, (event.clientY - rect.top - drag.dy) / rect.height);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    node.addEventListener(name, event => { if (drag?.id === event.pointerId) drag = null; });
  }
  node.addEventListener('keydown', event => {
    const delta = { ArrowLeft: [-12,0], ArrowRight: [12,0], ArrowUp: [0,-12], ArrowDown: [0,12] }[event.key];
    if (!delta) return;
    event.preventDefault();
    moveNode(index, node.offsetLeft / field.clientWidth + delta[0] / field.clientWidth,
      node.offsetTop / field.clientHeight + delta[1] / field.clientHeight);
  });
});

document.querySelector('#reset-flow').addEventListener('click', () => {
  positions = null;
  paintFlow();
});
new ResizeObserver(paintFlow).observe(field);
paintFlow();

const siteHeader = document.querySelector('.site-header');

function updateHeaderVisibility() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY >= 60);
}

updateHeaderVisibility();
siteHeader.classList.add('scroll-reveal');
window.addEventListener('scroll', updateHeaderVisibility, { passive: true });
window.addEventListener('pageshow', updateHeaderVisibility);

const nameHeading = document.querySelector('#hero-title');
const nameLines = nameHeading.querySelectorAll('.name-line');
nameHeading.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  for (const line of nameLines) {
    const bounds = line.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    line.style.setProperty('--scan-position', (70 - fraction * 40) + '%');
  }
  nameHeading.classList.add('is-tracking');
});
nameHeading.addEventListener('pointerleave', () => nameHeading.classList.remove('is-tracking'));

const editor = document.querySelector('.hero-editor code');
const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
const tokens = [];
while (walker.nextNode()) {
  tokens.push({ node: walker.currentNode, text: walker.currentNode.data });
}
const caret = document.createElement('span');
caret.className = 'typing-caret';
const typingMotion = matchMedia('(prefers-reduced-motion: reduce)');
let typingTimer;
let tokenIndex = 0;
let characterIndex = 0;
let editorVisible = false;

function typeCharacter() {
  if (tokenIndex === tokens.length) {
    for (const token of tokens) token.node.data = '';
    tokenIndex = 0;
    characterIndex = 0;
  }
  const token = tokens[tokenIndex];
  const character = token.text[characterIndex++];
  token.node.data = token.text.slice(0, characterIndex);
  token.node.after(caret);
  if (characterIndex === token.text.length) {
    tokenIndex++;
    characterIndex = 0;
  }
  const delay = character === '\n' ? 290 : 65;
  typingTimer = setTimeout(typeCharacter, tokenIndex === tokens.length ? 2500 : delay);
}

function syncTyping() {
  clearTimeout(typingTimer);
  if (typingMotion.matches) {
    for (const token of tokens) token.node.data = token.text;
    caret.remove();
    tokenIndex = tokens.length;
  } else if (editorVisible && !document.hidden) {
    typeCharacter();
  }
}

tokenIndex = tokens.length;
new IntersectionObserver(([entry]) => {
  editorVisible = entry.isIntersecting;
  syncTyping();
}).observe(editor.closest('figure'));
typingMotion.addEventListener('change', syncTyping);
document.addEventListener('visibilitychange', syncTyping);
