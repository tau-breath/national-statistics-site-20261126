import { donut, groupedBars, lineChart, wireCharts } from '../charts.js';
import { escapeHtml, number, sourceNote } from '../format.js';
import { labour } from '../data/labour.js';

function titleAndDescription(text) {
  return { title: { text }, description: { text } };
}

function rateIndices(span) {
  const [start, end] = span.split('–').map(Number);
  return labour.rates.years.map((year, index) => ({ year, index })).filter(({ year }) => year >= start && year <= end);
}

export async function render(main) {
  const rates = labour.rates;
  const youth = labour.youth;
  const hours = labour.hours;
  const nonRegular = labour.nonRegular;
  const last = rates.years.length - 1;

  const youthChart = lineChart({
    ...titleAndDescription('Unemployment rate among people aged 15–29, 2005–2025. Unit: percent of the youth labour force.'),
    id: 'youth-unemployment',
    labels: youth.years.map(String),
    series: [{ name: 'Youth unemployment', values: youth.values }],
    unit: youth.unit,
    zero: false,
  });
  const industry = donut({
    ...titleAndDescription('Employment by broad industry, 2025. Unit: percent of employment.'),
    id: 'labour-industry',
    items: labour.industry.sectors,
    unit: labour.industry.unit,
  });
  const genderEmployment = groupedBars({
    ...titleAndDescription('Employment rate by gender, 2025. Unit: percent of people aged 15 and over.'),
    id: 'gender-employment',
    labels: [String(labour.gender.year)],
    series: [
      { name: 'Men', values: [labour.gender.employment.male] },
      { name: 'Women', values: [labour.gender.employment.female] },
    ],
    unit: '%',
  });
  const genderWages = groupedBars({
    ...titleAndDescription('Average monthly wages by gender, 2025. Unit: KRW million, regular workers.'),
    id: 'gender-wages',
    labels: [String(labour.gender.year)],
    series: [
      { name: 'Men', values: [labour.gender.wages.male] },
      { name: 'Women', values: [labour.gender.wages.female] },
    ],
    unit: labour.gender.wageUnit,
  });
  const nonRegularChart = lineChart({
    ...titleAndDescription('Non-regular share of wage workers, 2005–2025. Unit: percent.'),
    id: 'non-regular-share',
    labels: nonRegular.years.map(String),
    series: [{ name: 'Non-regular share', values: nonRegular.values }],
    unit: nonRegular.unit,
    zero: false,
  });

  main.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">Republic of Korea · 대한민국</p><h1 class="page-title">Labour</h1><p class="page-intro">Work, security and time. Follow participation, unemployment and pay to see how Korea’s labour market is changing—and where differences remain.</p></div>
          <aside class="page-meta"><span class="eyebrow">Reference years</span><strong>2025 labour market</strong>2005–2025 rates · 2015–2025 hours</aside>
        </div>
      </header>

      <section class="container section" aria-label="Labour snapshot">
        <div class="economy-snapshot">
          <div class="snapshot-main"><span class="eyebrow">Employment rate · 2025</span><span class="snapshot-value">${number(rates.employment.at(-1), 1)}<small>%</small></span><span class="snapshot-caption">People aged 15 and over · Statistics Korea</span></div>
          <div class="snapshot-item"><span class="eyebrow">Unemployment · 2025</span><span class="snapshot-value">${number(rates.unemployment.at(-1), 1)}<small>%</small></span><span class="snapshot-caption">Share of the labour force</span></div>
          <div class="snapshot-item"><span class="eyebrow">Youth unemployment · 2025</span><span class="snapshot-value">${number(youth.values.at(-1), 1)}<small>%</small></span><span class="snapshot-caption">Economically active ages 15–29</span></div>
          <div class="snapshot-item"><span class="eyebrow">Non-regular share · 2025</span><span class="snapshot-value">${number(nonRegular.values.at(-1), 1)}<small>%</small></span><span class="snapshot-caption">Share of wage workers</span></div>
        </div>
        ${sourceNote([labour.sources.labourForce, labour.sources.conditions], 'Rates and hours are annual averages rounded to one decimal place.')}
      </section>

      <section class="container section" id="labour-rates" aria-labelledby="rates-title">
        <div class="section-heading"><div><p class="eyebrow">01 · Across two decades</p><h2 class="section-title" id="rates-title">More people in work, fewer unemployed</h2><p class="section-deck">The employment rate has edged higher while unemployment has settled below its pandemic-era level. Switch the measure or shorten the year span to read the change.</p></div><span class="as-of">2005–2025</span></div>
        <div class="economy-controls" aria-label="Labour rate chart controls">
          <div class="segmented" role="group" aria-label="Labour market measure">
            <button type="button" data-rate-measure="employment" aria-pressed="true">Employment rate</button>
            <button type="button" data-rate-measure="unemployment" aria-pressed="false">Unemployment rate</button>
          </div>
          <div class="control-field"><label for="labour-span">Year span</label><select id="labour-span"><option value="2005–2025">2005–2025</option><option value="2015–2025">2015–2025</option><option value="2020–2025">2020–2025</option></select></div>
        </div>
        <p class="sr-only" id="rates-status" role="status" aria-live="polite">Showing employment rate, 2005–2025.</p>
        <div id="rates-chart-mount"></div>
        ${sourceNote(rates.source, rates.note)}
      </section>

      <section class="container section" aria-labelledby="youth-title">
        <div class="economy-two-column">
          <div><div class="section-heading"><div><p class="eyebrow">02 · Young workers</p><h2 class="section-title" id="youth-title">Youth unemployment has eased</h2><p class="section-deck">The unemployment rate for economically active 15–29-year-olds fell to 5.4% in 2025, well below its 2010 level.</p></div><span class="as-of">2005–2025</span></div>${youthChart.markup}</div>
          <aside class="economy-note"><p class="eyebrow">Reading the denominator</p><h3 class="section-title">Not all young people</h3><p class="section-deck">Youth unemployment divides unemployed jobseekers by the youth labour force. Students who are not working or seeking work are outside that denominator.</p><dl class="economy-stat-list"><div><dt>2010<small>Youth unemployment</small></dt><dd>${number(youth.values[1], 1)}<small>%</small></dd></div><div><dt>2025<small>Youth unemployment</small></dt><dd>${number(youth.values.at(-1), 1)}<small>%</small></dd></div></dl></aside>
        </div>
        ${sourceNote(youth.source, youth.note)}
      </section>

      <section class="container section" aria-labelledby="industry-title">
        <div class="economy-two-column">
          <div><div class="section-heading"><div><p class="eyebrow">03 · Where people work</p><h2 class="section-title" id="industry-title">Services account for most jobs</h2><p class="section-deck">Public administration, education and health form the largest broad group, followed by wholesale, retail and accommodation.</p></div><span class="as-of">2025 shares</span></div>${industry.markup}</div>
          <aside class="economy-note"><p class="eyebrow">Employment by industry · 2025</p><h3 class="section-title">Eight broad groups</h3><p class="section-deck">The chart shows where employed people work, not the share of national output produced by each industry.</p><dl class="economy-stat-list">${labour.industry.sectors.map((sector) => `<div><dt>${escapeHtml(sector.name)}</dt><dd>${number(sector.value, 1)}<small>% of employment</small></dd></div>`).join('')}</dl></aside>
        </div>
        ${sourceNote(labour.industry.source, labour.industry.note)}
      </section>

      <section class="container section" aria-labelledby="gender-title">
        <div class="section-heading"><div><p class="eyebrow">04 · Gender at work</p><h2 class="section-title" id="gender-title">Participation and pay still diverge</h2><p class="section-deck">Men’s employment rate remains higher, and average monthly pay among regular workers shows a substantial gender gap.</p></div><span class="as-of">2025</span></div>
        <div class="economy-two-column"><div>${genderEmployment.markup}</div><div>${genderWages.markup}</div></div>
        ${sourceNote(labour.gender.source, labour.gender.note)}
      </section>

      <section class="container section" aria-labelledby="hours-title">
        <div class="section-heading"><div><p class="eyebrow">05 · Time at work</p><h2 class="section-title" id="hours-title">Regular workers put in longer weeks</h2><p class="section-deck">Average weekly hours differ sharply by employment type. Choose a worker group to compare the recent series.</p></div><div class="control-field"><label for="hours-type">Worker group</label><select id="hours-type"><option value="all">All workers</option><option value="regular">Regular workers</option><option value="nonRegular">Non-regular workers</option></select></div></div>
        <p class="sr-only" id="hours-status" role="status" aria-live="polite">Showing all workers.</p>
        <div id="hours-chart-mount"></div>
        ${sourceNote(hours.source, hours.note)}
      </section>

      <section class="container section" aria-labelledby="non-regular-title">
        <div class="economy-two-column">
          <div><div class="section-heading"><div><p class="eyebrow">06 · Job security</p><h2 class="section-title" id="non-regular-title">The non-regular share has fallen</h2><p class="section-deck">Non-regular employment was 29.5% of wage work in 2025, down from the 2010 high in this series.</p></div><span class="as-of">2005–2025</span></div>${nonRegularChart.markup}</div>
          <aside class="economy-note"><p class="eyebrow">A changing mix</p><h3 class="section-title">Still more than one in four</h3><p class="section-deck">The share covers fixed-term, part-time and other non-regular wage workers. It does not measure job quality on its own.</p><dl class="economy-stat-list"><div><dt>2010<small>Non-regular share</small></dt><dd>${number(nonRegular.values[1], 1)}<small>%</small></dd></div><div><dt>2025<small>Non-regular share</small></dt><dd>${number(nonRegular.values.at(-1), 1)}<small>%</small></dd></div></dl></aside>
        </div>
        ${sourceNote(nonRegular.source, nonRegular.note)}
      </section>

      <nav class="container onward-links" aria-label="Continue through the data desks">
        <a href="#/economy"><span class="eyebrow">Money</span><strong>Economy</strong><span>Output, trade and household income</span></a>
        <a href="#/population"><span class="eyebrow">People</span><strong>Population</strong><span>Age, births and the 17 areas</span></a>
        <a href="#/living"><span class="eyebrow">Daily life</span><strong>Living</strong><span>Prices, housing and households</span></a>
        <a href="#/compare"><span class="eyebrow">Context</span><strong>Compare</strong><span>Korea in international perspective</span></a>
      </nav>
    </div>`;

  let measure = 'employment';
  let span = '2005–2025';

  function drawRates() {
    const indices = rateIndices(span);
    const isEmployment = measure === 'employment';
    const chart = lineChart({
      ...titleAndDescription(`${isEmployment ? 'Employment rate' : 'Unemployment rate'} in percent, ${span}.`),
      id: 'labour-rate-series',
      labels: indices.map(({ year }) => String(year)),
      series: [{ name: isEmployment ? 'Employment rate' : 'Unemployment rate', values: indices.map(({ index }) => rates[measure][index]) }],
      unit: rates.unit,
      zero: !isEmployment,
    });
    main.querySelector('#rates-chart-mount').innerHTML = chart.markup;
    chart.wire();
    main.querySelector('#rates-status').textContent = `Showing ${isEmployment ? 'employment rate' : 'unemployment rate'}, ${span}.`;
  }

  function drawHours(type) {
    const names = { all: 'All workers', regular: 'Regular workers', nonRegular: 'Non-regular workers' };
    const chart = lineChart({
      ...titleAndDescription(`Average weekly hours worked by ${names[type].toLowerCase()}, 2015–2025. Unit: hours.`),
      id: 'weekly-hours-series',
      labels: hours.years.map(String),
      series: [{ name: names[type], values: hours[type] }],
      unit: hours.unit,
      zero: false,
    });
    main.querySelector('#hours-chart-mount').innerHTML = chart.markup;
    chart.wire();
    main.querySelector('#hours-status').textContent = `Showing ${names[type].toLowerCase()}.`;
  }

  main.querySelectorAll('[data-rate-measure]').forEach((button) => {
    button.addEventListener('click', () => {
      measure = button.dataset.rateMeasure;
      main.querySelectorAll('[data-rate-measure]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      drawRates();
    });
  });
  main.querySelector('#labour-span').addEventListener('change', (event) => {
    span = event.target.value;
    drawRates();
  });
  main.querySelector('#hours-type').addEventListener('change', (event) => drawHours(event.target.value));

  wireCharts(main);
  drawRates();
  drawHours('all');
}
