// Sample data only: base prices are in INR and converted at fixed rates using PreferencesContext.
export const flights = [
  // Domestic India (kept compatible with v1 IDs)
  { id: "f1", code: "6E-512", airline: "IndiGo", from: "Vijayawada", to: "Hyderabad", time: "06:30", durationMins: 65, stops: 0, dayOffset: 0, region: "India", price: 2899 },
  { id: "f2", code: "AI-468", airline: "Air India", from: "Vijayawada", to: "Hyderabad", time: "17:45", durationMins: 70, stops: 0, dayOffset: 0, region: "India", price: 3450 },
  { id: "f3", code: "6E-721", airline: "IndiGo", from: "Vijayawada", to: "Bengaluru", time: "09:10", durationMins: 85, stops: 0, dayOffset: 0, region: "India", price: 3799 },
  { id: "f4", code: "QP-1142", airline: "Akasa Air", from: "Vijayawada", to: "Bengaluru", time: "20:05", durationMins: 80, stops: 0, dayOffset: 0, region: "India", price: 3550 },
  { id: "f5", code: "AI-542", airline: "Air India", from: "Vijayawada", to: "Delhi", time: "08:20", durationMins: 155, stops: 0, dayOffset: 0, region: "India", price: 6900 },
  { id: "f6", code: "6E-209", airline: "IndiGo", from: "Hyderabad", to: "Mumbai", time: "13:00", durationMins: 85, stops: 0, dayOffset: 0, region: "India", price: 4200 },
  { id: "f7", code: "QP-1305", airline: "Akasa Air", from: "Bengaluru", to: "Delhi", time: "11:40", durationMins: 170, stops: 0, dayOffset: 0, region: "India", price: 5600 },
  { id: "f8", code: "6E-618", airline: "IndiGo", from: "Delhi", to: "Vijayawada", time: "15:30", durationMins: 150, stops: 0, dayOffset: 0, region: "India", price: 6750 },

  // International routes
  { id: "i1", code: "EK-527", airline: "Emirates", from: "Hyderabad", to: "Dubai", time: "04:15", durationMins: 225, stops: 0, dayOffset: 0, region: "Asia", price: 18900 },
  { id: "i2", code: "SQ-523", airline: "Singapore Airlines", from: "Bengaluru", to: "Singapore", time: "23:10", durationMins: 280, stops: 0, dayOffset: 1, region: "Asia", price: 21400 },
  { id: "i3", code: "TG-326", airline: "Thai Airways", from: "Bengaluru", to: "Bangkok", time: "01:05", durationMins: 220, stops: 0, dayOffset: 0, region: "Asia", price: 14800 },
  { id: "i4", code: "NH-824", airline: "ANA", from: "Delhi", to: "Tokyo", time: "20:20", durationMins: 465, stops: 0, dayOffset: 1, region: "Asia", price: 48600 },
  { id: "i5", code: "ID-601", airline: "Batik Air", from: "Hyderabad", to: "Bali", time: "02:30", durationMins: 430, stops: 1, dayOffset: 0, region: "Asia", price: 24900 },
  { id: "i6", code: "BA-138", airline: "British Airways", from: "Mumbai", to: "London", time: "02:20", durationMins: 585, stops: 0, dayOffset: 0, region: "Europe", price: 54200 },
  { id: "i7", code: "AF-217", airline: "Air France", from: "Delhi", to: "Paris", time: "01:40", durationMins: 560, stops: 0, dayOffset: 0, region: "Europe", price: 51800 },
  { id: "i8", code: "LX-155", airline: "SWISS", from: "Mumbai", to: "Zurich", time: "01:10", durationMins: 545, stops: 0, dayOffset: 0, region: "Europe", price: 57900 },
  { id: "i9", code: "AI-101", airline: "Air India", from: "Delhi", to: "New York", time: "02:00", durationMins: 910, stops: 0, dayOffset: 0, region: "Americas", price: 78500 },
  { id: "i10", code: "QF-68", airline: "Qantas", from: "Bengaluru", to: "Sydney", time: "18:45", durationMins: 650, stops: 0, dayOffset: 1, region: "Asia", price: 56400 },
];

export function formatDuration(mins) {
  if (!mins) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h${m ? ` ${m}m` : ""}`;
}
