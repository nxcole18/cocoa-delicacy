// Code adpated from tutorial 6:
// https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47
// main.js
// import { continentMap } from "./continentMap";
class GeoMap {

  /**
   * Class constructor with basic configuration
   * @param {Object}
   * @param {Array}
   */
  constructor(_config, _geoData, _companyBeanMap) {
    this.config = {
      parentElement: _config.parentElement,
      containerWidth: _config.containerWidth || 800,
      containerHeight: _config.containerHeight || 350,
      margin: _config.margin || {top: 0, right: 0, bottom: 0, left: 0},
      tooltipPadding: 10
    }
    this.geoData = _geoData;
    this.companyBeanMap = _companyBeanMap;
    this.filteredMap = _companyBeanMap;
    this.selectedContinent = null;
    this.initVis();
  }
  
  /**
   * We initialize scales/axes and append static elements, such as axis titles.
   */
  initVis() {
    let vis = this;

    // Calculate inner chart size. Margin specifies the space around the actual chart.
    vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
    vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

    // Define size of SVG drawing area
    vis.svg = d3.select(vis.config.parentElement).append('svg')
        .attr('width', vis.config.containerWidth)
        .attr('height', vis.config.containerHeight);

    // Append group element that will contain our actual chart 
    // and position it according to the given margin config
    vis.chart = vis.svg.append('g')
        .attr('transform', `translate(${vis.config.margin.left},${vis.config.margin.top})`);

    // Defines the scale and translate of the projection so that the geometry fits within the SVG area
    // We crop Antartica because it takes up a lot of space that is not needed for our data
    vis.projection = d3.geoEquirectangular()
       .center([0, 15]) // set centre to further North
       .scale([vis.width/(2*Math.PI)]) // scale to fit size of svg group
       .translate([vis.width/2, vis.height/2]); // ensure centered within svg group

    vis.geoPath = d3.geoPath().projection(vis.projection);

    // vis.symbolScale = d3.scaleSqrt()
    //     .range([4, 25]);

    vis.updateVis();
  }

  updateVis() {
    let vis = this;

    // vis.symbolScale.domain(d3.extent(vis.data, d => d.visitors));

    vis.renderVis();
  }

  filterByContinent(continent) {
    let vis = this;
    // Filter the companyBeanMap by the selected continent
    if (continent === "World"){
      vis.filteredMap = vis.companyBeanMap;
    } else {
      vis.filteredMap = vis.companyBeanMap.filter(d => d.companyContinent === continent);
    }

    vis.selectedContinent = continent;
    vis.renderVis();
  }

  renderVis() {
    let vis = this;

    // Append world map
    const geoPath = vis.chart.selectAll('.geo-path')
        .data(topojson.feature(vis.geoData, vis.geoData.objects.countries).features)
      .join('path')
        .attr('class', 'geo-path')
        .attr('d', vis.geoPath)
      //   .attr('fill', (d) => {
      //     // Highlight countries in the selected continent
      //     // if the country is in the selected continent, return orange
      //     console.log(d.properties.name, continentMap[d.properties.name]);
      //     if (continentMap[d.properties.name] === vis.selectedContinent) {
      //         return 'orange';  
      //     }
      //     return '#ccc';  // Default color for countries not in the selected continent
      // });

    // Append country borders
    const geoBoundaryPath = vis.chart.selectAll('.geo-boundary-path')
        .data([topojson.mesh(vis.geoData, vis.geoData.objects.countries)])
      .join('path')
        .attr('class', 'geo-boundary-path')
        .attr('d', vis.geoPath);

    // Append companies
    const geoCompanySymbols = vis.chart.selectAll('.geo-company-symbol')
        .data(vis.filteredMap)
      .join('circle')
        .attr('class', 'geo-company-symbol')
        .attr('r', 8)  
        .attr('cx', d => vis.projection(d.source)[0])  
        .attr('cy', d => vis.projection(d.source)[1])
        .attr('fill', 'blue');  

    // Append bean origin locations
    const geoBeanSymbols = vis.chart.selectAll('.geo-bean-symbol')
        .data(vis.filteredMap)
      .join('circle')
        .attr('class', 'geo-bean-symbol')
        .attr('r', 4)  
        .attr('cx', d => vis.projection(d.target)[0])
        .attr('cy', d => vis.projection(d.target)[1])
        .attr('fill', 'green');  

    // Tooltip event listeners for companies
    geoCompanySymbols
        .on('mousemove', (event, d) => {
            d3.select('#tooltip')
                .style('display', 'block')
                .style('left', `${event.pageX + vis.config.tooltipPadding}px`)
                .style('top', `${event.pageY + vis.config.tooltipPadding}px`)
                .html(`
                    <div class="tooltip-title">Importer location: ${d.companyContinent}</div>
                `);
        })
        .on('mouseleave', () => {
            d3.select('#tooltip').style('display', 'none');
        });

    // Tooltip event listeners for bean origins
    geoBeanSymbols
      .on('mousemove', (event, d) => {
          d3.select('#tooltip')
              .style('display', 'block')
              .style('left', `${event.pageX + vis.config.tooltipPadding}px`)
              .style('top', `${event.pageY + vis.config.tooltipPadding}px`)
              .html(`
                  <div class="tooltip-title">Bean Origin: ${d.beanOrigin}</div>
              `);
      })
      .on('mouseleave', () => {
          d3.select('#tooltip').style('display', 'none');
      });  

    // Append or update lines between companies and bean origins
    // Integrated code from chatgpt
    // const geoCompanyBeanLines = vis.chart.selectAll('line')
    // .data(vis.filteredMap) // Bind filtered data to lines
    // .join(
    //     (enter) => enter.append('line')  // Append new lines for new data points
    //         .attr('x1', d => vis.projection(d.source)[0])
    //         .attr('y1', d => vis.projection(d.source)[1])
    //         .attr('x2', d => vis.projection(d.target)[0])
    //         .attr('y2', d => vis.projection(d.target)[1])
    //         .attr('stroke', 'brown') 
    //         .attr('stroke-width', 1)
    //         .attr('opacity', 0.5),
    //     (update) => update  // Update the existing lines
    //         .attr('x1', d => vis.projection(d.source)[0])
    //         .attr('y1', d => vis.projection(d.source)[1])
    //         .attr('x2', d => vis.projection(d.target)[0])
    //         .attr('y2', d => vis.projection(d.target)[1]),
    //     (exit) => exit.remove()  // Remove any lines for removed data
    // );

    const geoCompanyBeanLines = vis.chart.selectAll('.geo-line')
      .data(vis.filteredMap)
      .join('path')
      .attr('class', 'geo-line')
      .attr('fill', 'none')
      .attr('stroke', 'brown')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.5)
      // curved line integrated code from chatgpt
      .attr('d', d => {
          const [x1, y1] = vis.projection(d.source);
          const [x2, y2] = vis.projection(d.target);
          
          // Compute control point for smooth curve
          const cx = (x1 + x2) / 2; // Midpoint x
          const cy = Math.min(y1, y2) - 20; // Move curve upwards

          return `M ${x1},${y1} Q ${cx},${cy} ${x2},${y2}`;
      });

  }
}