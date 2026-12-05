const header = document.querySelector('[data-header]');
const menu = header.querySelector('[data-menu]');
const menuToggle = header.querySelector('[data-menu-toggle]');
const menuLabel = menuToggle.querySelector('[data-menu-label]');
const main = document.querySelector('main');
const footer = document.querySelector('footer');
const desktop = window.matchMedia('(min-width: 48rem)');

function setMenu(open) {
  menu.toggleAttribute('data-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? 'Close' : 'Menu';
  menu.inert = !desktop.matches && !open;
  main.inert = open;
  footer.inert = open;
  document.body.toggleAttribute('data-menu-open', open);
}

menuToggle.addEventListener('click', () => {
  setMenu(!menu.hasAttribute('data-open'));
});

header.addEventListener('click', (event) => {
  if (menu.hasAttribute('data-open') && event.target.closest('a')) {
    setMenu(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.hasAttribute('data-open')) {
    menuToggle.focus();
    setMenu(false);
  }
});

desktop.addEventListener('change', () => {
  const focusWasInMenu = menu.contains(document.activeElement);
  setMenu(false);
  if (!desktop.matches && focusWasInMenu) menuToggle.focus();
});

setMenu(false);
menuToggle.hidden = false;
header.setAttribute('data-enhanced', '');

function markCurrentSection() {
  for (const link of menu.querySelectorAll('a')) {
    link.setAttribute('aria-current', link.hash === window.location.hash ? 'location' : 'false');
  }
}

window.addEventListener('hashchange', markCurrentSection);
markCurrentSection();

const reveal = document.querySelector('[data-reveal]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const words = reveal.textContent.trim().split(/\s+/);
  const wordNodes = document.createDocumentFragment();

  words.forEach((word, position) => {
    const span = document.createElement('span');
    span.textContent = word;
    span.style.setProperty('--word-position', position);
    if (position > 0) wordNodes.append(' ');
    wordNodes.append(span);
  });

  reveal.replaceChildren(wordNodes);
  reveal.setAttribute('data-reveal-ready', '');

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      reveal.setAttribute('data-revealed', '');
      observer.disconnect();
    }
  }, { threshold: 0.6 });

  observer.observe(reveal);
}
