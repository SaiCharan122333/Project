import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { flights } from "../data/flightData";
import "./Departures.css";

// The cheapest flight to each city, in time order
const board = Object.values(
  flights.reduce((best, f) => {
    if (!best[f.to] || f.price < best[f.to].price) best[f.to] = f;
    return best;
  }, {})
).sort((a, b) => a.time.localeCompare(b.time));

// Each letter sits on its own flap
function Flaps({ text, row }) {
  return (
    <span className="flaps">
      {[...text.toUpperCase()].map((c, i) => (
        <i key={i} style={{ "--d": `${row * 120 + i * 40}ms` }}>{c === " " ? "\u00a0" : c}</i>
      ))}
    </span>
  );
}

export default function Departures() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const navigate = useNavigate();

  // Move to the next city unless someone is pointing at a row
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => setActive((active + 1) % board.length), 3500);
    return () => clearTimeout(timer);
  }, [active, paused]);

  const choose = (i) => {
    setActive(i);
    setPaused(true);
  };

  return (
    <section className="departures">
      {board.map((f, i) => (
        <div
          key={f.to}
          className={i === active ? "shot on" : "shot"}
          style={{ backgroundImage: `url(/photos/${f.to.toLowerCase()}.jpg), linear-gradient(135deg, #0b3d91, #0a6fe8)` }}
        />
      ))}
      <div className="departures-inner">
        <div className="departures-main">
        <h1>Where are you flying?</h1>
        <p>Choose a city from the board, then add a hotel and a cab.</p>
        <div className="board" onMouseLeave={() => setPaused(false)}>
          <div className="board-row board-head" aria-hidden="true">
            <span>Time</span><span>From</span><span>To</span><span>Fare</span>
          </div>
          {board.map((f, i) => (
            <button
              key={f.to}
              className={i === active ? "board-row on" : "board-row"}
              aria-label={`${f.from} to ${f.to}, ${f.time}, ₹${f.price}`}
              onMouseEnter={() => choose(i)}
              onFocus={() => choose(i)}
              onBlur={() => setPaused(false)}
              onClick={() => navigate(`/flights?to=${f.to}`)}
            >
              <Flaps text={f.time} row={i} />
              <Flaps text={f.from} row={i} />
              <Flaps text={f.to} row={i} />
              <Flaps text={`₹${f.price}`} row={i} />
            </button>
          ))}
        </div>
        </div>
        <figure className="portrait">
          {board.map((f, i) => (
            <img
              key={f.to}
              src={`/photos/${f.to.toLowerCase()}.jpg`}
              alt={i === active ? f.to : ""}
              className={i === active ? "on" : ""}
            />
          ))}
          <figcaption>Flying to {board[active].to}</figcaption>
        </figure>
      </div>
    </section>
  );
}
