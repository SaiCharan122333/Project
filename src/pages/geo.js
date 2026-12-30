// Free OpenStreetMap services, with a backup for each
export async function searchPlaces(text, near, useBackup = false) {
  const q = encodeURIComponent(text);
  try {
    const res = await fetch(`https://photon.komoot.io/api/?q=${q}&lat=${near[0]}&lon=${near[1]}&limit=5`);
    const data = await res.json();
    if (data.features.length) {
      return data.features.map(({ geometry, properties: p }) => ({
        lat: geometry.coordinates[1],
        lng: geometry.coordinates[0],
        label: [...new Set([p.name, p.street, p.district, p.city, p.state])].filter(Boolean).join(", "),
      }));
    }
  } catch {
    // fall through to the backup
  }
  // Nominatim is only for button presses, not search-as-you-type
  if (!useBackup) return [];
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=${q}`);
  const data = await res.json();
  return data.map((p) => ({ lat: Number(p.lat), lng: Number(p.lon), label: p.display_name.split(",").slice(0, 3).join(",") }));
}

export async function findRoute(from, to) {
  const points = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const servers = [
    "https://router.project-osrm.org/route/v1/driving/",
    "https://routing.openstreetmap.de/routed-car/route/v1/driving/",
  ];
  for (const server of servers) {
    try {
      const res = await fetch(`${server}${points}?overview=full&geometries=geojson`);
      const data = await res.json();
      if (data.code === "Ok") {
        const best = data.routes[0];
        return {
          km: Math.max(0.1, Math.round(best.distance / 100) / 10),
          mins: Math.round(best.duration / 60),
          path: best.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
        };
      }
    } catch {
      // try the next server
    }
  }
  throw new Error("No route");
}
