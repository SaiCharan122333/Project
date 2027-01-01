import { useEffect, useState } from "react";
import { findPlaces, RADIUS_KM } from "./places";
import "./search.css";

// Suggests tourist places around a drop location: { name, lat, lng }
export default function Nearby({ drop }) {
  const { name, lat, lng } = drop;
  const key = `${lat},${lng}`;
  const [answer, setAnswer] = useState({});

  useEffect(() => {
    const stop = new AbortController();
    findPlaces({ lat, lng }, stop.signal).then(
      (places) => !stop.signal.aborted && setAnswer({ key, places }),
      () => !stop.signal.aborted && setAnswer({ key, failed: true })
    );
    return () => stop.abort();
  }, [lat, lng, key]);

  // An answer for an earlier drop location counts as still loading
  const { places, failed } = answer.key === key ? answer : {};

  return (
    <section aria-live="polite">
      <h2>Tourist places within {RADIUS_KM} km of {name}</h2>
      {!places && !failed && <p>Looking for places to visit…</p>}
      {failed && <p>Couldn’t load suggestions right now. Please try again later.</p>}
      {places?.length === 0 && <p>No tourist places are listed within {RADIUS_KM} km.</p>}
      <ul className="results">
        {places?.map((p) => (
          <li key={p.name}>
            <div>
              <strong>{p.name}</strong>
              <p>{p.kind}, {p.km.toFixed(1)} km away</p>
            </div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`} target="_blank" rel="noreferrer">
              View on map
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
