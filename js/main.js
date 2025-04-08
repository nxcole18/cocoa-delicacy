// Code structure adapted from tutorial 6 d3-symbol-map:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fjs%2Fmain.js
import { processChocolateData, getTopBeanOriginCountries } from './barchartAndMapDataProcessing.js';
let selectedFlavours = new Set();

Promise.all([
  d3.json('data/countries-50m.json'),
  d3.csv('data/chocolate.csv'),
]).then(([map, chocolate]) => {

  // Dashboard 1 -------------
  // Data processing for map and barchart
  const companyBeanMap = processChocolateData(chocolate);
  const continentCountryPair = getTopBeanOriginCountries(chocolate);

  // Create bar chart 
  const barChart = new Barchart({ parentElement: '#barchart' }, continentCountryPair);
  // Create the geo map
  // idea to pass in the barchart referenced ChatGPT
  const geoMap = new GeoMap({ parentElement: '#map' }, map, companyBeanMap, barChart);

  // Barchart+map filtering listener
  document.getElementById('continent-select').addEventListener('change', (event) => {
    const selectedContinent = event.target.value;
    barChart.filterByContinent(selectedContinent);
    geoMap.filterByContinent(selectedContinent);
  });

  // Dashboard 2 -------------

  // Creat circle packed chart
  const circlePackedChart = new CirclePackedChart({ parentElement: '#dashboard2' }, chocolate);

  // Dashboard 3 --------------

  // data processing
  // Convert columns to numerical values
  chocolate.forEach(d => {
    Object.keys(d).forEach(attr => {
      if (attr == 'cocoa_percent' || attr == 'number_of_ingredients'
        || attr == 'contains_beans' || attr == 'contains_sugar' || attr == 'contains_sweetener'
        || attr == 'contains_cocoa_butter' || attr == 'contains_vanilla' || attr == 'contains_salt' || attr == 'contains_lecithin') {
        // float or integer values for radar charts
        d[attr] = (d[attr] == 'NA') ? null : +d[attr];
      }
    });
  });

  // Take min and max averaged cocoa percents per flavour
  // Learned the group functionality at https://d3js.org/d3-array/group
  const flavourGroups = d3.group(chocolate, d => d.most_memorable_characteristic);
  var cocoaPercentPerFlavourGroup = [];
  flavourGroups.keys().forEach(flavour => {
    var p = d3.mean(flavourGroups.get(flavour).map(e => e.cocoa_percent));
    cocoaPercentPerFlavourGroup.push({ flavour: flavour, averagePercent: p });
  });

  const mincocoa = d3.min(cocoaPercentPerFlavourGroup, d => d.averagePercent);
  const maxcocoa = d3.max(cocoaPercentPerFlavourGroup, d => d.averagePercent);

  // Create radarCharts
  const radar1 = new RadarChart({ parentElement: '#radarchart1' }, chocolate, "sweet", mincocoa, maxcocoa);
  const radar2 = new RadarChart({ parentElement: '#radarchart2' }, chocolate, "muted", mincocoa, maxcocoa);
  const radar3 = new RadarChart({ parentElement: '#radarchart3' }, chocolate, "fruity", mincocoa, maxcocoa);

  // Create wordCloud
  // idea to pass in class objects referenced ChatGPT
  const wordCloud = new WordCloud({ parentElement: '#wordcloud' }, chocolate, [radar1, radar2, radar3]);
  const radarLegend = new RadarLegend({ parentElement: '#radarlegend' }, chocolate, mincocoa, maxcocoa);

})
  .catch(error => console.error(error));