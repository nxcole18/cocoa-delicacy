class RadarLegend {

      // The implementation of this class and its functions reference
      // https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-case-studies/tree/master/case-study_measles-and-vaccines?file=%2Fjs%2Fheatmap.js%3A1%2C1

      /**
       * Class constructor with initial configuration
       * @param {Object}
       * @param {Array}
       */
      constructor(_config, _data, _mincocoa, _maxcocoa) {
            this.config = {
                  parentElement: _config.parentElement,
                  vaccineIntroduced: _config.vaccineIntroduced,
                  containerWidth: 500,
                  containerHeight: 50,
                  tooltipPadding: 15,
                  margin: { top: 60, right: 5, bottom: 20, left: 5 },
                  legendWidth: 250,
                  legendBarHeight: 20
            }
            this.data = _data;
            this.minCocoa = _mincocoa;
            this.maxCocoa = _maxcocoa;
            this.initVis();
      }

      /**
       * We create the SVG area, initialize scales/axes, and append static elements
       */
      initVis() {
            const vis = this;

            // Calculate inner chart size. Margin specifies the space around the actual chart.
            vis.config.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
            vis.config.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

            // Define size of SVG drawing area
            vis.svg = d3.select(vis.config.parentElement).append('svg')
                  .attr('width', vis.config.containerWidth)
                  .attr('height', vis.config.containerHeight);

            // Initialize scales
            // The vis.colorScale implementation eferences 
            // https://github.com/UBC-InfoVis/2021-436V-tutorials/blob/570c22b4ca0d42a02869c8e79e0579cf021129e9/5_D3_tutorial/README.md
            vis.colorScale = d3.scaleLinear()
                  .domain([vis.minCocoa, vis.maxCocoa])
                  .range(['#dba75b', '#451a0e']); // The first colour picked from https://www.color-hex.com/color-palette/22298

            // Legend
            vis.legend = vis.svg.append('g')
                  .attr('transform', `translate(${vis.config.margin.left},0)`);

            vis.legendColorGradient = vis.legend.append('defs').append('linearGradient')
                  .attr('id', 'radar-linear-gradient');

            vis.legendColorRamp = vis.legend.append('rect')
                  .attr('width', vis.config.legendWidth)
                  .attr('height', vis.config.legendBarHeight)
                  .attr('fill', 'url(#radar-linear-gradient)');

            vis.xLegendScale = d3.scaleLinear()
                  .range([0, vis.config.legendWidth]);

            vis.xLegendAxis = d3.axisBottom(vis.xLegendScale)
                  .tickSize(vis.config.legendBarHeight + 3)
                  .tickFormat(d3.format('d'));

            vis.xLegendAxisG = vis.legend.append('g')
                  .attr('class', 'axis x-axis legend-axis');

            vis.updateVis();
      }

      /**
       * Prepare the data and scales before we render it.
       */
      updateVis() {
            const vis = this;

            vis.colorScale.domain([vis.minCocoa * 100, vis.maxCocoa * 100]);
            vis.renderLegend();
      }

      /**
       * Update colour legend
       */
      renderLegend() {
            const vis = this;

            // Add stops to the gradient
            vis.legendColorGradient.selectAll('stop')
                  .data(vis.colorScale.range())
                  .join('stop')
                  .attr('offset', (d, i) => i / (vis.colorScale.range().length - 1))
                  .attr('stop-color', d => d);

            // Set x-scale and reuse colour-scale because they share the same domain
            // Round values using `nice()` to make them easier to read.
            vis.xLegendScale.domain(vis.colorScale.domain()).nice();
            const extent = vis.xLegendScale.domain();

            // Manually calculate tick values
            vis.xLegendAxis.tickValues([
                  extent[0],
                  parseInt(extent[0] + (extent[1] - extent[0]) / 2),
                  // parseInt(extent[0] + (extent[1] - extent[0]) / 3 * 2),
                  extent[1]
            ]);

            // Update legend axis
            vis.xLegendAxisG.call(vis.xLegendAxis);
      }
}