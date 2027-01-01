import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { BRAND } from "../config";

const names = {
  "/flights": "Flights",
  "/hotels": "Hotels",
  "/cabs": "Rides & Transfers",
  "/trip": "My Trip",
  "/bookings": "Bookings",
  "/signin": "Sign in",
};

// Names the browser tab and starts each page at the top
export function RouteDetails() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = names[pathname]
      ? `${names[pathname]} | ${BRAND.name}`
      : `${BRAND.name} | ${BRAND.tagline}`;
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
      <p>{BRAND.name} — Interactive travel planning demo with sample fares & FX rates. No real tickets, rooms or payments.</p>
      <p>
        <Link to="/flights">Flights</Link> · <Link to="/hotels">Hotels</Link> · <Link to="/cabs">Rides</Link> · <Link to="/trip">My Trip</Link>
      </p>
    </footer>
  );
}
