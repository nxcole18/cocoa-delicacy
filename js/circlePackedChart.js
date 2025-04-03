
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
            tooltipPadding: 20,
            margin: { top: 30, right: 40, bottom: 10, left: 40 },
            legendWidth: 300,
            legendBarHeight: 10,
            legendColor: ["#ffffe5", "#ffffe5", "#fee391", "#fec44f", "#fe9929", "#ec7014", "#993404", "#662506", "#401703"], //light yellow -> dart brown
            colorscaleBreaks: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5],
            numChildCircleThreshold: 6, // number of child node threshold that decide label display 
            numNbthreshold: 20, // number of neighbor nodes  threshold that decide label display 
            maxLength: 15 // max length of label that can be displayed 
        };
        this.data = _data;
        this.initVis();
    }

    initVis() {
        let vis = this;
        vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;
        vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;

        // corlor scale 
        vis.colorScale = d3.scaleLinear().domain(vis.config.colorscaleBreaks).range(vis.config.legendColor);

        // initialize svg 
        vis.svg = d3.select(vis.config.parentElement).append('svg')
            .attr("viewBox", `-${vis.width / 2} -${vis.height / 2} ${vis.width} ${vis.height}`) // cordinate system , (0,0) is at the ceter of svg 
            .attr('width', vis.width)
            .attr('height', vis.height);

        // render title 
        vis.title = vis.svg.append("text")
            .attr("x", -vis.width / 2 + vis.config.margin.left)
            .attr("y", -vis.height / 2 + vis.config.margin.top + 90)
            .attr("text-anchor", "start")
            .attr("class", "dashboard2-title")
            .text("CHOCOLATE COMPANIES AND BARS");
        vis.title.raise(); // always on top
        vis.createHierarchyData();  // data processing
        vis.updateVis();
        vis.renderLegend();
        vis.renderNarrBox();
    }
    updateVis() {
        let vis = this;
        vis.renderVis();
        vis.renderNarrBox();
    }

    // modifed from https://observablehq.com/@d3/zoomable-circle-packing
    // Copyright 2021-2023 Observable, Inc.
    renderVis() {
        let vis = this;
        // zoom area is sqare 
        vis.zoomArea = {
            width: vis.height,
            height: vis.height
        };

        vis.packFunction = data => d3.pack()
            .size([vis.zoomArea.width, vis.zoomArea.height]) // rectangle space
            .radius(() => 1.4)
            .padding(2.5)(d3.hierarchy(data));
        vis.rootNode = vis.packFunction(vis.hierarchyData);
        // get the max depth of hierarchyData
        vis.descendants = vis.rootNode.descendants();
        vis.maxDepth = d3.max(vis.descendants, d => d.depth);

        vis.chartArea = vis.svg.append("g")
            .attr("class", "circle-packing-chart-group")
            .attr("transform", `translate(${((vis.width - vis.zoomArea.width) / 2)}, 0)`) // shift right,
        // clipping mask modified from https://github.com/UBC-InfoVis/447-materials/blob/25Jan/programming-assignments/skeletons/p1/js/timeline.js
        vis.chartArea.append('defs')
            .append('clipPath')
            .attr('id', 'circle-packing-chart-mask')
            .append('rect')
            .attr('width', vis.zoomArea.width)
            .attr('x', -vis.zoomArea.width / 2)  // Start from 0
            .attr('y', -vis.zoomArea.height / 2)
            .attr('height', vis.zoomArea.height);

        // Append nodes as groups  (circle + label)
        vis.node = vis.chartArea.append('g')
            .attr('clip-path', 'url(#circle-packing-chart-mask)');
        // Append circle to each node g
        // bar level circles have full opacity and intended color scale
        vis.circles = vis.node.selectAll("circle")
            .data(vis.descendants.slice(1))
            .join("circle")
            .attr("r", d => d.r)
            .style("fill", d => d.children ? "white" : vis.colorScale(d.data.rating))
            .style("fill-opacity", d => d.depth < vis.maxDepth ? 0.3 : 1)
            .classed("circle", true)
            .on("mouseover", function (event, d) {
                d3.select(this)
                    .style("stroke", "#cd7d15")
                    .style("stroke-width", 3);
                // hover bar level circle, should have tool tip
                //  used tool tip element from https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-linked-charts-dispatcher?file=%2Fjs%2Fscatterplot.js%3A122%2C11-134%2C16 
                if (d.depth > 0) {

                    d3.select('#tooltip')
                        .style('display', 'block')
                        .style('left', (event.pageX + vis.config.tooltipPadding) + 'px')
                        .style('top', (event.pageY + vis.config.tooltipPadding) + 'px')
                        .html(function (data) {
                            let tooltipData = d.data;
                            // Different tooltip for different depths
                            if (d.depth === vis.maxDepth) {
                                return `
                            <div class="tooltip-title">${tooltipData.barName}</div>
                            <div><i>Rating: ${tooltipData.rating}</i></div>
                            <ul>
                                <li>Manufacturer: ${tooltipData.manuf}</li>
                                <li>Manufacturer Location: ${tooltipData.manufCountry}, ${tooltipData.manufContinent}</li>
                                <li>Cocoa Percentage: ${(+tooltipData.percentage * 100).toFixed(0)}%</li>             
                            </ul>`;
                            } else if (d.depth === vis.maxDepth - 1) {
                                return `
                            <div class="tooltip-title">Manufacturer : ${tooltipData.name}</div>`;
                            } else if (d.depth === vis.maxDepth - 2) {
                                return `
                            <div class="tooltip-title">Country: ${tooltipData.name}</div>`;
                            } else {
                                return `
                            <div class="tooltip-title">Continent: ${tooltipData.name}</div>`;

                            }
                        });
                    // check if tool tip postion is out of bound 
                    vis.setTooltipPosition(event, '#tooltip', '#dashboard1', vis.config.tooltipPadding);
                }
            })
            .on("mouseout", function (event, d) {
                d3.select(this).style('stroke', 'none');
                d3.select('#tooltip').style('display', 'none');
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
            .attr("pointer-events", "none")
            .attr("text-anchor", "middle")
            .attr("class", 'circle-lable')
            .selectAll("text")
            .data(vis.descendants.filter(d => d.depth != vis.maxDepth)) // filter out bar level 
            .join("text")
            .style("fill-opacity", d => (d.parent === vis.rootNode) ? 1 : 0)  // if parent is rootnode (the first layer)
            .style("display", d => d.parent === vis.rootNode ? "inline" : "none")
            .text(d => d.data.name);

        // a title to indicate the level (lable) of selected circle
        vis.levelTitle = vis.svg.append("text")
            .attr("class", "level-indicator")
            .attr("x", -vis.width / 2 + vis.config.margin.left)
            .attr("y", -vis.height / 2 + vis.config.margin.top + 140)
            .style("font-size", "25px")
            .style("font-weight", "normal")
            .style("font-style", "italic")
            .style("fill", "#fff9e5")
            .style("paint-order", "stroke")
            .style("stroke", "#391b13")
            .style("stroke-width", "2px")
            .text("Current: World"); // default 

        vis.svg.on("click", (event) => vis.zoom(event, vis.rootNode));
        vis.curZoomedNode = vis.rootNode; // initialized
        // zoom to the postion of current node 
        vis.zoomTo([vis.curZoomedNode.x, vis.curZoomedNode.y, vis.curZoomedNode.r * 2])
    };

    // generate gradient legend color for rating 
    // modified form https://stackoverflow.com/questions/49739119/legend-with-smooth-gradient-and-corresponding-labels 
    renderLegend() {
        let vis = this;
        // Position the legend
        vis.legend = vis.svg.append('g')
            .attr('transform', `translate(${-vis.width / 2 + vis.config.margin.left}, ${-vis.height / 2 + vis.config.margin.top + 220})`);

        // Create linear gradient
        vis.legendColorGradient = vis.legend.append('defs')
            .append('linearGradient')
            .attr('id', 'linear-gradient')
            .attr('x1', '0%')
            .attr('y1', '0%')
            .attr('x2', '100%')
            .attr('y2', '0%');

        // Add color stops to the gradient, creation of offset is generated by Claude3.5
        // Create color stops based on breaks
        vis.config.colorscaleBreaks.forEach((breakValue, index) => {
            vis.legendColorGradient.append('stop')
                .attr('offset', `${(index / (vis.config.colorscaleBreaks.length)) * 100}%`)
                .attr('stop-color', vis.config.legendColor[index]);
        });

        // Create color ramp rectangle
        vis.legend.append('rect')
            .attr('width', vis.config.legendWidth)
            .attr('height', vis.config.legendBarHeight)
            .style('fill', 'url(#linear-gradient)');

        // Set up x-scale for legend axis
        vis.legendScale = d3.scaleLinear()
            .domain([1, 5])
            .range([0, vis.config.legendWidth]);

        // Create axis
        vis.xlegendAxis = d3.axisBottom(vis.legendScale)
            .tickValues(vis.config.colorscaleBreaks)
            .tickFormat(d3.format('.1f'));

        // axis group
        vis.xLegendAxisG = vis.legend.append('g')
            .attr('class', 'axis x-axis legend-axis')
            .attr('transform', `translate(0, ${vis.config.legendBarHeight})`)
            .call(vis.xlegendAxis)
            .selectAll('text')  // Select all text elements of the axis
            .style('font-size', '15px')  // Increase font size
            .style('fill', 'white')
            .style('stroke-width', 0);

        // legend title
        vis.legend.append('text')
            .attr('x', 0)
            .attr('y', -10)
            .style('font-size', '16px')
            .style('fill', 'white')
            .style('font-weight', 'bold')
            .text('Ratings (1 - 5)');
    }

    renderNarrBox() {
        let vis = this;

        vis.narrboxText = vis.svg.append("text")
            .attr("type", "text")
            .attr("class", "dashboard2-nboxtext")
            .attr("x", -vis.width / 2 + vis.config.margin.left)
            .attr("y", -vis.height / 2 + vis.config.margin.top + 550)
            .attr("text-anchor", "start")
            .text("This is the narrative and/or question that Dashboard 2 aims to answer.");

    }

    // convert cvs data to hierarchy json data, company_continent -> company_location -> company maunfacture -> specific_bean_origin_or_bar_name
    // learned from tutorial but did not resue code: https://observablehq.com/d/5685044cf69fabd4
    createHierarchyData() {
        let vis = this;
        vis.hierarchyData = { name: "World", children: [] };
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

    // modifed from https://observablehq.com/@d3/zoomable-circle-packing
    // Copyright 2021-2023 Observable, Inc.
    // zoom mechinsm
    zoomTo(v) {
        let vis = this;
        // v = {focus.x, focus.y, focus.r * 2}
        const k = (vis.height) / v[2]; // scaling factor based on radius and height so that zoomed in circle is fully visable 
        vis.curZoomedView = v;
        // tranform position of circles and labels 
        vis.circles.attr("transform", d => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k})`);
        vis.circles.attr("r", d => d.r * k);
        vis.label.attr("transform", d => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k})`);
    }
    // the zoom interaction of circle and lables 
    zoom(event, d) {
        let vis = this;
        vis.curZoomedNode = d;
        // transition animation 
        const transition = vis.node.transition()
            .duration(event.altKey ? 7500 : 750)
            .tween("zoom", d => {
                const i = d3.interpolateZoom(vis.curZoomedView, [vis.curZoomedNode.x, vis.curZoomedNode.y, vis.curZoomedNode.r * 2]);
                return t => vis.zoomTo(i(t));
            });

        // display label of the currently selected circle 
        let curLevel = vis.curZoomedNode.data.name;
        vis.levelTitle
            .text(`Current: ${curLevel}`)
            .style("opacity", 0)
            .transition()
            .duration(500) // also use transition 
            .style("opacity", 1);

        // lables are displayed for circles that is  1 level below the curret zoomed ones 
        vis.label
            .filter(function (d) {
                // if have more neighbours than numNbthreshold
                if (d.parent && d.parent.children.length > vis.config.numNbthreshold) {
                    // only display label if its children is more than numChircleLabeliDsplayed 
                    if (d.children.length >= vis.config.numChildCircleThreshold) {
                        return d.parent === vis.curZoomedNode || this.style.display === "inline";
                    }
                } else {
                    return d.parent === vis.curZoomedNode || this.style.display === "inline";
                }
            })
            .text(function (d) {
                const label = d.data.name;
                // if not root note and length smaller than max length, display the lable 
                return label.length > vis.config.maxLength && d.depth > 0 ? "" : label;
            })
            .transition(transition)
            .style("fill-opacity", d => d.parent === vis.curZoomedNode ? 1 : 0)
            .on("start", function (d) {
                if (d.parent === vis.curZoomedNode) {
                    this.style.display = "inline";
                }
            })
            .on("end", function (d) {
                if (d.parent !== vis.curZoomedNode) this.style.display = "none";
            });
    }

    // Set tooltip position so it is not cut off on the edge of screen
    // Code adapted from chatgpt, code was first used in geoMap.js
    // some minor changes on this file: added login for checking if top is higher than the bound 
    setTooltipPosition(event, tooltipSelector, containerSelector, padding) {
        const tooltip = d3.select(tooltipSelector);
        const tooltipNode = tooltip.node();
        const container = document.querySelector(containerSelector);
        const bounds = container.getBoundingClientRect();

        const tooltipWidth = tooltipNode.offsetWidth;
        const tooltipHeight = tooltipNode.offsetHeight;

        let mouseX = event.pageX;
        let mouseY = event.pageY;

        let left = mouseX + padding;
        let top = mouseY + padding;

        if (left + tooltipWidth > bounds.right) {
            left = mouseX - tooltipWidth - padding;
        }

        if (top + tooltipHeight > bounds.bottom) {
            top = mouseY - tooltipHeight - padding;
        }

        // check if top is higher than the bound
        if (top > bounds.top) {
            top = mouseY + padding;
        }

        tooltip
            .style('left', `${left}px`)
            .style('top', `${top}px`);
    }
}


