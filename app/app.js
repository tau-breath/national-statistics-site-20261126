// Shell-only first load. The router dynamically imports each page's chart and data modules.
import { navigate, wireTheme } from './router.js';
export function initShell() {
  const header = document.getElementById('site-header');
  const nav = document.getElementById('primary-navigation');
  const toggle = document.querySelector('.nav-toggle');

  function closeNavigation(returnFocus = false) {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeNavigation();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) closeNavigation(true);
    if (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      window.location.hash = '#/data?focus=search';
    }
  });

  document.addEventListener('click', (event) => {
    if (nav.classList.contains('is-open') && !header.contains(event.target)) closeNavigation();
  });

  const desktop = window.matchMedia('(min-width: 1021px)');
  desktop.addEventListener('change', (event) => {
    if (event.matches) closeNavigation();
  });
}

if (!window.location.hash) window.history.replaceState(null, '', '#/overview');
initShell();
wireTheme();
void navigate(window.location.hash);
