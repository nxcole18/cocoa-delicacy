// Code adapted from tutorial 2 and tutorial 6:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fmain.js%3A8%2C26
// Integrated code from chatgpt for data processing 

Promise.all([
    d3.json('data/world-110m.json'),
    d3.csv('data/processed_chocolate.csv'),
  ]).then(([map, chocolate]) => {
    // Count occurrences of each country
    const countryCounts = d3.rollups(chocolate, v => v.length, d => d.country_of_bean_origin)
        .map(d => ({ country: d[0], count: d[1] }))
        .sort((a, b) => d3.descending(a.count, b.count))
        .slice(0, 10);  // Top 10 countries

    // Get company coords
    const companyCoords = chocolate
    // TODO: waiting for data preprocessing to exclude na rows 
    .filter(d => d.company_coordinates && d.company_coordinates !== '#N/A')
    .map(d => {
        const [lat, lon] = d.company_coordinates.split(',').map(coord => parseFloat(coord));
        return { company: d.company_location, lat, lon };  // Ensure lat and lon are separate
    });

    console.log(companyCoords);

    // Get bean coords
    const beanCoords = chocolate
    // TODO: waiting for data preprocessing to exclude na rows 
    .filter(d => d.bean_coordinates && d.bean_coordinates !== '#N/A')
    .map(d => {
        const [lat, lon] = d.bean_coordinates.split(',').map(coord => parseFloat(coord));
        return { origin: d.country_of_bean_origin, lat, lon };  // Ensure lat and lon are separate
    });
  
    // Create the geo map
    const geoMap = new GeoMap({ parentElement: '#map'}, map, companyCoords, beanCoords);

    // Create bar chart 
    const barChart = new Barchart({ parentElement: '#vis' }, countryCounts);
  })
  .catch(error => console.error(error));
