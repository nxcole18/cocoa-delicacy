class WordCloud {

      // Class structure adapted from the programming assignment 2
      // https://github.com/UBC-InfoVis/447-materials/blob/25Jan/programming-assignments/skeletons/p2/js/lexisChart.js

      /**
       * Class constructor with initial configuration
       * @param {Object}
       */
      constructor(_config, _data) {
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
            this.uniqueWords = [];
            this.words = [];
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
            // vis.displaySelection = vis.svg.append("text")
            //       .attr("font-family", "Lucida Console, Courier, monospace")
            //       .attr("text-anchor", "start")
            //       .attr("alignment-baseline", "hanging")
            //       .attr("x", 10)
            //       .attr("y", 10)
            //       .text("Default");

            /**
             * Initialize word data
             */
            vis.updateWords();

            // References https://observablehq.com/@contervis/clickable-word-cloud
            vis.fontScale = d3.scaleSqrt()
                  .domain([1, d3.max(this.words.map(d => d.size))])
                  .range([this.config.fontMin, this.config.fontMax]);

            // The following cloud implementation references
            // https://d3-graph-gallery.com/graph/wordcloud_size.html
            // https://observablehq.com/@d3/word-cloud
            // https://observablehq.com/@contervis/clickable-word-cloud
            // https://using-d3js.com/07_01_word_clouds.html
            vis.layout = d3.layout.cloud()
                  .size([vis.config.width, vis.config.height])
                  .words(vis.words)
                  .padding(3)
                  .rotate(() => 0)
                  .fontSize(d => vis.fontScale(d.size))
                  .on("end", words => {
                        console.log(words);
                        words.forEach(w => {
                              // format of a word object here
                              // {
                              //       "word": "muted",
                              //       "size": 12,
                              //       "font": "serif",
                              //       "style": "normal",
                              //       "weight": "normal",
                              //       "rotate": -90,
                              //       "padding": 1,
                              //       "width": 32,
                              //       "height": 71,
                              //       "xoff": 1856,
                              //       "yoff": 1683,
                              //       "x1": 16,
                              //       "y1": 34,
                              //       "x0": -16,
                              //       "y0": -30,
                              //       "hasText": true,
                              //       "x": -75,
                              //       "y": -42
                              //   }
                              vis.svg.append('text')
                                    .text(w.word)
                                    .attr("font-size", w.size)
                                    .attr("font", w.font)
                                    .attr("font-family", "Lucida Console, Courier, monospace")
                                    .attr("transform", `translate(${w.x + vis.config.width/2 - 10},${w.y + vis.config.height/2 + 10}) rotate(${w.rotate})`);
                        });
                  });
            vis.layout.start();

            console.log("end of initVis cloud");
      }


      updateVis() {
            /**
             * Prepare data and scales
             */
            let vis = this;
            vis.renderVis();
            console.log("end of updateVis cloud");
      }


      renderVis() {
            /**
             * Bind data to visual elements
             */
            let vis = this;


            console.log("end of renderVis cloud");
      }

      updateWords() {
            let vis = this;

            // update the word list
            // the resulting list will have items in the format of {word: "Word", count: "10"}

            let result = [];

            // get unique values of words
            // The implementation of this function references 
            // https://coreui.io/blog/how-to-get-unique-values-from-a-javascript-array/#handling-arrays-of-objects
            let uniqueWordObjs = vis.data.filter((value, index, self) =>
                  index === self.findIndex((t) => (
                        t.most_memorable_characteristic === value.most_memorable_characteristic
                  ))
            );
            vis.uniqueWords = uniqueWordObjs.map(d => d.most_memorable_characteristic);
            // console.log(`uniqueWords: ${vis.uniqueWords}`);
            // console.log(typeof(vis.uniqueWords[0]));

            // count most memorable characteristics
            vis.uniqueWords.forEach(word => {
                  // This code block references 
                  // https://stackoverflow.com/questions/45547504/counting-occurrences-of-particular-property-value-in-array-of-objects
                  let count = vis.data.filter(d => d.most_memorable_characteristic === word).length;
                  result.push({ word: word, size: count });
            });

            // console.log(result);
            vis.words = result;
            // [{text: "Word", size: num}...]
      }
}