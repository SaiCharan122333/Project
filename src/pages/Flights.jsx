import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { flights, formatDuration } from "../data/flightData";
import { destinationByCity } from "../data/destinations";
import { usePreferences } from "../context/PreferencesContext";
import Banner from "./Banner";
import Nearby from "./Nearby";
import { airportCity, airportDrop, cityDrop } from "../data/cityCentres";
import "./search.css";

// Each city once, for the dropdowns
const origins = [...new Set(flights.map((f) => f.from))];
const destinationsList = [...new Set(flights.map((f) => f.to))];

export default function Flights({ trip, onAdd }) {
  const { fmt, passport } = usePreferences();
  const [params] = useSearchParams();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState(params.get("to") || "");
  const [order, setOrder] = useState("low");
  const [query, setQuery] = useState(params.get("q") || "");
  // Show the quick list when arriving with a search or city selection
  const [tab, setTab] = useState(params.get("to") || params.get("q") ? "list" : "3d");
  const frame = useRef(null);
  const [drop, setDrop] = useState(null); // where the last booked flight lands

  // When the 3D booking page saves a booking, add that flight to My Trip
  useEffect(() => {
    function receive(e) {
      if (e.key !== "skyway-bookings") return;
      const before = JSON.parse(e.oldValue || "[]");
      const after = JSON.parse(e.newValue || "[]");
      if (after.length <= before.length) return;
      const b = after[0];
      const title = `${b.from} to ${b.to}, ${b.plane}, seat ${b.seats.join(", ")}`;
      const landing = cityDrop(airportCity[b.to]);
      onAdd({ id: b.pnr, type: "Flight", title, price: b.total, drop: landing, airport: airportDrop(b.to) });
      setDrop(landing);
    }
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  }, [onAdd]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  const results = flights
    .filter((f) => (!from || f.from === from) && (!to || f.to === to))
    .filter((f) => {
      const dest = destinationByCity[f.to];
      const hay = `${f.from} ${f.to} ${f.airline} ${f.code || ""} ${dest?.country || ""} ${dest?.code || ""}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => (order === "low" ? a.price - b.price : b.price - a.price));

  return (
    <>
      <Banner title="Pick your" accent="flight." icon="✈️" />

      <div className="tabs">
        <button className={tab === "3d" ? "on" : ""} onClick={() => setTab("3d")}>Map and 3D seats</button>
        <button className={tab === "list" ? "on" : ""} onClick={() => setTab("list")}>
          All global routes ({flights.length})
        </button>
      </div>

      {tab === "3d" ? (
        <div className="skyway">
          <button onClick={() => frame.current.requestFullscreen?.()}>Full screen</button>
          <iframe ref={frame} src="/skyway.html" title="Flight booking with map and seats" allow="fullscreen" />
        </div>
      ) : (
        <>
          <input
            className="searchbar"
            type="search"
            aria-label="Search flights"
            placeholder="Search city, country, airport code or airline (e.g. Tokyo, LHR, Emirates)"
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
                {destinationsList.map((city) => (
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

          {results.length === 0 && <p>No flights match. Try another city, country or airline.</p>}

          <ul className="results flights">
            {results.map((f) => {
              const added = trip.some((item) => item.id === f.id);
              const dest = destinationByCity[f.to];
              const origin = destinationByCity[f.from];
              const title = `${f.from}${origin ? ` (${origin.code})` : ""} to ${f.to}${dest ? ` (${dest.code})` : ""}`;
              const visa = dest?.visa?.[passport];
              return (
                <li key={f.id}>
                  <div>
                    <strong>{title}</strong>
                    <p>
                      {f.airline} {f.code ? `· ${f.code}` : ""} · departs {f.time}
                      {f.durationMins ? ` · ${formatDuration(f.durationMins)}` : ""}
                      {f.dayOffset ? ` (+${f.dayOffset}d)` : ""}
                      {f.stops === 0 ? " · Non-stop" : ` · ${f.stops} stop`}
                      {visa ? ` · ${visa}` : ""}
                    </p>
                  </div>
                  <span>{fmt(f.price)}</span>
                  <button
                    disabled={added}
                    onClick={() => {
                      const landing = cityDrop(f.to);
                      onAdd({ id: f.id, type: "Flight", title, price: f.price, drop: landing, airport: airportDrop(f.to) });
                      setDrop(landing);
                    }}
                  >
                    {added ? "Added" : "Add to trip"}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {drop && <Nearby drop={drop} />}
    </>
  );
}
