class radarChart {

      // Class structure adapted from programming assignment 3
      // https://github.com/UBC-InfoVis/447-materials/blob/25Jan/programming-assignments/skeletons/p2/js/barChart.js

      /**
       * Class constructor with initial configuration
       * @param {Object}
       */
      constructor(_config, _data) {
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
        this.data = _data;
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


        console.log("end of initVis radar");
      }
    
      updateVis() {
        let vis = this;
        vis.renderVis();
        console.log("end of updateVis radar");
      }
    
      renderVis() {
        let vis = this;
        console.log("end of renderVis radar");
      }
    }