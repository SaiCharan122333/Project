import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router";
import Flights from "./pages/Flights";
import Hotels from "./pages/Hotels";
import Cabs from "./pages/Cabs";
import MyTrip from "./pages/MyTrip";
import Home from "./pages/Home";
import "./App.css";

const links = [
  ["/", "Home"],
  ["/flights", "Flights"],
  ["/hotels", "Hotels"],
  ["/cabs", "Cabs"],
  ["/trip", "My Trip"],
];

export default function App() {
  // Start with the trip saved in the browser, or an empty one
  const [trip, setTrip] = useState(() => JSON.parse(localStorage.getItem("trip") || "[]"));

  // Save the trip every time it changes
  useEffect(() => {
    localStorage.setItem("trip", JSON.stringify(trip));
  }, [trip]);

  // Small pop-up message after adding something
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  function addToTrip(item) {
    setToast(`Added: ${item.title}`);
    setTrip((current) =>
      current.some((x) => x.id === item.id) ? current : [...current, item]
    );
  }

  function removeFromTrip(id) {
    setTrip((current) => current.filter((x) => x.id !== id));
  }

  function clearTrip() {
    setTrip([]);
  }

  return (
    <BrowserRouter>
      <nav>
        {links.map(([path, label]) => (
          <NavLink key={path} to={path} end>
            {label}
            {path === "/trip" && trip.length > 0 && (
              <span key={trip.length} className="badge">{trip.length}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/flights" element={<Flights trip={trip} onAdd={addToTrip} />} />
          <Route path="/hotels" element={<Hotels trip={trip} onAdd={addToTrip} />} />
          <Route path="/cabs" element={<Cabs trip={trip} onAdd={addToTrip} />} />
          <Route
            path="/trip"
            element={<MyTrip trip={trip} onRemove={removeFromTrip} onClear={clearTrip} />}
          />
        </Routes>
      </main>
      {toast && <div className="toast" role="status">{toast}</div>}
    </BrowserRouter>
  );
}
