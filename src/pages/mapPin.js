import L from "leaflet";

// A small label used as a map marker
export const pin = (text, cls = "") =>
  L.divIcon({ className: `pin ${cls}`, html: `<span>${text}</span>`, iconSize: [0, 0] });
