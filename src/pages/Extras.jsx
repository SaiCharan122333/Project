import { useEffect } from "react";
import { Link, useLocation } from "react-router";

const names = {
  "/flights": "Flights", "/hotels": "Hotels", "/cabs": "Cabs",
  "/trip": "My Trip", "/bookings": "Bookings", "/signin": "Sign in",
};

// Names the browser tab and starts each page at the top
export function RouteDetails() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = names[pathname]
      ? `${names[pathname]} | Travel Booking Planner`
      : "Travel Booking Planner | Flights, Hotels and Cabs";
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export function NotFound() {
  return (
    <>
      <h1>That page isn’t here</h1>
      <p>Check the address, or start planning from the home page.</p>
      <Link className="button" to="/">Go to home</Link>
    </>
  );
}

export function Footer() {
  return (
    <footer>
      <p>A student project with sample data. No real tickets, rooms or payments.</p>
      <p><Link to="/flights">Flights</Link> | <Link to="/hotels">Hotels</Link> | <Link to="/cabs">Cabs</Link></p>
    </footer>
  );
}
