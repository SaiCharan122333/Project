import { useState } from "react";
import { hotels } from "../data/hotelData";
import Banner from "./Banner";
import "./search.css";

const cities = [...new Set(hotels.map((h) => h.city))];

export default function Hotels({ trip, onAdd }) {
  const [city, setCity] = useState("");
  const [nights, setNights] = useState(1);

  const results = hotels.filter((h) => !city || h.city === city);

  return (
    <>
      <Banner title="Pick your" accent="hotel." icon="🏨" />

      <div className="filters">
        <label>
          City
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">Any city</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Nights
          <input
            type="number"
            min="1"
            value={nights}
            onChange={(e) => setNights(Math.max(1, Number(e.target.value)))}
          />
        </label>
      </div>

      <ul className="results hotels">
        {results.map((h) => {
          const added = trip.some((item) => item.id === h.id);
          const total = h.price * nights;
          return (
            <li key={h.id}>
              <span className="thumb" style={{ "--photo": `url(/photos/${h.city.toLowerCase()}.jpg)` }} />
              <div>
                <strong>{h.name}</strong>
                <p>{h.city}, rated {h.rating}, ₹{h.price.toLocaleString("en-IN")} a night</p>
              </div>
              <span>₹{total.toLocaleString("en-IN")}</span>
              <button
                disabled={added}
                onClick={() =>
                  onAdd({ id: h.id, type: "Hotel", title: `${h.name}, nights: ${nights}`, price: total })
                }
              >
                {added ? "Added" : "Add to trip"}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
