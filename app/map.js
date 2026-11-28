// The atlas: a self-contained choropleth module in the style of charts.js.
// One SVG, a five-class sequential ramp, real labels and leader lines, and a
// tooltip that names the area, its figure and its rank. No images, no libraries.
import { koreaMap } from './data/korea-provinces.js';
import { escapeHtml, number } from './format.js';

// Validated five-step ramps: warm paper tones deepening into the accent family
// on the light theme, ink-teal rising into the accent on the dark theme.
export const atlasRamp = {
  light: ['#ba9d6b', '#b5874f', '#a2632f', '#8e4425', '#732e1e'],
  dark: ['#505e57', '#487a6c', '#52a090', '#8ec0ae', '#f4a48c'],
};

const LABEL_FONT = 22;         // SVG label font size in viewBox units
const LEADER_FONT = 20;
const PHONE_FONT = 26;         // slightly larger so it reads at small rendered size
const SMALLEST = ['seoul', 'incheon', 'sejong', 'daejeon', 'gwangju', 'daegu', 'ulsan', 'busan'];

// Short forms keep the map legible at atlas scale and on a phone.
const SHORT_NAME = {
  seoul: 'Seoul', busan: 'Busan', daegu: 'Daegu', incheon: 'Incheon',
  gwangju: 'Gwangju', daejeon: 'Daejeon', ulsan: 'Ulsan', sejong: 'Sejong',
  gyeonggi: 'Gyeonggi', gangwon: 'Gangwon', chungbuk: 'N. Chungcheong',
  chungnam: 'S. Chungcheong', jeonbuk: 'N. Jeolla', jeonnam: 'S. Jeolla',
  gyeongbuk: 'N. Gyeongsang', gyeongnam: 'S. Gyeongsang', jeju: 'Jeju',
};

const LARGE_LABELS = [
  { slug: 'gyeonggi', x: 444, y: 240, anchor: 'start' },
  { slug: 'gangwon', x: 596, y: 150, anchor: 'middle' },
  { slug: 'chungbuk', x: 548, y: 390, anchor: 'start' },
  { slug: 'chungnam', x: 340, y: 430, anchor: 'middle' },
  { slug: 'gyeongbuk', x: 648, y: 430, anchor: 'start' },
  { slug: 'jeonbuk', x: 396, y: 585, anchor: 'middle' },
  { slug: 'gyeongnam', x: 590, y: 680, anchor: 'middle' },
  { slug: 'jeonnam', x: 320, y: 760, anchor: 'middle' },
  { slug: 'jeju', x: 315, y: 1035, anchor: 'middle' },
];

// Offsets for the eight smallest coastal or enclave areas. Anchor points sit in
// open water or empty land near each area; lines run out from the area centre.
const SMALL_LABELS = [
  { slug: 'seoul', ax: 382, ay: 214, tx: 285, ty: 158, anchor: 'end' },
  { slug: 'incheon', ax: 336, ay: 228, tx: 220, ty: 205, anchor: 'end' },
  { slug: 'sejong', ax: 430, ay: 408, tx: 322, ty: 340, anchor: 'end' },
  { slug: 'daejeon', ax: 450, ay: 453, tx: 372, ty: 500, anchor: 'end' },
  { slug: 'gwangju', ax: 361, ay: 686, tx: 258, ty: 700, anchor: 'end' },
  { slug: 'daegu', ax: 634, ay: 557, tx: 560, ty: 570, anchor: 'end' },
  { slug: 'ulsan', ax: 738, ay: 613, tx: 868, ty: 560, anchor: 'start' },
  { slug: 'busan', ax: 712, ay: 677, tx: 868, ty: 680, anchor: 'start' },
];

// Phone label layer: five largest areas only, name-only (no value), in a separate SVG group.
// Rendered at PHONE_FONT size; CSS shows/hides this group at ≤430 px.
const PHONE_LABELS = [
  { slug: 'gyeonggi', x: 444, y: 240, anchor: 'start' },
  { slug: 'gangwon',  x: 596, y: 150, anchor: 'middle' },
  { slug: 'gyeongnam', x: 590, y: 680, anchor: 'middle' },
  { slug: 'gyeongbuk', x: 648, y: 430, anchor: 'start' },
  { slug: 'jeonnam',  x: 320, y: 760, anchor: 'middle' },
];

const METRIC_LABEL = {
  population: 'population',
  density: 'population density',
  aged65: 'share aged 65 and over',
  grdpPerCapita: 'GRDP per capita',
  employmentRate: 'employment rate',
  netMigration: 'net migration',
};

// On phones the map shows one label: the selected area, placed at its own
// in-map anchor so it never collides with the other areas or the legend.
const SELECTION_LABELS = {
  seoul: { x: 382, y: 175, anchor: 'middle' },
  busan: { x: 712, y: 630, anchor: 'middle' },
  daegu: { x: 634, y: 510, anchor: 'middle' },
  incheon: { x: 280, y: 168, anchor: 'middle' },
  gwangju: { x: 361, y: 645, anchor: 'middle' },
  daejeon: { x: 450, y: 400, anchor: 'middle' },
  ulsan: { x: 738, y: 565, anchor: 'middle' },
  sejong: { x: 430, y: 360, anchor: 'middle' },
};
function selectionLabelFor(area) {
  return SELECTION_LABELS[area.slug] || { x: area.cx ?? 500, y: area.cy ?? 500, anchor: 'middle' };
}

let atlasIdentity = 0;

function rampForTheme() {
  return document.documentElement.dataset.theme === 'dark' ? atlasRamp.dark : atlasRamp.light;
}

function rankMap(areas, metric) {
  const ranked = [...areas].sort((left, right) => right[metric] - left[metric]);
  const ranks = new Map(ranked.map((area, index) => [area.slug, index + 1]));
  return ranks;
}

// Five readable classes over the observed range. The class edges are rounded
// to at most two decimal places so the legend reads at a glance.
function classesFor(areas, metric) {
  const values = areas.map((area) => area[metric]);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const step = (high - low) / 5;
  const edge = (value) => Math.round(value * 100) / 100;
  const edges = [1, 2, 3, 4].map((index) => edge(low + step * index));
  const bounds = [edge(low), ...edges, edge(high)];
  const classOf = (value) => {
    let index = 4;
    for (let i = 1; i < 5; i += 1) {
      if (value <= bounds[i]) { index = i - 1; break; }
    }
    return index;
  };
  return { bounds, classOf };
}

function legendRange(bounds, index, digits, unit) {
  const from = number(bounds[index], Math.min(digits, 2));
  const to = number(bounds[index + 1], Math.min(digits, 2));
  return index === 4 ? `${from} and over ${unit}` : `${from} to ${to} ${unit}`;
}

// Compact range text for a one-row legend, e.g. "0.4–3.1m". The last class is
// open-ended because the top bound is the observed maximum.
function legendShortRange(bounds, index, digits) {
  const compact = (value) => number(value, Math.min(digits, 2)).replace(/\.0+$/, '');
  return index === 4 ? `${compact(bounds[index])}+` : `${compact(bounds[index])}–${compact(bounds[index + 1])}`;
}

function labelMark(area, label, font, value, digits) {
  const { x, y, anchor } = label;
  return `<text class="atlas-label" data-label-for="${area.slug}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${font}">${escapeHtml(SHORT_NAME[area.slug] || area.name)}</text>` +
    `<text class="atlas-label-value" data-label-for="${area.slug}" x="${x}" y="${y + font + 3}" text-anchor="${anchor}" font-size="${font - 4}">${number(value, digits)}</text>`;
}

export function choropleth({ id, metric, unit, digits, year, areas, selected, labels = true, legend = 'ranges', onSelect }) {
  const identity = `atlas-${(atlasIdentity += 1)}`;
  const bySlug = new Map(areas.map((area) => [area.slug, area]));
  const drawn = koreaMap.provinces.filter((province) => bySlug.has(province.slug));
  const ranks = rankMap(areas, metric);
  const { bounds, classOf } = classesFor(areas, metric);
  const ramp = rampForTheme();
  const selectedSlug = selected && bySlug.has(selected) ? selected : null;
  const selectedArea = selectedSlug ? bySlug.get(selectedSlug) : null;
  const titleId = `${identity}-title`;
  const descId = `${identity}-desc`;

  const leaderLabels = SMALL_LABELS.filter((label) => bySlug.has(label.slug)).map((label) => {
    const area = bySlug.get(label.slug);
    const bend = `${(label.ax + label.tx) / 2},${(label.ay + label.ty) / 2}`;
    return `<g class="atlas-leader${label.slug === selectedSlug ? ' is-selected' : ''}" data-label-for="${label.slug}"><polyline class="atlas-leader-line" points="${label.ax},${label.ay} ${bend} ${label.tx},${label.ty}" aria-hidden="true"></polyline>` +
      labelMark(area, { x: label.tx, y: label.ty, anchor: label.anchor }, LEADER_FONT, area[metric], digits) + '</g>';
  }).join('');

  const inPlaceLabels = LARGE_LABELS.filter((label) => bySlug.has(label.slug)).map((label) => {
    const area = bySlug.get(label.slug);
    return `<g class="atlas-place-label${label.slug === selectedSlug ? ' is-selected' : ''}" data-label-for="${label.slug}">` +
      labelMark(area, label, LABEL_FONT, area[metric], digits) + '</g>';
  }).join('');

  // Phone-only label layer: 5 large named areas, name only, shown by CSS at ≤430 px
  const phoneLabelMarkup = PHONE_LABELS.filter((label) => bySlug.has(label.slug)).map((label) => {
    const area = bySlug.get(label.slug);
    return `<text class="atlas-label" data-label-for="${area.slug}" x="${label.x}" y="${label.y}" text-anchor="${label.anchor}" font-size="${PHONE_FONT}">${escapeHtml(SHORT_NAME[area.slug] || area.name)}</text>`;
  }).join('');

  const selectionOnly = !labels && selectedArea
    ? `<g class="atlas-selection-only">${labelMark(selectedArea, selectionLabelFor(selectedArea), LABEL_FONT, selectedArea[metric], digits)}</g>`
    : '';

  const paths = drawn.map((province) => {
    const area = bySlug.get(province.slug);
    const rank = ranks.get(province.slug);
    const isSelected = province.slug === selectedSlug;
    return `<g class="atlas-area${isSelected ? ' is-selected' : ''}" data-area-group="${province.slug}">` +
      `<path class="atlas-area-shape atlas-class-${classOf(area[metric])}" data-area="${province.slug}" d="${province.d}" tabindex="0" role="button"` +
      ` aria-label="${escapeHtml(area.name)} ${escapeHtml(area.korean)}: ${number(area[metric], digits)} ${escapeHtml(unit)} in ${year}, rank ${rank} of ${drawn.length}"` +
      ` aria-pressed="${isSelected ? 'true' : 'false'}" data-rank="${rank}"><title>${escapeHtml(area.name)} ${escapeHtml(area.korean)} — ${number(area[metric], digits)} ${escapeHtml(unit)} (${year}), rank ${rank} of ${drawn.length}</title></path>` +
      (isSelected && SMALLEST.includes(province.slug) ? `<circle class="atlas-selected-dot" cx="${province.cx}" cy="${province.cy}" r="9" aria-hidden="true"></circle>` : '') +
      `</g>`;
  }).join('');

  const showMajor = labels === true || labels === 'all' || labels === 'major';
  const showLeader = labels === true || labels === 'all';
  const labelsMarkup = showMajor
    ? `<g class="atlas-leader-layer">${showLeader ? leaderLabels : ''}</g><g class="atlas-label-layer">${inPlaceLabels}</g><g class="atlas-label-layer-phone" aria-hidden="true">${phoneLabelMarkup}</g>`
    : `${selectionOnly}<g class="atlas-label-layer-phone" aria-hidden="true">${phoneLabelMarkup}</g>`;

  const legendItems = ramp.map((fill, index) => {
    const text = legend === 'compact'
      ? legendShortRange(bounds, index, digits)
      : legendRange(bounds, index, digits, unit);
    return `<li class="atlas-legend-item"><span class="atlas-legend-swatch atlas-swatch-${index}" aria-hidden="true"></span><span>${escapeHtml(text)}</span></li>`;
  }).join('');

  return {
    markup: `<figure class="atlas-figure" id="${id}">
      <svg class="atlas-svg" viewBox="0 0 ${koreaMap.width} ${koreaMap.height}" preserveAspectRatio="xMidYMid meet" role="group" aria-labelledby="${titleId} ${descId}">
        <title id="${titleId}">${escapeHtml(unit)} by first-level area, ${year}</title>
        <desc id="${descId}">A choropleth of the 17 first-level areas. Values in ${escapeHtml(unit)}, ${year}. Each area is reachable with Tab and selectable with Enter.</desc>
        <g class="atlas-area-layer">${paths}</g>
        ${labelsMarkup}
      </svg>
      <ul class="atlas-legend${legend === 'compact' ? ' atlas-legend-compact' : ''}" aria-label="Legend, five classes, lowest to highest">
        ${legendItems}
      </ul>
      <div class="atlas-tooltip" role="status" aria-live="polite" hidden></div>
      <p class="atlas-pin-caption" role="status" aria-live="polite" aria-atomic="true"></p>
    </figure>`,
    wire() {
      const root = document.getElementById(id);
      if (!root) return;
      const svg = root.querySelector('.atlas-svg');
      const tooltip = root.querySelector('.atlas-tooltip');
      const pinCaption = root.querySelector('.atlas-pin-caption');
      const unitEscape = escapeHtml(unit);

      function showTooltip(areaEl) {
        const slug = areaEl.dataset.area;
        const area = bySlug.get(slug);
        if (!area) return;
        const rank = Number(areaEl.dataset.rank);
        const content = `<strong>${escapeHtml(area.name)} <span class="hangul">${escapeHtml(area.korean)}</span></strong>` +
          `<span>${number(area[metric], digits)} ${unitEscape} · ${year}</span><span>Rank ${rank} of ${drawn.length} by ${escapeHtml(METRIC_LABEL[metric] || metric)}</span>`;
        // Desktop/tablet: floating tooltip
        tooltip.hidden = false;
        tooltip.innerHTML = content;
        const frame = svg.closest('.atlas-figure').getBoundingClientRect();
        const shape = areaEl.getBoundingClientRect();
        const left = shape.left - frame.left + shape.width / 2;
        const top = shape.top - frame.top;
        tooltip.classList.toggle('is-below', top < 150);
        tooltip.style.left = `${Math.min(Math.max(left, 90), frame.width - 90)}px`;
        tooltip.style.top = `${top < 150 ? Math.min(top + shape.height + 12, frame.height - 8) : Math.max(top - 12, 8)}px`;
        // Phone: pin caption below map
        if (pinCaption) {
          pinCaption.textContent = `${area.name} · ${number(area[metric], digits)} ${unit} · Rank ${rank} of ${drawn.length}`;
        }
      }

      function hideTooltip() {
        tooltip.hidden = true;
        // keep pin caption visible until another area is touched
      }

      root.querySelectorAll('.atlas-area-shape').forEach((shape) => {
        shape.addEventListener('mouseenter', () => showTooltip(shape));
        shape.addEventListener('mouseleave', hideTooltip);
        shape.addEventListener('focus', () => showTooltip(shape));
        shape.addEventListener('blur', hideTooltip);
        shape.addEventListener('click', () => onSelect && onSelect(shape.dataset.area));
        shape.addEventListener('touchstart', (event) => {
          event.preventDefault();
          showTooltip(shape);
          onSelect && onSelect(shape.dataset.area);
        }, { passive: false });
        shape.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            showTooltip(shape);
            onSelect && onSelect(shape.dataset.area);
          }
        });
      });
      svg.addEventListener('mouseleave', hideTooltip);
    },
  };
}

export const atlasShortName = SHORT_NAME;
export const atlasSmallestAreas = SMALLEST;
