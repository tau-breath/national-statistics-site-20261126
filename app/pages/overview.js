import { lineChart, sparkline, wireCharts } from '../charts.js';
import { change, date, sourceNote } from '../format.js';
import { overview } from '../data/overview.js';

export async function render(main) {
  const headline = lineChart({
    id: 'overview-population',
    title: { text: overview.headline.title, description: overview.headline.description },
    description: { text: overview.headline.description },
    labels: overview.headline.labels,
    series: [{ name: 'Resident population', values: overview.headline.values }],
    unit: 'million people',
    area: true,
    zero: false,
  });

  main.innerHTML = `
    <div class="page">
      <section class="overview-hero" aria-labelledby="overview-title">
        <div class="container overview-hero-grid">
          <div>
            <p class="eyebrow">Republic of Korea · 대한민국</p>
            <h1 class="overview-title" id="overview-title">Korea,<br><em>in numbers.</em></h1>
            <p class="overview-purpose">National statistics in one place. An independent data desk for understanding a country—its people, work, prices and places.</p>
          </div>
          <aside class="vintage-stamp" aria-label="Data vintages">
            <span class="eyebrow">The edition on the desk</span>
            <p>One reading, multiple reference years. Each figure carries its own date.</p>
            <dl>${overview.vintages.map((item) => `<dt>${item.label}</dt><dd>${item.year}</dd>`).join('')}</dl>
          </aside>
        </div>
      </section>

      <section class="container" aria-label="Six key national indicators">
        <div class="indicator-strip">
          ${overview.indicators.map((item) => `
            <article class="key-indicator">
              <h2 class="indicator-label">${item.label}<span class="hangul">${item.korean}</span></h2>
              <div class="indicator-body">
                <div>
                  <div class="indicator-value">${item.display}<small>${item.unit}</small></div>
                  <div class="indicator-foot"><span class="change ${item.changeValue < 0 ? 'negative' : 'positive'}">${change(item.changeValue, item.changeUnit, item.id === 'fertility' ? 2 : 1)} · ${item.changeLabel}</span><a href="${item.route}${item.anchor ? item.anchor : ''}">Read the series</a></div>
                </div>
                ${sparkline(item.trend, `${item.label}, ${item.trendYears[0]} to ${item.trendYears.at(-1)}`)}
              </div>
              <p class="source-note"><strong>${item.year} · Source:</strong> ${item.source}.</p>
            </article>`).join('')}
        </div>
      </section>

      <div class="overview-lower container">
        <section class="headline-chart" aria-labelledby="headline-title">
          <div class="section-heading"><div><p class="eyebrow">The long view</p><h2 class="section-title" id="headline-title">A population at a turning point</h2></div><span class="as-of">2025 estimate</span></div>
          ${headline.markup}
          ${sourceNote(overview.headline.source, 'Census observations and post-census estimates are not a continuous annual series.')}
        </section>
        <aside aria-labelledby="releases-title">
          <p class="eyebrow">On the desk</p>
          <h2 class="section-title" id="releases-title">Recent releases</h2>
          <ul class="release-list">${overview.releases.map((release) => `<li><a href="${release.route}"><time datetime="${release.date}">${date(release.date, true)}</time><div><strong>${release.title}</strong><span>${release.detail}</span></div></a></li>`).join('')}</ul>
        </aside>
      </div>

      <section class="theme-index" aria-labelledby="themes-title">
        <div class="container">
          <p class="eyebrow">The data desks</p>
          <h2 class="section-title" id="themes-title">Choose a way into Korea</h2>
          <div class="theme-grid">${overview.themes.map((theme) => `<a class="theme-tile" href="${theme.route}"><span class="theme-number">${theme.number}</span><strong>${theme.name}</strong><span><span class="hangul">${theme.korean}</span> · ${theme.detail}</span></a>`).join('')}</div>
        </div>
      </section>
      <div class="container provenance-line"><strong>Public numbers, clearly sourced.</strong> NURI compiles rounded extracts from Statistics Korea / KOSIS, the Bank of Korea, the OECD and the World Bank. It is independent of those institutions. <a class="text-link" href="#/about">How to read this edition</a></div>
    </div>`;

  wireCharts(main);
}
