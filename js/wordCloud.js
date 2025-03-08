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
          containerHeight:500,
          margin: {
            top: 15,
            right: 15,
            bottom: 20,
            left: 25
          }
        }
        this.data = _data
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

        console.log("end of initVis cloud");
      }
    
    
      updateVis() {
        let vis = this;
        vis.renderVis();
        console.log("end of updateVis cloud");
      }
    
    
      renderVis() {
        let vis = this;
        console.log("end of renderVis cloud");
      }
    }