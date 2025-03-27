class RadarChart {

      // Class structure adapted from programming assignment 3
      // https://github.com/UBC-InfoVis/447-materials/blob/25Jan/programming-assignments/skeletons/p2/js/barChart.js

      // The implementation of radar chart references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart

      /**
       * Class constructor with initial configuration
       * @param {Object}
       */
      constructor(_config, _data, _flavour, _mincocoa, _maxcocoa) {
            this.config = {
                  parentElement: _config.parentElement,
                  containerWidth: document.getElementsByClassName('radar-container')[0].offsetWidth * 0.9,
                  containerHeight: document.getElementsByClassName('radar-container')[0].offsetHeight * 0.9,
                  margin: {
                        top: 30,
                        right: 30,
                        bottom: 30,
                        left: 30
                  },
                  // The following line is from the file https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-linked-charts-basic?file=%2Fjs%2Fscatterplot.js%3A1%2C1
                  tooltipPadding: _config.tooltipPadding || 15,
            }

            // global info across flavours
            this.data = _data;
            this.minCocoa = _mincocoa;
            this.maxCocoa = _maxcocoa;

            // flavour-specific info, need to be updated/used in updateVis() and further
            this.flavour = _flavour;
            this.counts = {
                  Beans: 0,
                  Sugar: 0,
                  Sweetener: 0,
                  CocoaButter: 0,
                  Vanilla: 0,
                  Salt: 0,
                  Lecithin: 0
            };
            this.avgCocoa = 0;

            this.initVis();
      }

      initVis() {
            let vis = this;

            // Calculate inner chart size. Margin specifies the space around the actual chart.
            vis.config.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
            vis.config.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

            vis.config.axisLength = vis.config.width * 0.4;

            // Define size of SVG drawing area
            vis.svg = d3.select(vis.config.parentElement)
                  .attr('width', vis.config.containerWidth)
                  .attr('height', vis.config.containerHeight);

            // Append group element that will contain our actual chart
            // and position it according to the given margin config
            vis.chartArea = vis.svg.append('g')
                  .attr('transform', `translate(${vis.config.margin.left},${vis.config.margin.top})`);

            // This vis.title implementation references https://observablehq.com/@contervis/clickable-word-cloud
            vis.title = vis.svg.append("text")
                  .attr("font-family", "Lucida Console, Courier, monospace")
                  .attr("text-anchor", "start")
                  .attr("alignment-baseline", "hanging")
                  .attr("x", 10)
                  .attr("y", 10);

            // The implementation of vis.radialScale references
            // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
            vis.radialScale = d3.scaleLinear()
                  .range([0, vis.config.axisLength]);

            // The vis.colorScale implementation eferences 
            // https://github.com/UBC-InfoVis/2021-436V-tutorials/blob/570c22b4ca0d42a02869c8e79e0579cf021129e9/5_D3_tutorial/README.md
            vis.colorScale = d3.scaleLinear()
                  .range(['#dba75b', '#3a170d']); // Colour picked from https://www.color-hex.com/color-palette/22298


            // The following implementation of radar chart 
            // including vis.circles, vis.labels, vis.axisData, vis.lines, and vis.axisLabels references
            // the implementation in https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart

            // draw circles
            vis.circles = vis.svg.selectAll("circle")
                  .data([vis.config.axisLength / 4, vis.config.axisLength / 4 * 2, vis.config.axisLength / 4 * 3, vis.config.axisLength])
                  .join('circle')
                  .attr("cx", vis.config.containerWidth / 2)
                  .attr("cy", vis.config.containerHeight / 2)
                  .attr("fill", "none")
                  .attr("stroke", "#9c8160")
                  .attr("r", d => d);

            // put lables on the circles
            vis.labels = vis.svg.selectAll(".ticklabel")
                  .data([25, 50, 75, 100])
                  .join('text')
                  .attr("class", "ticklabel")
                  .attr("x", (vis.config.containerWidth / 2) + 1.5)
                  .attr("y", d => vis.config.containerHeight / 2 - (vis.config.axisLength * (d * 0.01)))
                  .attr("font-size", 7)
                  .attr("fill", "#54422b") // dark brown
                  .text(d => {
                        // format labels to percentage
                        let x = d.toString();
                        x = x + "%";
                        return x;
                  })
                  .attr("class", "ticklabel")
                  .attr("x", (vis.config.containerWidth / 2) + 1.5)
                  .attr("y", d => vis.config.containerHeight / 2 - (vis.config.axisLength * (d * 0.01)))
                  .attr("font-size", 7)
                  .attr("fill", "#54422b") // dark brown
                  .text(d => {
                        // format labels to percentage
                        let x = d.toString();
                        x = x + "%";
                        return x;
                  })

            // draw axes
            vis.axisData = Object.keys(vis.counts).map((f, i) => {
                  let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                  return {
                        "name": f,
                        "angle": angle,
                        "line_coord": vis.axisAngleToCoordinate(angle),
                        "label_coord": vis.axisAngleToCoordinate(angle)
                  };
            });

            // draw axis line
            vis.lines = vis.svg.selectAll("line")
                  .data(vis.axisData)
                  .join('line')
                  .attr("x1", vis.config.containerWidth / 2)
                  .attr("y1", vis.config.containerHeight / 2)
                  .attr("x2", d => d.line_coord.x)
                  .attr("y2", d => d.line_coord.y)
                  .attr("stroke", "#9c8160");

            // draw axis label
            vis.axisLabels = vis.svg.selectAll(".axislabel")
                  .data(vis.axisData)
                  .join('text')
                  .attr("x", d => d.label_coord.x)
                  .attr("y", d => d.label_coord.y)
                  .attr("text-anchor", d => {
                        if (d.angle < 2)
                              return "middle";
                        else if (d.angle < 5)
                              return "end";
                        else
                              return "start";

                  })
                  .attr("font-size", 10)
                  .text(d => d.name)
                  .attr("x", d => d.label_coord.x)
                  .attr("y", d => d.label_coord.y)
                  .attr("text-anchor", d => {
                        if (d.angle < 2)
                              return "middle";
                        else if (d.angle < 5)
                              return "end";
                        else
                              return "start";

                  })
                  .attr("font-size", 10)
                  .attr("dx", d => {
                        if (d.angle < 2)
                              return 0;
                        else if (d.angle < 5)
                              return -5;
                        else
                              return +5;

                  })
                  .attr("dy", d => {
                        if (d.angle < 2)
                              return -10;
                        else if (4 < d.angle && d.angle < 6)
                              return 10;
                        else
                              return 0;

                  })
                  .text(d => d.name);

            vis.updateVis();
      }

      updateVis() {
            let vis = this;

            vis.flavourData = vis.data.filter(d => d.most_memorable_characteristic == vis.flavour);
            vis.updateCounts();

            // The implementation of radar chart references
            // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
            vis.radialScale.domain([0, vis.flavourData.length]);
            vis.colorScale.domain([vis.minCocoa, vis.maxCocoa]);

            vis.renderVis();
      }

      renderVis() {
            let vis = this;

            vis.title
                  .text(vis.flavour)
                  .attr("fill", "black");

            // The following implementation of radar chart 
            // including vis.featureData, line, and path references
            // the implementation in https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart

            vis.featureData = Object.keys(vis.counts).map((f, i) => {
                  let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                  return {
                        "name": f,
                        "angle": angle,
                        "line_coord": vis.angleToCoordinate(angle, vis.flavourData.length),
                        "label_coord": vis.angleToCoordinate(angle, vis.flavourData.length)
                  };
            });

            let line = d3.line()
                  .x(d => d.x)
                  .y(d => d.y);

            // draw the path element
            const paths = vis.svg.selectAll("path")
                  .data([vis.counts])
                  .join('path')
                  .datum(d => vis.getPathCoordinates(d))
                  .attr("d", line)
                  .attr("fill", vis.colorScale(vis.avgCocoa))
                  .attr("stroke-opacity", 1)
                  .attr("opacity", 0.9);

            paths
                  .on('mouseover', function (event, d) {
                        const tooltip = d3.select('#tooltip');
                        tooltip
                              .style('display', 'block')
                              .style('left', (event.pageX + vis.config.tooltipPadding) + 'px')
                              .style('top', (event.pageY + vis.config.tooltipPadding) + 'px')
                              .html(`<div>Average cocoa: ${(Math.round(vis.avgCocoa * 1000) / 10)}%</div>`);
                  })
                  .on('mouseleave', function () {
                        d3.select('#tooltip').style('display', 'none');
                        d3.select(this).attr('stroke', 'none');
                  });
      }

      updateCounts() {
            let vis = this;
            /**
             * Update counts for the flavour and
             * calculate its average cocoa percentage
             */

            // clean the count
            Object.keys(vis.counts).forEach(key => { vis.counts[key] = 0 });

            let totalCocoa = 0;
            let cocoaCounter = 0;

            vis.flavourData.forEach(d => {
                  if (d.contains_beans) {
                        vis.counts['Beans'] += 1;
                  }
                  if (d.contains_sugar) {
                        vis.counts['Sugar'] += 1;
                  }
                  if (d.contains_sweetener) {
                        vis.counts['Sweetener'] += 1;
                  }
                  if (d.contains_cocoa_butter) {
                        vis.counts['CocoaButter'] += 1;
                  }
                  if (d.contains_vanilla) {
                        vis.counts['Vanilla'] += 1;
                  }
                  if (d.contains_salt) {
                        vis.counts['Salt'] += 1;
                  }
                  if (d.contains_lecithin) {
                        vis.counts['Lecithin'] += 1;
                  }
                  if (d.cocoa_percent != 0) {
                        totalCocoa += d.cocoa_percent;
                        cocoaCounter += 1;
                  }
            });

            vis.avgCocoa = totalCocoa / cocoaCounter;
      }

      // The following function references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
      axisAngleToCoordinate(angle) {
            let vis = this;
            let x = Math.cos(angle) * vis.config.axisLength;
            let y = Math.sin(angle) * vis.config.axisLength;
            return { "x": vis.config.containerWidth / 2 + x, "y": vis.config.containerHeight / 2 - y };
      }

      // The following function references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
      angleToCoordinate(angle, value) {
            let vis = this;
            let x = Math.cos(angle) * vis.radialScale(value);
            let y = Math.sin(angle) * vis.radialScale(value);
            return { "x": vis.config.containerWidth / 2 + x, "y": vis.config.containerHeight / 2 - y };
      }

      // The following function references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
      getPathCoordinates(dataPoint) {
            let vis = this;
            let coordinates = [];
            for (var i = 0; i < Object.keys(vis.counts).length; i++) {
                  let ft_name = Object.keys(vis.counts)[i];
                  let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                  coordinates.push(vis.angleToCoordinate(angle, dataPoint[ft_name]));
            }
            return coordinates;
      }

      updateFlavour(_flavour) {
            let vis = this;
            vis.flavour = _flavour;
            vis.updateVis();
      }

      unselected() {
            let vis = this;
            vis.title.attr("fill", "lightgrey");
      }
}