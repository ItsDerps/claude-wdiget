// Map skin for OpenFreeMap vector tiles (OpenMapTiles schema).
// Day = flat "radar" palette (lilac ground, periwinkle blocks, white streets).
// Night = neon palette (deep violet, glowing pink arterials).
(function () {
  const PALETTES = {
    day: {
      land: '#c4c9df', resid: '#bdc3dc', park: '#8cc66b', wood: '#7cb862', sand: '#e3dcc0',
      water: '#5bb4e5', waterLabel: '#245f8c',
      building: '#7584c7', buildingLine: '#6170b8',
      casing: '#a3a9c8', road: '#f7f8fc', major: '#ffffff', motorway: '#fff7e6', path: '#e8eaf4',
      glow: 'rgba(0,0,0,0)', glowOpacity: 0,
      rail: '#8a8fb3', runway: '#aab0cc',
      label: '#2a2d54', halo: '#f7f8fc', place: '#1d1f46', placeHalo: 'rgba(247,248,252,0.9)'
    },
    night: {
      land: '#1b1633', resid: '#1f1a3b', park: '#1d3d40', wood: '#193537', sand: '#2b2547',
      water: '#0e2a54', waterLabel: '#63ccff',
      building: '#2f2659', buildingLine: '#40357a',
      casing: '#100d22', road: '#4b4190', major: '#ff4fa3', motorway: '#ff7cc3', path: '#3a3172',
      glow: '#ff2d95', glowOpacity: 0.45,
      rail: '#6b5fb0', runway: '#3a3170',
      label: '#ece6ff', halo: '#1b1633', place: '#f6f0ff', placeHalo: 'rgba(27,22,51,0.9)'
    }
  };

  const cls = ['get', 'class'];
  const isMajor = ['match', cls, ['motorway', 'trunk', 'primary', 'secondary'], true, false];
  // Road width (px) at zoom 14, per class
  const k = ['match', cls,
    'motorway', 4.2, 'trunk', 3.6, 'primary', 3.4, 'secondary', 3, 'tertiary', 2.6,
    'minor', 1.9, 'service', 1.1, 'track', 0.9, 'path', 0.8, 1];
  const width = (extra) => ['interpolate', ['exponential', 1.5], ['zoom'],
    10, ['+', ['*', k, 0.22], extra * 0.3],
    14, ['+', k, extra],
    18, ['+', ['*', k, 8], extra * 3]];
  const rank = ['match', cls,
    'motorway', 9, 'trunk', 8, 'primary', 7, 'secondary', 6, 'tertiary', 5,
    'minor', 4, 'service', 3, 2];
  const roadClasses = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service', 'track'];

  function build(theme) {
    const p = PALETTES[theme] || PALETTES.day;
    const roadFilter = (brunnel) => ['all',
      ['match', cls, roadClasses, true, false],
      brunnel === 'tunnel' ? ['==', ['get', 'brunnel'], 'tunnel'] : ['!=', ['get', 'brunnel'], 'tunnel']];
    const roadColor = ['match', cls, 'motorway', p.motorway, ['trunk', 'primary', 'secondary'], p.major, p.road];

    return {
      version: 8,
      name: 'sidequest-' + theme,
      glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
      sources: {
        omt: {
          type: 'vector',
          url: 'https://tiles.openfreemap.org/planet',
          attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank">&copy; OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
        }
      },
      layers: [
        { id: 'land', type: 'background', paint: { 'background-color': p.land } },
        { id: 'resid', type: 'fill', source: 'omt', 'source-layer': 'landuse',
          filter: ['match', cls, ['residential', 'suburb', 'neighbourhood'], true, false],
          paint: { 'fill-color': p.resid } },
        { id: 'landcover', type: 'fill', source: 'omt', 'source-layer': 'landcover',
          filter: ['match', cls, ['grass', 'wood', 'sand', 'wetland', 'farmland'], true, false],
          paint: { 'fill-color': ['match', cls, 'wood', p.wood, 'sand', p.sand, p.park],
                   'fill-opacity': ['match', cls, 'farmland', 0.35, 'wetland', 0.6, 1] } },
        { id: 'green-landuse', type: 'fill', source: 'omt', 'source-layer': 'landuse',
          filter: ['match', cls, ['cemetery', 'pitch', 'stadium', 'playground', 'grass'], true, false],
          paint: { 'fill-color': p.park, 'fill-opacity': 0.85 } },
        { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park',
          paint: { 'fill-color': p.park } },
        { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water',
          filter: ['!=', ['get', 'brunnel'], 'tunnel'],
          paint: { 'fill-color': p.water } },
        { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway',
          filter: ['!=', ['get', 'brunnel'], 'tunnel'],
          paint: { 'line-color': p.water,
                   'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.6, 16, ['match', cls, 'river', 8, 'canal', 6, 2]] } },
        { id: 'runway', type: 'line', source: 'omt', 'source-layer': 'aeroway', minzoom: 11,
          filter: ['match', cls, ['runway', 'taxiway'], true, false],
          paint: { 'line-color': p.runway,
                   'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 11, ['match', cls, 'runway', 3, 1], 17, ['match', cls, 'runway', 60, 16]] } },
        { id: 'building', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 13,
          paint: { 'fill-color': p.building, 'fill-outline-color': p.buildingLine,
                   'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 14.5, 1] } },

        // Tunnels: faded
        { id: 'tunnel', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: roadFilter('tunnel'),
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: { 'line-color': roadColor, 'line-opacity': 0.45, 'line-width': width(0) } },
        // Paths: thin dashes
        { id: 'path', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 14,
          filter: ['all', ['==', cls, 'path'], ['!=', ['get', 'brunnel'], 'tunnel']],
          paint: { 'line-color': p.path, 'line-dasharray': [2, 1.2], 'line-width': width(0) } },
        { id: 'rail', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 12,
          filter: ['match', cls, ['rail', 'transit'], true, false],
          paint: { 'line-color': p.rail, 'line-dasharray': [3, 2],
                   'line-width': ['interpolate', ['linear'], ['zoom'], 12, 0.6, 18, 2.5] } },
        // Roads: casing, neon glow (night only), fill
        { id: 'road-casing', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 12,
          filter: roadFilter('road'),
          layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': rank },
          paint: { 'line-color': p.casing, 'line-width': width(1.6) } },
        { id: 'road-glow', type: 'line', source: 'omt', 'source-layer': 'transportation',
          filter: ['all', roadFilter('road'), isMajor],
          layout: { 'line-cap': 'round', 'line-join': 'round', visibility: p.glowOpacity ? 'visible' : 'none' },
          paint: { 'line-color': p.glow, 'line-opacity': p.glowOpacity, 'line-blur': width(4), 'line-width': width(7) } },
        { id: 'road', type: 'line', source: 'omt', 'source-layer': 'transportation',
          filter: roadFilter('road'),
          layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': rank },
          paint: { 'line-color': roadColor, 'line-width': width(0) } },

        // Labels
        ...['point', 'line'].map((pl) => ({ id: 'water-name-' + pl, type: 'symbol', source: 'omt', 'source-layer': 'water_name',
          filter: ['match', ['geometry-type'], ['LineString', 'MultiLineString'], pl === 'line', pl !== 'line'],
          layout: { 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
                    'text-font': ['Noto Sans Italic'], 'text-size': 13, 'text-letter-spacing': 0.1, 'symbol-placement': pl },
          paint: { 'text-color': p.waterLabel, 'text-halo-color': p.water, 'text-halo-width': 1 } })),
        { id: 'road-name', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 13,
          filter: ['match', cls, ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor'], true, false],
          layout: { 'symbol-placement': 'line', 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
                    'text-font': ['Noto Sans Bold'], 'text-transform': 'uppercase', 'text-letter-spacing': 0.06,
                    'text-size': ['interpolate', ['linear'], ['zoom'], 13, 9, 17, 12], 'text-max-angle': 30 },
          paint: { 'text-color': p.label, 'text-halo-color': p.halo, 'text-halo-width': 1.6 } },
        { id: 'park-name', type: 'symbol', source: 'omt', 'source-layer': 'park', minzoom: 14,
          layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-max-width': 7 },
          paint: { 'text-color': theme === 'night' ? '#7fe0b6' : '#2f5f2a', 'text-halo-color': p.park, 'text-halo-width': 1 } },
        { id: 'place-minor', type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom: 11,
          filter: ['match', cls, ['suburb', 'neighbourhood', 'quarter', 'village', 'hamlet'], true, false],
          layout: { 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']], 'text-font': ['Noto Sans Bold'],
                    'text-transform': 'uppercase', 'text-letter-spacing': 0.18, 'text-max-width': 8,
                    'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10, 16, 14] },
          paint: { 'text-color': p.place, 'text-halo-color': p.placeHalo, 'text-halo-width': 2 } },
        { id: 'place-major', type: 'symbol', source: 'omt', 'source-layer': 'place',
          filter: ['match', cls, ['city', 'town'], true, false],
          layout: { 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']], 'text-font': ['Noto Sans Bold'],
                    'text-transform': 'uppercase', 'text-letter-spacing': 0.2, 'text-max-width': 8,
                    'text-size': ['interpolate', ['linear'], ['zoom'], 6, 12, 14, 22] },
          paint: { 'text-color': p.place, 'text-halo-color': p.placeHalo, 'text-halo-width': 2.4 } }
      ]
    };
  }

  window.SQStyle = { build, PALETTES };
})();
