// Presentation helpers only. Data modules own every value, year and source.
const cache = new Map();

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function number(value, digits = 0) {
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function percent(value, digits = 1, signed = false) {
  const formatted = number(value, digits);
  return `${signed && value > 0 ? '+' : ''}${formatted}%`;
}

export function change(value, unit = '%', digits = 1) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  const suffix = unit === ' pp' ? ' pp' : unit;
  return `${sign}${number(Math.abs(value), digits)}${suffix}`;
}

export function signedNatural(value) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${number(Math.abs(value))}`;
}

export function date(value, short = false) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: short ? 'short' : 'long', year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}

export function unitLabel(unit) {
  const labels = {
    'thousand people': 'thousand people',
    'people': 'people',
    '%': '%',
    'births per woman': 'births per woman',
    'years': 'years',
    'people per km²': 'people per km²',
    'KRW trillion': 'KRW trillion',
    'USD': 'US dollars',
    'index (2020=100)': 'index, 2020 = 100',
  };
  return labels[unit] ?? unit;
}

export function chartTick(value, compact = false) {
  if (compact && Math.abs(value) >= 1000) {
    return `${number(value / 1000, value % 1000 === 0 ? 0 : 1)}k`;
  }
  return number(value, Number.isInteger(value) ? 0 : 1);
}

export function html(strings, ...values) {
  const template = document.createElement('template');
  template.innerHTML = strings.reduce((result, part, index) => (
    result + part + (index < values.length ? String(values[index]) : '')
  ), '');
  return template.content;
}

export function replaceChildren(element, nodes) {
  element.replaceChildren(...(Array.isArray(nodes) ? nodes : [nodes]));
}

export function cached(key, factory) {
  if (!cache.has(key)) cache.set(key, factory());
  return cache.get(key);
}

export function sourceNote(source, detail = '') {
  const notes = Array.isArray(source) ? source : [source];
  return `<p class="source-note"><strong>Source:</strong> ${notes.map(escapeHtml).join('; ')}.${detail ? ` ${escapeHtml(detail)}` : ''}</p>`;
}

export function sortRows(rows, key, direction = 'asc') {
  return [...rows].sort((left, right) => {
    const a = left[key];
    const b = right[key];
    const comparison = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : String(a).localeCompare(String(b), 'en');
    return direction === 'asc' ? comparison : -comparison;
  });
}

export function sortableTable({ id, caption, columns, rows, initialKey, initialDirection = 'asc' }) {
  const state = { key: initialKey ?? columns[0].key, direction: initialDirection };
  const headingId = `${id}-caption`;
  const container = document.createElement('div');
  container.className = 'table-wrap';
  container.setAttribute('role', 'region');
  container.setAttribute('aria-labelledby', headingId);

  function draw() {
    const sorted = sortRows(rows, state.key, state.direction);
    const head = document.createElement('thead');
    const headRow = document.createElement('tr');
    for (const column of columns) {
      const th = document.createElement('th');
      th.scope = 'col';
      if (column.numeric) th.classList.add('numeric');
      if (column.key === state.key) {
        th.setAttribute('aria-sort', state.direction === 'asc' ? 'ascending' : 'descending');
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sort-button';
      button.innerHTML = `${escapeHtml(column.label)}<span class="sort-indicator" aria-hidden="true">${column.key === state.key ? (state.direction === 'asc' ? '↑' : '↓') : '↕'}</span>`;
      button.setAttribute('aria-label', `Sort by ${column.label}${column.key === state.key ? `, currently ${state.direction === 'asc' ? 'ascending' : 'descending'}` : ''}`);
      button.addEventListener('click', () => {
        state.direction = state.key === column.key && state.direction === 'asc' ? 'desc' : 'asc';
        state.key = column.key;
        draw();
        const nextButton = container.querySelector(`th:nth-child(${columns.indexOf(column) + 1}) button`);
        nextButton?.focus();
      });
      th.append(button);
      headRow.append(th);
    }
    head.append(headRow);

    const body = document.createElement('tbody');
    for (const row of sorted) {
      const tr = document.createElement('tr');
      for (const column of columns) {
        const cell = document.createElement(column.rowHeader ? 'th' : 'td');
        if (column.rowHeader) cell.scope = 'row';
        if (column.numeric) cell.classList.add('numeric');
        cell.innerHTML = column.render ? column.render(row[column.key], row) : escapeHtml(row[column.key]);
        tr.append(cell);
      }
      body.append(tr);
    }
    const table = document.createElement('table');
    table.className = 'data-table';
    const tableCaption = document.createElement('caption');
    tableCaption.id = headingId;
    tableCaption.textContent = caption;
    table.append(tableCaption, head, body);
    replaceChildren(container, table);
  }

  draw();
  return container;
}
