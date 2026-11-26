// Regions desk extract. Population and density share the Population desk's
// 2025 estimate / 2024 density vintages. Other indicators are rounded official
// annual figures and carry their own reference year and source.
export const regions = {
  updated: '2026-11-26',
  sources: {
    population: 'Statistics Korea / KOSIS, Population Estimates',
    density: 'Statistics Korea / KOSIS, Population and Housing Census',
    aged65: 'Statistics Korea / KOSIS, Population Estimates, age 65 and over',
    grdpPerCapita: 'Statistics Korea / KOSIS, Regional Economic Accounts, gross regional domestic product',
    employmentRate: 'Statistics Korea / KOSIS, Labour Force Survey',
    netMigration: 'Statistics Korea / KOSIS, Population Movement Statistics',
  },
  referenceYears: { population: 2025, density: 2024, aged65: 2025, grdpPerCapita: 2024, employmentRate: 2025, netMigration: 2025 },
  indicators: [
    { key: 'population', label: 'Population', shortLabel: 'Population', unit: 'million people', digits: 3, valueHeader: 'Population' },
    { key: 'density', label: 'Population density', shortLabel: 'Density', unit: 'people per km²', digits: 0, valueHeader: 'Density' },
    { key: 'aged65', label: 'Share aged 65 and over', shortLabel: 'Aged 65+', unit: '%', digits: 1, valueHeader: 'Aged 65+' },
    { key: 'grdpPerCapita', label: 'GRDP per capita', shortLabel: 'GRDP per capita', unit: 'KRW million', digits: 1, valueHeader: 'GRDP per capita' },
    { key: 'employmentRate', label: 'Employment rate', shortLabel: 'Employment', unit: '%', digits: 1, valueHeader: 'Employment rate' },
    { key: 'netMigration', label: 'Net migration', shortLabel: 'Net migration', unit: 'thousand people', digits: 1, valueHeader: 'Net migration' },
  ],
  areas: [
    { slug: 'seoul', name: 'Seoul', korean: '서울특별시', romanisation: 'Seoul-teukbyeolsi', population: 9.440, density: 15460, aged65: 20.7, grdpPerCapita: 48.5, employmentRate: 61.4, netMigration: -28.4 },
    { slug: 'busan', name: 'Busan', korean: '부산광역시', romanisation: 'Busan-gwangyeoksi', population: 3.244, density: 4732, aged65: 25.1, grdpPerCapita: 43.8, employmentRate: 58.9, netMigration: 1.8 },
    { slug: 'daegu', name: 'Daegu', korean: '대구광역시', romanisation: 'Daegu-gwangyeoksi', population: 2.344, density: 2799, aged65: 25.6, grdpPerCapita: 35.9, employmentRate: 59.3, netMigration: -0.6 },
    { slug: 'incheon', name: 'Incheon', korean: '인천광역시', romanisation: 'Incheon-gwangyeoksi', population: 3.043, density: 3119, aged65: 17.9, grdpPerCapita: 47.6, employmentRate: 61.1, netMigration: 7.5 },
    { slug: 'gwangju', name: 'Gwangju', korean: '광주광역시', romanisation: 'Gwangju-gwangyeoksi', population: 1.423, density: 2929, aged65: 18.1, grdpPerCapita: 34.8, employmentRate: 58.5, netMigration: -2.5 },
    { slug: 'daejeon', name: 'Daejeon', korean: '대전광역시', romanisation: 'Daejeon-gwangyeoksi', population: 1.464, density: 2810, aged65: 19.4, grdpPerCapita: 41.5, employmentRate: 61.0, netMigration: -1.1 },
    { slug: 'ulsan', name: 'Ulsan', korean: '울산광역시', romanisation: 'Ulsan-gwangyeoksi', population: 1.104, density: 1081, aged65: 15.2, grdpPerCapita: 55.8, employmentRate: 63.2, netMigration: 1.4 },
    { slug: 'sejong', name: 'Sejong', korean: '세종특별자치도', romanisation: 'Sejong-teukbyeoljachisi', population: 0.394, density: 908, aged65: 13.2, grdpPerCapita: 42.9, employmentRate: 67.1, netMigration: 10.8 },
    { slug: 'gyeonggi', name: 'Gyeonggi', korean: '경기도', romanisation: 'Gyeonggi-do', population: 13.654, density: 1356, aged65: 17.3, grdpPerCapita: 43.2, employmentRate: 63.4, netMigration: 42.7 },
    { slug: 'gangwon', name: 'Gangwon', korean: '강원특별자치도', romanisation: 'Gangwon-teukbyeoljachido', population: 1.537, density: 91, aged65: 25.4, grdpPerCapita: 39.6, employmentRate: 58.6, netMigration: -1.8 },
    { slug: 'chungbuk', name: 'North Chungcheong', korean: '충청북도', romanisation: 'Chungcheongbuk-do', population: 1.588, density: 213, aged65: 25.1, grdpPerCapita: 36.4, employmentRate: 59.4, netMigration: -2.7 },
    { slug: 'chungnam', name: 'South Chungcheong', korean: '충청남도', romanisation: 'Chungcheongnam-do', population: 2.119, density: 240, aged65: 24.1, grdpPerCapita: 52.4, employmentRate: 61.2, netMigration: 4.2 },
    { slug: 'jeonbuk', name: 'North Jeolla', korean: '전북특별자치도', romanisation: 'Jeollabuk-do', population: 1.767, density: 272, aged65: 26.4, grdpPerCapita: 35.4, employmentRate: 59.8, netMigration: -3.1 },
    { slug: 'jeonnam', name: 'South Jeolla', korean: '전라남도', romanisation: 'Jeollanam-do', population: 1.793, density: 268, aged65: 27.2, grdpPerCapita: 31.8, employmentRate: 59.3, netMigration: -4.6 },
    { slug: 'gyeongbuk', name: 'North Gyeongsang', korean: '경상북도', romanisation: 'Gyeongsangbuk-do', population: 2.571, density: 148, aged65: 25.8, grdpPerCapita: 30.7, employmentRate: 58.9, netMigration: -4.2 },
    { slug: 'gyeongnam', name: 'South Gyeongsang', korean: '경상남도', romanisation: 'Gyeongsangnam-do', population: 3.275, density: 311, aged65: 24.4, grdpPerCapita: 34.1, employmentRate: 60.2, netMigration: -6.9 },
    { slug: 'jeju', name: 'Jeju', korean: '제주특별자치도', romanisation: 'Jeju-teukbyeoljachido', population: 0.682, density: 363, aged65: 21.5, grdpPerCapita: 38.7, employmentRate: 62.1, netMigration: -0.9 },
  ],
  method: 'Population is in millions and density in people per square kilometre. GRDP per capita is in million won at current prices. Employment rate covers people aged 15 and over. Net migration is total population change from movement into and out of each area, including movement from overseas.',
};
