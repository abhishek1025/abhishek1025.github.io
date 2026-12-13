const projects = {
  draw: {
    title: 'Draw Together',
    summary: 'A collaborative whiteboard that turns plain-language descriptions into editable flowcharts and lets guests refine them together.',
    stack: ['Next.js', 'TypeScript', 'Canvas', 'WebSockets', 'PostgreSQL', 'Gemini'],
    video: 'assets/draw-together-demo.mp4',
    poster: 'assets/draw-together.jpg',
    problem: 'Start sketching without an account and turn the same drawing into a shared workspace when someone else needs to join.',
    features: ['Preview and insert AI-generated flowcharts as editable canvas shapes', 'Move or resize nodes with their labels and attached connectors', 'Share a board with guests using live cursors and persistent drawings', 'Undo grouped edits while preserving newer collaborator changes'],
    note: 'The clip shows two separate browser sessions drawing on the same board.',
    links: [{ label: 'Open the whiteboard', url: 'https://draw-together-1q74.onrender.com/' }, { label: 'View repository', url: 'https://github.com/abhishek1025/Draw-Together' }]
  },
  hotel: {
    title: 'Hotel Booking Portal',
    summary: 'A full-stack application connecting the guest booking experience with day-to-day hotel operations.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    image: 'assets/hotel-bookings.png',
    alt: 'Hotel booking management interface with guest check-in and check-out controls',
    problem: 'Hotel operations involve more than a room reservation. Guests, rooms, food orders, staff, and feedback need connected workflows.',
    features: ['Room reservations and booking history', 'Guest check-in, check-out, and stay extensions', 'Food orders, menus, and staff management', 'Administrative dashboards and guest feedback'],
    note: 'Project screenshots are from the repository. The application needs its backend and database to run.',
    links: [{ label: 'View repository', url: 'https://github.com/abhishek1025/Hotel-Booking-Management-Portal' }]
  },
  blogging: {
    title: 'Bislerium Blogs',
    summary: 'A publishing interface for writing rich-content posts and participating in a community, with support for real-time notifications.',
    stack: ['React', 'ASP.NET', 'PostgreSQL', 'SignalR'],
    image: 'assets/bislerium-blogs.png',
    alt: 'Bislerium Blogs feed with publishing and navigation controls',
    problem: 'A publishing platform needs to bring writing, discovery, and reader interactions together while giving administrators visibility into activity.',
    features: ['Rich-content blog creation and article browsing', 'Comments, reactions, and voting', 'SignalR notification integration', 'Sorting, pagination, and administrator views'],
    note: 'The linked repository contains the React client. Its README describes the companion ASP.NET and PostgreSQL backend.',
    links: [{ label: 'View client repository', url: 'https://github.com/abhishek1025/bislerium-blogging-client' }]
  },
  authorization: {
    title: 'Dynamic Authorization API',
    summary: 'A .NET 8 API that evaluates permissions by user, resource, and operation, with responsibilities organised into four application layers.',
    stack: ['C#', '.NET 8', 'Dapper', 'SQL Server', 'JWT', 'Swagger'],
    problem: 'Applications need to decide which actions each user can perform on each resource. This project explores that decision with a dedicated permission handler and service.',
    features: ['Permission checks through an ASP.NET authorization handler', 'JWT authentication and BCrypt password hashing', 'Domain, Application, Infrastructure, and API layers', 'Dapper repositories and Swagger API documentation'],
    note: 'The code excerpt on this portfolio comes from PermissionHandler.cs. SQL Server and local configuration are required to run the API.',
    links: [{ label: 'View repository', url: 'https://github.com/abhishek1025/dynamic-authorization-system' }]
  },
  yatri: {
    title: 'Yatri Blogs',
    summary: 'A responsive Next.js blog application built as a frontend assignment, with search, pagination, and dedicated article pages.',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    image: 'assets/yatri-blogs.png',
    alt: 'Yatri Blogs responsive article listing with search and pagination',
    problem: 'A blog should remain easy to browse as its content grows, and communicate clearly when content is loading, missing, or unavailable.',
    features: ['Debounced, case-insensitive title search', 'Paginated article listing', 'Dynamic article detail routes', 'Loading, empty, and error states'],
    note: 'Created as a frontend assignment for Yatri Design Studio. The demo link is the deployment listed in the repository.',
    links: [{ label: 'View demo', url: 'https://yatri-frontend-task.vercel.app/' }, { label: 'View repository', url: 'https://github.com/abhishek1025/yatri-frontend-task' }]
  },
  devhub: {
    title: 'Developers Hub',
    summary: 'A community-focused platform bringing learning, networking, and career opportunities together for Nepali developers.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
    problem: 'Developers benefit from a shared place to ask questions, find peers, discover opportunities, and exchange knowledge.',
    features: ['Developer questions and answers', 'Developer directory and networking', 'Job board and event announcements', 'Mentorship features'],
    note: 'Explore the React client and Node.js server in the project repository.',
    links: [{ label: 'Visit the community', url: 'https://developer-hub.vercel.app/' }, { label: 'View source', url: 'https://github.com/abhishek1025/dev-hub' }]
  }
};

const dialog = document.querySelector('#project-dialog');
const content = document.querySelector('#dialog-content');
const toast = document.querySelector('.toast');
let toastTimeout;
let lastProjectTrigger;

function renderIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function showToast(message) {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 3500);
}

function showProject(key, trigger) {
  const project = projects[key];
  if (!project) return;
  // All project content is local, authored data, never input from a visitor.
  content.innerHTML = `
    <h2 id="dialog-title">${project.title}</h2>
    <p class="dialog-summary">${project.summary}</p>
    <div class="project-tags">${project.stack.map(item => `<span>${item}</span>`).join('')}</div>
    ${project.video ? `<video class="dialog-image" src="${project.video}" poster="${project.poster}" controls playsinline preload="metadata" aria-label="Draw Together collaboration demo"></video>` : ''}
    ${project.image ? `<img class="dialog-image" src="${project.image}" alt="${project.alt}" width="2880" height="1800">` : ''}
    <div class="dialog-sections"><div><h3>The problem</h3><p>${project.problem}</p></div><div><h3>Inside the project</h3><ul>${project.features.map(feature => `<li>${feature}</li>`).join('')}</ul></div></div>
    <p class="dialog-note">${project.note}</p>
    <div class="dialog-links">${project.links.map(link => `<a class="text-link" href="${link.url}" ${link.url.startsWith('https:') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${link.label}<i data-lucide="arrow-up-right" aria-hidden="true"></i></a>`).join('')}</div>`;
  renderIcons();
  openProjectDialog(trigger);
}

function openProjectDialog(trigger) {
  lastProjectTrigger = trigger;
  dialog.showModal();
  document.body.classList.add('modal-open');
  dialog.scrollTop = 0;
}

for (const button of document.querySelectorAll('.more-details')) {
  button.addEventListener('click', () => {
    const card = button.closest('article');
    const title = document.createElement('h2');
    title.id = 'dialog-title';
    const heading = document.getElementById(card.getAttribute('aria-labelledby'));
    title.textContent = (heading.querySelector('strong') || heading).textContent;
    const preview = card.querySelector('.row-visual, figure').cloneNode(true);
    const video = preview.querySelector('video');
    if (video) {
      preview.querySelector('.clip-toggle').remove();
      video.controls = true;
    }
    content.replaceChildren(title, preview, card.querySelector('template').content.cloneNode(true));
    openProjectDialog(button);
    if (video && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.muted = true;
      video.play().catch(() => {});
    }
  });
}
document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => showProject(button.dataset.project, button));
});
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  content.replaceChildren();
  document.body.classList.remove('modal-open');
  lastProjectTrigger?.focus({ preventScroll: true });
});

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
