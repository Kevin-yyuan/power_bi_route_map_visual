/*
*  Power BI Visualizations
*
*  Copyright (c) Microsoft Corporation
*  All rights reserved.
*  MIT License
*
*  Permission is hereby granted, free of charge, to any person obtaining a copy
*  of this software and associated documentation files (the ""Software""), to deal
*  in the Software without restriction, including without limitation the rights
*  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
*  copies of the Software, and to permit persons to whom the Software is
*  furnished to do so, subject to the following conditions:
*
*  The above copyright notice and this permission notice shall be included in
*  all copies or substantial portions of the Software.
*
*  THE SOFTWARE IS PROVIDED *AS IS*, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
*  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
*  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
*  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
*  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
*  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
*  THE SOFTWARE.
*/
"use strict";

import * as d3 from "d3";
import * as L from 'leaflet';
import { Visual } from "./visual";

import powerbi from "powerbi-visuals-api";
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;

import "./../style/visual.less";


export class RouteMap implements IVisual {
    private map: L.Map;
    private target: HTMLElement;
    private fallbackMessage: HTMLElement;
    private tripLayer: L.FeatureGroup;

    constructor(options: VisualConstructorOptions) {
        this.target = options.element;
        this.target.classList.add("routemap-visual");

        const mapContainer = document.createElement("div");
        mapContainer.id = "map";
        this.target.appendChild(mapContainer);

        this.fallbackMessage = document.createElement("div");
        this.fallbackMessage.classList.add("fallback-message");
        this.fallbackMessage.style.display = "none";
        this.target.appendChild(this.fallbackMessage);

        this.map = L.map(mapContainer).setView([51.505, -0.09], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(this.map);

        this.tripLayer = L.featureGroup().addTo(this.map);
    }

    public update(options: VisualUpdateOptions) {
        this.tripLayer.clearLayers();

        const dataView = options.dataViews && options.dataViews[0];
        if (!dataView || !dataView.categorical || !dataView.categorical.values || dataView.categorical.values.length < 5) {
            this.showFallbackMessage("Please add Latitude and Longitude data to the required fields to render the map.");
            return;
        }

        const categorical = dataView.categorical;
        const category = categorical.categories ? categorical.categories[0] : null;

        const originLatIndex = this.getColumnIndex(categorical.values, "originLatitude");
        const originLonIndex = this.getColumnIndex(categorical.values, "originLongitude");
        const destLatIndex = this.getColumnIndex(categorical.values, "destinationLatitude");
        const destLonIndex = this.getColumnIndex(categorical.values, "destinationLongitude");
        const tripCountIndex = this.getColumnIndex(categorical.values, "tripCount");
        const originNameIndex = this.getColumnIndex(categorical.values, "originLocationName");
        const destNameIndex = this.getColumnIndex(categorical.values, "destinationLocationName");
        const categoryIndex = this.getColumnIndex(categorical.values, "category");

        if (originLatIndex === -1 || originLonIndex === -1 || destLatIndex === -1 || destLonIndex === -1 || tripCountIndex === -1) {
            this.showFallbackMessage("Please add all required data fields (Latitudes, Longitudes, Trip Count) to render the map.");
            return;
        }

        this.hideFallbackMessage();

        const trips = [];
        const originTotals = new Map<string, { count: number, name: string }>();
        const destinationTotals = new Map<string, { count: number, name: string }>();

        const rowCount = categorical.values[0].values.length;
        for (let i = 0; i < rowCount; i++) {
            const trip = {
                originLat: categorical.values[originLatIndex].values[i] as number,
                originLon: categorical.values[originLonIndex].values[i] as number,
                destLat: categorical.values[destLatIndex].values[i] as number,
                destLon: categorical.values[destLonIndex].values[i] as number,
                tripCount: categorical.values[tripCountIndex].values[i] as number,
                originName: originNameIndex > -1 ? categorical.values[originNameIndex].values[i] as string : "N/A",
                destName: destNameIndex > -1 ? categorical.values[destNameIndex].values[i] as string : "N/A",
                category: category ? category.values[i] as string : "Default"
            };

            if (trip.originLat && trip.originLon && trip.destLat && trip.destLon && trip.tripCount) {
                trips.push(trip);

                const originKey = `${trip.originLat},${trip.originLon}`;
                const destKey = `${trip.destLat},${trip.destLon}`;

                const currentOrigin = originTotals.get(originKey) || { count: 0, name: trip.originName };
                currentOrigin.count += trip.tripCount;
                originTotals.set(originKey, currentOrigin);

                const currentDest = destinationTotals.get(destKey) || { count: 0, name: trip.destName };
                currentDest.count += trip.tripCount;
                destinationTotals.set(destKey, currentDest);
            }
        }

        if (trips.length === 0) {
            this.showFallbackMessage("No valid trip data to display.");
            return;
        }

        const tripCounts = trips.map(d => d.tripCount);
        const allAggregatedCounts = [...Array.from(originTotals.values()).map(v => v.count), ...Array.from(destinationTotals.values()).map(v => v.count)];

        const lineColorScale = d3.scaleOrdinal(d3.schemeCategory10);
        const lineThicknessScale = d3.scaleLinear().domain(d3.extent(tripCounts)).range([2, 10]);
        const dotRadiusScale = d3.scaleSqrt().domain([0, d3.max(allAggregatedCounts)]).range([5, 25]);

        // Render Trip Lines
        trips.forEach(trip => {
            const line = L.polyline([[trip.originLat, trip.originLon], [trip.destLat, trip.destLon]], {
                color: lineColorScale(trip.category),
                weight: lineThicknessScale(trip.tripCount)
            }).addTo(this.tripLayer);
            line.bindTooltip(`<b>${trip.originName} to ${trip.destName}</b><br>Category: ${trip.category}<br>Trips: ${trip.tripCount}`);
        });

        // Render Origin Dots
        originTotals.forEach((data, key) => {
            const [lat, lon] = key.split(',').map(Number);
            const circle = L.circleMarker([lat, lon], {
                color: 'green',
                fillColor: '#00ff00',
                fillOpacity: 0.7,
                radius: dotRadiusScale(data.count)
            }).addTo(this.tripLayer);
            circle.bindTooltip(`<b>Origin: ${data.name}</b><br>Total Outgoing Trips: ${data.count}`);
        });

        // Render Destination Dots
        destinationTotals.forEach((data, key) => {
            const [lat, lon] = key.split(',').map(Number);
            const circle = L.circleMarker([lat, lon], {
                color: 'red',
                fillColor: '#ff0000',
                fillOpacity: 0.7,
                radius: dotRadiusScale(data.count)
            }).addTo(this.tripLayer);
            circle.bindTooltip(`<b>Destination: ${data.name}</b><br>Total Incoming Trips: ${data.count}`);
        });

        if (trips.length > 0) {
            const allCoords = trips.flatMap(t => [[t.originLat, t.originLon], [t.destLat, t.destLon]]);
            this.map.fitBounds(L.latLngBounds(allCoords), { padding: [50, 50] });
        }
    }

    private getColumnIndex(columns: powerbi.DataViewValueColumns, role: string): number {
        return columns.findIndex(col => col.source.roles[role]);
    }

    private showFallbackMessage(message: string) {
        const mapContainer = document.getElementById("map");
        if (mapContainer) mapContainer.style.display = "none";
        this.fallbackMessage.textContent = message;
        this.fallbackMessage.style.display = "flex";
    }

    private hideFallbackMessage() {
        const mapContainer = document.getElementById("map");
        if (mapContainer) mapContainer.style.display = "block";
        this.fallbackMessage.style.display = "none";
    }
}
