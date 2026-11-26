import { lineChart, scatterPlot } from '../charts.js';
import { escapeHtml, number, sourceNote } from '../format.js';
import { compare } from '../data/compare.js';
import { regions } from '../data/regions.js';

function titleAndDescription(text) {
  return { title: { text }, description: { text } };
}

function seriesButton(name, index) {
  return `<button class="series-toggle" type="button" aria-pressed="true" data-series-toggle="${index}"><span class="legend-line ${index ? 'secondary' : ''} series-${index}" aria-hidden="true"></span>${escapeHtml(name)}</button>`;
}


export async function render(main) {
  const latest = Object.fromEntries(Object.entries(compare.indicators).map(([key, indicator]) => [key, indicator.values.Korea.at(-1)]));
  const regionIndicators = Object.fromEntries(regions.indicators.map(({ key, ...indicator }) => [key, indicator]));

  main.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">Korea and its peers · 대한민국</p><h1 class="page-title">Compare</h1><p class="page-intro">Put Korea beside Japan, Germany, the United States and the OECD average. Then look across Korea’s 17 areas to see how one local pattern relates to another.</p></div>
          <aside class="page-meta"><span class="eyebrow">Reference years</span><strong>2000–2024 selected years</strong>Area indicators · 2024–2025</aside>
        </div>
      </header>

      <section class="container section" aria-label="Korea comparison snapshot">
        <div class="economy-snapshot">
          <div class="snapshot-main"><span class="eyebrow">Population · 2024</span><span class="snapshot-value">${number(latest.population, 1)}<small>million</small></span><span class="snapshot-caption">Korea · World Bank</span></div>
          <div class="snapshot-item"><span class="eyebrow">GDP per capita · 2024</span><span class="snapshot-value">${number(latest.gdpPerCapita, 1)}<small>US dollars</small></span><span class="snapshot-caption">Current prices · World Bank</span></div>
          <div class="snapshot-item"><span class="eyebrow">Fertility · 2024</span><span class="snapshot-value">${number(latest.fertility, 2)}<small>births</small></span><span class="snapshot-caption">Per woman · World Bank</span></div>
          <div class="snapshot-item"><span class="eyebrow">Life expectancy · 2024</span><span class="snapshot-value">${number(latest.lifeExpectancy, 1)}<small>years</small></span><span class="snapshot-caption">At birth · World Bank</span></div>
        </div>
        ${sourceNote([compare.sources.world, compare.sources.oecd], 'Latest reference year is 2024. Measures retain their original definitions and units.')}
      </section>

      <section class="container section" id="international" aria-labelledby="international-title">
        <div class="section-heading"><div><p class="eyebrow">01 · International benchmarks</p><h2 class="section-title" id="international-title">The same measure, five perspectives</h2><p class="section-deck">Choose an indicator, then use the legend buttons to hide or show a country or benchmark. The table view keeps every exact rounded value available.</p></div><span class="as-of">2000–2024</span></div>
        <div class="economy-controls"><div class="control-field"><label for="compare-indicator">Indicator</label><select id="compare-indicator">${Object.entries(compare.indicators).map(([key, indicator]) => `<option value="${key}">${escapeHtml(indicator.label)}</option>`).join('')}</select></div></div>
        <p class="sr-only" id="compare-status" role="status" aria-live="polite"></p>
        <div id="compare-chart-mount"></div>
        <div id="compare-source">${sourceNote(compare.indicators.population.source, compare.method)}</div>
      </section>

      <section class="container section" id="area-comparison" aria-labelledby="area-comparison-title">
        <div class="section-heading"><div><p class="eyebrow">02 · Within Korea</p><h2 class="section-title" id="area-comparison-title">Two local indicators, one field of points</h2><p class="section-deck">Choose a horizontal and vertical measure. Each point is one of the 17 first-level areas; hover or keyboard-focus a point to name it and read both values.</p></div><span class="as-of">2024–2025</span></div>
        <div class="economy-controls">
          <div class="control-field"><label for="scatter-x">Horizontal axis</label><select id="scatter-x">${Object.entries(regionIndicators).map(([key, indicator]) => `<option value="${key}" ${key === 'population' ? 'selected' : ''}>${escapeHtml(indicator.label)}</option>`).join('')}</select></div>
          <div class="control-field"><label for="scatter-y">Vertical axis</label><select id="scatter-y">${Object.entries(regionIndicators).map(([key, indicator]) => `<option value="${key}" ${key === 'employmentRate' ? 'selected' : ''}>${escapeHtml(indicator.label)}</option>`).join('')}</select></div>
        </div>
        <p class="sr-only" id="scatter-status" role="status" aria-live="polite"></p>
        <div id="scatter-mount"></div>
        ${sourceNote(Object.values(regions.sources), 'Population, ageing, employment and migration are 2025; density and GRDP per capita are 2024.')}
      </section>

      <section class="container section onward-section" aria-label="Continue reading">
        <div class="section-heading"><div><p class="eyebrow">Continue reading</p><h2 class="section-title">More context, less guesswork</h2></div></div>
        <div class="onward-links">
          <a href="#/population"><span class="eyebrow">Population</span><strong>See the long trend</strong><span>Fertility, ageing and the 17 areas →</span></a>
          <a href="#/economy"><span class="eyebrow">Economy</span><strong>Read the national accounts</strong><span>Output, trade and household money →</span></a>
          <a href="#/data"><span class="eyebrow">Data</span><strong>Find every indicator</strong><span>Search the catalogue or export rows →</span></a>
        </div>
      </section>
    </div>`;

  const mount = main.querySelector('#compare-chart-mount');
  const status = main.querySelector('#compare-status');
  const source = main.querySelector('#compare-source');

  function renderInternational(key) {
    const indicator = compare.indicators[key];
    const series = compare.countries.map((name) => ({ name, values: indicator.values[name] }));
    const chart = lineChart({
      ...titleAndDescription(`${indicator.label} for Korea, Japan, Germany, the United States and the OECD average, selected years 2000–2024. Unit: ${indicator.unit}.`),
      id: 'compare-series',
      labels: compare.years.map(String),
      series,
      unit: indicator.unit,
      zero: key === 'population',
      compactTicks: true,
    });
    mount.replaceChildren();
    const holder = document.createElement('div');
    holder.innerHTML = chart.markup;
    mount.append(holder);
    chart.wire();

    const chartRoot = mount.querySelector('[data-chart="compare-series"]');
    const legend = chartRoot.querySelector('.chart-legend');
    legend.innerHTML = `<li>${series.map((item, index) => seriesButton(item.name, index)).join('</li><li>')}</li>`;
    legend.addEventListener('click', (event) => {
      const button = event.target.closest('[data-series-toggle]');
      if (!button) return;
      const index = button.dataset.seriesToggle;
      const show = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(show));
      chartRoot.querySelectorAll(`[data-series-index="${index}"]`).forEach((element) => {
        element.style.display = show ? '' : 'none';
        element.setAttribute('aria-hidden', String(!show));
        if (element.classList.contains('focus-target')) element.tabIndex = show ? 0 : -1;
      });
      const hidden = [...legend.querySelectorAll('[aria-pressed="false"]')].map((item) => item.textContent.trim());
      status.textContent = `Showing ${indicator.label.toLowerCase()}, 2000–2024. ${hidden.length ? `${hidden.join(', ')} hidden.` : 'All five series visible.'}`;
    });
    status.textContent = `Showing ${indicator.label.toLowerCase()}, 2000–2024. All five series visible.`;
    source.innerHTML = sourceNote(indicator.source, compare.method);
  }

  const scatterMount = main.querySelector('#scatter-mount');
  const scatterStatus = main.querySelector('#scatter-status');
  const xSelect = main.querySelector('#scatter-x');
  const ySelect = main.querySelector('#scatter-y');

  function renderScatter() {
    const xKey = xSelect.value;
    const yKey = ySelect.value;
    const xIndicator = regionIndicators[xKey];
    const yIndicator = regionIndicators[yKey];
    const points = regions.areas.map((area) => ({ name: area.name, x: area[xKey], y: area[yKey] }));
    const chart = scatterPlot({
      ...titleAndDescription(`Scatter of Korea’s 17 first-level areas. Horizontal axis: ${xIndicator.label}. Vertical axis: ${yIndicator.label}.`),
      id: 'area-scatter',
      points,
      xAxis: { label: xIndicator.label, unit: xIndicator.unit, digits: xIndicator.digits },
      yAxis: { label: yIndicator.label, unit: yIndicator.unit, digits: yIndicator.digits },
    });
    scatterMount.replaceChildren();
    const holder = document.createElement('div');
    holder.innerHTML = chart.markup;
    scatterMount.append(holder);
    chart.wire();
    scatterStatus.textContent = `Showing 17 areas: ${xIndicator.label} (${regions.referenceYears[xKey]}) against ${yIndicator.label} (${regions.referenceYears[yKey]}).`;
  }

  main.querySelector('#compare-indicator').addEventListener('change', (event) => renderInternational(event.target.value));
  xSelect.addEventListener('change', renderScatter);
  ySelect.addEventListener('change', renderScatter);
  renderInternational(main.querySelector('#compare-indicator').value);
  renderScatter();
}
