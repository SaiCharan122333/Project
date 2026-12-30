import { useCallback, useRef, useState } from "react";
import L from "leaflet";
import { cabs, BASE_FARE } from "../data/cabData";
import Banner from "./Banner";
import MapView from "./MapView";
import PlaceSearch from "./PlaceSearch";
import { searchPlaces, findRoute } from "./geo";
import { pin } from "./mapPin";
import "./search.css";

const cities = {
  Vijayawada: [16.5062, 80.648],
  Hyderabad: [17.385, 78.4867],
  Bengaluru: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.6139, 77.209],
};

const empty = { text: "", place: null };

export default function Cabs({ trip, onAdd }) {
  const [city, setCity] = useState("Vijayawada");
  const [from, setFrom] = useState(empty);
  const [to, setTo] = useState(empty);
  const [route, setRoute] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ride, setRide] = useState(null);
  const [progress, setProgress] = useState(0);
  const latest = useRef(0); // ignores answers to older searches
  const pickup = from.place;
  const drop = to.place;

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
  function clear() {
    latest.current += 1;
    setRoute(null);
    setRide(null);
    setBusy(false);
    setError("");
    setProgress(0);
  }

  function reset() {
    clear();
    setFrom(empty);
    setTo(empty);
  }

  // Uses the picked suggestion, or the best match for whatever was typed
  async function find(start, end) {
    clear();
    if (!start.text.trim() || !end.text.trim()) return setError("Type both a pickup and a drop place.");
    const id = latest.current;
    setBusy(true);
    try {
      const a = start.place || (await searchPlaces(start.text, cities[city], true))[0];
      const b = end.place || (await searchPlaces(end.text, cities[city], true))[0];
      if (id !== latest.current) return;
      if (!a || !b) return setError(`Couldn’t find “${a ? end.text : start.text}”. Add the area or city name.`);
      setFrom({ text: a.label, place: a });
      setTo({ text: b.label, place: b });
      const best = await findRoute(a, b);
      if (id === latest.current) setRoute(best);
    } catch {
      if (id === latest.current) setError("The map services didn’t answer. Check your internet and try again.");
    } finally {
      if (id === latest.current) setBusy(false);
    }
  }

  function pick(isPickup, place) {
    const next = { text: place.label, place };
    const start = isPickup ? next : from;
    const end = isPickup ? to : next;
    clear();
    (isPickup ? setFrom : setTo)(next);
    if (start.place && end.place) find(start, end);
  }

  const tripId = (cab) => `${cab.id}-${route.km}-${drop.lat.toFixed(4)}`;

  function book(cab, fare) {
    const from = pickup.label.split(",")[0];
    const to = drop.label.split(",")[0];
    onAdd({ id: tripId(cab), type: "Cab", title: `${cab.name} cab: ${from} to ${to}, ${route.km} km`, price: fare });
    setRide(cab);
  }

  let hint = "Type your pickup and drop, then press Find route.";
  if (busy) hint = "Finding the road route…";
  if (route) hint = `${route.km} km by road, about ${route.mins} min without traffic.`;
  if (error) hint = error;

  return (
    <>
      <Banner title="Pick your" accent="cab." icon="🚕" />

      <form className="filters" onSubmit={(e) => { e.preventDefault(); find(from, to); }}>
        <label>
          City
          <select value={city} onChange={(e) => { setCity(e.target.value); reset(); }}>
            {Object.keys(cities).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <PlaceSearch label="Pickup" near={cities[city]} value={from.text}
          onType={(text) => { clear(); setFrom({ text, place: null }); }}
          onPick={(place) => pick(true, place)} />
        <PlaceSearch label="Drop" near={cities[city]} value={to.text}
          onType={(text) => { clear(); setTo({ text, place: null }); }}
          onPick={(place) => pick(false, place)} />
        <button className="button" type="submit" disabled={busy}>{busy ? "Finding…" : "Find route"}</button>
        <button className="button" type="button" onClick={reset}>New ride</button>
      </form>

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
