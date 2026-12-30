import { useCallback, useEffect, useState } from "react";
import L from "leaflet";
import { cabs, BASE_FARE } from "../data/cabData";
import Banner from "./Banner";
import MapView from "./MapView";
import PlaceSearch from "./PlaceSearch";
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
  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const [route, setRoute] = useState(null);
  const [error, setError] = useState("");
  const [ride, setRide] = useState(null);
  const [progress, setProgress] = useState(0);
  const [round, setRound] = useState(0);

  // Ask OSRM for the real road route between the two places
  useEffect(() => {
    if (!pickup || !drop) return;
    const controller = new AbortController();
    async function load() {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${pickup.lng},${pickup.lat};${drop.lng},${drop.lat}?overview=full&geometries=geojson`;
        const data = await (await fetch(url, { signal: controller.signal })).json();
        if (data.code !== "Ok") throw new Error(data.code);
        const best = data.routes[0];
        setRoute({
          km: Math.max(0.1, Math.round(best.distance / 100) / 10),
          mins: Math.round(best.duration / 60),
          path: best.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
        });
      } catch (e) {
        if (e.name !== "AbortError") setError("Couldn’t find a road route. Try different places.");
      }
    }
    load();
    return () => controller.abort();
  }, [pickup, drop]);

  const draw = useCallback(
    (map) => {
      const layer = L.layerGroup().addTo(map);
      let frame;
      if (pickup) L.marker(pickup, { icon: pin("Pickup") }).addTo(layer);
      if (drop) L.marker(drop, { icon: pin("Drop", "drop") }).addTo(layer);
      if (pickup && !drop) map.setView(pickup, 14);

      if (route) {
        L.polyline(route.path, { color: "#0a6fe8", weight: 6 }).addTo(layer);
        map.fitBounds(route.path, { padding: [50, 50] });
      }
      if (route && ride) {
        // Drive the car along every bend of the route
        const points = route.path.map((p) => L.latLng(p));
        const along = [0];
        for (let i = 1; i < points.length; i++) along.push(along[i - 1] + points[i - 1].distanceTo(points[i]));
        const car = L.marker(points[0], { icon: pin("🚕", "car") }).addTo(layer);
        let start;
        const step = (now) => {
          start ??= now;
          const t = Math.min((now - start) / 12000, 1);
          const gone = t * along[along.length - 1];
          const i = Math.max(1, along.findIndex((d) => d >= gone));
          const f = (gone - along[i - 1]) / (along[i] - along[i - 1] || 1);
          const a = points[i - 1];
          const b = points[i] || a;
          car.setLatLng([a.lat + (b.lat - a.lat) * f, a.lng + (b.lng - a.lng) * f]);
          setProgress(t);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      }
      return () => {
        cancelAnimationFrame(frame);
        layer.remove();
      };
    },
    [pickup, drop, route, ride]
  );

  // Any change of place needs a fresh route
  function choose(set, place) {
    set(place);
    setRoute(null);
    setRide(null);
    setError("");
    setProgress(0);
  }

  function reset() {
    choose(setPickup, null);
    setDrop(null);
    setRound(round + 1);
  }

  const tripId = (cab) => `${cab.id}-${route.km}-${drop.lat.toFixed(4)}`;

  function book(cab, fare) {
    const from = pickup.label.split(",")[0];
    const to = drop.label.split(",")[0];
    onAdd({ id: tripId(cab), type: "Cab", title: `${cab.name} cab: ${from} to ${to}, ${route.km} km`, price: fare });
    setRide(cab);
  }

  let hint = "Search for your pickup and drop places.";
  if (pickup && drop) hint = "Finding the road route…";
  if (route) hint = `${route.km} km by road, about ${route.mins} min without traffic.`;
  if (error) hint = error;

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
        <PlaceSearch key={`p${round}`} label="Pickup" near={cities[city]} onPick={(p) => choose(setPickup, p)} />
        <PlaceSearch key={`d${round}`} label="Drop" near={cities[city]} onPick={(p) => choose(setDrop, p)} />
        <button className="button" onClick={reset}>New ride</button>
      </div>

      <p role="status">{hint}</p>
      <MapView center={cities[city]} zoom={12} draw={draw} />
      <p><small>Search by Photon, routes by OSRM, map data © OpenStreetMap contributors.</small></p>

      {ride && (
        <div className="budget ride">
          <strong>{progress < 1 ? `Your ${ride.name} is on the way` : "You have arrived"}</strong>
          <div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>
        </div>
      )}

      {route && !ride && (
        <ul className="results cabs">
          {cabs.map((cab) => {
            const fare = Math.round(BASE_FARE + cab.rate * route.km);
            const added = trip.some((item) => item.id === tripId(cab));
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
