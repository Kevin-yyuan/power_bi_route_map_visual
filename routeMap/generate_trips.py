import csv
import random

# Define the headers for the CSV file
headers = [
    "originLatitude",
    "originLongitude",
    "destinationLatitude",
    "destinationLongitude",
    "originLocationName",
    "destinationLocationName",
    "category",
    "tripID"
]

# Define some sample data
cities = {
    "New York": (40.7128, -74.0060),
    "Los Angeles": (34.0522, -118.2437),
    "Chicago": (41.8781, -87.6298),
    "Toronto": (43.6532, -79.3832),
    "Mexico City": (19.4326, -99.1332),
    "Vancouver": (49.2827, -123.1207),
    "Houston": (29.7604, -95.3698),
    "Montreal": (45.5017, -73.5673),
    "Miami": (25.7617, -80.1918),
    "Seattle": (47.6062, -122.3321)
}
categories = ["Business", "Leisure", "Family", "Other"]

# Generate 200 random trips
trips = []
city_names = list(cities.keys())
for i in range(200):
    origin_city = random.choice(city_names)
    destination_city = random.choice(city_names)
    while origin_city == destination_city:
        destination_city = random.choice(city_names)

    origin_lat, origin_lon = cities[origin_city]
    dest_lat, dest_lon = cities[destination_city]

    trip = {
        "originLatitude": origin_lat,
        "originLongitude": origin_lon,
        "destinationLatitude": dest_lat,
        "destinationLongitude": dest_lon,
        "originLocationName": origin_city,
        "destinationLocationName": destination_city,
        "category": random.choice(categories),
        "tripID": i + 1
    }
    trips.append(trip)

# Write the data to a CSV file
with open("trips.csv", "w", newline="") as csvfile:
    writer = csv.DictWriter(csvfile, fieldnames=headers)
    writer.writeheader()
    writer.writerows(trips)

print("Successfully generated 200 random trips with trip IDs and saved to trips.csv")