/* ==========================================================================
   NESC // UI v2 — COMPONENTE TILE & MINI-GRAFICI SVG TELEMETRICI
   ========================================================================== */
(function (global) {
  'use strict';

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  /* --- MINI-GRAFICI SVG (104x104, animati + griglia + valore leggibile) --- */

  function miniRing(pct, color = '#00f0ff', label = '') {
    const val = Math.max(0, Math.min(100, Number(pct) || 0));
    const r = 42;
    const circ = 2 * Math.PI * r;
    const offset = (circ * (1 - val / 100)).toFixed(1);
    const txt = label || `${Math.round(val)}%`;
    const ang = ((val / 100) * 360 - 90) * (Math.PI / 180);
    const dx = (52 + Math.cos(ang) * r).toFixed(1);
    const dy = (52 + Math.sin(ang) * r).toFixed(1);
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      <g class="nesc-mini-orbit" style="transform-origin:52px 52px">
        <circle cx="52" cy="52" r="32" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" stroke-dasharray="4 4"/>
        <circle cx="52" cy="20" r="2.2" fill="${esc(color)}" fill-opacity="0.75"/>
      </g>
      <circle cx="52" cy="52" r="${r}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="8.5"/>
      <circle cx="52" cy="52" r="${r}" fill="none" stroke="${esc(color)}" stroke-width="8.5" stroke-linecap="round"
        stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset}" transform="rotate(-90 52 52)" class="nesc-mini-ring-arc"/>
      <circle cx="${dx}" cy="${dy}" r="4.2" fill="${esc(color)}" class="nesc-mini-pulse"/>
      <text x="52" y="57" text-anchor="middle" fill="#eaf6ff" font-size="18.5" font-weight="800" font-family="Roboto Mono, monospace">${esc(txt)}</text>
    </svg>`;
  }

  function miniClock24(hour, slicesColors, centerText) {
    const cx = 52, cy = 52, rIn = 22, rOut = 44;
    const hNow = Math.max(0, Math.min(23, Number(hour) || 0));
    const cols = Array.isArray(slicesColors) && slicesColors.length === 24
      ? slicesColors
      : Array.from({ length: 24 }, (_, i) => (i % 2 === 0 ? '#00f0ff' : '#b9a3ff'));
    const slices = cols.map((col, h) => {
      const a1 = ((h * 15 - 90) * Math.PI) / 180;
      const a2 = (((h + 1) * 15 - 90) * Math.PI) / 180;
      const x1 = cx + Math.cos(a1) * rIn, y1 = cy + Math.sin(a1) * rIn;
      const x2 = cx + Math.cos(a1) * rOut, y2 = cy + Math.sin(a1) * rOut;
      const x3 = cx + Math.cos(a2) * rOut, y3 = cy + Math.sin(a2) * rOut;
      const x4 = cx + Math.cos(a2) * rIn, y4 = cy + Math.sin(a2) * rIn;
      const op = h === hNow ? '0.95' : '0.25';
      return `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${rOut},${rOut} 0 0,1 ${x3.toFixed(1)},${y3.toFixed(1)} L${x4.toFixed(1)},${y4.toFixed(1)} A${rIn},${rIn} 0 0,0 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${esc(col)}" fill-opacity="${op}" stroke="#080a14" stroke-width="0.9"/>`;
    }).join('');
    const handAng = ((hNow * 15 + 7.5 - 90) * Math.PI) / 180;
    const hx = cx + Math.cos(handAng) * 37;
    const hy = cy + Math.sin(handAng) * 37;
    const cLabel = centerText || `${String(hNow).padStart(2, '0')}h`;
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      ${slices}
      <line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="4" fill="#00f0ff" class="nesc-mini-pulse"/>
      <circle cx="${cx}" cy="${cy}" r="14" fill="#080a14" stroke="#00f0ff" stroke-width="1.3"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#eaf6ff" font-size="10.5" font-weight="700" font-family="Roboto Mono, monospace">${esc(cLabel)}</text>
    </svg>`;
  }

  function miniSparkline(values, color = '#00f0ff') {
    const raw = values && values.length ? values : [45, 60, 52, 74, 68, 80, 65];
    const arr = raw.map((v) => Math.max(5, Math.min(95, Number(v) || 50)));
    const W = 104, H = 104, pad = 12, top = 22, bot = 86;
    const pts = arr.map((v, i) => {
      const x = pad + (i / Math.max(1, arr.length - 1)) * (W - pad * 2);
      const y = bot - ((v / 100) * (bot - top));
      return [x, y];
    });
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const area = `${d} L ${pts[pts.length - 1][0].toFixed(1)} ${bot} L ${pts[0][0].toFixed(1)} ${bot} Z`;
    const last = pts[pts.length - 1];
    const lastVal = Math.round(Number(raw[raw.length - 1]) || 0);
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      <line x1="${pad}" y1="42" x2="${W - pad}" y2="42" stroke="rgba(255,255,255,0.07)" stroke-dasharray="2 3"/>
      <line x1="${pad}" y1="64" x2="${W - pad}" y2="64" stroke="rgba(255,255,255,0.07)" stroke-dasharray="2 3"/>
      <line x1="${pad}" y1="${bot}" x2="${W - pad}" y2="${bot}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
      <path d="${area}" fill="${esc(color)}" fill-opacity="0.14"/>
      <path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="nesc-mini-wave-path"/>
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4" fill="${esc(color)}" class="nesc-mini-pulse"/>
      <text x="${Math.min(88, last[0]).toFixed(1)}" y="${Math.max(14, last[1] - 8).toFixed(1)}" text-anchor="end" fill="#eaf6ff" font-size="10.5" font-weight="700" font-family="Roboto Mono, monospace">${lastVal}%</text>
    </svg>`;
  }

  function miniBars(values, colors, labels) {
    const arr = (values && values.length ? values : [2, 1, 0, 3, 1, 2, 0, 1, 2]).slice(0, 9);
    const max = Math.max(1, ...arr);
    const W = 104, pad = 9, base = 80;
    const bw = (W - pad * 2) / arr.length;
    const rects = arr.map((v, i) => {
      const h = v === 0 ? 4 : Math.max(8, ((base - 18) * v) / max);
      const col = Array.isArray(colors) && colors[i] ? colors[i] : (v === 0 ? '#ff3b5c' : '#00f0ff');
      const x = pad + i * bw + bw * 0.16;
      const lbl = Array.isArray(labels) && labels[i] !== undefined ? labels[i] : (arr.length <= 5 ? '' : String(i + 1));
      return `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(bw * 0.68).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${esc(col)}" fill-opacity="0.86" class="nesc-mini-bar" style="animation-delay:${(i * 0.04).toFixed(2)}s"/>
        ${lbl ? `<text x="${(x + bw * 0.34).toFixed(1)}" y="94" text-anchor="middle" fill="#a2acc0" font-size="8.5" font-family="Roboto Mono, monospace">${esc(lbl)}</text>` : ''}`;
    }).join('');
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      <line x1="${pad}" y1="48" x2="${W - pad}" y2="48" stroke="rgba(255,255,255,0.07)" stroke-dasharray="2 3"/>
      <line x1="${pad}" y1="${base}" x2="${W - pad}" y2="${base}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
      ${rects}
    </svg>`;
  }

  function miniRadar(values, color = '#00f0ff') {
    const arr = (values && values.length ? values : [7, 5, 8, 6]).slice(0, 6);
    const cx = 52, cy = 52, R = 38, n = arr.length;
    const ang = (i) => (-90 + (360 / n) * i) * (Math.PI / 180);
    const grid = [0.5, 1].map((k) => {
      const pts = arr.map((_, i) => `${(cx + R * k * Math.cos(ang(i))).toFixed(1)},${(cy + R * k * Math.sin(ang(i))).toFixed(1)}`).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>`;
    }).join('');
    const coords = arr.map((v, i) => {
      const k = Math.max(0.18, Math.min(1, (Number(v) || 1) / 9));
      return [cx + R * k * Math.cos(ang(i)), cy + R * k * Math.sin(ang(i)), Number(v) || 1];
    });
    const poly = coords.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    let maxIdx = 0;
    coords.forEach((p, idx) => { if (p[2] > coords[maxIdx][2]) maxIdx = idx; });
    const dots = coords.map((p, idx) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${idx === maxIdx ? 4 : 2.5}" fill="${esc(color)}" class="${idx === maxIdx ? 'nesc-mini-pulse' : ''}"/>`
    ).join('');
    const avg = (arr.reduce((a, b) => a + (Number(b) || 0), 0) / arr.length).toFixed(1);
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      ${grid}
      <polygon points="${poly}" fill="${esc(color)}" fill-opacity="0.22" stroke="${esc(color)}" stroke-width="2"/>
      ${dots}
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#eaf6ff" font-size="11" font-weight="800" font-family="Roboto Mono, monospace">${avg}</text>
    </svg>`;
  }

  function miniMoon(illumination = 50, color = '#ffc857', planetGlyph = '', planetColor = '#00f0ff') {
    const pct = Math.max(0, Math.min(100, Number(illumination) || 50));
    const pCol = esc(planetColor || '#00f0ff');
    const orbitNode = planetGlyph
      ? `<g class="nesc-mini-orbit">
           <circle cx="52" cy="50" r="41" fill="none" stroke="${pCol}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="3 3"/>
           <circle cx="52" cy="9" r="7.5" fill="#080a14" stroke="${pCol}" stroke-width="1.3"/>
           <text x="52" y="12.5" text-anchor="middle" fill="${pCol}" font-size="8.5" font-weight="700">${esc(planetGlyph)}</text>
         </g>`
      : `<circle cx="52" cy="50" r="41" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1" stroke-dasharray="3 3" class="nesc-mini-orbit"/>`;
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      <circle cx="15" cy="18" r="1.2" fill="${pCol}" class="nesc-moon-star"/>
      <circle cx="90" cy="24" r="1.4" fill="${esc(color)}" class="nesc-moon-star"/>
      <circle cx="16" cy="82" r="1.2" fill="${esc(color)}" class="nesc-moon-star"/>
      ${orbitNode}
      <circle cx="52" cy="50" r="28" fill="rgba(255,255,255,0.06)" stroke="${esc(color)}" stroke-width="2"/>
      <path d="M52 22a28 28 0 0 1 0 56a${Math.max(4, Math.round(28 * Math.abs(pct - 50) / 50))} 28 0 0 ${pct >= 50 ? 1 : 0} 0 -56z" fill="${esc(color)}" fill-opacity="0.72"/>
      <text x="52" y="99" text-anchor="middle" fill="#eaf6ff" font-size="10.5" font-weight="700" font-family="Roboto Mono, monospace">${Math.round(pct)}%</text>
    </svg>`;
  }

  function miniSpread(layout = 'taglio', color = '#00f0ff', badge = '') {
    const c = esc(color);
    let shapes = '';
    if (layout === 'celtica') {
      // Croce (sinistra) + Pilastro 4 carte (destra)
      const celticCards = [
        [24, 16, 11, 16, 0.22, c, 0],
        [10, 42, 11, 16, 0.22, c, 1],
        [24, 42, 11, 16, 0.45, c, 2],
        [38, 42, 11, 16, 0.22, c, 3],
        [24, 68, 11, 16, 0.22, c, 4],
        [64, 14, 11, 15, 0.28, c, 5],
        [64, 33, 11, 15, 0.28, c, 6],
        [64, 52, 11, 15, 0.28, c, 7],
        [64, 71, 11, 15, 0.28, c, 8]
      ];
      shapes = celticCards.map(([x, y, w, h, op, col, idx]) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="${idx === 2 ? '1.5' : '1.3'}" class="nesc-mini-card" style="animation-delay:${(idx * 0.14).toFixed(2)}s"/>`
      ).join('') + `<rect x="20" y="45" width="18" height="10" rx="2" fill="#0d101b" stroke="#ff2bd6" stroke-width="1.4" class="nesc-mini-cross-card"/>`;
    } else if (layout === 'albero') {
      // Albero 10 Sephiroth
      const pts = [[52,14],[72,26],[32,26],[72,46],[32,46],[52,52],[72,68],[32,68],[52,78],[52,92]];
      shapes = `
        <path d="M52 14L32 26L72 26L52 14M32 26L32 68L52 78L72 68L72 26M32 26L72 46M72 26L32 46M52 52L52 92" stroke="${c}" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="4 4" fill="none" class="nesc-mini-tree-path"/>
        ${pts.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="${i===0||i===5||i===9?'4.8':'4.2'}" fill="#0d101b" stroke="${c}" stroke-width="1.5" class="${i===0||i===5||i===9?'nesc-mini-pulse':''}" style="animation-delay:${(i*0.18).toFixed(2)}s"/>`).join('')}
      `;
    } else if (layout === 'p10' || layout === 'p15') {
      const rows = layout === 'p15' ? [5,4,3,2,1] : [4,3,2,1];
      const cw = layout === 'p15' ? 11 : 13;
      const ch = layout === 'p15' ? 14 : 17;
      const gap = 3;
      shapes = rows.map((cnt, r) => {
        const y = (layout === 'p15' ? 12 : 14) + r * (ch + 3);
        const startX = 52 - ((cnt * cw + (cnt - 1) * gap) / 2);
        const isApex = r === rows.length - 1;
        return Array.from({ length: cnt }, (_, k) =>
          `<rect x="${(startX + k * (cw + gap)).toFixed(1)}" y="${y}" width="${cw}" height="${ch}" rx="1.8" fill="${c}" fill-opacity="${isApex ? '0.68' : '0.24'}" stroke="${c}" stroke-width="1.2" class="nesc-mini-pyr-row" style="animation-delay:${(r * 0.22).toFixed(2)}s"/>`
        ).join('');
      }).join('');
    } else if (layout === 'q9') {
      shapes = [0,1,2].map((r) => [0,1,2].map((col) => {
        const x = 22 + col * 21, y = 16 + r * 24;
        return `<rect x="${x}" y="${y}" width="16" height="20" rx="2.2" fill="${c}" fill-opacity="${r===1&&col===1?'0.55':'0.22'}" stroke="${c}" stroke-width="1.3" class="nesc-mini-q-cell" style="animation-delay:${((r + col) * 0.2).toFixed(2)}s"/>`;
      }).join('')).join('');
    } else {
      // taglio 3 carte a ventaglio
      shapes = `
        <rect x="18" y="26" width="22" height="34" rx="3" transform="rotate(-12 29 43)" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-width="1.4" class="nesc-mini-fan-l"/>
        <rect x="41" y="20" width="22" height="34" rx="3" fill="#0d101b" stroke="${c}" stroke-width="1.7"/>
        <rect x="64" y="26" width="22" height="34" rx="3" transform="rotate(12 75 43)" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-width="1.4" class="nesc-mini-fan-r"/>
        <circle cx="52" cy="37" r="3.5" fill="${c}" class="nesc-mini-pulse"/>
      `;
    }
    const badgeHtml = badge
      ? `<rect x="62" y="76" width="36" height="18" rx="9" fill="#0d101b" stroke="${c}" stroke-width="1.2"/>
         <text x="80" y="88.5" text-anchor="middle" fill="#eaf6ff" font-size="9.5" font-weight="800" font-family="Roboto Mono, monospace">${esc(badge)}</text>`
      : '';
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      <circle cx="52" cy="52" r="44" fill="none" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" class="nesc-mini-orbit"/>
      ${shapes}
      ${badgeHtml}
    </svg>`;
  }
  function miniCards(countLabel = '78', color = '#b8a4ff') {
    return `<svg viewBox="0 0 104 104" aria-hidden="true">
      <circle cx="52" cy="52" r="42" fill="none" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" class="nesc-mini-orbit"/>
      <rect x="20" y="20" width="42" height="62" rx="6" transform="rotate(-10 41 51)" fill="rgba(255,255,255,0.04)" stroke="${esc(color)}" stroke-opacity="0.45" stroke-width="1.6" class="nesc-mini-fan-l"/>
      <rect x="40" y="20" width="42" height="62" rx="6" transform="rotate(8 61 51)" fill="#131720" stroke="${esc(color)}" stroke-width="2" class="nesc-mini-fan-r"/>
      <circle cx="72" cy="28" r="3.5" fill="${esc(color)}" class="nesc-mini-pulse"/>
      <text x="61" y="56" text-anchor="middle" fill="#eaf6ff" font-size="14.5" font-weight="800" font-family="Roboto Mono, monospace">${esc(countLabel)}</text>
    </svg>`;
  }

  /* --- RENDER TILE & BARRA PROGRESSO --- */

  function renderBarsHtml(bars) {
    if (!Array.isArray(bars) || !bars.length) return '';
    return bars.map((b) => {
      const pct = Math.max(0, Math.min(100, Number(b.pct) || 0));
      return `<div class="nesc-v2-bar-row">
        <div class="nesc-v2-bar-label"><span>${esc(b.label)}</span><span>${esc(b.valueText ?? `${pct}%`)}</span></div>
        <div class="nesc-v2-bar-track"><div class="nesc-v2-bar-fill" style="width:${pct}%;background:${esc(b.color || '#00f0ff')};"></div></div>
      </div>`;
    }).join('');
  }

  function renderTileCard(cfg) {
    const accent = cfg.accent || '#00f0ff';
    const dataAttrs = Object.entries(cfg.data || {})
      .map(([k, v]) => `data-${esc(k)}="${esc(v)}"`)
      .join(' ');
    const metricsContent = cfg.bars
      ? renderBarsHtml(cfg.bars)
      : cfg.lines
        ? `<div class="nesc-v2-lines">${cfg.lines.map((l) => `<div>${l}</div>`).join('')}</div>`
        : `<div class="nesc-v2-summary">${cfg.summaryHtml || ''}</div>`;

    const quickHtml = cfg.quickAction
      ? `<span role="button" tabindex="0" class="nesc-v2-quick-btn" data-quick-action="${esc(cfg.quickAction.action)}">${esc(cfg.quickAction.label)}</span>`
      : '';

    return `<button type="button" class="nesc-v2-tile ${cfg.active ? 'is-active' : ''}" style="--tile-accent:${esc(accent)};" ${dataAttrs}>
      <div class="nesc-v2-head">
        <div class="nesc-v2-head-text">
          ${cfg.overline ? `<span class="nesc-v2-overline">${esc(cfg.overline)}</span>` : ''}
          <h3 class="nesc-v2-title">${esc(cfg.title)}</h3>
        </div>
        ${cfg.badge ? `<span class="nesc-v2-pill">${esc(cfg.badge)}</span>` : ''}
      </div>
      <div class="nesc-v2-body">
        <div class="nesc-v2-chart-slot">${cfg.chartSvg || ''}</div>
        <div class="nesc-v2-metrics">${metricsContent}${quickHtml}</div>
      </div>
    </button>`;
  }

  function renderDetailHeader(title) {
    return `<div class="nesc-v2-detail-bar">
      <div class="nesc-v2-detail-title">${esc(title)}</div>
    </div>`;
  }

  global.NescTiles = {
    miniRing,
    miniClock24,
    miniSparkline,
    miniBars,
    miniRadar,
    miniMoon,
    miniCards,
    miniSpread,
    renderBarsHtml,
    renderTileCard,
    renderDetailHeader
  };
})(typeof window !== 'undefined' ? window : globalThis);
