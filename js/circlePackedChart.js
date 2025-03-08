
class CirclePackedChart {

    /**
     * Class constructor with basic chart configuration
     * @param {Object}
     * @param {Array}
     */
    constructor(_config, _data) {
        this.parentElement = document.querySelector(_config.parentElement);
        this.config = {
            parentElement: _config.parentElement,
            containerWidth: this.parentElement.clientWidth, // TODO the width is too narrow
            containerHeight: this.parentElement.clientHeight,
            tooltipPadding: 15,
            margin: { top: 120, right: 15, bottom: 15, left: 15 },
            legendWidth: 170,
            legendHeight: 8,
            legendRadius: 5,
            colorscale: ["#8c2d04", "#ec7014", "#fec44f", "#ffffe5"]
        }
        this.data = _data;

        this.initVis();
    }

    initVis() {
        let vis = this;
        vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
        vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

        // color scale for ratings: TODO
        // vis.colorScale = d3.scaleLinear().domain(d.rating.extend()),range()

        // initialize svg elemement chart area 
        vis.svg = d3.select(vis.config.parentElement).append('svg')
            .attr('width', vis.config.containerWidth)
            .attr('height', vis.config.containerHeight)

        this.updateVis();
        this.renderVis();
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

        // for debug
        // console.log(vis.hierarchyData);

    }
    renderVis() {
        let vis = this;

        // use of pack() menthod modifed from https://observablehq.com/@d3/zoomable-circle-packing 
        // Copyright 2021-2023 Observable, Inc.
        const pack = data => d3.pack()
            .size([vis.width, vis.height])
            .padding(6)(d3.hierarchy(data).sum(() => 6))
            ;

        vis.rNodes = pack(vis.hierarchyData);
        

        // Append nodes as groups so each group can have a circle + text
        vis.node = vis.svg.append("g")
            .selectAll("g") // Create a group for each node
            // .data(vis.rNodes.descendants())
            .data(vis.rNodes.descendants().filter(d => d.data.name !== "DefaultView")) // Filter out "DefaultView" so that there will not be a outer circle 
            .join("g")
            .attr("width", vis.width)
            .attr("height", vis.height)
            .attr("transform", d => `translate(${d.x},${d.y})`);

        // Append circle
        vis.node.append("circle")
            .attr("r", d => d.r)
            .style("fill", d => d.children ? "white" : "brown")
            .style("stroke", "black")
            .style("stroke-width", 1);
            // .on("mouseover", function () { d3.select(this).attr("stroke", "red"); })
            // .on("mouseout", function () { d3.select(this).attr("stroke", null); });

    }


}