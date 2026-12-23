const editor = document.querySelector('.hero-editor code');
const scene = editor.closest('.editor-scene');
const allowTilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
function resetTilt() {
  scene.style.removeProperty('--tilt-x');
  scene.style.removeProperty('--tilt-y');
}
scene.addEventListener('pointermove', event => {
  if (!allowTilt.matches || event.pointerType !== 'mouse' || !document.querySelector('#desk').hidden) return;
  const bounds = scene.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  scene.style.setProperty('--tilt-x', (y * 7) + 'deg');
  scene.style.setProperty('--tilt-y', (-x * 7) + 'deg');
});
scene.addEventListener('pointerleave', resetTilt);
scene.addEventListener('pointercancel', resetTilt);
allowTilt.addEventListener('change', resetTilt);

// Keep the accessible code and its layout intact while typing a visual copy once.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('#code-toggle').addEventListener('click', () => {
  if (motion.matches) return;
  const copy = editor.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.className = 'typing-copy';
  const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
  const tokens = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    tokens.push({ node, text: node.data });
    node.data = '';
  }
  editor.after(copy);
  const start = performance.now();
  function type(now) {
    let remaining = Math.floor((now - start) / 10);
    for (const { node, text } of tokens) {
      if (remaining <= 0) break;
      if (node.length < text.length) node.data = text.slice(0, remaining);
      remaining -= text.length;
    }
    if (motion.matches || remaining >= 0) copy.remove();
    else requestAnimationFrame(type);
  }
  requestAnimationFrame(type);
}, { once: true });

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const mobile = matchMedia('(max-width: 760px)');
function setMenu(open) {
  menu.hidden = !mobile.matches;
  menu.setAttribute('aria-expanded', String(open));
  navigation.hidden = mobile.matches && !open;
}
setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(navigation.hidden));
navigation.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !navigation.hidden) {
    setMenu(false);
    menu.focus();
  }
});
for (const type of ['click', 'focusin']) {
  document.addEventListener(type, event => {
    if (!event.target.closest('.site-header')) setMenu(false);
  });
}

const demos = document.querySelectorAll('.collaboration-preview video');
for (const video of demos) {
  const button = video.nextElementSibling;
  button.hidden = false;
  button.setAttribute('aria-label', 'Watch demo for ' + video.closest('article').querySelector('h3').textContent);
  button.addEventListener('click', async () => {
    try {
      const playback = video.play();
      if (document.fullscreenEnabled) video.requestFullscreen().catch(() => video.focus());
      else if (video.webkitEnterFullscreen && video.readyState) video.webkitEnterFullscreen();
      await playback;
    } catch {
      video.focus();
      showToast('Use the video controls to play the recording.');
    }
  });
  video.addEventListener('play', () => {
    for (const other of demos) if (other !== video) other.pause();
  });
}
