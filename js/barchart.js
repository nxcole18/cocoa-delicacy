// Code adapted from tutorial 2 and P1
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fbarchart.js%3A1%2C1-123%2C2
class Barchart {

    /**
     * Class constructor with basic chart configuration
     * @param {Object}
     * @param {Array}
     */
    constructor(_config, _data) {
        this.config = {
          parentElement: _config.parentElement,
          containerWidth: 400,
          containerHeight: 300,
          margin: {top: 50, right: 50, bottom: 50, left: 100},
        }
        this.data = _data;
        this.initVis();
      }

    /**
     * Initialize chart setup: scales, axes, and SVG container
     */
    initVis() {
        let vis = this;

        vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
        vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

        // Initialize scales
        vis.xScale = d3.scaleLinear().range([0, vis.width]);
        vis.yScale = d3.scaleBand().range([0, vis.height]).paddingInner(0.15);

        // Initialize axes
        vis.xAxis = d3.axisBottom(vis.xScale).ticks(6).tickSizeOuter(0);
        vis.yAxis = d3.axisLeft(vis.yScale).tickSizeOuter(0);

        // Define size of SVG drawing area
        vis.svg = d3.select(vis.config.parentElement).append('svg')
            .attr('width', vis.config.containerWidth)
            .attr('height', vis.config.containerHeight);

        // Chart area group
        vis.chart = vis.svg.append('g')
            .attr('transform', `translate(${vis.config.margin.left},${vis.config.margin.top})`);

        // Append axes groups
        vis.xAxisG = vis.chart.append('g')
            .attr('class', 'axis x-axis')
            .attr('transform', `translate(0,${vis.height})`);
        vis.yAxisG = vis.chart.append('g')
            .attr('class', 'axis y-axis');

        // Append axis titles
        vis.chart.append('text')
        .attr('class', 'x-axis-title')
        .attr('x', vis.width - 35)
        .attr('y', vis.height + 30)
        .style('text-anchor', 'start')
        .text('Count')
        .style('font-size', '14px')
        .style('font-weight', 'bold');

        vis.chart.append('text')
        .attr('class', 'y-axis-title')
        .attr('x', -45)
        .attr('y', -5)
        .style('text-anchor', 'start')
        .text('Bean Origin')
        .style('font-size', '16px')
        .style('font-weight', 'bold');

        // Append chart title
        vis.chart.append('text')
        .attr('class', 'chart-title')
        .attr('x', 20)
        .attr('y', -30)
        .style('text-anchor', 'start')
        .text('Popularity of Bean Origins by Company Region')
        .style('font-size', '16px')
        .style('font-weight', 'bold');

        vis.updateVis();
    }

    /**
     * Prepare and update data before rendering the chart
     */
    updateVis() {
        let vis = this;

        // Define scales based on data
        vis.xValue = d => d.count;
        vis.yValue = d => d.country;

        // Update scales' domains
        vis.xScale.domain([0, d3.max(vis.data, vis.xValue)]);
        vis.yScale.domain(vis.data.map(vis.yValue));

        // Render chart and filter UI
        vis.renderVis();
        // vis.renderFilter();
    }

    filterByContinent(continent) {
        let vis = this;
        console.log(continent);
        vis.renderVis();
      }

    /**
     * Render bar chart visualization
     */
    renderVis() {
        let vis = this;

        // Bind data to bars
        const bars = vis.chart.selectAll('.bar')
            .data(vis.data, d => d.country);

        const barsEnter = bars.enter()
            .append('rect')
            .attr('class', 'bar')
            .attr('x', 0)
            .attr('y', d => vis.yScale(d.country))
            .attr('width', d => vis.xScale(d.count))
            .attr('height', vis.yScale.bandwidth())
            .attr('fill', 'steelblue');

        bars.merge(barsEnter)
            .transition()
            .duration(1000)
            .attr('width', d => vis.xScale(d.count));

        bars.exit().remove();

        // Update axes
        vis.xAxisG.call(vis.xAxis);
        vis.yAxisG.call(vis.yAxis);
    }

    // /**
    //  * Render interactive filter buttons below the chart
    //  */
    // renderFilter() {
    //     let vis = this;

    //     // Append filter container
    //     vis.filterContainer = vis.svg.append('g')
    //     .attr('class', 'filter-container')
    //     .attr('transform', `translate(${vis.config.margin.left + 100}, ${vis.config.containerHeight - vis.config.margin.bottom + 30})`);

    //     // Remove any existing filter buttons to avoid duplicates
    //     vis.filterContainer.selectAll('.filter-button').remove();

    //     // Code integrated from chatgpt for the dropdown
    //     // Create the dropdown menu
    //     const dropdown = vis.filterContainer.append('foreignObject')
    //     .attr('width', 200)
    //     .attr('height', 60)
    //     .append('xhtml:select')
    //     .attr('class', 'continent-dropdown')
    //     .style('cursor', 'pointer');

    //     // Add a default option
    //     dropdown.append('option')
    //         .attr('value', '')
    //         .text('World');

    //     const continents = ["Aisa", "North America", "Oceania", "South America", "Africa", "Europe"]
    //     continents.forEach(continent => {
    //         dropdown.append('option')
    //             .attr('value', continent)
    //             .text(continent);
    //     });

    //     // Log out selected continent for now
    //     dropdown.on('change', function() {
    //         const selectedContinent = d3.select(this).property('value');
    //         console.log('You selected', selectedContinent);
    //     });
    // }

}
