// Hash routing with literal dynamic imports. Each route owns its own page module;
// each desk loads its own page module without adding to the shell's first load.
const routes = {
  overview: { title: 'Overview', load: () => import('./pages/overview.js') },
  population: { title: 'Population', load: () => import('./pages/population.js') },
  economy: { title: 'Economy', load: () => import('./pages/economy.js') },
  labour: { title: 'Labour', load: () => import('./pages/labour.js') },
  living: { title: 'Living', load: () => import('./pages/living.js') },
  regions: { title: 'Regions', load: () => import('./pages/regions.js') },
  compare: { title: 'Compare', load: () => import('./pages/compare.js') },
  data: { title: 'Data', load: () => import('./pages/data.js') },
  about: { title: 'About', load: () => import('./pages/about.js') },
};


let renderVersion = 0;

export function wireTheme() {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  function apply(theme, persist) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    if (persist) {
      try { localStorage.setItem('nuri-theme', theme); } catch { /* The theme still works without storage. */ }
    }
  }

  apply(root.dataset.theme, false);
  button.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
  systemTheme.addEventListener('change', (event) => {
    let hasSavedTheme = false;
    try { hasSavedTheme = ['light', 'dark'].includes(localStorage.getItem('nuri-theme')); } catch { /* Use the system preference. */ }
    if (!hasSavedTheme) apply(event.matches ? 'dark' : 'light', false);
  });
}

function currentRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '') || 'overview';
  const [path = '', query = ''] = raw.split('?');
  const [routePath = '', anchor = ''] = path.split('#');
  const [name = 'overview', detail = ''] = routePath.split('/');
  return { name: routes[name] ? name : 'overview', detail, anchor, query: new URLSearchParams(query) };
}

function updateNavigation(name) {
  for (const link of document.querySelectorAll('[data-route]')) {
    if (link.dataset.route === name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}


export async function navigate(hash) {
  const version = ++renderVersion;
  const { name, detail, anchor, query } = currentRoute();
  const route = routes[name];
  const main = document.getElementById('main-content');
  updateNavigation(name);
  document.title = `${route.title} — NURI`;
  main.innerHTML = '<div class="route-loading" role="status">Opening the data desk…</div>';

  try {
    const module = await route.load();
    if (version !== renderVersion) return;
    main.innerHTML = '';
    main.classList.remove('page');
    await module.render(main, query, { detail });
  } catch (error) {
    if (version !== renderVersion) return;
    console.error(error);
    main.innerHTML = '<div class="page"><div class="container section"><h1 class="section-title">This page could not open.</h1><p class="lede">The local files may be incomplete. Reload to try again, or return to the overview.</p><p><a class="text-link" href="#/overview">Return to Overview</a></p></div></div>';
  }

  if (anchor) {
    const target = document.getElementById(anchor);
    if (target) {
      target.scrollIntoView({ block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (name !== 'overview' || hash !== '#/overview') main.focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', () => navigate(window.location.hash));
