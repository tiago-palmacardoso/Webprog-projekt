import './ZurichMap.css';
import { MapContainer, TileLayer, GeoJSON, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import zurich_bahnhof_poly from "../data/zurich_bahnhof_polygons.json";
import TeilData from "../data/Teildatensatz.json";

export default function ZurichMap({ selectedPoly, setSelectedPoly }) {
    const measureZones = zurich_bahnhof_poly.features;


    return (
        <MapContainer
            center={[47.373126, 8.538287]}
            zoom={15}
            style={{ height: "600px", width: "100%" }}
            maxBounds={[[47.35, 8.50], [47.40, 8.58]]}
            scrollWheelZoom={false}
        >
            <TileLayer
                url="https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg"
                attribution='&copy; <a href=" https://www.swisstopo.admin.ch/">swisstopo</a>'
                minZoom={15}
                maxZoom={20}
                bounds={[[45.398181, 5.140242], [48.230651, 11.47757]]}
            />

            {measureZones.map((zone) => {
                const zoneID = zone.properties.hystreet_location_id;
                const isSelected = selectedPoly?.properties?.hystreet_location_id === zoneID;

                const zoneTotal = TeilData
                    .filter((r) => Number(r.location_id) === Number(zoneID))
                    .reduce((sum, r) => sum + (r.pedestrians_count || 0), 0).toLocaleString('de-CH');

                return (
                    < GeoJSON
                        key={zoneID}
                        data={zone}
                        pathOptions={{
                            color: isSelected ? "#2E7D32" : "#C8663A",
                            weight: isSelected ? 5 : 2,
                            fillOpacity: isSelected ? 0.45 : 0.15,
                        }}
                        eventHandlers={{
                            click: () => setSelectedPoly(zone)
                        }}>
                        <Popup>
                            <div style={{ textAlign: "center" }}>
                                <strong>{zone.properties.name}</strong>
                                <div>Passanten: {zoneTotal}</div>
                            </div>
                        </Popup>
                    </GeoJSON>
                );
            })}
        </MapContainer >
    );
}