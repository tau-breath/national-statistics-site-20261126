import { groupedBars, lineChart, populationPyramid, wireCharts } from '../charts.js';
import { escapeHtml, number, sortableTable, sourceNote } from '../format.js';
import { population } from '../data/population.js';

function titleAndDescription(text) {
  return { title: { text }, description: { text } };
}

export async function render(main) {
  const trendContainer = document.createElement('section');
  trendContainer.id = 'population-trend';
  trendContainer.innerHTML = `
    <div class="container">
      <div class="section-heading"><div><p class="eyebrow">01 · Across the decades</p><h2 class="section-title">The population plateau</h2><p class="section-deck">Rapid growth gave way to a long plateau. The latest estimate is slightly below the 2020 census count.</p></div><div class="control-field"><label for="population-span">Year span</label><select id="population-span">${Object.keys(population.trend.spans).map((span) => `<option value="${span}" ${span === '1970–2025' ? 'selected' : ''}>${span}</option>`).join('')}</select></div></div>
      <p class="sr-only" id="trend-status" data-trend-status role="status" aria-live="polite">Showing 1970–2025.</p>
      <div id="trend-chart-mount"></div>
      ${sourceNote(population.trend.source, 'Selected census years are joined by straight lines; intervening years are not implied.')}
    </div>`;

  const vital = groupedBars({
    ...titleAndDescription('Births and deaths, 2020–2024'),
    id: 'vital-events',
    labels: population.vital.years.map(String),
    series: [
      { name: 'Births', values: population.vital.births },
      { name: 'Deaths', values: population.vital.deaths },
    ],
    unit: 'thousand people',
  });
  const natural = lineChart({
    ...titleAndDescription('Natural population change, 2020–2024. Births minus deaths; negative values mean deaths outnumbered births.'),
    id: 'natural-change',
    labels: population.vital.years.map(String),
    series: [{ name: 'Natural change', values: population.vital.naturalChange }],
    unit: 'thousand people',
    zero: true,
  });
  const fertility = lineChart({
    ...titleAndDescription('Total fertility rate, 2015–2024, in births per woman.'),
    id: 'fertility-rate',
    labels: population.fertility.years.map(String),
    series: [{ name: 'Total fertility rate', values: population.fertility.values }],
    unit: population.fertility.unit,
    zero: false,
  });
  const ageing = lineChart({
    ...titleAndDescription('Share of resident population aged 65 and over in 2015, 2020 and 2025.'),
    id: 'ageing-share',
    labels: population.ageing.years.map(String),
    series: [{ name: 'Aged 65 and over', values: population.ageing.shares }],
    unit: '%',
    zero: true,
  });

  const areaTable = sortableTable({
    id: 'administrative-areas',
    caption: '17 first-level administrative areas: resident population (2025) and density (2024)',
    columns: [
      { key: 'name', label: 'Area', rowHeader: true, render: (_value, row) => `${escapeHtml(row.name)} <span class="hangul" lang="ko">${row.korean}</span>` },
      { key: 'romanisation', label: 'Korean name' },
      { key: 'population', label: 'Population (million, 2025)', numeric: true, render: (value) => number(value, 3) },
      { key: 'density', label: 'Density (2024)', numeric: true, render: (value) => `${number(value)} /km²` },
    ],
    rows: population.areas.rows,
    initialKey: 'population',
    initialDirection: 'desc',
  });

  main.innerHTML = `
    <div class="page">
      <header class="page-header"><div class="container page-header-grid"><div><p class="eyebrow">Republic of Korea · 대한민국</p><h1 class="page-title">Population</h1><p class="page-intro">A country moving from growth to contraction, and from a young society to an older one. Follow the demographic change that now shapes Korea’s economy, services and places.</p></div><aside class="page-meta"><span class="eyebrow">Reference years</span><strong>2025 population estimates</strong>2024 vital statistics · 2024 density</aside></div></header>

      <section class="container section" aria-label="Population snapshot">
        <div class="population-snapshot">
          <div class="snapshot-main"><span class="eyebrow">Resident population · 2025</span><span class="snapshot-value">51.68 <small>million</small></span><span class="snapshot-caption">−0.1% from 2024 · Statistics Korea, Population Estimates</span></div>
          <div class="snapshot-item"><span class="eyebrow">Live births · 2024</span><span class="snapshot-value">246.4 <small>thousand</small></span><span class="snapshot-caption">+3.4% year on year</span></div>
          <div class="snapshot-item"><span class="eyebrow">Natural change · 2024</span><span class="snapshot-value">−112.7 <small>thousand</small></span><span class="snapshot-caption">Deaths exceeded births</span></div>
          <div class="snapshot-item"><span class="eyebrow">Aged 65+ · 2025</span><span class="snapshot-value">20.3<small>%</small></span><span class="snapshot-caption">About one in five residents</span></div>
        </div>
        <p class="source-note"><strong>Source:</strong> Statistics Korea / KOSIS, Population Estimates (2025); Vital Statistics (2024). Values are rounded.</p>
      </section>

      <div id="population-content"></div>

      <section class="container section" aria-labelledby="fertility-title">
        <div class="population-two-column">
          <div><div class="section-heading"><div><p class="eyebrow">02 · Family formation</p><h2 class="section-title" id="fertility-title">Fertility’s small rebound</h2><p class="section-deck">The total fertility rate rose to 0.75 births per woman in 2024, from 0.72 in 2023. It remains far below the replacement level of about 2.1.</p></div></div>${fertility.markup}${sourceNote(population.fertility.source, 'Total fertility rate is the number of births a woman would have if age-specific rates stayed constant.')}</div>
          <aside><p class="eyebrow">03 · The age shift</p><h2 class="section-title">One in five is 65 or older</h2><p class="section-deck">The older share has risen by 7.2 percentage points in a decade.</p>${ageing.markup}${sourceNote(population.ageing.source, 'The older population share is rounded to one decimal place.')}</aside>
        </div>
      </section>

      <section class="container section" aria-labelledby="areas-title">
        <div class="section-heading"><div><p class="eyebrow">04 · The 17 areas</p><h2 class="section-title" id="areas-title">Population is concentrated</h2><p class="section-deck">Sort the table to compare the metropolitan areas, provinces and special administrative regions. Korean names are given in Hangul and revised romanisation.</p></div><span class="as-of">2025 population · 2024 density</span></div>
        <p class="table-scroll-hint">Swipe the table sideways to see all columns.</p>
        <div id="areas-table-mount"></div>
        ${sourceNote(population.areas.source, population.method)}
      </section>
    </div>`;

  const content = main.querySelector('#population-content');
  content.append(trendContainer);
  content.insertAdjacentHTML('beforeend', `
    <section class="section" id="births-deaths" aria-labelledby="vital-title"><div class="container"><div class="section-heading"><div><p class="eyebrow">Births, deaths and natural change</p><h2 class="section-title" id="vital-title">More deaths than births</h2><p class="section-deck">Births increased in 2024, but natural change remained deeply negative as deaths stayed elevated.</p></div><span class="as-of">2020–2024</span></div><div class="population-two-column"><div>${vital.markup}</div><div>${natural.markup}</div></div>${sourceNote(population.vital.source, 'Natural change equals live births minus deaths. Figures are in thousands and rounded.')}</div></section>
    <section class="section" aria-labelledby="age-title"><div class="container"><div class="section-heading"><div><p class="eyebrow">The age pyramid</p><h2 class="section-title" id="age-title">A narrower base, a wider top</h2><p class="section-deck">The solid 2025 bars sit inside the outlined comparison cohort for children and young adults. Later cohorts are larger.</p></div><div class="control-field"><label for="pyramid-comparison">Comparison year</label><select id="pyramid-comparison"><option value="2020">2020 census</option><option value="2015">2015 estimates</option></select></div></div><p class="sr-only" id="pyramid-status" role="status" aria-live="polite">Comparing 2025 with 2020.</p><div id="pyramid-mount"></div>${sourceNote(population.agePyramid.source, 'Solid bars show 2025; outlined bars show the selected comparison year. Each row is a five-year age group except 85+.')}</div></section>`);

  function drawTrend(span) {
    const points = population.trend.spans[span];
    const chart = lineChart({
      ...titleAndDescription(`${population.trend.description} Selected span: ${span}.`),
      id: 'population-line',
      labels: points.map(([year]) => String(year)),
      series: [{ name: 'Resident population', values: points.map(([, value]) => value) }],
      unit: population.trend.unit,
      zero: false,
    });
    trendContainer.querySelector('#trend-chart-mount').innerHTML = chart.markup;
    chart.wire();
  }

  function drawPyramid(year) {
    const comparison = year === '2020' ? population.agePyramid.comparison2020 : population.agePyramid.comparison2015;
    const chart = populationPyramid({
      ...titleAndDescription(`Resident population by age and sex, 2025 compared with ${year}. Unit: thousand people.`),
      id: 'age-pyramid',
      rows: population.agePyramid.latest,
      comparison,
      latestYear: population.agePyramid.latestYear,
      comparisonYear: Number(year),
      unit: population.agePyramid.unit,
    });
    main.querySelector('#pyramid-mount').innerHTML = chart.markup;
    chart.wire();
    main.querySelector('#pyramid-status').textContent = `Comparing 2025 with ${year}.`;
  }

  trendContainer.querySelector('#population-span').addEventListener('change', (event) => {
    drawTrend(event.target.value);
    trendContainer.querySelector('[data-trend-status]').textContent = `Showing ${event.target.value}.`;

  });
  main.querySelector('#pyramid-comparison').addEventListener('change', (event) => drawPyramid(event.target.value));
  main.querySelector('#areas-table-mount').append(areaTable);
  wireCharts(main);
  drawTrend('1970–2025');
  drawPyramid('2020');
}
