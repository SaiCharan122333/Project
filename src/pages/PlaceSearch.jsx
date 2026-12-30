import { useEffect, useState } from "react";
import { searchPlaces } from "./geo";

// Address box with suggestions
export default function PlaceSearch({ label, near, value, onType, onPick }) {
  const [found, setFound] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open || value.trim().length < 3) return;
    let stale = false;
    const timer = setTimeout(() => {
      searchPlaces(value, near).then((list) => !stale && setFound(list));
    }, 500);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [value, open, near]);

  return (
    <div className="search">
      <label>
        {label}
        <input
          type="search"
          value={value}
          placeholder="Type a place or address"
          onChange={(e) => {
            onType(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => e.key === "Enter" && setOpen(false)}
        />
      </label>
      {open && value.trim().length >= 3 && found.length > 0 && (
        <ul>
          {found.map((place, i) => (
            <li key={i}>
              <button type="button" onClick={() => { setOpen(false); onPick(place); }}>{place.label}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
