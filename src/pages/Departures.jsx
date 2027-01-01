import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { flights, formatDuration } from "../data/flightData";
import { destinationByCity, getCityBackdrop, isVisaEasy } from "../data/destinations";
import { usePreferences } from "../context/PreferencesContext";
import { SearchIcon } from "../components/Icons";
import "./Departures.css";

const FILTERS = ["All", "Visa-Free", "Asia", "Europe", "Americas", "India"];

// Each letter sits on its own flap
function Flaps({ text, row }) {
  return (
    <span className="flaps">
      {[...text.toUpperCase()].map((c, i) => (
        <i key={i} style={{ "--d": `${Math.min(row, 6) * 70 + i * 24}ms` }}>
          {c === " " ? "\u00a0" : c}
        </i>
      ))}
    </span>
  );
}

export default function Departures() {
  const { fmt, passport } = usePreferences();
  const [region, setRegion] = useState("All");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const navigate = useNavigate();

  // Cheapest flight per destination city, filtered by region
  const board = useMemo(() => {
    const cheapest = Object.values(
      flights.reduce((best, f) => {
        if (!best[f.to] || f.price < best[f.to].price) best[f.to] = f;
        return best;
      }, {})
    );
    const filtered = cheapest.filter((f) => {
      if (region === "All") return true;
      if (region === "Visa-Free") return isVisaEasy(f.to, passport);
      return f.region === region;
    });
    return filtered.sort((a, b) => a.time.localeCompare(b.time)).slice(0, 6);
  }, [region, passport]);

  const safeIndex = board.length ? active % board.length : 0;
  const current = board[safeIndex] || flights[0];
  const currentDest = destinationByCity[current.to];

  useEffect(() => {
    if (paused || board.length < 2) return;
    const timer = setTimeout(() => setActive((prev) => (prev + 1) % board.length), 3800);
    return () => clearTimeout(timer);
  }, [safeIndex, paused, board.length]);

  function handleSearch(e) {
    e.preventDefault();
    const q = search.trim();
    if (!q) return navigate("/flights");
    navigate(`/flights?q=${encodeURIComponent(q)}`);
  }

  return (
    <section className="departures">
      {board.map((f, i) => (
        <div
          key={f.to}
          className={i === safeIndex ? "shot on" : "shot"}
          style={{ backgroundImage: getCityBackdrop(f.to) }}
        />
      ))}
      <div className="departures-inner">
        <div className="departures-main">
          <p className="hero-eyebrow">Global Departure Board · Approximate Currency</p>
          <h1>Where are you flying?</h1>
          <p className="hero-sub">
            Compare international routes, pick exact rooms & seats, and plan your whole budget in one place.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <SearchIcon size={18} />
            <input
              type="search"
              placeholder="Search city, country or airport code (e.g. Tokyo, LHR, Paris)"
              aria-label="Search destinations"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="button" type="submit">Explore</button>
          </form>

          <div className="region-tabs" role="tablist" aria-label="Filter departures">
            {FILTERS.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={region === f}
                className={region === f ? "on" : ""}
                onClick={() => {
                  setRegion(f);
                  setActive(0);
                }}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="board" onMouseLeave={() => setPaused(false)}>
            <div className="board-row board-head" aria-hidden="true">
              <span>Time</span>
              <span>From</span>
              <span>Destination</span>
              <span className="col-fare">Fare</span>
            </div>
            {board.map((f, i) => {
              const dest = destinationByCity[f.to];
              const code = dest?.code || "";
              const label = `${f.to}${code ? ` ${code}` : ""}`.slice(0, 14);
              return (
                <button
                  key={f.to}
                  className={i === safeIndex ? "board-row on" : "board-row"}
                  aria-label={`${f.from} to ${f.to}, ${f.time}, ${formatDuration(f.durationMins)}, ${fmt(f.price)}`}
                  onMouseEnter={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  onFocus={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  onBlur={() => setPaused(false)}
                  onClick={() => navigate(`/flights?to=${encodeURIComponent(f.to)}`)}
                >
                  <Flaps text={f.time} row={i} />
                  <span className="board-origin">
                    <Flaps text={f.from.slice(0, 10)} row={i} />
                  </span>
                  <Flaps text={label} row={i} />
                  <span className="board-fare">{fmt(f.price)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <figure className="portrait" style={{ backgroundImage: getCityBackdrop(current.to) }}>
          {board.map((f, i) => {
            const d = destinationByCity[f.to];
            if (!d?.photo) return null;
            return (
              <img
                key={f.to}
                src={d.photo}
                alt={i === safeIndex ? `${f.to}, ${d.country}` : ""}
                className={i === safeIndex ? "on" : ""}
              />
            );
          })}
          {!currentDest?.photo && (
            <div className="portrait-code" aria-hidden="true">
              <span>{currentDest?.code || "INT"}</span>
              <small>{currentDest?.country}</small>
            </div>
          )}
          <figcaption>
            <strong>{current.to}</strong>
            <span>
              {currentDest?.country} · {formatDuration(current.durationMins)}
              {currentDest?.visa?.[passport] ? ` · ${currentDest.visa[passport]}` : ""}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
