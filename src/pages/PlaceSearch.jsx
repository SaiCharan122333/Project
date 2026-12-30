import { useEffect, useState } from "react";

// Address box with suggestions from Photon (OpenStreetMap search)
export default function PlaceSearch({ label, near, onPick }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState([]);

  useEffect(() => {
    if (!open || text.trim().length < 3) return;
    const controller = new AbortController();
    // Wait for a pause in typing so the free service isn't flooded
    const timer = setTimeout(async () => {
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&lat=${near[0]}&lon=${near[1]}&limit=5`;
        const data = await (await fetch(url, { signal: controller.signal })).json();
        setFound(
          data.features.map(({ geometry, properties: p }) => ({
            lat: geometry.coordinates[1],
            lng: geometry.coordinates[0],
            label: [...new Set([p.name, p.street, p.district, p.city, p.state])].filter(Boolean).join(", "),
          }))
        );
      } catch (error) {
        if (error.name !== "AbortError") setFound([]);
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, open, near]);

  function pick(place) {
    setText(place.label);
    setOpen(false);
    onPick(place);
  }

  return (
    <div className="search">
      <label>
        {label}
        <input
          type="search"
          value={text}
          placeholder="Type a place or address"
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
        />
      </label>
      {open && text.trim().length >= 3 && found.length > 0 && (
        <ul>
          {found.map((place) => (
            <li key={`${place.lat},${place.lng}`}>
              <button type="button" onClick={() => pick(place)}>{place.label}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
