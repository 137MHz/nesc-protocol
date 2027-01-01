/* ==========================================================================
   NESC // MAPPA STELLARE PERSONALE (HUD IMMERSIVO • 3D GYRO • GRAN MAESTRO)
   Volta celeste 60fps, ~105 stelle reali, 12 segni zodiacali, satelliti
   di Giove, oggetti Deep Sky e Costellazione dei 5 Pilastri.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_LOC_KEY = 'nesc_starmap_loc_v1';
  const STORAGE_COMPASS_OFFSET_KEY = 'nesc_starmap_compass_offset_v1';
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

  // Catalogo esteso (~100 stelle reali): [id, nome, RA_ore, Dec_deg, mag, costellazione, tint]
  const STARS = [
    // Orsa Minore & Maggiore
    ['polaris', 'Polaris', 2.53, 89.26, 1.98, 'Orsa Minore', '#fef3c7'],
    ['kochab', 'Kochab', 14.84, 74.15, 2.08, 'Orsa Minore', '#fdba74'],
    ['pherkad', 'Pherkad', 15.35, 71.83, 3.05, 'Orsa Minore', '#e0f2fe'],
    ['dubhe', 'Dubhe', 11.06, 61.75, 1.79, 'Orsa Maggiore', '#fde68a'],
    ['merak', 'Merak', 11.03, 56.38, 2.37, 'Orsa Maggiore', '#e0f2fe'],
    ['phecda', 'Phecda', 11.90, 53.69, 2.44, 'Orsa Maggiore', '#e0f2fe'],
    ['megrez', 'Megrez', 12.26, 57.03, 3.31, 'Orsa Maggiore', '#e0f2fe'],
    ['alioth', 'Alioth', 12.90, 55.96, 1.77, 'Orsa Maggiore', '#f0f9ff'],
    ['mizar', 'Mizar', 13.40, 54.93, 2.04, 'Orsa Maggiore', '#e0f2fe'],
    ['alkaid', 'Alkaid', 13.79, 49.31, 1.86, 'Orsa Maggiore', '#bae6fd'],
    // Cassiopea & Perseo & Andromeda & Pegaso
    ['schedar', 'Schedar', 0.68, 56.54, 2.23, 'Cassiopea', '#fde68a'],
    ['caph', 'Caph', 0.15, 59.15, 2.27, 'Cassiopea', '#f8fafc'],
    ['gamma_cas', 'Navi', 0.95, 60.72, 2.47, 'Cassiopea', '#bae6fd'],
    ['ruchbah', 'Ruchbah', 1.43, 60.24, 2.68, 'Cassiopea', '#e0f2fe'],
    ['segin', 'Segin', 1.91, 63.67, 3.37, 'Cassiopea', '#bae6fd'],
    ['mirfak', 'Mirfak', 3.41, 49.86, 1.79, 'Perseo', '#fef9c3'],
    ['algol', 'Algol', 3.14, 40.96, 2.12, 'Perseo', '#bae6fd'],
    ['alpheratz', 'Alpheratz', 0.14, 29.09, 2.06, 'Andromeda', '#bae6fd'],
    ['mirach', 'Mirach', 1.16, 35.62, 2.05, 'Andromeda', '#fdba74'],
    ['almach', 'Almach', 2.06, 42.33, 2.10, 'Andromeda', '#fde68a'],
    ['markab', 'Markab', 23.08, 15.21, 2.49, 'Pegaso', '#bae6fd'],
    ['scheat', 'Scheat', 23.06, 28.08, 2.42, 'Pegaso', '#fdba74'],
    ['algenib', 'Algenib', 0.22, 15.18, 2.83, 'Pegaso', '#93c5fd'],
    ['enif', 'Enif', 21.74, 9.88, 2.38, 'Pegaso', '#fdba74'],
    // Orione, Cane Maggiore/Minore, Auriga
    ['sirius', 'Sirio', 6.75, -16.72, -1.46, 'Cane Maggiore', '#bae6fd'],
    ['adhara', 'Adhara', 6.98, -28.97, 1.50, 'Cane Maggiore', '#93c5fd'],
    ['wezen', 'Wezen', 7.14, -26.39, 1.83, 'Cane Maggiore', '#fef9c3'],
    ['procyon', 'Procione', 7.66, 5.22, 0.34, 'Cane Minore', '#fef9c3'],
    ['gomeisa', 'Gomeisa', 7.45, 8.29, 2.89, 'Cane Minore', '#bae6fd'],
    ['betelgeuse', 'Betelgeuse', 5.92, 7.41, 0.42, 'Orione', '#fdba74'],
    ['rigel', 'Rigel', 5.24, -8.20, 0.13, 'Orione', '#93c5fd'],
    ['bellatrix', 'Bellatrix', 5.42, 6.35, 1.64, 'Orione', '#bae6fd'],
    ['alnitak', 'Alnitak', 5.68, -1.94, 1.77, 'Orione', '#bae6fd'],
    ['alnilam', 'Alnilam', 5.60, -1.20, 1.69, 'Orione', '#bae6fd'],
    ['mintaka', 'Mintaka', 5.53, -0.30, 2.23, 'Orione', '#bae6fd'],
    ['saiph', 'Saiph', 5.80, -9.67, 2.09, 'Orione', '#bae6fd'],
    ['capella', 'Capella', 5.28, 46.00, 0.08, 'Auriga', '#fef08a'],
    ['menkalinan', 'Menkalinan', 5.99, 44.95, 1.90, 'Auriga', '#e0f2fe'],
    // 12 Costellazioni Zodiacali
    ['hamal', 'Hamal', 2.12, 23.46, 2.00, 'Ariete', '#fdba74'],
    ['sheratan', 'Sheratan', 1.91, 20.81, 2.64, 'Ariete', '#f0f9ff'],
    ['mesarthim', 'Mesarthim', 1.89, 19.29, 3.88, 'Ariete', '#e0f2fe'],
    ['aldebaran', 'Aldebaran', 4.60, 16.51, 0.85, 'Toro', '#fdba74'],
    ['elnath', 'Elnath', 5.44, 28.61, 1.65, 'Toro', '#bae6fd'],
    ['zeta_tau', 'Tianguan', 5.63, 21.14, 3.00, 'Toro', '#bae6fd'],
    ['castor', 'Castore', 7.58, 31.89, 1.58, 'Gemelli', '#e0f2fe'],
    ['pollux', 'Polluce', 7.76, 28.03, 1.14, 'Gemelli', '#fde68a'],
    ['alhena', 'Alhena', 6.63, 16.40, 1.93, 'Gemelli', '#f0f9ff'],
    ['wasat', 'Wasat', 7.34, 21.98, 3.53, 'Gemelli', '#fef3c7'],
    ['tejat', 'Tejat', 6.38, 22.51, 2.88, 'Gemelli', '#fdba74'],
    ['acubens', 'Acubens', 8.98, 11.86, 4.25, 'Cancro', '#e0f2fe'],
    ['asellus_bor', 'Asellus Borealis', 8.72, 21.47, 4.66, 'Cancro', '#e0f2fe'],
    ['asellus_aus', 'Asellus Australis', 8.74, 18.15, 3.94, 'Cancro', '#fde68a'],
    ['regulus', 'Regolo', 10.14, 11.97, 1.35, 'Leone', '#bae6fd'],
    ['denebola', 'Denebola', 11.82, 14.57, 2.13, 'Leone', '#f0f9ff'],
    ['algieba', 'Algieba', 10.33, 19.84, 2.08, 'Leone', '#fde68a'],
    ['zosma', 'Zosma', 11.24, 20.52, 2.56, 'Leone', '#f0f9ff'],
    ['spica', 'Spica', 13.42, -11.16, 0.97, 'Vergine', '#93c5fd'],
    ['vindemiatrix', 'Vindemiatrix', 13.04, 10.96, 2.83, 'Vergine', '#fde68a'],
    ['porrima', 'Porrima', 12.69, -1.45, 2.74, 'Vergine', '#fef9c3'],
    ['zavijava', 'Zavijava', 11.84, 1.76, 3.61, 'Vergine', '#fef9c3'],
    ['zubenel', 'Zubeneschamali', 15.28, -9.38, 2.61, 'Bilancia', '#bbf7d0'],
    ['zuben_gen', 'Zubenelgenubi', 14.85, -16.04, 2.75, 'Bilancia', '#f0f9ff'],
    ['brachium', 'Brachium', 15.07, -25.28, 3.29, 'Bilancia', '#fdba74'],
    ['antares', 'Antares', 16.49, -26.43, 0.96, 'Scorpione', '#fca5a5'],
    ['dschubba', 'Dschubba', 16.01, -22.62, 2.32, 'Scorpione', '#93c5fd'],
    ['graffias', 'Acrab', 16.09, -19.80, 2.62, 'Scorpione', '#93c5fd'],
    ['shaula', 'Shaula', 17.56, -37.10, 1.63, 'Scorpione', '#bae6fd'],
    ['sargas', 'Sargas', 17.62, -43.00, 1.87, 'Scorpione', '#fef9c3'],
    ['kaus_aus', 'Kaus Australis', 18.40, -34.38, 1.85, 'Sagittario', '#bae6fd'],
    ['nunki', 'Nunki', 18.92, -26.30, 2.02, 'Sagittario', '#bae6fd'],
    ['kaus_med', 'Kaus Media', 18.35, -29.83, 2.70, 'Sagittario', '#fdba74'],
    ['ascella', 'Ascella', 19.04, -29.88, 2.59, 'Sagittario', '#e0f2fe'],
    ['deneb_alg', 'Deneb Algedi', 21.78, -16.13, 2.87, 'Capricorno', '#f0f9ff'],
    ['dabih', 'Dabih', 20.35, -14.78, 3.08, 'Capricorno', '#fde68a'],
    ['algedi', 'Algedi', 20.29, -12.51, 3.57, 'Capricorno', '#fde68a'],
    ['sadalsuud', 'Sadalsuud', 21.53, -5.57, 2.91, 'Acquario', '#fde68a'],
    ['sadalmelik', 'Sadalmelik', 22.10, -0.32, 2.96, 'Acquario', '#fde68a'],
    ['skat', 'Skat', 22.91, -15.82, 3.27, 'Acquario', '#e0f2fe'],
    ['alrescha', 'Alrescha', 2.03, 2.76, 3.82, 'Pesci', '#e0f2fe'],
    ['fum_al_sam', 'Fum al Samakah', 23.00, 3.82, 4.50, 'Pesci', '#bae6fd'],
    ['torcular', 'Torcular', 1.76, 9.16, 4.26, 'Pesci', '#fef3c7'],
    // Triangolo Estivo, Boote, Pesce Australe
    ['arcturus', 'Arturo', 14.26, 19.18, -0.05, 'Boote', '#fdba74'],
    ['izar', 'Izar', 14.75, 27.07, 2.37, 'Boote', '#fde68a'],
    ['vega', 'Vega', 18.62, 38.78, 0.03, 'Lira', '#bae6fd'],
    ['sheliak', 'Sheliak', 18.83, 33.36, 3.45, 'Lira', '#e0f2fe'],
    ['sulafat', 'Sulafat', 18.98, 32.69, 3.24, 'Lira', '#bae6fd'],
    ['altair', 'Altair', 19.85, 8.87, 0.77, 'Aquila', '#f0f9ff'],
    ['tarazed', 'Tarazed', 19.77, 10.61, 2.72, 'Aquila', '#fdba74'],
    ['deneb', 'Deneb', 20.69, 45.28, 1.25, 'Cigno', '#f0f9ff'],
    ['sadr', 'Sadr', 20.37, 40.26, 2.20, 'Cigno', '#fef9c3'],
    ['albireo', 'Albireo', 19.51, 27.96, 3.08, 'Cigno', '#fde68a'],
    ['gienah_cyg', 'Gienah', 20.77, 33.97, 2.46, 'Cigno', '#fde68a'],
    ['fomalhaut', 'Fomalhaut', 22.96, -29.62, 1.16, 'Pesce Australe', '#f0f9ff']
  ];

  const DEEP_SKY = [
    { id: 'm42', name: 'M42 • Nebulosa di Orione', ra: 5.59, dec: -5.39, color: '#f472b6', desc: 'Fucina stellare visibile nella Spada di Orione a 1.344 anni luce. Simbolo di genesi creativa e condensazione di energia latente.' },
    { id: 'm45', name: 'M45 • Pleiadi (Sette Sorelle)', ra: 3.79, dec: 24.12, color: '#60a5fa', desc: 'Ammasso aperto nel Toro visibile a occhio nudo. Nella tradizione iniziatica governa memoria ancestrale, sincronia e guida notturna.' },
    { id: 'm31', name: 'M31 • Galassia di Andromeda', ra: 0.71, dec: 41.27, color: '#c084fc', desc: 'La grande galassia spirale a 2,5 milioni di anni luce. Rappresenta l\'orizzonte espanso oltre i confini ordinari.' }
  ];

  const CONSTELLATION_LINES = [
    ['polaris', 'kochab'], ['kochab', 'pherkad'],
    ['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'],
    ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid'],
    ['caph', 'schedar'], ['schedar', 'gamma_cas'], ['gamma_cas', 'ruchbah'], ['ruchbah', 'segin'],
    ['mirfak', 'algol'], ['alpheratz', 'mirach'], ['mirach', 'almach'],
    ['alpheratz', 'markab'], ['markab', 'scheat'], ['scheat', 'alpheratz'], ['alpheratz', 'algenib'], ['markab', 'enif'],
    ['betelgeuse', 'bellatrix'], ['bellatrix', 'mintaka'], ['mintaka', 'alnilam'], ['alnilam', 'alnitak'],
    ['alnitak', 'saiph'], ['saiph', 'rigel'], ['rigel', 'mintaka'], ['betelgeuse', 'alnitak'],
    ['sirius', 'adhara'], ['adhara', 'wezen'], ['wezen', 'sirius'], ['procyon', 'gomeisa'],
    ['capella', 'menkalinan'], ['hamal', 'sheratan'], ['sheratan', 'mesarthim'],
    ['aldebaran', 'elnath'], ['aldebaran', 'zeta_tau'],
    ['castor', 'pollux'], ['castor', 'tejat'], ['pollux', 'wasat'], ['wasat', 'alhena'],
    ['asellus_bor', 'asellus_aus'], ['asellus_aus', 'acubens'],
    ['regulus', 'algieba'], ['algieba', 'zosma'], ['zosma', 'denebola'], ['denebola', 'regulus'],
    ['zavijava', 'porrima'], ['porrima', 'spica'], ['porrima', 'vindemiatrix'],
    ['zuben_gen', 'zubenel'], ['zuben_gen', 'brachium'],
    ['graffias', 'dschubba'], ['dschubba', 'antares'], ['antares', 'sargas'], ['sargas', 'shaula'],
    ['kaus_med', 'kaus_aus'], ['kaus_med', 'ascella'], ['ascella', 'nunki'],
    ['algedi', 'dabih'], ['dabih', 'deneb_alg'],
    ['sadalmelik', 'sadalsuud'], ['sadalsuud', 'skat'],
    ['alrescha', 'torcular'], ['alrescha', 'fum_al_sam'],
    ['arcturus', 'izar'], ['vega', 'sheliak'], ['sheliak', 'sulafat'], ['sulafat', 'vega'],
    ['altair', 'tarazed'], ['sadr', 'deneb'], ['sadr', 'albireo'], ['sadr', 'gienah_cyg'],
    ['vega', 'deneb'], ['deneb', 'altair'], ['altair', 'vega']
  ];

  const CONSTELLATION_LABELS = [
    ['ORSA MAGGIORE', 'alioth'], ['CASSIOPEA', 'gamma_cas'], ['ORIONE', 'alnilam'],
    ['CANE MAGGIORE', 'sirius'], ['TORO', 'aldebaran'], ['GEMELLI', 'wasat'],
    ['CANCRO', 'asellus_aus'], ['LEONE', 'algieba'], ['VERGINE', 'spica'],
    ['BILANCIA', 'zuben_gen'], ['SCORPIONE', 'antares'], ['SAGITTARIO', 'kaus_med'],
    ['CAPRICORNO', 'dabih'], ['ACQUARIO', 'sadalsuud'], ['PESCI', 'alrescha'],
    ['ARIETE', 'hamal'], ['CIGNO', 'sadr'], ['LIRA', 'vega'], ['AQUILA', 'altair'], ['PEGASO', 'markab']
  ];

  const PLANET_META = {
    Sun: {
      name: 'Sole', color: '#ffc857', num: 1, arcano: 'XIX • Il Sole',
      title: 'Sovrano del Centro & Volontà Cosciente',
      grandMaster: 'Astro generatore di ogni ciclo. Nella lettura del Gran Maestro governa l\'identità manifesta, l\'autorità naturale e la chiarezza di comando: dove il Sole transita non c\'è spazio per l\'ambiguità.'
    },
    Moon: {
      name: 'Luna', color: '#e2e8f0', num: 2, arcano: 'II • La Papessa',
      title: 'Specchio delle Maree & Memoria Sottile',
      grandMaster: 'Satellite regolatore dei ritmi interiori. Amplifica intuizione, sogni e reazioni emotive nascoste: indica ciò che matura sotto la superficie prima di diventare evento visibile.'
    },
    Mercury: {
      name: 'Mercurio', color: '#00f0ff', num: 5, arcano: 'I • Il Bagatto',
      title: 'Messaggero Ermetico & Taglio Mentale',
      grandMaster: 'Signore di accordi, parola esatta e velocità strategica. Favorisce negoziati, scritture, calcoli rapidi e lettura dei segnali deboli negli interlocutori.'
    },
    Venus: {
      name: 'Venere', color: '#ff2bd6', num: 6, arcano: 'III • L\'Imperatrice',
      title: 'Stella dell\'Armonia & Valore Magnetico',
      grandMaster: 'Governa attrazione, alleanze favorevoli, senso estetico e gestione delle risorse. Indica dove la diplomazia morbida ottiene più dello scontro frontale.'
    },
    Mars: {
      name: 'Marte', color: '#ff4d6d', num: 9, arcano: 'XVI • La Torre / Forza',
      title: 'Lama Rossa dell\'Azione & Decisione Netta',
      grandMaster: 'Motore di taglio, coraggio e rottura degli indugi. Nella lettura operativa segnala il punto esatto in cui serve iniziativa decisa evitando però reazioni impulsive.'
    },
    Jupiter: {
      name: 'Giove', color: '#39ff88', num: 3, arcano: 'X • La Ruota',
      title: 'Grande Benefico & Espansione Sistemica',
      grandMaster: 'Pianeta dominante accompagnato dai suoi 4 satelliti galileiani. Governa visione a lungo raggio, fortuna costruita su competenza e protezione nelle svolte chiave.'
    },
    Saturn: {
      name: 'Saturno', color: '#b8a4ff', num: 4, arcano: 'XXI • Il Mondo / Eremita',
      title: 'Signore degli Anelli, Tempo & Struttura',
      grandMaster: 'Custode della prova, della disciplina e della tenuta nel tempo. Tutto ciò che regge sotto lo sguardo di Saturno diventa solido e duraturo; ciò che è fragile cade.'
    }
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
      Mercury: [252.25, 4.09233445, 0.3871, 0.2056, 77.46],
      Venus:   [181.98, 1.60213034, 0.7233, 0.0068, 131.53],
      Mars:    [355.43, 0.52402068, 1.5237, 0.0934, 336.04],
      Jupiter: [34.40,  0.08308529, 5.2026, 0.0485, 14.75],
      Saturn:  [50.08,  0.03344414, 9.5549, 0.0555, 92.43]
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
    viewAlt: 36,
    velAz: 0,
    velAlt: 0,
    zoom: 0.65,
    targetZoom: 0.65,
    mode: 'cross',
    filter: 'all',
    hourOffset: 0,
    nightMode: false,
    gyroActive: false,
    compassOffset: 0,
    targetAz: 180,
    targetAlt: 36,
    selectedItem: null,
    rafId: null,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    dragMoved: false,
    renderedItems: [],
    needsRedraw: true,
    inited: false
  };

  function loadSavedLocation() {
    try {
      const savedOff = parseInt(localStorage.getItem(STORAGE_COMPASS_OFFSET_KEY) || '0', 10);
      if (!Number.isNaN(savedOff)) state.compassOffset = savedOff;
      const raw = JSON.parse(localStorage.getItem(STORAGE_LOC_KEY) || 'null');
      if (raw && typeof raw.lat === 'number' && typeof raw.lon === 'number') {
        state.lat = raw.lat;
        state.lon = raw.lon;
        state.cityLabel = raw.cityLabel || 'Posizione';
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
    if (!badge) return;
    if (state.source === 'gps') {
      const ns = state.lat >= 0 ? 'N' : 'S';
      const ew = state.lon >= 0 ? 'E' : 'O';
      badge.textContent = `📍 ${Math.abs(state.lat).toFixed(2)}°${ns} ${Math.abs(state.lon).toFixed(2)}°${ew}`;
    } else {
      badge.textContent = `${state.cityLabel}`;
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
      { id: 'pil_lp', label: 'Cammino di Vita', info: lp, color: '#00f0ff', role: 'asse portante della tua direzione di vita' },
      { id: 'pil_ex', label: 'Espressione', info: ex, color: '#ff2bd6', role: 'talento manifesto e firma operativa del nome' },
      { id: 'pil_so', label: 'Anima', info: so, color: '#ffc857', role: 'desiderio profondo e spinta interiore autentica' },
      { id: 'pil_pe', label: 'Personalità', info: pe, color: '#39ff88', role: 'maschera esterna e impatto immediato sugli altri' },
      { id: 'pil_bd', label: 'Giorno Nascita', info: bd, color: '#b8a4ff', role: 'risorsa tattica innata ricevuta alla nascita' }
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
        num: numVal,
        name: `${d.label} (${d.info.label})`,
        shortLabel: d.info.label,
        subLabel: d.label,
        color: isKarmic ? '#ff5c7a' : d.color,
        isMaster,
        isKarmic,
        az: hz.az,
        alt: Math.max(14, Math.abs(hz.alt) < 12 ? 24 + idx * 8 : hz.alt),
        role: d.role
      };
    });
  }

  function buildGrandMasterReading(item, prof) {
    const lpInfo = prof ? extractPillarInfo(prof.lifePath, 1) : null;
    const personalTag = lpInfo ? `In risonanza col tuo Cammino ${lpInfo.label}` : 'In lettura universale';
    if (item.kind === 'planet') {
      const m = PLANET_META[item.id] || {};
      return {
        kicker: `${m.arcano || 'Astro'} • ${m.title || 'Transito Planetario'}`,
        body: `${m.grandMaster || ''} ${personalTag}: osserva dove questo archetipo tocca le tue scelte di oggi e agisci con precisione invece che per automatismo.`,
        advice: `Mossa del Gran Maestro: usa l'energia di ${m.name} (${Math.abs(Math.round(item.alt))}° ${item.alt >= 0 ? "sopra" : "sotto"} l'orizzonte) nelle decisioni che richiedono ${item.id === 'Mars' ? 'taglio netto' : item.id === 'Venus' ? 'diplomazia' : item.id === 'Saturn' ? 'rigore' : 'lucidità'}.`
      };
    }
    if (item.kind === 'moon_sat') {
      return {
        kicker: 'Satellite Galileiano di Giove',
        body: `${item.name} orbita attorno a Giove in sincronia dinamica. Nella tradizione astronomica ed ermetica i satelliti gioviani rappresentano le leve minori che amplificano una grande strategia.`,
        advice: 'Mossa del Gran Maestro: cura il dettaglio operativo che sostiene il progetto più grande.'
      };
    }
    if (item.kind === 'deepsky') {
      return {
        kicker: 'Oggetto del Profondo Cielo',
        body: item.desc,
        advice: 'Mossa del Gran Maestro: alza lo sguardo oltre l\'urgenza del giorno e valuta la traiettoria a lungo termine.'
      };
    }
    if (item.kind === 'pillar') {
      const badge = item.isKarmic ? 'Nodo Karmico Attivo' : item.isMaster ? 'Frequenza Maestra' : 'Pilastro Personale';
      return {
        kicker: `${badge} • Costellazione del Tuo Nome`,
        body: `Questo nodo rappresenta il tuo ${item.subLabel} (${item.shortLabel}), cioè ${item.role}. ${item.isKarmic ? 'Essendo un Debito Karmico, trasforma ogni attrito ripetitivo in disciplina consapevole.' : item.isMaster ? 'Essendo un Numero Maestro, richiede visione alta e zero dispersione.' : 'Quando è alto sulla volta, la tua firma personale è in pieno allineamento.'}`,
        advice: `Mossa del Gran Maestro: allinea le azioni odierne al tuo ${item.subLabel} senza forzare i tempi.`
      };
    }
    return {
      kicker: `Stella Fissa • ${item.con || 'Volta Celeste'}`,
      body: `${item.name} brilla a ${Math.abs(Math.round(item.alt))}° ${item.alt >= 0 ? "sopra" : "sotto"} l'orizzonte (Azimut ${Math.round(item.az)}°). Le stelle fisse fungono da ancore d'orientamento nella navigazione simbolica: segnano punti fermi in mezzo al moto dei pianeti.`,
      advice: `Mossa del Gran Maestro: ${personalTag}, usa questo punto cardinale come riferimento di stabilità.`
    };
  }

  function vecFromAltAz(azDeg, altDeg) {
    const az = azDeg * RAD;
    const alt = altDeg * RAD;
    const ca = Math.cos(alt);
    return [ca * Math.sin(az), ca * Math.cos(az), Math.sin(alt)];
  }

  function buildCameraBasis(viewAzDeg, viewAltDeg) {
    const az = viewAzDeg * RAD;
    const alt = viewAltDeg * RAD;
    const ca = Math.cos(alt);
    const fx = ca * Math.sin(az), fy = ca * Math.cos(az), fz = Math.sin(alt);
    // Right = normalize(fwd x worldUp)
    let rx = fy, ry = -fx, rz = 0;
    const rLen = Math.hypot(rx, ry) || 1;
    rx /= rLen; ry /= rLen;
    // CamUp = right x fwd
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;
    return { f: [fx, fy, fz], r: [rx, ry, rz], u: [ux, uy, uz] };
  }

  let activeCamBasis = buildCameraBasis(180, 36);

  // Proiezione 3D veloce senza allocazioni trig (usa vettore unitario precalcolato)
  function projectVecToScreen(vx, vy, vz, w, h) {
    const { f, r, u } = activeCamBasis;
    const dotF = vx * f[0] + vy * f[1] + vz * f[2];
    if (dotF <= 0.05) return null;
    const dotR = vx * r[0] + vy * r[1] + vz * r[2];
    const dotU = vx * u[0] + vy * u[1] + vz * u[2];
    const k = 1 / (1 + dotF);
    const scale = Math.min(w, h) * 1.35 * state.zoom;
    const x = w * 0.5 + dotR * k * scale;
    const y = h * 0.5 - dotU * k * scale;
    if (x < -180 || x > w + 180 || y < -180 || y > h + 180) return null;
    return { x, y };
  }

  // Proiezione 3D prospettica/stereografica per overlay e hit-test
  function projectToScreen(az, alt, w, h) {
    const azR = az * RAD;
    const altR = alt * RAD;
    const ca = Math.cos(altR);
    return projectVecToScreen(ca * Math.sin(azR), ca * Math.cos(azR), Math.sin(altR), w, h);
  }

  // Griglia orizzonte e punti cardinali precalcolati (zero sin/cos per frame)
  const HORIZON_GRID_VECS = [0, 30, 60].map((altLine) => {
    const pts = [];
    for (let a = 0; a <= 360; a += 15) {
      pts.push(vecFromAltAz(a, altLine));
    }
    return pts;
  });
  const CARDINAL_VECS = [
    [0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'], [180, 'S'], [225, 'SO'], [270, 'O'], [315, 'NO']
  ].map(([az, lbl]) => ({ lbl, v: vecFromAltAz(az, 1) }));

  // --- MOTORE 2D OPACO AD ALTE PRESTAZIONI (480 STELLE 3D, ZERO OVERHEAD WEBGL) ---
  const BG_STAR_COUNT = 480;
  const BG_STARS = (() => {
    const arr = new Float32Array(BG_STAR_COUNT * 5); // x, y, z, bucket, size
    for (let i = 0; i < BG_STAR_COUNT; i++) {
      const u = ((i * 0.61803398875) % 1) * 2 - 1;
      const phi = (i * 2.39996323) % (Math.PI * 2);
      const sq = Math.sqrt(Math.max(0, 1 - u * u));
      const base = i * 5;
      arr[base] = sq * Math.cos(phi);
      arr[base + 1] = sq * Math.sin(phi);
      arr[base + 2] = u;
      arr[base + 3] = i % 4;
      arr[base + 4] = 1.0 + ((i * 17) % 100) / 72;
    }
    return arr;
  })();

  const BG_TINTS_DAY = ['rgba(191,224,255,0.72)', 'rgba(242,247,255,0.82)', 'rgba(255,237,194,0.76)', 'rgba(255,204,153,0.68)'];
  const BG_TINTS_NIGHT = ['rgba(255,140,140,0.58)', 'rgba(255,180,180,0.68)', 'rgba(255,120,120,0.52)', 'rgba(235,95,95,0.48)'];

  function drawBackgroundSky2D(ctx, w, h) {
    ctx.fillStyle = state.nightMode ? '#050102' : '#000000';
    ctx.fillRect(0, 0, w, h);

    const { f, r, u } = activeCamBasis;
    const fx = f[0], fy = f[1], fz = f[2];
    const rx = r[0], ry = r[1], rz = r[2];
    const ux = u[0], uy = u[1], uz = u[2];
    const scale = Math.min(w, h) * 1.35 * state.zoom;
    const hw = w * 0.5;
    const hh = h * 0.5;

    const buckets = [[], [], [], []];
    for (let i = 0; i < BG_STAR_COUNT; i++) {
      const b = i * 5;
      const sx = BG_STARS[b], sy = BG_STARS[b + 1], sz = BG_STARS[b + 2];
      if (sz < -0.06) continue;
      const dotF = sx * fx + sy * fy + sz * fz;
      if (dotF <= 0.05) continue;
      const k = scale / (1 + dotF);
      const px = hw + (sx * rx + sy * ry + sz * rz) * k;
      const py = hh - (sx * ux + sy * uy + sz * uz) * k;
      if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue;
      buckets[BG_STARS[b + 3]].push(px, py, BG_STARS[b + 4]);
    }
    const palette = state.nightMode ? BG_TINTS_NIGHT : BG_TINTS_DAY;
    for (let bi = 0; bi < 4; bi++) {
      const pts = buckets[bi];
      if (!pts.length) continue;
      ctx.fillStyle = palette[bi];
      for (let j = 0; j < pts.length; j += 3) {
        const sz = pts[j + 2];
        ctx.fillRect(pts[j], pts[j + 1], sz, sz);
      }
    }
  }

  const starSpriteCache = { day: null, night: null };
  const planetSpriteCache = {};

  function getStarSprite(isNight) {
    const key = isNight ? 'night' : 'day';
    if (starSpriteCache[key]) return starSpriteCache[key];
    const c = document.createElement('canvas');
    c.width = 36;
    c.height = 36;
    const g = c.getContext('2d');
    const cx = 18, cy = 18;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, 16);
    grad.addColorStop(0, isNight ? 'rgba(255, 190, 190, 0.95)' : 'rgba(220, 240, 255, 0.95)');
    grad.addColorStop(0.35, isNight ? 'rgba(255, 90, 90, 0.35)' : 'rgba(165, 215, 255, 0.32)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, 16, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = isNight ? 'rgba(255, 180, 180, 0.72)' : 'rgba(255, 255, 255, 0.78)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(cx - 15, cy); g.lineTo(cx + 15, cy);
    g.moveTo(cx, cy - 15); g.lineTo(cx, cy + 15);
    g.stroke();
    starSpriteCache[key] = c;
    return c;
  }

  let astroCache = { ts: 0, key: '', data: null };

  function getCachedAstroPositions() {
    const prof = getActiveProfileSafe();
    const key = `${state.mode}|${state.hourOffset}|${state.lat.toFixed(3)}|${state.lon.toFixed(3)}|${prof?.fullName || ''}|${prof?.birthDate || ''}`;
    const now = Date.now();
    if (astroCache.data && astroCache.key === key && (now - astroCache.ts) < 60000) {
      return astroCache.data;
    }
    let skyDate = new Date(now + state.hourOffset * 3600000);
    if (state.mode === 'natal' && prof?.birthDate) {
      const bd = new Date(`${prof.birthDate}T12:00:00Z`);
      if (!isNaN(bd.getTime())) skyDate = new Date(bd.getTime() + state.hourOffset * 3600000);
    }
    const dDays = toJulianDays(skyDate) - 2451545.0;

    const ecliptic = [];
    for (let lon = 0; lon <= 360; lon += 10) {
      const eq = eclipticToEquatorial(lon, 0);
      const hz = raDecToAltAz(eq.ra, eq.dec, state.lat, state.lon, skyDate);
      const v = vecFromAltAz(hz.az, hz.alt);
      ecliptic.push({ az: hz.az, alt: hz.alt, vx: v[0], vy: v[1], vz: v[2] });
    }
    const stars = STARS.map((st) => {
      const [id, name, ra, dec, mag, con, tint] = st;
      const hz = raDecToAltAz(ra, dec, state.lat, state.lon, skyDate);
      const v = vecFromAltAz(hz.az, hz.alt);
      return { id, name, mag, con, tint: tint || '#e2e8f0', az: hz.az, alt: hz.alt, vx: v[0], vy: v[1], vz: v[2] };
    });
    const deepSky = DEEP_SKY.map((ds) => {
      const hz = raDecToAltAz(ds.ra, ds.dec, state.lat, state.lon, skyDate);
      const v = vecFromAltAz(hz.az, hz.alt);
      return { ...ds, az: hz.az, alt: hz.alt, vx: v[0], vy: v[1], vz: v[2] };
    });
    const sunEq = computePlanetEquatorial('Sun', dDays);
    const planets = Object.keys(PLANET_META).map((pKey) => {
      const eq = pKey === 'Sun' ? sunEq : computePlanetEquatorial(pKey, dDays);
      const hz = raDecToAltAz(eq.ra, eq.dec, state.lat, state.lon, skyDate);
      const v = vecFromAltAz(hz.az, hz.alt);
      const moonPhaseRad = pKey === 'Moon' ? normDeg(eq.lon - sunEq.lon) * RAD : 0;
      return { pKey, meta: PLANET_META[pKey], az: hz.az, alt: hz.alt, vx: v[0], vy: v[1], vz: v[2], moonPhaseRad };
    });
    const pillars = buildPersonalPillarStars(prof, skyDate).map((p) => {
      const v = vecFromAltAz(p.az, p.alt);
      return { ...p, vx: v[0], vy: v[1], vz: v[2] };
    });
    const prefs = global.NescBridge?.getAppPrefs?.() || {};

    astroCache = { ts: now, key, data: { skyDate, dDays, ecliptic, stars, deepSky, planets, pillars, prefs } };
    return astroCache.data;
  }

  let cachedCanvasW = 340;
  let cachedCanvasH = 440;
  let cachedCanvasDpr = 1;

  function syncCanvasSize() {
    const canvas = document.getElementById('starMapCanvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.innerWidth <= 900 ? 1 : Math.min(1.25, window.devicePixelRatio || 1);
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(300, Math.round(rect.height));
    cachedCanvasW = w;
    cachedCanvasH = h;
    cachedCanvasDpr = dpr;
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
  }

  let lastHudText = '';
  let lastHudUpdateTs = 0;
  let lastNeedleDeg = -999;
  let cachedCanvasEl = null;
  let cachedCtx2d = null;
  let cachedNeedleEl = null;
  let cachedHudEl = null;
  let lastDrawFrameTs = 0;

  function drawSky(frameTs) {
    if (!cachedCanvasEl || !cachedCanvasEl.isConnected) {
      cachedCanvasEl = document.getElementById('starMapCanvas');
      cachedCtx2d = cachedCanvasEl ? cachedCanvasEl.getContext('2d', { alpha: false }) : null;
      cachedNeedleEl = document.getElementById('starMapCompassNeedle');
      cachedHudEl = document.getElementById('starMapHudCoords');
    }
    const ctx = cachedCtx2d;
    if (!ctx) return;

    const nowMs = frameTs || performance.now();
    const dtSec = lastDrawFrameTs ? Math.min(0.08, Math.max(0.008, (nowMs - lastDrawFrameTs) / 1000)) : 0.016;
    lastDrawFrameTs = nowMs;

    const w = cachedCanvasW;
    const h = cachedCanvasH;
    const dpr = cachedCanvasDpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    state.zoom += (state.targetZoom - state.zoom) * 0.22;
    if (Math.abs(state.targetZoom - state.zoom) < 0.002) state.zoom = state.targetZoom;

    if (!state.isDragging && !state.gyroActive) {
      state.viewAz = normDeg(state.viewAz + state.velAz);
      state.viewAlt = Math.max(-85, Math.min(89, state.viewAlt + state.velAlt));
      state.velAz *= 0.91;
      state.velAlt *= 0.91;
      if (Math.abs(state.velAz) < 0.01) state.velAz = 0;
      if (Math.abs(state.velAlt) < 0.01) state.velAlt = 0;
    } else if (state.gyroActive) {
      const diffAz = ((state.targetAz + state.compassOffset - state.viewAz + 540) % 360) - 180;
      const diffAlt = state.targetAlt - state.viewAlt;
      if (Math.abs(diffAz) > 0.35 || Math.abs(diffAlt) > 0.35) {
        const alpha = 1 - Math.exp(-dtSec * 12);
        state.viewAz = normDeg(state.viewAz + diffAz * alpha);
        state.viewAlt = Math.max(-85, Math.min(89, state.viewAlt + diffAlt * alpha));
      }
    }
    activeCamBasis = buildCameraBasis(state.viewAz, state.viewAlt);

    const needleDeg = Math.round(-state.viewAz);
    if (Math.abs(needleDeg - lastNeedleDeg) >= 3) {
      lastNeedleDeg = needleDeg;
      if (cachedNeedleEl) cachedNeedleEl.style.transform = `rotate(${needleDeg}deg)`;
    }

    drawBackgroundSky2D(ctx, w, h);

    const astro = getCachedAstroPositions();
    const skyDate = astro.skyDate;
    const dDays = astro.dDays;
    const prefs = astro.prefs;
    const showLabels = prefs.starMapLabels !== false;
    const showPillars = prefs.starMapPillars !== false;

    // Griglia orizzonte (vettori precalcolati)
    ctx.strokeStyle = state.nightMode ? 'rgba(255, 80, 90, 0.12)' : 'rgba(0, 240, 255, 0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let li = 0; li < HORIZON_GRID_VECS.length; li++) {
      const lineVecs = HORIZON_GRID_VECS[li];
      let started = false;
      for (let ai = 0; ai < lineVecs.length; ai++) {
        const v = lineVecs[ai];
        const pt = projectVecToScreen(v[0], v[1], v[2], w, h);
        if (pt) {
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        } else started = false;
      }
    }
    ctx.stroke();

    // Punti cardinali (vettori precalcolati)
    ctx.font = '700 11px Roboto Mono, monospace';
    ctx.textAlign = 'center';
    for (let ci = 0; ci < CARDINAL_VECS.length; ci++) {
      const c = CARDINAL_VECS[ci];
      const pt = projectVecToScreen(c.v[0], c.v[1], c.v[2], w, h);
      if (pt) {
        ctx.fillStyle = c.lbl === 'N' ? '#ff4d6d' : 'rgba(234, 246, 255, 0.6)';
        ctx.fillText(c.lbl, pt.x, pt.y);
      }
    }

    // Eclittica dorata (vettori in cache)
    ctx.strokeStyle = state.nightMode ? 'rgba(255, 110, 90, 0.25)' : 'rgba(255, 200, 87, 0.26)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    let ecStart = false;
    for (let ei = 0; ei < astro.ecliptic.length; ei++) {
      const hz = astro.ecliptic[ei];
      const pt = hz.alt > -8 ? projectVecToScreen(hz.vx, hz.vy, hz.vz, w, h) : null;
      if (pt) {
        if (!ecStart) { ctx.moveTo(pt.x, pt.y); ecStart = true; }
        else ctx.lineTo(pt.x, pt.y);
      } else ecStart = false;
    }
    ctx.stroke();

    const hitItems = [];
    const placedLabels = [];
    const tryPlaceLabel = (text, x, y, padX = 4, padY = 2) => {
      const tw = Math.max(24, text.length * 6.2) + padX * 2;
      const th = 12 + padY * 2;
      const x1 = x - tw * 0.5;
      const y1 = y - th * 0.8;
      const x2 = x1 + tw;
      const y2 = y1 + th;
      for (let i = 0; i < placedLabels.length; i++) {
        const b = placedLabels[i];
        if (x1 < b.x2 && x2 > b.x1 && y1 < b.y2 && y2 > b.y1) return false;
      }
      placedLabels.push({ x1, y1, x2, y2 });
      return true;
    };

    // 1. Stelle, Costellazioni & Deep Sky
    if (state.filter === 'all' || state.filter === 'zodiac') {
      const starMap = {};
      for (let si = 0; si < astro.stars.length; si++) {
        const st = astro.stars[si];
        if (st.alt < -4) continue;
        const pt = projectVecToScreen(st.vx, st.vy, st.vz, w, h);
        if (!pt) continue;
        starMap[st.id] = { x: pt.x, y: pt.y, name: st.name, mag: st.mag, con: st.con, tint: st.tint, az: st.az, alt: st.alt };
      }

      const polyGroups = [
        ['dubhe', 'merak', 'phecda', 'megrez'],
        ['betelgeuse', 'bellatrix', 'rigel', 'saiph'],
        ['castor', 'pollux', 'alhena', 'wasat'],
        ['vega', 'deneb', 'altair'],
        ['caph', 'schedar', 'gamma_cas', 'ruchbah', 'segin'],
        ['regulus', 'algieba', 'zosma', 'denebola'],
        ['graffias', 'dschubba', 'antares', 'sargas', 'shaula'],
        ['alpheratz', 'markab', 'scheat']
      ];
      ctx.fillStyle = state.nightMode ? 'rgba(220, 70, 80, 0.08)' : 'rgba(110, 145, 225, 0.085)';
      polyGroups.forEach((grp) => {
        const pts = grp.map((k) => starMap[k]).filter(Boolean);
        if (pts.length >= 3) {
          ctx.beginPath();
          pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.closePath();
          ctx.fill();
        }
      });

      ctx.strokeStyle = state.nightMode ? 'rgba(255, 140, 140, 0.34)' : 'rgba(200, 222, 255, 0.36)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      CONSTELLATION_LINES.forEach(([a, b]) => {
        if (starMap[a] && starMap[b]) {
          ctx.moveTo(starMap[a].x, starMap[a].y);
          ctx.lineTo(starMap[b].x, starMap[b].y);
        }
      });
      ctx.stroke();

      if (showLabels) {
        ctx.font = '600 10.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = state.nightMode ? 'rgba(255, 170, 170, 0.58)' : 'rgba(226, 238, 255, 0.58)';
        CONSTELLATION_LABELS.forEach(([title, anchor]) => {
          const st = starMap[anchor];
          if (st && st.x > 24 && st.x < w - 24 && st.y > 40 && st.y < h - 75) {
            if (tryPlaceLabel(title, st.x, st.y + 18, 6, 3)) {
              ctx.fillText(title, st.x, st.y + 18);
            }
          }
        });
      }

      const sprite = getStarSprite(state.nightMode);
      // Batch dischi stelle in un unico path per prestazioni Android Canvas2D
      ctx.fillStyle = state.nightMode ? '#ffd5d5' : '#ffffff';
      ctx.beginPath();
      for (const id in starMap) {
        const s = starMap[id];
        const r = Math.max(1.2, 3.2 - s.mag * 0.45);
        if (s.mag < 2.1) {
          const sz = s.mag < 0.6 ? 28 : 20;
          ctx.drawImage(sprite, s.x - sz * 0.5, s.y - sz * 0.5, sz, sz);
        }
        ctx.moveTo(s.x + r, s.y);
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        hitItems.push({ x: s.x, y: s.y, kind: 'star', id, name: s.name, con: s.con, az: s.az, alt: s.alt });
      }
      ctx.fill();

      if (showLabels) {
        ctx.font = '500 10px system-ui, sans-serif';
        ctx.fillStyle = state.nightMode ? 'rgba(255, 195, 195, 0.85)' : 'rgba(226, 232, 240, 0.86)';
        for (const id in starMap) {
          const s = starMap[id];
          if (s.mag < 1.5 || state.zoom > 1.3) {
            const r = Math.max(1.2, 3.2 - s.mag * 0.45);
            if (s.y > 40 && s.y < h - 75 && tryPlaceLabel(s.name, s.x, s.y - r - 6)) {
              ctx.fillText(s.name, s.x, s.y - r - 6);
            }
          }
        }
      }

      // Deep Sky (M42, M45, M31)
      for (let di = 0; di < astro.deepSky.length; di++) {
        const ds = astro.deepSky[di];
        if (ds.alt < -2) continue;
        const pt = projectVecToScreen(ds.vx, ds.vy, ds.vz, w, h);
        if (!pt) continue;
        ctx.fillStyle = ds.color;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (showLabels && state.zoom > 1.15) {
          ctx.fillStyle = 'rgba(240, 215, 255, 0.8)';
          ctx.font = '500 9.5px system-ui, sans-serif';
          ctx.fillText(ds.name, pt.x, pt.y - 11);
        }
        hitItems.push({ x: pt.x, y: pt.y, kind: 'deepsky', id: ds.id, name: ds.name, az: ds.az, alt: ds.alt, desc: ds.desc });
      }
    }

    // 2. Pianeti, Sole, Luna & Satelliti di Giove (con sprite pre-renderizzati in cache)
    const getPlanetSprite = (pKey, moonPhaseRad) => {
      const cacheKey = pKey === 'Moon' ? `Moon_${Math.round((moonPhaseRad || 2.1) * 8)}` : pKey;
      if (planetSpriteCache[cacheKey]) return planetSpriteCache[cacheKey];
      const sz = pKey === 'Sun' ? 52 : pKey === 'Saturn' ? 40 : 32;
      const half = sz * 0.5;
      const c = document.createElement('canvas');
      c.width = sz;
      c.height = sz;
      const pctx = c.getContext('2d');
      const cx = half, cy = half;
      let hitR = 8;

      if (pKey === 'Sun') {
        const cor = pctx.createRadialGradient(cx, cy, 3, cx, cy, 24);
        cor.addColorStop(0, '#fffbe6');
        cor.addColorStop(0.32, '#ffd166');
        cor.addColorStop(0.65, 'rgba(255, 140, 0, 0.35)');
        cor.addColorStop(1, 'rgba(255, 120, 0, 0)');
        pctx.fillStyle = cor;
        pctx.beginPath(); pctx.arc(cx, cy, 24, 0, Math.PI * 2); pctx.fill();
        const disk = pctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 9.5);
        disk.addColorStop(0, '#ffffff'); disk.addColorStop(0.6, '#ffcf56'); disk.addColorStop(1, '#f97316');
        pctx.fillStyle = disk;
        pctx.beginPath(); pctx.arc(cx, cy, 9.5, 0, Math.PI * 2); pctx.fill();
        hitR = 12;
      } else if (pKey === 'Moon') {
        const R = 9.5;
        pctx.save();
        pctx.beginPath(); pctx.arc(cx, cy, R, 0, Math.PI * 2); pctx.clip();
        pctx.fillStyle = '#1b2234';
        pctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        const litGrad = pctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, R);
        litGrad.addColorStop(0, '#f8fafc'); litGrad.addColorStop(0.75, '#cbd5e1'); litGrad.addColorStop(1, '#64748b');
        pctx.fillStyle = litGrad;
        const illum = 0.5 * (1 - Math.cos(moonPhaseRad || 2.1));
        pctx.beginPath();
        pctx.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, false);
        pctx.ellipse(cx, cy, Math.abs(R * (2 * illum - 1)), R, 0, Math.PI / 2, -Math.PI / 2, illum > 0.5);
        pctx.fill();
        pctx.fillStyle = 'rgba(71, 85, 105, 0.35)';
        pctx.beginPath(); pctx.arc(cx - 2.5, cy - 2, 2, 0, Math.PI * 2); pctx.fill();
        pctx.beginPath(); pctx.arc(cx + 3, cy + 2.5, 1.5, 0, Math.PI * 2); pctx.fill();
        pctx.restore();
        pctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'; pctx.lineWidth = 1;
        pctx.beginPath(); pctx.arc(cx, cy, R, 0, Math.PI * 2); pctx.stroke();
        hitR = 12;
      } else if (pKey === 'Saturn') {
        const R = 7.5;
        pctx.save();
        pctx.translate(cx, cy);
        pctx.rotate(-0.34);
        pctx.strokeStyle = 'rgba(226, 198, 138, 0.72)'; pctx.lineWidth = 2.6;
        pctx.beginPath(); pctx.ellipse(0, 0, 16, 4.8, 0, Math.PI, Math.PI * 2); pctx.stroke();
        const sg = pctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, R);
        sg.addColorStop(0, '#fef3c7'); sg.addColorStop(0.65, '#d4a373'); sg.addColorStop(1, '#583101');
        pctx.fillStyle = sg;
        pctx.beginPath(); pctx.arc(0, 0, R, 0, Math.PI * 2); pctx.fill();
        pctx.strokeStyle = 'rgba(245, 222, 179, 0.9)'; pctx.lineWidth = 2.6;
        pctx.beginPath(); pctx.ellipse(0, 0, 16, 4.8, 0, 0, Math.PI); pctx.stroke();
        pctx.restore();
        hitR = 11;
      } else if (pKey === 'Jupiter') {
        const R = 9;
        pctx.save();
        pctx.beginPath(); pctx.arc(cx, cy, R, 0, Math.PI * 2); pctx.clip();
        const jg = pctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, R);
        jg.addColorStop(0, '#fefae0'); jg.addColorStop(0.6, '#dda15e'); jg.addColorStop(1, '#5c3317');
        pctx.fillStyle = jg; pctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        pctx.fillStyle = 'rgba(188, 108, 37, 0.55)';
        pctx.fillRect(cx - R, cy - 3.5, R * 2, 2.2); pctx.fillRect(cx - R, cy + 1.5, R * 2, 2);
        pctx.fillStyle = 'rgba(217, 72, 43, 0.85)';
        pctx.beginPath(); pctx.ellipse(cx + 2.5, cy + 2.5, 2.3, 1.4, 0, 0, Math.PI * 2); pctx.fill();
        pctx.restore();
        hitR = 11;
      } else if (pKey === 'Mars') {
        const R = 6.8;
        const mg = pctx.createRadialGradient(cx - 2.2, cy - 2.2, 1, cx, cy, R);
        mg.addColorStop(0, '#ff9e7d'); mg.addColorStop(0.55, '#dc4c2e'); mg.addColorStop(1, '#59160b');
        pctx.fillStyle = mg; pctx.beginPath(); pctx.arc(cx, cy, R, 0, Math.PI * 2); pctx.fill();
        pctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        pctx.beginPath(); pctx.arc(cx, cy - R + 1.6, 1.8, 0, Math.PI * 2); pctx.fill();
        hitR = 9;
      } else if (pKey === 'Venus') {
        const R = 7.4;
        const halo = pctx.createRadialGradient(cx, cy, 2, cx, cy, 14);
        halo.addColorStop(0, 'rgba(255, 240, 210, 0.45)'); halo.addColorStop(1, 'rgba(255, 240, 210, 0)');
        pctx.fillStyle = halo; pctx.beginPath(); pctx.arc(cx, cy, 14, 0, Math.PI * 2); pctx.fill();
        const vg = pctx.createRadialGradient(cx - 2.5, cy - 2.5, 1, cx, cy, R);
        vg.addColorStop(0, '#ffffff'); vg.addColorStop(0.6, '#fde68a'); vg.addColorStop(1, '#b45309');
        pctx.fillStyle = vg; pctx.beginPath(); pctx.arc(cx, cy, R, 0, Math.PI * 2); pctx.fill();
        hitR = 10;
      } else {
        const R = 5.5;
        const mcg = pctx.createRadialGradient(cx - 2, cy - 2, 0.8, cx, cy, R);
        mcg.addColorStop(0, '#e2e8f0'); mcg.addColorStop(0.6, '#94a3b8'); mcg.addColorStop(1, '#334155');
        pctx.fillStyle = mcg; pctx.beginPath(); pctx.arc(cx, cy, R, 0, Math.PI * 2); pctx.fill();
        hitR = 8;
      }

      const entry = { canvas: c, half, hitR };
      planetSpriteCache[cacheKey] = entry;
      return entry;
    };

    const drawPlanetBody = (px, py, pKey, moonPhaseRad) => {
      const sp = getPlanetSprite(pKey, moonPhaseRad);
      ctx.drawImage(sp.canvas, px - sp.half, py - sp.half);
      return sp.hitR;
    };

    if (state.filter === 'all' || state.filter === 'planets') {
      astro.planets.forEach(({ pKey, meta, az, alt, vx, vy, vz, moonPhaseRad }) => {
        if (alt < -4) return;
        const pt = projectVecToScreen(vx, vy, vz, w, h);
        if (!pt) return;

        const labelOffset = drawPlanetBody(pt.x, pt.y, pKey, moonPhaseRad);

        if (showLabels) {
          const ly = pt.y - labelOffset - 4;
          const altLy = pt.y + labelOffset + 12;
          const useY = tryPlaceLabel(meta.name, pt.x, ly) ? ly : (tryPlaceLabel(meta.name, pt.x, altLy) ? altLy : null);
          if (useY !== null) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '700 11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(meta.name, pt.x, useY);
          }
        }
        hitItems.push({ x: pt.x, y: pt.y, kind: 'planet', id: pKey, name: meta.name, az, alt });

        // Satelliti galileiani di Giove quando fai zoom-in
        if (pKey === 'Jupiter' && state.zoom >= 1.4) {
          const moons = [
            ['Io', 1.769, 15], ['Europa', 3.551, 21], ['Ganimede', 7.155, 28], ['Callisto', 16.689, 36]
          ];
          moons.forEach(([mName, period, dist]) => {
            const ang = (dDays / period) * Math.PI * 2;
            const mx = pt.x + Math.cos(ang) * dist * 0.9;
            const my = pt.y + Math.sin(ang) * dist * 0.25;
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.arc(mx, my, 1.8, 0, Math.PI * 2); ctx.fill();
            if (showLabels) {
              ctx.font = '500 8.5px system-ui, sans-serif';
              ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
              ctx.fillText(mName, mx, my - 5);
            }
            hitItems.push({ x: mx, y: my, kind: 'moon_sat', id: `sat_${mName}`, name: `${mName} (Giove)`, az, alt });
          });
        }
      });
    }

    // 3. Costellazione dei 5 Pilastri
    if (showPillars && (state.filter === 'all' || state.filter === 'pillars') && state.mode !== 'today') {
      const pStars = astro.pillars;
      const pts = pStars.map((p) => ({ p, pt: projectVecToScreen(p.vx, p.vy, p.vz, w, h) }));

      ctx.strokeStyle = state.nightMode ? 'rgba(255, 90, 90, 0.75)' : '#00f0ff';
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
        const rad = p.isMaster ? 15 + pulse * 2.5 : 13 + pulse * 1.5;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.isMaster || p.isKarmic ? 2 : 1.4;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#eaf6ff';
        ctx.textAlign = 'center';
        ctx.font = '800 9.5px Roboto Mono, monospace';
        ctx.fillText(p.shortLabel, pt.x, pt.y + 3.5);
        tryPlaceLabel(p.subLabel, pt.x, pt.y - rad - 5);
        ctx.font = '600 10px system-ui, sans-serif';
        ctx.fillText(p.subLabel, pt.x, pt.y - rad - 5);
        hitItems.push({ x: pt.x, y: pt.y, ...p });
      });
    }

    if (state.selectedItem) {
      const sel = hitItems.find((i) => i.id === state.selectedItem.id);
      if (sel) {
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sel.x, sel.y, 17, 0, Math.PI * 2); ctx.stroke();
      }
    }

    const hudEl = cachedHudEl;
    const nowHudTs = nowMs;
    if (hudEl && (nowHudTs - lastHudUpdateTs > 220 || !lastHudText)) {
      lastHudUpdateTs = nowHudTs;
      const hh = String(skyDate.getHours()).padStart(2, '0');
      const mm = String(skyDate.getMinutes()).padStart(2, '0');
      const nextHud = `AZ ${Math.round(state.viewAz)}° • ALT ${Math.round(state.viewAlt)}° • ${state.zoom.toFixed(1)}× • ${hh}:${mm}`;
      if (nextHud !== lastHudText) {
        lastHudText = nextHud;
        hudEl.textContent = nextHud;
      }
    }

    state.renderedItems = hitItems;
    state.needsRedraw = false;
  }

  let lastIdleDrawTs = 0;

  function startLoop() {
    if (state.rafId) return;
    const tick = (nowTs) => {
      const pane = document.getElementById('sub-cal-cielo');
      if (!pane || !pane.classList.contains('active') || pane.classList.contains('hidden')) {
        state.rafId = null;
        if (state.gyroActive) {
          stopGyroSensors();
          document.getElementById('btnStarMapGyro')?.classList.remove('is-active');
          document.getElementById('starMapOffsetWrap')?.classList.add('hidden');
        }
        return;
      }
      const gyroMoved =
        state.gyroActive &&
        (Math.abs(((state.targetAz + state.compassOffset - state.viewAz + 540) % 360) - 180) > 0.35 ||
          Math.abs(state.targetAlt - state.viewAlt) > 0.35);
      const isMoving =
        state.needsRedraw ||
        gyroMoved ||
        Math.abs(state.velAz) > 0.01 ||
        Math.abs(state.velAlt) > 0.01 ||
        Math.abs(state.targetZoom - state.zoom) > 0.002;
      // In modalità Punta su smartphone limita a ~30fps per zero lag e batteria fresca
      const minFrameGap = state.gyroActive && window.innerWidth <= 900 ? 32 : 0;
      if ((isMoving && (nowTs - lastIdleDrawTs) >= minFrameGap) || (nowTs - lastIdleDrawTs) > 5000) {
        lastIdleDrawTs = nowTs;
        drawSky(nowTs);
      }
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
    const sheet = document.getElementById('starMapDetailBox');
    if (!sheet) return;
    if (!item) {
      sheet.classList.add('hidden');
      sheet.innerHTML = '';
      return;
    }
    const prof = getActiveProfileSafe();
    const reading = buildGrandMasterReading(item, prof);
    sheet.classList.remove('hidden');
    sheet.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.35rem;">
        <div>
          <span class="m3-overline" style="font-size:0.65rem;">${reading.kicker}</span>
          <h3 style="margin:0.1rem 0 0;font-size:1.02rem;">${item.name}</h3>
        </div>
        <button type="button" class="m3-icon-btn" id="btnCloseStarDetail" aria-label="Chiudi" style="width:30px;height:30px;">✕</button>
      </div>
      <div style="font-size:0.75rem;opacity:0.78;margin-bottom:0.45rem;">AZ ${Math.round(item.az)}° • ALT ${Math.round(item.alt)}° (${item.alt >= 0 ? "sopra" : "sotto"} l'orizzonte)</div>
      <p class="m3-helper-text" style="margin:0 0 0.45rem;color:#e2e8f0;line-height:1.45;">${reading.body}</p>
      <p class="m3-helper-text" style="margin:0 0 0.65rem;color:var(--glitch-cyan,#00f0ff);font-weight:600;">${reading.advice}</p>
      <div class="bar-btns">
        <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnStarMapSpeak">🔊 Ascolta Gran Maestro</button>
      </div>
    `;
    document.getElementById('btnCloseStarDetail')?.addEventListener('click', () => showSelectedInfo(null));
    document.getElementById('btnStarMapSpeak')?.addEventListener('click', (e) => {
      if (global.NescBridge?.speak) {
        global.NescBridge.speak(`${item.name}. ${reading.body} ${reading.advice}`, e.currentTarget);
      }
    });
    state.needsRedraw = true;
    drawSky();
    const stage = document.getElementById('starMapStage');
    if (stage?.dataset.full !== '1') {
      setTimeout(() => {
        const rect = sheet.getBoundingClientRect();
        const safeBottom = window.innerHeight - 92;
        if (rect.bottom > safeBottom) {
          window.scrollBy({ top: rect.bottom - safeBottom, behavior: 'smooth' });
        }
      }, 40);
    }
  }

  let hasAbsoluteOrientation = false;
  let gyroNeedsSnap = false;
  let absSensor = null;
  let gyroModeLabel = '';

  function applyGyroTarget(az, alt, modeTag) {
    state.targetAz = az;
    state.targetAlt = alt;
    if (gyroNeedsSnap) {
      gyroNeedsSnap = false;
      state.viewAz = normDeg(az + state.compassOffset);
      state.viewAlt = alt;
      state.needsRedraw = true;
    }
    if (modeTag && gyroModeLabel !== modeTag) {
      gyroModeLabel = modeTag;
      const btn = document.getElementById('btnStarMapGyro');
      if (btn) btn.title = modeTag;
      const statusEl = document.getElementById('starMapGyroModeTag');
      if (statusEl) statusEl.textContent = modeTag;
    }
  }

  // Matrice di rotazione 3D W3C (fallback quando AbsoluteOrientationSensor non è disponibile)
  function handleOrientation(ev) {
    if (!state.gyroActive || absSensor) return;
    const isAbsEvent = ev.type === 'deviceorientationabsolute' || ev.absolute === true || ev.webkitCompassHeading != null;
    if (isAbsEvent) {
      hasAbsoluteOrientation = true;
    } else if (hasAbsoluteOrientation) {
      return;
    }
    if (typeof ev.alpha !== 'number' || typeof ev.beta !== 'number' || typeof ev.gamma !== 'number') return;

    const a = (ev.webkitCompassHeading != null ? (360 - ev.webkitCompassHeading) : ev.alpha) * RAD;
    const b = ev.beta * RAD;
    const g = ev.gamma * RAD;

    const cA = Math.cos(a), sA = Math.sin(a);
    const cB = Math.cos(b), sB = Math.sin(b);
    const cG = Math.cos(g), sG = Math.sin(g);

    // Vettore fotocamera posteriore [0, 0, -1] nel sistema mondo W3C [Est, Nord, Zenit]
    const vx = -cA * sG - sA * sB * cG;
    const vy = -sA * sG + cA * sB * cG;
    const vz = -cB * cG;

    const az = normDeg(Math.atan2(vx, vy) * DEG);
    const alt = Math.max(-25, Math.min(88, Math.asin(Math.max(-1, Math.min(1, vz))) * DEG));
    applyGyroTarget(az, alt, isAbsEvent ? 'Nord Reale (Bussola)' : 'Giroscopio Relativo (calibra Nord)');
  }

  function stopGyroSensors() {
    state.gyroActive = false;
    hasAbsoluteOrientation = false;
    gyroNeedsSnap = false;
    gyroModeLabel = '';
    if (absSensor) {
      try { absSensor.stop(); } catch (_) {}
      absSensor = null;
    }
    window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
    window.removeEventListener('deviceorientation', handleOrientation, true);
  }

  async function toggleGyro(btn) {
    if (state.gyroActive) {
      stopGyroSensors();
      if (btn) btn.classList.remove('is-active');
      document.getElementById('starMapOffsetWrap')?.classList.add('hidden');
      return;
    }
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          global.NescBridge?.toast?.('Permesso sensori negato.', 'err');
          return;
        }
      }
    } catch (_) {}

    hasAbsoluteOrientation = false;
    gyroNeedsSnap = true;
    gyroModeLabel = '';
    state.gyroActive = true;
    if (btn) btn.classList.add('is-active');
    document.getElementById('starMapOffsetWrap')?.classList.remove('hidden');

    // 1. Prova AbsoluteOrientationSensor (quaternione 3D senza flip di Eulero, 30Hz per zero lag su smartphone)
    if (typeof global.AbsoluteOrientationSensor === 'function') {
      try {
        const sensor = new global.AbsoluteOrientationSensor({ frequency: 30, referenceFrame: 'device' });
        let sensorWorked = false;
        sensor.addEventListener('reading', () => {
          if (!state.gyroActive || !sensor.quaternion) return;
          if (!sensorWorked) {
            sensorWorked = true;
            global.NescBridge?.toast?.('Bussola 3D attiva (Nord Reale).', 'ok');
          }
          const [qx, qy, qz, qw] = sensor.quaternion;
          const vx = -2 * (qx * qz + qw * qy);
          const vy = -2 * (qy * qz - qw * qx);
          const vz = 2 * (qx * qx + qy * qy) - 1;
          const az = normDeg(Math.atan2(vx, vy) * DEG);
          const alt = Math.max(-25, Math.min(88, Math.asin(Math.max(-1, Math.min(1, vz))) * DEG));
          applyGyroTarget(az, alt, 'Nord Reale (Sensore 3D)');
        });
        sensor.addEventListener('error', () => {
          if (absSensor === sensor) {
            try { sensor.stop(); } catch (_) {}
            absSensor = null;
            window.addEventListener('deviceorientationabsolute', handleOrientation, true);
            window.addEventListener('deviceorientation', handleOrientation, true);
          }
        });
        sensor.start();
        absSensor = sensor;
        setTimeout(() => {
          if (state.gyroActive && absSensor === sensor && !sensorWorked) {
            try { sensor.stop(); } catch (_) {}
            absSensor = null;
            window.addEventListener('deviceorientationabsolute', handleOrientation, true);
            window.addEventListener('deviceorientation', handleOrientation, true);
          }
        }, 1200);
        return;
      } catch (_) {
        absSensor = null;
      }
    }

    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    setTimeout(() => {
      if (state.gyroActive && !hasAbsoluteOrientation) {
        global.NescBridge?.toast?.('Sensore magnetico non rilevato: usa il cursore Calibra Nord.', 'ok');
      }
    }, 1000);
  }

  async function detectGpsLocation(silent = false) {
    const badge = document.getElementById('starMapLocBadge');
    if (badge) badge.textContent = 'GPS...';
    const capGeo = global.Capacitor?.Plugins?.Geolocation;
    const applyCoords = (coords) => {
      saveLocation(coords.latitude, coords.longitude, 'GPS Live', 'gps');
      astroCache.ts = 0;
      drawSky();
      if (!silent) {
        global.NescBridge?.toast?.(`GPS acquisito: ${coords.latitude.toFixed(3)}°, ${coords.longitude.toFixed(3)}°`, 'ok');
      }
    };

    try {
      if (capGeo && typeof capGeo.getCurrentPosition === 'function') {
        if (typeof capGeo.requestPermissions === 'function') await capGeo.requestPermissions();
        let pos = null;
        try {
          pos = await capGeo.getCurrentPosition({ enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 });
        } catch (_) {
          pos = await capGeo.getCurrentPosition({ enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
        }
        if (pos?.coords) {
          applyCoords(pos.coords);
          return true;
        }
      }
      if ('geolocation' in navigator) {
        const getNavPos = (highAcc, timeoutMs, maxAgeMs) => new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: highAcc,
            timeout: timeoutMs,
            maximumAge: maxAgeMs
          });
        });
        let pos = null;
        try {
          pos = await getNavPos(true, 6000, 60000);
        } catch (_) {
          pos = await getNavPos(false, 8000, 300000);
        }
        if (pos?.coords) {
          applyCoords(pos.coords);
          return true;
        }
      }
    } catch (err) {
      if (!silent) {
        const msg = err?.code === 1
          ? 'Permesso GPS negato: seleziona la città manualmente.'
          : 'GPS non disponibile al chiuso: usa il selettore città.';
        global.NescBridge?.toast?.(msg, 'err');
      }
    }
    updateLocationBadge();
    return false;
  }

  function focusObjectByQuery(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return false;
    const astro = getCachedAstroPositions();
    const ensureFilterVisible = (needed) => {
      if (state.filter !== 'all' && state.filter !== needed) {
        state.filter = 'all';
        document.querySelectorAll('[data-starmap-filter]').forEach((b) => b.classList.toggle('active', b.dataset.starmapFilter === 'all'));
      }
    };

    for (const p of astro.planets) {
      if (p.meta.name.toLowerCase().includes(q) || p.pKey.toLowerCase().includes(q)) {
        ensureFilterVisible('planets');
        state.velAz = 0; state.velAlt = 0;
        state.viewAz = p.az;
        state.viewAlt = Math.max(-5, p.alt);
        showSelectedInfo({ kind: 'planet', id: p.pKey, name: p.meta.name, az: p.az, alt: p.alt });
        return true;
      }
    }
    for (const st of astro.stars) {
      if (st.name.toLowerCase().includes(q) || st.con.toLowerCase().includes(q)) {
        ensureFilterVisible('zodiac');
        state.velAz = 0; state.velAlt = 0;
        state.viewAz = st.az;
        state.viewAlt = Math.max(-5, st.alt);
        showSelectedInfo({ kind: 'star', id: st.id, name: st.name, con: st.con, az: st.az, alt: st.alt });
        return true;
      }
    }
    for (const ds of astro.deepSky) {
      if (ds.name.toLowerCase().includes(q) || ds.id.toLowerCase().includes(q)) {
        ensureFilterVisible('zodiac');
        state.velAz = 0; state.velAlt = 0;
        state.viewAz = ds.az;
        state.viewAlt = Math.max(-5, ds.alt);
        showSelectedInfo({ kind: 'deepsky', id: ds.id, name: ds.name, az: ds.az, alt: ds.alt, desc: ds.desc });
        return true;
      }
    }
    for (const p of astro.pillars) {
      if (p.subLabel.toLowerCase().includes(q) || p.shortLabel.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)) {
        ensureFilterVisible('pillars');
        state.velAz = 0; state.velAlt = 0;
        state.viewAz = p.az;
        state.viewAlt = p.alt;
        showSelectedInfo(p);
        return true;
      }
    }
    global.NescBridge?.toast?.(`Nessun astro trovato per "${query}".`, 'err');
    return false;
  }

  function ensurePane() {
    const pane = document.getElementById('sub-cal-cielo');
    const menu = document.getElementById('menu-calendario');
    const target = pane || (() => {
      if (!menu) return null;
      const el = document.createElement('div');
      el.className = 'sub-pane hidden';
      el.id = 'sub-cal-cielo';
      menu.appendChild(el);
      return el;
    })();
    if (!target || target.dataset.hudBuilt === '1') return;
    target.dataset.hudBuilt = '1';
    target.style.paddingBottom = '5rem';
    target.innerHTML = `
      <div id="starMapStage" style="position:relative;width:100%;height:min(54vh,450px);min-height:340px;border-radius:18px;overflow:hidden;border:1px solid rgba(0,240,255,0.28);background:#000000;touch-action:none;">
        <canvas id="starMapCanvas" style="position:relative;display:block;width:100%;height:100%;cursor:grab;background:#000000;will-change:transform;"></canvas>

        <!-- HUD Top Left: Bussola + Città -->
        <div style="position:absolute;top:10px;left:10px;display:flex;align-items:center;gap:6px;pointer-events:auto;">
          <svg viewBox="0 0 36 36" width="34" height="34" style="background:rgba(8,12,24,0.82);border-radius:50%;border:1px solid rgba(0,240,255,0.35);">
            <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
            <text x="18" y="8" text-anchor="middle" fill="#ff4d6d" font-size="6.5" font-weight="700">N</text>
            <g id="starMapCompassNeedle" style="transform-origin:18px 18px;">
              <polygon points="18,7 20.5,18 15.5,18" fill="#ff4d6d"/>
              <polygon points="18,29 20.5,18 15.5,18" fill="#cbd5e1"/>
            </g>
          </svg>
          <button type="button" id="starMapLocBadge" class="m3-badge-tonal" style="background:rgba(8,12,24,0.9);cursor:pointer;border:1px solid rgba(255,255,255,0.14);backdrop-filter:none;">Roma</button>
        </div>

        <!-- HUD Top Right: Modalità + Fullscreen -->
        <div style="position:absolute;top:10px;right:10px;display:flex;align-items:center;gap:4px;pointer-events:auto;flex-wrap:wrap;justify-content:flex-end;">
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm is-active" data-starmap-mode="cross" style="min-height:28px;padding:3px 9px;font-size:0.72rem;backdrop-filter:none;">Incrocio</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-starmap-mode="natal" style="min-height:28px;padding:3px 9px;font-size:0.72rem;background:rgba(8,12,24,0.85);backdrop-filter:none;">Natale</button>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-starmap-mode="today" style="min-height:28px;padding:3px 9px;font-size:0.72rem;background:rgba(8,12,24,0.85);backdrop-filter:none;">Oggi</button>
          <button type="button" id="btnStarMapFull" class="m3-icon-btn" title="Schermo intero" aria-label="Schermo intero" style="width:30px;height:30px;background:rgba(8,12,24,0.88);backdrop-filter:none;">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          </button>
        </div>

        <!-- HUD Coords & Time-Travel -->
        <div style="position:absolute;top:48px;right:10px;display:flex;align-items:center;gap:4px;pointer-events:auto;transform:translateZ(0);contain:layout style;">
          <button type="button" id="btnStarTimeBack" style="background:rgba(8,12,24,0.82);border:1px solid rgba(255,255,255,0.14);color:#e2e8f0;border-radius:8px;padding:2px 7px;font-size:0.7rem;cursor:pointer;">-1h</button>
          <span id="starMapHudCoords" style="font:600 10px Roboto Mono,monospace;font-variant-numeric:tabular-nums;min-width:152px;text-align:center;color:rgba(234,246,255,0.85);background:rgba(8,12,24,0.78);padding:3px 7px;border-radius:8px;"></span>
          <button type="button" id="btnStarTimeFwd" style="background:rgba(8,12,24,0.82);border:1px solid rgba(255,255,255,0.14);color:#e2e8f0;border-radius:8px;padding:2px 7px;font-size:0.7rem;cursor:pointer;">+1h</button>
        </div>

        <!-- Floating Search / City Popover -->
        <div id="starMapToolBar" class="hidden" style="position:absolute;top:84px;left:10px;right:10px;background:rgba(10,14,26,0.95);border:1px solid rgba(0,240,255,0.35);border-radius:12px;padding:8px;display:flex;gap:6px;flex-wrap:wrap;z-index:5;">
          <input type="search" id="inputStarSearch" class="m3-input" placeholder="Trova stella, pianeta, pilastro (es. Giove, Sirio, Anima)..." style="flex:1;min-width:150px;min-height:34px;font-size:0.8rem;" />
          <select id="starMapCitySelect" class="m3-input" style="width:auto;min-width:110px;min-height:34px;font-size:0.8rem;appearance:none;-webkit-appearance:none;padding-right:26px;" aria-label="Città"></select>
        </div>

        <!-- Floating Compass Offset (solo quando Punta il Cielo attivo) -->
        <div id="starMapOffsetWrap" class="hidden" style="position:absolute;bottom:86px;left:10px;right:10px;background:rgba(10,14,26,0.92);border:1px solid rgba(0,240,255,0.22);border-radius:10px;padding:6px 10px;display:flex;flex-direction:column;gap:4px;z-index:4;transform:translateZ(0);">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.68rem;opacity:0.86;">
            <span id="starMapGyroModeTag">In attesa sensori...</span>
            <span id="starMapOffsetVal" style="font-family:Roboto Mono,monospace;color:var(--glitch-cyan,#00f0ff);">+0°</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:0.72rem;white-space:nowrap;">Calibra Nord</span>
            <input type="range" id="starMapCompassOffset" min="-180" max="180" step="1" value="0" style="flex:1;" />
          </div>
        </div>

        <!-- HUD Bottom: 2 righe pulite senza sovrapposizioni -->
        <div style="position:absolute;bottom:8px;left:8px;right:8px;display:flex;flex-direction:column;gap:6px;pointer-events:auto;z-index:3;transform:translateZ(0);contain:layout style;">
          <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="nesc-filter-pill active" data-starmap-filter="all" style="font-size:0.7rem;padding:4px 9px;backdrop-filter:none;">Tutto</button>
            <button type="button" class="nesc-filter-pill" data-starmap-filter="pillars" style="font-size:0.7rem;padding:4px 9px;backdrop-filter:none;">Numeri</button>
            <button type="button" class="nesc-filter-pill" data-starmap-filter="planets" style="font-size:0.7rem;padding:4px 9px;backdrop-filter:none;">Pianeti</button>
            <button type="button" class="nesc-filter-pill" data-starmap-filter="zodiac" style="font-size:0.7rem;padding:4px 9px;backdrop-filter:none;">Stelle</button>
          </div>
          <div style="display:flex;gap:5px;justify-content:center;overflow-x:auto;padding-bottom:1px;">
            <button type="button" id="btnStarMapSearch" class="m3-btn m3-btn-outlined m3-btn-sm" style="min-height:30px;padding:3px 9px;font-size:0.72rem;background:rgba(8,12,24,0.88);white-space:nowrap;display:inline-flex;align-items:center;gap:4px;backdrop-filter:none;"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span>Cerca</span></button>
            <button type="button" id="btnStarMapNight" class="m3-btn m3-btn-outlined m3-btn-sm" style="min-height:30px;padding:3px 9px;font-size:0.72rem;background:rgba(8,12,24,0.88);white-space:nowrap;display:inline-flex;align-items:center;gap:4px;backdrop-filter:none;"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><span>Notte</span></button>
            <button type="button" id="btnStarMapGps" class="m3-btn m3-btn-outlined m3-btn-sm" style="min-height:30px;padding:3px 9px;font-size:0.72rem;background:rgba(8,12,24,0.88);white-space:nowrap;display:inline-flex;align-items:center;gap:4px;backdrop-filter:none;"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg><span>GPS</span></button>
            <button type="button" id="btnStarMapCenter" class="m3-btn m3-btn-outlined m3-btn-sm" style="min-height:30px;padding:3px 9px;font-size:0.72rem;background:rgba(8,12,24,0.88);white-space:nowrap;display:inline-flex;align-items:center;gap:4px;backdrop-filter:none;"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg><span>Centra</span></button>
            <button type="button" id="btnStarMapGyro" class="m3-btn m3-btn-filled m3-btn-sm" style="min-height:30px;padding:3px 10px;font-size:0.72rem;white-space:nowrap;display:inline-flex;align-items:center;gap:4px;backdrop-filter:none;"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15,9 13,13 9,15 11,11" fill="currentColor" stroke="none"/></svg><span>Punta</span></button>
          </div>
        </div>
      </div>

      <!-- Scheda Gran Maestro (appare solo al tocco) -->
      <div id="starMapDetailBox" class="m3-card hidden" style="margin-top:0.65rem;margin-bottom:1.25rem;padding:0.9rem 1rem;"></div>
    `;
  }

  function init() {
    ensurePane();
    if (state.inited) {
      syncCanvasSize();
      drawSky();
      startLoop();
      return;
    }
    state.inited = true;
    const prefs = global.NescBridge?.getAppPrefs?.() || {};
    if (prefs.starMapMode) {
      state.mode = prefs.starMapMode;
      document.querySelectorAll('[data-starmap-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.starmapMode === state.mode));
    }
    if (prefs.starMapNight) {
      state.nightMode = true;
      document.getElementById('btnStarMapNight')?.classList.add('is-active');
    }
    loadSavedLocation();
    updateLocationBadge();
    if (state.source === 'preset') {
      detectGpsLocation(true);
    }

    const citySel = document.getElementById('starMapCitySelect');
    if (citySel) {
      citySel.innerHTML = CITY_PRESETS.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
      const matched = CITY_PRESETS.find((c) => c.name === state.cityLabel);
      if (matched) citySel.value = matched.id;
      citySel.addEventListener('change', (e) => {
        const found = CITY_PRESETS.find((c) => c.id === e.target.value);
        if (found) { saveLocation(found.lat, found.lon, found.name, 'preset'); drawSky(); }
      });
    }

    const toggleToolBar = () => document.getElementById('starMapToolBar')?.classList.toggle('hidden');
    document.getElementById('btnStarMapSearch')?.addEventListener('click', toggleToolBar);
    document.getElementById('starMapLocBadge')?.addEventListener('click', toggleToolBar);
    document.getElementById('inputStarSearch')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (focusObjectByQuery(e.target.value)) {
          document.getElementById('starMapToolBar')?.classList.add('hidden');
        }
      }
    });

    document.getElementById('btnStarMapNight')?.addEventListener('click', (e) => {
      state.nightMode = !state.nightMode;
      e.currentTarget.classList.toggle('is-active', state.nightMode);
      drawSky();
    });
    document.getElementById('btnStarTimeBack')?.addEventListener('click', () => { state.hourOffset -= 1; drawSky(); });
    document.getElementById('btnStarTimeFwd')?.addEventListener('click', () => { state.hourOffset += 1; drawSky(); });

    document.getElementById('btnStarMapFull')?.addEventListener('click', () => {
      const stage = document.getElementById('starMapStage');
      const pane = document.getElementById('sub-cal-cielo');
      const btn = document.getElementById('btnStarMapFull');
      if (!stage || !pane) return;
      const isFull = stage.dataset.full === '1';
      if (!isFull) {
        stage.dataset.full = '1';
        document.body.appendChild(stage);
        stage.style.position = 'fixed';
        stage.style.inset = '0';
        stage.style.width = '100vw';
        stage.style.height = '100dvh';
        stage.style.zIndex = '9999';
        stage.style.borderRadius = '0';
        if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
      } else {
        stage.dataset.full = '0';
        const detail = document.getElementById('starMapDetailBox');
        if (detail && detail.parentElement === pane) pane.insertBefore(stage, detail);
        else pane.appendChild(stage);
        stage.style.position = 'relative';
        stage.style.inset = '';
        stage.style.width = '100%';
        stage.style.height = 'min(54vh,450px)';
        stage.style.zIndex = '';
        stage.style.borderRadius = '18px';
        if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
      }
      syncCanvasSize();
      drawSky();
    });

    document.getElementById('btnStarMapGps')?.addEventListener('click', () => detectGpsLocation(false));
    document.getElementById('btnStarMapGyro')?.addEventListener('click', (e) => toggleGyro(e.currentTarget));
    document.getElementById('btnStarMapCenter')?.addEventListener('click', () => {
      state.viewAz = 180;
      state.viewAlt = 36;
      state.velAz = 0;
      state.velAlt = 0;
      state.targetZoom = 0.65;
      state.hourOffset = 0;
      state.needsRedraw = true;
      drawSky();
    });
    const offsetInp = document.getElementById('starMapCompassOffset');
    const offsetVal = document.getElementById('starMapOffsetVal');
    if (offsetInp) {
      offsetInp.value = String(state.compassOffset || 0);
      if (offsetVal) offsetVal.textContent = `${state.compassOffset >= 0 ? '+' : ''}${state.compassOffset}°`;
      offsetInp.addEventListener('input', (e) => {
        state.compassOffset = parseInt(e.target.value, 10) || 0;
        if (offsetVal) offsetVal.textContent = `${state.compassOffset >= 0 ? '+' : ''}${state.compassOffset}°`;
        try { localStorage.setItem(STORAGE_COMPASS_OFFSET_KEY, String(state.compassOffset)); } catch (_) {}
        state.needsRedraw = true;
      });
    }

    document.querySelectorAll('[data-starmap-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.starmapMode || 'cross';
        document.querySelectorAll('[data-starmap-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawSky();
      });
    });

    document.querySelectorAll('[data-starmap-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.starmapFilter || 'all';
        document.querySelectorAll('[data-starmap-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        drawSky();
      });
    });

    const canvas = document.getElementById('starMapCanvas');
    if (canvas) {
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(() => syncCanvasSize()).observe(canvas);
      }
      window.addEventListener('resize', syncCanvasSize);
      canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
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
        state.viewAlt = Math.max(-85, Math.min(89, state.viewAlt + state.velAlt));
        state.lastX = x;
        state.lastY = y;
        state.needsRedraw = true;
      };
      const endDrag = (x, y) => {
        const wasClick = state.isDragging && !state.dragMoved;
        state.isDragging = false;
        if (wasClick) {
          const rect = canvas.getBoundingClientRect();
          const cx = x - rect.left;
          const cy = y - rect.top;
          let best = null;
          let bestDist = 28;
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
        if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2 && pinchStartDist > 0) {
          const [p1, p2] = [...pointers.values()];
          const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          state.targetZoom = Math.max(0.65, Math.min(2.6, pinchStartZoom * (dist / pinchStartDist)));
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
        state.targetZoom = Math.max(0.65, Math.min(2.6, state.targetZoom * (e.deltaY < 0 ? 1.12 : 0.89)));
        state.needsRedraw = true;
      }, { passive: false });
    }

    showSelectedInfo(null);
    syncCanvasSize();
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
