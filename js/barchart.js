// Code adapted from tutorial 2: 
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
        containerWidth: _config.containerWidth || 500,
        containerHeight: _config.containerHeight || 300,
        margin: _config.margin || {top: 20, right: 20, bottom: 40, left: 100}
      }
      this.data = _data;
      this.initVis();
    }
    
    initVis() {
      let vis = this;
  
      vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
      vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;
  
      // Initialize scales
      vis.xScale = d3.scaleLinear().range([0, vis.width]);
  
      vis.yScale = d3.scaleBand()
          .range([0, vis.height])
          .paddingInner(0.15);
  
      // Initialize axes
      vis.xAxis = d3.axisBottom(vis.xScale)
          .ticks(6)
          .tickSizeOuter(0);
  
      vis.yAxis = d3.axisLeft(vis.yScale)
          .tickSizeOuter(0);
  
      // Define size of SVG drawing area
      vis.svg = d3.select(vis.config.parentElement)
          .attr('width', vis.config.containerWidth)
          .attr('height', vis.config.containerHeight);
  
      vis.chart = vis.svg.append('g')
          .attr('transform', `translate(${vis.config.margin.left},${vis.config.margin.top})`);
  
      vis.xAxisG = vis.chart.append('g')
          .attr('class', 'axis x-axis')
          .attr('transform', `translate(0,${vis.height})`);
  
      vis.yAxisG = vis.chart.append('g')
          .attr('class', 'axis y-axis');
    }
  
    updateVis() {
      let vis = this;
  
      // xValue is count, yValue is country
      vis.xValue = d => d.count;
      vis.yValue = d => d.country;
  
      vis.xScale.domain([0, d3.max(vis.data, vis.xValue)]);
      vis.yScale.domain(vis.data.map(vis.yValue));
  
      vis.renderVis();
    }
  
    renderVis() {
      let vis = this;
  
      const bars = vis.chart.selectAll('.bar')
          .data(vis.data, d => d.country);
  
      bars.enter()
          .append('rect')
          .attr('class', 'bar')
          .merge(bars)
          .attr('x', 0)
          .attr('y', d => vis.yScale(vis.yValue(d)))
          .attr('width', d => vis.xScale(vis.xValue(d)))
          .attr('height', vis.yScale.bandwidth())
          .attr('fill', 'steelblue');
  
      bars.exit().remove();
  
      vis.xAxisG.call(vis.xAxis);
      vis.yAxisG.call(vis.yAxis);
    }
  }
  