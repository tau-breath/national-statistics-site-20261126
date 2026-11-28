import { sourceNote } from '../format.js';

const definitions = [
  ['Resident population', 'People resident in Korea, whether citizens or foreign nationals. The 2025 figure is a population estimate; the 2020 comparison uses the census basis.'],
  ['Total fertility rate', 'The number of births a woman would have if the age-specific fertility rates of a given year persisted throughout her reproductive life.'],
  ['Employment rate', 'The employed share of the economically active population. The labour desk uses people aged 15 and over.'],
  ['Unemployment rate', 'The unemployed share of the economically active population. It is not the share of all people without a job.'],
  ['Old-age dependency ratio', 'People aged 65 and over as a percentage of the working-age population, conventionally ages 15–64. It is an age-structure measure, not a measure of actual financial dependency.'],
  ['Jeonse', 'A Korean rental arrangement in which the tenant pays a large refundable deposit instead of monthly rent. The jeonse index tracks deposit-price change, not the cash deposit required.'],
  ['Consumer price index (CPI)', 'An index of prices paid by consumers. Here, inflation is the annual-average percentage change in the relevant CPI, not an index level.'],
  ['GRDP', 'Gross regional domestic product: the regional equivalent of GDP, measuring the value of production generated within an area. Per-capita GRDP is not household income.'],
  ['Net migration', 'The balance of people moving into and out of an area, including moves within Korea and from overseas. A negative value means more people left than arrived.'],
  ['Life expectancy at birth', 'A period life-table measure of expected years of life if the mortality rates of the reference year persisted throughout life.'],
  ['Nominal and real GDP', 'Nominal GDP uses current prices. Real GDP growth removes price change to describe the change in output volume.'],
  ['Household debt to GDP', 'Household and non-profit-serving-household credit liabilities as a percentage of annual GDP. It is a stock-to-flow comparison, not the debt service paid by households.'],
];

const accessibilityNotes = [
  'The site uses semantic landmarks, one main heading per desk, descriptive link text and native form labels.',
  'A skip link reaches the main content. Navigation, controls, table sort buttons and chart points work from a keyboard, with visible focus indicators.',
  'Every chart has a table view. Scatter and bar points expose the area or year and its value through focusable labels and live tooltips.',
  'Control changes are announced through polite status regions. Tables retain captions, scoped headers and an explicit scroll region when a narrow screen needs horizontal scrolling.',
  'Light and dark themes use system fonts and high-contrast text. No information is conveyed by colour alone, and the layout reflows without page-level horizontal overflow on a phone.',
];

export async function render(main) {
  main.innerHTML = `
    <div class="page">
      <header class="page-header">
        <div class="container page-header-grid">
          <div><p class="eyebrow">About this desk · 소개</p><h1 class="page-title">About</h1><p class="page-intro">NURI is an independent, static editorial extract of public statistics about the Republic of Korea. It is not the official portal, and it does not replace the source tables.</p></div>
          <aside class="page-meta"><span class="eyebrow">Publication</span><strong>Independent extract · 26 November 2026</strong>No live feeds · no account · no tracking</aside>
        </div>
      </header>

      <section class="container section" id="sources" aria-labelledby="sources-title">
        <div class="section-heading"><div><p class="eyebrow">01 · Source register</p><h2 class="section-title" id="sources-title">Who publishes what</h2><p class="section-deck">Each figure keeps its own reference year, unit and named source. These are the five source families behind the desk.</p></div><span class="as-of">2024–2025 latest figures</span></div>
        <dl class="source-register">
          <div><dt>Statistics Korea / KOSIS</dt><dd>Resident population and age structure (2025); births, deaths, marriages, divorces and fertility (2024); labour force and prices (2025); life tables (2024); household composition (2025); regional GRDP per capita (2024).</dd></div>
          <div><dt>Bank of Korea</dt><dd>National accounts, nominal and per-capita GDP and real growth (2025 preliminary annual estimates); household credit and the household-debt-to-GDP ratio (2025 estimate).</dd></div>
          <div><dt>Korea Customs Service</dt><dd>Annual goods exports, imports and customs-basis trade balance (2015–2025).</dd></div>
          <div><dt>OECD</dt><dd>OECD-average benchmarks for population, output, fertility, longevity, labour and ageing (selected years 2000–2024; latest 2024).</dd></div>
          <div><dt>World Bank</dt><dd>Korea, Japan, Germany and United States comparison series from World Development Indicators (selected years 2000–2024; latest 2024).</dd></div>
        </dl>
        ${sourceNote('The official publications listed above, as compiled in this editorial extract', 'Source names are given for traceability; NURI does not host or modify the publishers’ databases.')}
      </section>

      <section class="container section" id="method" aria-labelledby="method-title">
        <div class="section-heading"><div><p class="eyebrow">02 · Method</p><h2 class="section-title" id="method-title">How the extract was compiled</h2><p class="section-deck">A small, auditable snapshot is more useful here than a large unlabelled spreadsheet.</p></div></div>
        <div class="about-two-column">
          <ol class="method-list">
            <li><strong>Select the measure.</strong> Series were chosen to cover population, economy, work, everyday life, regional differences and international context.</li>
            <li><strong>Preserve the vintage.</strong> The reference year travels with the figure. Census, estimate, preliminary and period-life-table figures are not silently treated as the same kind of observation.</li>
            <li><strong>Round for reading.</strong> Values are rounded editorial extracts. Rates usually keep one decimal place, fertility two, and regional population three. Totals can differ slightly from source tables because components were rounded.</li>
            <li><strong>Join selected years.</strong> A line between observations is a visual guide. It does not imply a value for an unshown year, particularly where census years and annual estimates alternate.</li>
            <li><strong>Keep the comparison honest.</strong> The OECD-average line is a benchmark series, not a simple mean of the four countries shown. Current-dollar GDP moves with exchange rates as well as production.</li>
            <li><strong>Draw the atlas from boundary data.</strong> The region map is inline SVG built from generalised KOSTAT province boundaries (2013), projected for latitude and simplified for screen display, then shaded in five classes of the chosen measure. No map image, tile service or chart library is loaded.</li>
          </ol>
          <aside class="method-caveat"><p class="eyebrow">What the figures are</p><h3 class="section-title">A reading aid</h3><p>NURI is a static, independently compiled editorial extract. It has no live connection to KOSIS, the Bank of Korea, OECD or World Bank systems.</p><p class="section-deck">It is not an official statistical release, a complete database or a basis for legal, medical or financial decisions. Consult the named publisher for revisions, detailed definitions and the full table.</p></aside>
        </div>
      </section>

      <section class="container section" id="definitions" aria-labelledby="definitions-title">
        <div class="section-heading"><div><p class="eyebrow">03 · Definitions</p><h2 class="section-title" id="definitions-title">The terms behind the numbers</h2><p class="section-deck">Short definitions for the measures used most often across the desks.</p></div></div>
        <dl class="definition-list">${definitions.map(([term, detail]) => `<div><dt>${term}</dt><dd>${detail}</dd></div>`).join('')}</dl>
      </section>

      <section class="container section" id="licence" aria-labelledby="licence-title">
        <div class="section-heading"><div><p class="eyebrow">04 · Licence</p><h2 class="section-title" id="licence-title">MIT for this project</h2></div></div>
        <div class="licence-note"><p>The NURI site code and original editorial text are released under the MIT License. The full terms are in the repository’s <code>LICENSE</code> file.</p><p>Underlying statistical figures remain the work of their named publishers. Attribution describes their provenance; it does not imply endorsement, sponsorship or transfer of ownership of those publications.</p></div>
      </section>

      <section class="container section" id="accessibility" aria-labelledby="accessibility-title">
        <div class="section-heading"><div><p class="eyebrow">05 · Accessibility</p><h2 class="section-title" id="accessibility-title">Designed to be read more than one way</h2><p class="section-deck">Charts are not the only route to a value. Keyboard operation, semantic tables and text alternatives are part of the page structure.</p></div></div>
        <ul class="accessibility-list">${accessibilityNotes.map((note) => `<li>${note}</li>`).join('')}</ul>
      </section>

      <section class="container section onward-section" aria-label="Continue reading">
        <div class="section-heading"><div><p class="eyebrow">Continue reading</p><h2 class="section-title">Return to the figures</h2></div></div>
        <div class="onward-links">
          <a href="#/overview"><span class="eyebrow">Overview</span><strong>Start with the headlines</strong><span>The six key indicators →</span></a>
          <a href="#/data"><span class="eyebrow">Data</span><strong>Search every indicator</strong><span>Filter and export the catalogue →</span></a>
          <a href="#/compare"><span class="eyebrow">Compare</span><strong>See Korea in context</strong><span>International and regional views →</span></a>
        </div>
      </section>
    </div>`;
}
