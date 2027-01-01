import { useEffect, useRef, useState } from "react";
import { searchPlaces } from "./geo";

// Address box with fast debounced suggestions, outside-click & Escape support
export default function PlaceSearch({ label, near, value, onType, onPick }) {
  const [found, setFound] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrap = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  useEffect(() => {
    if (!open || value.trim().length < 3) return;
    let stale = false;
    const timer = setTimeout(() => {
      setLoading(true);
      searchPlaces(value, near).then((list) => {
        if (!stale) {
          setFound(list);
          setLoading(false);
        }
      });
    }, 320);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [value, open, near]);

  const showList = open && value.trim().length >= 3 && (found.length > 0 || loading);

  return (
    <div className="search" ref={wrap}>
      <label>
        {label}
        <input
          type="search"
          value={value}
          placeholder="Place or click map"
          autoComplete="off"
          onFocus={() => value.trim().length >= 3 && setOpen(true)}
          onChange={(e) => {
            onType(e.target.value);
            setOpen(true);
            if (e.target.value.trim().length < 3) {
              setFound([]);
              setLoading(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") setOpen(false);
          }}
        />
      </label>
      {showList && (
        <ul>
          {loading && found.length === 0 && (
            <li className="search-status">Searching places…</li>
          )}
          {found.map((place, i) => (
            <li key={`${place.lat}-${place.lng}-${i}`}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onPick(place);
                }}
              >
                {place.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
