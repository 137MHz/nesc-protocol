/* ==========================================================================
   NESC // GRAFICI SVG ANIMATI CON GLITCH (nessuna libreria esterna)
   radar · barre · gauge · linea della vita · timeline Oracolo · voti Consiglio
   ========================================================================== */

(function (global) {
  'use strict';

  const C = { c: '#00f0ff', p: '#ff2bd6', g: '#ffc857', v: '#b9a3ff', w: '#eaf6ff', gr: '#39ff88', r: '#ff3b5c', dim: 'rgba(234,246,255,0.14)' };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const single = (v) => {
    let n = Math.abs(parseInt(v, 10) || 0);
    while (n > 9) n = String(n).split('').reduce((a, d) => a + Number(d), 0);
    return n;
  };

  function mount(container, svg, title, legend) {
    if (!container) return;
    container.classList.add('cyber-chart');
    container.innerHTML = `
      ${title ? `<div class="cyber-chart-head"><span class="cyber-chart-title" data-text="${esc(title)}">${esc(title)}</span><span class="cyber-chart-blink">● LIVE</span></div>` : ''}
      <div class="cyber-chart-body">${svg}</div>
      ${legend ? `<div class="cyber-chart-legend">${legend}</div>` : ''}
    `;
    // riavvia animazione di boot glitch
    container.classList.remove('chart-boot');
    void container.offsetWidth;
    container.classList.add('chart-boot');
  }

  /* RADAR — numeri base del registro */
  function radar(container, items, title = 'Firma numerica') {
    const W = 300, H = 260, cx = 150, cy = 132, R = 92, n = items.length;
    const ang = (i) => (-90 + (360 / n) * i) * Math.PI / 180;
    let grid = '';
    [0.25, 0.5, 0.75, 1].forEach((k) => {
      const pts = items.map((_, i) => `${(cx + R * k * Math.cos(ang(i))).toFixed(1)},${(cy + R * k * Math.sin(ang(i))).toFixed(1)}`).join(' ');
      grid += `<polygon points="${pts}" fill="none" stroke="${C.dim}" stroke-width="1"/>`;
    });
    items.forEach((_, i) => {
      grid += `<line x1="${cx}" y1="${cy}" x2="${(cx + R * Math.cos(ang(i))).toFixed(1)}" y2="${(cy + R * Math.sin(ang(i))).toFixed(1)}" stroke="${C.dim}"/>`;
    });
    const valPts = items.map((it, i) => {
      const k = Math.max(0.08, Math.min(1, single(it.value) / 9));
      return [cx + R * k * Math.cos(ang(i)), cy + R * k * Math.sin(ang(i))];
    });
    const ptsStr = valPts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
    const labels = items.map((it, i) => {
      const lx = cx + (R + 22) * Math.cos(ang(i));
      const ly = cy + (R + 18) * Math.sin(ang(i));
      return `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="ch-label">${esc(it.label)}</text>
        <text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="middle" class="ch-value" fill="${it.debt ? C.r : C.g}">${esc(it.display ?? it.value)}</text>`;
    }).join('');
    const dots = valPts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.6" fill="${items[i].debt ? C.r : C.c}" class="ch-pop" style="--d:${0.6 + i * 0.08}s"/>`).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="ch-svg">
      ${grid}
      <g class="ch-glitch-layer">
        <polygon points="${ptsStr}" fill="rgba(255,43,214,0.12)" stroke="${C.p}" stroke-width="1" transform="translate(2 0)" class="ch-ghost"/>
        <polygon points="${ptsStr}" fill="rgba(0,240,255,0.16)" stroke="${C.c}" stroke-width="2" pathLength="1" class="ch-draw ch-radar"/>
      </g>
      ${dots}${labels}
    </svg>`;
    mount(container, svg, title);
  }

  /* BARRE — matrice 1–9 */
  function bars(container, items, opts = {}) {
    const W = 320, H = 200, pad = 26, base = H - 34;
    const max = Math.max(opts.max || 0, ...items.map((i) => i.value), 1);
    const bw = (W - pad * 2) / items.length;
    const g = items.map((it, i) => {
      const h = it.value === 0 ? 4 : ((base - 22) * it.value) / max;
      const x = pad + i * bw + bw * 0.18;
      const col = it.tone === 'bad' ? C.r : it.tone === 'hot' ? C.g : C.c;
      return `
        <rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${h.toFixed(1)}" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="1.4" class="ch-bar" style="--d:${(i * 0.06).toFixed(2)}s"/>
        <rect x="${(x + 2).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="2" fill="${col}" class="ch-cap" style="--d:${(0.5 + i * 0.06).toFixed(2)}s"/>
        <text x="${(x + bw * 0.32).toFixed(1)}" y="${(base - h - 6).toFixed(1)}" text-anchor="middle" class="ch-value" fill="${col}">${it.value === 0 ? '∅' : it.value}</text>
        <text x="${(x + bw * 0.32).toFixed(1)}" y="${base + 16}" text-anchor="middle" class="ch-label">${esc(it.label)}</text>`;
    }).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="ch-svg">
      <line x1="${pad}" y1="${base}" x2="${W - pad}" y2="${base}" stroke="${C.dim}"/>
      ${[0.33, 0.66].map((k) => `<line x1="${pad}" y1="${(base - (base - 22) * k).toFixed(1)}" x2="${W - pad}" y2="${(base - (base - 22) * k).toFixed(1)}" stroke="${C.dim}" stroke-dasharray="2 4"/>`).join('')}
      <g class="ch-glitch-layer">${g}</g>
    </svg>`;
    mount(container, svg, opts.title, opts.legend);
  }

  /* GAUGE — numeri del giorno */
  function gauges(container, items, title = 'Vibrazioni del giorno') {
    const html = items.map((it, i) => {
      const s = single(it.value);
      const master = [11, 22, 33].includes(Number(it.value));
      const frac = master ? 1 : s / 9;
      const col = it.debt ? C.r : it.friction ? C.p : master ? C.g : C.c;
      const r = 34, circ = 2 * Math.PI * r;
      return `<div class="ch-gauge ${it.debt ? 'is-debt' : ''}">
        <svg viewBox="0 0 90 90" class="ch-svg">
          <circle cx="45" cy="45" r="${r}" fill="none" stroke="${C.dim}" stroke-width="6"/>
          <circle cx="45" cy="45" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"
            stroke-dasharray="${(circ * frac).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 45 45)" class="ch-arc" style="--len:${(circ * frac).toFixed(1)};--d:${(i * 0.12).toFixed(2)}s"/>
          ${Array.from({ length: 9 }, (_, k) => {
            const a = (-90 + k * 40) * Math.PI / 180;
            return `<line x1="${(45 + 41 * Math.cos(a)).toFixed(1)}" y1="${(45 + 41 * Math.sin(a)).toFixed(1)}" x2="${(45 + 44 * Math.cos(a)).toFixed(1)}" y2="${(45 + 44 * Math.sin(a)).toFixed(1)}" stroke="${C.dim}"/>`;
          }).join('')}
          <text x="45" y="52" text-anchor="middle" class="ch-gauge-num" fill="${col}">${esc(it.value)}</text>
        </svg>
        <div class="ch-gauge-label">${esc(it.label)}</div>
        <div class="ch-gauge-sub">${esc(it.sub || '')}${it.debt ? ` · <b>${esc(it.debt)}</b>` : ''}</div>
      </div>`;
    }).join('');
    mount(container, `<div class="ch-gauges-row">${html}</div>`, title);
  }

  /* LINEA — anni personali per età */
  function lifeLine(container, rows, opts = {}) {
    if (!rows || !rows.length) return;
    const W = 640, H = 210, pl = 28, pr = 12, pt = 16, pb = 30;
    const minA = rows[0].age, maxA = rows[rows.length - 1].age || minA + 1;
    const x = (a) => pl + ((a - minA) / Math.max(1, maxA - minA)) * (W - pl - pr);
    const y = (v) => pt + (1 - (single(v) - 1) / 8) * (H - pt - pb);
    let d = '';
    rows.forEach((r, i) => {
      const px = x(r.age).toFixed(1), py = y(r.personalYear).toFixed(1);
      if (i === 0) d += `M${px} ${py}`;
      else d += ` H${px} V${py}`;
    });
    const grid = [1, 3, 5, 7, 9].map((v) => `<line x1="${pl}" y1="${y(v).toFixed(1)}" x2="${W - pr}" y2="${y(v).toFixed(1)}" stroke="${C.dim}" stroke-dasharray="2 5"/><text x="${pl - 8}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" class="ch-label">${v}</text>`).join('');
    const step = rows.length > 40 ? 10 : 5;
    const ticks = rows.filter((r) => r.age % step === 0).map((r) => `<text x="${x(r.age).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="ch-label">${r.age}</text>`).join('');
    const marks = rows.map((r) => {
      if (!r.isMissing && !r.isShift && r.age !== opts.currentAge) return '';
      const col = r.age === opts.currentAge ? C.g : r.isMissing ? C.r : C.v;
      const rr = r.age === opts.currentAge ? 5 : 2.6;
      return `<circle cx="${x(r.age).toFixed(1)}" cy="${y(r.personalYear).toFixed(1)}" r="${rr}" fill="${col}" class="ch-pop" style="--d:${(1 + (r.age - minA) * 0.012).toFixed(2)}s"/>`;
    }).join('');
    const now = rows.find((r) => r.age === opts.currentAge);
    const nowLine = now ? `<line x1="${x(now.age).toFixed(1)}" y1="${pt}" x2="${x(now.age).toFixed(1)}" y2="${H - pb}" stroke="${C.g}" stroke-dasharray="3 3" class="ch-now"/><text x="${x(now.age).toFixed(1)}" y="${pt - 4}" text-anchor="middle" class="ch-value" fill="${C.g}">ORA · ${now.age}</text>` : '';
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="ch-svg ch-wide">
      ${grid}${ticks}${nowLine}
      <g class="ch-glitch-layer">
        <path d="${d}" fill="none" stroke="${C.p}" stroke-width="1" transform="translate(1.5 1)" class="ch-ghost"/>
        <path d="${d}" fill="none" stroke="${C.c}" stroke-width="2" pathLength="1" class="ch-draw"/>
      </g>
      ${marks}
    </svg>`;
    const legend = `<span><i style="background:${C.c}"></i>Anno personale</span><span><i style="background:${C.r}"></i>Lezione mancante</span><span><i style="background:${C.v}"></i>Cambio fase</span><span><i style="background:${C.g}"></i>Oggi</span>`;
    mount(container, svg, opts.title || 'Onda degli anni personali', legend);
  }

  /* TIMELINE — giorni dell'Oracolo */
  function timeline(container, days, title = 'Calendario della finestra') {
    if (!days || !days.length) return;
    const W = 640, H = 170, pl = 10, pb = 34, top = 14;
    const bw = (W - pl * 2) / days.length;
    const g = days.map((d, i) => {
      const s = single(d.value);
      const h = ((H - pb - top) * s) / 9;
      const col = d.tone === 'bad' ? C.r : d.tone === 'good' ? C.gr : C.c;
      const xx = pl + i * bw + bw * 0.15;
      return `<rect x="${xx.toFixed(1)}" y="${(H - pb - h).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${h.toFixed(1)}" fill="${col}" fill-opacity="0.24" stroke="${col}" stroke-width="1.2" class="ch-bar" style="--d:${(i * 0.035).toFixed(2)}s"><title>${esc(d.label)} · GP ${esc(d.value)}</title></rect>
        <text x="${(xx + bw * 0.35).toFixed(1)}" y="${(H - pb - h - 4).toFixed(1)}" text-anchor="middle" class="ch-value" fill="${col}" font-size="9">${esc(d.value)}</text>
        ${days.length <= 16 || i % 2 === 0 ? `<text x="${(xx + bw * 0.35).toFixed(1)}" y="${H - pb + 14}" text-anchor="middle" class="ch-label" font-size="8">${esc(d.short || '')}</text>` : ''}`;
    }).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="ch-svg ch-wide">
      <line x1="${pl}" y1="${H - pb}" x2="${W - pl}" y2="${H - pb}" stroke="${C.dim}"/>
      <g class="ch-glitch-layer">${g}</g>
    </svg>`;
    const legend = `<span><i style="background:${C.gr}"></i>Giorno favorevole</span><span><i style="background:${C.c}"></i>Neutro</span><span><i style="background:${C.r}"></i>Attrito / debito</span>`;
    mount(container, svg, title, legend);
  }

  /* VOTI — Consiglio degli esperti */
  function votes(container, v, title = 'Votazione del Consiglio') {
    const total = Math.max(1, v.yes + v.cond + v.no);
    const r = 46, circ = 2 * Math.PI * r;
    let off = 0;
    const seg = [[v.yes, C.gr, 'Favorevoli'], [v.cond, C.g, 'Con condizioni'], [v.no, C.r, 'Contrari']].map(([n, col], i) => {
      const len = (circ * n) / total;
      const s = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 70 70)" class="ch-arc" style="--len:${len.toFixed(1)};--d:${(i * 0.25).toFixed(2)}s"/>`;
      off += len;
      return s;
    }).join('');
    const barsHtml = [[v.yes, C.gr, 'Favorevoli'], [v.cond, C.g, 'Con condizioni'], [v.no, C.r, 'Contrari']].map(([n, col, lab], i) => `
      <div class="ch-vote-row"><span>${lab}</span><div class="ch-vote-track"><div class="ch-vote-fill" style="--w:${((n / total) * 100).toFixed(0)}%;--d:${(0.2 + i * 0.15).toFixed(2)}s;background:${col}"></div></div><b style="color:${col}">${n}</b></div>`).join('');
    const svg = `<div class="ch-votes">
      <svg viewBox="0 0 140 140" class="ch-svg ch-donut">
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="${C.dim}" stroke-width="14"/>
        <g class="ch-glitch-layer">${seg}</g>
        <text x="70" y="68" text-anchor="middle" class="ch-gauge-num" fill="${C.w}">${total}</text>
        <text x="70" y="84" text-anchor="middle" class="ch-label">consiglieri</text>
      </svg>
      <div class="ch-vote-bars">${barsHtml}</div>
    </div>`;
    mount(container, svg, title);
  }

  global.NescCharts = { radar, bars, gauges, lifeLine, timeline, votes, single };
})(typeof window !== 'undefined' ? window : globalThis);
