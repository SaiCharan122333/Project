import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// draw(map) adds things to the map and returns a function that removes them
export default function MapView({ center, zoom, draw }) {
  const box = useRef(null);
  const map = useRef(null);

  useEffect(() => {
    const m = L.map(box.current);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(m);
    map.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    map.current.setView(center, zoom);
  }, [center, zoom]);

  useEffect(() => draw(map.current), [draw]);

  return <div className="mapbox" ref={box} />;
}
