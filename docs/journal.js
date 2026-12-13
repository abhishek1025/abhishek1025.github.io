const siteHeader = document.querySelector('.site-header');

function updateHeaderVisibility() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY >= 60);
}

updateHeaderVisibility();
siteHeader.classList.add('scroll-reveal');
window.addEventListener('scroll', updateHeaderVisibility, { passive: true });
window.addEventListener('pageshow', updateHeaderVisibility);

for (const line of document.querySelectorAll('#hero-title .name-line')) {
  line.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const bounds = line.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    line.style.setProperty('--scan-position', (70 - fraction * 40) + '%');
    line.classList.add('is-tracking');
  });
  const stopTracking = () => line.classList.remove('is-tracking');
  line.addEventListener('pointerleave', stopTracking);
  line.addEventListener('pointercancel', stopTracking);
}

const editor = document.querySelector('.hero-editor code');
const scene = editor.closest('.editor-scene');
const allowTilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
function resetTilt() {
  scene.style.removeProperty('--tilt-x');
  scene.style.removeProperty('--tilt-y');
}
scene.addEventListener('pointermove', event => {
  if (!allowTilt.matches || event.pointerType !== 'mouse') return;
  const bounds = scene.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  scene.style.setProperty('--tilt-x', (y * 7) + 'deg');
  scene.style.setProperty('--tilt-y', (-x * 7) + 'deg');
});
scene.addEventListener('pointerleave', resetTilt);
scene.addEventListener('pointercancel', resetTilt);
allowTilt.addEventListener('change', resetTilt);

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

for (const choice of document.querySelectorAll('.project-choice')) {
  const choices = choice.closest('.project-index').querySelectorAll('.project-choice');
  choice.addEventListener('click', () => {
    for (const option of choices) {
      const selected = option === choice;
      option.setAttribute('aria-expanded', String(selected));
      const panel = document.getElementById(option.getAttribute('aria-controls'));
      panel.hidden = !selected;
      if (!selected) panel.querySelector('video')?.pause();
    }
  });
}

for (const frame of document.querySelectorAll('.index-media')) {
  const video = frame.querySelector('video');
  const control = frame.querySelector('.clip-toggle');
  let inView = false;
  let wantsPlayback = !typingMotion.matches;
  function syncPlayback() {
    if (!dialog.open && inView && wantsPlayback && !document.hidden && !frame.closest('article').hidden) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }
  function updateLabel() {
    control.textContent = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
    control.setAttribute('aria-label', control.textContent + ' preview');
  }
  control.addEventListener('click', () => {
    wantsPlayback = video.paused;
    syncPlayback();
  });
  video.addEventListener('ended', () => { wantsPlayback = false; updateLabel(); });
  new MutationObserver(syncPlayback).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  video.addEventListener('playing', updateLabel);
  video.addEventListener('pause', updateLabel);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncPlayback();
  }).observe(frame);
  typingMotion.addEventListener('change', () => {
    wantsPlayback = !typingMotion.matches;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
}

// Keep positions in hero coordinates so a rebound always meets the visible edge.
function animateHeroMarks(field) {
  const enabled = matchMedia('(prefers-reduced-motion: no-preference)');
  const marks = Array.from(field.children, (element, i) => ({
    element, heading: i * 2.4 + .6, speed: 16 + (i * 7 % 13),
    phase: i * 1.7, x: 0, y: 0, originX: 0, originY: 0, recoil: 0
  }));
  let width, height, size;
  let visible = false;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;

  function measure() {
    if (!field.clientWidth) return;
    size = marks[0].element.offsetWidth;
    for (const mark of marks) {
      mark.originX = mark.element.offsetLeft;
      mark.originY = mark.element.offsetTop;
      mark.x = width ? mark.x * field.clientWidth / width : mark.originX;
      mark.y = height ? mark.y * field.clientHeight / height : mark.originY;
    }
    width = field.clientWidth;
    height = field.clientHeight;
  }

  function move(now) {
    const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
    previous = now;
    elapsed += dt;
    for (const mark of marks) {
      const wave = Math.sin(elapsed * .31 + mark.phase);
      mark.heading += wave * .14 * dt;
      mark.x += Math.cos(mark.heading) * mark.speed * dt;
      mark.y += Math.sin(mark.heading) * mark.speed * dt;
      mark.recoil *= Math.exp(-8 * dt);
      if (mark.x < 0 || mark.x > width - size) {
        mark.x = Math.max(0, Math.min(width - size, mark.x));
        mark.heading = Math.PI - mark.heading;
        mark.recoil = -.075;
      }
      if (mark.y < 0 || mark.y > height - size) {
        mark.y = Math.max(0, Math.min(height - size, mark.y));
        mark.heading = -mark.heading;
        mark.recoil = .075;
      }
      const squash = 1 + mark.recoil;
      mark.element.style.transform = `translate3d(${mark.x - mark.originX}px, ${mark.y - mark.originY}px, 0) perspective(480px) rotateY(${26 * wave}deg) rotateX(${12 * Math.cos(elapsed * .24 + mark.phase)}deg) scale(${squash}, ${1 / squash})`;
    }
    frame = requestAnimationFrame(move);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!enabled.matches) {
      for (const mark of marks) mark.element.style.removeProperty('transform');
    } else if (visible && !document.hidden) {
      measure();
      frame = requestAnimationFrame(move);
    }
  }
  new ResizeObserver(measure).observe(field);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(field);
  enabled.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
}
animateHeroMarks(document.querySelector('.hero-logos'));
