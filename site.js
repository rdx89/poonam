const themeButton = document.querySelector('.theme');
const menuButton = document.querySelector('.menu');
const nav = document.querySelector('nav');
const links = [...nav.querySelectorAll('a')];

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
