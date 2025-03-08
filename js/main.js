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

    const seen = new Set();
    const companyBeanMap = [];
    const continentCenters = {
        "Africa": [20, 5],
        "Asia": [90, 45],
        "Europe": [20, 50],
        "North America": [-100, 50],
        "South America": [-60, -15],
        "Oceania": [135, -25]
    };
    chocolate.forEach(d => {
        // const [companyLat, companyLon] = d.company_coordinates.split(',').map(parseFloat);
        const [beanLat, beanLon] = d.bean_coordinates.split(',').map(parseFloat);
        
        const key = `${d.company_continent}-${d.country_of_bean_origin}`;
        
        if (!seen.has(key)) {
            seen.add(key);
            companyBeanMap.push({
                // companyLocation: d.company_location,
                companyContinent: d.company_continent,
                beanOrigin: d.country_of_bean_origin,
                source: continentCenters[d.company_continent], 
                target: [beanLon, beanLat]
            });
        }
    });

    console.log(companyBeanMap)
    
    // Create the geo map
    const geoMap = new GeoMap({ parentElement: '#map'}, map, companyBeanMap);
    document.getElementById('continent-select').addEventListener('change', (event) => {
        const selectedContinent = event.target.value;
        geoMap.filterByContinent(selectedContinent);
    });

    // Create bar chart 
    const barChart = new Barchart({ parentElement: '#vis' }, countryCounts);
  })
  .catch(error => console.error(error));
