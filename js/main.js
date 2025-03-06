// Code adapted from tutorial 2 and tutorial 6:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fmain.js%3A8%2C26
// Integrated code from chatgpt for data processing 

Promise.all([
    d3.json('data/world-110m.json'),
    d3.csv('data/world_wonders.csv'),
    d3.csv('data/raw_chocolate.csv'),
  ]).then(([map, wonders, chocolate]) => {
    // Count occurrences of each country
    const countryCounts = d3.rollups(chocolate, v => v.length, d => d.country_of_bean_origin)
        .map(d => ({ country: d[0], count: d[1] }))
        .sort((a, b) => d3.descending(a.count, b.count))
        .slice(0, 10);  // Top 10 countries

    wonders.forEach(d => {
      d.visitors = +d.visitors;
    })
  
    // Create the geo map
    const geoMap = new GeoMap({ parentElement: '#map'}, map, wonders);

    // Create bar chart 
    const barChart = new Barchart({ parentElement: '#vis' }, countryCounts);
  })
  .catch(error => console.error(error));
