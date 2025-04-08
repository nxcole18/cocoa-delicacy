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
                  containerWidth: document.getElementsByClassName('wordcloud-container')[0].offsetWidth,
                  containerHeight: document.getElementsByClassName('wordcloud-container')[0].offsetHeight,
                  margin: {
                        top: 5,
                        right: 5,
                        bottom: 5,
                        left: 5
                  },
                  fontMin: 6,
                  fontMax: 46,
            }
            this.data = _data;
            this.words = [];
            this.selectedFlavours = [null, null, null];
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


            // Font scale references https://observablehq.com/@contervis/clickable-word-cloud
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
            // Font scale references https://observablehq.com/@contervis/clickable-word-cloud
            vis.fontScale.domain([1, d3.max(vis.words.map(d => d.count))])
            vis.renderVis();
      }


      renderVis() {
            /**
             * Bind data to visual elements
             */
            let vis = this;

            // The following cloud implementation references
            // https://d3-graph-gallery.com/graph/wordcloud_size.html ,
            // https://observablehq.com/@d3/word-cloud
            // https://observablehq.com/@contervis/clickable-word-cloud ,
            // https://using-d3js.com/07_01_word_clouds.html
            // https://github.com/jasondavies/d3-cloud/blob/master/examples/node.js
            // Classed notation and idea for using separate "handle" functions https://observablehq.com/@panningforbacon/word-cloud

            vis.layout = d3.layout.cloud()
                  .size([vis.config.width, vis.config.height])
                  .words(vis.words)
                  .padding(3)
                  .rotate(() => 0)
                  .fontSize(d => vis.fontScale(d.count))
                  .on("end", words => {
                        words.forEach(w => {
                              vis.svg.append('text')
                                    .text(w.key)
                                    .attr("font-size", w.size)
                                    .attr("font", w.font)
                                    .attr("font-family", "Lucida Console, Courier, monospace") // References https://observablehq.com/@contervis/clickable-word-cloud
                                    .attr("transform", `translate(${w.x + vis.config.width / 2 - 10},${w.y + vis.config.height / 2 + 10}) rotate(${w.rotate})`)
                                    .classed("word-default", true)
                                    // The cursor style below references https://stackoverflow.com/questions/36326683/d3-js-how-can-i-set-the-cursor-to-hand-when-mouseover-these-elements-on-svg-co
                                    .style('cursor', 'default')
                                    .on("mouseover", handleHover)
                                    .on("mouseout", handleMouseout)
                                    .on("click", handleClick);

                              function handleHover() {
                                    d3.select(this).classed("word-hovered", true);
                              }

                              function handleMouseout() {
                                    d3.select(this).classed("word-hovered", false);
                              }

                              function handleClick() {
                                    var clicked = d3.select(this);
                                    let flavour = clicked.text();

                                    // Guard for selecting only up to 3 words at a time

                                    if (Object.values(vis.selectedFlavours).filter(elem => elem).length < 3) {
                                          // select or deselect (flip) if currently less than 3 flavours are selected
                                          clicked.classed("word-selected", !clicked.classed("word-selected"));
                                    } else {
                                          // not to select if 3 flavours are already selected
                                          clicked.classed("word-selected", false);
                                    }

                                    // Add the flavour if it is selected; otherwise, delete it

                                    if (clicked.classed("word-selected")) {
                                          for (let i = 0; i < 3; i++) {
                                                if (!vis.selectedFlavours[i]) {
                                                      vis.selectedFlavours[i] = flavour;
                                                      vis.radars[i].updateFlavour(flavour);
                                                      break;
                                                }
                                          }
                                    } else {
                                          for (let i = 0; i < 3; i++) {
                                                if (vis.selectedFlavours[i] == flavour) {
                                                      vis.selectedFlavours[i] = null;
                                                      vis.radars[i].unselected();
                                                      break;
                                                }
                                          }
                                    }
                              }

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