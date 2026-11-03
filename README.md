# RouteMap: a Power BI custom visual

A Power BI custom visual that draws delivery trips on an interactive map. Each trip is a line from origin to destination, coloured by category and thickened by trip count. Origin and destination dots are sized by total volume at that location.

Built with TypeScript, the Power BI Visuals SDK (`pbiviz`) and Leaflet.js on OpenStreetMap tiles.

## What's in this repo

- `routeMap/`: the visual's source (`src/`, `style/`, `capabilities.json`, `pbiviz.json`). Full feature list and data roles in [routeMap/README.md](routeMap/README.md).
- `routeMap/generate_trips.py`: generates the synthetic `trips.csv` used to test the visual.

## Run it

```bash
cd routeMap
npm install
npx pbiviz start      # serves the visual for Power BI's developer mode
npx pbiviz package    # builds the .pbiviz file to import into a report
```

All data is synthetic.
