/* ==========================================================================
   NESC // GRAFICI SVG ANIMATI CON GLITCH + TELEMETRIA ESPLICATIVA (zero librerie)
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

  function mount(container, svg, title, legend, desc, takeaway) {
    if (!container) return;
    container.classList.add('cyber-chart');
    container.innerHTML = `
      ${title ? `<div class="cyber-chart-head"><span class="cyber-chart-title" data-text="${esc(title)}">${esc(title)}</span><span class="cyber-chart-blink">● LIVE</span></div>` : ''}
      ${desc ? `<div class="cyber-chart-desc">${esc(desc)}</div>` : ''}
      <div class="cyber-chart-body">${svg}</div>
      ${legend ? `<div class="cyber-chart-legend">${legend}</div>` : ''}
      ${takeaway ? `<div class="cyber-chart-takeaway">${takeaway}</div>` : ''}
    `;
    container.classList.remove('chart-boot');
    void container.offsetWidth;
    container.classList.add('chart-boot');
  }

  /* 1. RADAR — I 4 Pilastri del Registro numerico di nascita */
  function radar(container, items, titleOrOpts = 'Firma numerica') {
    if (!items || !items.length) return;
    const opts = typeof titleOrOpts === 'string' ? { title: titleOrOpts } : (titleOrOpts || {});
    const title = opts.title || 'Firma numerica di nascita';
    const W = 300, H = 260, cx = 150, cy = 132, R = 74, n = items.length;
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
      const k = Math.max(0.12, Math.min(1, single(it.value) / 9));
      return [cx + R * k * Math.cos(ang(i)), cy + R * k * Math.sin(ang(i))];
    });
    const ptsStr = valPts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
    const labels = items.map((it, i) => {
      const lx = cx + (R + 24) * Math.cos(ang(i));
      const ly = cy + (R + 20) * Math.sin(ang(i));
      return `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="ch-label">${esc(it.label)}</text>
        <text x="${lx.toFixed(1)}" y="${(ly + 14).toFixed(1)}" text-anchor="middle" class="ch-value" fill="${it.debt ? C.r : C.g}">${esc(it.display ?? it.value)}</text>`;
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

    const desc = opts.desc || 'Cosa rappresenta: mappa polare dei 4 numeri fissi di nascita (Cammino dalla data, Espressione dal nome completo, Anima dalle vocali, Personalità dalle consonanti). Più il vertice è esterno (scala 1–9), più la frequenza espande verso la chiusura o la visione globale; i punti rossi indicano un Debito Karmico attivo.';
    const debtItems = items.filter((it) => it.debt);
    const defaultTakeaway = debtItems.length
      ? `<b>Lettura rapida:</b> Rilevato debito karmico su <b>${debtItems.map((d) => `${esc(d.label)} (${esc(typeof d.debt === 'string' ? d.debt : (d.display ?? d.value))})`).join(', ')}</b> — punto di massima vigilanza strutturale.`
      : `<b>Lettura rapida:</b> Assi bilanciati senza debiti karmici primari (${items.map((i) => `${esc(i.label)} ${esc(i.display ?? i.value)}`).join(' · ')}).`;
    const legend = `<span><i style="background:${C.c}"></i>Frequenza attiva</span><span><i style="background:${C.g}"></i>Valore pilastro</span><span><i style="background:${C.r}"></i>Debito karmico</span>`;
    mount(container, svg, title, legend, desc, opts.takeaway !== undefined ? opts.takeaway : defaultTakeaway);
  }

  /* 2. BARRE — Matrice Pitagorica delle lettere del nome (1–9) */
  function bars(container, items, opts = {}) {
    if (!items || !items.length) return;
    const W = 320, H = 210, pad = 22, base = H - 36;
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

    const desc = opts.desc || 'Cosa rappresenta: quante lettere del tuo nome anagrafico cadono su ciascun numero da 1 a 9 (AJS=1, BKT=2, CLU=3, DMV=4, ENW=5, FOX=6, GPY=7, HQZ=8, IR=9). Le colonne con ∅ (zero) sono Lezioni Karmiche Mancanti (punti d’attrito quando il calendario attiva quel numero); le colonne oro sono eccessi ipertrofici.';
    const missing = items.filter((i) => i.value === 0).map((i) => i.label);
    const hyper = items.filter((i) => i.tone === 'hot').map((i) => `${i.label} (${i.value}×)`);
    const defaultTakeaway = `<b>Lettura rapida:</b> ${missing.length ? `Lezioni mancanti scoperte: <b>${esc(missing.join(', '))}</b>.` : 'Nessuna lezione mancante (tutti i numeri 1–9 presenti).'} ${hyper.length ? `Picchi ipertrofici da non disperdere: <b>${esc(hyper.join(', '))}</b>.` : ''}`;
    mount(container, svg, opts.title || 'Matrice lettere 1–9', opts.legend, desc, opts.takeaway !== undefined ? opts.takeaway : defaultTakeaway);
  }

  /* 3. GAUGE — Vibrazioni attive sulla data selezionata */
  function gauges(container, items, titleOrOpts = 'Vibrazioni del giorno') {
    if (!items || !items.length) return;
    const opts = typeof titleOrOpts === 'string' ? { title: titleOrOpts } : (titleOrOpts || {});
    const title = opts.title || 'Vibrazioni temporali della data';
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

    const desc = opts.desc || 'Cosa rappresenta: i 4 quadranti mostrano il meteo collettivo per tutti (Giorno Universale) affiancato ai tuoi 3 cicli attivi (Anno, Mese e Giorno Personale). Se un anello diventa magenta tocca una tua Lezione Mancante; se diventa rosso lampeggia un Debito Karmico attivo nella somma intermedia; in oro indica un Numero Maestro (11, 22, 33).';
    const legend = `<span><i style="background:${C.c}"></i>Flusso standard</span><span><i style="background:${C.g}"></i>Numero Maestro</span><span><i style="background:${C.p}"></i>Lezione mancante</span><span><i style="background:${C.r}"></i>Debito karmico</span>`;
    const activeDebts = items.filter((i) => i.debt);
    const activeFrictions = items.filter((i) => i.friction && !i.debt);
    const defaultTakeaway = activeDebts.length
      ? `<b>Allerta attiva:</b> Debito karmico rilevato su <b>${activeDebts.map((d) => `${esc(d.label)} (${esc(d.debt)})`).join(', ')}</b>.`
      : activeFrictions.length
        ? `<b>Punto d'attrito:</b> <b>${activeFrictions.map((f) => `${esc(f.label)} ${esc(f.value)}`).join(', ')}</b> tocca una tua lezione karmica scoperta.`
        : `<b>Stato quadranti:</b> Nessun debito o lezione scoperta diretta oggi — segui il ritmo del Giorno Personale.`;
    mount(container, `<div class="ch-gauges-row">${html}</div>`, title, legend, desc, opts.takeaway !== undefined ? opts.takeaway : defaultTakeaway);
  }

  /* 4. LINEA — Onda degli Anni Personali lungo l'età (0–100) */
  function lifeLine(container, rows, opts = {}) {
    if (!rows || !rows.length) return;
    const W = 640, H = 210, pl = 28, pr = 12, pt = 18, pb = 30;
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
    const svg = `<div class="ch-scroll-x"><svg viewBox="0 0 ${W} ${H}" class="ch-svg ch-wide">
      ${grid}${ticks}${nowLine}
      <g class="ch-glitch-layer">
        <path d="${d}" fill="none" stroke="${C.p}" stroke-width="1" transform="translate(1.5 1)" class="ch-ghost"/>
        <path d="${d}" fill="none" stroke="${C.c}" stroke-width="2.4" pathLength="1" class="ch-draw"/>
      </g>
      ${marks}
    </svg></div>`;
    const legend = `<span><i style="background:${C.c}"></i>Anno personale (1–9)</span><span><i style="background:${C.r}"></i>Anno su lezione mancante</span><span><i style="background:${C.v}"></i>Cambio Ciclo/Picco</span><span><i style="background:${C.g}"></i>Età attuale</span>`;
    const desc = opts.desc || 'Cosa rappresenta: il ciclo novennale degli Anni Personali lungo l’arco di età (asse orizzontale = età compiuta, asse verticale = vibrazione dell’Anno Personale da 1=semina a 9=chiusura). La linea tratteggiata oro segna dove ti trovi adesso; i pallini viola indicano i cambi strutturali di Ciclo/Picco e quelli rossi gli anni d’esame sulle tue lezioni mancanti.';
    const nextShifts = rows.filter((r) => r.isShift && (opts.currentAge === undefined || r.age >= opts.currentAge)).slice(0, 2).map((r) => `${r.age} anni`);
    const defaultTakeaway = now
      ? `<b>Posizione attuale:</b> Età <b>${now.age} anni</b> in <b>Anno Personale ${now.personalYear}</b>.${nextShifts.length ? ` Prossimi snodi strutturali di fase: <b>${esc(nextShifts.join(', '))}</b>.` : ''}`
      : `<b>Intervallo visualizzato:</b> Da ${minA} a ${maxA} anni (${rows.filter((r) => r.isShift).length} svolte di fase nell'intervallo).`;
    mount(container, svg, opts.title || 'Onda degli anni personali (cicli di 9 anni)', legend, desc, opts.takeaway !== undefined ? opts.takeaway : defaultTakeaway);
  }

  /* 5. TIMELINE — Giorni favorevoli, neutri e ostili dell'Oracolo */
  function timeline(container, days, titleOrOpts = 'Calendario della finestra') {
    if (!days || !days.length) return;
    const opts = typeof titleOrOpts === 'string' ? { title: titleOrOpts } : (titleOrOpts || {});
    const title = opts.title || 'Scansione giornaliera della finestra Oracolo';
    const W = 640, H = 170, pl = 10, pb = 34, top = 14;
    const bw = (W - pl * 2) / days.length;
    const g = days.map((d, i) => {
      const s = single(d.value);
      const h = ((H - pb - top) * s) / 9;
      const col = d.tone === 'bad' ? C.r : d.tone === 'good' ? C.gr : C.c;
      const xx = pl + i * bw + bw * 0.15;
      return `<rect x="${xx.toFixed(1)}" y="${(H - pb - h).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${h.toFixed(1)}" fill="${col}" fill-opacity="0.24" stroke="${col}" stroke-width="1.2" class="ch-bar" style="--d:${(i * 0.035).toFixed(2)}s"><title>${esc(d.label)} · Vibrazione ${esc(d.value)}</title></rect>
        <text x="${(xx + bw * 0.35).toFixed(1)}" y="${(H - pb - h - 5).toFixed(1)}" text-anchor="middle" class="ch-value" fill="${col}">${esc(d.value)}</text>
        ${days.length <= 16 || i % 2 === 0 ? `<text x="${(xx + bw * 0.35).toFixed(1)}" y="${H - pb + 16}" text-anchor="middle" class="ch-label">${esc(d.short || '')}</text>` : ''}`;
    }).join('');
    const svg = `<div class="ch-scroll-x"><svg viewBox="0 0 ${W} ${H}" class="ch-svg ch-wide">
      <line x1="${pl}" y1="${H - pb}" x2="${W - pl}" y2="${H - pb}" stroke="${C.dim}"/>
      <g class="ch-glitch-layer">${g}</g>
    </svg></div>`;
    const legend = `<span><i style="background:${C.gr}"></i>Verde: spinta / azione</span><span><i style="background:${C.c}"></i>Ciano: gestione neutra</span><span><i style="background:${C.r}"></i>Rosso: attrito / debito (evita firme)</span>`;
    const desc = opts.desc || 'Cosa rappresenta: scansione giorno per giorno della finestra temporale. L’altezza e il numero su ogni barra indicano il Giorno Personale attivo in quella data; il colore semaforico incrocia la data con il tuo registro (verde = terreno favorevole per agire, ciano = ordinario, rosso = debito karmico o lezione mancante scoperta).';
    const greens = days.filter((d) => d.tone === 'good').slice(0, 3).map((d) => d.short || d.label);
    const reds = days.filter((d) => d.tone === 'bad').slice(0, 3).map((d) => d.short || d.label);
    const defaultTakeaway = `<b>Finestre chiave:</b> ${greens.length ? `Giorni verdi di massima trazione: <b>${esc(greens.join(', '))}</b>.` : 'Nessun picco verde netto nella finestra.'} ${reds.length ? `Giorni rossi da non forzare: <b>${esc(reds.join(', '))}</b>.` : ''}`;
    mount(container, svg, title, legend, desc, opts.takeaway !== undefined ? opts.takeaway : defaultTakeaway);
  }

  /* 6. VOTI — Bilancia decisionale del Consiglio (Più Prospettive) */
  function votes(container, v, titleOrOpts = 'Votazione del Consiglio') {
    if (!v) return;
    const opts = typeof titleOrOpts === 'string' ? { title: titleOrOpts } : (titleOrOpts || {});
    const title = opts.title || 'Voti del Consiglio';
    const total = Math.max(1, (v.yes || 0) + (v.cond || 0) + (v.no || 0));
    const r = 50, circ = 2 * Math.PI * r;
    let off = 0;
    const seg = [[v.yes || 0, C.gr, 'Favorevoli'], [v.cond || 0, C.g, 'Con condizioni'], [v.no || 0, C.r, 'Contrari']].map(([n, col], i) => {
      const len = (circ * n) / total;
      const s = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="butt" stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 70 70)" class="ch-arc" style="--len:${len.toFixed(1)};--d:${(i * 0.2).toFixed(2)}s"/>`;
      off += len;
      return s;
    }).join('');
    const barsHtml = [[v.yes || 0, C.gr, 'Favorevoli'], [v.cond || 0, C.g, 'Sì con condizioni'], [v.no || 0, C.r, 'Contrari']].map(([n, col, lab], i) => `
      <div class="ch-vote-row"><span>${lab}</span><div class="ch-vote-track"><div class="ch-vote-fill ${n > 0 ? 'is-live' : ''}" style="--w:${((n / total) * 100).toFixed(0)}%;--d:${(0.15 + i * 0.14).toFixed(2)}s;background:${col};color:${col}"></div></div><b style="color:${col}">${n}</b></div>`).join('');
    const svg = `<div class="ch-votes">
      <svg viewBox="0 0 140 140" class="ch-svg ch-donut">
        <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(0,240,255,0.22)" stroke-width="1.2" stroke-dasharray="4 4" class="anim-spin-cw" style="transform-origin:70px 70px;"/>
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="${C.dim}" stroke-width="11"/>
        <circle cx="70" cy="70" r="39" fill="rgba(0,240,255,0.05)" stroke="rgba(255,255,255,0.12)" stroke-width="1" class="anim-pulse-core" style="transform-origin:70px 70px;"/>
        <g class="ch-glitch-layer">${seg}</g>
        <text x="70" y="69" text-anchor="middle" fill="${C.w}" font-size="22" font-weight="800" font-family="Roboto Mono, monospace">${total}</text>
        <text x="70" y="84" text-anchor="middle" fill="#a2acc0" font-size="8.5" font-weight="700" letter-spacing="1.2" font-family="Roboto Mono, monospace">VOTI</text>
      </svg>
      <div class="ch-vote-bars">${barsHtml}</div>
    </div>`;

    const desc = opts.desc || 'Cosa rappresenta: distribuzione netta dei voti espressi dai membri attivi del Consiglio Consultivo (Più Prospettive) sulla tua decisione o sui dati dell’Oracolo. Ogni consigliere è obbligato a schierarsi tra Favorevole (verde), Sì con condizioni (oro) o Contrario (rosso).';
    const verdict = (v.no || 0) >= (v.yes || 0) + (v.cond || 0)
      ? 'Maggioranza di blocco / freno: non procedere senza prima blindare i rischi segnalati.'
      : (v.cond || 0) > 0 || (v.no || 0) > 0
        ? 'Via libera condizionato: procedi solo rispettando la Condizione Chiave del tavolo.'
        : 'Unanimità favorevole: strada libera (verifica comunque eventuali angoli ciechi esterni).';
    const defaultTakeaway = `<b>Esito sintetico:</b> ${verdict}`;
    mount(container, svg, title, null, desc, opts.takeaway !== undefined ? opts.takeaway : defaultTakeaway);
  }

  global.NescCharts = { radar, bars, gauges, lifeLine, timeline, votes, single };
})(typeof window !== 'undefined' ? window : globalThis);
