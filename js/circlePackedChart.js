
class CirclePackedChart {
    /**
     * Class constructor with basic chart configuration
     * @param {Object}
     * @param {Array}
     */
    constructor(_config, _data) {
        this.config = {
            parentElement: _config.parentElement,
            containerWidth: 800,
            containerHeight: 900,
            tooltipPadding: 15,
            margin: { top: 120, right: 20, bottom: 20, left: 45 },
            legendWidth: 170,
            legendHeight: 8,
            legendRadius: 5,
        }
        this.data = _data;

        this.initVis();
    }

    initVis() {
        let vis = this;
        vis.width = vis.config.containerWidth - vis.config.margin.left - vis.config.margin.right;
        vis.height = vis.config.containerHeight - vis.config.margin.top - vis.config.margin.bottom;

        this.updateVis();
    }
    updateVis() {
        let vis = this;
        // create hierarchy in data
        // company_continent -> company_location ->specific_bean_origin_or_bar_name
        // followed tutorial:https://medium.com/nightingale/making-hierarchy-layouts-with-d3-hierarchy-fdb36d0a9c56 
        // https://observablehq.com/d/5685044cf69fabd4
        vis.hierarchyData = { name: "DefaultView", children: [] };
        // group data into nested groups

        vis.groupeData = d3.groups(vis.data, d => d.company_continent, d => d.company_location, d => d.company_manufacturer);

        // reformat data 
        vis.groupeData.forEach(([continent, country]) => {


            vis.continentNode = {
                name: continent,
                children: []
            };

            country.forEach(([country, company]) => {
                vis.countryNode = {
                    name: country,
                    children: []
                };

                company.forEach(([company, bars]) => {
                    console.log("company in grouped", company)  // company is contries now for some reson 
                    console.log("bars in grouped", bars)

                    vis.companyNode = {
                        name: company,
                        children: bars.map(d => ({
                            name: d.specific_bean_origin_or_bar_name,
                            rating: +d.rating,
                            percentage: d.cocoa_percent,
                            manufCountry: d.company_manufacturer
                        }))
                    };
                    vis.countryNode.children.push(vis.companyNode);
                });

                vis.continentNode.children.push(vis.companyNode);
            });
            vis.hierarchyData.children.push(vis.continentNode);
        })



        // for debug
        // console.log(vis.hierarchyData);



    }
    renderVis() { }






}