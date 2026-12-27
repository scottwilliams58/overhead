# Overhead: iPad flight display

Run `node local.js` and open http://localhost:4321. The page asks for a rough location on a map the first time.
The spot is kept only in the browser's local storage. Tap the place name on screen to change or forget it.

- `index.html` is the display. It refreshes every 10 seconds.
- `api/sky.js` gets nearby aircraft from adsb.fi, with adsb.lol as the backup.
- `api/route.js` looks up a callsign's usual legs in the Virtual Radar Server database, then adsbdb.com.

adsb.fi is for personal, non-commercial use and requires the credit link on the page.
Destinations come from callsign databases, not from the aircraft. The page only shows one that agrees with the aircraft's
position, heading, climb and descent. Otherwise it says the destination is not known.

What leaves the browser: a point rounded to a tenth of a degree (about 7 miles), sent to this app's server and on to the
flight data services; callsigns, sent for route lookups; and the map tiles viewed, requested from OpenFreeMap.
The map is OpenFreeMap (free, no key, credit required), drawn with MapLibre 5.24.1 (in `vendor/`).

## Motion

The aircraft moves slightly when it is climbing, descending or circling, or when a helicopter is hovering. Level or unclear flight stays still. Add `#preview` to the address to see each state. Motion stops when the device is set to reduce motion.

## Fonts

City names use Unbounded and everything else uses Outfit, both from Google Fonts. They are stored inside `index.html`, so nothing is loaded from Google. Their licenses are in `fonts/`.

## Which aircraft is shown

By default the display shows the closest aircraft of any kind. Turn on "Closest flight with details", at the top right, to show the closest flight whose departure and arrival cities are known. If there is none nearby, it shows the closest aircraft. The choice is remembered in that browser.

## Status line

The line under the cities says what the aircraft is doing: taking off, ascending, in-flight, descending, landing, circling or hovering. It uses the same reading of the flight data as the motion. Taking off and landing also need the aircraft to be low, near an airport and heading the right way. Airport positions are stored in the page and come from OurAirports, which is in the public domain. The line stays blank when the data isn't clear.
