// Code structure adapted from tutorial 2 d3-static-barchart:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fbarchart.js%3A1%2C1-123%2C2

// Enter-update-exit pattern references Tutorial 3: 
// https://github.com/UBC-InfoVis/447-materials/tree/25Jan/tutorials/3_D3_Tutorial_Datajoin#enter-update-exit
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
          containerHeight: 350,
          margin: {top: 50, right: 50, bottom: 40, left: 105},
          tooltipPadding: 10
        }
        this.data = _data;
        // Default data
        this.filteredData = _data.find(d => d.continent === "World").beanOrigins;
        this.initVis();
      }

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
            .attr('x', vis.width - 200)
            .attr('y', vis.height + 30)
            .style('text-anchor', 'start')
            .text('Times imported for the selected continent')
            .style('font-size', '14px')
            .style('font-weight', 'bold');

        vis.chart.append('text')
            .attr('class', 'y-axis-title')
            .attr('x', -80)
            .attr('y', -5)
            .style('text-anchor', 'start')
            .text('Exporter Country')
            .style('font-size', '14px')
            .style('font-weight', 'bold');

        // Append chart title
        vis.chart.append('text')
            .attr('class', 'chart-title')
            .attr('x', -10)
            .attr('y', -30)
            .style('text-anchor', 'start')
            .text('Popularity of Exporter Countries')
            .style('font-size', '20px')
            .style('font-weight', 'bold');


        vis.updateVis();
    }

    updateVis() {
        let vis = this;

        // Define scales based on data
        vis.xValue = d => d.count;
        vis.yValue = d => d.country;

        // Update scales' domains
        vis.xScale.domain([0, d3.max(vis.filteredData, vis.xValue)]);
        vis.yScale.domain(vis.filteredData.map(vis.yValue));

        vis.renderVis();
    }

    // Filter function for continent selection
    filterByContinent(continent) {
        let vis = this;
        const selectedData = vis.data.find(d => d.continent === continent);
        vis.filteredData = selectedData.beanOrigins;

        vis.updateVis();
    }

    renderVis() {
        let vis = this;

        vis.chart.selectAll('.bar').remove();

        // Bind data to bars
        const bars = vis.chart.selectAll('.bar')
            .data(vis.filteredData, d => d.country);

        // enter-update-exit pattern from tutorial 2
        // ENTER
        const barsEnter = bars.enter()
            .append('rect')
            .attr('class', 'bar')
            .attr('x', 0)
            .attr('y', d => vis.yScale(d.country))
            .attr('width', 0)
            .attr('height', vis.yScale.bandwidth())

        // on hover
        barsEnter.on('mouseover', function(event, d) {
            d3.select(this)
            .attr('stroke', 'black')
            .attr('stroke-width', 2)
            // tooltip code referenced tutorial 6 d3-symbol-map at https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fjs%2FgeoMap.js%3A95%2C8-95%2C15
            d3.select('#tooltip')
            .style('display', 'block')
            .style('left', `${event.pageX + vis.config.tooltipPadding}px`)
            .style('top', `${event.pageY + vis.config.tooltipPadding}px`)
            .html(`
                <div class="tooltip-title">Times imported: ${d.count}</div>
            `);

            // Highlight corresponding bean origin on the map
            d3.selectAll(`.geo-bean-symbol[data-country="${d.country}"]`)
                .transition().duration(150)
                .attr('width', 20)
                .attr('height', 20)
                // recentering copied from chatgpt
                .attr('x', function() {
                    return +d3.select(this).attr('data-x') - 5;  // original x minus half of increase
                  })
                .attr('y', function() {
                return +d3.select(this).attr('data-y') - 5;  // original y minus half of increase
                });
        }).on('mouseleave', function(event, d){
            d3.select(this).attr('stroke', 'none');
            d3.select('#tooltip').style('display', 'none');
            d3.selectAll(`.geo-bean-symbol[data-country="${d.country}"]`)
                .transition().duration(150)
                .attr('width', 10)
                .attr('height', 10)
                // recentering copied from chatgpt
                .attr('x', function() {
                    return +d3.select(this).attr('data-x');  // reset 
                  })
                .attr('y', function() {
                return +d3.select(this).attr('data-y');  // reset
                });
        })

        // MERGE
        bars.merge(barsEnter).attr('width', d => vis.xScale(d.count));

        // EXIT
        bars.exit().remove();

        // Update axes
        // Transition referenced: https://d3js.org/d3-axis
        vis.xAxisG.transition().duration(800).call(vis.xAxis);
        vis.yAxisG.transition().duration(800).call(vis.yAxis);
    }

}
