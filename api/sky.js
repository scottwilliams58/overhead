// Aircraft near a point. Tries adsb.fi first, then adsb.lol.
// The point arrives in the request body, so it stays out of page addresses and request logs, and it is
// rounded to a tenth of a degree (about 7 miles). The wider radius makes up for the rounding.
const RADIUS_NM = 32;

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { 'User-Agent': 'overhead-display/1.0' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
const text = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

function tidy(a) {
  return {
    hex: text(a.hex),
    callsign: text(a.flight),
    reg: text(a.r),
    type: text(a.t),
    desc: text(a.desc),
    category: text(a.category),
    lat: num(a.lat),
    lon: num(a.lon),
    alt: num(a.alt_baro) !== null ? a.alt_baro : num(a.alt_geom),
    speed: num(a.gs),
    track: num(a.track),
    climb: num(a.baro_rate) !== null ? a.baro_rate : num(a.geom_rate),
    age: num(a.seen_pos) || 0
  };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  const { lat, lon } = req.body || {};
  if (typeof lat !== 'number' || typeof lon !== 'number' || !(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) {
    return res.status(400).json({ error: 'lat and lon are required' });
  }
  const p = lat.toFixed(1), q = lon.toFixed(1);
  const sources = [
    ['adsb.fi', `https://opendata.adsb.fi/api/v3/lat/${p}/lon/${q}/dist/${RADIUS_NM}`],
    ['adsb.lol', `https://api.adsb.lol/v2/point/${p}/${q}/${RADIUS_NM}`]
  ];
  const failures = [];
  for (const [source, url] of sources) {
    try {
      const data = await getJson(url);
      const list = data.ac || data.aircraft;
      if (!Array.isArray(list)) throw new Error('unexpected reply');
      const aircraft = list
        .filter((a) => a.alt_baro !== 'ground')
        .map(tidy)
        .filter((a) => a.hex && a.lat !== null && a.lon !== null && a.age < 60);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ source, aircraft });
    } catch (e) {
      failures.push(`${source}: ${e.message}`);
    }
  }
  console.error('No flight source answered', failures);
  res.setHeader('Cache-Control', 'no-store');
  res.status(502).json({ error: 'No flight source answered', failures });
};
