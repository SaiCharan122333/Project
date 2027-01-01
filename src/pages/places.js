// Tourist places from OpenStreetMap, using the free Overpass service
const servers = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

export const RADIUS_KM = 5;

// Straight-line distance in km
export function distance(a, b) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export async function findPlaces(drop, signal) {
  const around = `(around:${RADIUS_KM * 1000},${drop.lat},${drop.lng})`;
  const query = `[out:json][timeout:20];(
    nwr${around}["tourism"~"^(attraction|museum|viewpoint|zoo|theme_park|gallery|aquarium)$"]["name"];
    nwr${around}["historic"~"^(monument|memorial|fort|castle|archaeological_site)$"]["name"];
  );out center;`;

  const elements = await ask(query, signal);
  const places = elements.map((e) => {
    const at = position(e);
    return {
      ...at,
      name: e.tags["name:en"] || e.tags.name,
      kind: (e.tags.tourism || e.tags.historic).replaceAll("_", " "),
      km: distance(drop, at),
      famous: Boolean(e.tags.wikidata || e.tags.wikipedia),
    };
  });

  // Well-known places first, then the nearest; each name once
  const seen = new Set();
  return places
    .sort((a, b) => b.famous - a.famous || a.km - b.km)
    .filter((p) => !seen.has(p.name) && seen.add(p.name))
    .slice(0, 8);
}

// Stations and tourist places around each hotel, in one request
export async function findSurroundings(hotels, signal) {
  const parts = hotels.map(({ at: [lat, lng] }) => `
    nwr(around:2000,${lat},${lng})["railway"="station"];
    nwr(around:2000,${lat},${lng})["amenity"="bus_station"];
    nwr(around:5000,${lat},${lng})["tourism"~"^(attraction|museum|viewpoint|zoo|theme_park|gallery|aquarium)$"]["name"];
    nwr(around:5000,${lat},${lng})["historic"~"^(monument|memorial|fort|castle|archaeological_site)$"]["name"];`);
  const elements = await ask(`[out:json][timeout:20];(${parts.join("")});out center;`, signal);
  const found = elements.map((e) => ({
    ...position(e),
    transport: e.tags.railway === "station" || e.tags.amenity === "bus_station",
  }));

  return Object.fromEntries(
    hotels.map((h) => {
      const here = { lat: h.at[0], lng: h.at[1] };
      return [h.id, {
        stops: found.filter((x) => x.transport && distance(here, x) <= 2).length,
        sights: found.filter((x) => !x.transport && distance(here, x) <= 5).length,
      }];
    })
  );
}

const position = (e) => ({ lat: e.lat ?? e.center.lat, lng: e.lon ?? e.center.lon });

async function ask(query, signal) {
  for (const server of servers) {
    try {
      const res = await fetch(server, {
        method: "POST",
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(25000)]),
      });
      const data = await res.json();
      // A remark means the server gave up part way
      if (data.remark) continue;
      return data.elements;
    } catch (error) {
      if (signal.aborted) throw error;
      // try the next server
    }
  }
  throw new Error("No answer");
}
