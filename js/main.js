// Code adapted from tutorial 2 and tutorial 6:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fmain.js%3A8%2C26
import { processChocolateData, getTopBeanOriginCountries } from './barchartAndMapDataProcessing.js';

Promise.all([
  d3.json('data/countries-50m.json'),
  d3.csv('data/chocolate.csv'),
]).then(([map, chocolate]) => {

  // Dashboard 1 -------------
  // Data processing for map and barchart
  const companyBeanMap = processChocolateData(chocolate);
  const originFrequency = getTopBeanOriginCountries(chocolate);

  // Create the geo map
  const geoMap = new GeoMap({ parentElement: '#map' }, map, companyBeanMap);

  // Create bar chart 
  const barChart = new Barchart({ parentElement: '#barchart' }, originFrequency);

  // filter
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
  // https://d3js.org/d3-array/group
  const flavourGroups = d3.group(chocolate, d => d.most_memorable_characteristic);
  var cocoaPercentPerFlavourGroup = [];
  flavourGroups.keys().forEach(flavour => {
    var p = d3.mean(flavourGroups.get(flavour).map(e => e.cocoa_percent));
    cocoaPercentPerFlavourGroup.push({ flavour: flavour, averagePercent: p });
  });
  const mincocoa = d3.min(cocoaPercentPerFlavourGroup, d => d.averagePercent);
  const maxcocoa = d3.max(cocoaPercentPerFlavourGroup, d => d.averagePercent);

  // Create radarCharts
  // const radar1 = new radarChart({ parentElement: '#radarchart1' }, chocolate.filter(d => d.most_memorable_characteristic == "sweet"), "sweet", mincocoa, maxcocoa);
  // const radar2 = new radarChart({ parentElement: '#radarchart2' }, chocolate.filter(d => d.most_memorable_characteristic == "spicy"), "spicy", mincocoa, maxcocoa);
  // const radar3 = new radarChart({ parentElement: '#radarchart3' }, chocolate.filter(d => d.most_memorable_characteristic == "fruity"), "fruity", mincocoa, maxcocoa);
  // Create radarCharts
  const radar1 = new radarChart({ parentElement: '#radarchart1' }, chocolate, "sweet", mincocoa, maxcocoa);
  const radar2 = new radarChart({ parentElement: '#radarchart2' }, chocolate, "spicy", mincocoa, maxcocoa);
  const radar3 = new radarChart({ parentElement: '#radarchart3' }, chocolate, "fruity", mincocoa, maxcocoa);

  // Create wordCloud
  const wordCloud = new WordCloud({ parentElement: '#wordcloud' }, chocolate, [radar1, radar2, radar3]);
})
  .catch(error => console.error(error));