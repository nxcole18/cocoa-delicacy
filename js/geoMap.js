// Code structure adpated from tutorial 6 d3-symbol-map:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47
class GeoMap {

  /**
   * Class constructor with basic configuration
   * @param {Object}
   * @param {Array}
   */
  constructor(_config, _geoData, _companyBeanMap, _barChart) {
    this.config = {
      parentElement: _config.parentElement,
      containerWidth: _config.containerWidth || 750,
      containerHeight: _config.containerHeight || 325,
      margin: _config.margin || {top: 0, right: 0, bottom: 0, left: 0},
      tooltipPadding: 10
    }
    this.geoData = _geoData;
    this.companyBeanMap = _companyBeanMap;
    this.filteredMap = _companyBeanMap;
    this.selectedContinent = null;
    this.barChart = _barChart;  // Store barChart reference
    this.initVis();
  }
  
  initVis() {
    let vis = this;

    vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
    vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

    // Define size of SVG drawing area
    vis.svg = d3.select(vis.config.parentElement).append('svg')
        .attr('width', vis.config.containerWidth)
        .attr('height', vis.config.containerHeight);

    // Append svg
    vis.chart = vis.svg.append('g')
        .attr('transform', `translate(${vis.config.margin.left},${vis.config.margin.top})`);

    // Map projection follows tutorial 6 d3-symbol-map example:
    // Defines the scale and translate of the projection so that the geometry fits within the SVG area
    // We crop Antartica because it takes up a lot of space that is not needed for our data
    vis.projection = d3.geoEquirectangular()
       .center([0, 15]) // set centre to further North
       .scale([vis.width/(2*Math.PI)]) // scale to fit size of svg group
       .translate([vis.width/2, vis.height/2]); // ensure centered within svg group

    vis.geoPath = d3.geoPath().projection(vis.projection);

    // Append map title
    vis.chart.append('text')
        .attr('class', 'map-title')
        .attr('x', vis.width / 2) // Center horizontally
        .attr('y', -5) // Move slightly above the map
        .attr('dy', '1em') // Vertical alignment
        .style('text-anchor', 'middle') // Center text
        .text('Chocolate Importer & Exporter Map')
        .style('font-size', '20px')
        .style('font-weight', 'bold')
        .style('stroke-width', 0);

    // Append static legend group
    vis.legend = vis.chart.append('g')
        .attr('class', 'map-legend')
        .attr('transform', `translate(${vis.width - 200}, ${vis.height - 45})`) // Position at bottom-right
        .style('stroke', '#3a170d')

    // Importer symbol (Chocolate Icon)
    vis.legend.append('image')
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', 20)
        .attr('height', 20)
        .attr('href', 'images/chocolate.png'); 

    vis.legend.append('text')
        .attr('x', 30)
        .attr('y', 15)
        .text('Importer continent')
        .style('font-size', '14px')

    // Exporter symbol (Cocoa Bean Icon)
    vis.legend.append('image')
        .attr('x', 0)
        .attr('y', 30)
        .attr('width', 15)
        .attr('height', 15)
        .attr('href', 'images/cocoa.png'); 

    vis.legend.append('text')
        .attr('x', 30)
        .attr('y', 42)
        .text('Exporter country')
        .style('font-size', '14px')

    vis.updateVis();
  }

  updateVis() {
    let vis = this;
    vis.renderVis();
  }

  // Filter function for continent selection
  filterByContinent(continent) {
    let vis = this;
    if (continent === "World"){
      vis.filteredMap = vis.companyBeanMap;
    } else {
      vis.filteredMap = vis.companyBeanMap.filter(d => d.companyContinent === continent);
    }

    vis.selectedContinent = continent;
    vis.renderVis();
  }

  // Set tooltip position so it is not cut off on the edge of screen
  // Code adapted from chatgpt
  setTooltipPosition(event, tooltipSelector, containerSelector, padding = 10) {
    const tooltip = d3.select(tooltipSelector);
    const tooltipNode = tooltip.node();
    const container = document.querySelector(containerSelector);
    const bounds = container.getBoundingClientRect();
  
    const tooltipWidth = tooltipNode.offsetWidth;
    const tooltipHeight = tooltipNode.offsetHeight;
  
    let mouseX = event.pageX;
    let mouseY = event.pageY;
  
    let left = mouseX + padding;
    let top = mouseY + padding;
  
    if (left + tooltipWidth > bounds.right) {
      left = mouseX - tooltipWidth - padding;
    }
  
    if (top + tooltipHeight > bounds.bottom) {
      top = mouseY - tooltipHeight - padding;
    }
  
    tooltip
      .style('left', `${left}px`)
      .style('top', `${top}px`);
  }
  

  renderVis() {
    let vis = this;

    // Append world map
    const geoPath = vis.chart.selectAll('.geo-path')
        .data(topojson.feature(vis.geoData, vis.geoData.objects.countries).features)
      .join('path')
        .attr('class', 'geo-path')
        .attr('d', vis.geoPath)

    // Append country borders
    const geoBoundaryPath = vis.chart.selectAll('.geo-boundary-path')
        .data([topojson.mesh(vis.geoData, vis.geoData.objects.countries)])
      .join('path')
        .attr('class', 'geo-boundary-path')
        .attr('d', vis.geoPath);

    const lines = vis.chart.selectAll('.geo-line')
        .data(vis.filteredMap, d => d.beanOrigin); 
  
    // ENTER
    // Referenced d3 library: https://d3js.org/d3-geo/path
    const linesEnter = lines.enter().append('path')
        .attr('class', 'geo-line')
        .attr('fill', 'none')
        // make the lines curved, adapted from chatgpt
        .attr('d', d => {
          const [x, y] = vis.projection(d.source);
          return `M ${x},${y} Q ${x},${y} ${x},${y}`;
        });
  
    // MERGE
    // Code copied from chatgpt for the shooting out effect
    linesEnter.merge(lines)
      .attr('d', d => {
        const [x1, y1] = vis.projection(d.target);
        const [x2, y2] = vis.projection(d.source);
        const cx = (x1 + x2) / 2;
        const cy = Math.min(y1, y2) - 10;
        return `M ${x1},${y1} Q ${cx},${cy} ${x2},${y2}`;
      })
      .each(function() {
        const path = d3.select(this);
        const length = this.getTotalLength();
        path
          .attr('stroke-dasharray', length)
          .attr('stroke-dashoffset', length)
          .transition()
          .duration(1000)
          .attr('stroke-dashoffset', 0);
      });

    // EXIT
    lines.exit().remove();

    // Append continents
    const geoContinentSymbols = vis.chart.selectAll('.geo-company-symbol')
        .data(vis.companyBeanMap)
      .join('image')
        .attr('class', 'geo-company-symbol')
        .attr('x', d => vis.projection(d.source)[0]-15)  
        .attr('y', d => vis.projection(d.source)[1]-15)
        .attr('width', 30)  // Adjust sticker size
        .attr('height', 30)
        // icon attribution:
        // <a href="https://www.flaticon.com/free-icons/chocolate" title="chocolate icons">Chocolate icons created by monkik - Flaticon</a>
        .attr('href', 'images/chocolate.png') 
        .style('cursor', 'pointer') 
        // event listner for clicking
        .on('click', (event, d) => {
          // Toggle continent filter when clicked
          vis.filterByContinent(d.companyContinent);
          // Update barchart too
          vis.barChart.filterByContinent(d.companyContinent);
          // Update dropdown menu to reflect selection
          document.getElementById('continent-select').value = d.companyContinent;
      });

    // Append bean origin locations
    const geoBeanSymbols = vis.chart.selectAll('.geo-bean-symbol')
        .data(vis.filteredMap)
      .join('image')
        .attr('class', 'geo-bean-symbol')
        .attr('x', d => vis.projection(d.target)[0]-5)
        .attr('y', d => vis.projection(d.target)[1]-5)
        .attr('data-x', d => vis.projection(d.target)[0] - 5)
        .attr('data-y', d => vis.projection(d.target)[1] - 5)
        // icon attribution
        // <a href="https://www.flaticon.com/free-icons/cacao" title="cacao icons">Cacao icons created by Erifqi Zetiawan - Flaticon</a>
        .attr('href', 'images/cocoa.png') 
        .attr('width', 10)  // Adjust sticker size
        .attr('height', 10)
        .attr('data-country', d => d.beanOrigin); // for barchart hover

    // Tooltip event listeners for companies
    // Tooltip code from tutorial 6 d3-symbol-map https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fjs%2FgeoMap.js%3A96%2C15
    geoContinentSymbols
        .on('mousemove', function (event, d) {
            d3.select('#tooltip')
                .style('display', 'block')
                .html(`
                    <div class="tooltip-title">Importer continent: ${d.companyContinent}</div>
                `);
            vis.setTooltipPosition(event, '#tooltip', '#dashboard1', vis.config.tooltipPadding);

            // On hover enlarge
            d3.select(this)
              .transition().duration(150)
              .attr('width', 40)
              .attr('height', 40)
              .attr('x', vis.projection(d.source)[0] - 20)
              .attr('y', vis.projection(d.source)[1] - 20);
        })
        .on('mouseleave', function (event, d) {
            d3.select('#tooltip').style('display', 'none');

            // Shrink back
            d3.select(this)
              .transition().duration(150)
              .attr('width', 30)
              .attr('height', 30)
              .attr('x', vis.projection(d.source)[0] - 15)
              .attr('y', vis.projection(d.source)[1] - 15);
        });

    // Tooltip event listeners for bean origins
    // Tooltip code from tutorial 6 d3-symbol-map
    geoBeanSymbols
      .on('mousemove', function (event, d) {
        d3.select('#tooltip')
          .style('display', 'block')
          .html(`
              <div class="tooltip-title">Exporter country: ${d.beanOrigin}</div>
          `);
        vis.setTooltipPosition(event, '#tooltip', '#dashboard1', vis.config.tooltipPadding);

        // On hover enlarge
        d3.select(this)
          .transition().duration(150)
          .attr('width', 20)
          .attr('height', 20)
          .attr('x', vis.projection(d.target)[0] - 10)
          .attr('y', vis.projection(d.target)[1] - 10);

        // Highlight bar for this bean origin
        d3.selectAll('.bar')
          .filter(b => b.country === d.beanOrigin)
          .transition().duration(150)
          .attr('stroke', 'black')
          .attr('stroke-width', 2);
      })
      .on('mouseleave', function (event, d) {
          d3.select('#tooltip').style('display', 'none');

          // Shrink back
          d3.select(this)
            .transition().duration(150)
            .attr('width', 10)
            .attr('height', 10)
            .attr('x', vis.projection(d.target)[0] - 5)
            .attr('y', vis.projection(d.target)[1] - 5);

          // Remove stroke in barchart
          d3.selectAll('.bar')
            .transition().duration(150)
            .attr('stroke', 'none');
      });  
  }
}