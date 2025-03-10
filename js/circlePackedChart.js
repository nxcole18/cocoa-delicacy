
class CirclePackedChart {

    /**
     * Class constructor with basic chart configuration
     * @param {Object}
     * @param {Array}
     */
    constructor(_config, _data) {
        // ask chatgpt4.0 about how to get the size of parent ellement 
        this.parentElement = document.querySelector(_config.parentElement);
        this.boundingBox = this.parentElement.getBoundingClientRect();
        this.config = {
            parentElement: _config.parentElement,
            containerWidth: this.boundingBox.width,
            containerHeight: this.boundingBox.height,
            tooltipPadding: 15,
            svgPadding: 20,
            margin: { top: 30, right: 15, bottom: 10, left: 15 },
            legendWidth: 50,
            legendHeight: 8,
            legendRadius: 5,
            legendPadding: 5,
            colorscale: ["#ffffe5", "#fec44f", "#ec7014", "#8c2d04"],
        };
        this.data = _data;

        this.initVis();
    }

    initVis() {
        let vis = this;
        vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
        vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

        // color scale for ratings
        vis.colorScale = d3.scaleQuantize().domain(d3.extent(vis.data, d => d.rating)).range(this.config.colorscale);

        // initialize svg elemement chart area 
        vis.svg = d3.select(vis.config.parentElement).append('svg')
            .attr("viewBox", `0 0 ${vis.width} ${vis.height -50}`) // cordinate system 
            .attr('width', vis.width)
            .attr('height', vis.height);

        // title 
        vis.svg.append("text")
            .attr("x", 30)
            .attr("y", vis.config.margin.top)
            .attr("text-anchor", "start")
            .attr("class", "dashboard2-title")
            .style("font-size", "30px")
            .style("font-weight", "bold")
            .style("fill", "#ffffe5")
            .text("Chololate Companies and Bars")

        vis.updateVis();
        vis.renderLegend();
    }
    updateVis() {
        let vis = this;
        // create hierarchy in data
        // company_continent -> company_location ->specific_bean_origin_or_bar_name
        // modified from tutorial: https://medium.com/nightingale/making-hierarchy-layouts-with-d3-hierarchy-fdb36d0a9c56  and https://observablehq.com/d/5685044cf69fabd4
        vis.hierarchyData = { name: "DefaultView", children: [] };

        // group data into nested groups
        vis.groupeData = d3.groups(vis.data, d => d.company_continent, d => d.company_location, d => d.company_manufacturer);

        // reformat data into nest object with name and childen 
        vis.groupeData.forEach(([continent, country]) => {
            // continent node
            vis.continentNode = {
                name: continent,
                children: []
            };
            // country node 
            country.forEach(([country, company]) => {
                vis.countryNode = {
                    name: country,
                    children: []
                };
                // company node
                company.forEach(([company, bars]) => {
                    // for debug 
                    // console.log("company in grouped", company)  
                    // console.log("bars in grouped", bars)
                    vis.companyNode = {
                        name: company,
                        children: bars.map(d => ({
                            name: d.ref, // unique reference number 
                            barName: d.specific_bean_origin_or_bar_name,
                            rating: +d.rating,
                            percentage: d.cocoa_percent,
                            manufCountry: d.company_manufacturer
                        }))
                    };
                    vis.countryNode.children.push(vis.companyNode);
                });
                vis.continentNode.children.push(vis.countryNode);
            });
            vis.hierarchyData.children.push(vis.continentNode);
        })

        vis.renderVis();

        // for debug
        // console.log(vis.hierarchyData);

    }
    renderVis() {
        let vis = this;

        // use of pack() menthod modifed from https://observablehq.com/@d3/zoomable-circle-packing 
        // Copyright 2021-2023 Observable, Inc.
        vis.packFunction = data => d3.pack()
            .size([vis.width, vis.height])
            .radius(() => 1.4)
            .padding(2.5)(d3.hierarchy(data));

        vis.rootNode = vis.packFunction(vis.hierarchyData);
        // get the max depth of hierarchyData
        vis.descendants = vis.rootNode.descendants();
        vis.maxDepth = d3.max(vis.descendants, d => d.depth);

        // Append nodes as groups 
        vis.node = vis.svg.append("g")
            .selectAll("g")
            .data(vis.descendants.slice(1))
            .join("g")
            .attr("width", vis.width)
            .attr("height", vis.height)
            .attr("transform", d => `translate(${d.x},${d.y})`);

        // Append circle to each node g
        // bar level circles have full opacity and intended color scale
        vis.circles = vis.node.append("circle")
            .attr("r", d => d.r)
            .style("fill", d => d.children ? "white" : vis.colorScale(d.data.rating))
            .style("fill-opacity", d => d.depth < vis.maxDepth ? 0.3 : 1)
            .classed("circle", true)
            .on("mouseover", function (event, d) {
                d3.select(this)
                    .style("stroke", "#cd7d15").style("stroke-width", 3);
            })
            .on("mouseout", function (event, d) {
                d3.select(this).style("stroke", "none");
            });

        // modifed from https://observablehq.com/@d3/zoomable-circle-packing
        // Copyright 2021-2023 Observable, Inc.
        vis.continentlables = vis.svg.append("g")
            .style("font", "20px sans-serif")
            .attr("pointer-events", "none")
            .attr("text-anchor", "middle")
            .classed("cont-lable", true)
            .selectAll("text")
            .data(vis.descendants.filter(d => d.depth != vis.maxDepth)) // filter out bar level 
            .join("text")
            .style("fill-opacity", d => (d.parent === vis.rootNode) ? 1 : 0)  // if parent is rootnode (the first layer)
            .style("display", d => d.parent === vis.rootNode ? "inline" : "none")
            .attr("x", d => d.x)
            .attr("y", d => d.y)
            .text(d => d.data.name);

    };

    renderLegend() {
        let vis = this;

        // use of getting number from color scale and use of invertExtent is search through chatgpt4.0
        vis.legendQuatData = vis.colorScale.range().map(color => {
            return {
                color: color,
                label: vis.colorScale.invertExtent(color).map(d => d.toFixed(1)).join(" - ")
            };
        });

        console.log(vis.legendQuatData)

        // modifed from https://codesandbox.io/p/sandbox/github/UBC-InfoVis/436V-materials/tree/main/case-studies/case-study_drought?file=%2Fjs%2FtimelineHeatmap.js

        vis.legendgroup = vis.svg
            .append("g")
            .attr('class', 'legend-group')
            .attr('width', vis.config.legendWidth)
            .attr('height', vis.config.legendHeight * 4)
            .style('fill', 'white')
            .attr("transform", `translate(${vis.width - vis.config.legendWidth - 100}, 20)`);

        // Create a group for each legend element
        vis.legendElement = vis.legendgroup.selectAll(".legend-element")
            .data(vis.legendQuatData)
            .join("g")
            .attr("class", "legend-element")
            // Position vertically based on its index and 5 padding
            .attr("transform", (d, i) => `translate(0, ${i * (vis.config.legendHeight + 5)})`);

        // Append a circle to each legend element group
        vis.legnedCircles = vis.legendElement.append("circle")
            .attr("r", vis.config.legendRadius)
            .style("fill", d => d.color);

        // Append a text to each legend element group
        vis.legendElement.append("text")
            .data(vis.legendQuatData)
            .attr("x", 10)
            .attr("dy", 5)
            .style("font", "15px sans-serif")
            .text(d => d.label);

        // add title to the group 
        vis.legendgroup.append("text")
            .attr("x", 0) // position relative to the legend group; adjust as needed
            .attr("y", -10) // position above the legend items
            .attr('class', 'legent-group-title')
            .attr("text-anchor", "start")
            .style("font", "16px sans-serif")
            .style("font-weight", "bold")
            .text("Ratings");



    }


}