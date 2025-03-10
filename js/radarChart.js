class radarChart {

      // Class structure adapted from programming assignment 3
      // https://github.com/UBC-InfoVis/447-materials/blob/25Jan/programming-assignments/skeletons/p2/js/barChart.js

      // The implementation of radar chart references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart

      /**
       * Class constructor with initial configuration
       * @param {Object}
       */
      constructor(_config, _data, _flavour) {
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
            this.avgCocoa = [];
            this.minCocoa = 0.332; // min divided by 2
            this.maxCocoa = 0.735; // max average cocoa of a flavour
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

            // The implementation of radar chart references
            // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
            vis.radialScale = d3.scaleLinear()
                  .domain([0, 10]) // LEFT as is
                  .range([0, vis.config.containerWidth / 2.5]);
            vis.ticks = [2, 4, 6, 8, 10]; // LEFT as is
            

            console.log("end of initVis radar");
      }

      updateVis() {
            let vis = this;            
            
            vis.renderVis();
            console.log("end of updateVis radar");
      }

      renderVis() {
            let vis = this;

            // The following implementation of radar chart references
            // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
            const circles = vis.svg.selectAll("circle")
                  .data(vis.ticks)
                  .join(
                        enter => enter.append("circle")
                              .attr("cx", vis.config.containerWidth / 2)
                              .attr("cy", vis.config.containerHeight / 2)
                              .attr("fill", "none")
                              .attr("stroke", "#9c8160")
                              .attr("r", d => vis.radialScale(d))
                  );

            const labels = vis.svg.selectAll(".ticklabel")
                  .data(vis.ticks)
                  .join(
                        enter => enter.append("text")
                              .attr("class", "ticklabel")
                              .attr("x", (vis.config.containerWidth / 2) + 1.5)
                              .attr("y", d => vis.config.containerHeight / 2 - this.radialScale(d))
                              .attr("font-size", 8)
                              .attr("fill", "#54422b") // dark brown
                              .text(d => { 
                                    // format labels to percentage
                                    let x = d.toString();
                                    x = x + "0%";
                                    return x; 
                              })
                  );

            vis.featureData = Object.keys(vis.counts).map((f, i) => {
                  let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                  return {
                        "name": f,
                        "angle": angle,
                        "line_coord": this.angleToCoordinate(angle, 10), 
                        "label_coord": this.angleToCoordinate(angle, 10.5) 
                  };
            });

            // draw axis line
            const lines = vis.svg.selectAll("line")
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
            const axisLabels = vis.svg.selectAll(".axislabel")
                  .data(vis.featureData) // [{name: 'Beans', angle: x, line_coord: {…}, label_coord: {…}} ...]
                  .join(
                        enter => enter.append("text")
                              .attr("x", d => d.label_coord.x - 17)
                              .attr("font-size", 13)
                              .attr("y", d => d.label_coord.y - 2)
                              .text(d => d.name)
                  );

            let line = d3.line()
                  .x(d => d.x)
                  .y(d => d.y);

            console.log("This flavour's avg cocoa is:", vis.avgCocoa[0]);

            // draw the path element
            const path = vis.svg.selectAll("path")
                  .data([vis.counts])
                  .join(
                        enter => enter.append("path")
                              .datum(d => vis.getPathCoordinates(d))
                              .attr("d", line)
                              .attr("stroke-width", 2)
                              .attr("stroke", (_, i) => "#4a351b")
                              .attr("fill", (_, i) => "#4a351b")
                              .attr("stroke-opacity", 1)
                              .attr("opacity", () => {
                                    let scaledOpacity = 0;
                                    scaledOpacity = (vis.avgCocoa[0] - vis.minCocoa) / (vis.maxCocoa - vis.minCocoa);
                                    console.log("Its scaled cocoa is:", scaledOpacity);
                                    return scaledOpacity;
                              })
                  );

            console.log("end of renderVis radar");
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

            totalCocoa = totalCocoa/cocoaCounter;
            vis.avgCocoa.push(totalCocoa);
            
            vis.counts = counts; // {Beans: 79, Sugar: 78, Sweetener: 1, CocoaButter: 57, Vanilla: 9, …}
      }

      // The following function references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
      angleToCoordinate(angle, value) {
            let vis = this;
            let x = Math.cos(angle) * vis.radialScale(value); // TODO: reposition
            let y = Math.sin(angle) * vis.radialScale(value); // TODO: reposition
            return { "x": vis.config.containerWidth / 2 + x, "y": vis.config.containerHeight / 2 - y };
      }

      // The following function references the below link and scales ONLY the chart plot
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
      angleToCoordinatePath(angle, value) {
            let vis = this;
            let x = Math.cos(angle) * vis.radialScale(value) / 15.3; 
            let y = Math.sin(angle) * vis.radialScale(value) / 15; 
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
                  coordinates.push(vis.angleToCoordinatePath(angle, data_point[ft_name]));
            }
            //console.log(Object.keys(vis.counts));
            return coordinates;
      }
}