import { distance } from "./places";
import { airportDrop } from "../data/cityCentres";

export const HOTEL_RADIUS_KM = 15;

// Where the traveller gets down: the cab drop, or else the flight's airport
export function findDrop() {
  const trip = JSON.parse(localStorage.getItem("trip") || "[]");
  const bookings = JSON.parse(localStorage.getItem("bookings") || "[]");
  // Use the current trip first, then the latest confirmed booking
  for (const items of [trip, bookings.at(-1)?.items || []]) {
    const cab = items.findLast((item) => item.type === "Cab" && item.drop);
    if (cab) return cab.drop;
    const flight = items.findLast((item) => item.type === "Flight" && item.airport);
    if (flight) return flight.airport || airportDrop(flight.drop?.name);
  }
  return null;
}

// Hotels near the drop, best first. Each of the four parts counts equally.
export function rankHotels(hotels, drop, surroundings) {
  const near = hotels
    .map((h) => ({ ...h, km: distance(drop, { lat: h.at[0], lng: h.at[1] }) }))
    .filter((h) => h.km <= HOTEL_RADIUS_KM);
  const cheapest = Math.min(...near.map((h) => h.price));

  return near
    .map((h) => {
      const parts = [Math.min(h.features.length / 6, 1), cheapest / h.price];
      const around = surroundings?.[h.id];
      if (around) parts.push(Math.min(around.stops / 3, 1), Math.min(around.sights / 10, 1));
      const score = Math.round((100 * parts.reduce((a, b) => a + b, 0)) / parts.length);
      return { ...h, around, score };
    })
    .sort((a, b) => b.score - a.score || a.km - b.km);
}
