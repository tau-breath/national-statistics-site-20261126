// Economy desk extract. Figures are rounded editorial values from the named
// official releases; years and units belong to the series, not to the page.
export const economy = {
  updated: '2026-11-26',
  referenceYears: { accounts: 2025, trade: 2025, household: 2025, industry: 2025 },
  sources: {
    accounts: 'Bank of Korea, National Accounts',
    trade: 'Korea Customs Service, trade statistics',
    household: 'Statistics Korea, Household Income and Expenditure Survey',
  },
  gdp: {
    source: 'Bank of Korea, National Accounts (2025 preliminary annual estimates)',
    unit: 'KRW trillion',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    nominal: [1657.2, 1736.4, 1835.6, 1898.2, 1913.7, 1948.1, 2061.9, 2158.7, 2360.9, 2424.6, 2557.0],
    realGrowth: [2.8, 2.9, 3.2, 3.0, 2.2, -0.7, 4.6, 2.7, 1.4, 2.0, 1.0],
    perCapita: [28800, 29900, 31600, 33400, 31400, 31600, 34800, 32400, 33100, 36200, 36000],
    note: 'Nominal GDP is measured in current won. Real growth is the annual change in chain-linked volume, rounded to one decimal place. Per-capita GDP is rounded to the nearest US$100.',
  },
  trade: {
    source: 'Korea Customs Service, exports and imports by year (customs basis)',
    unit: 'USD billion',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    exports: [526.7, 495.4, 573.7, 604.9, 542.2, 512.5, 644.5, 683.6, 632.2, 683.8, 709.7],
    imports: [436.2, 406.6, 479.3, 535.2, 503.3, 467.6, 515.0, 731.2, 642.7, 647.3, 650.5],
    balance: [90.5, 88.8, 94.4, 69.7, 38.9, 44.9, 129.5, -47.6, -10.5, 36.5, 59.2],
    note: 'Goods only. Trade balance equals exports minus imports; it is not the national-accounts balance for goods and services.',
  },
  industry: {
    source: 'Bank of Korea, National Accounts, gross value added by broad industry (2025)',
    year: 2025,
    unit: '%',
    sectors: [
      { name: 'Agriculture, forestry & fishing', value: 1.5 },
      { name: 'Mining & manufacturing', value: 27.2 },
      { name: 'Construction', value: 4.6 },
      { name: 'Services', value: 60.0 },
      { name: 'Taxes less subsidies on products', value: 6.7 },
    ],
    note: 'Shares of gross value added at basic prices, including taxes less subsidies on products so the broad groups sum to 100%.',
  },
  household: {
    source: 'Statistics Korea, Household Income and Expenditure Survey (2025)',
    unit: 'KRW million',
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    values: [4.5, 4.4, 4.7, 4.9, 5.0, 5.2, 5.4, 5.5, 5.6, 5.8, 6.0],
    note: 'Average monthly household income for all households, in current won. Figures are rounded to KRW 0.1 million; they are not inflation-adjusted.',
  },
};
