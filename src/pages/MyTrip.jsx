import { useState } from "react";
import { Link } from "react-router";
import BookingForm from "./BookingForm";
import "./search.css";

export default function MyTrip({ trip, onRemove, onClear }) {
  const [booking, setBooking] = useState(null);

  // Add up the price of everything in the trip
  const total = trip.reduce((sum, item) => sum + item.price, 0);

  function book(details) {
    const newBooking = { ...details, id: `TP${Date.now()}`, items: trip, total };
    const saved = JSON.parse(localStorage.getItem("bookings") || "[]");
    localStorage.setItem("bookings", JSON.stringify([...saved, newBooking]));
    setBooking(newBooking);
    onClear();
  }

  if (booking) {
    return (
      <>
        <h1>Booking confirmed</h1>
        <p>Thank you, {booking.name}. Your booking ID is <strong>{booking.id}</strong>.</p>
        <p>Travel date: {booking.date}. Total: ₹{booking.total.toLocaleString("en-IN")}.</p>
        <Link className="button" to="/">Back to home</Link>
      </>
    );
  }

  if (trip.length === 0) {
    return (
      <>
        <h1>My Trip</h1>
        <p>Your trip is empty. Add a flight to get started.</p>
        <Link className="button" to="/flights">Search flights</Link>
      </>
    );
  }

  return (
    <>
      <h1>My Trip</h1>

      <ul className="results">
        {trip.map((item) => (
          <li key={item.id}>
            <div>
              <strong>{item.title}</strong>
              <p>{item.type}</p>
            </div>
            <span>₹{item.price.toLocaleString("en-IN")}</span>
            <button onClick={() => onRemove(item.id)}>Remove</button>
          </li>
        ))}
      </ul>

      <h2>Total: ₹{total.toLocaleString("en-IN")}</h2>

      <BookingForm onBook={book} />
    </>
  );
}
