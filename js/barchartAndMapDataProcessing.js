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

    chocolate.forEach(d => {
        const [beanLat, beanLon] = d.bean_coordinates.split(',').map(parseFloat);
        const key = `${d.company_continent}-${d.country_of_bean_origin}`;
        // Integrated code from Chatgpt to remove duplicates 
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
    const groupedData = d3.rollups(
        chocolate,
        v => v.length,  // Count occurrences
        d => d.company_continent,  // First level: Group by company continent
        d => d.country_of_bean_origin  // Second level: Group by bean origin within each continent
    );

    const worldData = d3.rollups(
        chocolate,
        v => v.length, // Count occurrences
        d => d.country_of_bean_origin // Only group by bean origin (no continent)
    )
    .map(d => ({ country: d[0], count: d[1] })) // Convert into an array of objects
    .sort((a, b) => d3.descending(a.count, b.count)) // Sort by count descending
    .slice(0, topN); // Take the top 10

    const formattedData = groupedData.map(([continent, origins]) => ({
        continent: continent,
        beanOrigins: origins
            .map(([origin, count]) => ({ country: origin, count })) // Convert structure
            .sort((a, b) => d3.descending(a.count, b.count)) // Sort by count
            .slice(0, topN) // Take only the top N
    }));

    formattedData.push({
        continent: "World",
        beanOrigins: worldData
    });

    return formattedData;
}
