import { useCallback, useState } from "react";
import L from "leaflet";
import { cabs, BASE_FARE } from "../data/cabData";
import Banner from "./Banner";
import MapView from "./MapView";
import { pin } from "./mapPin";
import "./search.css";

const cities = {
  Vijayawada: [16.5062, 80.648],
  Hyderabad: [17.385, 78.4867],
  Bengaluru: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.6139, 77.209],
};

export default function Cabs({ trip, onAdd }) {
  const [city, setCity] = useState("Vijayawada");
  const [points, setPoints] = useState([]);
  const [ride, setRide] = useState(null);
  const [progress, setProgress] = useState(0);
  const [pickup, drop] = points;

  // Straight-line distance plus 30% as a road estimate
  const km = drop ? Math.max(1, Math.round((L.latLng(pickup).distanceTo(drop) / 1000) * 13) / 10) : 0;

  const draw = useCallback(
    (map) => {
      const layer = L.layerGroup().addTo(map);
      const [from, to] = points;
      let frame;

      // First tap sets the pickup, second tap sets the drop
      const tap = (e) => {
        if (!ride) setPoints((p) => (p.length === 1 ? [p[0], e.latlng] : [e.latlng]));
      };
      map.on("click", tap);

      if (from) L.marker(from, { icon: pin("Pickup") }).addTo(layer);
      if (to) {
        L.marker(to, { icon: pin("Drop", "drop") }).addTo(layer);
        L.polyline([from, to], { color: "#0a6fe8", weight: 5, dashArray: "8 10" }).addTo(layer);
        map.fitBounds([from, to], { padding: [60, 60] });
      }
      if (ride) {
        const car = L.marker(from, { icon: pin("🚕", "car") }).addTo(layer);
        let start;
        const step = (now) => {
          start ??= now;
          const t = Math.min((now - start) / 9000, 1);
          car.setLatLng([from.lat + (to.lat - from.lat) * t, from.lng + (to.lng - from.lng) * t]);
          setProgress(t);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      }

      return () => {
        cancelAnimationFrame(frame);
        map.off("click", tap);
        layer.remove();
      };
    },
    [points, ride]
  );

  function reset() {
    setPoints([]);
    setRide(null);
    setProgress(0);
  }

  function book(cab, fare) {
    const id = `${cab.id}-${pickup.lat.toFixed(4)}-${drop.lat.toFixed(4)}`;
    onAdd({ id, type: "Cab", title: `${cab.name} cab, ${km} km in ${city}`, price: fare });
    setRide(cab);
  }

  let hint = "Tap the map to set your pickup.";
  if (pickup) hint = "Now tap your drop point.";
  if (drop) hint = `About ${km} km by road (estimate).`;

  return (
    <>
      <Banner title="Pick your" accent="cab." icon="🚕" />

      <div className="filters">
        <label>
          City
          <select value={city} onChange={(e) => { setCity(e.target.value); reset(); }}>
            {Object.keys(cities).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button className="button" onClick={reset}>New ride</button>
      </div>

      <p>{hint}</p>
      <MapView center={cities[city]} zoom={12} draw={draw} />

      {ride && (
        <div className="budget ride">
          <strong>{progress < 1 ? `Your ${ride.name} is on the way` : "You have arrived"}</strong>
          <p>Demo OTP: {1000 + (Math.round(km * 791) % 9000)}</p>
          <div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>
        </div>
      )}

      {drop && !ride && (
        <ul className="results cabs">
          {cabs.map((cab) => {
            const fare = Math.round(BASE_FARE + cab.rate * km);
            const added = trip.some((item) => item.id === `${cab.id}-${pickup.lat.toFixed(4)}-${drop.lat.toFixed(4)}`);
            return (
              <li key={cab.id}>
                <div>
                  <strong>{cab.name}</strong>
                  <p>{cab.seats} seats, ₹{cab.rate} per km</p>
                </div>
                <span>₹{fare.toLocaleString("en-IN")}</span>
                <button disabled={added} onClick={() => book(cab, fare)}>{added ? "Booked" : "Book ride"}</button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
