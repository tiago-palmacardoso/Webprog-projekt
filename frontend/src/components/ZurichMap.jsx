import "./ZurichMap.css";
import { MapContainer, TileLayer, GeoJSON, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import zurichBahnhofPolygons from "../data/zurich_bahnhof_polygons.json";

const MAP_CENTER = [47.373126, 8.538287];
const MAP_MAX_BOUNDS = [
    [47.35, 8.5],
    [47.4, 8.58],
];
const SWISSTOPO_TILE_URL =
    "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg";
const SWISSTOPO_BOUNDS = [
    [45.398181, 5.140242],
    [48.230651, 11.47757],
];

export default function ZurichMap({ selectedZones = [], onToggleZone }) {
    const measureZones = zurichBahnhofPolygons.features;

    return (
        <MapContainer
            center={MAP_CENTER}
            zoom={15}
            style={{ height: "600px", width: "100%" }}
            maxBounds={MAP_MAX_BOUNDS}
            scrollWheelZoom={false}
        >
            <TileLayer
                url={SWISSTOPO_TILE_URL}
                attribution='&copy; <a href="https://www.swisstopo.admin.ch/">swisstopo</a>'
                minZoom={15}
                maxZoom={20}
                bounds={SWISSTOPO_BOUNDS}
            />

            {measureZones.map((zone) => {
                const name = zone.properties.name;
                const isSelected = selectedZones.includes(name);

                return (
                    <GeoJSON
                        key={name}
                        data={zone}
                        pathOptions={{
                            color: isSelected ? "#2E7D32" : "#C8663A",
                            weight: isSelected ? 5 : 2,
                            fillOpacity: isSelected ? 0.45 : 0.15,
                        }}
                        eventHandlers={{
                            click: () => onToggleZone(name),
                        }}
                    >
                        <Popup>
                            <div style={{ textAlign: "center" }}>
                                <strong>{name}</strong>
                                <div
                                    style={{
                                        fontSize: "0.8rem",
                                        marginTop: "4px",
                                        color: isSelected ? "#2E7D32" : "#666",
                                    }}
                                >
                                    {isSelected ? "✓ Selected" : "Click to select"}
                                </div>
                            </div>
                        </Popup>
                    </GeoJSON>
                );
            })}
        </MapContainer>
    );
}