/* ==========================================================================
   NESC // MAPPA STELLARE PERSONALE (GPS + GIROSCOPIO + 5 PILASTRI)
   Cupola celeste 60fps su Canvas 2D, 100% offline e adattiva ai 35 Temi.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_LOC_KEY = 'nesc_starmap_loc_v1';
  const RAD = Math.PI / 180;
  const DEG = 180 / Math.PI;

  const CITY_PRESETS = [
    { id: 'roma', name: 'Roma', lat: 41.9028, lon: 12.4964 },
    { id: 'milano', name: 'Milano', lat: 45.4642, lon: 9.19 },
    { id: 'napoli', name: 'Napoli', lat: 40.8518, lon: 14.2681 },
    { id: 'torino', name: 'Torino', lat: 45.0703, lon: 7.6869 },
    { id: 'firenze', name: 'Firenze', lat: 43.7696, lon: 11.2558 },
    { id: 'bologna', name: 'Bologna', lat: 44.4949, lon: 11.3426 },
    { id: 'palermo', name: 'Palermo', lat: 38.1157, lon: 13.3615 },
    { id: 'bari', name: 'Bari', lat: 41.1171, lon: 16.8719 },
    { id: 'cagliari', name: 'Cagliari', lat: 39.2238, lon: 9.1217 },
    { id: 'londra', name: 'Londra', lat: 51.5072, lon: -0.1276 }
  ];

  // Catalogo stelle luminose reali: [id, nome, RA_ore, Dec_gradi, magnitudine, costellazione, tint]
  const STARS = [
    ['polaris', 'Polaris', 2.53, 89.26, 1.98, 'UMi', '#fef3c7'],
    ['dubhe', 'Dubhe', 11.06, 61.75, 1.79, 'UMa', '#fde68a'],
    ['merak', 'Merak', 11.03, 56.38, 2.37, 'UMa', '#e0f2fe'],
    ['phecda', 'Phecda', 11.90, 53.69, 2.44, 'UMa', '#e0f2fe'],
    ['megrez', 'Megrez', 12.26, 57.03, 3.31, 'UMa', '#e0f2fe'],
    ['alioth', 'Alioth', 12.90, 55.96, 1.77, 'UMa', '#f0f9ff'],
    ['mizar', 'Mizar', 13.40, 54.93, 2.04, 'UMa', '#e0f2fe'],
    ['alkaid', 'Alkaid', 13.79, 49.31, 1.86, 'UMa', '#bae6fd'],
    ['schedar', 'Schedar', 0.68, 56.54, 2.23, 'Cas', '#fde68a'],
    ['caph', 'Caph', 0.15, 59.15, 2.27, 'Cas', '#f8fafc'],
    ['gamma_cas', 'Navi', 0.95, 60.72, 2.47, 'Cas', '#bae6fd'],
    ['ruchbah', 'Ruchbah', 1.43, 60.24, 2.68, 'Cas', '#e0f2fe'],
    ['segin', 'Segin', 1.91, 63.67, 3.37, 'Cas', '#bae6fd'],
    ['sirius', 'Sirio', 6.75, -16.72, -1.46, 'CMa', '#bae6fd'],
    ['procyon', 'Procione', 7.66, 5.22, 0.34, 'CMi', '#fef9c3'],
    ['betelgeuse', 'Betelgeuse', 5.92, 7.41, 0.42, 'Ori', '#fdba74'],
    ['rigel', 'Rigel', 5.24, -8.20, 0.13, 'Ori', '#93c5fd'],
    ['bellatrix', 'Bellatrix', 5.42, 6.35, 1.64, 'Ori', '#bae6fd'],
    ['alnilam', 'Alnilam', 5.60, -1.20, 1.69, 'Ori', '#bae6fd'],
    ['saiph', 'Saiph', 5.80, -9.67, 2.09, 'Ori', '#bae6fd'],
    ['aldebaran', 'Aldebaran', 4.60, 16.51, 0.85, 'Tau', '#fdba74'],
    ['elnath', 'Elnath', 5.44, 28.61, 1.65, 'Tau', '#bae6fd'],
    ['capella', 'Capella', 5.28, 46.00, 0.08, 'Aur', '#fef08a'],
    ['castor', 'Castore', 7.58, 31.89, 1.58, 'Gem', '#e0f2fe'],
    ['pollux', 'Polluce', 7.76, 28.03, 1.14, 'Gem', '#fde68a'],
    ['alhena', 'Alhena', 6.63, 16.40, 1.93, 'Gem', '#f0f9ff'],
    ['wasat', 'Wasat', 7.34, 21.98, 3.53, 'Gem', '#fef3c7'],
    ['regulus', 'Regolo', 10.14, 11.97, 1.35, 'Leo', '#bae6fd'],
    ['denebola', 'Denebola', 11.82, 14.57, 2.13, 'Leo', '#f0f9ff'],
    ['algieba', 'Algieba', 10.33, 19.84, 2.08, 'Leo', '#fde68a'],
    ['spica', 'Spica', 13.42, -11.16, 0.97, 'Vir', '#93c5fd'],
    ['vindemiatrix', 'Vindemiatrix', 13.04, 10.96, 2.83, 'Vir', '#fde68a'],
    ['arcturus', 'Arturo', 14.26, 19.18, -0.05, 'Boo', '#fdba74'],
    ['antares', 'Antares', 16.49, -26.43, 0.96, 'Sco', '#fca5a5'],
    ['shaula', 'Shaula', 17.56, -37.10, 1.63, 'Sco', '#bae6fd'],
    ['kaus_aus', 'Kaus Australis', 18.40, -34.38, 1.85, 'Sgr', '#bae6fd'],
    ['nunki', 'Nunki', 18.92, -26.30, 2.02, 'Sgr', '#bae6fd'],
    ['vega', 'Vega', 18.62, 38.78, 0.03, 'Lyr', '#bae6fd'],
    ['altair', 'Altair', 19.85, 8.87, 0.77, 'Aql', '#f0f9ff'],
    ['deneb', 'Deneb', 20.69, 45.28, 1.25, 'Cyg', '#f0f9ff'],
    ['sadr', 'Sadr', 20.37, 40.26, 2.20, 'Cyg', '#fef9c3'],
    ['albireo', 'Albireo', 19.51, 27.96, 3.08, 'Cyg', '#fde68a'],
    ['fomalhaut', 'Fomalhaut', 22.96, -29.62, 1.16, 'PsA', '#f0f9ff'],
    ['markab', 'Markab', 23.08, 15.21, 2.49, 'Peg', '#bae6fd'],
    ['hamal', 'Hamal', 2.12, 23.46, 2.00, 'Ari', '#fdba74'],
    ['sheratan', 'Sheratan', 1.91, 20.81, 2.64, 'Ari', '#f0f9ff'],
    ['zubenel', 'Zubeneschamali', 15.28, -9.38, 2.61, 'Lib', '#bbf7d0'],
    ['zuben_gen', 'Zubenelgenubi', 14.85, -16.04, 2.75, 'Lib', '#f0f9ff'],
    ['deneb_alg', 'Deneb Algedi', 21.78, -16.13, 2.87, 'Cap', '#f0f9ff'],
    ['sadalsuud', 'Sadalsuud', 21.53, -5.57, 2.91, 'Aqr', '#fde68a'],
    ['sadalmelik', 'Sadalmelik', 22.10, -0.32, 2.96, 'Aqr', '#fde68a'],
    ['alrescha', 'Alrescha', 2.03, 2.76, 3.82, 'Psc', '#e0f2fe'],
    ['acubens', 'Acubens', 8.98, 11.86, 4.25, 'Cnc', '#e0f2fe']
  ];

  // Linee costellazioni principali
  const CONSTELLATION_LINES = [
    ['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'],
    ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid'],
    ['caph', 'schedar'], ['schedar', 'gamma_cas'], ['gamma_cas', 'ruchbah'], ['ruchbah', 'segin'],
    ['betelgeuse', 'bellatrix'], ['bellatrix', 'alnilam'], ['alnilam', 'saiph'], ['saiph', 'rigel'],
    ['rigel', 'alnilam'], ['betelgeuse', 'alnilam'],
    ['castor', 'pollux'], ['castor', 'wasat'], ['pollux', 'wasat'], ['wasat', 'alhena'],
    ['regulus', 'algieba'], ['algieba', 'denebola'],
    ['vega', 'deneb'], ['deneb', 'altair'], ['altair', 'vega'],
    ['sadr', 'deneb'], ['sadr', 'albireo'],
    ['hamal', 'sheratan'], ['zubenel', 'zuben_gen'], ['sadalsuud', 'sadalmelik']
  ];

  const CONSTELLATION_LABELS = [
    ['ORSA MAGGIORE', 'alioth'],
    ['CASSIOPEA', 'gamma_cas'],
    ['ORIONE', 'alnilam'],
    ['GEMELLI', 'wasat'],
    ['LEONE', 'algieba'],
    ['CIGNO', 'sadr'],
    ['LIRA', 'vega'],
    ['SCORPIONE', 'antares']
  ];

  // Elementi orbitali semplificati (J2000) per calcolo offline posizione pianeti
  const PLANET_META = {
    Sun: { name: 'Sole', color: '#ffc857', num: 1, arcano: 'XIX • Il Sole', desc: 'Chiarezza, centro vitale, espressione diretta.' },
    Moon: { name: 'Luna', color: '#e2e8f0', num: 2, arcano: 'II • La Papessa', desc: 'Intuito, flussi emotivi, percezione sottile.' },
    Mercury: { name: 'Mercurio', color: '#00f0ff', num: 5, arcano: 'I • Il Bagatto', desc: 'Comunicazione, accordi, rapidità mentale.' },
    Venus: { name: 'Venere', color: '#ff2bd6', num: 6, arcano: 'III • L\'Imperatrice', desc: 'Armonia, attrazione, diplomazia e valore.' },
    Mars: { name: 'Marte', color: '#ff4d6d', num: 9, arcano: 'XVI • La Torre / Forza', desc: 'Azione, taglio netto, spinta competitiva.' },
    Jupiter: { name: 'Giove', color: '#39ff88', num: 3, arcano: 'X • La Ruota', desc: 'Espansione, opportunità, visione strategica.' },
    Saturn: { name: 'Saturno', color: '#b8a4ff', num: 4, arcano: 'XXI • Il Mondo / Eremita', desc: 'Struttura, disciplina, prova del tempo.' }
  };

  function normDeg(d) {
    let x = d % 360;
    return x < 0 ? x + 360 : x;
  }

  function toJulianDays(date) {
    return date.getTime() / 86400000 + 2440587.5;
  }

  function eclipticToEquatorial(lonDeg, latDeg) {
    const eps = 23.4393 * RAD;
    const l = lonDeg * RAD;
    const b = (latDeg || 0) * RAD;
    const sinDec = Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(l);
    const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));
    const y = Math.sin(l) * Math.cos(eps) - Math.tan(b) * Math.sin(eps);
    const x = Math.cos(l);
    const raHours = normDeg(Math.atan2(y, x) * DEG) / 15;
    return { ra: raHours, dec: dec * DEG };
  }

  function computePlanetEquatorial(key, dDays) {
    if (key === 'Sun') {
      const M = normDeg(357.5291 + 0.98560028 * dDays);
      const C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD);
      const lon = normDeg(M + C + 102.9372 + 180);
      return { ...eclipticToEquatorial(lon, 0), lon };
    }
    if (key === 'Moon') {
      const L = normDeg(218.316 + 13.176396 * dDays);
      const M = normDeg(134.963 + 13.064993 * dDays);
      const F = normDeg(93.272 + 13.229350 * dDays);
      const lon = normDeg(L + 6.289 * Math.sin(M * RAD));
      const lat = 5.128 * Math.sin(F * RAD);
      return { ...eclipticToEquatorial(lon, lat), lon };
    }
    const elems = {
      Mercury: [252.25, 4.09233445, 0.3871, 0.2056, 77.46, 7.00],
      Venus:   [181.98, 1.60213034, 0.7233, 0.0068, 131.53, 3.39],
      Mars:    [355.43, 0.52402068, 1.5237, 0.0934, 336.04, 1.85],
      Jupiter: [34.40,  0.08308529, 5.2026, 0.0485, 14.75,  1.30],
      Saturn:  [50.08,  0.03344414, 9.5549, 0.0555, 92.43,  2.49]
    };
    const e = elems[key];
    if (!e) return { ra: 0, dec: 0, lon: 0 };
    const earthM = normDeg(357.5291 + 0.98560028 * dDays);
    const earthL = normDeg(100.4664 + 0.98564736 * dDays + 1.9148 * Math.sin(earthM * RAD));
    const xe = Math.cos(earthL * RAD);
    const ye = Math.sin(earthL * RAD);

    const [L0, n, a, ecc, wBar] = e;
    const L = normDeg(L0 + n * dDays);
    const M = normDeg(L - wBar);
    const v = M + (2 * ecc * DEG) * Math.sin(M * RAD);
    const r = a * (1 - ecc * ecc) / (1 + ecc * Math.cos(v * RAD));
    const helioLon = normDeg(v + wBar);
    const xp = r * Math.cos(helioLon * RAD);
    const yp = r * Math.sin(helioLon * RAD);
    const lon = normDeg(Math.atan2(yp - ye, xp - xe) * DEG);
    return { ...eclipticToEquatorial(lon, 0), lon };
  }

  function raDecToAltAz(raHours, decDeg, latDeg, lonDeg, date) {
    const jd = toJulianDays(date);
    const d = jd - 2451545.0;
    const gmst = normDeg(280.46061837 + 360.98564736629 * d);
    const lst = normDeg(gmst + lonDeg);
    const ha = (lst - raHours * 15) * RAD;
    const dec = decDeg * RAD;
    const lat = latDeg * RAD;

    const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const cosAz = (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (Math.cos(alt) * Math.cos(lat) + 1e-9);
    let az = Math.acos(Math.max(-1, Math.min(1, cosAz))) * DEG;
    if (Math.sin(ha) > 0) az = 360 - az;
    return { alt: alt * DEG, az };
  }

  const state = {
    lat: 41.9028,
    lon: 12.4964,
    cityLabel: 'Roma',
    source: 'preset',
    viewAz: 180,
    viewAlt: 38,
    velAz: 0,
    velAlt: 0,
    zoom: 1.0,
    targetZoom: 1.0,
    mode: 'cross',      // 'cross' | 'natal' | 'today'
    filter: 'all',      // 'all' | 'pillars' | 'planets' | 'zodiac'
    gyroActive: false,
    compassOffset: 0,
    targetAz: 180,
    targetAlt: 38,
    selectedItem: null,
    rafId: null,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    dragMoved: false,
    renderedItems: [],
    inited: false
  };

  function loadSavedLocation() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_LOC_KEY) || 'null');
      if (raw && typeof raw.lat === 'number' && typeof raw.lon === 'number') {
        state.lat = raw.lat;
        state.lon = raw.lon;
        state.cityLabel = raw.cityLabel || 'Posizione salvata';
        state.source = raw.source || 'saved';
      }
    } catch (_) {}
  }

  function saveLocation(lat, lon, cityLabel, source) {
    state.lat = Number(lat);
    state.lon = Number(lon);
    state.cityLabel = cityLabel || 'Posizione';
    state.source = source || 'manual';
    try {
      localStorage.setItem(STORAGE_LOC_KEY, JSON.stringify({
        lat: state.lat, lon: state.lon, cityLabel: state.cityLabel, source: state.source
      }));
    } catch (_) {}
    updateLocationBadge();
  }

  function updateLocationBadge() {
    const badge = document.getElementById('starMapLocBadge');
    if (badge) {
      badge.textContent = `${state.cityLabel} (${state.lat.toFixed(2)}°, ${state.lon.toFixed(2)}°)`;
    }
  }

  function getActiveProfileSafe() {
    if (global.NescBridge?.getProfile) {
      const p = global.NescBridge.getProfile();
      if (p) return p;
    }
    try {
      const raw = localStorage.getItem('nesc_active_profile_v1') || localStorage.getItem('nesc_saved_profiles_v1');
      const parsed = raw ? JSON.parse(raw) : null;
      const prof = Array.isArray(parsed) ? parsed[0] : parsed;
      if (prof && prof.fullName && prof.birthDate && global.NescEngine?.buildProfile) {
        return global.NescEngine.buildProfile(prof.fullName, prof.birthDate, prof.gender || '');
      }
    } catch (_) {}
    return null;
  }

  function extractPillarInfo(val, fallback) {
    if (val && typeof val === 'object') {
      const n = Number(val.single ?? val.final ?? val.value ?? val.reduced) || fallback;
      const lbl = String(val.label || val.display || n);
      return { num: n, label: lbl, karmic: Boolean(val.karmicDebt) };
    }
    const n = Number(val) || fallback;
    return { num: n, label: String(val ?? n), karmic: [13, 14, 16, 19].includes(n) };
  }

  function buildPersonalPillarStars(prof, date) {
    if (!prof) return [];
    const lp = extractPillarInfo(prof.lifePath, 1);
    const ex = extractPillarInfo(prof.nameData?.expression ?? prof.expression, 2);
    const so = extractPillarInfo(prof.nameData?.soul ?? prof.soul, 3);
    const pe = extractPillarInfo(prof.nameData?.personality ?? prof.personality, 4);
    const bd = extractPillarInfo(prof.birthday, 5);
    const defs = [
      { id: 'pil_lp', label: 'Cammino di Vita', info: lp, color: '#00f0ff' },
      { id: 'pil_ex', label: 'Espressione', info: ex, color: '#ff2bd6' },
      { id: 'pil_so', label: 'Anima', info: so, color: '#ffc857' },
      { id: 'pil_pe', label: 'Personalità', info: pe, color: '#39ff88' },
      { id: 'pil_bd', label: 'Giorno Nascita', info: bd, color: '#b8a4ff' }
    ];
    const seedOffset = (lp.num * 29 + ex.num * 17) % 360;

    return defs.map((d, idx) => {
      const numVal = d.info.num;
      const isMaster = [11, 22, 33].includes(numVal) || /\b(11|22|33)\b/.test(d.info.label);
      const isKarmic = d.info.karmic;
      const ra = ((seedOffset + idx * 52 + numVal * 11) % 360) / 15;
      const dec = 12 + ((numVal * 7 + idx * 13) % 52);
      const hz = raDecToAltAz(ra, dec, state.lat, state.lon, date);
      return {
        kind: 'pillar',
        id: d.id,
        name: `${d.label}: ${d.info.label}`,
        shortLabel: d.info.label,
        subLabel: d.label,
        color: isKarmic ? '#ff5c7a' : d.color,
        isMaster,
        isKarmic,
        az: hz.az,
        alt: Math.max(14, Math.abs(hz.alt) < 12 ? 24 + idx * 8 : hz.alt),
        desc: isKarmic
          ? `Nodo Karmico (${d.info.label}) nel tuo cielo personale: richiede disciplina e lucidità.`
          : isMaster
            ? `Numero Maestro (${d.info.label}): picco di frequenza attiva nel tuo profilo.`
            : `Pilastro ${d.label} (${d.info.label}) proiettato nella Costellazione del tuo Nome.`
      };
    });
  }

  function projectToScreen(az, alt, w, h) {
    const fov = 82 / state.zoom;
    let dAz = ((az - state.viewAz + 540) % 360) - 180;
    const dAlt = alt - state.viewAlt;
    if (Math.abs(dAz) > Math.min(155, fov * 1.95)) return null;
    const scale = Math.min(w, h) / fov;
    const x = w * 0.5 + dAz * scale * Math.cos(state.viewAlt * RAD * 0.55);
    const y = h * 0.5 - dAlt * scale;
    if (x < -160 || x > w + 160 || y < -160 || y > h + 160) return null;
    return { x, y };
  }

  function drawSky() {
    const canvas = document.getElementById('starMapCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(280, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Zoom fluido
    state.zoom += (state.targetZoom - state.zoom) * 0.22;
    if (Math.abs(state.targetZoom - state.zoom) < 0.002) state.zoom = state.targetZoom;

    // Applica inerzia se non si trascina
    if (!state.isDragging && !state.gyroActive) {
      state.viewAz = normDeg(state.viewAz + state.velAz);
      state.viewAlt = Math.max(-10, Math.min(86, state.viewAlt + state.velAlt));
      state.velAz *= 0.91;
      state.velAlt *= 0.91;
      if (Math.abs(state.velAz) < 0.01) state.velAz = 0;
      if (Math.abs(state.velAlt) < 0.01) state.velAlt = 0;
    } else if (state.gyroActive) {
      const diffAz = ((state.targetAz + state.compassOffset - state.viewAz + 540) % 360) - 180;
      state.viewAz = normDeg(state.viewAz + diffAz * 0.16);
      state.viewAlt = state.viewAlt + (state.targetAlt - state.viewAlt) * 0.16;
    }

    const cs = getComputedStyle(document.documentElement);
    const colCyan = cs.getPropertyValue('--glitch-cyan').trim() || '#00f0ff';
    const colPrimary = cs.getPropertyValue('--md-primary').trim() || '#b8a4ff';

    // Sfondo volta celeste + fascia Via Lattea + stelle di profondità
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.9);
    bgGrad.addColorStop(0, '#0e1730');
    bgGrad.addColorStop(0.6, '#070b18');
    bgGrad.addColorStop(1, '#03050b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Fascia Via Lattea
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.48);
    const mwGrad = ctx.createLinearGradient(0, -h * 0.28, 0, h * 0.28);
    mwGrad.addColorStop(0, 'rgba(90, 120, 210, 0)');
    mwGrad.addColorStop(0.5, 'rgba(130, 165, 255, 0.085)');
    mwGrad.addColorStop(1, 'rgba(90, 120, 210, 0)');
    ctx.fillStyle = mwGrad;
    ctx.fillRect(-w, -h * 0.28, w * 2, h * 0.56);
    ctx.restore();

    // Micro-stelle di sfondo (parallasse leggera)
    for (let i = 0; i < 65; i++) {
      const sx = (((i * 73 + Math.round(state.viewAz * 1.4)) % 360) / 360) * w;
      const sy = (((i * 137 + Math.round(state.viewAlt * 2.2)) % 180) / 180) * h;
      const alpha = 0.16 + ((i * 19) % 35) / 100;
      ctx.fillStyle = `rgba(215, 230, 255, ${alpha})`;
      ctx.fillRect(sx, sy, i % 5 === 0 ? 1.5 : 1, i % 5 === 0 ? 1.5 : 1);
    }

    // Data target
    const prof = getActiveProfileSafe();
    let skyDate = new Date();
    if (state.mode === 'natal' && prof?.birthDate) {
      const bd = new Date(`${prof.birthDate}T12:00:00Z`);
      if (!isNaN(bd.getTime())) skyDate = bd;
    }

    // Griglia orizzonte e altitudine
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.11)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    [0, 30, 60].forEach((altLine) => {
      ctx.beginPath();
      let started = false;
      for (let a = 0; a <= 360; a += 10) {
        const pt = projectToScreen(a, altLine, w, h);
        if (pt) {
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Punti cardinali sull'orizzonte
    ctx.font = '700 11px Roboto Mono, monospace';
    ctx.textAlign = 'center';
    [[0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'], [180, 'S'], [225, 'SO'], [270, 'O'], [315, 'NO']].forEach(([az, lbl]) => {
      const pt = projectToScreen(az, 1, w, h);
      if (pt) {
        ctx.fillStyle = lbl === 'N' ? '#ff4d6d' : 'rgba(234, 246, 255, 0.6)';
        ctx.fillText(lbl, pt.x, pt.y);
      }
    });

    const jd = toJulianDays(skyDate);
    const dDays = jd - 2451545.0;
    const hitItems = [];

    // Eclittica dorata tratteggiata (stile atlante stellare)
    ctx.strokeStyle = 'rgba(255, 200, 87, 0.32)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    let ecStart = false;
    for (let lon = 0; lon <= 360; lon += 10) {
      const eq = eclipticToEquatorial(lon, 0);
      const hz = raDecToAltAz(eq.ra, eq.dec, state.lat, state.lon, skyDate);
      const pt = hz.alt > -8 ? projectToScreen(hz.az, hz.alt, w, h) : null;
      if (pt) {
        if (!ecStart) { ctx.moveTo(pt.x, pt.y); ecStart = true; }
        else ctx.lineTo(pt.x, pt.y);
      } else {
        ecStart = false;
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // 1. Stelle e costellazioni reali (con raggi a croce & silhouette poligonali)
    if (state.filter === 'all' || state.filter === 'zodiac') {
      const starMap = {};
      STARS.forEach((st) => {
        const [id, name, ra, dec, mag, con, tint] = st;
        const hz = raDecToAltAz(ra, dec, state.lat, state.lon, skyDate);
        if (hz.alt < -4) return;
        const pt = projectToScreen(hz.az, hz.alt, w, h);
        if (!pt) return;
        starMap[id] = { x: pt.x, y: pt.y, name, mag, con, tint: tint || '#e2e8f0', az: hz.az, alt: hz.alt };
      });

      // Silhouette poligonale traslucida stile Star Chart
      const polyGroups = [
        ['dubhe', 'merak', 'phecda', 'megrez'],
        ['betelgeuse', 'bellatrix', 'rigel', 'saiph'],
        ['castor', 'pollux', 'alhena', 'wasat'],
        ['vega', 'deneb', 'altair'],
        ['caph', 'schedar', 'gamma_cas', 'ruchbah', 'segin']
      ];
      ctx.fillStyle = 'rgba(110, 145, 225, 0.08)';
      polyGroups.forEach((grp) => {
        const pts = grp.map((k) => starMap[k]).filter(Boolean);
        if (pts.length >= 3) {
          ctx.beginPath();
          pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.closePath();
          ctx.fill();
        }
      });

      ctx.strokeStyle = 'rgba(200, 222, 255, 0.36)';
      ctx.lineWidth = 1.05;
      CONSTELLATION_LINES.forEach(([a, b]) => {
        if (starMap[a] && starMap[b]) {
          ctx.beginPath();
          ctx.moveTo(starMap[a].x, starMap[a].y);
          ctx.lineTo(starMap[b].x, starMap[b].y);
          ctx.stroke();
        }
      });

      ctx.font = '600 10.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(226, 238, 255, 0.55)';
      CONSTELLATION_LABELS.forEach(([title, anchor]) => {
        const st = starMap[anchor];
        if (st && st.x > 20 && st.x < w - 20 && st.y > 20 && st.y < h - 20) {
          ctx.fillText(title, st.x, st.y + 18);
        }
      });

      Object.entries(starMap).forEach(([id, s]) => {
        const r = Math.max(1.3, 3.3 - s.mag * 0.5);
        if (s.mag < 1.9) {
          const spikeLen = s.mag < 0.6 ? 14 : 9;
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, spikeLen);
          glow.addColorStop(0, s.tint);
          glow.addColorStop(0.35, 'rgba(186, 230, 253, 0.35)');
          glow.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, s.y, spikeLen, 0, Math.PI * 2);
          ctx.fill();

          // Raggi di diffrazione a 4 punte
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(s.x - spikeLen, s.y); ctx.lineTo(s.x + spikeLen, s.y);
          ctx.moveTo(s.x, s.y - spikeLen); ctx.lineTo(s.x, s.y + spikeLen);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
        if (s.mag < 1.75 || state.zoom > 1.35) {
          ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
          ctx.font = '500 10px system-ui, sans-serif';
          ctx.fillText(s.name, s.x, s.y - r - 7);
        }
        hitItems.push({
          x: s.x, y: s.y, kind: 'star', id,
          name: `${s.name} (${s.con})`,
          az: s.az, alt: s.alt,
          desc: `Stella reale visibile a ${Math.round(s.alt)}° sopra l'orizzonte (Azimut ${Math.round(s.az)}°).`
        });
      });
    }

    // 2. Pianeti, Sole e Luna (rendering realistico 3D)
    const drawPlanetBody = (px, py, pKey, moonPhaseRad) => {
      if (pKey === 'Sun') {
        const cor = ctx.createRadialGradient(px, py, 3, px, py, 24);
        cor.addColorStop(0, '#fffbe6');
        cor.addColorStop(0.32, '#ffd166');
        cor.addColorStop(0.65, 'rgba(255, 140, 0, 0.35)');
        cor.addColorStop(1, 'rgba(255, 120, 0, 0)');
        ctx.fillStyle = cor;
        ctx.beginPath();
        ctx.arc(px, py, 24, 0, Math.PI * 2);
        ctx.fill();
        const disk = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 9.5);
        disk.addColorStop(0, '#ffffff');
        disk.addColorStop(0.6, '#ffcf56');
        disk.addColorStop(1, '#f97316');
        ctx.fillStyle = disk;
        ctx.beginPath();
        ctx.arc(px, py, 9.5, 0, Math.PI * 2);
        ctx.fill();
        return 12;
      }
      if (pKey === 'Moon') {
        const R = 9.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, R, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#1b2234';
        ctx.fillRect(px - R, py - R, R * 2, R * 2);
        const litGrad = ctx.createRadialGradient(px - 3, py - 3, 1, px, py, R);
        litGrad.addColorStop(0, '#f8fafc');
        litGrad.addColorStop(0.75, '#cbd5e1');
        litGrad.addColorStop(1, '#64748b');
        ctx.fillStyle = litGrad;
        const illum = 0.5 * (1 - Math.cos(moonPhaseRad || 2.1));
        ctx.beginPath();
        ctx.arc(px, py, R, -Math.PI / 2, Math.PI / 2, false);
        ctx.ellipse(px, py, Math.abs(R * (2 * illum - 1)), R, 0, Math.PI / 2, -Math.PI / 2, illum > 0.5);
        ctx.fill();
        ctx.fillStyle = 'rgba(71, 85, 105, 0.35)';
        ctx.beginPath(); ctx.arc(px - 2.5, py - 2, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 3, py + 2.5, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(px, py, R, 0, Math.PI * 2);
        ctx.stroke();
        return 12;
      }
      if (pKey === 'Saturn') {
        const R = 7.5;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.34);
        ctx.strokeStyle = 'rgba(226, 198, 138, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 4.8, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        const sg = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, R);
        sg.addColorStop(0, '#fef3c7');
        sg.addColorStop(0.65, '#d4a373');
        sg.addColorStop(1, '#583101');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 222, 179, 0.9)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 4.8, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
        return 11;
      }
      if (pKey === 'Jupiter') {
        const R = 9;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, R, 0, Math.PI * 2);
        ctx.clip();
        const jg = ctx.createRadialGradient(px - 3, py - 3, 1, px, py, R);
        jg.addColorStop(0, '#fefae0');
        jg.addColorStop(0.6, '#dda15e');
        jg.addColorStop(1, '#5c3317');
        ctx.fillStyle = jg;
        ctx.fillRect(px - R, py - R, R * 2, R * 2);
        ctx.fillStyle = 'rgba(188, 108, 37, 0.55)';
        ctx.fillRect(px - R, py - 3.5, R * 2, 2.2);
        ctx.fillRect(px - R, py + 1.5, R * 2, 2);
        ctx.fillStyle = 'rgba(217, 72, 43, 0.85)';
        ctx.beginPath();
        ctx.ellipse(px + 2.5, py + 2.5, 2.3, 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return 11;
      }
      if (pKey === 'Mars') {
        const R = 6.8;
        const mg = ctx.createRadialGradient(px - 2.2, py - 2.2, 1, px, py, R);
        mg.addColorStop(0, '#ff9e7d');
        mg.addColorStop(0.55, '#dc4c2e');
        mg.addColorStop(1, '#59160b');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(px, py, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(px, py - R + 1.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
        return 9;
      }
      if (pKey === 'Venus') {
        const R = 7.4;
        const halo = ctx.createRadialGradient(px, py, 2, px, py, 14);
        halo.addColorStop(0, 'rgba(255, 240, 210, 0.45)');
        halo.addColorStop(1, 'rgba(255, 240, 210, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
        const vg = ctx.createRadialGradient(px - 2.5, py - 2.5, 1, px, py, R);
        vg.addColorStop(0, '#ffffff');
        vg.addColorStop(0.6, '#fde68a');
        vg.addColorStop(1, '#b45309');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(px, py, R, 0, Math.PI * 2);
        ctx.fill();
        return 10;
      }
      // Mercurio
      const R = 5.5;
      const mcg = ctx.createRadialGradient(px - 2, py - 2, 0.8, px, py, R);
      mcg.addColorStop(0, '#e2e8f0');
      mcg.addColorStop(0.6, '#94a3b8');
      mcg.addColorStop(1, '#334155');
      ctx.fillStyle = mcg;
      ctx.beginPath();
      ctx.arc(px, py, R, 0, Math.PI * 2);
      ctx.fill();
      return 8;
    };

    if (state.filter === 'all' || state.filter === 'planets') {
      const sunEq = computePlanetEquatorial('Sun', dDays);
      Object.keys(PLANET_META).forEach((pKey) => {
        const meta = PLANET_META[pKey];
        const eq = pKey === 'Sun' ? sunEq : computePlanetEquatorial(pKey, dDays);
        const hz = raDecToAltAz(eq.ra, eq.dec, state.lat, state.lon, skyDate);
        if (hz.alt < -4) return;
        const pt = projectToScreen(hz.az, hz.alt, w, h);
        if (!pt) return;

        const moonPhaseRad = pKey === 'Moon' ? normDeg(eq.lon - sunEq.lon) * RAD : 0;
        const labelOffset = drawPlanetBody(pt.x, pt.y, pKey, moonPhaseRad);

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(meta.name, pt.x, pt.y - labelOffset - 4);

        hitItems.push({
          x: pt.x, y: pt.y, kind: 'planet', id: pKey,
          name: `${meta.name} • ${meta.arcano}`,
          az: hz.az, alt: hz.alt,
          desc: `${meta.desc} (Azimut ${Math.round(hz.az)}°, Altezza ${Math.round(hz.alt)}°).`
        });
      });
    }

    // 3. Costellazione dei Tuoi Numeri (5 Pilastri)
    if ((state.filter === 'all' || state.filter === 'pillars') && state.mode !== 'today') {
      const pStars = buildPersonalPillarStars(prof, skyDate);
      const pts = pStars.map((p) => ({ p, pt: projectToScreen(p.az, p.alt, w, h) }));

      ctx.strokeStyle = colCyan;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let hasLine = false;
      pts.forEach(({ pt }) => {
        if (!pt) { hasLine = false; return; }
        if (!hasLine) { ctx.moveTo(pt.x, pt.y); hasLine = true; }
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.004);
      pts.forEach(({ p, pt }) => {
        if (!pt) return;
        const rad = p.isMaster ? 12 + pulse * 3 : 9 + pulse * 2;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.isMaster || p.isKarmic ? 2 : 1.3;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#eaf6ff';
        ctx.font = '800 11px Roboto Mono, monospace';
        ctx.fillText(`${p.shortLabel}`, pt.x, pt.y + 4);
        ctx.font = '600 10px system-ui, sans-serif';
        ctx.fillText(p.subLabel, pt.x, pt.y - 15);

        hitItems.push({ x: pt.x, y: pt.y, ...p });
      });
    }

    // HUD angolo in alto a destra
    ctx.fillStyle = 'rgba(234, 246, 255, 0.72)';
    ctx.textAlign = 'right';
    ctx.font = '600 10px Roboto Mono, monospace';
    ctx.fillText(`AZ ${Math.round(state.viewAz)}° • ALT ${Math.round(state.viewAlt)}° • ${state.zoom.toFixed(1)}×`, w - 10, 18);

    if (state.selectedItem) {
      const sel = hitItems.find((i) => i.id === state.selectedItem.id);
      if (sel) {
        ctx.strokeStyle = colPrimary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sel.x, sel.y, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    state.renderedItems = hitItems;
  }

  function startLoop() {
    if (state.rafId) return;
    const tick = () => {
      const pane = document.getElementById('sub-cal-cielo');
      if (!pane || !pane.classList.contains('active') || pane.classList.contains('hidden')) {
        state.rafId = null;
        if (state.gyroActive) {
          state.gyroActive = false;
          window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
          window.removeEventListener('deviceorientation', handleOrientation, true);
          document.getElementById('btnStarMapGyro')?.classList.remove('is-active');
          document.getElementById('starMapOffsetWrap')?.classList.add('hidden');
        }
        return;
      }
      drawSky();
      state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function showSelectedInfo(item) {
    state.selectedItem = item;
    const box = document.getElementById('starMapDetailBox');
    if (!box) return;
    if (!item) {
      box.innerHTML = '<div class="m3-helper-text" style="margin:0;">Tocca una stella, un pianeta o un tuo Pilastro sul cielo per leggerne i dettagli.</div>';
      return;
    }
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
        <strong style="font-size:0.95rem;">${item.name}</strong>
        <span class="m3-badge-tonal" style="font-size:0.72rem;">AZ ${Math.round(item.az)}° • ALT ${Math.round(item.alt)}°</span>
      </div>
      <p class="m3-helper-text" style="margin:0 0 0.55rem;">${item.desc}</p>
      <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnStarMapSpeak">🔊 Ascolta</button>
    `;
    document.getElementById('btnStarMapSpeak')?.addEventListener('click', (e) => {
      if (global.NescBridge?.speak) global.NescBridge.speak(`${item.name}. ${item.desc}`, e.currentTarget);
    });
  }

  function handleOrientation(ev) {
    if (!state.gyroActive) return;
    let heading = null;
    if (typeof ev.webkitCompassHeading === 'number') {
      heading = ev.webkitCompassHeading;
    } else if (typeof ev.alpha === 'number') {
      heading = 360 - ev.alpha;
    }
    if (heading !== null) {
      state.targetAz = normDeg(heading);
    }
    if (typeof ev.beta === 'number') {
      // beta ~ 90° quando il telefono è tenuto verticale verso l'orizzonte, 0° verso lo zenit o piano
      const alt = Math.max(-5, Math.min(86, 90 - Math.abs(ev.beta - 90)));
      state.targetAlt = alt;
    }
  }

  async function toggleGyro(btn) {
    if (state.gyroActive) {
      state.gyroActive = false;
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      if (btn) btn.classList.remove('is-active');
      document.getElementById('starMapOffsetWrap')?.classList.add('hidden');
      return;
    }
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') return;
      }
    } catch (_) {}
    state.gyroActive = true;
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    if (btn) btn.classList.add('is-active');
    document.getElementById('starMapOffsetWrap')?.classList.remove('hidden');
  }

  async function detectGpsLocation() {
    const badge = document.getElementById('starMapLocBadge');
    if (badge) badge.textContent = 'Ricerca GPS in corso...';
    const capGeo = global.Capacitor?.Plugins?.Geolocation;
    try {
      if (capGeo && typeof capGeo.getCurrentPosition === 'function') {
        if (typeof capGeo.requestPermissions === 'function') {
          await capGeo.requestPermissions();
        }
        const pos = await capGeo.getCurrentPosition({ enableHighAccuracy: true, timeout: 9000 });
        if (pos?.coords) {
          saveLocation(pos.coords.latitude, pos.coords.longitude, 'GPS Dispositivo', 'gps');
          return;
        }
      }
      if ('geolocation' in navigator) {
        await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              saveLocation(pos.coords.latitude, pos.coords.longitude, 'GPS Dispositivo', 'gps');
              resolve();
            },
            reject,
            { enableHighAccuracy: true, timeout: 9000 }
          );
        });
        return;
      }
    } catch (_) {}
    updateLocationBadge();
  }

  function ensurePane() {
    if (document.getElementById('sub-cal-cielo')) return;
    const menu = document.getElementById('menu-calendario');
    if (!menu) return;
    const pane = document.createElement('div');
    pane.className = 'sub-pane hidden';
    pane.id = 'sub-cal-cielo';
    pane.innerHTML = `
      <div class="m3-card">
        <div class="card-header-row">
          <div>
            <span class="m3-overline">Volta Celeste • Transiti</span>
            <h2>Mappa Stellare Personale</h2>
          </div>
          <span class="m3-badge-tonal" id="starMapLocBadge">Roma (41.90°, 12.50°)</span>
        </div>
        <div class="bar-btns" style="margin-bottom:0.65rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm is-active" data-starmap-mode="cross">Incrocio</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-starmap-mode="natal">Cielo Natale</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-starmap-mode="today">Transito Oggi</button>
        </div>
        <div style="position:relative;width:100%;border-radius:16px;overflow:hidden;border:1px solid rgba(0,240,255,0.28);background:#040712;touch-action:none;">
          <canvas id="starMapCanvas" style="display:block;width:100%;height:420px;cursor:grab;"></canvas>
        </div>
        <div class="bar-btns" style="margin-top:0.65rem;flex-wrap:wrap;">
          <button type="button" class="m3-btn m3-btn-filled m3-btn-sm" id="btnStarMapGyro">🧭 Punta il Cielo</button>
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnStarMapGps">📍 GPS</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnStarMapCenter">⌖ Centra</button>
          <select id="starMapCitySelect" class="m3-input" style="width:auto;min-width:110px;" aria-label="Città"></select>
        </div>
        <div class="field-row" style="margin-top:0.55rem;align-items:center;gap:0.65rem;">
          <label for="starMapZoomRange" style="font-size:0.78rem;white-space:nowrap;">Zoom</label>
          <input type="range" id="starMapZoomRange" min="0.65" max="2.4" step="0.05" value="1" style="flex:1;" />
        </div>
        <div class="field-row hidden" id="starMapOffsetWrap" style="margin-top:0.45rem;align-items:center;gap:0.65rem;">
          <label for="starMapCompassOffset" style="font-size:0.78rem;white-space:nowrap;">Calibra Bussola</label>
          <input type="range" id="starMapCompassOffset" min="-180" max="180" step="1" value="0" style="flex:1;" />
        </div>
        <div class="nesc-filter-pills" style="margin-top:0.65rem;">
          <button type="button" class="nesc-filter-pill active" data-starmap-filter="all">Tutto</button>
          <button type="button" class="nesc-filter-pill" data-starmap-filter="pillars">Tuoi Numeri</button>
          <button type="button" class="nesc-filter-pill" data-starmap-filter="planets">Pianeti &amp; Luna</button>
          <button type="button" class="nesc-filter-pill" data-starmap-filter="zodiac">Costellazioni</button>
        </div>
        <div id="starMapDetailBox" class="m3-surface-box" style="margin-top:0.7rem;"></div>
      </div>
    `;
    menu.appendChild(pane);
  }

  function init() {
    ensurePane();
    if (state.inited) {
      drawSky();
      startLoop();
      return;
    }
    state.inited = true;
    loadSavedLocation();
    updateLocationBadge();

    const citySel = document.getElementById('starMapCitySelect');
    if (citySel) {
      citySel.innerHTML = CITY_PRESETS.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
      const matched = CITY_PRESETS.find((c) => c.name === state.cityLabel);
      if (matched) citySel.value = matched.id;
      citySel.addEventListener('change', (e) => {
        const found = CITY_PRESETS.find((c) => c.id === e.target.value);
        if (found) saveLocation(found.lat, found.lon, found.name, 'preset');
      });
    }

    document.getElementById('btnStarMapGps')?.addEventListener('click', detectGpsLocation);
    document.getElementById('btnStarMapGyro')?.addEventListener('click', (e) => toggleGyro(e.currentTarget));
    document.getElementById('btnStarMapCenter')?.addEventListener('click', () => {
      state.viewAz = 180;
      state.viewAlt = 38;
      state.velAz = 0;
      state.velAlt = 0;
      state.targetZoom = 1.0;
      if (document.getElementById('starMapZoomRange')) document.getElementById('starMapZoomRange').value = '1';
    });

    document.getElementById('starMapZoomRange')?.addEventListener('input', (e) => {
      state.targetZoom = Math.max(0.65, Math.min(2.4, parseFloat(e.target.value) || 1.0));
    });
    document.getElementById('starMapCompassOffset')?.addEventListener('input', (e) => {
      state.compassOffset = parseInt(e.target.value, 10) || 0;
    });

    document.querySelectorAll('[data-starmap-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.starmapMode || 'cross';
        document.querySelectorAll('[data-starmap-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    document.querySelectorAll('[data-starmap-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.starmapFilter || 'all';
        document.querySelectorAll('[data-starmap-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    const canvas = document.getElementById('starMapCanvas');
    if (canvas) {
      const pointers = new Map();
      let pinchStartDist = 0;
      let pinchStartZoom = 1.0;

      const startDrag = (x, y) => {
        state.isDragging = true;
        state.lastX = x;
        state.lastY = y;
        state.dragMoved = false;
        state.velAz = 0;
        state.velAlt = 0;
      };
      const moveDrag = (x, y) => {
        if (!state.isDragging) return;
        const dx = x - state.lastX;
        const dy = y - state.lastY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.dragMoved = true;
        const sens = 0.24 / state.zoom;
        state.velAz = -dx * sens;
        state.velAlt = dy * sens;
        state.viewAz = normDeg(state.viewAz + state.velAz);
        state.viewAlt = Math.max(-10, Math.min(86, state.viewAlt + state.velAlt));
        state.lastX = x;
        state.lastY = y;
      };
      const endDrag = (x, y) => {
        const wasClick = state.isDragging && !state.dragMoved;
        state.isDragging = false;
        if (wasClick) {
          const rect = canvas.getBoundingClientRect();
          const cx = x - rect.left;
          const cy = y - rect.top;
          let best = null;
          let bestDist = 26;
          state.renderedItems.forEach((item) => {
            const dist = Math.hypot(item.x - cx, item.y - cy);
            if (dist < bestDist) {
              bestDist = dist;
              best = item;
            }
          });
          showSelectedInfo(best);
        }
      };

      canvas.addEventListener('pointerdown', (e) => {
        canvas.setPointerCapture?.(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          const [p1, p2] = [...pointers.values()];
          pinchStartDist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
          pinchStartZoom = state.targetZoom;
          state.isDragging = false;
        } else if (pointers.size === 1) {
          startDrag(e.clientX, e.clientY);
        }
      });
      canvas.addEventListener('pointermove', (e) => {
        if (pointers.has(e.pointerId)) {
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }
        if (pointers.size === 2 && pinchStartDist > 0) {
          const [p1, p2] = [...pointers.values()];
          const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          const nextZ = Math.max(0.65, Math.min(2.4, pinchStartZoom * (dist / pinchStartDist)));
          state.targetZoom = nextZ;
          if (document.getElementById('starMapZoomRange')) {
            document.getElementById('starMapZoomRange').value = nextZ.toFixed(2);
          }
          return;
        }
        moveDrag(e.clientX, e.clientY);
      });
      const releasePtr = (e) => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) pinchStartDist = 0;
        if (pointers.size === 0) endDrag(e.clientX, e.clientY);
      };
      canvas.addEventListener('pointerup', releasePtr);
      canvas.addEventListener('pointercancel', (e) => {
        pointers.delete(e.pointerId);
        pinchStartDist = 0;
        state.isDragging = false;
      });
      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const nextZ = Math.max(0.65, Math.min(2.4, state.targetZoom * (e.deltaY < 0 ? 1.12 : 0.89)));
        state.targetZoom = nextZ;
        if (document.getElementById('starMapZoomRange')) {
          document.getElementById('starMapZoomRange').value = nextZ.toFixed(2);
        }
      }, { passive: false });
    }

    showSelectedInfo(null);
    drawSky();
    startLoop();
  }

  global.NescStarMap = {
    ensurePane,
    init,
    startLoop,
    stopLoop,
    detectGpsLocation
  };
})(window);
