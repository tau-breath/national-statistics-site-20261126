import { horizontalBars, wireCharts } from '../charts.js';
import { escapeHtml, number, sortableTable, sourceNote } from '../format.js';
import { regions } from '../data/regions.js';
import { createAtlas } from './regions-atlas.js';

const indicatorMap = new Map(regions.indicators.map((indicator) => [indicator.key, indicator]));

function titleAndDescription(text) {
  return { title: { text }, description: { text } };
}

function formatIndicator(value, indicator) {
  const formatted = number(value, indicator.digits);
  return indicator.key === 'netMigration' && value > 0 ? `+${formatted}` : formatted;
}

function rankFor(area, key) {
  return [...regions.areas].sort((left, right) => right[key] - left[key]).findIndex((item) => item.slug === area.slug) + 1;
}

function sourceList() {
  return regions.indicators.map((indicator) => `${indicator.label}: ${regions.sources[indicator.key]} (${regions.referenceYears[indicator.key]})`);
}

function renderExplorer(main) {
  const totalPopulation = regions.areas.reduce((sum, area) => sum + area.population, 0);
  const oldest = [...regions.areas].sort((left, right) => right.aged65 - left.aged65)[0];
  const employmentLeader = [...regions.areas].sort((left, right) => right.employmentRate - left.employmentRate)[0];
  let indicatorKey = 'population';
  let query = '';

  main.innerHTML = `    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">Republic of Korea · 대한민국</p><h1 class="page-title">Regions</h1><p class="page-intro">Seventeen first-level areas, one comparable field guide. Rank population, ageing, output, work and migration—or search for a province and open its full profile.</p></div>
          <aside class="page-meta"><span class="eyebrow">Reference years</span><strong>2025 people and work</strong>2024 density and regional output</aside>
        </div>
      </header>

      <section class="container section" id="region-explorer" aria-labelledby="explorer-title">
        <div class="atlas-section-head">
          <p class="eyebrow">01 · The atlas</p>
          <h2 class="section-title" id="explorer-title">Seventeen areas, one measure at a time</h2>
          <p class="section-deck atlas-section-deck">Pick a measure and an area; the map, the ranking and the table follow it.</p>
        </div>
        <div id="region-atlas-controls" class="atlas-control-bar"></div>
        <div id="region-atlas-mount"></div>
      </section>

      <section class="container section" aria-label="The 17 areas at a glance">
        <h2 class="eyebrow" style="margin-bottom:var(--space-4)">The 17 areas at a glance · 2025</h2>
        <div class="economy-snapshot">
          <div class="snapshot-main"><span class="eyebrow">First-level areas · 2025</span><span class="snapshot-value">17</span><span class="snapshot-caption">Metropolitan cities, provinces and Sejong</span></div>
          <div class="snapshot-item"><span class="eyebrow">Population across areas · 2025</span><span class="snapshot-value">${number(totalPopulation, 3)}<small>million</small></span><span class="snapshot-caption">Sum of the 17 area estimates</span></div>
          <div class="snapshot-item"><span class="eyebrow">Highest aged 65+ share · 2025</span><span class="snapshot-value">${number(oldest.aged65, 1)}<small>%</small></span><span class="snapshot-caption">${oldest.name} · Statistics Korea</span></div>
          <div class="snapshot-item"><span class="eyebrow">Highest employment rate · 2025</span><span class="snapshot-value">${number(employmentLeader.employmentRate, 1)}<small>%</small></span><span class="snapshot-caption">${employmentLeader.name} · Statistics Korea</span></div>
        </div>
        ${sourceNote([regions.sources.population, regions.sources.aged65, regions.sources.employmentRate], 'Area totals may differ slightly from national estimates because each published table is rounded independently.')}
      </section>

      <section class="container section" id="region-ranking" aria-labelledby="ranking-title">
        <div class="section-heading"><div><p class="eyebrow">02 · The ranking</p><h2 class="section-title" id="ranking-title">The same measure, ranked</h2><p class="section-deck">Matching areas rank highest to lowest. The table keeps every measure together and can be sorted independently.</p></div><span class="as-of">2024–2025</span></div>
        <p class="sr-only" id="region-status" data-region-status role="status" aria-live="polite">Showing all 17 areas ranked by population.</p>
        <div id="region-chart-mount"></div>
        <h3 class="section-title region-table-title">All figures in one table</h3>
        <p class="table-scroll-hint">Swipe the table sideways to see all columns.</p>
        <div id="region-table-mount"></div>
        ${sourceNote(sourceList(), regions.method)}
      </section>

      <nav class="container onward-links" aria-label="Continue through the data desks">
        <a href="#/population"><span class="eyebrow">People</span><strong>Population</strong><span>Age, births and the 17-area table</span></a>
        <a href="#/labour"><span class="eyebrow">Work</span><strong>Labour</strong><span>Employment, wages and hours</span></a>
        <a href="#/economy"><span class="eyebrow">Money</span><strong>Economy</strong><span>National output and trade</span></a>
        <a href="#/living"><span class="eyebrow">Daily life</span><strong>Living</strong><span>Prices, housing and households</span></a>
      </nav>
    </div>`;

  function tableColumns() {
    return [
      { key: 'name', label: 'Area', rowHeader: true, render: (value, row) => `<a class="area-table-link" href="#/regions/${row.slug}">${escapeHtml(value)}<span class="hangul">${escapeHtml(row.korean)}</span></a>` },
      { key: 'population', label: 'Population (2025, million)', numeric: true, render: (value) => number(value, 3) },
      { key: 'density', label: 'Density (2024, per km²)', numeric: true, render: (value) => number(value, 0) },
      { key: 'aged65', label: 'Aged 65+ (2025, %)', numeric: true, render: (value) => number(value, 1) },
      { key: 'grdpPerCapita', label: 'GRDP per capita (2024, KRW m)', numeric: true, render: (value) => number(value, 1) },
      { key: 'employmentRate', label: 'Employment (2025, %)', numeric: true, render: (value) => number(value, 1) },
      { key: 'netMigration', label: 'Net migration (2025, thousand)', numeric: true, render: (value) => formatIndicator(value, indicatorMap.get('netMigration')) },
    ];
  }

  function draw() {
    const indicator = indicatorMap.get(indicatorKey);
    const needle = query.trim().toLocaleLowerCase();
    const matching = regions.areas.filter((area) => !needle || [area.name, area.korean, area.romanisation].some((value) => value.toLocaleLowerCase().includes(needle)));
    const ranked = [...matching].sort((left, right) => right[indicatorKey] - left[indicatorKey] || left.name.localeCompare(right.name));
    const chartMount = main.querySelector('#region-chart-mount');
    const tableMount = main.querySelector('#region-table-mount');

    if (ranked.length) {
      const chart = horizontalBars({
        ...titleAndDescription(`${indicator.label} by first-level area, ${regions.referenceYears[indicatorKey]}. Unit: ${indicator.unit}. Ranked highest to lowest.`),
        id: 'region-ranking-bars',
        items: ranked.map((area, index) => ({ name: area.name, label: `${index + 1}. ${area.name}`, value: area[indicatorKey] })),
        unit: indicator.unit,
        digits: indicator.digits,
        nameHeader: 'Area',
        valueHeader: indicator.valueHeader,
        toolbar: `<p class="chart-help">${matching.length} ${matching.length === 1 ? 'area' : 'areas'} · highest to lowest</p>`,
      });
      chartMount.innerHTML = chart.markup;
      chart.wire();
      const table = sortableTable({
        id: 'region-table',
        caption: `All 17 first-level areas with 2024–2025 reference years${needle ? `, filtered by “${query.trim()}”` : ''}`,
        columns: tableColumns(),
        rows: ranked,
        initialKey: indicatorKey,
        initialDirection: 'desc',
      });
      tableMount.replaceChildren(table);
    } else {
      chartMount.innerHTML = '<p class="empty-state">No areas match this search. Try an English name, Hangul name or romanisation.</p>';
      tableMount.innerHTML = '<p class="empty-state">No matching rows. Clear the search to restore all 17 areas.</p>';
    }
    main.querySelector('#region-status').textContent = `Showing ${ranked.length} of 17 areas ranked by ${indicator.label.toLowerCase()}, ${regions.referenceYears[indicator.key]}.`;
  }

  let selectedSlug = null;
  const atlas = createAtlas(main.querySelector('#region-atlas-controls'), main.querySelector('#region-atlas-mount'), {
    regions,
    metric: indicatorKey,
    selected: selectedSlug,
    query,
    onSelectArea: (slug) => { selectedSlug = slug; atlas.update({ selected: slug }); },
    onSelectMetric: (key) => { indicatorKey = key; atlas.update({ metric: key }); draw(); },
    onQuery: (value) => { query = value; atlas.update({ query: value }); draw(); },
  });

  draw();
  wireCharts(main);
}

function renderAreaDetail(main, area) {
  document.title = `${area.name} — Regions — NURI`;
  const facts = regions.indicators.map((indicator) => {
    const rank = rankFor(area, indicator.key);
    return `<article class="region-fact"><span class="eyebrow">${indicator.label} · ${regions.referenceYears[indicator.key]}</span><span class="region-fact-value">${formatIndicator(area[indicator.key], indicator)}</span><span class="region-fact-unit">${indicator.unit}</span><span class="region-fact-rank">Rank ${rank} of 17</span></article>`;
  }).join('');
  const rankRows = regions.indicators.map((indicator) => ({
    indicator: indicator.label,
    year: regions.referenceYears[indicator.key],
    figure: `${formatIndicator(area[indicator.key], indicator)} ${indicator.unit}`,
    rank: rankFor(area, indicator.key),
  }));
  const rankTable = sortableTable({
    id: 'region-rank-table',
    caption: `${area.name}: figures and descending rank among the 17 first-level areas`,
    columns: [
      { key: 'indicator', label: 'Indicator', rowHeader: true },
      { key: 'year', label: 'Reference year', numeric: true },
      { key: 'figure', label: 'Figure and unit', numeric: true },
      { key: 'rank', label: 'Rank of 17', numeric: true },
    ],
    rows: rankRows,
    initialKey: 'indicator',
    initialDirection: 'asc',
  });

  main.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">Regions · 지역</p><h1 class="page-title">${escapeHtml(area.name)}</h1><p class="page-intro"><span class="hangul">${escapeHtml(area.korean)}</span> · ${escapeHtml(area.romanisation)}. A provincial profile with every figure set against its rank among the 17 first-level areas.</p></div>
          <aside class="page-meta"><span class="eyebrow">Reference years</span><strong>2025 people and work</strong>2024 density and regional output</aside>
        </div>
      </header>

      <section class="container section" aria-label="${escapeHtml(area.name)} snapshot">
        <div class="region-fact-grid">${facts}</div>
        ${sourceNote(sourceList(), 'Rank 1 is the highest value among the 17 areas; net migration ranks the largest positive balance first.')}
      </section>

      <section class="container section" aria-labelledby="rank-title">
        <div class="section-heading"><div><p class="eyebrow">Among the 17 areas</p><h2 class="section-title" id="rank-title">${escapeHtml(area.name)} in context</h2><p class="section-deck">Sort the ledger by reference year, figure or rank. Every row keeps its own unit, so compare ranks rather than mixing the raw scales.</p></div><a class="text-link" href="#/regions">Back to the explorer →</a></div>
        <div id="region-rank-mount"></div>
      </section>

      <nav class="container onward-links" aria-label="Continue from this area">
        <a href="#/regions"><span class="eyebrow">Places</span><strong>All regions</strong><span>Return to the ranked explorer</span></a>
        <a href="#/population"><span class="eyebrow">People</span><strong>Population</strong><span>National age and vital statistics</span></a>
        <a href="#/labour"><span class="eyebrow">Work</span><strong>Labour</strong><span>National employment and wages</span></a>
        <a href="#/economy"><span class="eyebrow">Money</span><strong>Economy</strong><span>National accounts and trade</span></a>
      </nav>
    </div>`;
  main.querySelector('#region-rank-mount').append(rankTable);
}

export async function render(main, searchParams, context = {}) {
  if (context.detail) {
    const area = regions.areas.find((item) => item.slug === context.detail.toLocaleLowerCase());
    if (area) renderAreaDetail(main, area);
    else {
      document.title = 'Area not found — Regions — NURI';
      main.innerHTML = '<div class="page"><section class="container section"><p class="eyebrow">Regions · 지역</p><h1 class="section-title">Area not found</h1><p class="lede">This profile is not one of the 17 first-level areas in the current extract.</p><p><a class="text-link" href="#/regions">Return to the regions explorer →</a></p></section></div>';
    }
    return;
  }
  renderExplorer(main);
}
