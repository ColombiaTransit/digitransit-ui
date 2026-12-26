# ColombiaTransit

This branch (`colombiatransit`) is HSL's Digitransit-UI (`v3`) plus the
ColombiaTransit theme and changes for https://colombiatransit.co. Last merge
from HSL: 26 December 2026 (up to HSL #6284).

## Theme and configuration

| File | |
|---|---|
| `src/server/configs/colombiatransit.js` | URLs, languages, feeds (`feedIds`), transport modes, bike sharing, map area, texts |
| `src/styles/themes/colombiatransit/theme.scss` | colours (primary `#dc0451`, the rest derived from it) |
| `src/client/assets/images/colombiatransit/` | navbar logo; `colombiatransit-favicon.png` is picked up by name for the favicons |
| `src/server/configs/default.js` | `colombiatransit` in `themeMap`, plus the shared options below |
| `.github/workflows/colombiatransit-image.yml` | builds `ghcr.io/colombiatransit/digitransit-ui` |
| `colombiatransit/` | compose file, Traefik file, this README |

Things to know about the config:

- **Feeds:** a feed's stops only appear on the map and in search when its id is
  in `feedIds`. Trip planning uses every feed in OTP. Add each new OTP feed here.
- **Transport modes:** bus, rail (Metro de Medellín has `route_type` 2), subway,
  tram, ferry (river boats), funicular, gondola and airplane are on.
  `citybike` can be selected (off by default); `taxi` is the switch for the
  taxi areas (`taxiZone`).
- **Bike sharing (GBFS):** `tembici-bogota`, `encicla`, `bicirio-rionegro`, each
  with `season: { alwaysOn: true }`. The names must match the OTP updaters.
- **`stopPageHideArrivals: true`:** stop pages show departures only.
- **`OTPTimeout`:** from `OTP_TIMEOUT` (ms, default 20000). It should match
  OTP's `apiProcessingTimeout`.

## Our changes to HSL's code

Keep these in mind when merging from HSL; they are where conflicts come from.

**Spanish (Colombian, *usted*)**
- `src/client/translations/es.js`: all app texts (HSL's own `es` is a small
  subset). New keys in `en.js` need a Spanish version here.
- `packages/digitransit-component/*/src/{helpers,utils}/translations.js`: an
  `es` block in every component package (react-intl format: `{name}`,
  ICU plurals).
- `src/client/client.jsx`: English messages under the page language, so an
  untranslated text shows in English instead of as its id.
- Languages are `en` (default, no prefix) and `es` (`/es/...`, HSL's
  `languageMiddleware`). Switch `defaultLanguage` to `es` after review.

**English URL paths** (HSL uses Finnish)
- `src/shared/utils/path.js`: `itinerary`, `stops`, `routes`, `stations`,
  `nearby`, `favourites`, `timetable`, `alerts`, `bike-stations`, `bike-parks`,
  `car-parks`, `scooters`, `search`, `traffic`, `about`.
- The same defaults in the packages (`autosuggest`, `digitransit-search-util`,
  `future-route`), the menu link in `default.js` and the traffic page
  (`/traffic/alert/…`, `/traffic/cancellations/…` in `routes.jsx`,
  `Disruptions.jsx`, `CanceledTripCard.jsx`).
- After a merge, grep for new Finnish paths: `reitti`, `pysakit`, `linjat`,
  `lahellasi`, `liikenne`, `hairio`, `peruutukset`, `haku`, `tietoja-palvelusta`.

**Gondola / cable car as a transport mode** (GTFS `route_type` 6: Metrocable,
TransMiCable, MIOCable, Monserrate)
- Icons `icon_gondola*.svg` in `src/client/assets/icons/default/` and in the
  `icon` package; colour `#00a39f` (`colors.gondola`, `--gondola-color`).
- `transportModes.gondola` in `default.js`, map layer *Cable car
  stations* (`MapLayersDialogContent`, `mapLayerUtils`, `MapLayerContext`,
  `shapes.js`), itinerary circles (`Legs.jsx`, `itinerary.scss`), stop icons
  (`ThemedIcon`, `StopServiceStatusBanner`), search suggestions
  (`suggestion-item`).
- Funicular and airplane stops have their own stop icons too.

**Flights on the traffic page**
- Airplane in `TrafficNowTransportModes` (`src/shared/utils/constants.js`),
  `Disruptions.jsx` and `CanceledTripsOverviewQuery`.
- Routes without a short name (flights) show their long name
  (`withRouteNames` in `trafficnow/utils.js`), and cancelled departures show the
  flight number (`tripShortName`).

**Taxi areas** (OTP TaxiRouting, feed `taxi` from
ColombiaTransit/gtfs-colombia-taxi)
- `taxiZone` in the config (route type 1500), `includeTaxiSuggestions` on by
  default, `transportModes.taxi` selectable so the taxi switch shows in the
  search settings.
- `TaxiLeg.jsx` also shows the area's tariff text (`pickupBookingInfo.message`,
  style `.taxi-leg-message` in `itinerary.scss`); `book-a-lift` reads "Take a
  taxi" / "Tome un taxi" instead of HSL's app wording.

**Stop pages without arrivals:** `stopPageHideArrivals` in
`DepartureListContainer.jsx`.

**Matomo instead of Google Analytics** (from stadtnavi)
- `src/shared/utils/analyticsUtils.js`, options `MATOMO_URL`, `MATOMO_SITE_ID`,
  `MATOMO_DISABLE_COOKIES` in `default.js`; see `docs/Analytics.md`.

The work from 2024 (old config, theme, logos and the airplane changes) is kept
on the branch `mvanlaar-airplanes`.

## Backends

| | URL |
|---|---|
| OTP (GraphQL) | `https://apiv2.colombiatransit.co/api/otp/gtfs/v1` |
| Stops on the map | `https://apiv2.colombiatransit.co/api/otp/routers/default/vectorTiles/stops,stations/` |
| Pelias (photon-pelias-adapter) | `https://apiv2.colombiatransit.co/api/pelias/v1` |
| Background map | `https://tileserver.colombiatransit.co/styles/osm-bright/` |

OTP runs from [ColombiaTransit/otp-docker](https://github.com/ColombiaTransit/otp-docker);
its `traefik/api-otp.yml` publishes the GraphQL API and the vector tiles.

## Image and deployment

Every push to this branch builds the image with `CONFIG=colombiatransit` and
publishes it to `ghcr.io/colombiatransit/digitransit-ui` (`latest`, `YYYYMMDD`,
`sha-<commit>`).

Portainer: *Stacks → Add stack → Repository*, repository
`https://github.com/ColombiaTransit/digitransit-ui`, reference
`refs/heads/colombiatransit`, compose path `colombiatransit/docker-compose.yml`.
Then copy [`traefik.yml`](traefik.yml) into Traefik's file provider directory
(next to `api-pelias.yml`). After a new image: *Re-pull image* on the stack.

Environment (all optional): `API_URL`, `OTP_URL`, `GEOCODING_BASE_URL`,
`MAP_URL`, `ROOTLINK`, `OTP_TIMEOUT`, `MATOMO_URL`, `MATOMO_SITE_ID`,
`MATOMO_DISABLE_COOKIES`.

## Updating from HSL

```sh
git fetch upstream v3
git checkout -b upstream-merge-<date> colombiatransit
git merge upstream/v3
# resolve conflicts (see "Our changes" above), then:
yarn lint && yarn test-unit && CONFIG=colombiatransit yarn build
```

Open a PR into `colombiatransit`; the image is built after the merge.

Check after every merge:
- new keys in `en.js` and in the packages' `en` blocks have a Spanish version
  (`test/unit/client/translations` and `hslfiLocale.test.js` catch part of it);
- no new Finnish paths (list above);
- the theme and favicon are still found (HSL moved them once, to `src/`), and
  the config still loads (HSL renamed `config.<theme>.js` to `<theme>.js`).
