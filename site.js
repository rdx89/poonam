const themeButton = document.querySelector('.theme');
const menuButton = document.querySelector('.menu');
const nav = document.querySelector('nav');
const links = document.querySelectorAll('#nav a, .app-nav a');

function setTheme(light) {
  document.documentElement.classList.toggle('light', light);
  themeButton.setAttribute('aria-pressed', String(light));
  themeButton.textContent = light ? '☀' : '☾';
}

setTheme(localStorage.getItem('poonam-theme') === 'light');
themeButton.addEventListener('click', () => {
  const light = themeButton.getAttribute('aria-pressed') === 'false';
  setTheme(light);
  localStorage.setItem('poonam-theme', light ? 'light' : 'dark');
});

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') === 'false');
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

function updateNav() {
  const current = location.hash || '#home';
  links.forEach(link => {
    if (link.hash === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
window.addEventListener('hashchange', updateNav);
updateNav();

const landing = document.querySelector('.landing');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const finePointer = matchMedia('(pointer: fine)');

function moveArtwork(event) {
  if (!motion.matches || !finePointer.matches || event.pointerType !== 'mouse') return;

  const bounds = landing.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  landing.style.setProperty('--hero-x', `${x * -18}px`);
  landing.style.setProperty('--hero-y', `${y * -12}px`);
  landing.style.setProperty('--orbit-x', `${x * 32}px`);
  landing.style.setProperty('--orbit-y', `${y * 24}px`);
}

function resetArtwork() {
  ['--hero-x', '--hero-y', '--orbit-x', '--orbit-y'].forEach(property => {
    landing.style.removeProperty(property);
  });
}

landing.addEventListener('pointermove', moveArtwork);
landing.addEventListener('pointerleave', resetArtwork);
motion.addEventListener('change', resetArtwork);

for (const card of document.querySelectorAll('.service-row a')) {
  card.addEventListener('pointermove', event => {
    if (!motion.matches || !finePointer.matches) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--card-x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--card-y', `${event.clientY - bounds.top}px`);
  });
}

let progressFrame = 0;

function scheduleProgress() {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    progressFrame = 0;
    const root = document.documentElement;
    const distance = Math.max(1, root.scrollHeight - root.clientHeight);
    root.style.setProperty('--page-progress', Math.min(1, Math.max(0, root.scrollTop / distance)));
  });
}

window.addEventListener('scroll', scheduleProgress, { passive: true });
window.addEventListener('resize', scheduleProgress);
window.addEventListener('load', scheduleProgress);
scheduleProgress();

if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (motion.matches) entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.details h2, .details article').forEach(element => {
    observer.observe(element);
  });
}

const installButton = document.querySelector('.install-app');
let installPrompt;

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener('click', async () => {
  const prompt = installPrompt;
  if (!prompt) return;
  installPrompt = undefined;
  installButton.hidden = true;
  setMenu(false);
  try {
    await prompt.prompt();
  } catch (error) {
    console.warn('App installation prompt failed:', error);
  }
});

window.addEventListener('appinstalled', () => {
  installPrompt = undefined;
  installButton.hidden = true;
});

if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('Offline setup failed:', error);
    });
  });
}
