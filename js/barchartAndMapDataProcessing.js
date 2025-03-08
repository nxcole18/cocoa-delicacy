export function processChocolateData(chocolate) {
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

    // Add continent information to the country features
    // const mapWithContinent = topojson.feature(map, map.objects.countries).features.map(country => {
    //     // Get the continent of the country using continentMap
    //     const continent = continentMap[country.properties.name];
    //     // Add a new property 'continent' to country.properties
    //     country.properties.continent = continent ? continent : "Unknown";  // Default to "Unknown" if no continent is found
    //     return country;
    // });

    chocolate.forEach(d => {
        const [beanLat, beanLon] = d.bean_coordinates.split(',').map(parseFloat);
        const key = `${d.company_continent}-${d.country_of_bean_origin}`;

        if (!seen.has(key)) {
            seen.add(key);
            companyBeanMap.push({
                companyContinent: d.company_continent,
                beanOrigin: d.country_of_bean_origin,
                source: continentCenters[d.company_continent], 
                target: [beanLon, beanLat]
            });
        }
    });

    return companyBeanMap;
}

export function getTopBeanOriginCountries(chocolate, topN = 10) {
    // code partially adapted from chatgpt
    return d3.rollups(chocolate, v => v.length, d => d.country_of_bean_origin)
        .map(d => ({ country: d[0], count: d[1] }))
        .sort((a, b) => d3.descending(a.count, b.count))
        .slice(0, topN);
}
