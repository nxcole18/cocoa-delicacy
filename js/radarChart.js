class radarChart {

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
                  containerWidth: 250,
                  containerHeight: 250,
                  margin: {
                        top: 30,
                        right: 5,
                        bottom: 20,
                        left: 30
                  },
            }
            this.ingredients = [];
            this.flavour = _flavour;
            this.data = _data;
            this.counts = {};
            this.avgCocoa = 0;
            this.minCocoa = _mincocoa;
            this.maxCocoa = _maxcocoa;
            this.updateCounts();
            this.initVis();
      }

      initVis() {
            let vis = this;

            // Calculate inner chart size. Margin specifies the space around the actual chart.
            vis.config.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
            vis.config.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

            // Define size of SVG drawing area
            vis.svg = d3.select(vis.config.parentElement)
                  .attr('width', vis.config.containerWidth)
                  .attr('height', vis.config.containerHeight);

            // Append group element that will contain our actual chart
            // and position it according to the given margin config
            vis.chartArea = vis.svg.append('g')
                  .attr('transform', `translate(${vis.config.margin.left},${vis.config.margin.top})`);

            // This vis.title eferences https://observablehq.com/@contervis/clickable-word-cloud
            vis.title = vis.svg.append("text")
                  .attr("font-family", "Lucida Console, Courier, monospace")
                  .attr("text-anchor", "start")
                  .attr("alignment-baseline", "hanging")
                  .attr("x", 10)
                  .attr("y", 10)
                  .text(vis.flavour);

            // The implementation of radial scale references
            // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
            vis.radialScale = d3.scaleLinear()
                  .domain([0, vis.data.length])
                  .range([0, vis.config.containerWidth/2 - 25]);
            vis.ticks = [vis.data.length/4, (vis.data.length/4)*2, (vis.data.length/4)*3, vis.data.length];

            // References https://github.com/UBC-InfoVis/2021-436V-tutorials/blob/570c22b4ca0d42a02869c8e79e0579cf021129e9/5_D3_tutorial/README.md
            vis.colorScale = d3.scaleLinear()
                  .domain([vis.minCocoa, vis.maxCocoa])
                  .range(['#dba75b', '#3a170d']); // Colour picked from https://www.color-hex.com/color-palette/22298
            
            vis.updateVis();
            // console.log("end of initVis radar");
      }

      updateVis() {
            let vis = this;
            
            // The implementation of radar chart references
            // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
            vis.radialScale.domain([0, vis.data.length]);
            vis.ticks = [vis.data.length/4, (vis.data.length/4)*2, (vis.data.length/4)*3, vis.data.length];

            vis.colorScale.domain([vis.minCocoa, vis.maxCocoa]);
            
            vis.renderVis();
            // console.log("end of updateVis radar");
      }

      renderVis() {
            let vis = this;

            // The following implementation of radar chart (circles, labels, featureData, lines, axisLabels, line, path) references
            // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
            vis.circles = vis.svg.selectAll("circle")
                  .data(vis.ticks)
                  .join(
                        enter => enter.append("circle")
                              .attr("cx", vis.config.containerWidth / 2)
                              .attr("cy", vis.config.containerHeight / 2)
                              .attr("fill", "none")
                              .attr("stroke", "#9c8160")
                              .attr("r", d => vis.radialScale(d))
                  );

            vis.labels = vis.svg.selectAll(".ticklabel")
                  .data([25, 50, 75, 100])
                  .join(
                        enter => enter.append("text")
                              .attr("class", "ticklabel")
                              .attr("x", (vis.config.containerWidth / 2) + 1.5)
                              .attr("y", d => vis.config.containerHeight / 2 - d)
                              .attr("font-size", 8)
                              .attr("fill", "#54422b") // dark brown
                              .text(d => { 
                                    // format labels to percentage
                                    let x = d.toString();
                                    x = x + "%";
                                    return x; 
                              })
                  );

            vis.featureData = Object.keys(vis.counts).map((f, i) => {
                  let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                  return {
                        "name": f,
                        "angle": angle,
                        "line_coord": vis.angleToCoordinate(angle, vis.data.length), 
                        "label_coord": vis.angleToCoordinate(angle, vis.data.length + 12) // TODO test with all flavours
                  };
            });

            // draw axis line
            vis.lines = vis.svg.selectAll("line")
                  .data(vis.featureData)
                  .join(
                        enter => enter.append("line")
                              .attr("x1", vis.config.containerWidth / 2)
                              .attr("y1", vis.config.containerHeight / 2)
                              .attr("x2", d => d.line_coord.x)
                              .attr("y2", d => d.line_coord.y)
                              .attr("stroke", "#9c8160")
                  );

            // draw axis label
            vis.axisLabels = vis.svg.selectAll(".axislabel")
                  .data(vis.featureData) // [{name: 'Beans', angle: x, line_coord: {…}, label_coord: {…}} ...]
                  .join(
                        enter => enter.append("text")
                              .attr("x", d => d.label_coord.x - 17)
                              .attr("font-size", 13)
                              .attr("y", d => d.label_coord.y - 2)
                              .text(d => d.name)
                  );
            // console.log(vis.featureData);

            let line = d3.line()
                  .x(d => d.x)
                  .y(d => d.y);

            // console.log("This flavour's avg cocoa is:", vis.avgCocoa, vis.flavour);

            // draw the path element
            const path = vis.svg.selectAll("path")
                  .data([vis.counts])
                  .join(
                        enter => enter.append("path")
                              .datum(d => vis.getPathCoordinates(d))
                              .attr("d", line)
                              // .attr("stroke-width", 2)
                              // .attr("stroke", "#4a351b")
                              .attr("fill", vis.colorScale(vis.avgCocoa))
                              .attr("stroke-opacity", 1)
                              .attr("opacity", () => {
                                    let scaledOpacity = 0;
                                    scaledOpacity = (vis.avgCocoa - vis.minCocoa) / (vis.maxCocoa - vis.minCocoa);
                                    // console.log("Its scaled cocoa is:", scaledOpacity);
                                    // return scaledOpacity;
                                    return 0.9;
                              })
                  );

            // console.log(vis.colorScale(vis.minCocoa), vis.minCocoa);
            // console.log(vis.colorScale(vis.maxCocoa), vis.maxCocoa);
            // console.log(vis.colorScale(vis.avgCocoa), vis.avgCocoa);
            // console.log("end of renderVis radar");
      }

      updateCounts() {
            let vis = this;
            /**
             * Update counts for the flavour and
             * calculate its average cocoa percentage
             */
            let counts = {
                  Beans: 0,
                  Sugar: 0,
                  Sweetener: 0,
                  CocoaButter: 0,
                  Vanilla: 0,
                  Salt: 0,
                  Lecithin: 0
            };

            let totalCocoa = 0;
            let cocoaCounter = 0;

            vis.data.forEach(d => {
                  if (d.contains_beans) {
                        counts['Beans'] += 1;
                  }
                  if (d.contains_sugar) {
                        counts['Sugar'] += 1;
                  }
                  if (d.contains_sweetener) {
                        counts['Sweetener'] += 1;
                  }
                  if (d.contains_cocoa_butter) {
                        counts['CocoaButter'] += 1;
                  }
                  if (d.contains_vanilla) {
                        counts['Vanilla'] += 1;
                  }
                  if (d.contains_salt) {
                        counts['Salt'] += 1;
                  }
                  if (d.contains_lecithin) {
                        counts['Lecithin'] += 1;
                  }
                  if (d.cocoa_percent != 0) {
                        totalCocoa += d.cocoa_percent;
                        cocoaCounter += 1;
                  }
            });

            vis.avgCocoa = totalCocoa / cocoaCounter;
            vis.counts = counts; // {Beans: 79, Sugar: 78, Sweetener: 1, CocoaButter: 57, Vanilla: 9, …}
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
      getPathCoordinates(data_point) {
            let vis = this;
            let coordinates = [];
            for (var i = 0; i < Object.keys(vis.counts).length; i++) {
                  let ft_name = Object.keys(vis.counts)[i];
                  let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                  coordinates.push(vis.angleToCoordinate(angle, data_point[ft_name]));
            }
            return coordinates;
      }
}