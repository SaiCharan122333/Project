import { useEffect, useState } from "react";
import { Link } from "react-router";
import { usePreferences } from "../context/PreferencesContext";
import Banner from "./Banner";
import BookingForm from "./BookingForm";
import Nearby from "./Nearby";
import "./search.css";

const steps = [
  { type: "Flight", icon: "✈️", path: "/flights" },
  { type: "Hotel", icon: "🏨", path: "/hotels" },
  { type: "Cab", icon: "🚕", path: "/cabs" },
];

// Counts up or down until it reaches the new total
function useCountUp(target) {
  const [value, setValue] = useState(target);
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
  const { fmt, convert, currencyInfo } = usePreferences();
  const [budgetInr, setBudgetInr] = useState(() => Number(localStorage.getItem("budget")) || 25000);
  const used = budgetInr > 0 ? Math.min(100, (total / budgetInr) * 100) : 100;
  const gapInr = Math.abs(budgetInr - total);

  function change(e) {
    const entered = Math.max(0, Number(e.target.value));
    const nextInr = entered / (currencyInfo.rate || 1); // keep decimals so typing is not rewritten
    setBudgetInr(nextInr);
    localStorage.setItem("budget", String(nextInr));
  }

  return (
    <div className="budget">
      <label>
        Your budget ({currencyInfo.symbol.trim()})
        <input
          type="number"
          min="1"
          value={Math.round(convert(budgetInr))}
          onChange={change}
        />
      </label>
      <div className="bar">
        <div className={total > budgetInr ? "over" : ""} style={{ width: `${used}%` }} />
      </div>
      <p>{total > budgetInr ? `Over budget by ${fmt(gapInr)}` : `${fmt(gapInr)} left`}</p>
    </div>
  );
}

export default function MyTrip({ trip, onRemove, onClear }) {
  const { fmt } = usePreferences();
  const [booking, setBooking] = useState(null);
  const [leaving, setLeaving] = useState(null);

  const total = trip.reduce((sum, item) => sum + item.price, 0);
  const shownTotal = useCountUp(total);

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
    // One list for each different drop location in the booking
    const drops = new Map(
      booking.items.filter((item) => item.drop).map((item) => [`${item.drop.lat},${item.drop.lng}`, item.drop])
    );
    return (
      <>
      <div className="confirmed">
        <div className="party" aria-hidden="true">
          {["🎉", "✈️", "🏨", "🚕", "🎊"].map((emoji, i) => (
            <span key={emoji} style={{ "--i": i }}>{emoji}</span>
          ))}
        </div>
        <h1>Booking confirmed</h1>
        <p>Thank you, {booking.name}. Your booking ID is <strong>{booking.id}</strong>.</p>
        <p>Travel date: {booking.date}. Total: {fmt(booking.total)}.</p>
        <Link className="button" to="/">Back to home</Link>
      </div>
      {[...drops].map(([key, drop]) => <Nearby key={key} drop={drop} />)}
      </>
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
                <span>{fmt(item.price)}</span>
                <button onClick={() => remove(item.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <h2>Total: {fmt(shownTotal)}</h2>
          <Budget total={total} />
          <BookingForm onBook={book} />
        </>
      )}
    </>
  );
}
