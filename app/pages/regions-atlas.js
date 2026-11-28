// Regions page, section 01: the atlas. Owns the atlas state — the metric the
// chips choose, the selected area and the search needle — and renders the map
// card, the chips, the legend and the detail panel. The page calls update()
// after each change; the chips and the search field are never re-rendered, so
// keyboard focus survives every redraw.
import { choropleth } from '../map.js';
import { escapeHtml, number } from '../format.js';

function formatIndicator(value, indicator) {
  const formatted = number(value, indicator.digits);
  return indicator.key === 'netMigration' && value > 0 ? `+${formatted}` : formatted;
}

function rankFor(areas, area, key) {
  return [...areas].sort((left, right) => right[key] - left[key]).findIndex((item) => item.slug === area.slug) + 1;
}

function matchesNeedle(area, needle) {
  if (!needle) return true;
  return [area.name, area.korean, area.romanisation].some((value) => value.toLocaleLowerCase().includes(needle));
}

export function createAtlas(controlsMount, bodyMount, { regions, metric, selected, query = '', onSelectArea, onSelectMetric, onQuery }) {
  let state = { metric, selected, query };

  controlsMount.innerHTML = `
    <div class="atlas-chip-row" role="group" aria-label="Choose the measure for the atlas, the ranking and the table">
      ${regions.indicators.map((item) => `<button type="button" class="atlas-chip" data-metric="${item.key}" aria-pressed="false" title="${escapeHtml(item.label)} · ${regions.referenceYears[item.key]}"><span>${escapeHtml(item.shortLabel)}</span></button>`).join('')}
    </div>
    <div class="control-field region-search-field"><label for="region-search">Find an area</label><input id="region-search" type="search" placeholder="Name, Hangul or romanisation" autocomplete="off"></div>`;
  bodyMount.innerHTML = `
    <div class="atlas-grid">
      <div class="atlas-map-card">
        <div class="atlas-map-mount" data-atlas-map></div>
        <p class="atlas-map-note">Tab reaches every area; Enter or Space selects it. Hover reads the same figures without moving the selection.</p>
      </div>
      <aside class="atlas-side">
        <div class="atlas-detail" data-atlas-detail aria-live="polite"></div>
      </aside>
    </div>`;
  const note = document.createElement('p');
  note.className = 'source-note atlas-source-note';
  note.innerHTML = `<strong>Sources:</strong> boundaries — KOSTAT province boundaries (2013 generalised). Figures — ${regions.indicators.map((item) => `${escapeHtml(item.label)}, ${regions.referenceYears[item.key]}: ${escapeHtml(regions.sources[item.key])}`).join('; ')}.`;
  bodyMount.append(note);

  const mapMount = bodyMount.querySelector('[data-atlas-map]');
  const detail = bodyMount.querySelector('[data-atlas-detail]');
  const search = controlsMount.querySelector('#region-search');
  const chips = [...controlsMount.querySelectorAll('.atlas-chip')];
  search.value = query;

  chips.forEach((chip) => chip.addEventListener('click', () => onSelectMetric && onSelectMetric(chip.dataset.metric)));
  search.addEventListener('input', () => onQuery && onQuery(search.value));

  function detailMarkup(area) {
    if (!area) {
      return '<p class="eyebrow">Selected area · 선택 지역</p><p class="atlas-detail-empty">Select an area on the map to see its six figures and where each ranks among the 17.</p>';
    }
    const facts = regions.indicators.map((item) => {
      const rank = rankFor(regions.areas, area, item.key);
      return `<div class="atlas-fact"><span class="eyebrow">${escapeHtml(item.label)} · ${regions.referenceYears[item.key]}</span>` +
        `<span class="atlas-fact-value">${formatIndicator(area[item.key], item)}</span>` +
        `<span class="atlas-fact-unit">${escapeHtml(item.unit)}</span>` +
        `<span class="atlas-fact-rank">Rank ${rank} of 17</span></div>`;
    }).join('');
    return `<p class="eyebrow">Selected area · 선택 지역</p>` +
      `<h3 class="atlas-detail-name">${escapeHtml(area.name)} <span class="hangul">${escapeHtml(area.korean)}</span></h3>` +
      `<p class="atlas-detail-roman">${escapeHtml(area.romanisation)}</p>` +
      `<div class="atlas-fact-grid">${facts}</div>` +
      `<a class="text-link atlas-detail-link" href="#/regions/${area.slug}">Open the ${escapeHtml(area.name)} profile →</a>`;
  }

  function drawMap() {
    const indicator = regions.indicators.find((item) => item.key === state.metric) || regions.indicators[0];
    const year = regions.referenceYears[indicator.key];
    const map = choropleth({
      id: 'region-atlas-map',
      metric: indicator.key,
      unit: indicator.unit,
      digits: indicator.digits,
      year,
      areas: regions.areas,
      selected: state.selected,
      labels: !window.matchMedia('(max-width: 430px)').matches,
      legend: 'compact',
      onSelect: (slug) => onSelectArea && onSelectArea(slug),
    });
    mapMount.innerHTML = `
      <div class="atlas-map-head">
        <h3 class="atlas-map-title">${escapeHtml(indicator.label)}, ${year}</h3>
        <span class="as-of">${escapeHtml(indicator.unit)}</span>
      </div>
      ${map.markup}`;
    map.wire();
    const needle = state.query.trim().toLocaleLowerCase();
    mapMount.querySelectorAll('.atlas-area').forEach((group) => {
      const area = regions.areas.find((item) => item.slug === group.dataset.areaGroup);
      group.classList.toggle('is-dimmed', !matchesNeedle(area, needle));
    });
  }

  function update(next) {
    state = { ...state, ...next };
    chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.metric === state.metric)));
    drawMap();
    const area = regions.areas.find((item) => item.slug === state.selected) || null;
    detail.innerHTML = detailMarkup(area);
  }

  update({});
  return { update };
}
