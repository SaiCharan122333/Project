import { useCallback, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { cabs, BASE_FARE } from "../data/cabData";
import { destinations, destinationByCity } from "../data/destinations";
import { usePreferences } from "../context/PreferencesContext";
import { CarIcon, TrainIcon, PinIcon } from "../components/Icons";
import Banner from "./Banner";
import MapView from "./MapView";
import Nearby from "./Nearby";
import PlaceSearch from "./PlaceSearch";
import { searchPlaces, findRoute } from "./geo";
import { pin } from "./mapPin";
import "./search.css";

const empty = { text: "", place: null };

export default function Cabs({ trip, onAdd }) {
  const { fmt } = usePreferences();
  const [city, setCity] = useState("Vijayawada");
  const [from, setFrom] = useState(empty);
  const [to, setTo] = useState(empty);
  const [route, setRoute] = useState(null);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [ride, setRide] = useState(null);
  const [progress, setProgress] = useState(0);
  const latest = useRef(0);

  const info = destinationByCity[city] || destinations[0];
  const center = useMemo(() => info.at, [info]);
  const pickup = from.place;
  const drop = to.place;

  const baseFare = info.baseFareInr ?? BASE_FARE;
  const rateScale = info.rateScale ?? 1;

  const draw = useCallback(
    (map) => {
      const layer = L.layerGroup().addTo(map);
      let frame;
      if (pickup) L.marker(pickup, { icon: pin("Pickup") }).addTo(layer);
      if (drop) L.marker(drop, { icon: pin("Drop", "drop") }).addTo(layer);
      if (pickup && !drop) map.panTo(pickup);

      if (route) {
        L.polyline(route.path, {
          color: route.estimated ? "#4fd8e8" : "#0a6fe8",
          weight: 5,
          dashArray: route.estimated ? "8 8" : undefined,
        }).addTo(layer);
        map.fitBounds(route.path, { padding: [50, 50] });
      }
      if (route && ride) {
        const points = route.path.map((p) => L.latLng(p));
        const along = [0];
        for (let i = 1; i < points.length; i++) {
          along.push(along[i - 1] + points[i - 1].distanceTo(points[i]));
        }
        const car = L.marker(points[0], { icon: pin("CAR", "car") }).addTo(layer);
        let start;
        const step = (now) => {
          start ??= now;
          const t = Math.min((now - start) / 10000, 1);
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

  function clear() {
    latest.current += 1;
    setRoute(null);
    setRide(null);
    setBusy(false);
    setStage("");
    setError("");
    setProgress(0);
  }

  function reset() {
    clear();
    setFrom(empty);
    setTo(empty);
  }

  // Parallel geocoding + bounded timeouts cut lookup wait roughly in half
  async function find(start, end) {
    clear();
    if (!start.text.trim() || !end.text.trim()) {
      return setError("Type both a pickup and a drop place (or click two points on the map).");
    }
    const id = latest.current;
    setBusy(true);
    setStage("1/2 Locating places…");
    try {
      const [aMatches, bMatches] = await Promise.all([
        start.place ? Promise.resolve([start.place]) : searchPlaces(start.text, center, true),
        end.place ? Promise.resolve([end.place]) : searchPlaces(end.text, center, true),
      ]);
      if (id !== latest.current) return;

      const a = aMatches[0];
      const b = bMatches[0];
      if (!a || !b) {
        return setError(
          `Couldn’t find “${a ? end.text : start.text}”. Try adding the area or click the map directly.`
        );
      }

      setFrom({ text: a.label, place: a });
      setTo({ text: b.label, place: b });
      setStage("2/2 Calculating road route…");

      const best = await findRoute(a, b);
      if (id === latest.current) setRoute(best);
    } catch (e) {
      if (id === latest.current) {
        setError(e.message === "far"
          ? "Those places are too far apart for a cab. Try a flight instead."
          : "Couldn’t reach the map services. Check your connection or click two pins on the map.");
      }
    } finally {
      if (id === latest.current) {
        setBusy(false);
        setStage("");
      }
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

  // Click-to-pin works right alongside search as an instant zero-wait option
  const handleMapClick = useCallback(
    (latlng) => {
      const pinned = {
        lat: latlng.lat,
        lng: latlng.lng,
        label: `Pinned (${latlng.lat.toFixed(3)}, ${latlng.lng.toFixed(3)})`,
      };
      if (!from.place || (from.place && to.place)) {
        clear();
        setFrom({ text: pinned.label, place: pinned });
        setTo(empty);
      } else {
        const nextTo = { text: pinned.label, place: pinned };
        setTo(nextTo);
        find(from, nextTo);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [from, to, center]
  );

  const tripId = (cab) => `${cab.id}-${city}-${route.km}-${drop.lat.toFixed(3)}`;
  const transitId = `transit-${city}`;
  const transitAdded = trip.some((item) => item.id === transitId);

  function book(cab, fare) {
    const a = pickup.label.split(",")[0];
    const b = drop.label.split(",")[0];
    onAdd({
      id: tripId(cab),
      type: "Cab",
      title: `${cab.name} (${city}): ${a} to ${b}, ${route.km} km`,
      price: fare,
      drop: { name: b, lat: drop.lat, lng: drop.lng },
    });
    setRide(cab);
  }

  function bookTransit() {
    onAdd({
      id: transitId,
      type: "Cab",
      title: `${info.airportTransit.name} (${city})`,
      price: info.airportTransit.costInr,
    });
  }

  let hint = "Search pickup & drop, or click two spots on the map to route immediately.";
  if (busy) hint = stage || "Finding the road route…";
  if (route) {
    hint = route.estimated
      ? `~${route.km} km estimated route, about ${route.mins} min (live road server timed out).`
      : `${route.km} km by road · ~${route.mins} min without traffic.`;
  }
  if (error) hint = error;

  return (
    <>
      <Banner title="Rides &" accent="transfers." icon="car" />

      <div className="transit-strip">
        <div className="transit-info">
          <TrainIcon size={20} />
          <div>
            <strong>{info.airportTransit.name}</strong>
            <p>
              {info.city} ({info.code}) · ~{info.airportTransit.mins} min · Local apps:{" "}
              {info.rideApps.join(", ")}
            </p>
          </div>
        </div>
        <div className="transit-cta">
          <span>{fmt(info.airportTransit.costInr)}</span>
          <button
            type="button"
            className="button ghost"
            disabled={transitAdded}
            onClick={bookTransit}
          >
            {transitAdded ? "Added" : "Add rail/bus"}
          </button>
        </div>
      </div>

      <form
        className="filters cab-form"
        onSubmit={(e) => {
          e.preventDefault();
          find(from, to);
        }}
      >
        <label className="cab-city">
          City
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              reset();
            }}
          >
            {destinations.map((d) => (
              <option key={d.city} value={d.city}>
                {d.city} ({d.code})
              </option>
            ))}
          </select>
        </label>
        <PlaceSearch
          label="Pickup"
          near={center}
          value={from.text}
          onType={(text) => {
            clear();
            setFrom({ text, place: null });
          }}
          onPick={(place) => pick(true, place)}
        />
        <PlaceSearch
          label="Drop"
          near={center}
          value={to.text}
          onType={(text) => {
            clear();
            setTo({ text, place: null });
          }}
          onPick={(place) => pick(false, place)}
        />
        <div className="cab-buttons">
          <button className="button" type="submit" disabled={busy}>
            {busy ? "Finding…" : "Find route"}
          </button>
          <button className="button secondary" type="button" onClick={reset}>
            New ride
          </button>
        </div>
      </form>

      <p className="map-hint" role="status">
        <PinIcon size={15} />
        <span>{hint}</span>
      </p>

      <MapView center={center} zoom={12} draw={draw} onMapClick={handleMapClick} />
      <p className="map-credit">
        <small>Geocoding by Photon / Nominatim · Routing by OSRM · Map tiles &copy; OpenStreetMap contributors.</small>
      </p>

      {ride && (
        <div className="budget ride">
          <strong>
            {progress < 1 ? `Your ${ride.name} is on the way` : "You have arrived"}
          </strong>
          <div className="bar">
            <div style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      )}

      {ride && drop && <Nearby drop={{ name: drop.label.split(",")[0], lat: drop.lat, lng: drop.lng }} />}

      {route && !ride && (
        <ul className="results cabs no-emoji">
          {cabs.map((cab) => {
            const perKm = Math.round(cab.rate * rateScale);
            const fare = Math.round(baseFare + perKm * route.km);
            const added = trip.some((item) => item.id === tripId(cab));
            return (
              <li key={cab.id}>
                <span className="vehicle-icon">
                  <CarIcon size={24} variant={cab.name.toLowerCase()} />
                </span>
                <div>
                  <strong>{cab.name}</strong>
                  <p>
                    {cab.seats} seats · {fmt(baseFare)} base + {fmt(perKm)}/km
                  </p>
                </div>
                <span>{fmt(fare)}</span>
                <button disabled={added} onClick={() => book(cab, fare)}>
                  {added ? "Booked" : "Book ride"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
