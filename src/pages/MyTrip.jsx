import { useEffect, useState } from "react";
import { Link } from "react-router";
import Banner from "./Banner";
import BookingForm from "./BookingForm";
import "./search.css";

const steps = [
  { type: "Flight", icon: "✈️", path: "/flights" },
  { type: "Hotel", icon: "🏨", path: "/hotels" },
  { type: "Cab", icon: "🚕", path: "/cabs" },
];

// Counts up or down until it reaches the new total
function useCountUp(target) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (value === target) return;
    const timer = setTimeout(() => {
      const step = Math.ceil(Math.abs(target - value) / 8);
      setValue(value < target ? value + step : value - step);
    }, 30);
    return () => clearTimeout(timer);
  }, [value, target]);
  return value;
}

function Budget({ total }) {
  const [budget, setBudget] = useState(() => Number(localStorage.getItem("budget")) || 15000);
  const used = budget > 0 ? Math.min(100, (total / budget) * 100) : 100;
  const gap = Math.abs(budget - total).toLocaleString("en-IN");

  function change(e) {
    setBudget(Number(e.target.value));
    localStorage.setItem("budget", e.target.value);
  }

  return (
    <div className="budget">
      <label>
        Your budget (₹)
        <input type="number" min="1" value={budget} onChange={change} />
      </label>
      <div className="bar">
        <div className={total > budget ? "over" : ""} style={{ width: `${used}%` }} />
      </div>
      <p>{total > budget ? `Over budget by ₹${gap}` : `₹${gap} left`}</p>
    </div>
  );
}

export default function MyTrip({ trip, onRemove, onClear }) {
  const [booking, setBooking] = useState(null);
  const [leaving, setLeaving] = useState(null);

  // Add up the price of everything in the trip
  const total = trip.reduce((sum, item) => sum + item.price, 0);
  const shownTotal = useCountUp(total);

  // Let the card slide away before removing it
  function remove(id) {
    setLeaving(id);
    setTimeout(() => {
      onRemove(id);
      setLeaving(null);
    }, 300);
  }

  function book(details) {
    const newBooking = { ...details, items: trip, total };
    const saved = JSON.parse(localStorage.getItem("bookings") || "[]");
    localStorage.setItem("bookings", JSON.stringify([...saved, newBooking]));
    setBooking(newBooking);
    onClear();
  }

  if (booking) {
    return (
      <div className="confirmed">
        <div className="party" aria-hidden="true">
          {["🎉", "✈️", "🏨", "🚕", "🎊"].map((emoji, i) => (
            <span key={emoji} style={{ "--i": i }}>{emoji}</span>
          ))}
        </div>
        <h1>Booking confirmed</h1>
        <p>Thank you, {booking.name}. Your booking ID is <strong>{booking.id}</strong>.</p>
        <p>Travel date: {booking.date}. Total: ₹{booking.total.toLocaleString("en-IN")}.</p>
        <Link className="button" to="/">Back to home</Link>
      </div>
    );
  }

  return (
    <>
      <Banner title="Your" accent="trip." icon="🧳" />

      <div className="steps">
        {steps.map((s) => {
          const done = trip.some((item) => item.type === s.type);
          return (
            <Link key={s.type} to={s.path} className={done ? "step done" : "step"}>
              <span>{done ? "✅" : s.icon}</span>
              {done ? `${s.type} added` : `Add ${s.type.toLowerCase()}`}
            </Link>
          );
        })}
      </div>

      {trip.length === 0 ? (
        <p>Your trip is empty. Tap a box above to start.</p>
      ) : (
        <>
          <ul className="results">
            {trip.map((item) => (
              <li key={item.id} className={item.id === leaving ? "leaving" : ""}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.type}</p>
                </div>
                <span>₹{item.price.toLocaleString("en-IN")}</span>
                <button onClick={() => remove(item.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <h2>Total: ₹{shownTotal.toLocaleString("en-IN")}</h2>
          <Budget total={total} />
          <BookingForm onBook={book} />
        </>
      )}
    </>
  );
}
