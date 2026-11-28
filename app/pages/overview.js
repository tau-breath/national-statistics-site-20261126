// Overview — the front page of NURI.
// Compact band (≤250 px) → chart row (population area chart + small atlas choropleth) → below fold.
import { lineChart, wireCharts } from '../charts.js';
import { change, date, escapeHtml, number, sourceNote } from '../format.js';
import { overview } from '../data/overview.js';

// ─── small inline SVG helpers (no chart library) ───────────────────────────

const W = 560, H = 220;
const ML = 44, MR = 14, MT = 18, MB = 42;
const PX = ML, PY = MT, PW = W - ML - MR, PH = H - MT - MB;

function miniDomain(values) {
  const lo = Math.min(...values), hi = Math.max(...values);
  const pad = (hi - lo) * 0.08 || 1;
  return { lo: lo - pad, hi: hi + pad };
}

function miniY(v, lo, hi) { return PY + PH - (v - lo) / (hi - lo) * PH; }
function miniX(i, n) { return PX + (n <= 1 ? PW / 2 : i / (n - 1) * PW); }

function miniLine(years, values, { title, unitLabel, id }) {
  const { lo, hi } = miniDomain(values);
  const pts = values.map((v, i) => `${miniX(i, values.length)},${miniY(v, lo, hi)}`).join(' ');
  const area = `${miniX(0, values.length)},${PY + PH} ${pts} ${miniX(values.length - 1, values.length)},${PY + PH}`;
  const ticks = [lo + (hi - lo) * 0.0, lo + (hi - lo) * 0.5, lo + (hi - lo) * 1.0];
  const grid = ticks.map((t) => {
    const y = miniY(t, lo, hi);
    return `<line x1="${PX}" y1="${y}" x2="${PX + PW}" y2="${y}" stroke="var(--grid)" stroke-width="1" fill="none"/>`
      + `<text x="${PX - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)" font-family="var(--font-numeric)">${number(t, Number.isInteger(t) ? 0 : 1)}</text>`;
  }).join('');
  const xLabels = [years[0], years[Math.floor(years.length / 2)], years[years.length - 1]];
  const xLabelIdx = [0, Math.floor(years.length / 2), years.length - 1];
  const xAxis = xLabelIdx.map((idx) =>
    `<text x="${miniX(idx, years.length)}" y="${PY + PH + 20}" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="var(--font-numeric)">${years[idx]}</text>`
  ).join('');
  return `<figure class="atlas-figure" id="${id}" style="margin:0">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(title)}" class="chart-svg" style="min-width:0">
      <title>${escapeHtml(title)}</title>
      ${grid}
      <polygon fill="var(--accent)" opacity=".09" points="${area}"/>
      <polyline fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/>
      <line x1="${PX}" y1="${PY + PH}" x2="${PX + PW}" y2="${PY + PH}" stroke="var(--rule-strong)" stroke-width="1" fill="none"/>
      <text x="14" y="${PY + PH / 2}" text-anchor="middle" font-size="10" fill="var(--muted)" letter-spacing=".04em" transform="rotate(-90 14 ${PY + PH / 2})">${escapeHtml(unitLabel)}</text>
      ${xAxis}
    </svg>
  </figure>`;
}

function miniBars(years, values, { title, unitLabel, id }) {
  const lo = 0, hi = Math.max(...values) * 1.1;
  const bw = Math.floor(PW / years.length * 0.65);
  const gap = PW / years.length;
  const bars = values.map((v, i) => {
    const x = PX + i * gap + (gap - bw) / 2;
    const y = miniY(v, lo, hi);
    const h = PY + PH - y;
    return `<rect x="${x}" y="${y}" width="${bw}" height="${h}" fill="var(--secondary)" stroke="var(--ink)" stroke-width=".6"/>`;
  }).join('');
  const xLabelIdx = [0, Math.floor(years.length / 2), years.length - 1];
  const xAxis = xLabelIdx.map((idx) =>
    `<text x="${PX + idx * gap + gap / 2}" y="${PY + PH + 20}" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="var(--font-numeric)">${years[idx]}</text>`
  ).join('');
  const ticks = [0, hi * 0.5, hi];
  const grid = ticks.map((t) => {
    const y = miniY(t, lo, hi);
    return `<line x1="${PX}" y1="${y}" x2="${PX + PW}" y2="${y}" stroke="var(--grid)" stroke-width="1" fill="none"/>`
      + `<text x="${PX - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)" font-family="var(--font-numeric)">${number(t, Number.isInteger(t) ? 0 : 1)}</text>`;
  }).join('');
  return `<figure class="atlas-figure" id="${id}" style="margin:0">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(title)}" class="chart-svg" style="min-width:0">
      <title>${escapeHtml(title)}</title>
      ${grid}${bars}
      <line x1="${PX}" y1="${PY + PH}" x2="${PX + PW}" y2="${PY + PH}" stroke="var(--rule-strong)" stroke-width="1" fill="none"/>
      <text x="14" y="${PY + PH / 2}" text-anchor="middle" font-size="10" fill="var(--muted)" letter-spacing=".04em" transform="rotate(-90 14 ${PY + PH / 2})">${escapeHtml(unitLabel)}</text>
      ${xAxis}
    </svg>
  </figure>`;
}

// ─── atlas mini-map (derived from app/map.js, inline for first-load split) ──

async function buildAtlasCard(mount) {
  const [{ choropleth }, { regions }] = await Promise.all([
    import('../map.js'),
    import('../data/regions.js'),
  ]);
  const metric = 'population';
  const unit = 'million people';
  const digits = 3;
  const year = regions.referenceYears[metric];

  const map = choropleth({
    id: 'overview-mini-atlas',
    metric,
    unit,
    digits,
    year,
    areas: regions.areas,
    selected: null,
    labels: 'major',
    legend: 'compact',
    onSelect: (slug) => {
      window.location.hash = `/regions/${slug}`;
    },
  });

  mount.innerHTML = map.markup;

  const caption = mount.querySelector('.atlas-pin-caption');
  if (caption) caption.insertAdjacentHTML('afterend',
    `<p class="overview-atlas-caption"><span>Resident population by area · million people · ${year}</span><a class="text-link" href="#/regions">Open the atlas →</a></p>`
  );

  map.wire();
}

// ─── main render ────────────────────────────────────────────────────────────

export async function render(main) {
  const ind = overview.indicators;

  // Short labels + units fit one tile row; abbreviations only in this compact grid
  const SHORT_LABELS = {
    population: 'Population', births: 'Live births', fertility: 'Fertility rate',
    gdp: 'Nominal GDP', employment: 'Employment', inflation: 'Inflation (CPI)',
  };
  const SHORT_UNITS = {
    population: 'mn', births: 'th', fertility: '/woman',
    gdp: 'KRW tn', employment: '%', inflation: '%',
  };

  // The six KPI tiles (no sparkline)
  const kpiMarkup = ind.map((item) => {
    const pos = item.changeValue >= 0;
    const cls = pos ? 'positive' : 'negative';
    const arrow = pos ? '↑' : '↓';
    const changeFmt = change(item.changeValue, item.changeUnit, item.id === 'fertility' ? 2 : 1);
    const tileLabel = SHORT_LABELS[item.id] || item.label;
    const tileUnit = SHORT_UNITS[item.id] || item.unit;
    return `<a class="overview-kpi" href="${item.route}${item.anchor || ''}" title="Read the ${escapeHtml(item.label)} series">
      <p class="overview-kpi-label">${escapeHtml(tileLabel)}</p>
      <div class="overview-kpi-value">${escapeHtml(item.display)}&nbsp;<small>${escapeHtml(tileUnit)}</small></div>
      <p class="overview-kpi-change"><span class="change ${cls}">${arrow} ${changeFmt}</span> · ${item.year}</p>
    </a>`;
  }).join('');

  // Population area chart (the full 1970-2025 series, using existing lineChart)
  const popChart = lineChart({
    id: 'overview-population',
    title: { text: overview.headline.title, description: overview.headline.description },
    description: { text: overview.headline.description },
    labels: overview.headline.labels,
    series: [{ name: 'Resident population', values: overview.headline.values }],
    unit: 'million people',
    area: true,
    zero: false,
  });

  // Three mini charts from existing data modules
  const [{ living }, { labour }, { economy }] = await Promise.all([
    import('../data/living.js'),
    import('../data/labour.js'),
    import('../data/economy.js'),
  ]);

  const cpiYears = living.cpi.years.filter((_, i) => i >= 4);  // 2019–2025
  const cpiValues = living.cpi.headline.filter((_, i) => i >= 4);
  const cpiChart = miniLine(cpiYears, cpiValues, {
    id: 'overview-cpi-mini',
    title: 'Consumer price inflation, 2019–2025. Unit: percent, annual average.',
    unitLabel: '%',
  });

  const unempYears = labour.rates.years.filter((y) => y >= 2015);
  const unempValues = labour.rates.unemployment.filter((_, i) => labour.rates.years[i] >= 2015);
  const unempChart = miniLine(unempYears, unempValues, {
    id: 'overview-unemp-mini',
    title: 'Unemployment rate, 2015–2025. Unit: percent of the labour force.',
    unitLabel: '%',
  });

  const tradeYears = economy.trade.years.filter((y) => y >= 2015);
  const expValues = economy.trade.exports.filter((_, i) => economy.trade.years[i] >= 2015);
  const impValues = economy.trade.imports.filter((_, i) => economy.trade.years[i] >= 2015);
  // For trade mini chart use exports bar
  const tradeChart = miniBars(tradeYears, expValues, {
    id: 'overview-trade-mini',
    title: 'Goods exports, 2015–2025. Unit: USD billion.',
    unitLabel: 'USD bn',
  });

  main.innerHTML = `
    <div class="page">

      <!-- 1. Compact front band -->
      <section class="overview-band" aria-labelledby="overview-title">
        <div class="container overview-band-grid">
          <div>
            <p class="eyebrow overview-eyebrow">Republic of Korea · 대한민국</p>
            <h1 class="overview-title" id="overview-title">Korea,<br><em>in numbers.</em></h1>
            <p class="overview-purpose">National statistics in one place. An independent data desk covering people, economy, work, prices and regions.</p>
            <p class="overview-edition">Population estimate 2025 · Vital statistics 2024 · National accounts 2025 · Prices 2025</p>
          </div>
          <nav class="overview-kpi-grid" aria-label="Six key national indicators">
            ${kpiMarkup}
          </nav>
        </div>
      </section>

      <!-- 2. Chart row -->
      <div class="overview-chart-row" aria-label="Population trend and regional map">
        <div class="overview-chart-cell">
          <h2 class="overview-chart-heading">A smaller, older Korea takes shape</h2>
          <p class="overview-chart-deck">Resident population 1970–2025 · million people · <span class="as-of">2025 estimate</span></p>
          ${popChart.markup}
          <p class="source-note"><strong>Source:</strong> ${escapeHtml(overview.headline.source)}. Census observations and post-census estimates are not a continuous annual series.</p>
        </div>
        <div class="overview-chart-cell overview-atlas-card">
          <h2 class="overview-chart-heading">Population by area</h2>
          <p class="overview-chart-deck">The 17 first-level areas, shaded by resident population · 2025</p>
          <div id="overview-atlas-mount" class="overview-atlas-map" aria-label="Small choropleth map of Korea's 17 areas by population. Click an area to open its profile."></div>
        </div>
      </div>

      <!-- 3a. Three mini chart cards -->
      <div class="overview-lower-row" aria-label="Selected economic indicators">
        <div class="overview-mini-card">
          <h3 class="overview-mini-heading">Inflation easing</h3>
          <p class="overview-mini-deck">Consumer price inflation slowed to 2.1% in 2025, from a 3.6% peak in 2023.</p>
          ${cpiChart}
          <p class="source-note"><strong>${living.cpi.source}.</strong></p>
        </div>
        <div class="overview-mini-card">
          <h3 class="overview-mini-heading">Unemployment steady</h3>
          <p class="overview-mini-deck">The unemployment rate settled at 2.6% in 2025, its lowest in the series.</p>
          ${unempChart}
          <p class="source-note"><strong>${labour.rates.source}.</strong></p>
        </div>
        <div class="overview-mini-card">
          <h3 class="overview-mini-heading">Exports at a record</h3>
          <p class="overview-mini-deck">Goods exports reached USD 709.7 billion in 2025, the highest on record.</p>
          ${tradeChart}
          <p class="source-note"><strong>${economy.trade.source}.</strong></p>
        </div>
      </div>

      <!-- 3b. On the desk + releases -->
      <div class="overview-lower container">
        <section class="headline-chart" aria-labelledby="releases-title">
          <p class="eyebrow">On the desk</p>
          <h2 class="section-title" id="releases-title">Recent releases</h2>
          <ul class="release-list">${overview.releases.map((release) => `<li><a href="${release.route}"><time datetime="${release.date}">${date(release.date, true)}</time><div><strong>${escapeHtml(release.title)}</strong><span>${escapeHtml(release.detail)}</span></div></a></li>`).join('')}</ul>
        </section>
        <aside aria-labelledby="about-edition">
          <p class="eyebrow">The edition</p>
          <h2 class="section-title" id="about-edition">Reference vintages</h2>
          <dl class="vintage-stamp" style="padding-left:0;border-left:0;border-top:1px solid var(--rule);margin-top:14px">
            ${overview.vintages.map((item) => `<dt>${escapeHtml(item.label)}</dt><dd>${item.year}</dd>`).join('')}
          </dl>
        </aside>
      </div>

      <!-- 3c. Desk tiles -->
      <section class="theme-index" aria-labelledby="themes-title">
        <div class="container">
          <p class="eyebrow">The data desks</p>
          <h2 class="section-title" id="themes-title">Choose a way into Korea</h2>
          <div class="theme-grid">${overview.themes.map((theme) => `<a class="theme-tile" href="${theme.route}"><span class="theme-number">${theme.number}</span><strong>${escapeHtml(theme.name)}</strong><span><span class="hangul">${escapeHtml(theme.korean)}</span> · ${escapeHtml(theme.detail)}</span></a>`).join('')}</div>
        </div>
      </section>

      <div class="container provenance-line"><strong>Public numbers, clearly sourced.</strong> NURI compiles rounded extracts from Statistics Korea / KOSIS, the Bank of Korea, the OECD and the World Bank. It is independent of those institutions. <a class="text-link" href="#/about">How to read this edition</a></div>
    </div>`;

  // Wire the population chart
  wireCharts(main);

  // Build the atlas card asynchronously (lazy map module)
  const atlasMount = main.querySelector('#overview-atlas-mount');
  if (atlasMount) {
    buildAtlasCard(atlasMount).catch(() => {
      atlasMount.innerHTML = '<p class="chart-empty">Map unavailable.</p>';
    });
  }
}
