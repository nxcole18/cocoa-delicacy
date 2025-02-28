// Code adapted from tutorial 2:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fmain.js%3A8%2C26
// Integrated code from chatgpt for data processing 
d3.csv('data/raw_chocolate.csv').then(data => {
    // Count occurrences of each country
    const countryCounts = d3.rollups(data, v => v.length, d => d.country_of_bean_origin)
        .map(d => ({ country: d[0], count: d[1] }))
        .sort((a, b) => d3.descending(a.count, b.count))
        .slice(0, 10);  // Top 10 countries

    // Create bar chart instance
    const barChart = new Barchart({ parentElement: '#barchart' }, countryCounts);
    barChart.updateVis();
});
