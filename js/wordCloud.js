// import flavourSelectionUpdate from './js/main.js';

class WordCloud {

      // Class structure adapted from the programming assignment 2
      // https://github.com/UBC-InfoVis/447-materials/blob/25Jan/programming-assignments/skeletons/p2/js/lexisChart.js

      /**
       * Class constructor with initial configuration
       * @param {Object}
       */
      constructor(_config, _data, _radars) {
            this.config = {
                  parentElement: _config.parentElement,
                  containerWidth: 500,
                  containerHeight: 500,
                  margin: {
                        top: 15,
                        right: 15,
                        bottom: 20,
                        left: 25
                  },
                  fontMin: 6,
                  fontMax: 46,
            }
            this.data = _data;
            this.words = [];
            this.selectedFlavours = [];
            this.currentSelectionIndex = 0;
            this.radars = _radars;
            this.updateWords();
            this.initVis();
      }

      initVis() {
            let vis = this;

            /**
             * Size and position settings
             */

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
                  .attr('transform', `translate(${vis.config.margin.left},${vis.config.margin.top})`)
                  .attr("text-anchor", "middle");;


            // References https://observablehq.com/@contervis/clickable-word-cloud
            vis.fontScale = d3.scaleSqrt()
                  .range([vis.config.fontMin, vis.config.fontMax]);

            vis.updateVis();
      }


      updateVis() {
            /**
             * Prepare data and scales
             */
            let vis = this;
            vis.updateWords();
            vis.fontScale.domain([1, d3.max(vis.words.map(d => d.count))])
            vis.renderVis();
      }


      renderVis() {
            /**
             * Bind data to visual elements
             */
            let vis = this;

            // The following cloud implementation references
            // https://d3-graph-gallery.com/graph/wordcloud_size.html
            // https://observablehq.com/@d3/word-cloud
            // https://observablehq.com/@contervis/clickable-word-cloud
            // https://using-d3js.com/07_01_word_clouds.html
            // https://github.com/jasondavies/d3-cloud/blob/master/examples/node.js
            vis.layout = d3.layout.cloud()
                  .size([vis.config.width, vis.config.height])
                  .words(vis.words)
                  .padding(3)
                  .rotate(() => 0)
                  .fontSize(d => vis.fontScale(d.count))
                  .on("end", words => {
                        words.forEach(w => {
                              // format of a word object w here is
                              // {
                              //       "key": "light color",
                              //       "count": 12,
                              //       "font": "serif",
                              //       "style": "normal",
                              //       "weight": "normal",
                              //       "rotate": 0,
                              //       "size": 6,
                              //       "padding": 3,
                              //       "width": 64,
                              //       "height": 12,
                              //       "xoff": 1632,
                              //       "yoff": 92,
                              //       "x1": 32,
                              //       "y1": 5,
                              //       "x0": -32,
                              //       "y0": -6,
                              //       "hasText": true,
                              //       "x": -36,
                              //       "y": -96
                              //   }
                              // console.log(w);
                              vis.svg.append('text')
                                    .text(w.key)
                                    .attr("font-size", w.size)
                                    .attr("font", w.font)
                                    .attr("font-family", "Lucida Console, Courier, monospace") // References https://observablehq.com/@contervis/clickable-word-cloud
                                    .attr("transform", `translate(${w.x + vis.config.width / 2 - 10},${w.y + vis.config.height / 2 + 10}) rotate(${w.rotate})`)
                                    .on("click", function (event, d) {
                                          const clicked = d3.select(this);
                                          console.log("clicked ", clicked.text());

                                          if (vis.selectedFlavours.length < 3) {
                                                vis.selectedFlavours.push(clicked.text());
                                          } else {
                                                vis.selectedFlavours[vis.currentSelectionIndex] = clicked.text();
                                          }

                                          // Differentr logic here
                                          // vis.radars[vis.currentSelectionIndex].updateVisWithNewFlavour(clicked.text());
                                          vis.radars[vis.currentSelectionIndex].updateFlavour(clicked.text());
                                          // vis.radars[vis.currentSelectionIndex].updateVis();
                                          vis.currentSelectionIndex = vis.currentSelectionIndex + 1 < 3 ? vis.currentSelectionIndex + 1 : 0;
                                    });
                        });
                  });
            vis.layout.start();
      }

      updateWords() {
            let vis = this;

            // update the word list
            // the resulting list will have items in the format of {key: "Word", count: "10"}

            const aggregatedDataMap = d3.rollups(vis.data, v => v.length, d => d.most_memorable_characteristic);
            vis.words = Array.from(aggregatedDataMap, ([key, count]) => ({ key, count }));
      }
}