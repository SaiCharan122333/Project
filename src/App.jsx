import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Link } from "react-router";
import Flights from "./pages/Flights";
import Hotels from "./pages/Hotels";
import Cabs from "./pages/Cabs";
import MyTrip from "./pages/MyTrip";
import "./App.css";

const links = [
  ["/", "Home"],
  ["/flights", "Flights"],
  ["/hotels", "Hotels"],
  ["/cabs", "Cabs"],
  ["/trip", "My Trip"],
];

function Home() {
  return (
    <>
      <h1>Plan your whole trip in one place</h1>
      <p>Pick a flight, a hotel and a cab, then see the total cost.</p>
      <Link className="button" to="/flights">Search flights</Link>
    </>
  );
}

export default function App() {
  // Start with the trip saved in the browser, or an empty one
  const [trip, setTrip] = useState(() => JSON.parse(localStorage.getItem("trip") || "[]"));

  // Save the trip every time it changes
  useEffect(() => {
    localStorage.setItem("trip", JSON.stringify(trip));
  }, [trip]);

  function addToTrip(item) {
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
            {path === "/trip" && trip.length > 0 && ` (${trip.length})`}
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
    </BrowserRouter>
  );
}
