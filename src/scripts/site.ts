(() => {
  const theme = document.querySelector<HTMLButtonElement>('.theme')!;
  function setTheme(dark: boolean) {
    document.documentElement.classList.toggle('night', dark);
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    theme.textContent = dark ? '☀' : '◐';
  }
  theme.hidden = false;
  let dark = false;
  try {
    dark = localStorage.getItem('as-theme') === 'dark';
  } catch {}
  setTheme(dark);
  theme.onclick = () => {
    dark = !dark;
    setTheme(dark);
    try {
      localStorage.setItem('as-theme', dark ? 'dark' : 'light');
    } catch {}
  };

  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  const header = document.querySelector('header')!;
  header.append(progress);
  function updateProgress() {
    header.classList.toggle('floating', scrollY > 24);
    progress.style.transform =
      'scaleX(' +
      Math.min(
        1,
        Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
      ) +
      ')';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  new ResizeObserver(updateProgress).observe(document.body);
  updateProgress();

  (window as Window & { lucide?: { createIcons(): void } }).lucide?.createIcons();
})();

// Each architectural study is inked once. With JS disabled the original SVG stays visible.
const studies = document.querySelectorAll<SVGSVGElement>('.elevation');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.intersectionRatio < 0.15) continue;
        const study = entry.target;
        observer.unobserve(study);
        const lines = study.querySelectorAll<SVGGeometryElement>('path:not([stroke-dasharray]),rect');
        lines.forEach((line, i) => {
          line.setAttribute('pathLength', '1');
          line.style.setProperty(
            '--stroke-delay',
            Math.round((i / Math.max(1, lines.length - 1)) * 1150) + 'ms',
          );
        });
        study.classList.remove('awaiting-ink');
        study.classList.add('inked');
      }
    },
    { threshold: 0.15 },
  );
  studies.forEach((study) => {
    study.classList.add('awaiting-ink');
    reveal.observe(study);
  });
}
