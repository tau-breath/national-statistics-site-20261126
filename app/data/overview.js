// A compact editorial extract, not a live statistical database. Counts are
// rounded to thousands where the series itself is published at that scale.
// The population module holds the full demographic and regional tables.
export const overview = {
  updated: '2026-11-26',
  extractBasis: 'A manually compiled, rounded editorial extract from named official releases.',
  vintages: [
    { label: 'Population estimate', year: 2025 },
    { label: 'Vital statistics', year: 2024 },
    { label: 'National accounts', year: 2025 },
    { label: 'Labour force', year: 2025 },
    { label: 'Price statistics', year: 2025 },
  ],
  headline: {
    title: 'A smaller, older Korea takes shape.',
    description: 'Resident population, 1970–2025. The 2020 figure uses the census basis; later observations are post-census estimates. Unit: million people.',
    labels: ['1970', '1980', '1990', '2000', '2010', '2020', '2025'],
    values: [32.2, 38.1, 42.9, 47.0, 49.4, 51.8, 51.7],
    source: 'Statistics Korea, Population and Housing Census; Population Estimates',
  },
  indicators: [
    {
      id: 'population', label: 'Resident population', korean: '주민등록인구', value: 51.68, display: '51.68',
      unit: 'million', year: 2025, changeValue: -0.1, changeUnit: '%', changeLabel: 'year on year',
      trend: [51.75, 51.81, 51.84, 51.82, 51.79, 51.71, 51.68], trendYears: [2019, 2020, 2021, 2022, 2023, 2024, 2025],
      route: '#/population', anchor: '#population-line', source: 'Statistics Korea, Population Estimates',
    },
    {
      id: 'births', label: 'Live births', korean: '출생아 수', value: 246.4, display: '246.4', unit: 'thousand',
      year: 2024, changeValue: 3.4, changeUnit: '%', changeLabel: 'year on year',
      trend: [272.4, 260.5, 249.5, 238.3, 246.4], trendYears: [2020, 2021, 2022, 2023, 2024],
      route: '#/population', anchor: '#births-deaths', source: 'Statistics Korea, Vital Statistics',
    },
    {
      id: 'fertility', label: 'Total fertility rate', korean: '합계출산율', value: 0.75, display: '0.75',
      unit: 'births per woman', year: 2024, changeValue: 0.08, changeUnit: '', changeLabel: 'from 0.67 in 2023',
      trend: [0.84, 0.78, 0.72, 0.67, 0.75], trendYears: [2020, 2021, 2022, 2023, 2024],
      route: '#/population', anchor: '#fertility-title', source: 'Statistics Korea, Vital Statistics',
    },
    {
      id: 'gdp', label: 'Nominal GDP', korean: '국내총생산', value: 2557.0, display: '2,557.0', unit: 'KRW trillion',
      year: 2025, changeValue: 5.4, changeUnit: '%', changeLabel: 'nominal, year on year',
      trend: [2061.9, 2158.7, 2360.9, 2424.6, 2557.0], trendYears: [2021, 2022, 2023, 2024, 2025],
      route: '#/economy', source: 'Bank of Korea, National Accounts',
    },
    {
      id: 'employment', label: 'Employment rate', korean: '고용률', value: 61.4, display: '61.4', unit: '%',
      year: 2025, changeValue: 0.2, changeUnit: ' pp', changeLabel: 'year on year',
      trend: [60.5, 60.9, 61.2, 61.2, 61.4], trendYears: [2021, 2022, 2023, 2024, 2025],
      route: '#/labour', source: 'Statistics Korea, Labour Force Survey',
    },
    {
      id: 'inflation', label: 'Consumer price inflation', korean: '소비자물가 상승률', value: 2.1, display: '2.1', unit: '%',
      year: 2025, changeValue: -0.3, changeUnit: ' pp', changeLabel: 'from 2.4% in 2024',
      trend: [2.5, 3.7, 3.6, 2.4, 2.1], trendYears: [2021, 2022, 2023, 2024, 2025],
      route: '#/living', source: 'Statistics Korea, Consumer Price Index',
    },
  ],
  releases: [
    { date: '2026-11-26', title: 'Population estimates: the 2025 baseline', detail: 'Resident population and age structure · 2025', route: '#/population' },
    { date: '2026-10-22', title: 'A modest rise in births', detail: 'Vital statistics · 2024', route: '#/population#births-deaths' },
    { date: '2026-09-18', title: 'Output, trade and household money', detail: 'National accounts and income · 2025', route: '#/economy' },
    { date: '2026-08-27', title: 'Prices, housing and the cost of living', detail: 'Prices, household debt and family life · 2025', route: '#/living' },
  ],
  themes: [
    { number: '01', name: 'Population', korean: '인구', detail: 'Age, births, fertility and the 17 areas', route: '#/population' },
    { number: '02', name: 'Economy', korean: '경제', detail: 'Output, trade and household income', route: '#/economy' },
    { number: '03', name: 'Labour', korean: '노동', detail: 'Work, wages and working hours', route: '#/labour' },
    { number: '04', name: 'Living', korean: '생활', detail: 'Prices, housing and family life', route: '#/living' },
    { number: '05', name: 'Regions', korean: '지역', detail: 'A field guide to provincial Korea', route: '#/regions' },
    { number: '06', name: 'Compare', korean: '비교', detail: 'Korea in international context', route: '#/compare' },
    { number: '07', name: 'Data', korean: '자료', detail: 'Search the indicator catalogue', route: '#/data' },
    { number: '08', name: 'About', korean: '소개', detail: 'Sources, definitions and method', route: '#/about' },
  ],
};
