import { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import { hotels } from "../data/hotelData";
import Banner from "./Banner";
import MapView from "./MapView";
import { pin } from "./mapPin";
import "./search.css";

const cities = [...new Set(hotels.map((h) => h.city))];
const centers = Object.fromEntries(hotels.map((h) => [h.city, h.at]));
const india = [21, 79];
const roomTypes = { Standard: 1, Deluxe: 1.4, Suite: 2 };
const rupees = (amount) => `₹${amount.toLocaleString("en-IN")}`;

export default function Hotels({ trip, onAdd }) {
  const [city, setCity] = useState("");
  const [nights, setNights] = useState(1);
  const [openId, setOpenId] = useState("");
  const [type, setType] = useState("Standard");
  const [room, setRoom] = useState(0);
  const panel = useRef(null);

  const results = hotels.filter((h) => !city || h.city === city);
  const hotel = hotels.find((h) => h.id === openId);
  const added = trip.some((item) => item.id === openId);
  const nightly = hotel ? Math.round(hotel.price * roomTypes[type]) : 0;

  function open(id) {
    setOpenId(id);
    setRoom(0);
  }

  useEffect(() => {
    panel.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [openId]);

  // Price labels on the map
  const draw = useCallback(
    (map) => {
      const layer = L.layerGroup().addTo(map);
      hotels
        .filter((h) => !city || h.city === city)
        .forEach((h) =>
          L.marker(h.at, { title: h.name, icon: pin(rupees(h.price), h.id === openId ? "drop" : "") })
            .on("click", () => {
              setOpenId(h.id);
              setRoom(0);
            })
            .addTo(layer)
        );
      return () => layer.remove();
    },
    [city, openId]
  );

  return (
    <>
      <Banner title="Pick your" accent="hotel." icon="🏨" />

      <div className="filters">
        <label>
          City
          <select value={city} onChange={(e) => { setCity(e.target.value); open(""); }}>
            <option value="">Any city</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Nights
          <input type="number" min="1" value={nights} onChange={(e) => setNights(Math.max(1, Number(e.target.value)))} />
        </label>
      </div>

      <MapView center={city ? centers[city] : india} zoom={city ? 11 : 4} draw={draw} />

      {hotel && (
        <div className="budget rooms" ref={panel}>
          <h2>{hotel.name}: choose your room</h2>
          <div className="tabs">
            {Object.keys(roomTypes).map((r) => (
              <button key={r} className={r === type ? "on" : ""} onClick={() => setType(r)}>
                {r} · {rupees(Math.round(hotel.price * roomTypes[r]))}
              </button>
            ))}
          </div>
          <div className="floor">
            {[3, 2, 1].flatMap((floor) =>
              [1, 2, 3, 4, 5].map((n) => {
                const number = floor * 100 + n;
                const taken = (number + hotel.name.length) % 4 === 0;
                return (
                  <button key={number} disabled={taken} className={room === number ? "on" : ""} onClick={() => setRoom(number)}>
                    {number}
                  </button>
                );
              })
            )}
          </div>
          <button
            className="button"
            disabled={!room || added}
            onClick={() =>
              onAdd({ id: hotel.id, type: "Hotel", title: `${hotel.name}, ${type} room ${room}, nights: ${nights}`, price: nightly * nights })
            }
          >
            {added ? "Added to My Trip" : room ? `Add room ${room} for ${rupees(nightly * nights)}` : "Pick a room"}
          </button>
        </div>
      )}

      <ul className="results hotels">
        {results.map((h) => (
          <li key={h.id}>
            <span className="thumb" style={{ "--photo": `url(/photos/${h.city.toLowerCase()}.jpg)` }} />
            <div className="name">
              <strong>{h.name}</strong>
              <p>{h.city}</p>
            </div>
            <div className="stat">
              <small>Rating</small>
              <strong>★ {h.rating.toFixed(1)}</strong>
            </div>
            <div className="stat">
              <small>Per night</small>
              <strong>{rupees(h.price)}</strong>
            </div>
            <div className="stat">
              <small>Total, nights: {nights}</small>
              <strong>{rupees(h.price * nights)}</strong>
            </div>
            <button onClick={() => open(h.id)}>
              {trip.some((item) => item.id === h.id) ? "Added" : "Choose room"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
