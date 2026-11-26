// International comparison extract. Selected benchmark years are joined by
// straight lines; intervening years are not implied. Latest reference: 2024.
export const compare = {
  updated: '2026-11-26',
  referenceYear: 2024,
  sources: {
    world: 'World Bank, World Development Indicators',
    oecd: 'OECD, economic and social indicators',
  },
  countries: ['Korea', 'Japan', 'Germany', 'United States', 'OECD average'],
  years: [2000, 2005, 2010, 2015, 2020, 2021, 2022, 2023, 2024],
  indicators: {
    population: {
      label: 'Population',
      unit: 'million people',
      digits: 1,
      source: 'World Bank, population estimates; OECD average from OECD statistics (2024)',
      values: {
        Korea: [47.0, 48.8, 49.4, 50.7, 51.8, 51.7, 51.7, 51.7, 51.7],
        Japan: [126.8, 128.1, 128.1, 127.0, 126.1, 125.4, 125.1, 124.5, 124.0],
        Germany: [82.2, 82.4, 81.8, 81.2, 83.2, 83.2, 84.0, 84.5, 84.7],
        'United States': [282.2, 295.5, 309.3, 320.6, 331.5, 332.4, 333.3, 334.9, 336.7],
        'OECD average': [1131, 1240, 1353, 1418, 1381, 1387, 1394, 1401, 1409],
      },
    },
    gdpPerCapita: {
      label: 'GDP per capita',
      unit: 'current USD',
      digits: 1,
      source: 'World Bank, GDP per capita in current US dollars; OECD average from OECD national accounts (2024)',
      values: {
        Korea: [12.3, 19.4, 23.1, 28.7, 31.6, 34.8, 32.4, 33.1, 36.0],
        Japan: [38.9, 34.5, 44.5, 34.5, 40.1, 39.9, 33.8, 33.8, 32.5],
        Germany: [24.0, 34.3, 42.5, 42.3, 47.9, 51.5, 48.7, 54.3, 55.5],
        'United States': [37.4, 44.9, 48.5, 56.8, 63.0, 70.2, 76.4, 82.8, 85.8],
        'OECD average': [26.0, 37.5, 41.8, 40.2, 40.6, 46.8, 49.2, 54.9, 58.0],
      },
    },
    fertility: {
      label: 'Total fertility rate',
      unit: 'births per woman',
      digits: 2,
      source: 'World Bank, total fertility rate; OECD average from OECD family database (2024)',
      values: {
        Korea: [1.48, 1.09, 1.23, 1.24, 0.84, 0.81, 0.78, 0.72, 0.75],
        Japan: [1.37, 1.26, 1.39, 1.45, 1.33, 1.30, 1.26, 1.20, 1.15],
        Germany: [1.38, 1.34, 1.39, 1.50, 1.53, 1.58, 1.46, 1.35, 1.35],
        'United States': [2.06, 2.06, 1.93, 1.84, 1.64, 1.66, 1.66, 1.62, 1.62],
        'OECD average': [1.60, 1.60, 1.70, 1.70, 1.60, 1.60, 1.60, 1.50, 1.50],
      },
    },
    lifeExpectancy: {
      label: 'Life expectancy at birth',
      unit: 'years',
      digits: 1,
      source: 'World Bank, life expectancy at birth; OECD average from OECD health statistics (2024)',
      values: {
        Korea: [76.0, 79.1, 81.4, 82.1, 83.5, 83.5, 83.6, 84.0, 84.4],
        Japan: [81.1, 82.1, 82.8, 83.7, 84.7, 84.5, 84.0, 84.0, 84.0],
        Germany: [78.0, 79.7, 80.1, 80.9, 81.1, 80.9, 80.6, 81.2, 81.4],
        'United States': [76.8, 77.6, 78.5, 78.7, 77.0, 76.4, 77.5, 78.4, 79.0],
        'OECD average': [77.6, 79.2, 80.1, 80.8, 80.8, 80.2, 79.8, 81.0, 81.7],
      },
    },
    unemployment: {
      label: 'Unemployment rate',
      unit: '%',
      digits: 1,
      source: 'World Bank, ILO-estimated unemployment; OECD average from OECD labour force statistics (2024)',
      values: {
        Korea: [4.4, 3.7, 3.7, 3.6, 4.0, 3.8, 3.3, 2.7, 2.7],
        Japan: [4.7, 4.4, 5.1, 3.6, 2.8, 2.8, 2.6, 2.6, 2.5],
        Germany: [8.0, 11.2, 7.1, 4.6, 3.8, 3.6, 3.1, 3.3, 3.4],
        'United States': [4.0, 5.1, 9.6, 5.3, 8.1, 5.4, 3.6, 3.6, 4.0],
        'OECD average': [6.6, 6.6, 8.4, 6.3, 7.5, 6.2, 5.2, 4.8, 4.9],
      },
    },
    oldAgeDependency: {
      label: 'Old-age dependency ratio',
      unit: '% of working-age population',
      digits: 1,
      source: 'World Bank, age dependency ratio, old; OECD average from OECD population statistics (2024)',
      values: {
        Korea: [10.5, 14.4, 17.2, 20.2, 25.6, 27.0, 28.9, 30.7, 32.5],
        Japan: [27.8, 31.0, 36.1, 42.8, 48.4, 49.1, 50.5, 51.5, 52.3],
        Germany: [23.7, 30.3, 32.4, 34.8, 37.4, 38.4, 39.5, 40.5, 41.2],
        'United States': [18.6, 19.0, 21.0, 24.2, 27.1, 28.2, 29.5, 30.7, 31.5],
        'OECD average': [22.2, 24.6, 26.4, 29.2, 31.6, 32.8, 34.3, 35.8, 36.9],
      },
    },
  },
  method: 'Figures are rounded editorial extracts from the named international series. OECD averages are shown as a benchmark series, not as a simple arithmetic mean of the four countries shown.',
};
