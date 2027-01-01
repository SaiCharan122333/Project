// Global OpenStreetMap geocoding & routing with timeouts, caching, and graceful backups
const placeCache = new Map();
const routeCache = new Map();

async function fetchJson(url, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function searchPlaces(text, near, useBackup = false) {
  const clean = text.trim();
  if (!clean) return [];
  const key = `${clean.toLowerCase()}|${near[0].toFixed(2)},${near[1].toFixed(2)}|${useBackup}`;
  if (placeCache.has(key)) return placeCache.get(key);

  const q = encodeURIComponent(clean);
  try {
    const data = await fetchJson(
      `https://photon.komoot.io/api/?q=${q}&lat=${near[0]}&lon=${near[1]}&limit=5`,
      6000
    );
    if (data.features?.length) {
      const results = data.features.map(({ geometry, properties: p }) => ({
        lat: geometry.coordinates[1],
        lng: geometry.coordinates[0],
        label: [...new Set([p.name, p.street, p.district, p.city, p.country])]
          .filter(Boolean)
          .join(", "),
      }));
      placeCache.set(key, results);
      return results;
    }
  } catch {
    // fall through to Nominatim backup
  }

  // Nominatim is only called on explicit Find route presses, not search-as-you-type
  if (!useBackup) return [];
  try {
    const data = await fetchJson(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${q}`,
      7000
    );
    const results = data.map((p) => ({
      lat: Number(p.lat),
      lng: Number(p.lon),
      label: p.display_name.split(",").slice(0, 3).join(","),
    }));
    if (results.length) placeCache.set(key, results);
    return results;
  } catch {
    return [];
  }
}

function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export async function findRoute(from, to) {
  if (haversineKm(from, to) > 500) throw new Error("far"); // too far for a cab

  const key = `${from.lat.toFixed(4)},${from.lng.toFixed(4)}->${to.lat.toFixed(4)},${to.lng.toFixed(4)}`;
  if (routeCache.has(key)) return routeCache.get(key);

  const points = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const servers = [
    "https://router.project-osrm.org/route/v1/driving/",
    "https://routing.openstreetmap.de/routed-car/route/v1/driving/",
  ];

  // Race backups cleanly with bounded timeouts so the user never waits 30+ seconds
  for (const server of servers) {
    try {
      const data = await fetchJson(
        `${server}${points}?overview=full&geometries=geojson`,
        6500
      );
      if (data.code === "Ok" && data.routes?.[0]) {
        const best = data.routes[0];
        const route = {
          km: Math.max(0.1, Math.round(best.distance / 100) / 10),
          mins: Math.max(1, Math.round(best.duration / 60)),
          path: best.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
          estimated: false,
        };
        routeCache.set(key, route);
        return route;
      }
    } catch {
      // try the next routing server
    }
  }

  // Graceful fallback so users still get a realistic estimate instead of a dead screen
  const straight = haversineKm(from, to);
  const km = Math.max(0.5, Math.round(straight * 1.28 * 10) / 10);
  const mins = Math.max(3, Math.round((km / 34) * 60));
  return {
    km,
    mins,
    path: [
      [from.lat, from.lng],
      [to.lat, to.lng],
    ],
    estimated: true,
  };
}
