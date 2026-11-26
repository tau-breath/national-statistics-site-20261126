// Small, dependency-free SVG chart grammar. Each figure is one responsive SVG
// plus the exact same values in a native table. Focus/hover reads never mutate data.
import { escapeHtml, number, unitLabel } from './format.js';

const WIDTH = 900;
const HEIGHT = 450;
const MARGIN = { top: 34, right: 30, bottom: 68, left: 82 };
const PLOT = {
  x: MARGIN.left,
  y: MARGIN.top,
  width: WIDTH - MARGIN.left - MARGIN.right,
  height: HEIGHT - MARGIN.top - MARGIN.bottom,
};

function domain(values, zero = true) {
  const finite = values.filter(Number.isFinite);
  let low = Math.min(...finite);
  let high = Math.max(...finite);
  if (zero) {
    low = Math.min(0, low);
    high = Math.max(0, high);
  }
  if (low === high) high = low + 1;
  const span = high - low;
  const roughStep = span / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalized = roughStep / magnitude;
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10) * magnitude;
  return {
    low: Math.floor(low / step) * step,
    high: Math.ceil(high / step) * step,
    step,
  };
}

function ticks(scale) {
  const result = [];
  for (let value = scale.low; value <= scale.high + scale.step / 10; value += scale.step) {
    result.push(Number(value.toFixed(10)));
  }
  return result;
}

function xScale(labels, index) {
  const denominator = Math.max(1, labels.length - 1);
  return PLOT.x + (labels.length === 1 ? PLOT.width / 2 : index / denominator * PLOT.width);
}

function yScale(scale) {
  return (value) => PLOT.y + PLOT.height - (value - scale.low) / (scale.high - scale.low) * PLOT.height;
}

let chartIdentity = 0;

function chartAccessibleIds() {
  chartIdentity += 1;
  return { title: `chart-title-${chartIdentity}`, description: `chart-description-${chartIdentity}` };
}

function svgStart(accessible, text, description, height = HEIGHT, width = WIDTH) {
  return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${accessible.title} ${accessible.description}" preserveAspectRatio="xMidYMid meet"><title id="${accessible.title}">${escapeHtml(text)}</title><desc id="${accessible.description}">${escapeHtml(description)}</desc>`;
}

function yAxis(scale, label, compact = false) {
  return ticks(scale).map((tick) => {
    const y = yScale(scale)(tick);
    return `<line class="grid-line" x1="${PLOT.x}" y1="${y}" x2="${PLOT.x + PLOT.width}" y2="${y}"></line><text class="tick-label" x="${PLOT.x - 12}" y="${y + 4}" text-anchor="end">${number(tick, Number.isInteger(tick) ? 0 : 1)}</text>`;
  }).join('') + `<text class="axis-title" x="18" y="${PLOT.y + PLOT.height / 2}" text-anchor="middle" transform="rotate(-90 18 ${PLOT.y + PLOT.height / 2})">${escapeHtml(label)}</text>`;
}

function xAxis(labels) {
  const stride = Math.max(1, Math.ceil(labels.length / (WIDTH < 600 ? 6 : 10)));
  return `<line class="axis-line" x1="${PLOT.x}" y1="${PLOT.y + PLOT.height}" x2="${PLOT.x + PLOT.width}" y2="${PLOT.y + PLOT.height}"></line>` + labels.map((label, index) => (
    index % stride === 0 || index === labels.length - 1
      ? `<text class="tick-label" x="${xScale(labels, index)}" y="${PLOT.y + PLOT.height + 28}" text-anchor="middle">${escapeHtml(label)}</text>`
      : ''
  )).join('');
}

function legend(names) {
  return `<ul class="chart-legend">${names.map((name, index) => `<li><span class="legend-line ${index ? 'secondary' : ''} series-${index}" aria-hidden="true"></span>${escapeHtml(name)}</li>`).join('')}</ul>`;
}

function squareLegend(names) {
  return `<ul class="chart-legend">${names.map((name, index) => `<li><span class="legend-square ${index ? 'comparison' : ''}" aria-hidden="true"></span>${escapeHtml(name)}</li>`).join('')}</ul>`;
}

function chartTable(headers, rows, caption) {
  return `<div class="chart-table-wrap" role="region" aria-label="${escapeHtml(caption)} data" tabindex="0"><table class="data-table"><caption>${escapeHtml(caption)}</caption><thead><tr>${headers.map((header, index) => `<th scope="col" class="${index ? 'numeric' : ''}">${escapeHtml(header)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr><th scope="row">${escapeHtml(row[0])}</th>${row.slice(1).map((cell) => `<td class="numeric">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function chartShell({ id, title, description, toolbar, chart, table, help = 'Use Tab to reach each data point. Its value also appears in the table view.' }) {
  return `<section class="chart-block" id="${id}" data-chart="${id}"><div class="chart-toolbar"><div>${toolbar}</div><div class="segmented" role="group" aria-label="Chart or table view"><button type="button" data-view="chart" aria-pressed="true">Chart</button><button type="button" data-view="table" aria-pressed="false">Table</button></div></div><div class="chart-frame" data-panel="chart">${chart}<p class="chart-help">${escapeHtml(help)}</p><div class="chart-tooltip" role="status" aria-live="polite" hidden></div></div><div data-panel="table" hidden>${table}</div></section>`;
}

function wireChart(root) {
  const chart = root.matches('[data-chart]') ? root : root.querySelector('[data-chart]');
  const frame = chart.querySelector('.chart-frame');
  const tooltip = chart.querySelector('.chart-tooltip');
  const points = [...chart.querySelectorAll('[data-tip-label][data-tip-value]')];

  function show(point) {
    const frameBox = frame.getBoundingClientRect();
    const pointBox = point.getBoundingClientRect();
    tooltip.innerHTML = `<strong>${escapeHtml(point.dataset.tipLabel)}</strong><span>${escapeHtml(point.dataset.tipValue)}</span>`;
    tooltip.hidden = false;
    const left = pointBox.left - frameBox.left + frame.scrollLeft + pointBox.width / 2;
    const top = pointBox.top - frameBox.top - tooltip.offsetHeight - 10;
    tooltip.style.left = `${Math.max(2, Math.min(left - tooltip.offsetWidth / 2, frame.clientWidth - tooltip.offsetWidth - 2))}px`;
    tooltip.style.top = `${Math.max(0, top)}px`;
  }
  function hide() { tooltip.hidden = true; }

  for (const point of points) {
    point.addEventListener('focus', () => show(point));
    point.addEventListener('blur', hide);
    point.addEventListener('pointerenter', () => show(point));
    point.addEventListener('pointerleave', hide);
  }
  for (const button of chart.querySelectorAll('[data-view]')) {
    button.addEventListener('click', () => {
      const view = button.dataset.view;
      chart.querySelectorAll('[data-view]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      chart.querySelectorAll('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== view; });
      hide();
    });
  }
}

export function lineChart({ id, title, description, labels, series, unit, area = false, zero = true, compactTicks = false, toolbar = '' }) {
  const accessible = chartAccessibleIds();
  const scale = domain(series.flatMap((item) => item.values), zero);
  let graph = svgStart(accessible, title.text, description.text) + yAxis(scale, unitLabel(unit), compactTicks) + xAxis(labels);
  if (area && series[0]) {
    const points = series[0].values.map((value, index) => `${xScale(labels, index)},${yScale(scale)(value)}`).join(' ');
    graph += `<polygon class="data-area" points="${xScale(labels, 0)},${PLOT.y + PLOT.height} ${points} ${xScale(labels, labels.length - 1)},${PLOT.y + PLOT.height}"></polygon>`;
  }
  series.forEach((item, seriesIndex) => {
    const points = item.values.map((value, index) => `${xScale(labels, index)},${yScale(scale)(value)}`).join(' ');
    graph += `<polyline class="data-line ${seriesIndex ? 'secondary' : ''} series-${seriesIndex}" data-series-index="${seriesIndex}" points="${points}"></polyline>`;
    item.values.forEach((value, index) => {
      const label = `${labels[index]} · ${item.name}`;
      const tipValue = `${number(value, Number.isInteger(value) ? 0 : 1)} ${unit}`;
      graph += `<circle class="point ${seriesIndex ? 'secondary' : ''} series-${seriesIndex}" data-series-index="${seriesIndex}" cx="${xScale(labels, index)}" cy="${yScale(scale)(value)}" r="3.5" aria-hidden="true"></circle><circle class="focus-target" tabindex="0" role="img" aria-label="${escapeHtml(label)}: ${escapeHtml(tipValue)}" data-tip-label="${escapeHtml(label)}" data-tip-value="${escapeHtml(tipValue)}" data-series-index="${seriesIndex}" cx="${xScale(labels, index)}" cy="${yScale(scale)(value)}" r="11"></circle>`;
    });
  });
  graph += '</svg>';
  const rows = labels.map((label, index) => [label, ...series.map((item) => `${number(item.values[index], Number.isInteger(item.values[index]) ? 0 : 1)} ${unit}`)]);
  return { markup: chartShell({ id, title: title.text, description: description.text, toolbar: toolbar + legend(series.map((item) => item.name)), chart: graph, table: chartTable(['Year', ...series.map((item) => item.name)], rows, `${title.text} (${unit})`) }), wire: () => wireChart(document.getElementById(id)) };
}

export function groupedBars({ id, title, description, labels, series, unit, zero = true, toolbar = '' }) {
  const accessible = chartAccessibleIds();
  const scale = domain(series.flatMap((item) => item.values), zero);
  let graph = svgStart(accessible, title.text, description.text) + yAxis(scale, unitLabel(unit));
  const groupWidth = PLOT.width / labels.length;
  const barWidth = Math.min(42, groupWidth / (series.length + 1));
  const baseline = yScale(scale)(0);
  graph += `<line class="axis-line" x1="${PLOT.x}" y1="${baseline}" x2="${PLOT.x + PLOT.width}" y2="${baseline}"></line>`;
  labels.forEach((label, index) => {
    const groupStart = PLOT.x + groupWidth * index + (groupWidth - barWidth * series.length) / 2;
    series.forEach((item, seriesIndex) => {
      const value = item.values[index];
      const x = groupStart + seriesIndex * barWidth;
      const y = Math.min(yScale(scale)(value), baseline);
      const height = Math.max(1, Math.abs(yScale(scale)(value) - baseline));
      const tipLabel = `${label} · ${item.name}`;
      const tipValue = `${number(value, Number.isInteger(value) ? 0 : 1)} ${unit}`;
      graph += `<rect class="${seriesIndex ? 'bar-comparison' : 'bar-primary'}" x="${x}" y="${y}" width="${barWidth}" height="${height}" aria-hidden="true"></rect><rect class="focus-target" tabindex="0" role="img" aria-label="${escapeHtml(tipLabel)}: ${escapeHtml(tipValue)}" data-tip-label="${escapeHtml(tipLabel)}" data-tip-value="${escapeHtml(tipValue)}" x="${x}" y="${y}" width="${barWidth}" height="${height}"></rect>`;
    });
    graph += `<text class="tick-label" x="${PLOT.x + groupWidth * (index + .5)}" y="${PLOT.y + PLOT.height + 28}" text-anchor="middle">${escapeHtml(label)}</text>`;
  });
  graph += '</svg>';
  const rows = labels.map((label, index) => [label, ...series.map((item) => `${number(item.values[index], Number.isInteger(item.values[index]) ? 0 : 1)} ${unit}`)]);
  return { markup: chartShell({ id, title: title.text, description: description.text, toolbar: toolbar + squareLegend(series.map((item) => item.name)), chart: graph, table: chartTable(['Year', ...series.map((item) => item.name)], rows, `${title.text} (${unit})`) }), wire: () => wireChart(document.getElementById(id)) };
}

export function populationPyramid({ id, title, description, rows, comparison, latestYear, comparisonYear, unit }) {
  const accessible = chartAccessibleIds();
  const width = 900;
  const height = 620;
  const centre = width / 2;
  const left = 95;
  const right = 95;
  const top = 46;
  const bottom = 62;
  const halfWidth = centre - left - 45;
  const plotHeight = height - top - bottom;
  const maximum = Math.ceil(Math.max(...rows.flatMap((row) => [row.male, row.female]), ...comparison.flatMap((row) => [row.male, row.female]), 500) / 500) * 500;
  const comparisonByAge = new Map(comparison.map((row) => [row.age, row]));
  const x = (value, side) => side === 'male' ? centre - value / maximum * halfWidth : centre + value / maximum * halfWidth;
  let graph = svgStart(accessible, title.text, description.text, height, width);
  for (let tick = 0; tick <= maximum; tick += maximum / 4) {
    const leftX = x(tick, 'male');
    const rightX = x(tick, 'female');
    graph += `<line class="grid-line" x1="${leftX}" y1="${top}" x2="${leftX}" y2="${top + plotHeight}"></line><line class="grid-line" x1="${rightX}" y1="${top}" x2="${rightX}" y2="${top + plotHeight}"></line><text class="tick-label" x="${leftX}" y="${height - 32}" text-anchor="middle">${number(tick)}</text><text class="tick-label" x="${rightX}" y="${height - 32}" text-anchor="middle">${number(tick)}</text>`;
  }
  graph += `<line class="axis-line" x1="${centre}" y1="${top}" x2="${centre}" y2="${top + plotHeight}"></line><text class="axis-title" x="${left}" y="${top + plotHeight / 2}" text-anchor="middle" transform="rotate(-90 ${left} ${top + plotHeight / 2})">${escapeHtml(unitLabel(unit))}</text><text class="axis-title" x="${centre}" y="20" text-anchor="middle">← Men · ${latestYear} / ${comparisonYear} → Women</text>`;
  const pitch = plotHeight / rows.length;
  rows.forEach((row, index) => {
    const old = comparisonByAge.get(row.age);
    const y = top + index * pitch + 3;
    const barHeight = Math.max(7, pitch - 7);
    const tipLabel = `${row.age} years`;
    const tipValue = `${number(row.male)} men; ${number(row.female)} women (${latestYear}). ${comparisonYear}: ${number(old.male)} men; ${number(old.female)} women. ${unit}`;
    for (const { value, oldValue, side } of [
      { value: row.male, oldValue: old.male, side: 'male' },
      { value: row.female, oldValue: old.female, side: 'female' },
    ]) {
      const oldX = x(oldValue, side);
      const latestX = x(value, side);
      graph += `<rect class="bar-comparison" x="${Math.min(oldX, centre)}" y="${y}" width="${Math.abs(centre - oldX)}" height="${barHeight}"></rect><rect class="bar-primary" x="${Math.min(latestX, centre)}" y="${y + 3}" width="${Math.abs(centre - latestX)}" height="${Math.max(1, barHeight - 6)}"></rect>`;
    }
    graph += `<rect class="focus-target" tabindex="0" role="img" aria-label="${escapeHtml(tipLabel)}: ${escapeHtml(tipValue)}" data-tip-label="${escapeHtml(tipLabel)}" data-tip-value="${escapeHtml(tipValue)}" x="${left}" y="${y - 3}" width="${width - left - right}" height="${barHeight + 6}"></rect>`;
  });
  graph += '</svg>';
  const tableRows = rows.map((row) => {
    const old = comparisonByAge.get(row.age);
    return [row.age, number(row.male), number(row.female), number(old.male), number(old.female)];
  });
  const toolbar = `<ul class="pyramid-gender-key"><li><span class="legend-square" aria-hidden="true"></span>${latestYear}</li><li><span class="legend-square comparison" aria-hidden="true"></span>${comparisonYear}</li></ul>`;
  return {
    markup: chartShell({
      id,
      title: title.text,
      description: description.text,
      toolbar,
      chart: graph,
      table: chartTable(['Age', `Men ${latestYear}`, `Women ${latestYear}`, `Men ${comparisonYear}`, `Women ${comparisonYear}`], tableRows, `${title.text} (${unit})`),
      help: 'Use Tab to reach each age group. The same values appear in the table view.',
    }),
    wire: () => wireChart(document.getElementById(id)),
  };
}

export function sparkline(values, label) {
  const width = 180;
  const height = 60;
  const low = Math.min(...values);
  const high = Math.max(...values);
  const scaleLow = low === high ? low - .5 : low;
  const scaleHigh = high === low ? high + .5 : high;
  const x = (index) => 3 + index / Math.max(1, values.length - 1) * (width - 6);
  const y = (value) => height - 5 - (value - scaleLow) / (scaleHigh - scaleLow) * (height - 10);
  const points = values.map((value, index) => `${x(index)},${y(value)}`).join(' ');
  const final = values.length - 1;
  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(label)}: ${values.map((value) => number(value, Number.isInteger(value) ? 0 : 1)).join(', ')}"><path d="M${x(0)},${height - 3} L${points.replaceAll(' ', ' L')} L${x(final)},${height - 3} Z" fill="currentColor" opacity=".08"></path><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></polyline><circle cx="${x(final)}" cy="${y(values[final])}" r="3" fill="currentColor"></circle></svg>`;
}

export function wireCharts(root) {
  root.querySelectorAll('[data-chart]').forEach(wireChart);
}

export function horizontalBars({ id, title, description, items, unit, digits = 1, nameHeader = 'Name', valueHeader = 'Value', toolbar = '' }) {
  const accessible = chartAccessibleIds();
  if (!items.length || !items.every((item) => Number.isFinite(item.value))) {
    throw new Error('horizontalBars requires at least one item with a finite value');
  }
  const width = 900;
  const left = 250;
  const right = 86;
  const top = 30;
  const bottom = 62;
  const height = Math.max(450, top + bottom + items.length * 40);
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const scale = domain(items.map((item) => item.value), true);
  const x = (value) => left + (value - scale.low) / (scale.high - scale.low) * plotWidth;
  const pitch = plotHeight / items.length;
  const barHeight = Math.min(24, pitch * .6);
  let graph = svgStart(accessible, title.text, description.text, height, width);
  for (const tick of ticks(scale)) {
    const tickX = x(tick);
    graph += `<line class="grid-line" x1="${tickX}" y1="${top}" x2="${tickX}" y2="${top + plotHeight}"></line><text class="tick-label" x="${tickX}" y="${height - 34}" text-anchor="middle">${number(tick, Number.isInteger(tick) ? 0 : digits)}</text>`;
  }
  graph += `<line class="axis-line" x1="${x(0)}" y1="${top}" x2="${x(0)}" y2="${top + plotHeight}"></line><text class="axis-title" x="${left + plotWidth / 2}" y="${height - 8}" text-anchor="middle">${escapeHtml(unitLabel(unit))}</text>`;
  items.forEach((item, index) => {
    const label = item.label ?? item.name;
    const valueX = x(item.value);
    const baseline = x(0);
    const y = top + index * pitch + (pitch - barHeight) / 2;
    const barX = Math.min(baseline, valueX);
    const barWidth = Math.max(1, Math.abs(baseline - valueX));
    const tipLabel = item.name;
    const tipValue = `${number(item.value, digits)} ${unit}`;
    const valueLabelX = item.value >= 0 ? Math.min(width - 68, barX + barWidth + 8) : Math.max(left + 8, barX - 8);
    graph += `<text class="tick-label horizontal-bar-label" x="${left - 12}" y="${y + barHeight / 2 + 4}" text-anchor="end">${escapeHtml(label)}</text><rect class="bar-primary" x="${barX}" y="${y}" width="${barWidth}" height="${barHeight}"></rect><text class="tick-label horizontal-bar-value" x="${valueLabelX}" y="${y + barHeight / 2 + 4}" text-anchor="${item.value >= 0 ? 'start' : 'end'}">${number(item.value, digits)}</text><rect class="focus-target" tabindex="0" role="img" aria-label="${escapeHtml(tipLabel)}: ${escapeHtml(tipValue)}" data-tip-label="${escapeHtml(tipLabel)}" data-tip-value="${escapeHtml(tipValue)}" x="0" y="${y - 3}" width="${width}" height="${barHeight + 6}"></rect>`;
  });
  graph += '</svg>';
  const rows = items.map((item) => [item.label ?? item.name, number(item.value, digits)]);
  return {
    markup: chartShell({
      id,
      title: title.text,
      description: description.text,
      toolbar,
      chart: graph,
      table: chartTable([nameHeader, `${valueHeader} (${unit})`], rows, `${title.text} (${unit})`),
      help: 'Use Tab to reach each bar. Its exact value also appears in the table view.',
    }),
    wire: () => wireChart(document.getElementById(id)),
  };
}
export function scatterPlot({ id, title, description, points, xAxis, yAxis, toolbar = '' }) {
  const accessible = chartAccessibleIds();
  if (!points.length || !points.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y))) {
    throw new Error('scatterPlot requires points with finite x and y values');
  }
  const width = 900;
  const height = 560;
  const margin = { left: 86, right: 34, top: 36, bottom: 78 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const xScaleValue = domain(points.map((point) => point.x), false);
  const yScaleValue = domain(points.map((point) => point.y), false);
  const x = (value) => margin.left + (value - xScaleValue.low) / (xScaleValue.high - xScaleValue.low) * plotWidth;
  const y = (value) => margin.top + plotHeight - (value - yScaleValue.low) / (yScaleValue.high - yScaleValue.low) * plotHeight;
  let graph = svgStart(accessible, title.text, description.text, height, width);
  for (const tick of ticks(yScaleValue)) {
    graph += `<line class="grid-line" x1="${margin.left}" y1="${y(tick)}" x2="${margin.left + plotWidth}" y2="${y(tick)}"></line><text class="tick-label" x="${margin.left - 12}" y="${y(tick) + 4}" text-anchor="end">${number(tick, Number.isInteger(tick) ? 0 : yAxis.digits)}</text>`;
  }
  for (const tick of ticks(xScaleValue)) {
    graph += `<line class="grid-line" x1="${x(tick)}" y1="${margin.top}" x2="${x(tick)}" y2="${margin.top + plotHeight}"></line><text class="tick-label" x="${x(tick)}" y="${margin.top + plotHeight + 24}" text-anchor="middle">${number(tick, Number.isInteger(tick) ? 0 : xAxis.digits)}</text>`;
  }
  graph += `<line class="axis-line" x1="${margin.left}" y1="${margin.top + plotHeight}" x2="${margin.left + plotWidth}" y2="${margin.top + plotHeight}"></line><line class="axis-line" x1="${margin.left}" y1="${margin.top}" x2="${margin.left}" y2="${margin.top + plotHeight}"></line><text class="axis-title" x="${margin.left + plotWidth / 2}" y="${height - 14}" text-anchor="middle">${escapeHtml(xAxis.label)} · ${escapeHtml(xAxis.unit)}</text><text class="axis-title" x="${-(margin.top + plotHeight / 2)}" y="20" text-anchor="middle" transform="rotate(-90)">${escapeHtml(yAxis.label)} · ${escapeHtml(yAxis.unit)}</text>`;
  points.forEach((point) => {
    const tipValue = `${xAxis.label}: ${number(point.x, xAxis.digits)} ${xAxis.unit} · ${yAxis.label}: ${number(point.y, yAxis.digits)} ${yAxis.unit}`;
    graph += `<circle class="scatter-point" cx="${x(point.x)}" cy="${y(point.y)}" r="7" aria-hidden="true"></circle><circle class="focus-target" tabindex="0" role="img" aria-label="${escapeHtml(point.name)}: ${escapeHtml(tipValue)}" data-tip-label="${escapeHtml(point.name)}" data-tip-value="${escapeHtml(tipValue)}" cx="${x(point.x)}" cy="${y(point.y)}" r="13"></circle>`;
  });
  graph += '</svg>';
  const rows = points.map((point) => [point.name, `${number(point.x, xAxis.digits)} ${xAxis.unit}`, `${number(point.y, yAxis.digits)} ${yAxis.unit}`]);
  return {
    markup: chartShell({
      id,
      title: title.text,
      description: description.text,
      toolbar,
      chart: graph,
      table: chartTable(['Area', `${xAxis.label} (${xAxis.unit})`, `${yAxis.label} (${yAxis.unit})`], rows, `${title.text}`),
      help: 'Use Tab to reach each area. Hover or focus a point to hear its name and both values.',
    }),
    wire: () => wireChart(document.getElementById(id)),
  };
}

export function donut({ id, title, description, items, unit = '%', toolbar = '' }) {
  const accessible = chartAccessibleIds();
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (!items.length || !items.every((item) => Number.isFinite(item.value) && item.value >= 0) || total <= 0) {
    throw new Error('donut requires non-negative values with a positive total');
  }
  const width = 900;
  const height = 450;
  const cx = 205;
  const cy = 225;
  const outer = 150;
  const inner = 88;
  const point = (radius, angle) => {
    const radians = (angle - 90) * Math.PI / 180;
    return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)];
  };
  let angle = 0;
  let graph = svgStart(accessible, title.text, description.text, height, width);
  items.forEach((item, index) => {
    const start = angle;
    angle += item.value / total * 360;
    const end = angle;
    const large = end - start > 180 ? 1 : 0;
    const [outerStartX, outerStartY] = point(outer, start);
    const [outerEndX, outerEndY] = point(outer, end);
    const [innerEndX, innerEndY] = point(inner, end);
    const [innerStartX, innerStartY] = point(inner, start);
    const path = `M${outerStartX} ${outerStartY} A${outer} ${outer} 0 ${large} 1 ${outerEndX} ${outerEndY} L${innerEndX} ${innerEndY} A${inner} ${inner} 0 ${large} 0 ${innerStartX} ${innerStartY} Z`;
    const share = number(item.value / total * 100, 1);
    const tipLabel = item.name;
    const tipValue = `${share}% ${unit}`;
    graph += `<path class="donut-segment donut-segment-${index}" d="${path}"></path><path class="focus-target" tabindex="0" role="img" aria-label="${escapeHtml(tipLabel)}: ${escapeHtml(tipValue)}" data-tip-label="${escapeHtml(tipLabel)}" data-tip-value="${escapeHtml(tipValue)}" d="${path}"></path>`;
  });
  graph += `<text class="donut-total" x="${cx}" y="${cy - 2}" text-anchor="middle">${number(total, 1)}${escapeHtml(unit)}</text><text class="donut-total-label" x="${cx}" y="${cy + 24}" text-anchor="middle">total share</text></svg>`;
  const legend = `<ul class="chart-legend">${items.map((item, index) => `<li><span class="legend-square donut-key-${index}" aria-hidden="true"></span>${escapeHtml(item.name)}</li>`).join('')}</ul>`;
  const rows = items.map((item) => [item.name, `${number(item.value, 1)}${unit}`]);
  return {
    markup: chartShell({
      id,
      title: title.text,
      description: description.text,
      toolbar: toolbar + legend,
      chart: graph,
      table: chartTable(['Industry', `Share (${unit})`], rows, `${title.text} (${unit})`),
      help: 'Use Tab to reach each industry. Its share also appears in the table view.',
    }),
    wire: () => wireChart(document.getElementById(id)),
  };
}
export function scatter() { throw new Error('scatter is not part of this release'); }
