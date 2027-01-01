/* ==========================================================================
   NESC // LAME PRO & STORY 9:16 EXPORTER (modules/lame-pro.js)
   1. Barra live "🃏 Tavolo Lame" (Carta del Giorno + Switch Mazzo + Pesca 3D)
   2. Pesca Intuitiva a Ventaglio con Flip 3D e feedback aptico (1 o 3 Lame)
   3. Generatore Card Social 9:16 (PNG 1080×1920 OLED, Scarica & Condividi)
   ========================================================================== */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDailyCard() {
    const deck = global.NescEngine?.FULL_TAROT_DECK || [];
    if (!deck.length) return null;
    const profile = global.NescBridge?.getProfile?.();
    const seed = Number(todayIso().replace(/-/g, '')) + (profile?.lifePath?.single || 0);
    return deck[seed % deck.length];
  }

  /* ==========================================================================
     1. BARRA LIVE "🃏 TAVOLO LAME" IN CIMA A #menu-tarocchi
     ========================================================================== */
  function renderLiveBar(activeDeckMode, onSwitchDeck) {
    const host = $('lameOverviewCharts');
    const menu = $('menu-tarocchi');
    if (!menu) return;

    let bar = $('lameLiveBarHost');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'lameLiveBarHost';
      bar.style.marginBottom = '0.85rem';
      if (host && host.parentNode) host.parentNode.insertBefore(bar, host);
      else menu.prepend(bar);
    }

    const daily = getDailyCard();
    const dossiers = (global.NescAuthSync?.loadLocalHistory?.() || []).filter((d) =>
      ['tarocchi', 'albero', 'sibilla'].includes(d.type)
    );

    bar.innerHTML = `
      <div class="m3-surface-box" style="padding:0.65rem 0.75rem;border-left:3px solid #b8a4ff;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;margin-bottom:0.4rem;flex-wrap:wrap;">
          <span style="font-size:0.7rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--md-on-surface-variant);">🃏 Tavolo Lame • ${dossiers.length} stese salvate</span>
          ${daily ? `<button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnLameDailyStory" style="min-height:24px;padding:0.1rem 0.45rem;font-size:0.69rem;">📸 Story 9:16</button>` : ''}
        </div>
        <div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;">
          ${daily ? `<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnLameDailyCardChip" style="font-size:0.74rem;">✨ Oggi: ${esc(daily.displayName || daily.name)}</button>` : ''}
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnLameOpenFanDraw" style="font-size:0.74rem;border-color:rgba(0,240,255,0.45);color:#00f0ff;">🂠 Pesca a Ventaglio (3D)</button>
          <button type="button" class="m3-btn ${activeDeckMode === 'tarocchi' ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" id="btnLameQuickTarot" style="font-size:0.74rem;">Tarocchi 78</button>
          <button type="button" class="m3-btn ${activeDeckMode === 'sibilla' ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" id="btnLameQuickSibilla" style="font-size:0.74rem;">Sibilla 52</button>
        </div>
      </div>
    `;

    $('btnLameDailyCardChip')?.addEventListener('click', () => {
      if (daily) global.NescBridge?.openCardModal?.(daily, false, global.NescEngine?.FULL_TAROT_DECK);
    });
    $('btnLameOpenFanDraw')?.addEventListener('click', () => openFanDrawModal());
    $('btnLameQuickTarot')?.addEventListener('click', () => {
      if (typeof onSwitchDeck === 'function') onSwitchDeck('tarocchi');
    });
    $('btnLameQuickSibilla')?.addEventListener('click', () => {
      if (typeof onSwitchDeck === 'function') onSwitchDeck('sibilla');
    });
    $('btnLameDailyStory')?.addEventListener('click', () => {
      if (!daily) return;
      const profile = global.NescBridge?.getProfile?.();
      exportStoryCard({
        kind: 'CARTA DEL GIORNO',
        title: daily.displayName || daily.name,
        subtitle: `${todayIso().split('-').reverse().join('/')}${profile ? ` • ${profile.callName}` : ''}`,
        badge: '78 ARCANI RWS',
        accent: '#00f0ff',
        lines: [
          daily.upright || daily.keywords || 'Energia guida della giornata.',
          daily.advice ? `Mossa: ${daily.advice}` : 'Osserva dove si manifesta questo archetipo oggi.'
        ]
      });
    });
  }

  /* ==========================================================================
     2. PESCA INTUITIVA A VENTAGLIO CON FLIP 3D E APTICA
     ========================================================================== */
  function openFanDrawModal(defaultCount = 3) {
    const deck = global.NescEngine?.FULL_TAROT_DECK || [];
    if (!deck.length) return;
    $('nescFanOverlay')?.remove();

    let targetCount = defaultCount === 1 ? 1 : 3;
    const shuffled = [...deck].sort(() => Math.random() - 0.5).slice(0, 11);
    let picked = [];

    const overlay = document.createElement('div');
    overlay.className = 'nesc-fan-overlay';
    overlay.id = 'nescFanOverlay';

    const renderSheet = () => {
      const remaining = Math.max(0, targetCount - picked.length);
      const fanCardsHtml = shuffled.map((card, i) => {
        const angle = (i - 5) * 4.5;
        const lift = Math.abs(i - 5) * 2.2;
        const isPicked = picked.some((p) => p.idx === i);
        return `<button type="button" class="nesc-fan-card ${isPicked ? 'is-picked' : ''}" data-fan-idx="${i}" style="transform:rotate(${angle}deg) translateY(${lift}px);" aria-label="Pesca carta ${i + 1}">✦</button>`;
      }).join('');

      const roles = targetCount === 1 ? ['Verdetto Diretto'] : ['1. Situazione', '2. Ostacolo / Leva', '3. Esito'];
      const pickedHtml = picked.length
        ? `<div class="nesc-flip-grid">${picked.map((item, pos) => {
            const c = item.card;
            return `
              <div class="nesc-flip-stage">
                <div class="nesc-flip-card ${item.flipped ? 'is-flipped' : ''}" data-flip-pos="${pos}">
                  <div class="nesc-flip-face nesc-flip-front">
                    <div style="font-size:1.5rem;">✦</div>
                    <div style="font-size:0.72rem;margin-top:0.35rem;">${esc(roles[pos] || '')}</div>
                  </div>
                  <div class="nesc-flip-face nesc-flip-back">
                    <div style="font-size:0.68rem;font-weight:700;color:#00f0ff;text-transform:uppercase;margin-bottom:0.2rem;">${esc(roles[pos] || '')}</div>
                    <div style="font-size:0.88rem;font-weight:800;margin-bottom:0.25rem;">${esc(c.displayName || c.name)}${item.rev ? ' (Rov.)' : ''}</div>
                    <div style="font-size:0.75rem;line-height:1.38;color:var(--md-on-surface-variant);">${esc((item.rev ? (c.reversed || c.upright) : c.upright) || c.keywords || '')}</div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}</div>`
        : '<div class="m3-helper-text" style="text-align:center;">Tocca una carta coperta dal ventaglio sopra per girarla in 3D.</div>';

      const done = picked.length >= targetCount;

      overlay.innerHTML = `
        <div class="nesc-fan-sheet">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.55rem;">
            <div>
              <span class="m3-overline">Estrazione Intuitiva 3D</span>
              <h3 style="margin:0.1rem 0 0;">🂠 Pesca a Ventaglio</h3>
            </div>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnCloseFanModal" aria-label="Chiudi">✕</button>
          </div>
          <div class="bar-btns" style="gap:0.4rem;margin-bottom:0.55rem;flex-wrap:wrap;">
            <button type="button" class="m3-btn ${targetCount === 1 ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-fan-mode="1">1 Carta (Lampo)</button>
            <button type="button" class="m3-btn ${targetCount === 3 ? 'm3-btn-tonal' : 'm3-btn-outlined'} m3-btn-sm" data-fan-mode="3">3 Carte (Triade)</button>
            <span class="m3-badge-tonal" style="margin-left:auto;font-size:0.72rem;">${done ? '✓ Estrazione completa' : `Scegli ancora ${remaining}`}</span>
          </div>
          <div class="nesc-fan-deck">${fanCardsHtml}</div>
          ${pickedHtml}
          <div class="bar-btns" style="margin-top:0.8rem;gap:0.45rem;flex-wrap:wrap;">
            ${done ? '<button type="button" class="m3-btn m3-btn-filled m3-btn-sm" id="btnFanSaveDossier">💾 Salva in Dossier</button>' : ''}
            ${done ? '<button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnFanStory">📸 Story 9:16</button>' : ''}
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnFanReset">↻ Mescola</button>
          </div>
        </div>
      `;

      $('btnCloseFanModal')?.addEventListener('click', () => overlay.remove());
      overlay.querySelectorAll('[data-fan-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          targetCount = Number(b.getAttribute('data-fan-mode')) === 1 ? 1 : 3;
          picked = [];
          renderSheet();
        });
      });

      overlay.querySelectorAll('[data-fan-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          if (picked.length >= targetCount) return;
          const idx = Number(b.getAttribute('data-fan-idx'));
          if (picked.some((p) => p.idx === idx)) return;
          const rev = Math.random() < 0.25;
          const newEntry = { idx, card: shuffled[idx], rev, flipped: false };
          picked.push(newEntry);
          global.NescBridge?.haptic?.(25);
          renderSheet();
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              newEntry.flipped = true;
              const flipEl = overlay.querySelector(`[data-flip-pos="${picked.length - 1}"]`);
              flipEl?.classList.add('is-flipped');
            });
          });
        });
      });

      $('btnFanReset')?.addEventListener('click', () => {
        shuffled.sort(() => Math.random() - 0.5);
        picked = [];
        renderSheet();
      });

      $('btnFanSaveDossier')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const txt = picked.map((p, i) => `${roles[i] || `Carta ${i + 1}`}: ${p.card.displayName || p.card.name}${p.rev ? ' (Rovesciata)' : ''} — ${(p.rev ? (p.card.reversed || p.card.upright) : p.card.upright) || ''}`).join('\n');
        global.NescBridge?.saveDossier?.({
          type: 'tarocchi',
          title: `[Pesca 3D] ${picked.map((p) => p.card.name).join(' • ').slice(0, 56)}`,
          question: `Estrazione Intuitiva 3D (${targetCount} ${targetCount === 1 ? 'Lama' : 'Lame'})`,
          readingDate: todayIso(),
          plainText: txt,
          outputText: txt
        });
        btn.textContent = '✓ Salvato in Dossier';
        btn.disabled = true;
        global.NescBridge?.toast?.('Estrazione 3D salvata nei Dossier.', 'ok');
      });

      $('btnFanStory')?.addEventListener('click', () => {
        exportStoryCard({
          kind: `ESTRAZIONE 3D • ${targetCount} ${targetCount === 1 ? 'LAMA' : 'LAME'}`,
          title: picked.map((p) => p.card.name).join(' · '),
          subtitle: todayIso().split('-').reverse().join('/'),
          badge: 'TAROCCHI RWS',
          accent: '#ff2bd6',
          lines: picked.map((p, i) => `${roles[i] || i + 1}: ${p.card.displayName || p.card.name}${p.rev ? ' (Rov.)' : ''} — ${((p.rev ? p.card.reversed : p.card.upright) || '').slice(0, 95)}`)
        });
      });
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
    document.body.appendChild(overlay);
    renderSheet();
  }

  /* ==========================================================================
     3. GENERATORE SOCIAL CARD 9:16 (1080×1920 OLED PNG + SHARE NATIVO)
     ========================================================================== */
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let curY = y;
    let count = 0;
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        curY += lineHeight;
        count++;
        if (count >= maxLines) return curY;
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line && count < maxLines) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  function exportStoryCard({ kind = 'NESC', title = '', subtitle = '', badge = 'NESC PRO', accent = '#00f0ff', lines = [] }) {
    $('nescStoryOverlay')?.remove();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    // Sfondo True OLED #000000 + alone sfumato
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 1080, 1920);
    const grad = ctx.createRadialGradient(540, 420, 40, 540, 420, 780);
    grad.addColorStop(0, `${accent}28`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Cornice OLED minimal
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 4;
    ctx.strokeRect(54, 54, 972, 1812);

    // Header badge
    ctx.fillStyle = accent;
    ctx.font = '700 32px monospace';
    ctx.fillText(String(kind).toUpperCase(), 110, 180);

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '600 28px sans-serif';
    ctx.fillText(String(subtitle || ''), 110, 232);

    // Titolo principale
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 66px sans-serif';
    let nextY = wrapCanvasText(ctx, title, 110, 360, 860, 78, 3);

    // Linea divisoria neon
    ctx.fillStyle = accent;
    ctx.fillRect(110, nextY + 18, 180, 6);
    nextY += 86;

    // Righe contenuto dentro box scuro
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(96, nextY - 24, 888, 1020);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(96, nextY - 24, 888, 1020);

    let bodyY = nextY + 46;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 36px sans-serif';
    (lines || []).slice(0, 5).forEach((ln) => {
      bodyY = wrapCanvasText(ctx, `• ${ln}`, 136, bodyY, 808, 52, 4) + 34;
    });

    // Footer watermark NESC
    ctx.fillStyle = accent;
    ctx.font = '800 38px monospace';
    ctx.fillText('NESC // PROTOCOLLO KARMICO', 110, 1745);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '600 26px monospace';
    ctx.fillText(`${badge} • 100% ON-DEVICE`, 110, 1795);

    const dataUrl = canvas.toDataURL('image/png');

    const overlay = document.createElement('div');
    overlay.className = 'nesc-fan-overlay';
    overlay.id = 'nescStoryOverlay';
    overlay.innerHTML = `
      <div class="nesc-fan-sheet" style="max-width:380px;text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
          <strong style="font-size:0.9rem;">📸 Story 9:16 Pronta</strong>
          <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnCloseStoryModal">✕</button>
        </div>
        <img src="${dataUrl}" alt="NESC Story Card 9:16" class="nesc-story-preview-img" />
        <div class="bar-btns" style="justify-content:center;gap:0.5rem;">
          <button type="button" class="m3-btn m3-btn-filled m3-btn-sm" id="btnStoryShare">📤 Condividi</button>
          <a href="${dataUrl}" download="nesc-story-${todayIso()}.png" class="m3-btn m3-btn-tonal m3-btn-sm" style="text-decoration:none;">📥 Scarica PNG</a>
        </div>
      </div>
    `;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
    document.body.appendChild(overlay);
    $('btnCloseStoryModal')?.addEventListener('click', () => overlay.remove());
    $('btnStoryShare')?.addEventListener('click', async () => {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `nesc-story-${todayIso()}.png`, { type: 'image/png' });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'NESC — Protocollo Karmico', files: [file] });
          return;
        }
      } catch (_) {}
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `nesc-story-${todayIso()}.png`;
      a.click();
      global.NescBridge?.toast?.('Card PNG salvata sul dispositivo.', 'ok');
    });
  }

  global.NescLamePro = {
    renderLiveBar,
    openFanDrawModal,
    exportStoryCard
  };
})(typeof window !== 'undefined' ? window : globalThis);
