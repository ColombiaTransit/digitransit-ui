// ColombiaTransit: journey planner for Colombia on https://colombiatransit.co
//
// Backends (all overridable with environment variables):
//   OTP       https://apiv2.colombiatransit.co/api/otp/   (ColombiaTransit/otp-docker)
//   Pelias    https://apiv2.colombiatransit.co/api/pelias/v1
//   map       https://tileserver.colombiatransit.co/styles/osm-bright/
//   stops     OTP vector tiles: .../api/otp/routers/default/vectorTiles/
//
// Merged on top of config.default.js (arrays replace, objects merge).

const CONFIG = 'colombiatransit';
const APP_TITLE = 'ColombiaTransit';
const APP_DESCRIPTION = 'Public transport journey planner for Colombia';
const YEAR = 1900 + new Date().getYear();

const API_URL = process.env.API_URL || 'https://apiv2.colombiatransit.co';
const OTP_URL = process.env.OTP_URL || `${API_URL}/api/otp/`;
const GEOCODING_BASE_URL =
  process.env.GEOCODING_BASE_URL || `${API_URL}/api/pelias/v1`;
const MAP_URL = process.env.MAP_URL || 'https://tileserver.colombiatransit.co';
const VECTOR_TILES = `${OTP_URL}routers/default/vectorTiles`;
const ROOTLINK = process.env.ROOTLINK || 'https://colombiatransit.co';

// Colombia (mainland, San Andrés and the Pacific islands)
const minLat = -4.2316872;
const maxLat = 16.0571269;
const minLon = -82.1243666;
const maxLon = -66.8511907;

const PRIMARY = '#dc0451';

export default {
  CONFIG,
  // Long searches across the country need more time; OTP's apiProcessingTimeout is 20 s.
  // Number(): an env var is a string, and the client adds 1000 ms to this value.
  OTPTimeout: Number(process.env.OTP_TIMEOUT) || 20000,

  URL: {
    OTP: OTP_URL,
    // config.default.js has HSL maps per language (sv, en) and configMerger
    // keeps those keys: set every language to our own map.
    MAP: {
      default: `${MAP_URL}/styles/osm-bright/`,
      en: `${MAP_URL}/styles/osm-bright/`,
      es: `${MAP_URL}/styles/osm-bright/`,
      sv: `${MAP_URL}/styles/osm-bright/`,
    },
    STOP_MAP: {
      default: `${VECTOR_TILES}/stops,stations/`,
    },
    // Used from stopsMinZoom on; OTP serves it from the same data.
    REALTIME_STOP_MAP: {
      default: `${VECTOR_TILES}/realtimeStops,stations/`,
    },
    // No bike sharing or park and ride yet: these layers are not served.
    RENTAL_STATION_MAP: { default: `${VECTOR_TILES}/rentalStations/` },
    REALTIME_RENTAL_STATION_MAP: {
      default: `${VECTOR_TILES}/realtimeRentalStations/`,
    },
    REALTIME_RENTAL_VEHICLE_MAP: {
      default: `${VECTOR_TILES}/realtimeRentalVehicles/`,
    },
    PARK_AND_RIDE_MAP: { default: `${VECTOR_TILES}/vehicleParking/` },
    PARK_AND_RIDE_GROUP_MAP: {
      default: `${VECTOR_TILES}/vehicleParkingGroups/`,
    },
    ROOTLINK,
    PELIAS: `${GEOCODING_BASE_URL}/search`,
    PELIAS_REVERSE_GEOCODER: `${GEOCODING_BASE_URL}/reverse`,
    PELIAS_PLACE: `${GEOCODING_BASE_URL}/place`,
  },

  // Our APIs need no Digitransit subscription key: send neither the
  // query parameter nor the header (the header would also need CORS).
  hasAPISubscriptionQueryParameter: false,
  hasAPISubscriptionHeader: false,

  title: APP_TITLE,
  meta: { description: APP_DESCRIPTION },
  socialMedia: {
    title: APP_TITLE,
    description: APP_DESCRIPTION,
  },

  appBarLink: { name: 'ColombiaTransit', href: ROOTLINK },
  textLogo: false,
  logo: 'colombiatransit/logo.png',
  favicon: './app/assets/images/colombiatransit/colombiatransit-favicon.png',

  colors: {
    primary: PRIMARY,
    bus: '#007ac9',
  },
  useExtendedRouteTypes: true,

  // English by default while the Spanish (Colombian, usted) translation is in
  // progress; 'es' can be chosen in the menu to review it. Untranslated texts
  // show in English. Switch defaultLanguage to 'es' once it is complete.
  availableLanguages: ['en', 'es'],
  defaultLanguage: 'en',
  timeZone: 'America/Bogota',

  feedIds: [
    'bogota',
    'cali',
    'chia',
    'ibague',
    'medellin',
    'monserrate',
    'monteria',
    'pasto',
    'pereira',
    'popayan',
    'intercity', // intercity buses not on redBus (ColombiaTransit/colombia-intercity-gtfs)
    'rb', // intercity buses (redBus)
    'santa_marta',
    'sincelejo',
    'valledupar',
    'vuelos', // domestic flights (ColombiaTransit/gtfs-colombia-flights)
    'barranquilla',
    'bucaramanga',
    'cartagena',
    'tren_flores',
    'turistren',
    // river transport (ColombiaTransit/gtfs-colombia-fluvial)
    'fluvial_barranca',
    'fluvial_elbanco',
    'fluvial_islagrande',
    'fluvial_leticia',
    'fluvial_monteria',
    'fluvial_tayrona',
    'fluvial_tolu',
  ],

  transportModes: {
    bus: { availableForSelection: true, defaultValue: true },
    tram: { availableForSelection: true, defaultValue: true },
    subway: { availableForSelection: true, defaultValue: true },
    funicular: { availableForSelection: true, defaultValue: true },
    // Metrocable (Medellín), TransMiCable (Bogotá), MIOCable (Cali), Monserrate
    gondola: { availableForSelection: true, defaultValue: true },
    rail: { availableForSelection: true, defaultValue: true }, // Metro de Medellín A and B are route_type 2
    ferry: { availableForSelection: true, defaultValue: true }, // lanchas, planchones (gtfs-colombia-fluvial)
    airplane: { availableForSelection: true, defaultValue: true },
    citybike: { availableForSelection: true, defaultValue: false },
    scooter: { availableForSelection: false, defaultValue: false },
    taxi: { availableForSelection: false, defaultValue: false },
  },

  // Bike sharing (GBFS via OTP's vehicle-rental updater). The key must be the
  // OTP network name. Digitransit treats networks without a season as closed.
  vehicleRental: {
    networks: {
      'tembici-bogota': {
        enabled: true,
        type: 'citybike',
        season: { alwaysOn: true },
        icon: 'citybike',
        name: { es: 'Bicis Tembici Bogotá', en: 'Tembici bikes Bogotá' },
        showRentalStations: true,
      },
      encicla: {
        enabled: true,
        type: 'citybike',
        season: { alwaysOn: true },
        icon: 'citybike',
        name: { es: 'EnCicla Valle de Aburrá', en: 'EnCicla Medellín area' },
        showRentalStations: true,
      },
      // Only shown once the network is enabled in gbfs-colombia and OTP.
      'bicirio-rionegro': {
        enabled: true,
        type: 'citybike',
        season: { alwaysOn: true },
        icon: 'citybike',
        name: { es: 'BiciRio Rionegro', en: 'BiciRio Rionegro' },
        showRentalStations: true,
      },
    },
  },

  // Stop pages list departures only: no 'Llegada / Fin del recorrido' rows for
  // arriving flights, cable cars and buses at their last stop.
  stopPageHideArrivals: true,

  searchParams: {
    'boundary.rect.min_lat': minLat,
    'boundary.rect.max_lat': maxLat,
    'boundary.rect.min_lon': minLon,
    'boundary.rect.max_lon': maxLon,
  },

  areaPolygon: [
    [minLon, minLat],
    [minLon, maxLat],
    [maxLon, maxLat],
    [maxLon, minLat],
  ],

  // Origin when the user's location is outside the area.
  defaultEndpoint: {
    address: 'Plaza de Bolívar, Bogotá',
    lat: 4.598056,
    lon: -74.075833,
  },

  map: {
    // tileserver-gl raster tiles: 256 px, @2x on retina screens
    useRetinaTiles: true,
    tileSize: 256,
    zoomOffset: 0,
    minZoom: 5,
    maxZoom: 19,
    attribution:
      '<a tabIndex="-1" href="http://osm.org/copyright" target="_blank">© OpenStreetMap</a>',
    areaBounds: {
      corner1: [maxLat, maxLon], // north east
      corner2: [minLat, minLon], // south west
    },
  },

  stopCard: {
    header: {
      showDescription: true,
      showStopCode: true,
      showDistance: true,
    },
  },

  menu: {
    copyright: { label: `© ColombiaTransit ${YEAR}` },
    content: [
      {
        name: 'about-this-service',
        route: '/about',
      },
    ],
  },

  aboutThisService: {
    es: [
      {
        header: 'Acerca de este servicio',
        paragraphs: [
          'ColombiaTransit es un planificador de viajes en transporte público para ciudades de Colombia. El servicio se basa en la plataforma Digitransit y en OpenTripPlanner, con datos GTFS de los sistemas de transporte y mapas de © colaboradores de OpenStreetMap.',
        ],
      },
    ],
    en: [
      {
        header: 'About this service',
        paragraphs: [
          'ColombiaTransit is a public transport journey planner for cities in Colombia. It is built on the Digitransit platform and OpenTripPlanner, with GTFS data of the transit systems and maps by © OpenStreetMap contributors.',
        ],
      },
    ],
  },

  showWeatherInformation: false,
  includeCarSuggestions: false,
  includeParkAndRideSuggestions: false,
  showBikeAndParkItineraries: false,
  parkAndRide: { showParkAndRide: false },
  vehicles: false,
  messageBarAlerts: false,

  hostnames: ['https://colombiatransit.co', 'https://www.colombiatransit.co'],
};
