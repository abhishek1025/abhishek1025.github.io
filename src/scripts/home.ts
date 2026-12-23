export {};
const toast = document.querySelector<HTMLElement>('.toast')!;
let toastTimeout: number | undefined;
function showToast(message: string) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 3500);
}

document.querySelector<HTMLElement>('.copy-email')!.addEventListener('click', async () => {
  const email = 'abhishekshrestha1025@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    showToast('Email address copied');
  } catch {
    const selection = window.getSelection()!;
    const range = document.createRange();
    range.selectNodeContents(document.querySelector<HTMLElement>('.email-line > a')!);
    selection.removeAllRanges();
    selection.addRange(range);
    showToast("Email selected. Use your device's copy command.");
  }
});

const links = [...document.querySelectorAll<HTMLAnchorElement>('nav a')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-15% 0px -60% 0px', threshold: 0 },
  );
  document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section));
}

const menu = document.querySelector<HTMLElement>('.menu')!;
const navigation = document.querySelector<HTMLElement>('#navigation')!;
const mobile = matchMedia('(max-width: 760px)');
function setMenu(open: boolean) {
  menu.hidden = !mobile.matches;
  menu.setAttribute('aria-expanded', String(open));
  navigation.hidden = mobile.matches && !open;
}
setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(navigation.hidden));
navigation.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobile.matches && !navigation.hidden) {
    setMenu(false);
    menu.focus();
  }
});
for (const type of ['click', 'focusin']) {
  document.addEventListener(type, (event) => {
    if (event.target instanceof Element && !event.target.closest('.site-header')) setMenu(false);
  });
}
