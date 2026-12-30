import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router";
import Flights from "./pages/Flights";
import Hotels from "./pages/Hotels";
import Cabs from "./pages/Cabs";
import MyTrip from "./pages/MyTrip";
import Home from "./pages/Home";
import Bookings from "./pages/Bookings";
import SignIn from "./pages/SignIn";
import "./App.css";
import "./theme.css";
import "./glass.css";
import "./polish.css";
import { RouteDetails, NotFound, Footer } from "./pages/Extras";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const links = [
  ["/", "Home"],
  ["/flights", "Flights"],
  ["/hotels", "Hotels"],
  ["/cabs", "Cabs"],
  ["/trip", "My Trip"],
  ["/bookings", "Bookings"],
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
    setToast(`✓ Added to My Trip: ${item.title}`);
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

  // Move the glass highlight with the mouse
  useEffect(() => {
    function shine(e) {
      const el = e.target.closest?.(".banner, .results li, .step, .booking, .signin, .window");
      if (!el) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - box.left}px`);
      el.style.setProperty("--my", `${e.clientY - box.top}px`);
    }
    window.addEventListener("pointermove", shine);
    return () => window.removeEventListener("pointermove", shine);
  }, []);

  // Who is signed in, remembered in the browser
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));

  function signIn(details) {
    localStorage.setItem("user", JSON.stringify(details));
    setUser(details);
  }

  function signOut() {
    localStorage.removeItem("user");
    setUser(null);
  }

  // Follow the device's light or dark setting until the button is used
  const [choice, setChoice] = useState(() => localStorage.getItem("theme-choice"));
  const [systemDark, setSystemDark] = useState(darkQuery.matches);
  const theme = choice || (systemDark ? "dark" : "light");

  useEffect(() => {
    const update = (e) => setSystemDark(e.matches);
    darkQuery.addEventListener("change", update);
    return () => darkQuery.removeEventListener("change", update);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    const matchesDevice = next === (systemDark ? "dark" : "light");
    setChoice(matchesDevice ? null : next);
    if (matchesDevice) localStorage.removeItem("theme-choice");
    else localStorage.setItem("theme-choice", next);
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#071126" : "#e3efff");
  }, [theme]);

  return (
    <BrowserRouter>
      <RouteDetails />
      <a className="skip" href="#main">Skip to content</a>
      <nav>
        {links.map(([path, label]) => (
          <NavLink key={path} to={path} end>
            {label}
            {path === "/trip" && trip.length > 0 && (
              <span key={trip.length} className="badge">{trip.length}</span>
            )}
          </NavLink>
        ))}
        {user ? (
          <button className="signout" onClick={signOut}>Sign out, {user.name.split(" ")[0]}</button>
        ) : (
          <NavLink to="/signin">Sign in</NavLink>
        )}
        <button
          className="theme-toggle"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          onClick={toggleTheme}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </nav>
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/flights" element={<Flights trip={trip} onAdd={addToTrip} />} />
          <Route path="/hotels" element={<Hotels trip={trip} onAdd={addToTrip} />} />
          <Route path="/cabs" element={<Cabs trip={trip} onAdd={addToTrip} />} />
          <Route
            path="/trip"
            element={<MyTrip trip={trip} onRemove={removeFromTrip} onClear={clearTrip} />}
          />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/signin" element={<SignIn onSignIn={signIn} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {toast && <div className="toast" role="status">{toast}</div>}
    </BrowserRouter>
  );
}
