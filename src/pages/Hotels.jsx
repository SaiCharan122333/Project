import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { hotels } from "../data/hotelData";
import { usePreferences } from "../context/PreferencesContext";
import { cityCentres } from "../data/cityCentres";
import Banner from "./Banner";
import MapView from "./MapView";
import { pin } from "./mapPin";
import { findSurroundings } from "./places";
import { findDrop, rankHotels, HOTEL_RADIUS_KM } from "./rankHotels";
import "./search.css";

const cities = [...new Set(hotels.map((h) => h.city))];
const india = [21, 79];
const roomTypes = { Standard: 1, Deluxe: 1.4, Suite: 2 };

export default function Hotels({ trip, onAdd }) {
  const { fmt } = usePreferences();
  const [city, setCity] = useState("");
  const [nights, setNights] = useState(1);
  const [openId, setOpenId] = useState("");
  const [maxRating, setMaxRating] = useState(5);
  const [type, setType] = useState("Standard");
  const [room, setRoom] = useState(0);
  const panel = useRef(null);
  const [drop] = useState(findDrop);
  const [nearDrop, setNearDrop] = useState(Boolean(drop));
  const [surroundings, setSurroundings] = useState(null);
  const [failed, setFailed] = useState(false);

  // Look up stations and tourist places for the hotels near the drop
  useEffect(() => {
    if (!drop) return;
    const near = rankHotels(hotels, drop);
    if (!near.length) return;
    const stop = new AbortController();
    findSurroundings(near, stop.signal).then(
      (found) => !stop.signal.aborted && setSurroundings(found),
      () => !stop.signal.aborted && setFailed(true)
    );
    return () => stop.abort();
  }, [drop]);

  const results = useMemo(() => {
    const list = nearDrop ? rankHotels(hotels, drop, surroundings) : hotels.filter((h) => !city || h.city === city);
    return list.filter((h) => h.rating <= maxRating);
  }, [nearDrop, drop, surroundings, city, maxRating]);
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

  const center = useMemo(
    () => (nearDrop ? [drop.lat, drop.lng] : cityCentres[city] || india),
    [nearDrop, drop, city]
  );

  // Price labels on the map (formatted in active currency)
  const draw = useCallback(
    (map) => {
      const layer = L.layerGroup().addTo(map);
      results
        .forEach((h) =>
          L.marker(h.at, { title: h.name, icon: pin(fmt(h.price), h.id === openId ? "drop" : "") })
            .on("click", () => {
              setOpenId(h.id);
              setRoom(0);
            })
            .addTo(layer)
        );
      return () => layer.remove();
    },
    [results, openId, fmt]
  );

  return (
    <>
      <Banner title="Pick your" accent="hotel." icon="🏨" />

      {drop ? (
        <p role="status">
          {nearDrop
            ? `Best hotels within ${HOTEL_RADIUS_KM} km of ${drop.name}. ${
                surroundings
                  ? "Ranked on transport, tourist places, features and price."
                  : failed
                    ? "Map data didn’t load, so they are ranked on features and price only."
                    : "Checking transport and tourist places…"
              }`
            : "Showing all hotels."}{" "}
          <button className="button" type="button" onClick={() => { setNearDrop(!nearDrop); setCity(""); open(""); }}>
            {nearDrop ? "Show all hotels" : "Show hotels near my drop"}
          </button>
        </p>
      ) : (
        <p>Book a flight or cab to get hotel suggestions near your drop location.</p>
      )}
      {nearDrop && results.length === 0 && <p>No matching hotels within {HOTEL_RADIUS_KM} km of this place.</p>}

      <div className="filters">
        {!nearDrop && <label>
          City
          <select value={city} onChange={(e) => { setCity(e.target.value); open(""); }}>
            <option value="">Any city</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>}
        <label>
          Rating
          <select value={maxRating} onChange={(e) => { setMaxRating(Number(e.target.value)); open(""); }}>
            <option value={5}>Any rating</option>
            <option value={2.5}>Up to 2.5 stars</option>
          </select>
        </label>
        <label>
          Nights
          <input type="number" min="1" value={nights} onChange={(e) => setNights(Math.max(1, Number(e.target.value)))} />
        </label>
      </div>

      <MapView center={center} zoom={nearDrop || city ? 11 : 4} draw={draw} />

      {hotel && (
        <div className="budget rooms" ref={panel}>
          <h2>{hotel.name}: choose your room</h2>
          <div className="tabs">
            {Object.keys(roomTypes).map((r) => (
              <button key={r} className={r === type ? "on" : ""} onClick={() => setType(r)}>
                {r} · {fmt(Math.round(hotel.price * roomTypes[r]))}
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
            {added ? "Added to My Trip" : room ? `Add room ${room} for ${fmt(nightly * nights)}` : "Pick a room"}
          </button>
        </div>
      )}

      <ul className="results hotels">
        {results.map((h) => (
          <li key={h.id}>
            <span className="thumb" style={{ "--photo": `url(/photos/${h.city.toLowerCase()}.jpg)` }} />
            <div className="name">
              <strong>{h.name}</strong>
              <p>{h.city}{nearDrop && `, ${h.km.toFixed(1)} km from drop`}</p>
              <p>{h.features.join(" · ")}</p>
              {nearDrop && h.around && (
                <p>Stations within 2 km: {h.around.stops}, tourist places within 5 km: {h.around.sights}</p>
              )}
            </div>
            {nearDrop && (
              <div className="stat">
                <small>{h === results[0] ? "Best match" : "Score"}</small>
                <strong>{h.score}/100</strong>
              </div>
            )}
            <div className="stat">
              <small>Rating</small>
              <strong>★ {h.rating.toFixed(1)}</strong>
            </div>
            <div className="stat">
              <small>Per night</small>
              <strong>{fmt(h.price)}</strong>
            </div>
            <div className="stat">
              <small>Total, {nights} {nights === 1 ? "night" : "nights"}</small>
              <strong>{fmt(h.price * nights)}</strong>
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
