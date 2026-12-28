import { useState } from "react";
import { cabs, BASE_FARE } from "../data/cabData";
import Banner from "./Banner";
import "./search.css";

export default function Cabs({ trip, onAdd }) {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [km, setKm] = useState("");

  // Show fares only after all three boxes are filled
  const ready = pickup.trim() !== "" && drop.trim() !== "" && Number(km) > 0;

  return (
    <>
      <Banner title="Pick your" accent="cab." icon="🚕" />

      <div className="filters">
        <label>
          Pickup
          <input value={pickup} onChange={(e) => setPickup(e.target.value)} />
        </label>
        <label>
          Drop
          <input value={drop} onChange={(e) => setDrop(e.target.value)} />
        </label>
        <label>
          Distance (km)
          <input type="number" min="1" value={km} onChange={(e) => setKm(e.target.value)} />
        </label>
      </div>

      {!ready && <p>Enter pickup, drop and distance to see fares.</p>}

      {ready && (
        <ul className="results cabs">
          {cabs.map((cab) => {
            const fare = Math.round(BASE_FARE + cab.rate * Number(km));
            const id = `${cab.id}-${pickup}-${drop}-${km}`;
            const added = trip.some((item) => item.id === id);
            return (
              <li key={cab.id}>
                <div>
                  <strong>{cab.name}</strong>
                  <p>{cab.seats} seats, ₹{cab.rate} per km</p>
                </div>
                <span>₹{fare.toLocaleString("en-IN")}</span>
                <button
                  disabled={added}
                  onClick={() =>
                    onAdd({ id, type: "Cab", title: `${cab.name}: ${pickup} to ${drop}`, price: fare })
                  }
                >
                  {added ? "Added" : "Add to trip"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
