import { destinationByCity } from "./destinations";

// City centres, used as the drop location for flights
// (airports are often 20 km or more outside the city)
export const cityCentres = {
  Bengaluru: [12.9716, 77.5946],
  Hyderabad: [17.385, 78.4867],
  Vijayawada: [16.5062, 80.648],
  Visakhapatnam: [17.6868, 83.2185],
  Chennai: [13.0827, 80.2707],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.6139, 77.209],
  Goa: [15.4909, 73.8278],
  Jaipur: [26.9124, 75.7873],
  Kolkata: [22.5726, 88.3639],
};

// Airport codes used by the 3D booking page
export const airportCity = {
  BLR: "Bengaluru", HYD: "Hyderabad", VGA: "Vijayawada", VTZ: "Visakhapatnam", MAA: "Chennai",
  BOM: "Mumbai", NMI: "Mumbai", DEL: "Delhi", HDO: "Delhi", GOI: "Goa", GOX: "Goa",
  JAI: "Jaipur", CCU: "Kolkata",
};

// Main airport of each city, and the second one where the 3D page offers it
export const airports = {
  BLR: [13.1986, 77.7066], HYD: [17.2403, 78.4294], VGA: [16.5304, 80.7968], VTZ: [17.7212, 83.2245],
  MAA: [12.9941, 80.1709], BOM: [19.0896, 72.8656], NMI: [18.9902, 73.065], DEL: [28.5562, 77.1],
  HDO: [28.7077, 77.3589], GOI: [15.3808, 73.8314], GOX: [15.7443, 73.8606], JAI: [26.8242, 75.8122],
  CCU: [22.6547, 88.4467],
};

// Takes an airport code, or a city name for its main airport
export function airportDrop(place) {
  const code = airportCity[place] ? place : Object.keys(airportCity).find((c) => airportCity[c] === place);
  const at = airports[code];
  return at && { name: `${airportCity[code]} airport (${code})`, lat: at[0], lng: at[1] };
}

export function cityDrop(city) {
  const at = cityCentres[city] || destinationByCity[city]?.at;
  return at && { name: `${city} city centre`, lat: at[0], lng: at[1] };
}
