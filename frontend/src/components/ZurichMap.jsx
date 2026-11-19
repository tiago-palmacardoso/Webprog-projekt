import './ZurichMap.css';
import { MapContainer, TileLayer, GeoJSON, Marker, CircleMarker, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import zurich_bahnhof_poly from "../../public/zurich_bahnhof_polygons.json";


export default function Map() {
    return (
        <MapContainer
            center={[47.37819604390529, 8.540402948747314]}
            zoom={15}
            style={{ height: "95vh", width: "100%" }}
            maxBounds={[[47.35, 8.50], [47.40, 8.58]]}
            scrollWheelZoom={false}
        >
            <TileLayer
                url="https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg"
                attribution='&copy; <a href=" https://www.swisstopo.admin.ch/">swisstopo</a>'
                minZoom={2}
                maxZoom={18}
                bounds={[[45.398181, 5.140242], [48.230651, 11.47757]]}
            />

            <GeoJSON data={zurich_bahnhof_poly} />

        </MapContainer >
    )
}