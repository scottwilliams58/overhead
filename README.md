# Overhead

**Who's going where over your head.** Overhead shows the aircraft closest to you right now: where it came from, where it's going, and what it's doing. It's a single page, made to be left open on a tablet or spare screen.

**[See it live](https://what-is-overhead.vercel.app)**

![Overhead in daytime, showing Korean Air flight KE 404 taking off from Sydney for Seoul](docs/day.png)

## What it shows

- **The flight:** airline, flight number, aircraft type, altitude, speed, and how far away it is and in which direction.
- **Where it's going:** the departure and arrival cities, when they're known.
- **What it's doing:** taking off, ascending, in-flight, descending, landing, circling or hovering. The aircraft on screen moves slightly to match.
- **Your sky:** the scene changes between day, dusk and night with the sun at your location.

The display updates every 10 seconds and looks for aircraft up to 30 miles away. By default it shows the closest aircraft of any kind. Turn on **Closest flight with details** to show the closest flight whose cities are both known.

![Overhead at night, showing Republic Airlines flight RW 3554 climbing out of Newark for Montréal](docs/night.png)

## Run it on your computer

You need [Node.js](https://nodejs.org) 24. There's nothing to install and no API keys.

```sh
git clone https://github.com/scottwilliams58/overhead.git
cd overhead
node local.js
```

Open <http://localhost:4321> and choose your area on the map.

To see every aircraft and movement without waiting for a real flight, open <http://localhost:4321/#preview>.

## Put it on the web

1. Fork this repository.
2. [Import your fork into Vercel](https://vercel.com/new) and keep the default settings.

The page needs its two small server functions, so hosts that only serve static files, such as GitHub Pages, won't work.

## Privacy

- Your location is saved only in your browser. You can change or forget it by selecting the place name on screen.
- To find aircraft, the page sends a point rounded to a tenth of a degree (about 7 miles) to its server, which passes it to the flight data service.
- Flight callsigns are sent to look up routes.
- The map loads from OpenFreeMap, which can see which area you view.

## How it works

| File | What it does |
| --- | --- |
| `index.html` | The whole display, including its artwork and fonts |
| `api/sky.js` | Finds nearby aircraft, using adsb.fi first and adsb.lol as the backup |
| `api/route.js` | Looks up the airline and the routes a callsign usually flies |
| `local.js` | Runs the page and both functions on your computer |
| `vendor/` | MapLibre GL JS, which draws the location map |

Aircraft broadcast their position but not their destination. Overhead looks up the routes a callsign usually flies, then shows one only if it fits the aircraft's position, heading, and climb or descent. Otherwise it says the route isn't known. Even a route that fits can be wrong, so don't rely on Overhead for travel or navigation.

## Credits and data terms

- **Aircraft positions:** [adsb.fi](https://adsb.fi/), with [adsb.lol](https://adsb.lol/) as the backup. adsb.fi data is for **personal, non-commercial use only**, so keep its credit link on the page if you run your own copy.
- **Routes and airlines:** [Virtual Radar Server standing data](https://github.com/vradarserver/standing-data) and [adsbdb](https://www.adsbdb.com/).
- **Airport positions:** [OurAirports](https://ourairports.com/), public domain.
- **Map:** [OpenFreeMap](https://openfreemap.org/), © [OpenMapTiles](https://www.openmaptiles.org/), data from [OpenStreetMap](https://www.openstreetmap.org/copyright), drawn with [MapLibre GL JS](https://maplibre.org/) ([license](vendor/maplibre-LICENSE.txt)).
- **Fonts:** Unbounded ([license](fonts/unbounded-OFL.txt)) and Outfit ([license](fonts/outfit-OFL.txt)), both under the SIL Open Font License.

## License

Overhead's own code and artwork are under the [MIT License](LICENSE). The fonts, the map library and the data services above keep their own terms.
