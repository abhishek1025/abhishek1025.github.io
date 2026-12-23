const toast = document.querySelector('.toast');
let toastTimeout;
function renderIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function showToast(message) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 3500);
}

document.querySelector('.copy-email').addEventListener('click', async () => {
  const email = 'abhishekshrestha1025@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    showToast('Email address copied');
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('.email-line > a'));
    selection.removeAllRanges();
    selection.addRange(range);
    showToast('Email selected. Use your device\'s copy command.');
  }
});

const links = [...document.querySelectorAll('nav a')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
  document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
}

document.querySelector('#year').textContent = new Date().getFullYear();
renderIcons();
