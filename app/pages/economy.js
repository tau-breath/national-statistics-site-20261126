import { donut, groupedBars, lineChart, wireCharts } from '../charts.js';
import { escapeHtml, number, sourceNote } from '../format.js';
import { economy } from '../data/economy.js';

function titleAndDescription(text) {
  return { title: { text }, description: { text } };
}

function spanIndices(span) {
  const [start, end] = span.split('–').map(Number);
  return economy.gdp.years.map((year, index) => ({ year, index })).filter(({ year }) => year >= start && year <= end);
}

export async function render(main) {
  const gdp = economy.gdp;
  const trade = economy.trade;
  const income = economy.household;
  const last = gdp.years.length - 1;
  const nominal = gdp.nominal[last];
  const growth = gdp.realGrowth[last];
  const balance = trade.balance[last];
  const householdIncome = income.values.at(-1);
  const incomeChange = (income.values.at(-1) / income.values[0] - 1) * 100;

  const perCapita = lineChart({
    ...titleAndDescription('GDP per capita in US dollars, 2015–2025. Values are rounded to the nearest US$100.'),
    id: 'gdp-per-capita',
    labels: gdp.years.map(String),
    series: [{ name: 'GDP per capita', values: gdp.perCapita }],
    unit: 'USD',
    zero: false,
  });
  const tradeVolume = groupedBars({
    ...titleAndDescription('Exports and imports of goods, 2015–2025. Unit: USD billion, customs basis.'),
    id: 'trade-volume',
    labels: trade.years.map(String),
    series: [
      { name: 'Exports', values: trade.exports },
      { name: 'Imports', values: trade.imports },
    ],
    unit: trade.unit,
  });
  const tradeBalance = lineChart({
    ...titleAndDescription('Goods trade balance, 2015–2025. Exports minus imports in USD billion; negative values are deficits.'),
    id: 'trade-balance',
    labels: trade.years.map(String),
    series: [{ name: 'Trade balance', values: trade.balance }],
    unit: trade.unit,
  });
  const industry = donut({
    ...titleAndDescription('Share of gross value added by broad industry, 2025. Unit: percent.'),
    id: 'industry-share',
    items: economy.industry.sectors,
    unit: economy.industry.unit,
  });
  const household = lineChart({
    ...titleAndDescription('Average monthly household income, 2015–2025. Unit: KRW million, current prices.'),
    id: 'household-income',
    labels: income.years.map(String),
    series: [{ name: 'Average monthly income', values: income.values }],
    unit: income.unit,
    zero: false,
  });

  main.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">Republic of Korea · 대한민국</p><h1 class="page-title">Economy</h1><p class="page-intro">Output, exchange and household money. Read Korea’s economy through the scale of production, the flow of trade and the income that reaches households.</p></div>
          <aside class="page-meta"><span class="eyebrow">Reference years</span><strong>2025 national accounts and trade</strong>2025 household income · 2015–2025 series</aside>
        </div>
      </header>

      <section class="container section" aria-label="Economy snapshot">
        <div class="economy-snapshot">
          <div class="snapshot-main"><span class="eyebrow">Nominal GDP · 2025</span><span class="snapshot-value">${number(nominal, 1)} <small>KRW trillion</small></span><span class="snapshot-caption">Current-price output · Bank of Korea</span></div>
          <div class="snapshot-item"><span class="eyebrow">Real growth · 2025</span><span class="snapshot-value">${number(growth, 1)}<small>%</small></span><span class="snapshot-caption">Annual change in real GDP</span></div>
          <div class="snapshot-item"><span class="eyebrow">Goods surplus · 2025</span><span class="snapshot-value">${number(balance, 1)} <small>USD bn</small></span><span class="snapshot-caption">Exports minus imports</span></div>
          <div class="snapshot-item"><span class="eyebrow">Household income · 2025</span><span class="snapshot-value">${number(householdIncome, 1)} <small>KRW m</small></span><span class="snapshot-caption">Average per month, all households</span></div>
        </div>
        ${sourceNote([economy.sources.accounts, economy.sources.trade, economy.sources.household], 'Values are rounded and each measure keeps its own reference year.')}
      </section>

      <section class="container section" id="gdp" aria-labelledby="gdp-title">
        <div class="section-heading"><div><p class="eyebrow">01 · The scale of output</p><h2 class="section-title" id="gdp-title">A larger economy, slower growth</h2><p class="section-deck">Nominal output has expanded across the decade, while real growth has eased from the pandemic rebound. Switch between the level and its inflation-adjusted rate of change.</p></div><span class="as-of">2015–2025</span></div>
        <div class="economy-controls" aria-label="GDP chart controls">
          <div class="segmented" role="group" aria-label="GDP measure">
            <button type="button" data-gdp-measure="level" aria-pressed="true">Nominal level</button>
            <button type="button" data-gdp-measure="growth" aria-pressed="false">Real growth</button>
          </div>
          <div class="control-field"><label for="gdp-span">Year span</label><select id="gdp-span"><option value="2015–2025">2015–2025</option><option value="2020–2025">2020–2025</option><option value="2023–2025">2023–2025</option></select></div>
        </div>
        <p class="sr-only" id="gdp-status" role="status" aria-live="polite">Showing nominal GDP, 2015–2025.</p>
        <div id="gdp-chart-mount"></div>
        ${sourceNote(gdp.source, gdp.note)}
      </section>

      <section class="container section" aria-labelledby="per-capita-title">
        <div class="economy-two-column">
          <div><div class="section-heading"><div><p class="eyebrow">02 · Output per person</p><h2 class="section-title" id="per-capita-title">Income level in international dollars</h2><p class="section-deck">Per-capita GDP converts national output into a familiar dollar scale. It moves with both domestic production and the exchange rate.</p></div></div>${perCapita.markup}</div>
          <aside class="economy-note"><p class="eyebrow">Reading the measure</p><h3 class="section-title">US$36,000 in 2025</h3><p class="section-deck">GDP per capita is an average, not a household income figure. Use the household series below for money received by households.</p><dl class="economy-stat-list"><div><dt>2015<small>GDP per capita</small></dt><dd>${number(gdp.perCapita[0])}<small>US dollars</small></dd></div><div><dt>2025<small>GDP per capita</small></dt><dd>${number(gdp.perCapita.at(-1))}<small>US dollars</small></dd></div></dl></aside>
        </div>
        ${sourceNote(gdp.source, 'GDP per capita uses annual average exchange rates; values are rounded to the nearest US$100.')}
      </section>

      <section class="container section" aria-labelledby="trade-title">
        <div class="section-heading"><div><p class="eyebrow">03 · Trade in goods</p><h2 class="section-title" id="trade-title">Exports returned to surplus</h2><p class="section-deck">The goods deficit in 2022 proved temporary. By 2025, exports were about US$710 billion and the customs-basis surplus was US$59.2 billion.</p></div><span class="as-of">2015–2025</span></div>
        <div class="economy-two-column"><div>${tradeVolume.markup}</div><div>${tradeBalance.markup}</div></div>
        ${sourceNote(trade.source, trade.note)}
      </section>

      <section class="container section" aria-labelledby="industry-title">
        <div class="economy-two-column">
          <div><div class="section-heading"><div><p class="eyebrow">04 · What makes output</p><h2 class="section-title" id="industry-title">Services dominate value added</h2><p class="section-deck">Manufacturing remains a large part of Korea’s productive base, but services account for three-fifths of gross value added.</p></div><span class="as-of">2025 shares</span></div>${industry.markup}</div>
          <aside class="economy-note"><p class="eyebrow">Broad industry · 2025</p><h3 class="section-title">One economy, five parts</h3><p class="section-deck">The shares describe where value is added, not how many people work in each industry.</p><dl class="economy-stat-list">${economy.industry.sectors.map((sector) => `<div><dt>${escapeHtml(sector.name)}</dt><dd>${number(sector.value, 1)}<small>% of GDP</small></dd></div>`).join('')}</dl></aside>
        </div>
        ${sourceNote(economy.industry.source, economy.industry.note)}
      </section>

      <section class="container section" aria-labelledby="household-title">
        <div class="economy-two-column">
          <div><div class="section-heading"><div><p class="eyebrow">05 · Household money</p><h2 class="section-title" id="household-title">Income rose, in current prices</h2><p class="section-deck">Average monthly household income reached KRW 6.0 million in 2025. The decade comparison is nominal, so it does not show the change in purchasing power.</p></div><span class="as-of">2015–2025</span></div>${household.markup}</div>
          <aside class="economy-note"><p class="eyebrow">A decade of household income</p><h3 class="section-title">About one-third higher</h3><p class="section-deck">Average monthly household income was ${number(incomeChange, 1)}% higher in 2025 than in 2015 before adjusting for prices.</p><dl class="economy-stat-list"><div><dt>2015<small>All households</small></dt><dd>${number(income.values[0], 1)}<small>KRW million / month</small></dd></div><div><dt>2025<small>All households</small></dt><dd>${number(income.values.at(-1), 1)}<small>KRW million / month</small></dd></div></dl></aside>
        </div>
        ${sourceNote(income.source, income.note)}
      </section>

      <nav class="container onward-links" aria-label="Continue through the data desks">
        <a href="#/population"><span class="eyebrow">People</span><strong>Population</strong><span>Age, births and the 17 areas</span></a>
        <a href="#/labour"><span class="eyebrow">Work</span><strong>Labour</strong><span>Employment, hours and wages</span></a>
        <a href="#/living"><span class="eyebrow">Daily life</span><strong>Living</strong><span>Prices, housing and households</span></a>
        <a href="#/compare"><span class="eyebrow">Context</span><strong>Compare</strong><span>Korea in international perspective</span></a>
      </nav>
    </div>`;

  let measure = 'level';
  let span = '2015–2025';

  function drawGdp() {
    const indices = spanIndices(span);
    const isLevel = measure === 'level';
    const chart = lineChart({
      ...titleAndDescription(`${isLevel ? 'Nominal GDP in KRW trillion' : 'Real GDP growth in percent'}, ${span}.`),
      id: 'gdp-series',
      labels: indices.map(({ year }) => String(year)),
      series: [{ name: isLevel ? 'Nominal GDP' : 'Real GDP growth', values: indices.map(({ index }) => gdp[isLevel ? 'nominal' : 'realGrowth'][index]) }],
      unit: isLevel ? gdp.unit : '%',
      area: isLevel,
      zero: !isLevel,
    });
    const mount = main.querySelector('#gdp-chart-mount');
    mount.innerHTML = chart.markup;
    chart.wire();
    main.querySelector('#gdp-status').textContent = `Showing ${isLevel ? 'nominal GDP' : 'real GDP growth'}, ${span}.`;
  }

  main.querySelectorAll('[data-gdp-measure]').forEach((button) => {
    button.addEventListener('click', () => {
      measure = button.dataset.gdpMeasure;
      main.querySelectorAll('[data-gdp-measure]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      drawGdp();
    });
  });
  main.querySelector('#gdp-span').addEventListener('change', (event) => {
    span = event.target.value;
    drawGdp();
  });

  wireCharts(main);
  drawGdp();
}
