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

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function formatGap(value, unit, digits) {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${number(Math.abs(value), digits)}${unit === '%' ? '%' : ` ${unit}`}`;
}

function latestRows(indicator) {
  const year = compare.years.at(-1);
  const korea = indicator.values.Korea.at(-1);
  return compare.countries.map((country) => {
    const value = indicator.values[country].at(-1);
    return {
      country,
      value: number(value, indicator.digits),
      year,
      gap: country === 'Korea' ? '—' : formatGap(value - korea, indicator.unit, indicator.digits),
    };
  });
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
        <div class="catalog-result-bar"><h3 class="overview-chart-heading" id="compare-latest-title">Latest values</h3><button class="button-link" id="compare-download" type="button" aria-describedby="compare-download-status">Download these rows (CSV): Population</button></div>
        <p class="sr-only" id="compare-download-status" role="status" aria-live="polite" aria-atomic="true"></p>
        <div id="compare-latest-values"></div>
        <div id="compare-source">${sourceNote(compare.indicators.population.source, compare.method)}</div>
      </section>

      <section class="container section" id="area-comparison" aria-labelledby="area-comparison-title">
        <div class="section-heading"><div><p class="eyebrow">02 · Within Korea</p><h2 class="section-title" id="area-comparison-title">Two local indicators, one field of points</h2><p class="section-deck">Choose a horizontal and vertical measure. Each point is one of the 17 first-level areas; hover or keyboard-focus a point to name it and read both values.</p><p class="section-deck" id="scatter-axis-description"></p></div><span class="as-of">2024–2025</span></div>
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
  const latestMount = main.querySelector('#compare-latest-values');
  const download = main.querySelector('#compare-download');
  const downloadStatus = main.querySelector('#compare-download-status');
  const indicatorSelect = main.querySelector('#compare-indicator');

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
    const rows = latestRows(indicator);
    const latestHeader = ['Country', `Latest value (${indicator.unit})`, 'Reference year', `Gap to Korea (${indicator.unit})`];
    latestMount.innerHTML = `
      <div class="table-wrap">
        <table class="data-table" id="compare-latest-table">
          <caption>${escapeHtml(indicator.label)} · one latest row per country and benchmark</caption>
          <thead><tr>${latestHeader.map((header, index) => `<th scope="col" class="${index ? 'numeric' : ''}">${escapeHtml(header)}</th>`).join('')}</tr></thead>
          <tbody>${rows.map((row) => `<tr><th scope="row">${escapeHtml(row.country)}</th><td class="numeric">${row.value}</td><td class="numeric">${row.year}</td><td class="numeric">${row.gap}</td></tr>`).join('')}</tbody>
        </table>
      </div>`;
    download.textContent = `Download these rows (CSV): ${indicator.label}`;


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

  download.addEventListener('click', () => {
    const key = indicatorSelect.value;
    const indicator = compare.indicators[key];
    const rows = latestRows(indicator);
    const header = ['Country', `Latest value (${indicator.unit})`, 'Reference year', `Gap to Korea (${indicator.unit})`];
    const csv = [header, ...rows.map((row) => [row.country, row.value, row.year, row.gap])]
      .map((row) => row.map(csvCell).join(','))
      .join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `compare-${key}.csv`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    downloadStatus.textContent = `Downloaded ${rows.length} ${indicator.label.toLowerCase()} latest-value rows as compare-${key}.csv.`;
  });

  const scatterMount = main.querySelector('#scatter-mount');
  const scatterStatus = main.querySelector('#scatter-status');
  const xSelect = main.querySelector('#scatter-x');
  const ySelect = main.querySelector('#scatter-y');
  const axisDescription = main.querySelector('#scatter-axis-description');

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
    axisDescription.textContent = `The horizontal axis shows ${xIndicator.label} (${xIndicator.unit}); the vertical axis shows ${yIndicator.label} (${yIndicator.unit}).`;
    scatterStatus.textContent = `Showing 17 areas: ${xIndicator.label} (${regions.referenceYears[xKey]}) against ${yIndicator.label} (${regions.referenceYears[yKey]}).`;
  }

  indicatorSelect.addEventListener('change', (event) => renderInternational(event.target.value));
  xSelect.addEventListener('change', renderScatter);
  ySelect.addEventListener('change', renderScatter);
  renderInternational(indicatorSelect.value);
  renderScatter();
}
