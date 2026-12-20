/* ==========================================================================
   NESC // MAZZO CYBERPUNK COMPLETO (78 CARTE) — ICONOGRAFIA RIDER-WAITE-SMITH
   Ogni Arcano Maggiore riprende i simboli tradizionali RWS (colonne B/J,
   lemniscata, Tau, leone, sfingi, torri, stella a 8 punte...). Gli Arcani
   Minori rispettano numero e disposizione dei semi, con la mano dalla nube
   per gli Assi e le figure di corte (Fante, Cavaliere, Regina, Re).
   Stile: line-art al neon, cornice HUD smussata, scanline e titolo glitch.
   ========================================================================== */

(function (global) {
  'use strict';

  const ROMAN = [
    '0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
    'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'
  ];

  // Palette neon
  const N = {
    c: '#00f0ff', p: '#ff2bd6', g: '#ffc857', v: '#b9a3ff', w: '#eaf6ff',
    gr: '#39ff88', r: '#ff3b5c', o: '#ff8a3d', d: '#06060d'
  };

  const SUIT_COLOR = { Bastoni: N.o, Coppe: N.c, Spade: N.v, Denari: N.g };
  const SUIT_ACCENT = { Bastoni: N.p, Coppe: N.p, Spade: N.c, Denari: N.gr };
  const ELEMENT_GLYPH = { Fuoco: '△', Acqua: '▽', Aria: '⟁', Terra: '▿' };

  /* ---------- Primitive SVG ---------- */
  const ln = (x1, y1, x2, y2, c, w = 1.6, ex = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
  const ci = (cx, cy, r, c, w = 1.6, fill = 'none', ex = '') =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${ex}/>`;
  const el = (cx, cy, rx, ry, c, w = 1.6, fill = 'none', ex = '') =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${ex}/>`;
  const pa = (d, c, w = 1.6, fill = 'none', ex = '') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
  const po = (pts, c, w = 1.6, fill = 'none', ex = '') =>
    `<polygon points="${pts}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round" ${ex}/>`;
  const rc = (x, y, w, h, c, sw = 1.6, fill = 'none', ex = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" stroke-width="${sw}" fill="${fill}" ${ex}/>`;
  const tx = (x, y, t, c, size = 9, ex = '') =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-family="Roboto Mono, monospace" font-weight="700" ${ex}>${t}</text>`;
  const fillA = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };

  function starPts(cx, cy, rOut, rIn, points, rot = -90) {
    const out = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const a = ((rot + (i * 180) / points) * Math.PI) / 180;
      out.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return out.join(' ');
  }
  const star = (cx, cy, rO, rI, n, c, w = 1.4, fill = 'none', rot = -90) => po(starPts(cx, cy, rO, rI, n, rot), c, w, fill);

  // Figura stilizzata: testa + veste trapezoidale
  function fig(x, y, s, c, o = {}) {
    const r = 8.5 * s;
    const top = y + r + 1.5 * s;
    const h = (o.h || 56) * s;
    const w = (o.w || 34) * s;
    return (
      po(`${x - w * 0.3},${top} ${x + w * 0.3},${top} ${x + w / 2},${top + h} ${x - w / 2},${top + h}`, c, 1.5, fillA(c, 0.1)) +
      ci(x, y, r, c, 1.5, N.d)
    );
  }

  function crown(x, y, c, wd = 22) {
    const h = wd / 2;
    return po(`${x - h},${y} ${x - h + 3},${y - 8} ${x - h / 3},${y - 3} ${x},${y - 10} ${x + h / 3},${y - 3} ${x + h - 3},${y - 8} ${x + h},${y}`, c, 1.4, fillA(c, 0.2));
  }

  function lemniscate(cx, cy, s, c, w = 1.8) {
    const k = 12 * s;
    return pa(`M${cx - k} ${cy} C${cx - k} ${cy - 9 * s} ${cx} ${cy - 9 * s} ${cx} ${cy} C${cx} ${cy + 9 * s} ${cx + k} ${cy + 9 * s} ${cx + k} ${cy} C${cx + k} ${cy - 9 * s} ${cx} ${cy - 9 * s} ${cx} ${cy} C${cx} ${cy + 9 * s} ${cx - k} ${cy + 9 * s} ${cx - k} ${cy} Z`, c, w);
  }

  function floor(c, y0 = 226) {
    let s = '';
    [0, 6, 13, 20].forEach((d, i) => { s += ln(16, y0 + d, 184, y0 + d, c, 0.7, `opacity="${(0.55 - i * 0.1).toFixed(2)}"`); });
    [-90, -45, 0, 45, 90].forEach((dx) => { s += ln(100 + dx * 0.3, y0, 100 + dx, y0 + 20, c, 0.7, 'opacity="0.35"'); });
    return s;
  }

  function sparks(c, pts) {
    return pts.map(([x, y, r = 1.4]) => ci(x, y, r, c, 0, c)).join('');
  }

  function waves(y, x1, x2, c, amp = 3, w = 1.2) {
    let d = `M${x1} ${y}`;
    for (let x = x1; x < x2; x += 12) d += ` q3 ${-amp} 6 0 q3 ${amp} 6 0`;
    return pa(d, c, w);
  }

  function cloud(x, y, s, c) {
    return pa(`M${x} ${y} q${-6 * s} ${-12 * s} ${7 * s} ${-15 * s} q${3 * s} ${-12 * s} ${17 * s} ${-8 * s} q${10 * s} ${-7 * s} ${18 * s} ${3 * s} q${12 * s} ${1 * s} ${10 * s} ${13 * s} q${6 * s} ${9 * s} ${-5 * s} ${12 * s} Z`, c, 1.4, fillA(c, 0.08));
  }

  function creatures(c) {
    // Angelo, Aquila, Toro, Leone (Tetramorfo) negli angoli — Ruota e Mondo
    return (
      ci(32, 64, 8, c, 1.2, fillA(c, 0.08)) + pa('M24 62 q-6 -6 -2 -10 M40 62 q6 -6 2 -10', c, 1.1) +
      ci(168, 64, 8, c, 1.2, fillA(c, 0.08)) + pa('M162 62 L168 70 L174 62', c, 1.2) +
      ci(32, 230, 8, c, 1.2, fillA(c, 0.08)) + pa('M26 226 q-2 -6 2 -8 M38 226 q2 -6 -2 -8', c, 1.2) +
      ci(168, 230, 8, c, 1.2, fillA(c, 0.08)) + star(168, 230, 11, 7, 8, c, 0.9)
    );
  }

  /* ---------- Simboli dei semi (centrati, altezza ~60) ---------- */
  function suitSymbol(suit, x, y, s = 1, rot = 0) {
    const c = SUIT_COLOR[suit];
    const a = SUIT_ACCENT[suit];
    const ve = 'vector-effect="non-scaling-stroke"';
    let g = '';
    if (suit === 'Bastoni') {
      g =
        `<line x1="-9" y1="28" x2="9" y2="-28" stroke="${c}" stroke-width="2.6" stroke-linecap="round" ${ve}/>` +
        `<ellipse cx="-2" cy="4" rx="4" ry="2" fill="${a}" opacity="0.85" transform="rotate(-30 -2 4)"/>` +
        `<ellipse cx="5" cy="-12" rx="4" ry="2" fill="${N.gr}" opacity="0.85" transform="rotate(30 5 -12)"/>` +
        `<circle cx="9" cy="-29" r="2.6" fill="${c}"/>`;
    } else if (suit === 'Coppe') {
      g =
        `<path d="M-16 -24 H16 Q16 2 0 6 Q-16 2 -16 -24 Z" stroke="${c}" stroke-width="2" fill="${fillA(c, 0.14)}" ${ve}/>` +
        `<path d="M-12 -18 Q0 -14 12 -18" stroke="${a}" stroke-width="1.2" fill="none" ${ve}/>` +
        `<line x1="0" y1="6" x2="0" y2="22" stroke="${c}" stroke-width="2" ${ve}/>` +
        `<line x1="-11" y1="24" x2="11" y2="24" stroke="${c}" stroke-width="2.2" stroke-linecap="round" ${ve}/>`;
    } else if (suit === 'Spade') {
      g =
        `<polygon points="0,-31 4.5,-22 4.5,14 -4.5,14 -4.5,-22" stroke="${c}" stroke-width="1.8" fill="${fillA(c, 0.12)}" ${ve}/>` +
        `<line x1="0" y1="-24" x2="0" y2="10" stroke="${a}" stroke-width="0.9" ${ve}/>` +
        `<line x1="-13" y1="15" x2="13" y2="15" stroke="${N.g}" stroke-width="2.4" stroke-linecap="round" ${ve}/>` +
        `<line x1="0" y1="15" x2="0" y2="25" stroke="${c}" stroke-width="2.4" ${ve}/>` +
        `<circle cx="0" cy="28" r="2.6" fill="${N.g}"/>`;
    } else {
      g =
        `<circle r="19" stroke="${c}" stroke-width="2" fill="${fillA(c, 0.12)}" ${ve}/>` +
        `<circle r="15" stroke="${a}" stroke-width="0.8" fill="none" ${ve}/>` +
        `<polygon points="${starPts(0, 0, 13, 5, 5)}" stroke="${c}" stroke-width="1.4" fill="none" ${ve}/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${g}</g>`;
  }

  /* ---------- I 22 ARCANI MAGGIORI (iconografia RWS) ---------- */
  const MAJOR_SCENES = {
    0: () => // IL MATTO: sole bianco, rupe, fagotto, rosa bianca, cane
      ci(150, 74, 15, N.g, 1.6, fillA(N.g, 0.15)) +
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r = (a * Math.PI) / 180;
        return ln(150 + 20 * Math.cos(r), 74 + 20 * Math.sin(r), 150 + 27 * Math.cos(r), 74 + 27 * Math.sin(r), N.g, 1.2);
      }).join('') +
      po('20,200 52,150 84,200', N.v, 1, fillA(N.v, 0.05)) +
      po('70,200 112,140 158,200', N.c, 1, fillA(N.c, 0.05)) +
      pa('M16 246 L16 206 L120 206 L134 226 L126 246', N.p, 1.8, fillA(N.p, 0.08)) +
      ln(140, 214, 184, 214, N.c, 1, 'opacity="0.7"') + ln(148, 226, 184, 226, N.p, 1, 'opacity="0.7"') + ln(138, 238, 170, 238, N.c, 0.8, 'stroke-dasharray="3 3"') +
      ln(102, 118, 62, 90, N.g, 2) + ci(58, 88, 9, N.p, 1.5, fillA(N.p, 0.18)) + ci(58, 88, 2, N.g, 0, N.g) +
      po('88,116 106,116 118,164 78,164', N.c, 1.5, fillA(N.c, 0.12)) +
      ci(96, 104, 9, N.w, 1.5, N.d) + pa('M90 96 Q82 82 92 76 Q96 86 95 95', N.r, 1.2, fillA(N.r, 0.6)) +
      ln(88, 164, 80, 204, N.w, 2.2) + ln(106, 164, 122, 200, N.g, 2.2) +
      ln(110, 128, 130, 134, N.w, 1.5) + ci(134, 132, 4, N.w, 1.2, '#fff') + ln(134, 136, 134, 144, N.gr, 1.2) +
      pa('M48 204 L54 190 L64 192 L68 184 L72 190 L68 204', N.w, 1.3, fillA(N.w, 0.15)),

    1: () => // IL BAGATTO: lemniscata, bacchetta alzata, dito a terra, tavolo con 4 semi, rose e gigli
      sparks(N.r, [[28, 60, 3], [40, 54, 2.5], [160, 56, 3], [172, 62, 2.5]]) + sparks(N.w, [[34, 66, 2], [166, 68, 2]]) +
      lemniscate(100, 72, 1, N.g) +
      fig(100, 94, 1, N.w, { h: 74, w: 40 }) +
      ln(108, 114, 128, 92, N.w, 2) + ln(128, 100, 132, 66, N.c, 2.4) + ci(132, 64, 3, N.c, 0, N.c) +
      ln(92, 116, 72, 150, N.w, 2) + ln(72, 150, 70, 160, N.c, 1.4, 'stroke-dasharray="2 2"') +
      pa('M24 176 H176 V186 H24 Z', N.g, 1.5, fillA(N.g, 0.08)) + ln(34, 186, 34, 228, N.g, 1.4) + ln(166, 186, 166, 228, N.g, 1.4) +
      suitSymbol('Coppe', 46, 164, 0.33) + suitSymbol('Denari', 78, 166, 0.36) + suitSymbol('Spade', 122, 168, 0.3, 90) + suitSymbol('Bastoni', 154, 166, 0.3, 60) +
      floor(N.v, 230),

    2: () => // LA PAPESSA: colonne B e J, velo di melograni, corona lunare, rotolo TORA, falce di luna
      rc(36, 66, 18, 176, N.v, 1.5, N.d) + tx(45, 154, 'B', N.v, 11) +
      rc(146, 66, 18, 176, N.c, 1.5, fillA(N.w, 0.85)) + tx(155, 154, 'J', N.d, 11) +
      rc(56, 74, 88, 150, N.p, 1, 'none', 'opacity="0.45"') +
      sparks(fillA(N.p, 0.7), [[66, 90, 3], [134, 90, 3], [70, 120, 3], [130, 120, 3], [66, 150, 3], [134, 150, 3]]) +
      fig(100, 102, 1, N.c, { h: 100, w: 48 }) +
      pa('M90 92 Q86 80 92 74', N.w, 1.4) + pa('M110 92 Q114 80 108 74', N.w, 1.4) + ci(100, 82, 5, N.w, 1.3, fillA(N.w, 0.4)) +
      ln(100, 122, 100, 140, N.w, 1.5) + ln(93, 130, 107, 130, N.w, 1.5) +
      rc(82, 150, 26, 14, N.g, 1.3, fillA(N.g, 0.12), 'rx="3"') + tx(95, 160, 'TORA', N.g, 6) +
      pa('M78 216 A24 10 0 0 0 122 216 A24 6 0 0 1 78 216 Z', N.g, 1.4, fillA(N.g, 0.5)),

    3: () => // L'IMPERATRICE: corona di 12 stelle, scettro, scudo-cuore con Venere, grano, cascata
      Array.from({ length: 12 }, (_, i) => {
        const a = ((200 + i * 12.7) * Math.PI) / 180;
        return ci((100 + 22 * Math.cos(a)).toFixed(1), (96 + 22 * Math.sin(a)).toFixed(1), 1.8, N.g, 0, N.g);
      }).join('') +
      rc(68, 104, 64, 120, N.v, 1, fillA(N.v, 0.05), 'rx="10"') +
      fig(100, 98, 1, N.p, { h: 92, w: 46 }) +
      sparks(fillA(N.g, 0.8), [[92, 140], [106, 150], [96, 166], [110, 176], [88, 182]]) +
      ln(116, 120, 130, 82, N.g, 2) + ci(130, 80, 4, N.g, 1.3, fillA(N.g, 0.4)) +
      pa('M44 178 C34 166 46 156 54 166 C62 156 74 166 64 178 L54 192 Z', N.p, 1.4, fillA(N.p, 0.12)) +
      ci(54, 172, 4, N.w, 1) + ln(54, 176, 54, 184, N.w, 1) + ln(50, 180, 58, 180, N.w, 1) +
      [124, 133, 142, 151, 160, 169, 178].map((x) => ln(x, 246, x, 214, N.g, 1.1) + el(x, 211, 2, 4, N.g, 1, fillA(N.g, 0.5))).join('') +
      pa('M170 54 Q164 84 172 114 Q166 140 172 166', N.c, 1.2, 'none', 'stroke-dasharray="4 3"'),

    4: () => // L'IMPERATORE: trono di pietra con teste d'ariete, ankh, globo, montagne aride
      po('16,150 48,92 80,150', N.o, 1, fillA(N.o, 0.06)) + po('120,150 152,86 184,150', N.o, 1, fillA(N.o, 0.06)) +
      rc(54, 96, 92, 140, N.g, 1.6, N.d) +
      ci(60, 102, 7, N.g, 1.4) + ci(60, 102, 3, N.g, 1.2) + ci(140, 102, 7, N.g, 1.4) + ci(140, 102, 3, N.g, 1.2) +
      fig(100, 106, 1, N.r, { h: 92, w: 50 }) +
      crown(100, 96, N.g, 24) +
      pa('M92 118 L100 134 L108 118', N.w, 1.2) +
      ci(128, 112, 5, N.g, 1.6) + ln(128, 117, 128, 156, N.g, 2) + ln(121, 124, 135, 124, N.g, 2) +
      ci(72, 144, 7, N.g, 1.5, fillA(N.g, 0.2)) + ln(72, 137, 72, 130, N.g, 1.4) + ln(68, 133, 76, 133, N.g, 1.4) +
      floor(N.o, 236),

    5: () => // IL PAPA (IEROFANTE): tripla corona, croce papale, benedizione, chiavi incrociate, due accoliti
      rc(28, 70, 16, 170, N.v, 1.4, fillA(N.v, 0.08)) + rc(156, 70, 16, 170, N.v, 1.4, fillA(N.v, 0.08)) +
      fig(100, 106, 1, N.r, { h: 88, w: 50 }) +
      pa('M89 100 Q100 66 111 100', N.g, 1.5, fillA(N.g, 0.15)) + ln(91, 92, 109, 92, N.g, 1.2) + ln(94, 84, 106, 84, N.g, 1.2) + ln(97, 77, 103, 77, N.g, 1.2) +
      ln(68, 88, 68, 214, N.g, 2) + ln(63, 92, 73, 92, N.g, 1.6) + ln(60, 100, 76, 100, N.g, 1.6) + ln(57, 108, 79, 108, N.g, 1.6) +
      ln(108, 124, 124, 108, N.w, 1.8) + ln(124, 108, 124, 100, N.w, 1.4) + ln(127, 110, 128, 102, N.w, 1.4) +
      ln(86, 224, 114, 200, N.g, 2) + ln(114, 224, 86, 200, N.c, 2) + rc(82, 196, 7, 5, N.g, 1.2) + rc(111, 196, 7, 5, N.c, 1.2) +
      fig(58, 206, 0.6, N.w, { h: 40 }) + fig(142, 206, 0.6, N.w, { h: 40 }),

    6: () => // GLI AMANTI: arcangelo Raffaele e sole, uomo e donna, albero di fiamme, albero col serpente, monte
      ci(100, 62, 13, N.g, 1.5, fillA(N.g, 0.3)) +
      pa('M100 92 Q60 66 50 104 Q76 96 100 106 Q124 96 150 104 Q140 66 100 92 Z', N.p, 1.4, fillA(N.p, 0.14)) +
      ci(100, 88, 7, N.w, 1.4, N.d) + cloud(64, 122, 1, N.v) + cloud(108, 122, 1, N.v) +
      po('84,214 100,150 116,214', N.v, 1.2, fillA(N.v, 0.08)) +
      fig(56, 150, 0.85, N.w, { h: 64 }) + fig(144, 150, 0.85, N.w, { h: 64 }) +
      ln(28, 242, 28, 148, N.o, 1.6) + [140, 152, 164].map((y) => po(`${22},${y} ${28},${y - 10} ${34},${y}`, N.o, 1, fillA(N.o, 0.4))).join('') +
      ln(172, 242, 172, 148, N.gr, 1.6) + ci(166, 152, 7, N.gr, 1.2, fillA(N.gr, 0.1)) + ci(178, 160, 7, N.gr, 1.2, fillA(N.gr, 0.1)) +
      sparks(N.r, [[166, 152, 2.4], [178, 160, 2.4]]) +
      pa('M172 214 q-7 -7 0 -14 q7 -7 0 -14 q-7 -7 0 -14', N.gr, 1.4) + floor(N.p, 232),

    7: () => // IL CARRO: baldacchino stellato, auriga coronato, carro cubico, disco alato, sfinge nera e bianca, mura
      [24, 40, 160, 176].map((x) => rc(x - 6, 112, 12, 26, N.v, 1, fillA(N.v, 0.06))).join('') + ln(16, 138, 184, 138, N.v, 1) +
      rc(56, 74, 88, 8, N.c, 1.4, fillA(N.c, 0.12)) + sparks(N.g, [[66, 78], [78, 78], [90, 78], [102, 78], [114, 78], [126, 78], [136, 78]]) +
      ln(60, 82, 60, 150, N.c, 1.4) + ln(140, 82, 140, 150, N.c, 1.4) +
      fig(100, 100, 0.9, N.c, { h: 50 }) + star(100, 88, 5, 2, 8, N.g, 1, fillA(N.g, 0.6)) +
      rc(52, 150, 96, 44, N.c, 1.6, N.d) +
      ci(100, 166, 5, N.g, 1.3, fillA(N.g, 0.4)) + pa('M95 166 Q80 158 72 164 M105 166 Q120 158 128 164', N.g, 1.3) +
      ci(52, 200, 10, N.c, 1.5) + ci(148, 200, 10, N.c, 1.5) +
      pa('M36 238 L42 216 L54 210 L60 218 L76 220 L80 238 Z', N.w, 1.3, N.d) + ci(48, 208, 6, N.w, 1.2, N.d) +
      pa('M164 238 L158 216 L146 210 L140 218 L124 220 L120 238 Z', N.c, 1.3, fillA(N.w, 0.85)) + ci(152, 208, 6, N.c, 1.2, fillA(N.w, 0.85)),

    8: () => // LA FORZA (VIII RWS): lemniscata, fanciulla con ghirlanda che chiude le fauci del leone
      lemniscate(84, 76, 0.9, N.g) +
      fig(84, 98, 0.95, N.w, { h: 84, w: 40 }) +
      sparks(N.r, [[76, 124, 2], [90, 132, 2], [80, 150, 2]]) + sparks(N.gr, [[86, 118, 1.6], [74, 140, 1.6], [92, 160, 1.6]]) +
      el(136, 196, 36, 16, N.o, 1.6, fillA(N.o, 0.1)) + ln(116, 210, 114, 232, N.o, 1.6) + ln(156, 210, 158, 232, N.o, 1.6) +
      pa('M172 192 q10 -4 8 -14', N.o, 1.4) +
      ci(104, 186, 16, N.o, 1.6, fillA(N.o, 0.18)) +
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * 36 * Math.PI) / 180;
        return ln(104 + 16 * Math.cos(a), 186 + 16 * Math.sin(a), 104 + 21 * Math.cos(a), 186 + 21 * Math.sin(a), N.o, 1.2);
      }).join('') +
      pa('M94 190 L102 196 L94 200', N.r, 1.4) +
      ln(84, 140, 96, 178, N.w, 1.6) + ln(92, 140, 100, 194, N.w, 1.6) + floor(N.gr, 234),

    9: () => // L'EREMITA: vetta innevata, saio, lanterna con stella a 6 punte, bastone
      sparks(N.w, [[30, 60, 1], [56, 74, 1.2], [160, 66, 1], [176, 90, 1.2], [44, 100, 1]]) +
      po('16,246 100,192 184,246', N.w, 1.2, fillA(N.w, 0.05)) +
      pa('M86 110 Q100 76 114 110 L124 206 L76 206 Z', N.v, 1.5, fillA(N.v, 0.1)) + ci(100, 106, 6, N.w, 1.2, N.d) +
      ln(110, 126, 134, 102, N.v, 2) + ci(136, 108, 20, N.g, 0.8, fillA(N.g, 0.1)) +
      rc(129, 98, 14, 20, N.g, 1.5, N.d, 'rx="2"') + star(136, 108, 6, 3.5, 6, N.g, 1, fillA(N.g, 0.7)) +
      ln(70, 96, 76, 240, N.g, 2.2),

    10: () => // LA RUOTA: ruota TARO, sfinge con spada, serpente, Anubi, Tetramorfo
      creatures(N.v) +
      ci(100, 146, 46, N.g, 2) + ci(100, 146, 30, N.c, 1.2) + ci(100, 146, 8, N.p, 1.4, fillA(N.p, 0.4)) +
      [0, 45, 90, 135].map((a) => {
        const r = (a * Math.PI) / 180;
        return ln(100 - 46 * Math.cos(r), 146 - 46 * Math.sin(r), 100 + 46 * Math.cos(r), 146 + 46 * Math.sin(r), N.g, 1);
      }).join('') +
      tx(100, 111, 'T', N.w, 8) + tx(136, 149, 'A', N.w, 8) + tx(100, 186, 'R', N.w, 8) + tx(64, 149, 'O', N.w, 8) +
      po('88,100 112,100 108,92 104,86 96,86 92,92', N.c, 1.3, fillA(N.c, 0.25)) + ln(104, 88, 112, 70, N.w, 1.4) +
      pa('M46 104 q8 10 0 20 q-8 10 0 20 q8 10 0 20 q-8 10 0 20', N.gr, 1.6) +
      pa('M152 194 L154 164 L150 152 L156 148 L160 156 L158 194 Z', N.r, 1.4, fillA(N.r, 0.2)),

    11: () => // LA GIUSTIZIA (XI RWS): colonne, drappo, figura coronata, spada eretta, bilancia
      rc(30, 72, 14, 168, N.v, 1.4, fillA(N.v, 0.08)) + rc(156, 72, 14, 168, N.v, 1.4, fillA(N.v, 0.08)) +
      pa('M44 76 Q100 96 156 76', N.p, 1.4, fillA(N.p, 0.08)) +
      fig(100, 104, 1, N.r, { h: 98, w: 52 }) + rc(92, 88, 16, 6, N.g, 1.2, fillA(N.g, 0.3)) +
      ln(128, 144, 128, 68, N.c, 2.4) + po('128,62 131,70 125,70', N.c, 1, N.c) + ln(120, 142, 136, 142, N.g, 2) + ln(128, 142, 128, 152, N.g, 2) +
      ln(52, 122, 88, 122, N.g, 1.8) + ln(70, 122, 76, 150, N.g, 1.4) +
      ln(52, 122, 46, 140, N.g, 0.9) + ln(52, 122, 58, 140, N.g, 0.9) + pa('M44 140 Q52 150 60 140 Z', N.g, 1.3, fillA(N.g, 0.3)) +
      ln(88, 122, 82, 140, N.g, 0.9) + ln(88, 122, 94, 140, N.g, 0.9) + pa('M80 140 Q88 150 96 140 Z', N.g, 1.3, fillA(N.g, 0.3)),

    12: () => // L'APPESO: Tau di legno vivo, appeso per un piede, gamba a "4", aureola
      ln(46, 70, 154, 70, N.gr, 3) + ln(100, 70, 100, 82, N.gr, 2) + ln(150, 70, 150, 244, N.gr, 2.4) + ln(50, 70, 50, 244, N.gr, 2.4) +
      sparks(N.gr, [[60, 66, 2], [140, 66, 2], [150, 110, 2], [50, 130, 2]]) +
      ln(100, 82, 100, 88, N.w, 1.4) +
      ln(100, 88, 100, 132, N.r, 2.4) + pa('M100 120 L120 110 L102 100', N.r, 2.2) +
      po('92,132 108,132 116,182 84,182', N.c, 1.5, fillA(N.c, 0.14)) +
      pa('M86 180 L100 164 L114 180', N.w, 1.2) +
      ci(100, 196, 17, N.g, 1.3, fillA(N.g, 0.14)) + ci(100, 194, 9, N.w, 1.5, N.d),

    13: () => // LA MORTE: cavaliere scheletro su cavallo bianco, stendardo nero con rosa bianca, sole tra due torri
      rc(138, 176, 9, 34, N.v, 1.2, N.d) + rc(162, 176, 9, 34, N.v, 1.2, N.d) +
      pa('M146 210 A9 9 0 0 1 162 210', N.g, 1.4, fillA(N.g, 0.4)) + waves(214, 120, 184, N.c, 2, 1) +
      el(84, 180, 38, 16, N.w, 1.5, fillA(N.w, 0.1)) + po('116,172 132,140 140,146 124,178', N.w, 1.4, fillA(N.w, 0.1)) +
      [58, 72, 96, 110].map((x) => ln(x, 192, x - 2, 230, N.w, 1.6)).join('') +
      ci(80, 116, 9, N.w, 1.5, N.d) + ci(77, 115, 1.6, N.w, 0, N.w) + ci(83, 115, 1.6, N.w, 0, N.w) +
      po('72,126 88,126 94,166 68,166', N.v, 1.4, fillA(N.v, 0.15)) +
      ln(104, 92, 110, 178, N.w, 1.6) + rc(106, 92, 34, 26, N.w, 1.3, N.d) +
      [0, 72, 144, 216, 288].map((a) => {
        const r = (a * Math.PI) / 180;
        return ci((123 + 5 * Math.cos(r)).toFixed(1), (105 + 5 * Math.sin(r)).toFixed(1), 3, N.w, 0.9, fillA(N.w, 0.7));
      }).join('') + ci(123, 105, 2, N.g, 0, N.g) +
      ci(26, 232, 6, N.g, 1.3, N.d) + ln(32, 234, 70, 240, N.r, 2) + crown(26, 226, N.g, 12),

    14: () => // LA TEMPERANZA: angelo, triangolo nel quadrato, acqua travasata tra due coppe, piede in acqua, sentiero verso la corona
      ci(160, 78, 9, N.g, 1.4, fillA(N.g, 0.3)) + pa('M100 238 Q132 170 160 90', N.g, 1, 'none', 'stroke-dasharray="3 3"') +
      po('174,120 160,92 146,120', N.v, 1, fillA(N.v, 0.05)) +
      pa('M96 108 Q50 86 42 128 Q70 118 96 122 Z', N.p, 1.3, fillA(N.p, 0.12)) + pa('M96 108 Q142 86 150 128 Q122 118 96 122 Z', N.c, 1.3, fillA(N.c, 0.12)) +
      fig(96, 96, 1, N.w, { h: 96, w: 42 }) + ci(96, 96, 14, N.g, 1, 'none') +
      rc(90, 118, 12, 12, N.w, 1.1) + po('96,120 101,128 91,128', N.g, 1, fillA(N.g, 0.4)) +
      suitSymbol('Coppe', 70, 140, 0.38) + suitSymbol('Coppe', 124, 172, 0.38) + pa('M76 134 Q100 142 118 166', N.c, 2) +
      waves(228, 16, 100, N.c, 3, 1.3) + waves(236, 16, 100, N.c, 3, 0.9) +
      sparks(N.v, [[160, 220, 3], [170, 226, 3]]) + ln(160, 223, 160, 240, N.gr, 1) + ln(170, 229, 170, 240, N.gr, 1),

    15: () => // IL DIAVOLO: Bafometto, corna, pentagramma rovesciato, ali di pipistrello, torcia, coppia incatenata
      star(100, 60, 9, 4, 5, N.r, 1.2, 'none', 90) +
      pa('M88 78 Q80 64 86 56', N.w, 1.5) + pa('M112 78 Q120 64 114 56', N.w, 1.5) +
      ci(100, 86, 12, N.r, 1.6, fillA(N.r, 0.25)) +
      pa('M88 102 L40 82 L52 106 L34 114 L60 122 L88 126 Z', N.p, 1.3, fillA(N.p, 0.12)) +
      pa('M112 102 L160 82 L148 106 L166 114 L140 122 L112 126 Z', N.p, 1.3, fillA(N.p, 0.12)) +
      po('90,100 110,100 116,168 84,168', N.r, 1.4, fillA(N.r, 0.12)) +
      ln(110, 112, 126, 96, N.w, 1.6) + ln(90, 120, 72, 150, N.w, 1.6) + ln(72, 150, 64, 178, N.o, 2) + po('60,178 64,190 68,178', N.o, 1, fillA(N.o, 0.6)) +
      rc(76, 168, 48, 22, N.g, 1.4, N.d) + ci(100, 179, 4, N.g, 1.2) +
      fig(54, 190, 0.6, N.w, { h: 40 }) + fig(146, 190, 0.6, N.w, { h: 40 }) +
      pa('M96 182 Q78 190 58 198', N.g, 1, 'none', 'stroke-dasharray="2 2"') + pa('M104 182 Q122 190 142 198', N.g, 1, 'none', 'stroke-dasharray="2 2"') +
      pa('M50 230 q-6 4 -4 10', N.o, 1.2) + pa('M150 230 q6 4 4 10', N.gr, 1.2),

    16: () => // LA TORRE: fulmine, corona scagliata via, fiamme, due figure che cadono, gocce-Yod
      po('36,246 58,214 142,214 164,246', N.v, 1.4, fillA(N.v, 0.08)) +
      po('72,214 78,104 122,104 128,214', N.w, 1.5, N.d) +
      rc(94, 132, 12, 18, N.o, 1.2, fillA(N.o, 0.5)) + rc(84, 172, 10, 14, N.o, 1.2, fillA(N.o, 0.5)) + rc(108, 176, 10, 14, N.o, 1.2, fillA(N.o, 0.5)) +
      `<g transform="rotate(24 130 84)">${crown(130, 92, N.g, 26)}</g>` +
      `<polyline points="178,50 132,92 148,96 112,128" fill="none" stroke="${N.r}" stroke-width="3.2" stroke-linejoin="round"/>` +
      `<polyline points="175,50 129,92 145,96 109,128" fill="none" stroke="${N.c}" stroke-width="1.4" opacity="0.85"/>` +
      po('100,132 96,122 104,124 102,114 110,126', N.o, 1, fillA(N.o, 0.5)) +
      ci(48, 132, 6, N.w, 1.3, N.d) + ln(48, 138, 40, 164, N.w, 1.6) + ln(44, 146, 30, 140, N.w, 1.2) +
      ci(152, 156, 6, N.w, 1.3, N.d) + ln(152, 162, 160, 190, N.w, 1.6) + crown(152, 150, N.g, 10) +
      [[30, 80], [60, 66], [146, 120], [166, 130], [40, 196], [168, 200]].map(([x, y]) => po(`${x},${y} ${x - 3},${y + 7} ${x + 3},${y + 7}`, N.g, 1, fillA(N.g, 0.6))).join(''),

    17: () => // LE STELLE: grande stella a 8 punte + 7 stelle, fanciulla inginocchiata con due brocche, pozza, ibis
      star(100, 76, 20, 8, 8, N.g, 1.5, fillA(N.g, 0.2)) +
      [[44, 64], [64, 96], [42, 120], [156, 64], [136, 98], [160, 122], [100, 120]].map(([x, y]) => star(x, y, 7, 2.5, 8, N.w, 1, fillA(N.w, 0.4))).join('') +
      po('86,186 104,158 110,196 84,198', N.c, 1.4, fillA(N.c, 0.12)) + ci(96, 150, 8, N.w, 1.4, N.d) +
      ln(110, 196, 126, 210, N.w, 1.6) +
      ci(72, 186, 6, N.c, 1.3, fillA(N.c, 0.3)) + pa('M68 190 Q62 206 60 220', N.c, 1.4) +
      ci(124, 178, 6, N.c, 1.3, fillA(N.c, 0.3)) + [0, 1, 2, 3, 4].map((i) => ln(128, 182, 136 + i * 7, 222, N.c, 0.9)).join('') +
      el(56, 226, 36, 9, N.c, 1.4, fillA(N.c, 0.15)) + ln(94, 224, 184, 224, N.gr, 1) +
      ln(172, 222, 172, 150, N.gr, 1.6) + pa('M164 150 q8 -6 14 0 q-2 6 -8 6 M172 150 l-6 -6', N.p, 1.2),

    18: () => // LA LUNA: luna con volto, gocce-Yod, due torri, cane e lupo, gambero dalla pozza, sentiero
      ci(100, 78, 22, N.w, 1.5, fillA(N.w, 0.08)) + pa('M96 58 A20 20 0 0 0 96 98 A24 24 0 0 1 96 58 Z', N.g, 1.2, fillA(N.g, 0.45)) +
      ci(106, 74, 1.4, N.w, 0, N.w) + pa('M104 84 q4 2 6 0', N.w, 1) +
      [[70, 110], [86, 120], [114, 118], [130, 110], [100, 126]].map(([x, y]) => po(`${x},${y} ${x - 3},${y + 7} ${x + 3},${y + 7}`, N.g, 1, fillA(N.g, 0.6))).join('') +
      rc(24, 118, 20, 74, N.v, 1.3, N.d) + rc(156, 118, 20, 74, N.v, 1.3, N.d) + rc(31, 130, 6, 8, N.g, 1, fillA(N.g, 0.6)) + rc(163, 130, 6, 8, N.g, 1, fillA(N.g, 0.6)) +
      pa('M100 246 Q84 222 104 202 Q122 182 100 150', N.g, 1.2, 'none', 'stroke-dasharray="4 3"') +
      pa('M50 212 L54 196 L64 196 L68 186 L72 192 L70 212', N.w, 1.3, fillA(N.w, 0.15)) +
      pa('M150 212 L146 196 L136 196 L132 184 L128 192 L130 212', N.v, 1.3, fillA(N.v, 0.15)) +
      el(100, 234, 34, 9, N.c, 1.4, fillA(N.c, 0.15)) + pa('M94 232 L100 222 L106 232 M96 226 l-5 -4 M104 226 l5 -4', N.r, 1.4),

    19: () => // IL SOLE: sole con volto e raggi alterni, girasoli sul muro, bambino sul cavallo bianco con stendardo rosso
      ci(100, 80, 22, N.g, 1.8, fillA(N.g, 0.22)) + ci(93, 76, 1.6, N.g, 0, N.g) + ci(107, 76, 1.6, N.g, 0, N.g) + pa('M93 88 q7 5 14 0', N.g, 1.2) +
      Array.from({ length: 16 }, (_, i) => {
        const a = (i * 22.5 * Math.PI) / 180;
        const x1 = 100 + 27 * Math.cos(a), y1 = 80 + 27 * Math.sin(a), x2 = 100 + 38 * Math.cos(a), y2 = 80 + 38 * Math.sin(a);
        return i % 2 === 0 ? ln(x1, y1, x2, y2, N.g, 1.6) : ln(x1, y1, x2, y2, N.o, 1, 'stroke-dasharray="2 2"');
      }).join('') +
      rc(16, 168, 168, 16, N.v, 1.3, fillA(N.v, 0.08)) + ln(16, 176, 184, 176, N.v, 0.6) +
      [38, 66, 134, 162].map((x) => ln(x, 168, x, 152, N.gr, 1.2) + ci(x, 148, 6, N.g, 1.3, fillA(N.g, 0.3))).join('') +
      el(100, 216, 38, 12, N.w, 1.5, fillA(N.w, 0.12)) + [76, 88, 112, 124].map((x) => ln(x, 226, x, 244, N.w, 1.4)).join('') +
      po('134,212 150,190 156,196 140,218', N.w, 1.3, fillA(N.w, 0.12)) +
      ci(100, 190, 7, N.w, 1.4, N.d) + pa('M93 186 q7 -6 14 0', N.gr, 1.2) + ln(100, 197, 100, 208, N.w, 1.6) +
      ln(100, 200, 84, 190, N.w, 1.4) + ln(100, 200, 118, 186, N.w, 1.4) + ln(118, 186, 132, 150, N.w, 1.3) + po('132,150 156,156 132,166', N.r, 1.3, fillA(N.r, 0.5)),

    20: () => // IL GIUDIZIO: arcangelo Gabriele con tromba e vessillo crociato, nubi, morti che risorgono dalle bare
      cloud(40, 96, 1.2, N.v) + cloud(118, 96, 1.2, N.v) +
      pa('M100 74 Q66 54 56 84 Q80 78 100 84 Q120 78 144 84 Q134 54 100 74 Z', N.p, 1.3, fillA(N.p, 0.14)) +
      ci(100, 66, 8, N.w, 1.4, N.d) +
      po('104,76 150,98 152,90', N.g, 1.4, fillA(N.g, 0.3)) + rc(132, 98, 16, 16, N.w, 1.2, fillA(N.w, 0.8)) + ln(140, 100, 140, 112, N.r, 1.6) + ln(134, 106, 146, 106, N.r, 1.6) +
      po('16,190 46,150 76,190', N.w, 1, fillA(N.w, 0.05)) + po('124,190 154,150 184,190', N.w, 1, fillA(N.w, 0.05)) +
      waves(222, 16, 184, N.c, 3, 1.2) +
      rc(28, 204, 36, 12, N.v, 1.3, N.d) + rc(82, 208, 36, 12, N.v, 1.3, N.d) + rc(136, 204, 36, 12, N.v, 1.3, N.d) +
      fig(46, 172, 0.55, N.w, { h: 40 }) + fig(100, 176, 0.55, N.w, { h: 40 }) + fig(154, 172, 0.55, N.w, { h: 40 }) +
      ln(40, 180, 34, 164, N.w, 1.2) + ln(52, 180, 58, 164, N.w, 1.2) + ln(94, 184, 88, 168, N.w, 1.2) + ln(106, 184, 112, 168, N.w, 1.2) + ln(148, 180, 142, 164, N.w, 1.2) + ln(160, 180, 166, 164, N.w, 1.2),

    21: () => // IL MONDO: danzatrice nella ghirlanda d'alloro, due bacchette, nastri a lemniscata, Tetramorfo
      creatures(N.v) +
      el(100, 146, 42, 62, N.gr, 3, fillA(N.gr, 0.04), 'stroke-dasharray="5 3"') + el(100, 146, 36, 56, N.gr, 1, 'none') +
      lemniscate(100, 86, 0.6, N.r, 1.4) + lemniscate(100, 206, 0.6, N.r, 1.4) +
      ci(100, 112, 7, N.w, 1.4, N.d) + po('94,120 106,120 110,168 90,168', N.p, 1.3, fillA(N.p, 0.15)) +
      pa('M92 124 Q76 148 96 170', N.v, 1.3) +
      ln(94, 128, 80, 140, N.w, 1.3) + ln(106, 128, 120, 140, N.w, 1.3) + ln(78, 132, 82, 150, N.c, 2) + ln(122, 132, 118, 150, N.c, 2) +
      ln(100, 168, 94, 196, N.w, 1.6) + pa('M100 168 L112 186 L102 196', N.w, 1.6)
  };

  function renderMajorEmblemSvg(num) {
    const fn = MAJOR_SCENES[num] || MAJOR_SCENES[21];
    return fn();
  }

  /* ---------- ARCANI MINORI ---------- */
  const RANK_INDEX = {
    Asso: 1, Due: 2, Tre: 3, Quattro: 4, Cinque: 5, Sei: 6, Sette: 7, Otto: 8, Nove: 9, Dieci: 10,
    Fante: 11, Cavaliere: 12, Regina: 13, Re: 14
  };
  const PIP_LAYOUTS = {
    2: [[100, 104], [100, 188]],
    3: [[100, 90], [100, 146], [100, 202]],
    4: [[68, 102], [132, 102], [68, 190], [132, 190]],
    5: [[68, 98], [132, 98], [100, 146], [68, 194], [132, 194]],
    6: [[68, 90], [132, 90], [68, 146], [132, 146], [68, 202], [132, 202]],
    7: [[68, 88], [132, 88], [100, 118], [68, 150], [132, 150], [68, 206], [132, 206]],
    8: [[68, 86], [132, 86], [100, 116], [68, 146], [132, 146], [100, 176], [68, 206], [132, 206]],
    9: [[60, 88], [100, 88], [140, 88], [60, 146], [100, 146], [140, 146], [60, 204], [100, 204], [140, 204]],
    10: [[68, 80], [132, 80], [100, 102], [68, 124], [132, 124], [68, 168], [132, 168], [100, 190], [68, 212], [132, 212]]
  };

  function signatureScene(suit, n) {
    const c = SUIT_COLOR[suit];
    if (suit === 'Spade' && n === 3) {
      // cuore trafitto da tre spade sotto la pioggia
      return [30, 50, 70, 130, 150, 170].map((x) => ln(x, 60, x - 6, 84, N.c, 0.8, 'opacity="0.5"')).join('') +
        pa('M100 196 L60 150 C44 126 74 104 100 128 C126 104 156 126 140 150 Z', N.r, 1.8, fillA(N.r, 0.2)) +
        suitSymbol('Spade', 100, 140, 0.9) + suitSymbol('Spade', 76, 150, 0.8, -35) + suitSymbol('Spade', 124, 150, 0.8, 35);
    }
    if (suit === 'Spade' && n === 8) {
      // figura bendata e legata tra otto spade
      return [40, 54, 68, 132, 146, 160].map((x) => suitSymbol('Spade', x, 182, 0.55)).join('') +
        suitSymbol('Spade', 48, 110, 0.5) + suitSymbol('Spade', 152, 110, 0.5) +
        fig(100, 112, 0.95, N.w, { h: 76, w: 34 }) + rc(90, 106, 20, 5, N.r, 1.2, fillA(N.r, 0.6)) +
        [134, 146, 158].map((y) => ln(88, y, 112, y + 4, N.r, 1.2)).join('') + waves(236, 16, 184, N.c, 2, 1);
    }
    if (suit === 'Spade' && n === 9) {
      // nove spade sul muro, figura seduta nel letto con le mani sul volto
      return Array.from({ length: 9 }, (_, i) => suitSymbol('Spade', 40 + 15 * i, 92 + (i % 2) * 4, 0.42, 90)).join('') +
        rc(30, 186, 140, 22, N.v, 1.4, fillA(N.v, 0.1)) + ln(30, 208, 30, 230, N.v, 1.4) + ln(170, 208, 170, 230, N.v, 1.4) +
        ci(92, 148, 9, N.w, 1.5, N.d) + po('82,158 102,158 112,188 76,188', N.w, 1.4, fillA(N.w, 0.12)) +
        ln(86, 166, 88, 146, N.w, 1.4) + ln(98, 166, 96, 146, N.w, 1.4);
    }
    if (suit === 'Spade' && n === 10) {
      // figura a terra trafitta da dieci spade, alba all'orizzonte
      return pa('M16 196 Q100 176 184 196', N.g, 1.2) + ln(16, 196, 184, 196, N.o, 0.7, 'opacity="0.5"') +
        rc(30, 206, 140, 14, N.r, 1.3, fillA(N.r, 0.15), 'rx="6"') + ci(26, 212, 7, N.w, 1.4, N.d) +
        Array.from({ length: 10 }, (_, i) => suitSymbol('Spade', 50 + 11 * i, 182, 0.55)).join('');
    }
    if (suit === 'Coppe' && n === 5) {
      // figura in mantello nero, tre coppe rovesciate, due in piedi, ponte sul fiume
      return pa('M84 92 Q100 70 116 92 L124 196 L76 196 Z', N.v, 1.5, N.d) + ci(100, 92, 8, N.w, 1.3, N.d) +
        suitSymbol('Coppe', 52, 206, 0.45, 100) + suitSymbol('Coppe', 72, 214, 0.45, 80) + suitSymbol('Coppe', 92, 210, 0.45, 110) +
        suitSymbol('Coppe', 130, 206, 0.45) + suitSymbol('Coppe', 154, 206, 0.45) +
        waves(232, 16, 184, N.c, 2, 1) + pa('M150 132 Q166 118 182 132', N.v, 1.2) + rc(168, 108, 10, 24, N.v, 1, N.d);
    }
    if (suit === 'Coppe' && n === 10) {
      // arcobaleno di dieci coppe sulla famiglia felice
      return pa('M24 170 Q100 40 176 170', N.p, 1.3) + pa('M34 170 Q100 60 166 170', N.c, 1.3) + pa('M44 170 Q100 80 156 170', N.g, 1.3) +
        Array.from({ length: 10 }, (_, i) => {
          const t = i / 9;
          const x = 30 + t * 140;
          const y = 166 - Math.sin(t * Math.PI) * 88;
          return suitSymbol('Coppe', x.toFixed(1), y.toFixed(1), 0.32);
        }).join('') +
        fig(84, 192, 0.55, N.w, { h: 40 }) + fig(104, 192, 0.55, N.w, { h: 40 }) + fig(132, 206, 0.4, N.w, { h: 30 }) + fig(146, 206, 0.4, N.w, { h: 30 }) +
        ln(16, 236, 184, 236, c, 0.8);
    }
    if (suit === 'Denari' && n === 4) {
      // l'avaro: denaro sulla corona, stretto al petto e sotto i piedi
      return fig(100, 112, 1, N.g, { h: 90, w: 50 }) + suitSymbol('Denari', 100, 92, 0.5) + suitSymbol('Denari', 100, 150, 0.7) +
        suitSymbol('Denari', 74, 218, 0.5) + suitSymbol('Denari', 126, 218, 0.5) + [30, 44, 156, 170].map((x) => rc(x, 104, 10, 40, N.v, 1, N.d)).join('');
    }
    if (suit === 'Bastoni' && n === 10) {
      // figura curva che trasporta dieci bastoni verso la città
      return Array.from({ length: 10 }, (_, i) => ln(70 + i * 5, 92 + (i % 2) * 4, 96 + i * 4, 196, N.o, 2.2)).join('') +
        ci(96, 160, 8, N.w, 1.4, N.d) + po('100,166 120,166 128,216 92,216', N.w, 1.3, fillA(N.w, 0.1)) +
        rc(150, 196, 10, 24, N.v, 1, N.d) + rc(164, 186, 12, 34, N.v, 1, N.d) + floor(N.o, 226);
    }
    return null;
  }

  function renderAce(suit) {
    const c = SUIT_COLOR[suit];
    return cloud(20, 180, 1.4, N.v) +
      ln(58, 172, 84, 166, N.w, 2) + el(90, 164, 8, 6, N.w, 1.4, N.d) +
      ci(100, 128, 40, c, 0.8, fillA(c, 0.06), 'stroke-dasharray="2 4"') +
      suitSymbol(suit, 100, 126, 1.25) +
      [0, 60, 120, 180, 240, 300].map((a) => {
        const r = (a * Math.PI) / 180;
        return po(`${(100 + 48 * Math.cos(r)).toFixed(1)},${(126 + 48 * Math.sin(r)).toFixed(1)} ${(97 + 52 * Math.cos(r)).toFixed(1)},${(132 + 52 * Math.sin(r)).toFixed(1)} ${(103 + 52 * Math.cos(r)).toFixed(1)},${(132 + 52 * Math.sin(r)).toFixed(1)}`, N.g, 0.8, fillA(N.g, 0.6));
      }).join('') +
      floor(c, 232);
  }

  function renderCourt(suit, idx) {
    const c = SUIT_COLOR[suit];
    const a = SUIT_ACCENT[suit];
    if (idx === 11) {
      // FANTE: giovane in piedi che osserva il seme
      return fig(92, 96, 1, c, { h: 98, w: 38 }) + rc(83, 84, 18, 5, a, 1.2, fillA(a, 0.4)) +
        ln(100, 124, 124, 118, N.w, 1.6) + suitSymbol(suit, 134, 108, 0.6) + ln(84, 196, 80, 222, N.w, 1.6) + ln(100, 196, 104, 222, N.w, 1.6) + floor(c, 226);
    }
    if (idx === 12) {
      // CAVALIERE: in sella al cavallo, seme in pugno
      return el(98, 192, 42, 15, N.w, 1.5, fillA(N.w, 0.08)) + po('132,184 150,152 160,158 142,192', N.w, 1.4, fillA(N.w, 0.08)) +
        [66, 80, 112, 126].map((x, i) => ln(x, 204, x + (i % 2 ? 6 : -6), 232, N.w, 1.6)).join('') + pa('M58 188 q-14 6 -12 22', N.w, 1.3) +
        fig(98, 118, 0.8, c, { h: 54, w: 32 }) + rc(90, 104, 16, 4, a, 1, fillA(a, 0.5)) +
        ln(106, 140, 128, 124, N.w, 1.5) + suitSymbol(suit, 136, 110, 0.55) + floor(c, 236);
    }
    if (idx === 13) {
      // REGINA: seduta in trono, corona, seme in grembo
      return rc(64, 98, 72, 130, N.v, 1.3, fillA(N.v, 0.06), 'rx="8"') + ci(64, 100, 6, a, 1.2) + ci(136, 100, 6, a, 1.2) +
        fig(100, 104, 1, c, { h: 96, w: 50 }) + crown(100, 96, N.g, 22) +
        suitSymbol(suit, 100, 164, 0.62) + floor(c, 232);
    }
    // RE: trono di pietra, corona a tre punte, scettro e seme
    return rc(56, 92, 88, 140, N.g, 1.5, N.d) + po('56,92 100,72 144,92', N.g, 1.3, fillA(N.g, 0.08)) +
      fig(100, 108, 1, c, { h: 96, w: 54 }) + crown(100, 98, N.g, 26) + rc(94, 82, 12, 6, N.g, 1, fillA(N.g, 0.4)) +
      ln(116, 126, 128, 100, N.g, 2) + ci(128, 96, 4, N.g, 1.2, fillA(N.g, 0.5)) +
      suitSymbol(suit, 88, 166, 0.55) + floor(c, 236);
  }

  function renderMinorEmblemSvg(cardObj) {
    const rankWord = cardObj.name.split(' di ')[0];
    const idx = RANK_INDEX[rankWord] || 1;
    const suit = cardObj.suit;
    if (idx === 1) return renderAce(suit);
    if (idx >= 11) return renderCourt(suit, idx);
    const sig = signatureScene(suit, idx);
    if (sig) return sig;
    const pts = PIP_LAYOUTS[idx];
    const s = idx <= 3 ? 0.9 : idx <= 6 ? 0.72 : idx <= 8 ? 0.62 : 0.55;
    const rot = suit === 'Bastoni' ? 0 : 0;
    return ci(100, 146, 66, SUIT_COLOR[suit], 0.6, 'none', 'stroke-dasharray="1 5" opacity="0.6"') +
      pts.map(([x, y]) => suitSymbol(suit, x, y, s, rot)).join('');
  }

  /* ---------- CORNICE CYBERPUNK ---------- */
  let svgUidCounter = 0;
  const SCANLINES = (() => {
    let d = '';
    for (let y = 10; y < 292; y += 5) d += `M8 ${y}H192`;
    return d;
  })();

  function renderTarotCardSvg(cardObj, isReversed = false) {
    if (!cardObj) return '';
    const uid = `${cardObj.id}_${++svgUidCounter}`;
    const isFool = cardObj.id === 'M00';
    const accent = cardObj.isMajor ? (isFool ? N.c : N.p) : SUIT_COLOR[cardObj.suit];
    const border = isReversed ? N.r : accent;
    const topNum = cardObj.isMajor ? ROMAN[cardObj.num] || String(cardObj.num) : (cardObj.name.split(' di ')[0] || '').toUpperCase();
    const hudLeft = cardObj.isMajor ? `ARC.${String(cardObj.num).padStart(2, '0')}` : `${(cardObj.suit || '').slice(0, 3).toUpperCase()}.${String(RANK_INDEX[cardObj.name.split(' di ')[0]] || 0).padStart(2, '0')}`;
    const hudRight = `${ELEMENT_GLYPH[cardObj.element] || '◇'} ${(cardObj.element || '').toUpperCase()}`;
    const artwork = cardObj.isMajor ? renderMajorEmblemSvg(cardObj.num) : renderMinorEmblemSvg(cardObj);
    const title = cardObj.name.toUpperCase();
    const titleSize = title.length > 20 ? 8.4 : title.length > 15 ? 9.4 : 10.5;

    return `
      <svg viewBox="0 0 200 300" class="tarot-svg-card cyber-card ${isReversed ? 'svg-reversed' : ''} ${isFool ? 'svg-fool-special' : ''}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${cardObj.name}${isReversed ? ' rovesciata' : ''}">
        <defs>
          <linearGradient id="cg_${uid}" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stop-color="#120a26"/>
            <stop offset="55%" stop-color="#090a16"/>
            <stop offset="100%" stop-color="#05060c"/>
          </linearGradient>
          <radialGradient id="rg_${uid}" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stop-color="${accent}" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <polygon points="16,3 184,3 197,16 197,284 184,297 16,297 3,284 3,16" fill="url(#cg_${uid})" stroke="${border}" stroke-width="2"/>
        <rect x="10" y="44" width="180" height="204" fill="url(#rg_${uid})"/>
        <path d="${SCANLINES}" stroke="#ffffff" stroke-width="0.5" opacity="0.035"/>
        <polygon points="18,10 182,10 190,18 190,282 182,290 18,290 10,282 10,18" fill="none" stroke="${border}" stroke-width="0.7" opacity="0.4"/>
        <path d="M10 34 H40 L46 40 M190 34 H160 L154 40 M10 258 H34 M190 258 H166" stroke="${border}" stroke-width="1" fill="none" opacity="0.7"/>
        <polygon points="78,14 122,14 128,22 122,30 78,30 72,22" fill="${fillA(border, 0.12)}" stroke="${border}" stroke-width="1"/>
        <text x="100" y="26" text-anchor="middle" fill="${N.g}" font-size="11" font-weight="700" letter-spacing="2" font-family="Roboto Mono, monospace">${topNum}</text>
        <text x="18" y="25" fill="${border}" font-size="6.5" font-family="Roboto Mono, monospace" opacity="0.85">${hudLeft}</text>
        <text x="182" y="25" text-anchor="end" fill="${border}" font-size="6.5" font-family="Roboto Mono, monospace" opacity="0.85">${hudRight}</text>
        <g class="card-art" transform="${isReversed ? 'rotate(180 100 146)' : ''}">${artwork}</g>
        <polygon points="22,256 178,256 186,264 186,276 178,284 22,284 14,276 14,264" fill="rgba(0,0,0,0.6)" stroke="${border}" stroke-width="1" opacity="0.95"/>
        <text x="99" y="274" text-anchor="middle" fill="${N.c}" font-size="${titleSize}" font-weight="700" letter-spacing="1" font-family="Roboto Mono, monospace" opacity="0.55" class="card-title-ghost-c">${title}</text>
        <text x="101" y="274" text-anchor="middle" fill="${N.p}" font-size="${titleSize}" font-weight="700" letter-spacing="1" font-family="Roboto Mono, monospace" opacity="0.55" class="card-title-ghost-p">${title}</text>
        <text x="100" y="274" text-anchor="middle" fill="${N.w}" font-size="${titleSize}" font-weight="700" letter-spacing="1" font-family="Roboto Mono, monospace">${title}</text>
        ${isReversed ? `<text x="182" y="252" text-anchor="end" fill="${N.r}" font-size="7" font-family="Roboto Mono, monospace">▼ REV</text>` : ''}
      </svg>
    `;
  }

  global.NescTarotArt = {
    ROMAN,
    renderTarotCardSvg,
    renderFoolHeroCard: () => {
      const fool = global.NescEngine?.FULL_TAROT_DECK?.[0] || { id: 'M00', name: 'Il Matto', num: 0, isMajor: true, element: 'Aria' };
      return renderTarotCardSvg(fool, false);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
