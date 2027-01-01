import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTR = "&copy; OpenStreetMap contributors";

// Free keyless OpenStreetMap tiles; dark mode is styled cleanly in CSS via .leaflet-tile-pane
export default function MapView({ center, zoom, draw, onMapClick }) {
  const box = useRef(null);
  const map = useRef(null);
  const clickHandler = useRef(onMapClick);

  useEffect(() => {
    clickHandler.current = onMapClick;
  }, [onMapClick]);

  useEffect(() => {
    const m = L.map(box.current);
    L.tileLayer(OSM_TILES, {
      attribution: TILE_ATTR,
      maxZoom: 19,
    }).addTo(m);

    m.on("click", (e) => {
      if (clickHandler.current) clickHandler.current(e.latlng);
    });

    map.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    if (map.current) map.current.setView(center, zoom);
  }, [center, zoom]);

  useEffect(() => {
    if (!map.current) return undefined;
    return draw(map.current);
  }, [draw]);

  return <div className={`mapbox ${onMapClick ? "clickable" : ""}`} ref={box} />;
}
