// Code adapted from tutorial 2 and tutorial 6:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fmain.js%3A8%2C26
// Integrated code from chatgpt for data processing 
import { processChocolateData, getTopBeanOriginCountries } from './barchartAndMapDataProcessing.js';

Promise.all([
    d3.json('data/countries-50m.json'),
    d3.csv('data/processed_chocolate.csv'),
  ]).then(([map, chocolate]) => {
    // Data processing for map and barchart
    const companyBeanMap = processChocolateData(chocolate);
    const countryCounts = getTopBeanOriginCountries(chocolate);

    // Create the geo map
    const geoMap = new GeoMap({ parentElement: '#map'}, map, companyBeanMap);

    // Create bar chart 
    const barChart = new Barchart({ parentElement: '#vis' }, countryCounts);

    // filter
    document.getElementById('continent-select').addEventListener('change', (event) => {
        const selectedContinent = event.target.value;
        barChart.filterByContinent(selectedContinent);
        geoMap.filterByContinent(selectedContinent);
    });
  })
  .catch(error => console.error(error));
