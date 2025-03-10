# D3 Project Starter Template

## Credits

### index.html
URL: https://www.youtube.com/watch?v=KAG5wNPdoTw \
What it was used for: Creating the scroll functionality \
What was changed (degree of change of code): Minor changes

URL: https://d3-graph-gallery.com/graph/wordcloud_size.html \
What it was used for: loading the d3-cloud library \
What was changed (degree of change of code): Unchanged


### css/style.css

URL: https://www.youtube.com/watch?v=KAG5wNPdoTw \
What it was used for: Creating the scroll functionality \
What was changed (degree of change of code): Minor changes

URL: https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-behavior \
What it was used for: To allow smooth scroll \
What was changed (degree of change of code): Unchanged

URL: https://www.color-hex.com/color-palette/5253 \
What it was used for: To choose colours in hex value from the colour palette \
What was changed (degree of change of code): N/A

URL: https://www.color-hex.com/color-palette/22298 \
What it was used for: To choose colours in hex value from the colour palette \
What was changed (degree of change of code): N/A

URL: https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map \
What it was used for: Tooltip and map css \
What was changed (degree of change of code): Minor changes in map color

### js/main.js

URL:  https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fmain.js \
https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fjs%2Fmain.js \
What it was used for: General code structure of main.js \
What was changed (degree of change of code): Only used the structure and implemented the actual data processing based on this project

### js/barchart.js

URL:  https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-static-bar-chart?file=%2Fjs%2Fbarchart.js%3A1%2C1-123%2C2 \
What it was used for:  Template of the bar chart \
What was changed (degree of change of code): Adapted to fit this project's data, title, color scheme, and interactivity.

### js/barchartAndMapDataProcessing.js

URL:  ChatGPT \
What it was used for: Data processing of importer-exporter pairs and bean origins \
What was changed (degree of change of code): Minor tweaks to fit this project's data

### js/geoMap.js

URL: https://codesandbox.io/p/sandbox/github/UBC-InfoVis/2021-436V-examples/tree/master/d3-symbol-map?file=%2Fdata%2Fworld_wonders.csv%3A8%2C47 \
What it was used for: Template of the geoMap \
What was changed (degree of change of code): Adapted to fit this project's data, title, color scheme, and interactivity

URL: https://d3js.org/d3-geo/path \
What it was used for: Lines that connect between exporters and importers on the map \
What was changed (degree of change of code): Unchanged

URL: ChatGPT \
What it was used for: Make the lines curved on the map \
What was changed (degree of change of code): Minor tweaks to fit this project's data

### js/circlePackedChart.js
Use of chatGPT 4o:
  - in constructor, used chatGPT to learn about how to get the size of parent ellement using getBoundingClientRect()
  - in renderLegend(), used chatGPT the search how to get the numeric domain range used to assign to each color in .scaleQuantize() and changed to legent title. The generated code (line 171 to 174) is directly used
  - in renderLegend(), used to debug the position of lengend group title by copy the code block, the generated, debugged code is directly used (line 207 and 215)

URL: https://observablehq.com/d/5685044cf69fabd4 \
What it was used for: Changing the cvs data to hieracal format in updateVis() \
What was changed (degree of change of code): The use of d3.group() and d3.hierarchy() and learned from the 2 website. But the algorithm is modifed greatly to fit the nested hieracal project in this project by using forEach loop \

URL: https://observablehq.com/@d3/zoomable-circle-packing \
What it was used for:  Used of d3.pack(); Lables on the circle in renderVis() \
What was changed (degree of change of code): 
- Instead of using .sum() and .sort() to set the ratio radius and sequence of the circle circle. In the project .pack.radius() is used directly set the smallest circle's radius. 
- The lable of the circle is modied by changing the binding data, condition for fill-opacity 

URL: https://colorbrewer2.org/#type=sequential&scheme=BuPu&n=9 \
What it was used for:  Color scale for rating \
What was changed (degree of change of code): NA
 
### js/wordCloud.js

URL: https://observablehq.com/@contervis/clickable-word-cloud \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://d3-graph-gallery.com/graph/wordcloud_size.html \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://observablehq.com/@d3/word-cloud \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://observablehq.com/@contervis/clickable-word-cloud \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://using-d3js.com/07_01_word_clouds.html \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://github.com/jasondavies/d3-cloud/blob/master/examples/node.js \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://observablehq.com/@contervis/clickable-word-cloud (for title) \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://coreui.io/blog/how-to-get-unique-values-from-a-javascript-array/#handling-arrays-of-objects \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://stackoverflow.com/questions/45547504/counting-occurrences-of-particular-property-value-in-array-of-objects \
What it was used for:  \
What was changed (degree of change of code): 


### js/radarChart.js

URL: https://yangdanny97.github.io/blog/2019/03/01/D3-Spider-Chart \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://observablehq.com/@contervis/clickable-word-cloud \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://www.color-hex.com/color-palette/22298 \
What it was used for:  \
What was changed (degree of change of code): 

URL: https://www.color-hex.com/color-palette/22298 \
What it was used for:  \
What was changed (degree of change of code): 
