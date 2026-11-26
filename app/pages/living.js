import { donut, groupedBars, lineChart, wireCharts } from '../charts.js';
import { escapeHtml, number, sourceNote } from '../format.js';
import { living } from '../data/living.js';

function titleAndDescription(text) {
  return { title: { text }, description: { text } };
}

function spanIndices(span) {
  const [start, end] = span.split('–').map(Number);
  return living.cpi.years.map((year, index) => ({ year, index })).filter(({ year }) => year >= start && year <= end);
}

export async function render(main) {
  const cpi = living.cpi;
  const housing = living.housing;
  const debt = living.debt;
  const households = living.households;
  const family = living.family;
  const life = living.lifeExpectancy;

  const debtChart = lineChart({
    ...titleAndDescription('Household debt as a share of GDP, 2015–2025. Unit: percent of GDP.'),
    id: 'household-debt',
    labels: debt.years.map(String),
    series: [{ name: 'Household debt', values: debt.values }],
    unit: debt.unit,
    zero: false,
  });
  const householdSize = lineChart({
    ...titleAndDescription('Average household size, 2015, 2020 and 2025. Unit: people per household.'),
    id: 'household-size',
    labels: households.size.years.map(String),
    series: [{ name: 'Average household size', values: households.size.values }],
    unit: households.size.unit,
    zero: false,
  });
  const composition = donut({
    ...titleAndDescription('Household composition, 2025. Unit: percent of households.'),
    id: 'household-composition',
    items: households.composition.groups,
    unit: households.composition.unit,
  });
  const familyEvents = groupedBars({
    ...titleAndDescription('Marriages and divorces registered, selected years 2015–2024. Unit: thousand events.'),
    id: 'family-events',
    labels: family.years.map(String),
    series: [
      { name: 'Marriages', values: family.marriages },
      { name: 'Divorces', values: family.divorces },
    ],
    unit: family.unit,
  });
  const lifeChart = lineChart({
    ...titleAndDescription('Life expectancy at birth by sex, selected years 2015–2024. Unit: years.'),
    id: 'life-expectancy',
    labels: life.years.map(String),
    series: [
      { name: 'All persons', values: life.total },
      { name: 'Men', values: life.male },
      { name: 'Women', values: life.female },
    ],
    unit: life.unit,
    zero: false,
  });

  main.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">Republic of Korea · 대한민국</p><h1 class="page-title">Living</h1><p class="page-intro">Prices, homes and family life. Follow the cost of everyday goods, the changing shape of households and the long-term measures of wellbeing.</p></div>
          <aside class="page-meta"><span class="eyebrow">Reference years</span><strong>2025 prices and households</strong>2024 family events and life tables</aside>
        </div>
      </header>

      <section class="container section" aria-label="Living snapshot">
        <div class="economy-snapshot">
          <div class="snapshot-main"><span class="eyebrow">Consumer price inflation · 2025</span><span class="snapshot-value">${number(cpi.headline.at(-1), 1)}<small>%</small></span><span class="snapshot-caption">Annual average, all items · Statistics Korea</span></div>
          <div class="snapshot-item"><span class="eyebrow">Household debt · 2025</span><span class="snapshot-value">${number(debt.values.at(-1), 1)}<small>% of GDP</small></span><span class="snapshot-caption">Estimate · Bank of Korea</span></div>
          <div class="snapshot-item"><span class="eyebrow">One-person homes · 2025</span><span class="snapshot-value">${number(households.composition.groups[0].value, 1)}<small>%</small></span><span class="snapshot-caption">Share of households · Statistics Korea</span></div>
          <div class="snapshot-item"><span class="eyebrow">Life expectancy · 2024</span><span class="snapshot-value">${number(life.total.at(-1), 1)}<small>years</small></span><span class="snapshot-caption">Expectancy at birth · Statistics Korea</span></div>
        </div>
        ${sourceNote([living.sources.prices, living.sources.debt, living.sources.households, living.sources.life], 'Figures are rounded and each measure keeps its own reference year and unit.')}
      </section>

      <section class="container section" id="prices" aria-labelledby="prices-title">
        <div class="section-heading"><div><p class="eyebrow">01 · Prices</p><h2 class="section-title" id="prices-title">Inflation cooled, but the basket varied</h2><p class="section-deck">Consumer prices rose 2.1% on average in 2025. Food and utilities followed different paths, so compare like with like rather than adding sub-indices together.</p></div><span class="as-of">2015–2025</span></div>
        <div class="economy-controls" aria-label="Consumer price controls">
          <div class="segmented" role="group" aria-label="Consumer price measure">${Object.entries(cpi.measures).map(([key, measure]) => `<button type="button" data-cpi-measure="${key}" aria-pressed="${key === 'headline'}">${escapeHtml(measure.label)}</button>`).join('')}</div>
          <div class="control-field"><label for="cpi-span">Year span</label><select id="cpi-span"><option value="2015–2025">2015–2025</option><option value="2020–2025">2020–2025</option><option value="2022–2025">2022–2025</option></select></div>
        </div>
        <p class="sr-only" id="cpi-status" role="status" aria-live="polite">Showing all items, 2015–2025.</p>
        <div id="cpi-chart-mount"></div>
        ${sourceNote(cpi.source, cpi.note)}
      </section>

      <section class="container section" aria-labelledby="housing-title">
        <div class="section-heading"><div><p class="eyebrow">02 · Housing</p><h2 class="section-title" id="housing-title">Sale prices eased; monthly rents kept rising</h2><p class="section-deck">The three national indices tell different stories. Sale prices remain below their 2022 level, while the monthly-rent index reached 112 in 2025.</p></div><div class="control-field"><label for="housing-measure">Housing measure</label><select id="housing-measure">${Object.entries(housing.measures).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></div></div>
        <p class="sr-only" id="housing-status" role="status" aria-live="polite">Showing the housing sale price index, 2015–2025.</p>
        <div class="economy-two-column"><div id="housing-chart-mount"></div><aside class="economy-note"><p class="eyebrow">Housing indices · 2025</p><h3 class="section-title">2020 is 100</h3><p class="section-deck">An index value of 110 means prices or rents were 10% above the 2020 annual average. It does not mean a home costs 110 million won.</p><dl class="economy-stat-list">${Object.entries(housing.measures).map(([key, label]) => `<div><dt>${label}</dt><dd>${number(housing[key].at(-1), 1)}<small>index · 2025</small></dd></div>`).join('')}</dl></aside></div>
        ${sourceNote(housing.source, housing.note)}
      </section>

      <section class="container section" aria-labelledby="households-title">
        <div class="section-heading"><div><p class="eyebrow">03 · Household money</p><h2 class="section-title" id="households-title">Debt remains high as homes become smaller</h2><p class="section-deck">Household debt has fallen from its pandemic-era peak but remains close to the size of annual GDP. One-person households now make up more than a third of the total.</p></div><span class="as-of">2025</span></div>
        <div class="economy-two-column"><div>${debtChart.markup}</div><aside class="economy-note"><p class="eyebrow">Household debt · 2025</p><h3 class="section-title">97.5% of GDP</h3><p class="section-deck">The ratio compares household credit liabilities with annual economic output. It is a stock measured against a flow, not a debt-service burden.</p><dl class="economy-stat-list"><div><dt>2021<small>Debt / GDP peak</small></dt><dd>${number(debt.values[6], 1)}<small>%</small></dd></div><div><dt>2025<small>Debt / GDP estimate</small></dt><dd>${number(debt.values.at(-1), 1)}<small>%</small></dd></div></dl></aside></div>
        ${sourceNote(debt.source, debt.note)}
        <div class="economy-two-column households-composition"><div>${householdSize.markup}</div><div>${composition.markup}</div></div>
        ${sourceNote(households.source, households.note)}
      </section>

      <section class="container section" aria-labelledby="family-title">
        <div class="section-heading"><div><p class="eyebrow">04 · Family and longevity</p><h2 class="section-title" id="family-title">Fewer divorces, longer lives</h2><p class="section-deck">Divorce registrations have declined since 2015 even as marriage counts have stabilised at a lower level. Life expectancy at birth continued to rise.</p></div><span class="as-of">2024</span></div>
        <div class="economy-two-column"><div>${familyEvents.markup}</div><div>${lifeChart.markup}</div></div>
        ${sourceNote([family.source, life.source], 'Marriage and divorce counts are in thousands; life expectancy is in years. Both series use 2024 as their latest reference year.')}
      </section>

      <nav class="container onward-links" aria-label="Continue through the data desks">
        <a href="#/economy"><span class="eyebrow">Money</span><strong>Economy</strong><span>Output, trade and household income</span></a>
        <a href="#/population"><span class="eyebrow">People</span><strong>Population</strong><span>Age, births and the 17 areas</span></a>
        <a href="#/regions"><span class="eyebrow">Places</span><strong>Regions</strong><span>Compare all 17 first-level areas</span></a>
        <a href="#/compare"><span class="eyebrow">Context</span><strong>Compare</strong><span>Korea in international perspective</span></a>
      </nav>
    </div>`;

  let measure = 'headline';
  let span = '2015–2025';

  function drawCpi() {
    const indices = spanIndices(span);
    const chart = lineChart({
      ...titleAndDescription(`${cpi.measures[measure].label} consumer price inflation in percent, ${span}.`),
      id: 'cpi-series',
      labels: indices.map(({ year }) => String(year)),
      series: [{ name: cpi.measures[measure].label, values: indices.map(({ index }) => cpi[measure][index]) }],
      unit: cpi.unit,
      zero: false,
    });
    const mount = main.querySelector('#cpi-chart-mount');
    mount.innerHTML = chart.markup;
    chart.wire();
    main.querySelector('#cpi-status').textContent = `Showing ${cpi.measures[measure].label.toLowerCase()}, ${span}.`;
  }

  function drawHousing(key) {
    const chart = lineChart({
      ...titleAndDescription(`${housing.measures[key]}, 2015–2025. Index: 2020 equals 100.`),
      id: 'housing-series',
      labels: housing.years.map(String),
      series: [{ name: housing.measures[key], values: housing[key] }],
      unit: housing.unit,
      zero: false,
    });
    const mount = main.querySelector('#housing-chart-mount');
    mount.innerHTML = chart.markup;
    chart.wire();
    main.querySelector('#housing-status').textContent = `Showing the ${housing.measures[key].toLowerCase()}, 2015–2025.`;
  }

  main.querySelectorAll('[data-cpi-measure]').forEach((button) => {
    button.addEventListener('click', () => {
      measure = button.dataset.cpiMeasure;
      main.querySelectorAll('[data-cpi-measure]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      drawCpi();
    });
  });
  main.querySelector('#cpi-span').addEventListener('change', (event) => {
    span = event.target.value;
    drawCpi();
  });
  main.querySelector('#housing-measure').addEventListener('change', (event) => drawHousing(event.target.value));

  wireCharts(main);
  drawCpi();
  drawHousing('sale');
}
