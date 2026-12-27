// ColombiaTransit: journey planner for Colombia on https://colombiatransit.co
//
// Backends (all overridable with environment variables):
//   OTP       https://apiv2.colombiatransit.co/api/otp/   (ColombiaTransit/otp-docker)
//   Pelias    https://apiv2.colombiatransit.co/api/pelias/v1
//   map       https://tileserver.colombiatransit.co/styles/osm-bright/
//   stops     OTP vector tiles: .../api/otp/routers/default/vectorTiles/
//
// Merged on top of default.js (arrays replace, objects merge).

const CONFIG = 'colombiatransit';
const APP_TITLE = 'ColombiaTransit';
const APP_DESCRIPTION = 'Public transport journey planner for Colombia';
const YEAR = 1900 + new Date().getYear();

const API_URL = process.env.API_URL || 'https://apiv2.colombiatransit.co';
const OTP_URL = process.env.OTP_URL || `${API_URL}/api/otp/`;
const GEOCODING_BASE_URL = process.env.GEOCODING_BASE_URL || `${API_URL}/api/pelias/v1`;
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
    // English path for the menu item 'Create a route search element'
    EMBEDDED_SEARCH_GENERATION: '/search-element',
    // default.js has HSL maps per language (sv, en) and configMerger
    // keeps those keys: set every language to our own map.
    MAP: {
      default: `${MAP_URL}/styles/osm-bright/`,
      en: `${MAP_URL}/styles/osm-bright/`,
      es: `${MAP_URL}/styles/osm-bright/`,
      sv: `${MAP_URL}/styles/osm-bright/`,
    },
    STOP_MAP: { default: `${VECTOR_TILES}/stops,stations/` },
    // Used from stopsMinZoom on; OTP serves it from the same data.
    REALTIME_STOP_MAP: { default: `${VECTOR_TILES}/realtimeStops,stations/` },
    // No bike sharing or park and ride yet: these layers are not served.
    RENTAL_STATION_MAP: { default: `${VECTOR_TILES}/rentalStations/` },
    REALTIME_RENTAL_STATION_MAP: { default: `${VECTOR_TILES}/realtimeRentalStations/` },
    REALTIME_RENTAL_VEHICLE_MAP: { default: `${VECTOR_TILES}/realtimeRentalVehicles/` },
    PARK_AND_RIDE_MAP: { default: `${VECTOR_TILES}/vehicleParking/` },
    PARK_AND_RIDE_GROUP_MAP: { default: `${VECTOR_TILES}/vehicleParkingGroups/` },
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
  socialMedia: { title: APP_TITLE, description: APP_DESCRIPTION },

  appBarLink: { name: 'ColombiaTransit', href: ROOTLINK },
  textLogo: false,
  logo: 'colombiatransit/logo.png',

  colors: { primary: PRIMARY, bus: '#007ac9' },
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
    'medellin',
    'medellin_colectivos', // Medellín buses and colectivos
    'monserrate',
    'turistren',
    'rb', // intercity buses (redBus)
    'vuelos', // domestic flights (ColombiaTransit/gtfs-colombia-flights)
    // metropolitan feeds: BRT plus urban buses
    'barranquilla',
    'bucaramanga',
    'cartagena',
    'tren_flores',
    // other cities (one public repo each, ColombiaTransit/gtfs-<city>)
    'armenia',
    'cucuta',
    'duitama_sogamoso',
    'florencia',
    'ibague',
    'manizales',
    'monteria',
    'neiva',
    'palmira',
    'pasto',
    'pereira',
    'popayan',
    'riohacha',
    'san_gil',
    'santa_marta',
    'sincelejo',
    'tunja',
    'valledupar',
    'villavicencio',
    'yopal',
    'zipaquira',
    // river transport (ColombiaTransit/gtfs-colombia-fluvial)
    'fluvial_barranca',
    'fluvial_businu',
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
    taxi: { availableForSelection: true, defaultValue: false }, // taxi areas, see taxiZone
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
  defaultEndpoint: { address: 'Plaza de Bolívar, Bogotá', lat: 4.598056, lon: -74.075833 },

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

  stopCard: { header: { showDescription: true, showStopCode: true, showDistance: true } },

  menu: {
    copyright: { label: `© ColombiaTransit ${YEAR}` },
    content: [{ name: 'about-this-service', route: '/about' }],
  },

  // Sections with the same header as in default.js replace those; the
  // default 'Digitransit platform' and 'Data sources' (Finnish data) are emptied,
  // and an empty section is not shown.
  aboutThisService: {
    es: [
      {
        header: 'Acerca de este servicio',
        paragraphs: [
          'ColombiaTransit es un planificador de viajes gratuito para el transporte público en Colombia. Le ayuda a encontrar cómo llegar de un lugar a otro combinando buses urbanos, sistemas BRT, metro, cables, trenes, lanchas, buses intermunicipales y vuelos nacionales, con los trayectos a pie entre ellos.',
          'ColombiaTransit es un proyecto independiente. No es un servicio oficial de los operadores ni de las autoridades de transporte.',
        ],
      },
      {
        header: 'Cobertura',
        paragraphs: [
          '<strong>Sistemas urbanos:</strong> TransMilenio y SITP (Bogotá), Metro de Medellín con Metrocable, MIO (Cali), Transcaribe (Cartagena), Transmetro (Barranquilla), transporte urbano del área metropolitana de Bucaramanga, y buses urbanos de Ibagué, Montería, Pasto, Pereira, Popayán, Santa Marta, Sincelejo y Valledupar.',
          '<strong>Otros:</strong> Funicular y Teleférico de Monserrate, Turistren, Tren de Las Flores, Auto Servicio Chía, lanchas y planchones (Montería, Barrancabermeja, El Banco, Cartagena – Isla Grande, Leticia – Puerto Nariño, Taganga – Tayrona, Tolú – Rincón – Múcura), buses intermunicipales y vuelos nacionales.',
          'La cobertura crece con el tiempo. Si falta su ciudad o un servicio, puede que aún no tengamos datos confiables.',
        ],
      },
      {
        header: 'Horarios y exactitud',
        paragraphs: [
          'Las rutas sugeridas se calculan con los horarios programados y con tiempos estimados. Los horarios reales pueden variar por el tráfico, el clima, cierres o cambios del operador. Los horarios de buses intermunicipales y vuelos son aproximados.',
          'Antes de viajar, confirme los horarios con el operador, sobre todo para viajes largos, en días festivos o de noche. ColombiaTransit no garantiza que las conexiones sugeridas se cumplan y no responde por daños que resulten de ello.',
          'Por ahora solo hay información en tiempo real (cancelaciones) para algunos vuelos.',
        ],
      },
      {
        header: 'Fuentes de datos',
        paragraphs: [
          'Las rutas y horarios provienen de datos GTFS publicados por los operadores y autoridades de transporte o recopilados de información pública de horarios.',
          'Mapas, calles, direcciones y lugares: © colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>. Con la búsqueda de direcciones de Photon.',
        ],
      },
      {
        header: 'Plataforma',
        paragraphs: [
          'ColombiaTransit usa la plataforma de código abierto <a href="https://digitransit.fi/en/" target="_blank" rel="noreferrer">Digitransit</a>, desarrollada en Finlandia por Helsinki Region Transport (HSL), Fintraffic y Waltti, y el planificador <a href="https://www.opentripplanner.org/" target="_blank" rel="noreferrer">OpenTripPlanner</a>. Nuestro código está en <a href="https://github.com/ColombiaTransit/digitransit-ui" target="_blank" rel="noreferrer">GitHub</a>.',
        ],
      },
      {
        header: 'Privacidad',
        paragraphs: [
          'No se necesita una cuenta. Sus lugares favoritos y búsquedas recientes se guardan solo en su navegador.',
          'Medimos el uso del sitio de forma anónima, sin cookies, con nuestra propia instalación de Matomo. No compartimos estos datos con terceros. Las direcciones y coordenadas de sus búsquedas no se envían a las estadísticas.',
        ],
      },
    ],
    en: [
      {
        header: 'About this service',
        paragraphs: [
          'ColombiaTransit is a free journey planner for public transport in Colombia. It finds how to get from one place to another by combining city buses, BRT systems, metro, cable cars, trains, boats, intercity buses and domestic flights, with the walks in between.',
          'ColombiaTransit is an independent project. It is not an official service of the operators or the transport authorities.',
        ],
      },
      { header: 'Digitransit platform', paragraphs: [] },
      { header: 'Data sources', paragraphs: [] },
      {
        header: 'Coverage',
        paragraphs: [
          '<strong>City systems:</strong> TransMilenio and SITP (Bogotá), Metro de Medellín with Metrocable, MIO (Cali), Transcaribe (Cartagena), Transmetro (Barranquilla), urban transport of the Bucaramanga metropolitan area, and city buses in Ibagué, Montería, Pasto, Pereira, Popayán, Santa Marta, Sincelejo and Valledupar.',
          '<strong>Other:</strong> Monserrate funicular and cable car, Turistren, Tren de Las Flores, Auto Servicio Chía, boats and river ferries (Montería, Barrancabermeja, El Banco, Cartagena – Isla Grande, Leticia – Puerto Nariño, Taganga – Tayrona, Tolú – Rincón – Múcura), intercity buses and domestic flights.',
          'Coverage grows over time. If your city or a service is missing, we may not have reliable data for it yet.',
        ],
      },
      {
        header: 'Timetables and accuracy',
        paragraphs: [
          'Journeys are planned with scheduled timetables and estimated times. Actual times can differ because of traffic, weather, closures or changes by the operator. Intercity bus and flight times are approximate.',
          'Check the times with the operator before you travel, especially for long journeys, on public holidays or at night. ColombiaTransit does not guarantee that the suggested connections are made and is not liable for any damage that results.',
          'Real-time information (cancellations) is only available for some flights for now.',
        ],
      },
      {
        header: 'Sources',
        paragraphs: [
          'Routes and timetables come from GTFS data published by the operators and transport authorities, or compiled from public timetable information.',
          'Maps, streets, addresses and places: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors. Address search by Photon.',
        ],
      },
      {
        header: 'Platform',
        paragraphs: [
          'ColombiaTransit uses the open source <a href="https://digitransit.fi/en/" target="_blank" rel="noreferrer">Digitransit</a> platform, developed in Finland by Helsinki Region Transport (HSL), Fintraffic and Waltti, and the <a href="https://www.opentripplanner.org/" target="_blank" rel="noreferrer">OpenTripPlanner</a> journey planner. Our code is on <a href="https://github.com/ColombiaTransit/digitransit-ui" target="_blank" rel="noreferrer">GitHub</a>.',
        ],
      },
      {
        header: 'Privacy',
        paragraphs: [
          'No account is needed. Your favourite places and recent searches are stored only in your browser.',
          'We measure the use of the site anonymously, without cookies, with our own Matomo installation. We do not share this data with third parties. The addresses and coordinates you search for are not sent to the statistics.',
        ],
      },
    ],
  },

  // Taxi areas with official tariffs (ColombiaTransit/gtfs-colombia-taxi, OTP
  // TaxiRouting): a taxi to or from transit, or for the whole trip, when both
  // ends lie in one area. Route type 1500 = Taxi Service.
  taxiZone: {
    enabled: true,
    transit: true,
    direct: true,
    allowedRouteTypes: [1500],
    showBothDirectAndTransitResults: true,
  },
  defaultSettings: { includeTaxiSuggestions: true },

  showWeatherInformation: false,
  includeCarSuggestions: false,
  includeParkAndRideSuggestions: false,
  showBikeAndParkItineraries: false,
  parkAndRide: { showParkAndRide: false },
  vehicles: false,
  messageBarAlerts: false,

  hostnames: ['https://colombiatransit.co', 'https://www.colombiatransit.co'],
};
