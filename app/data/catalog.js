import { overview } from './overview.js';
import { population } from './population.js';
import { economy } from './economy.js';
import { labour } from './labour.js';
import { living } from './living.js';
import { regions } from './regions.js';
import { compare } from './compare.js';

function yearList(years) {
  if (!years.length) return '—';
  const groups = [];
  let start = years[0];
  let end = years[0];
  for (let index = 1; index <= years.length; index += 1) {
    const year = years[index];
    if (index < years.length && year === end + 1) {
      end = year;
    } else {
      groups.push(start === end ? String(start) : `${start}–${end}`);
      start = year;
      end = year;
    }
  }
  return groups.join(', ');
}

function indicator(id, name, theme, unit, years, source, page, anchor = '') {
  return { id, name, theme, unit, years, source, page, anchor };
}

const overviewYears = overview.indicators.flatMap((item) => item.trendYears);

export const catalogThemes = ['Population', 'Economy', 'Labour', 'Living', 'Regions', 'Compare'];

export const catalog = [
  indicator('population-resident', 'Resident population', 'Population', population.trend.unit, '1970–2025, selected years', population.trend.source, 'population', 'population-line'),
  indicator('population-births', 'Live births', 'Population', 'thousand people', yearList(population.vital.years), population.vital.source, 'population', 'births-deaths'),
  indicator('population-deaths', 'Deaths', 'Population', 'thousand people', yearList(population.vital.years), population.vital.source, 'population', 'births-deaths'),
  indicator('population-natural-change', 'Natural population change', 'Population', 'thousand people', yearList(population.vital.years), population.vital.source, 'population', 'births-deaths'),
  indicator('population-fertility', 'Total fertility rate', 'Population', population.fertility.unit, yearList(population.fertility.years), population.fertility.source, 'population', 'fertility-title'),
  indicator('population-aged65', 'Share aged 65 and over', 'Population', '%', yearList(population.ageing.years), population.ageing.source, 'population', 'age-title'),
  indicator('population-age-sex', 'Population by age and sex', 'Population', population.agePyramid.unit, '2015, 2020, 2025', population.agePyramid.source, 'population', 'age-title'),
  indicator('population-area', 'Population by first-level area', 'Population', 'million people', String(population.estimateYear), population.areas.source, 'population', 'areas-title'),
  indicator('population-density', 'Population density by first-level area', 'Population', 'people per km²', String(population.areas.densityYear), population.areas.source, 'population', 'areas-title'),

  indicator('economy-nominal-gdp', 'Nominal GDP', 'Economy', economy.gdp.unit, yearList(economy.gdp.years), economy.gdp.source, 'economy', 'gdp'),
  indicator('economy-real-growth', 'Real GDP growth', 'Economy', '%', yearList(economy.gdp.years), economy.gdp.source, 'economy', 'gdp'),
  indicator('economy-gdp-per-capita', 'GDP per capita', 'Economy', 'current USD', yearList(economy.gdp.years), economy.gdp.source, 'economy', 'per-capita-title'),
  indicator('economy-exports', 'Goods exports', 'Economy', economy.trade.unit, yearList(economy.trade.years), economy.trade.source, 'economy', 'trade-title'),
  indicator('economy-imports', 'Goods imports', 'Economy', economy.trade.unit, yearList(economy.trade.years), economy.trade.source, 'economy', 'trade-title'),
  indicator('economy-trade-balance', 'Goods trade balance', 'Economy', economy.trade.unit, yearList(economy.trade.years), economy.trade.source, 'economy', 'trade-title'),
  indicator('economy-industry', 'Gross value added by broad industry', 'Economy', economy.industry.unit, String(economy.industry.year), economy.industry.source, 'economy', 'industry-title'),
  indicator('economy-household-income', 'Average monthly household income', 'Economy', economy.household.unit, yearList(economy.household.years), economy.household.source, 'economy', 'household-title'),

  indicator('labour-employment-rate', 'Employment rate', 'Labour', labour.rates.unit, yearList(labour.rates.years), labour.rates.source, 'labour', 'labour-rates'),
  indicator('labour-unemployment-rate', 'Unemployment rate', 'Labour', labour.rates.unit, yearList(labour.rates.years), labour.rates.source, 'labour', 'labour-rates'),
  indicator('labour-youth-unemployment', 'Youth unemployment rate, ages 15–29', 'Labour', labour.youth.unit, yearList(labour.youth.years), labour.youth.source, 'labour', 'youth-title'),
  indicator('labour-industry', 'Employment by broad industry', 'Labour', labour.industry.unit, String(labour.industry.year), labour.industry.source, 'labour', 'industry-title'),
  indicator('labour-employment-gender', 'Employment rate by sex', 'Labour', '%', String(labour.gender.year), labour.gender.source, 'labour', 'gender-title'),
  indicator('labour-wages-gender', 'Monthly pay of regular workers by sex', 'Labour', labour.gender.wageUnit, String(labour.gender.year), labour.gender.source, 'labour', 'gender-title'),
  indicator('labour-hours-all', 'Average weekly hours, all workers', 'Labour', labour.hours.unit, yearList(labour.hours.years), labour.hours.source, 'labour', 'hours-title'),
  indicator('labour-hours-regular', 'Average weekly hours, regular workers', 'Labour', labour.hours.unit, yearList(labour.hours.years), labour.hours.source, 'labour', 'hours-title'),
  indicator('labour-hours-nonregular', 'Average weekly hours, non-regular workers', 'Labour', labour.hours.unit, yearList(labour.hours.years), labour.hours.source, 'labour', 'hours-title'),
  indicator('labour-nonregular-share', 'Non-regular share of wage workers', 'Labour', labour.nonRegular.unit, yearList(labour.nonRegular.years), labour.nonRegular.source, 'labour', 'non-regular-title'),

  indicator('living-cpi-all', 'Consumer price inflation, all items', 'Living', living.cpi.unit, yearList(living.cpi.years), living.cpi.source, 'living', 'prices'),
  indicator('living-cpi-food', 'Consumer price inflation, food', 'Living', living.cpi.unit, yearList(living.cpi.years), living.cpi.source, 'living', 'prices'),
  indicator('living-cpi-housing', 'Consumer price inflation, housing', 'Living', living.cpi.unit, yearList(living.cpi.years), living.cpi.source, 'living', 'prices'),
  indicator('living-cpi-utilities', 'Consumer price inflation, utilities', 'Living', living.cpi.unit, yearList(living.cpi.years), living.cpi.source, 'living', 'prices'),
  indicator('living-housing-sale', 'Housing sale price index', 'Living', living.housing.unit, yearList(living.housing.years), living.housing.source, 'living', 'housing-title'),
  indicator('living-housing-jeonse', 'Jeonse price index', 'Living', living.housing.unit, yearList(living.housing.years), living.housing.source, 'living', 'housing-title'),
  indicator('living-housing-rent', 'Monthly-rent index', 'Living', living.housing.unit, yearList(living.housing.years), living.housing.source, 'living', 'housing-title'),
  indicator('living-household-debt', 'Household debt as a share of GDP', 'Living', living.debt.unit, yearList(living.debt.years), living.debt.source, 'living', 'households-title'),
  indicator('living-household-size', 'Average household size', 'Living', living.households.size.unit, yearList(living.households.size.years), living.households.source, 'living', 'households-title'),
  indicator('living-household-composition', 'Household composition', 'Living', living.households.composition.unit, String(living.households.year), living.households.source, 'living', 'households-title'),
  indicator('living-marriages', 'Registered marriages', 'Living', living.family.unit, yearList(living.family.years), living.family.source, 'living', 'family-title'),
  indicator('living-divorces', 'Registered divorces', 'Living', living.family.unit, yearList(living.family.years), living.family.source, 'living', 'family-title'),
  indicator('living-life-expectancy', 'Life expectancy at birth by sex', 'Living', living.lifeExpectancy.unit, yearList(living.lifeExpectancy.years), living.lifeExpectancy.source, 'living', 'family-title'),

  indicator('regions-population', 'Population by first-level area', 'Regions', 'million people', String(regions.referenceYears.population), regions.sources.population, 'regions'),
  indicator('regions-density', 'Population density', 'Regions', 'people per km²', String(regions.referenceYears.density), regions.sources.density, 'regions'),
  indicator('regions-aged65', 'Share aged 65 and over', 'Regions', '%', String(regions.referenceYears.aged65), regions.sources.aged65, 'regions'),
  indicator('regions-grdp-per-capita', 'GRDP per capita', 'Regions', 'KRW million', String(regions.referenceYears.grdpPerCapita), regions.sources.grdpPerCapita, 'regions'),
  indicator('regions-employment', 'Employment rate by first-level area', 'Regions', '%', String(regions.referenceYears.employmentRate), regions.sources.employmentRate, 'regions'),
  indicator('regions-migration', 'Net migration by first-level area', 'Regions', 'thousand people', String(regions.referenceYears.netMigration), regions.sources.netMigration, 'regions'),

  ...Object.entries(compare.indicators).map(([key, item]) => indicator(
    `compare-${key}`,
    `${item.label}, international comparison`,
    'Compare',
    item.unit,
    yearList(compare.years),
    item.source,
    'compare',
    'international',
  )),
];

export const catalogSummary = {
  count: catalog.length,
  themes: catalogThemes.length,
  years: yearList([...new Set(overviewYears)].sort((a, b) => a - b)),
};
