// Airline and possible flight legs for a callsign.
// First choice: the Virtual Radar Server route database, rebuilt daily. Second: adsbdb.com.
// Both list what a callsign usually flies, so the page checks each leg against the aircraft's movement.
const VRS = 'https://raw.githubusercontent.com/vradarserver/standing-data/main/';
const KEEP = 12 * 3600 * 1000;
const files = new Map();

const get = (url) => fetch(url, { signal: AbortSignal.timeout(6000), headers: { 'User-Agent': 'overhead-display/1.0' } });

function cells(line) {
  return (line.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || [])
    .map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
}

// One database file as a map from its first column to the row. A missing file is an empty map.
async function table(path) {
  const hit = files.get(path);
  if (hit && Date.now() - hit.at < KEEP) return hit.rows;
  const r = await get(VRS + path);
  if (r.status !== 404 && !r.ok) throw new Error('HTTP ' + r.status);
  const rows = new Map();
  if (r.ok) {
    for (const line of (await r.text()).replace(/^\uFEFF/, '').split(/\r?\n/)) {
      if (line) rows.set(line.slice(0, line.indexOf(',')), line);
    }
  }
  files.set(path, { at: Date.now(), rows });
  return rows;
}

async function airport(code) {
  const line = (await table(`airports/schema-01/${code[0]}/${code.slice(0, 2)}.csv`)).get(code);
  if (!line) return null;
  const c = cells(line), lat = parseFloat(c[6]), lon = parseFloat(c[7]);
  return isFinite(lat) && isFinite(lon) ? { code: c[3] || c[2], city: c[4] || c[1], lat, lon } : null;
}

async function fromVrs(callsign) {
  const airline = callsign.slice(0, 3);
  const line = (await table(`routes/schema-01/${airline[0]}/${airline}-all.csv`)).get(callsign);
  if (!line) return [];
  const stops = await Promise.all(cells(line)[4].split('-').map(airport));
  return stops.slice(1).map((to, i) => ({ from: stops[i], to })).filter((leg) => leg.from && leg.to);
}

async function fromAdsbdb(callsign) {
  const r = await get('https://api.adsbdb.com/v0/callsign/' + callsign);
  if (r.status === 404) return {};
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const body = await r.json(), f = body.response && body.response.flightroute;
  if (!f) return {};
  const place = (a) => a && a.iata_code
    ? { code: a.iata_code, city: a.municipality || a.name, lat: a.latitude, lon: a.longitude } : null;
  const from = place(f.origin), to = place(f.destination);
  return { flight: f.callsign_iata, airline: f.airline && f.airline.name, legs: from && to ? [{ from, to }] : [] };
}

async function operator(callsign) {
  const line = (await table('airlines/schema-01/airlines.csv')).get(callsign.slice(0, 3));
  return line ? cells(line)[1] : null;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  const callsign = String((req.body || {}).callsign || '').toUpperCase();
  if (!/^[A-Z]{3}\d[A-Z0-9]{0,4}$/.test(callsign)) return res.status(400).json({ error: 'bad callsign' });
  const [vrs, db, name] = await Promise.allSettled([fromVrs(callsign), fromAdsbdb(callsign), operator(callsign)]);
  for (const r of [vrs, db]) if (r.status === 'rejected') console.error('Route source failed', r.reason.message);
  if (vrs.status === 'rejected' && db.status === 'rejected') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Route lookup failed' });
  }
  const other = db.value || {};
  const complete = vrs.status === 'fulfilled' && db.status === 'fulfilled';
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    complete,
    flight: other.flight || null,
    airline: other.airline || name.value || null,
    legs: (vrs.value || []).concat(other.legs || [])
  });
};
