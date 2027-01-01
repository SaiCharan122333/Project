import { useState } from "react";
import { Link } from "react-router";
import { usePreferences } from "../context/PreferencesContext";
import Banner from "./Banner";
import "./search.css";

export default function Bookings() {
  const { fmt } = usePreferences();
  const [list, setList] = useState(() => JSON.parse(localStorage.getItem("bookings") || "[]"));

  function cancel(id) {
    const rest = list.filter((b) => b.id !== id);
    localStorage.setItem("bookings", JSON.stringify(rest));
    setList(rest);
  }

  return (
    <>
      <Banner title="My" accent="bookings." icon="🎫" />
      {list.length === 0 && <p>No bookings yet. <Link to="/flights">Plan a trip</Link></p>}
      <ul className="results">
        {list.map((b) => (
          <li key={b.id}>
            <div>
              <strong>{b.id}</strong>
              <p>{b.date}: {b.items.map((item) => item.title).join(", ")}</p>
            </div>
            <span>{fmt(b.total)}</span>
            <button onClick={() => cancel(b.id)}>Cancel</button>
          </li>
        ))}
      </ul>
    </>
  );
}
