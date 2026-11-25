import './ZurichMap.css';
import { MapContainer, TileLayer, GeoJSON, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import zurich_bahnhof_poly from "../data/zurich_bahnhof_polygons.json";
import Button from '@mui/material/Button';

export default function ZurichMap({ setSelectedPoly }) {
    const measureZones = zurich_bahnhof_poly.features;
    return (
        <MapContainer
            center={[47.373126, 8.538287

            ]}
            zoom={15}
            style={{ height: "80vh", width: "100%" }}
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

            {measureZones.map((zone) => (
                <GeoJSON key={zone.properties.hystreet_location_id} data={zone}
                    style={{ color: "#C8663A", weight: 2 }}>
                    <Popup>
                        <div style={{ textAlign: "center" }}>
                            {zone.properties.name}
                            <Button variant="contained" color="success" size="medium" onClick={() => setSelectedPoly(zone)}>Zone Information</Button>
                        </div>
                    </Popup>
                </GeoJSON>
            ))}
        </MapContainer>
    )
}