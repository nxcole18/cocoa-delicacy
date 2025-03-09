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
            this.updateCounts();
            this.percent = 0.5; // to be updated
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
                  .domain([0, 10]) // TODO update in updateVis
                  .range([0, vis.config.containerWidth/2.5]);
            vis.ticks = [2, 4, 6, 8, 10]; // TODO to updateVis

            console.log("end of initVis radar");
      }

      updateVis() {
            let vis = this;
            // vis.radialValue = 

            // vis.radialScale.domain([0, d3.max(vis.data, vis.yValue)]);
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
                              .attr("stroke", "gray")
                              .attr("r", d => vis.radialScale(d))
                  );
            
            const labels = vis.svg.selectAll(".ticklabel")
                  .data(vis.ticks)
                  .join(
                        enter => enter.append("text")
                              .attr("class", "ticklabel")
                              .attr("x", vis.config.containerWidth / 4 + 5) // TODO: reposition
                              .attr("y", d => vis.config.containerHeight / 4 - this.radialScale(d)) // TODO: reposition
                              .text(d => d.toString())
                  );

            console.log(vis.counts);
            vis.featureData = Object.keys(vis.counts).map((f, i) => {
                  let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                        return {
                              "name": f,
                              "angle": angle,
                              "line_coord": this.angleToCoordinate(angle, 10), // TODO: reposition (the 10 is random)
                              "label_coord": this.angleToCoordinate(angle, 10.5) // TODO: reposition (the 10.5 is random)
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
                              .attr("stroke","black")
                  );
            
            // draw axis label
            const lavels = vis.svg.selectAll(".axislabel")
                  .data(vis.featureData)
                  .join(
                        enter => enter.append("text")
                              .attr("x", d => d.label_coord.x)
                              .attr("y", d => d.label_coord.y)
                              .text(d => d.name)
                  );

            let line = d3.line()
                  .x(d => d.x)
                  .y(d => d.y);

            // draw the path element
            const path = vis.svg.selectAll("path")
                  .data([vis.counts])
                  .join(
                        enter => enter.append("path")
                              .datum(d => vis.getPathCoordinates(d))
                              .attr("d", line)
                              .attr("stroke-width", 3)
                              .attr("stroke", (_, i) => "darkbrown")
                              .attr("fill", (_, i) => "darkbrown")
                              .attr("stroke-opacity", 1)
                              .attr("opacity", 0.5)
                  );

            console.log("end of renderVis radar");
      }

      updateCounts(){
            let vis = this;
            /**
             * Update counts for the flavour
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
            });
            console.log(counts);
            vis.counts = counts;
      }

      // The following function references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
      angleToCoordinate(angle, value){
            let vis = this;
            let x = Math.cos(angle) * this.radialScale(value); // TODO: reposition
            let y = Math.sin(angle) * this.radialScale(value); // TODO: reposition
            return {"x": vis.config.containerWidth / 2 + x, "y": vis.config.containerHeight / 2 - y};
      }

      // The following function references
      // https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart
      getPathCoordinates(data_point){
            let vis = this;
            let coordinates = [];
            for (var i = 0; i < Object.keys(vis.counts).length; i++){
                let ft_name = Object.keys(vis.counts)[i];
                let angle = (Math.PI / 2) + (2 * Math.PI * i / Object.keys(vis.counts).length);
                coordinates.push(vis.angleToCoordinate(angle, data_point[ft_name]));
            }
            return coordinates;
      }
}