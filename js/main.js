// Code adapted from tutorial 2 and tutorial 6:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fmain.js%3A8%2C26
// import { processChocolateData, getTopBeanOriginCountries } from './barchartAndMapDataProcessing.js';

Promise.all([
      //     d3.json('data/countries-50m.json'),
      d3.csv('data/chocolate.csv'),
]).then(([chocolate]) => {
      // Data processing for map and barchart
      //     const companyBeanMap = processChocolateData(chocolate);
      //     const originFrequency = getTopBeanOriginCountries(chocolate);

      //     // Create the geo map
      //     const geoMap = new GeoMap({ parentElement: '#map'}, map, companyBeanMap);

      //     // Create bar chart 
      //     const barChart = new Barchart({ parentElement: '#vis' }, originFrequency);

      //     // filter
      //     document.getElementById('continent-select').addEventListener('change', (event) => {
      //         const selectedContinent = event.target.value;
      //         barChart.filterByContinent(selectedContinent);
      //         geoMap.filterByContinent(selectedContinent);
      //     });

      // console.log(chocolate[0]);

      // Dashboard 3 --------------

      // data processing
      // Convert columns to numerical values
      // data.forEach(d => {
      //       Object.keys(d).forEach(attr => {
      //       if (attr == 'pcgdp') {
      //             // float values
      //             d[attr] = (d[attr] == 'NA') ? null : +d[attr]; // null or numerical values
      //       } else if (attr != 'country' && attr != 'leader' && attr != 'gender') {
      //             // integer values
      //             d[attr] = +d[attr]; // to numerical values
      //       }
      //       });
      // });
      // const db3Data = processDataForDB3(chocolate);


      // Create wordCloud
      const wordCloud = new WordCloud({ parentElement: '#wordcloud' }, chocolate);
      wordCloud.updateVis();

      // Create radarCharts
      const radar1 = new radarChart({ parentElement: '#radarchart1' }, chocolate);
      const radar2 = new radarChart({ parentElement: '#radarchart2' }, chocolate);
      const radar3 = new radarChart({ parentElement: '#radarchart3' }, chocolate);
      radar1.updateVis();
      radar2.updateVis();
      radar3.updateVis();

      // End of Dashboard 3 -------
}).catch(error => console.error(error));