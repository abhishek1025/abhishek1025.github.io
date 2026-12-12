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

const choices = document.querySelectorAll('.project-choice');
for (const choice of choices) {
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
    if (inView && wantsPlayback && !document.hidden && !frame.closest('article').hidden) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }
  function updateLabel() {
    control.textContent = video.paused ? 'Play' : 'Pause';
    control.setAttribute('aria-label', control.textContent + ' preview');
  }
  control.addEventListener('click', () => {
    wantsPlayback = video.paused;
    syncPlayback();
  });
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
