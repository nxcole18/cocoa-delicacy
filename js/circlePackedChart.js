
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
            svgPadding: 500, // left and right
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

        // initialize canvas elemement chart area
        // modified from https://gist.github.com/nbremer/667e4df76848e72f250b
        vis.svg = d3.select(vis.config.parentElement).append('svg')
            .attr("viewBox", `-${vis.width / 2} -${vis.height / 2} ${vis.width} ${vis.height}`) // cordinate system , (0,0) is at the ceter of svg 
            .attr('width', vis.width - vis.config.svgPadding)
            .attr('height', vis.height);

        // title 
        vis.svg.append("text")
            .attr("x", -vis.width / 2 + vis.config.margin.left)
            .attr("y", -vis.height / 2 + vis.config.margin.top)
            .attr("text-anchor", "start")
            .attr("class", "dashboard2-title")
            .style("font-size", "30px")
            .style("font-weight", "bold")
            .style("fill", "#ffffe5")
            .text("Chocolate Companies and Bars")

        vis.updateVis();
        vis.renderLegend();
    }
    updateVis() {
        let vis = this;
        // data processing
        vis.createHierarchyData();
        vis.renderVis();

        // for debug
        // console.log(vis.hierarchyData);

    }

    // modifed from https://observablehq.com/@d3/zoomable-circle-packing
    // Copyright 2021-2023 Observable, Inc.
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
        vis.node = vis.svg
            .append("g");

        // Append circle to each node g
        // bar level circles have full opacity and intended color scale
        vis.circles = vis.node.selectAll("circle")
            .data(vis.descendants.slice(1))
            .join("circle")
            // .attr("transform", d => `translate(${d.x},${d.y})`)
            .attr("r", d => d.r)
            .style("fill", d => d.children ? "white" : vis.colorScale(d.data.rating))
            .style("fill-opacity", d => d.depth < vis.maxDepth ? 0.3 : 1)
            .classed("circle", true)
            .on("mouseover", function (event, d) {
                console.log("d after hover:", d);
                d3.select(this)
                    .style("stroke", "#cd7d15").style("stroke-width", 3);
                // hover bar level circle, should have tool tip
                //  used tool tip element from https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-linked-charts-dispatcher?file=%2Fjs%2Fscatterplot.js%3A122%2C11-134%2C16 
                if (d.depth === vis.maxDepth) {
                    let data = d.data;
                    d3.select('#circle-packed-tooltip')
                        .style('display', 'block')
                        .style('left', (event.pageX + vis.config.tooltipPadding) + 'px')
                        .style('top', (event.pageY + vis.config.tooltipPadding) + 'px')
                        .html(`
                                <div class="circle-packed-tooltip-title">${data.barName}</div>
                                <div><i>Rating: ${data.rating}</i></div>
                                <ul>
                                    <li> Manufacturer: ${data.manuf} </li>
                                    <li>Company Location: ${data.manufCountry}, ${data.manufContinent} </li>
                                    <li>Cocao Percentage: ${data.percentage}</li>
                                    
                                </ul>
            `);

                }
            })
            .on("mouseout", function (event, d) {
                d3.select(this).style("stroke", "none");
            })
            

            .on("click", function (event, d) {
                event.stopPropagation(); // Prevent clicking background from resetting zoom

                // bar level circles should not be zoomed in 
                if (d.depth !== vis.maxDepth) {
                    vis.zoom(event, d);
                }
            });

        // generate lables for each continemt 
        vis.label = vis.node.append("g")
            .style("font", "20px sans-serif")
            .attr("pointer-events", "none")
            .attr("text-anchor", "middle")
            .classed("cont-lable", true)
            .selectAll("text")
            .data(vis.descendants.filter(d => d.depth != vis.maxDepth)) // filter out bar level 
            .join("text")
            .style("fill-opacity", d => (d.parent === vis.rootNode) ? 1 : 0)  // if parent is rootnode (the first layer)
            .style("display", d => d.parent === vis.rootNode ? "inline" : "none")
            .text(d => d.data.name);

        // https://observablehq.com/@d3/zoomable-circle-packing
        // Create the zoom behavior and zoom immediately in to the initial focus node.
        vis.svg.on("click", (event) => vis.zoom(event, vis.rootNode));

        vis.curZoomedNode = vis.rootNode; // initialized

        vis.zoomTo([vis.curZoomedNode.x, vis.curZoomedNode.y, vis.curZoomedNode.r * 2])


        // return svg.node();


    };

    // render lengend for color and correspoding rating range 
    renderLegend() {
        let vis = this;

        // use of getting number from color scale and use of invertExtent() generated through Chatgpt4o
        vis.legendQuatData = vis.colorScale.range().map(color => {
            return {
                color: color,
                label: vis.colorScale.invertExtent(color).map(d => d.toFixed(1)).join(" - ")
            };
        });
        // for debug 
        // console.log(vis.legendQuatData)
        vis.legendgroup = vis.svg
            .append("g")
            .attr('class', 'legend-group')
            .attr('width', vis.config.legendWidth)
            .attr('height', vis.config.legendHeight * 4)
            .style('fill', 'white')
            .attr("transform", `translate(${vis.width / 2 - 100}, ${- vis.height / 2 + vis.config.margin.top})`);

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

        // add title to the group, used Chatgpt 4o to debug the position of the title 
        vis.legendgroup.append("text")
            .attr("x", 0) // position relative to the legend group
            .attr("y", -10) // position above the legend items
            .attr('class', 'legent-group-title')
            .attr("text-anchor", "start")
            .style("font", "16px sans-serif")
            .style("font-weight", "bold")
            .text("Ratings");

    };

    // create hierarchy in data
    // company_continent -> company_location -> company maunfacture -> specific_bean_origin_or_bar_name
    // learned from tutorial but did not resue code: https://observablehq.com/d/5685044cf69fabd4
    createHierarchyData() {
        let vis = this;
        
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
                            manuf: d.company_manufacturer,
                            manufCountry: d.company_location,
                            manufContinent: d.company_continent
                        }))
                    };
                    vis.countryNode.children.push(vis.companyNode);
                });
                vis.continentNode.children.push(vis.countryNode);
            });
            vis.hierarchyData.children.push(vis.continentNode);
        })
    }

    // zoom mechinsm
    zoomTo(v) {
        let vis = this;
        // v = {focus.x, focus.y, focus.r * 2}
        const k = (vis.width-vis.config.svgPadding) / v[2]; // scaling factor based on radius 

        vis.curZoomedView = v; // what is view

        vis.circles.attr("transform", d => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k})`);
        vis.circles.attr("r", d => d.r * k);
        vis.label.attr("transform", d => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k})`);
    }

    zoom(event, d) {
        let vis = this;

        vis.curZoomedNode = d;
        console.log(vis.curZoomedNode, vis.curZoomedNode.x, vis.curZoomedNode.y, vis.curZoomedNode.r) // for debug 

        const transition = vis.svg.transition()
            .duration(event.altKey ? 7500 : 750)
            .tween("zoom", d => {
                const i = d3.interpolateZoom(vis.curZoomedView, [vis.curZoomedNode.x, vis.curZoomedNode.y, vis.curZoomedNode.r * 2]);
                return t => vis.zoomTo(i(t));
            });

        vis.label
            .filter(function (d) {
                return d.parent === vis.curZoomedNode || this.style.display === "inline";
            })
            .transition(transition)
            .style("fill-opacity", d => d.parent === vis.curZoomedNode ? 1 : 0)
            .on("start", function (d) {
                if (d.parent === vis.curZoomedNode) this.style.display = "inline";
            })
            .on("end", function (d) {
                if (d.parent !== vis.curZoomedNode) this.style.display = "none";
            });
    }

}