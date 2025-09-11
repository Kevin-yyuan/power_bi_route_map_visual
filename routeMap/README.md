# RouteMap Power BI Custom Visual

This Power BI custom visual renders delivery trips on a map. It draws lines for individual trips and dynamically sized circles at origin and destination points based on trip volume.

It uses Leaflet.js with an OpenStreetMap base layer to provide a familiar and interactive map experience.

## Features

- **Trip Lines**: Connects origin and destination points for each trip.
- **Dynamic Line Color**: Line color is determined by the `Category` data field.
- **Dynamic Line Thickness**: Line thickness is based on the `Trip Count` for that specific route.
- **Origin & Destination Dots**: Renders circles at all unique origin (green) and destination (red) locations.
- **Aggregated Dot Sizing**: The size of each dot is based on the total aggregated trip count for that location (i.e., the sum of all trips that start or end there).
- **Informative Tooltips**: Hover over any line or dot to see detailed information about the specific trip or the aggregated location data.
- **Fallback Message**: Displays a user-friendly message if the required latitude/longitude data is not provided.

## Data Roles

To use this visual, you need to provide the following data fields:

- **Origin Latitude**: (Numerical) The latitude of the trip's origin.
- **Origin Longitude**: (Numerical) The longitude of the trip's origin.
- **Destination Latitude**: (Numerical) The latitude of the trip's destination.
- **Destination Longitude**: (Numerical) The longitude of the trip's destination.
- **Origin Location Name**: (Text) The name of the origin location for tooltips.
- **Destination Location Name**: (Text) The name of the destination location for tooltips.
- **Category**: (Categorical) A category used to determine the color of the trip line.
- **Trip Count**: (Numerical) A value associated with each trip, used for line thickness and for aggregating the total volume at origins/destinations.

## How to Build the Visual

To build this project from the source code, follow these steps:

1.  **Prerequisites**: Ensure you have Node.js and npm installed. You also need the Power BI Visuals Tools:
    ```bash
    npm install -g powerbi-visuals-tools
    ```

2.  **Install Dependencies**: Clone the repository and navigate to the project folder. Then, run:
    ```bash
    npm install
    ```

3.  **Package the Visual**: To create the `.pbiviz` file, run:
    ```bash
    pbiviz package
    ```

This will create the visual package in the `dist/` directory.

## How to Use in Power BI

1.  Download the latest `RouteMap.pbiviz` file from the [Releases](https://github.com/your-username/your-repo/releases) page of this repository.
2.  In Power BI, on the Visualizations pane, click the ellipsis (`...`) and select `Import a visual from a file`.
3.  Select the downloaded `.pbiviz` file.
4.  The RouteMap visual will appear in your visualizations pane. Click it to add it to your report and then map your data to the fields listed above.

## Key Dependencies

- [Leaflet.js](https://leafletjs.com/)
- [D3.js](https://d3js.org/)
- [Power BI Visuals SDK](https://github.com/microsoft/PowerBI-visuals-tools)
