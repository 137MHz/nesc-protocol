/* ==========================================================================
   NESC // RITRATTO LAMPO & RITUALE MATTUTINO (modules/ritual-pro.js)
   1. Primo avvio "Effetto Wow": Ritratto Lampo sul profilo appena creato
      con 3 azioni immediate (Vedi Oggi, Parla con Nesc, Estrai 1 Carta 3D).
   2. Briefing Mattutino Unificato: aggiunge Date Chiave in arrivo + mosse
      spuntabili del Piano 72 Ore + Story 9:16 direttamente nel Briefing.
   ========================================================================== */
(function (global) {
  'use strict';

  const WELCOMED_KEY = 'nesc_welcomed_profiles_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadWelcomed() {
    try {
      const raw = localStorage.getItem(WELCOMED_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function markWelcomed(profKey) {
    try {
      const arr = loadWelcomed();
      if (!arr.includes(profKey)) {
        arr.push(profKey);
        localStorage.setItem(WELCOMED_KEY, JSON.stringify(arr.slice(-30)));
      }
    } catch (_) {}
  }

  /* ==========================================================================
     1. RITRATTO LAMPO (PRIMO AVVIO PROFILO — "EFFETTO WOW")
     ========================================================================== */
  function maybeShowFirstWelcome(profile, callbacks = {}) {
    if (!profile || !profile.fullName) return;
    const key = `${String(profile.fullName).trim().toLowerCase()}_${profile.birthDateStr || ''}`;
    if (loadWelcomed().includes(key)) return;
    markWelcomed(key);

    // Mostra una card compatta non invadente in cima a Identità (dismissibile con 1 tap)
    const host = $('registroOverviewTiles');
    if (!host) return;
    $('nescFirstWelcomeCard')?.remove();

    const engine = global.NescEngine;
    const todayC = engine?.calculateDateNumbers ? engine.calculateDateNumbers(profile, todayIso()) : null;
    const lp = profile.lifePath;
    const arcana = engine?.getArcanaForNumber ? engine.getArcanaForNumber(lp?.value) : '';

    const card = document.createElement('div');
    card.id = 'nescFirstWelcomeCard';
    card.className = 'm3-surface-box';
    card.style.cssText = 'margin-bottom:0.85rem;padding:0.8rem 0.9rem;border-left:3px solid #39ff88;background:linear-gradient(135deg, rgba(0,240,255,0.08), rgba(57,255,136,0.06));';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;margin-bottom:0.45rem;">
        <div>
          <div style="font-size:0.7rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#39ff88;">✨ Ritratto Lampo • Benvenuto ${esc(profile.callName)}</div>
          <div style="font-size:0.95rem;font-weight:800;margin-top:0.15rem;">
            Cammino ${esc(lp?.label || '—')}${arcana ? ` (${esc(arcana)})` : ''} • Oggi GP ${esc(todayC?.personalDay?.value || '—')}
          </div>
          <div class="m3-helper-text" style="margin:0.2rem 0 0;font-size:0.78rem;">
            Scegli da dove iniziare subito la tua sessione:
          </div>
        </div>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnDismissWelcomeCard" aria-label="Chiudi" style="min-height:26px;padding:0.1rem 0.45rem;">✕</button>
      </div>
      <div class="bar-btns" style="gap:0.4rem;flex-wrap:wrap;">
        <button type="button" class="m3-btn m3-btn-filled m3-btn-sm" id="btnWelcomeGoOggi">⚡ Vedi Oggi</button>
        <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnWelcomeGoChat">💬 Chiedi a Nesc</button>
        <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" id="btnWelcomeDraw1">🂠 Estrai 1 Carta (3D)</button>
      </div>
    `;

    host.prepend(card);
    $('btnDismissWelcomeCard')?.addEventListener('click', () => card.remove());
    $('btnWelcomeGoOggi')?.addEventListener('click', () => {
      card.remove();
      callbacks.onGoOggi?.();
    });
    $('btnWelcomeGoChat')?.addEventListener('click', () => {
      card.remove();
      callbacks.onGoChat?.();
    });
    $('btnWelcomeDraw1')?.addEventListener('click', () => {
      card.remove();
      global.NescLamePro?.openFanDrawModal?.(1);
    });
  }

  /* ==========================================================================
     2. RITUALE MATTUTINO UNIFICATO (BRIEFING + DATE CHIAVE + PIANO 72H)
     ========================================================================== */
  function enhanceBriefingModal() {
    const body = $('briefingModalBody') || $('briefingBody');
    if (!body) return;
    $('briefingRitualExtra')?.remove();

    const wrap = document.createElement('div');
    wrap.id = 'briefingRitualExtra';
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.gap = '0.55rem';
    wrap.style.marginTop = '0.55rem';

    // 1. Prossime Date Chiave (da key-dates.js)
    const today = todayIso();
    const upcomingDates = (global.NescKeyDates?.loadList?.() || []).filter((d) => d.dateIso >= today).slice(0, 2);
    if (upcomingDates.length) {
      const kdHtml = upcomingDates.map((d) => {
        const dtIt = d.dateIso.split('-').reverse().join('/');
        return `<div style="font-size:0.84rem;margin-top:0.2rem;">📌 <strong>${esc(dtIt)}</strong> — ${esc(d.title)}</div>`;
      }).join('');
      wrap.innerHTML += `
        <div class="m3-surface-box" style="border-left:3px solid #ffc857;">
          <div class="nesc-v2-overline" style="color:#ffc857;">📅 Prossime Date Chiave</div>
          ${kdHtml}
        </div>
      `;
    }

    // 2. Mosse di Oggi del Piano 72 Ore (spuntabili direttamente nel Briefing!)
    try {
      const storeRaw = localStorage.getItem('nesc_piano72_v1');
      const store = storeRaw ? JSON.parse(storeRaw) : null;
      const pKey = global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
      const plan = store?.profiles?.[pKey] || null;
      if (plan && Array.isArray(plan.days)) {
        const todayPlanIdx = plan.days.findIndex((d) => d.iso === today);
        const dayObj = todayPlanIdx !== -1 ? plan.days[todayPlanIdx] : plan.days[0];
        const dayIdx = todayPlanIdx !== -1 ? todayPlanIdx : 0;
        if (dayObj && Array.isArray(dayObj.tasks) && dayObj.tasks.length) {
          wrap.innerHTML += `
            <div class="m3-surface-box" style="border-left:3px solid #39ff88;">
              <div class="nesc-v2-overline" style="color:#39ff88;">🎯 Piano 72 Ore • ${esc(plan.goal)}</div>
              <div style="display:flex;flex-direction:column;gap:0.3rem;margin-top:0.3rem;">
                ${dayObj.tasks.map((t, ti) => `
                  <label style="display:flex;align-items:flex-start;gap:0.45rem;font-size:0.83rem;cursor:pointer;${t.done ? 'opacity:0.55;text-decoration:line-through;' : ''}">
                    <input type="checkbox" data-br-p72-day="${dayIdx}" data-br-p72-task="${ti}" ${t.done ? 'checked' : ''} style="margin-top:0.18rem;" />
                    <span>${esc(t.text)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `;
        }
      }
    } catch (_) {}

    if (wrap.innerHTML.trim()) {
      body.appendChild(wrap);
      wrap.querySelectorAll('[data-br-p72-day]').forEach((chk) => {
        chk.addEventListener('change', (e) => {
          try {
            const di = Number(e.currentTarget.getAttribute('data-br-p72-day'));
            const ti = Number(e.currentTarget.getAttribute('data-br-p72-task'));
            const raw = localStorage.getItem('nesc_piano72_v1');
            const st = raw ? JSON.parse(raw) : null;
            const pk = global.NescAuthSync?.getActiveProfileKey?.() || '__default__';
            if (st?.profiles?.[pk]?.days?.[di]?.tasks?.[ti]) {
              st.profiles[pk].days[di].tasks[ti].done = e.currentTarget.checked;
              localStorage.setItem('nesc_piano72_v1', JSON.stringify(st));
              e.currentTarget.parentElement.style.opacity = e.currentTarget.checked ? '0.55' : '1';
              e.currentTarget.parentElement.style.textDecoration = e.currentTarget.checked ? 'line-through' : 'none';
            }
          } catch (_) {}
        });
      });
    }
  }

  global.NescRitualPro = {
    maybeShowFirstWelcome,
    enhanceBriefingModal
  };
})(typeof window !== 'undefined' ? window : globalThis);
