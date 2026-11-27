# RouteMap: a Power BI custom visual

**Draws trips as lines on an interactive map inside Power BI, coloured by category and weighted by volume, which the built-in map visuals can't do.**

[![License: MIT](https://img.shields.io/badge/license-MIT-teal.svg)](LICENSE) · [On kevinyy.com](https://www.kevinyy.com/#p-power-bi-route-map)

## What it shows
- **The problem:** Power BI's built-in maps plot points, not journeys, so route-level patterns are hard to see.
- **The approach:** a custom visual in TypeScript with the Power BI Visuals SDK and Leaflet on OpenStreetMap tiles. Each trip is a line from origin to destination; origin and destination dots are sized by total trips.
- **The result:** a `.pbiviz` file any report can import, with eight data roles (origin and destination coordinates and names, category, trip ID).

## Run it
```bash
cd routeMap && npm install
npx pbiviz start      # serve the visual for Power BI's developer mode
npx pbiviz package    # build the .pbiviz to import into a report
```

## How it works
- `routeMap/capabilities.json` declares the data roles and formatting options.
- `routeMap/src/visual.ts` groups rows into trips, draws the lines and dots with Leaflet, and adds tooltips.
- Full feature list in [routeMap/README.md](routeMap/README.md).

## Data
`routeMap/generate_trips.py` writes `trips.csv`: 200 synthetic trips between US cities.

## Limits and next steps
- **A screenshot from a report** belongs at the top of this README.
- **Leaflet tiles load from OpenStreetMap,** so the visual needs internet access in the report.

MIT licensed. By [Kevin Y](https://www.kevinyy.com/).
