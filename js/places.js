// Finds places through OpenStreetMap, only when the person presses Search.
// Data: OpenStreetMap contributors, Open Database License.
const FIND = 'https://nominatim.openstreetmap.org/search';
const ASK = 'https://overpass-api.de/api/interpreter';
const RADIUS = 2500;

const query = (lat, lon) => `[out:json][timeout:20];(
nwr(around:${RADIUS},${lat},${lon})[amenity~"^(restaurant|cafe|fast_food|food_court)$"]["diet:vegan"~"^(yes|only)$"];
nwr(around:${RADIUS},${lat},${lon})[amenity=social_facility][social_facility=soup_kitchen];
nwr(around:${RADIUS},${lat},${lon})[amenity=soup_kitchen];
);out center tags 200;`;

const distance = (aLat, aLon, bLat, bLon) => {
  const r = Math.PI / 180, x = (bLon - aLon) * r * Math.cos(((aLat + bLat) / 2) * r), y = (bLat - aLat) * r;
  return Math.round(Math.hypot(x, y) * 6371000);
};

export function readPlaces(json, lat, lon) {
  const list = Array.isArray(json?.elements) ? json.elements : [];
  return list.map((e) => {
    const t = e.tags ?? {}, pLat = e.lat ?? e.center?.lat, pLon = e.lon ?? e.center?.lon;
    if (!t.name || !Number.isFinite(pLat) || !Number.isFinite(pLon)) return null;
    const kitchen = t.amenity === 'soup_kitchen' || t.social_facility === 'soup_kitchen';
    return {
      name: t.name,
      kind: kitchen ? 'kitchen' : t['diet:vegan'] === 'only' ? 'vegan' : 'options',
      veganKnown: ['yes', 'only'].includes(t['diet:vegan']),
      street: [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '),
      hours: t.opening_hours ?? '',
      checked: /^\d{4}(-\d{2}){0,2}$/.test(t.check_date ?? '') ? t.check_date : '',
      metres: distance(lat, lon, pLat, pLon),
      map: ['node', 'way', 'relation'].includes(e.type) && Number.isInteger(e.id) ? `https://www.openstreetmap.org/${e.type}/${e.id}` : '',
    };
  }).filter(Boolean).sort((a, b) => a.metres - b.metres);
}

export async function findPlaces(area, get = fetch) {
  const signal = AbortSignal.timeout(25000);
  const spot = await get(`${FIND}?${new URLSearchParams({ q: area, format: 'json', limit: '1' })}`, { signal });
  if (!spot.ok) throw new Error('offline');
  const [hit] = await spot.json();
  if (!hit) throw new Error('unknown-area');
  const lat = Number(hit.lat), lon = Number(hit.lon);
  const res = await get(ASK, { method: 'POST', body: new URLSearchParams({ data: query(lat, lon) }), signal });
  if (!res.ok) throw new Error('offline');
  return readPlaces(await res.json(), lat, lon);
}
