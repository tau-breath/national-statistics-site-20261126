import { escapeHtml, sourceNote } from '../format.js';
import { catalog, catalogSummary, catalogThemes } from '../data/catalog.js';

function pageTitle(page) {
  return page.charAt(0).toUpperCase() + page.slice(1);
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export async function render(main, query = new URLSearchParams()) {
  main.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">Indicator catalogue · 자료 목록</p><h1 class="page-title">Data</h1><p class="page-intro">A plain-language index of every series NURI publishes. Search by measure or source, filter by theme and export the rows you are looking at.</p></div>
          <aside class="page-meta"><span class="eyebrow">Catalogue coverage</span><strong>${catalogSummary.count} indicator rows</strong>${catalogSummary.themes} themes · local CSV export</aside>
        </div>
      </header>

      <section class="container section" aria-labelledby="catalogue-title">
        <div class="section-heading"><div><p class="eyebrow">Search and filter</p><h2 class="section-title" id="catalogue-title">Find a figure</h2><p class="section-deck">Search matches indicator names, themes, units, sources and reference years. The download always contains exactly the rows currently shown.</p></div></div>
        <div class="economy-controls">
          <div class="region-search-field control-field"><label for="catalog-search">Search indicators</label><input id="catalog-search" type="search" placeholder="Try “fertility” or “Bank of Korea”" autocomplete="off" aria-controls="catalog-table"></div>
          <div class="control-field"><span id="catalog-theme-label">Theme</span><div class="filter-chips" role="group" aria-labelledby="catalog-theme-label"><button type="button" data-catalog-theme="All" aria-pressed="true">All</button>${catalogThemes.map((theme) => `<button type="button" data-catalog-theme="${escapeHtml(theme)}" aria-pressed="false">${escapeHtml(theme)}</button>`).join('')}</div></div>
        </div>
        <div class="catalog-result-bar"><p id="catalog-count" role="status" aria-live="polite" aria-atomic="true"></p><button class="button-link" id="catalog-download" type="button" aria-describedby="download-status">Download the rows shown (CSV)</button><p class="sr-only" id="download-status" role="status" aria-live="polite" aria-atomic="true"></p></div>
        <div id="catalog-table"></div>
      </section>

      <section class="container section" aria-label="Catalogue summary">
        <div class="economy-snapshot">
          <div class="snapshot-main"><span class="eyebrow">Published indicators</span><span class="snapshot-value">${catalogSummary.count}</span><span class="snapshot-caption">One row per named series or table</span></div>
          <div class="snapshot-item"><span class="eyebrow">Themes</span><span class="snapshot-value">${catalogSummary.themes}</span><span class="snapshot-caption">Population through international comparison</span></div>
          <div class="snapshot-item"><span class="eyebrow">Source families</span><span class="snapshot-value">5</span><span class="snapshot-caption">Named on every row</span></div>
          <div class="snapshot-item"><span class="eyebrow">Export</span><span class="snapshot-value">CSV</span><span class="snapshot-caption">Built locally from visible rows</span></div>
        </div>
        ${sourceNote('NURI indicator catalogue, compiled from the named Statistics Korea / KOSIS, Bank of Korea, Korea Customs Service, OECD and World Bank extracts', 'A catalogue row describes a series; follow its link for the chart, units and method.')}
      </section>

      <section class="container section onward-section" aria-label="Continue reading">
        <div class="section-heading"><div><p class="eyebrow">Behind the numbers</p><h2 class="section-title">Sources, definitions and limits</h2></div></div>
        <div class="onward-links">
          <a href="#/about#sources"><span class="eyebrow">About</span><strong>Read the source register</strong><span>Who publishes each series →</span></a>
          <a href="#/about#method"><span class="eyebrow">Method</span><strong>Understand the extract</strong><span>Rounding, selection and caveats →</span></a>
          <a href="#/compare"><span class="eyebrow">Compare</span><strong>Open the international benchmarks</strong><span>Korea beside its peers →</span></a>
        </div>
      </section>
    </div>`;

  const search = main.querySelector('#catalog-search');
  const count = main.querySelector('#catalog-count');
  const tableMount = main.querySelector('#catalog-table');
  const download = main.querySelector('#catalog-download');
  const downloadStatus = main.querySelector('#download-status');
  let theme = 'All';
  let visibleRows = catalog;

  function update() {
    const term = search.value.trim().toLowerCase();
    visibleRows = catalog.filter((row) => {
      const inTheme = theme === 'All' || row.theme === theme;
      const text = `${row.name} ${row.theme} ${row.unit} ${row.years} ${row.source} ${row.page}`.toLowerCase();
      return inTheme && (!term || text.includes(term));
    });
    count.textContent = `Showing ${visibleRows.length} of ${catalog.length} indicators${theme === 'All' ? '' : ` in ${theme}`}.`;
    download.disabled = visibleRows.length === 0;
    if (!visibleRows.length) {
      const queryDescription = term ? ` “${escapeHtml(term)}”` : '';
      const themeDescription = theme === 'All' ? '' : ` in ${escapeHtml(theme)}`;
      tableMount.innerHTML = `<div class="empty-state"><p>No indicators match${queryDescription}${themeDescription}. Clear the search and show every indicator.</p><button class="button-link" type="button" data-catalog-reset>Clear search and show all indicators</button></div>`;
      tableMount.querySelector('[data-catalog-reset]').addEventListener('click', () => {
        search.value = '';
        theme = 'All';
        main.querySelectorAll('[data-catalog-theme]').forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.catalogTheme === 'All')));
        downloadStatus.textContent = '';
        update();
        search.focus();
      });
      return;
    }
    tableMount.innerHTML = `
      <div class="table-wrap">
        <table class="data-table catalog-table">
          <caption>Indicator catalogue, filtered to the rows shown below</caption>
          <thead><tr><th scope="col">Indicator</th><th scope="col">Theme</th><th scope="col">Unit</th><th scope="col">Reference years</th><th scope="col">Source</th><th scope="col">Page</th></tr></thead>
          <tbody>${visibleRows.map((row) => `<tr><th scope="row"><a href="#/${row.page}${row.anchor ? `#${row.anchor}` : ''}">${escapeHtml(row.name)}</a></th><td>${escapeHtml(row.theme)}</td><td>${escapeHtml(row.unit)}</td><td>${escapeHtml(row.years)}</td><td>${escapeHtml(row.source)}</td><td><a href="#/${row.page}${row.anchor ? `#${row.anchor}` : ''}">${escapeHtml(pageTitle(row.page))} →</a></td></tr>`).join('')}</tbody>
        </table>
      </div>`;
  }

  search.addEventListener('input', update);
  main.querySelectorAll('[data-catalog-theme]').forEach((button) => {
    button.addEventListener('click', () => {
      theme = button.dataset.catalogTheme;
      main.querySelectorAll('[data-catalog-theme]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      update();
    });
  });

  download.addEventListener('click', () => {
    const header = ['Indicator', 'Theme', 'Unit', 'Reference years', 'Source', 'Page'];
    const rows = visibleRows.map((row) => [row.name, row.theme, row.unit, row.years, row.source, pageTitle(row.page)]);
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'nuri-indicators.csv';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    downloadStatus.textContent = `Downloaded ${visibleRows.length} indicators as CSV.`;
  });

  update();
  if (query.get('focus') === 'search') search.focus();
}
