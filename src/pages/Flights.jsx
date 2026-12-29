import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { flights } from "../data/flightData";
import Banner from "./Banner";
import "./search.css";

// Each city once, for the dropdowns
const origins = [...new Set(flights.map((f) => f.from))];
const destinations = [...new Set(flights.map((f) => f.to))];

export default function Flights({ trip, onAdd }) {
  const [from, setFrom] = useState("");
  const [params] = useSearchParams();
  const [to, setTo] = useState(params.get("to") || "");
  const [order, setOrder] = useState("low");
  const [query, setQuery] = useState("");
  // Show the quick list when a city was picked on the home page
  const [tab, setTab] = useState(params.get("to") ? "list" : "3d");
  const frame = useRef(null);

  // When the 3D booking page saves a booking, add that flight to My Trip
  useEffect(() => {
    function receive(e) {
      if (e.key !== "skyway-bookings") return;
      const before = JSON.parse(e.oldValue || "[]");
      const after = JSON.parse(e.newValue || "[]");
      if (after.length <= before.length) return;
      const b = after[0];
      const title = `${b.from} to ${b.to}, ${b.plane}, seat ${b.seats.join(", ")}`;
      onAdd({ id: b.pnr, type: "Flight", title, price: b.total });
    }
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  }, [onAdd]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  const results = flights
    .filter((f) => (!from || f.from === from) && (!to || f.to === to))
    .filter((f) => words.every((w) => `${f.from} ${f.to} ${f.airline}`.toLowerCase().includes(w)))
    .sort((a, b) => (order === "low" ? a.price - b.price : b.price - a.price));

  return (
    <>
      <Banner title="Pick your" accent="flight." icon="✈️" />

      <div className="tabs">
        <button className={tab === "3d" ? "on" : ""} onClick={() => setTab("3d")}>Map and 3D seats</button>
        <button className={tab === "list" ? "on" : ""} onClick={() => setTab("list")}>Quick list</button>
      </div>

      {tab === "3d" ? (
        <div className="skyway">
          <button onClick={() => frame.current.requestFullscreen?.()}>⛶ Full screen</button>
          <iframe ref={frame} src="/skyway.html" title="Flight booking with map and seats" allow="fullscreen" />
        </div>
      ) : (
        <>

      <input
        className="searchbar"
        type="search"
        aria-label="Search flights"
        placeholder="🔍 Search city or airline, e.g. Delhi IndiGo"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="filters">
        <label>
          From
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            <option value="">Any city</option>
            {origins.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>
        <label>
          To
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            <option value="">Any city</option>
            {destinations.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>
        <label>
          Price
          <select value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="low">Low to high</option>
            <option value="high">High to low</option>
          </select>
        </label>
      </div>

      {results.length === 0 && <p>No flights match. Try another city or airline.</p>}

      <ul className="results flights">
        {results.map((f) => {
          const added = trip.some((item) => item.id === f.id);
          const title = `${f.from} to ${f.to}`;
          return (
            <li key={f.id}>
              <div>
                <strong>{title}</strong>
                <p>{f.airline}, departs {f.time}</p>
              </div>
              <span>₹{f.price.toLocaleString("en-IN")}</span>
              <button
                disabled={added}
                onClick={() => onAdd({ id: f.id, type: "Flight", title, price: f.price })}
              >
                {added ? "Added" : "Add to trip"}
              </button>
            </li>
          );
        })}
      </ul>
        </>
      )}
    </>
  );
}
