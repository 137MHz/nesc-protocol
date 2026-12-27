(function (global) {
  'use strict';

  const LAUNCHER_ICONS = [
    { id: 'default', alias: 'MainActivityAliasDefault', name: 'Arcano NESC', bg: '#080714', c1: '#00f0ff', c2: '#ff2bd6', c3: '#ffc857', glyph: 'nesc_arcano' },
    { id: 'gold', alias: 'MainActivityAliasGold', name: 'XIX Il Sole', bg: '#0d0904', c1: '#ffc857', c2: '#ff8a3d', c3: '#eaf6ff', glyph: 'sun_card' },
    { id: 'crimson', alias: 'MainActivityAliasCrimson', name: 'XVI La Torre', bg: '#13050a', c1: '#ff3b5c', c2: '#ffc857', c3: '#00f0ff', glyph: 'tower_card' },
    { id: 'matrix', alias: 'MainActivityAliasMatrix', name: 'I Il Mago', bg: '#040e07', c1: '#39ff88', c2: '#00f0ff', c3: '#eaf6ff', glyph: 'magician_card' },
    { id: 'void', alias: 'MainActivityAliasVoid', name: 'II La Papessa', bg: '#0a0516', c1: '#b9a3ff', c2: '#ff2bd6', c3: '#00f0ff', glyph: 'priestess_card' },
    { id: 'solar', alias: 'MainActivityAliasSolar', name: 'X La Ruota', bg: '#120a04', c1: '#ff8a3d', c2: '#ffc857', c3: '#ff2bd6', glyph: 'wheel_card' },
    { id: 'ice', alias: 'MainActivityAliasIce', name: 'XVII La Stella', bg: '#040d16', c1: '#00f0ff', c2: '#7dd3fc', c3: '#ffc857', glyph: 'star_card' },
    { id: 'noir', alias: 'MainActivityAliasNoir', name: 'XIII L\'Arcano', bg: '#08080c', c1: '#eaf6ff', c2: '#94a3b8', c3: '#ff3b5c', glyph: 'death_card' },
    { id: 'moon', alias: 'MainActivityAliasMoon', name: 'XVIII La Luna', bg: '#060818', c1: '#ffc857', c2: '#00f0ff', c3: '#b9a3ff', glyph: 'moon_card' },
    { id: 'eye', alias: 'MainActivityAliasEye', name: 'XXI Il Mondo', bg: '#090614', c1: '#ff2bd6', c2: '#00f0ff', c3: '#ffc857', glyph: 'world_card' }
  ];

  function renderTarotHudIcon(icon) {
    const { bg, c1, c2, c3, glyph } = icon;
    let inner = '';

    if (glyph === 'sun_card') {
      inner = `<circle cx="54" cy="54" r="14" fill="${c1}26" stroke="${c1}" stroke-width="2.6"/>
        <circle cx="54" cy="54" r="5" fill="${c2}"/>
        <path d="M54 27v7M54 74v7M27 54h7M74 54h7M35 35l5 5M68 68l5 5M73 35l-5 5M40 68l-5 5" stroke="${c1}" stroke-width="2.2" stroke-linecap="round"/>`;
    } else if (glyph === 'tower_card') {
      inner = `<rect x="44" y="42" width="20" height="34" fill="${c1}22" stroke="${c1}" stroke-width="2.4"/>
        <polygon points="41,40 48,32 54,38 60,32 67,40" fill="none" stroke="${c2}" stroke-width="2"/>
        <path d="M72 24L52 44h9L42 64" fill="none" stroke="${c2}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (glyph === 'magician_card') {
      inner = `<path d="M36 39c0-5 8-5 12 0l12 10c4 5 12 5 12 0s-8-5-12 0L48 39c-4-5-12-5-12 0z" fill="none" stroke="${c1}" stroke-width="2.3"/>
        <line x1="54" y1="48" x2="54" y2="79" stroke="${c2}" stroke-width="2.6" stroke-linecap="round"/>
        <polygon points="54,44 60,54 48,54" fill="${c1}"/>`;
    } else if (glyph === 'priestess_card') {
      inner = `<rect x="34" y="34" width="6" height="40" fill="none" stroke="${c1}" stroke-width="2"/>
        <rect x="68" y="34" width="6" height="40" fill="none" stroke="${c2}" stroke-width="2"/>
        <path d="M58 38a14 14 0 1 0 8 24 10 10 0 0 1-8-24z" fill="${c3}33" stroke="${c3}" stroke-width="2.2"/>`;
    } else if (glyph === 'wheel_card') {
      inner = `<circle cx="54" cy="54" r="22" fill="${c1}1a" stroke="${c1}" stroke-width="2.5"/>
        <circle cx="54" cy="54" r="8" fill="none" stroke="${c2}" stroke-width="2.2"/>
        <path d="M54 32v44M32 54h44M38 38l32 32M70 38L38 70" stroke="${c2}" stroke-width="1.6"/>`;
    } else if (glyph === 'star_card') {
      inner = `<polygon points="54,27 59,46 78,48 63,59 68,78 54,67 40,78 45,59 30,48 49,46" fill="${c1}22" stroke="${c1}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="54" cy="54" r="4.5" fill="${c3}"/>
        <path d="M32 82q11-5 22 0t22 0" fill="none" stroke="${c2}" stroke-width="1.8" stroke-linecap="round"/>`;
    } else if (glyph === 'death_card') {
      inner = `<circle cx="54" cy="54" r="19" fill="none" stroke="${c2}" stroke-width="1.8" stroke-dasharray="4 3"/>
        <path d="M38 36c16-10 34-4 36 12-6-6-18-6-26 2L38 76" fill="none" stroke="${c1}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="54" cy="54" r="4" fill="${c3}"/>`;
    } else if (glyph === 'moon_card') {
      inner = `<rect x="33" y="48" width="10" height="28" fill="none" stroke="${c3}" stroke-width="1.8"/>
        <rect x="65" y="48" width="10" height="28" fill="none" stroke="${c3}" stroke-width="1.8"/>
        <path d="M59 30a15 15 0 1 0 9 26 11 11 0 0 1-9-26z" fill="${c1}33" stroke="${c1}" stroke-width="2.4"/>`;
    } else if (glyph === 'world_card') {
      inner = `<ellipse cx="54" cy="54" rx="18" ry="25" fill="${c1}18" stroke="${c1}" stroke-width="2.4"/>
        <ellipse cx="54" cy="54" rx="11" ry="7" fill="none" stroke="${c2}" stroke-width="2.2"/>
        <circle cx="54" cy="54" r="3.5" fill="${c3}"/>`;
    } else {
      // default: Arcano NESC (Piramide + Occhio + Orbita)
      inner = `<circle cx="54" cy="54" r="24" fill="none" stroke="${c1}" stroke-width="2.2" stroke-dasharray="6 3"/>
        <polygon points="54,30 76,70 32,70" fill="${c2}22" stroke="${c2}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="54" cy="57" rx="9" ry="5.2" fill="none" stroke="${c1}" stroke-width="2"/>
        <circle cx="54" cy="57" r="2.6" fill="${c3}"/>`;
    }

    // Cornice ottagonale stile Carte Tarocchi NESC dentro safe-zone Pixel
    return `<svg viewBox="0 0 108 108" width="58" height="58" xmlns="http://www.w3.org/2000/svg" style="border-radius:50%;display:block;border:2px solid ${c1}88;box-shadow:0 0 12px ${c1}33;">
      <rect width="108" height="108" fill="${bg}"/>
      <polygon points="28,16 80,16 92,28 92,80 80,92 28,92 16,80 16,28" fill="none" stroke="${c1}" stroke-width="1.4" opacity="0.72"/>
      <polygon points="32,20 76,20 88,32 88,76 76,88 32,88 20,76 20,32" fill="none" stroke="${c2}" stroke-width="0.8" opacity="0.4"/>
      <circle cx="26" cy="26" r="1.6" fill="${c3}"/><circle cx="82" cy="26" r="1.6" fill="${c3}"/>
      <circle cx="26" cy="82" r="1.6" fill="${c3}"/><circle cx="82" cy="82" r="1.6" fill="${c3}"/>
      ${inner}
    </svg>`;
  }

  function updateBrowserFavicon(icon) {
    try {
      const svg = renderTarotHudIcon(icon).replace('width="58" height="58"', 'width="108" height="108"');
      const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      const link = document.querySelector('link[rel="icon"]');
      if (link) link.href = uri;
    } catch (_) {}
  }

  async function applyLauncherIcon(iconId) {
    const icon = LAUNCHER_ICONS.find((x) => x.id === iconId) || LAUNCHER_ICONS[0];
    updateBrowserFavicon(icon);

    const plugin = global.Capacitor?.Plugins?.NescLauncherIcon;
    if (plugin && typeof plugin.setIcon === 'function') {
      try {
        await plugin.setIcon({ alias: icon.alias });
        return { native: true, icon };
      } catch (err) {
        console.warn('NescLauncherIcon error:', err);
        return { native: false, error: err?.message, icon };
      }
    }
    return { native: false, icon };
  }

  function renderSettingsGrid(containerEl, selectedId, onSelect) {
    if (!containerEl) return;
    const activeId = LAUNCHER_ICONS.some((x) => x.id === selectedId) ? selectedId : 'default';
    const badge = document.getElementById('settingsLauncherBadge');
    const activeObj = LAUNCHER_ICONS.find((x) => x.id === activeId) || LAUNCHER_ICONS[0];
    if (badge) badge.textContent = activeObj.name;

    containerEl.innerHTML = LAUNCHER_ICONS.map((ic) => {
      const isAct = ic.id === activeId;
      return `
        <button type="button" class="m3-btn ${isAct ? 'm3-btn-tonal' : 'm3-btn-outlined'}" data-launcher-icon="${ic.id}" style="display:flex;flex-direction:column;align-items:center;gap:0.35rem;padding:0.55rem 0.35rem;height:auto;${isAct ? `border-color:${ic.c1};box-shadow:0 0 12px ${ic.c1}44;` : ''}">
          ${renderTarotHudIcon(ic)}
          <span style="font-size:0.71rem;line-height:1.15;text-align:center;">${ic.name}</span>
        </button>
      `;
    }).join('');

    if (!containerEl.dataset.delegated) {
      containerEl.dataset.delegated = '1';
      containerEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-launcher-icon]');
        if (!btn) return;
        const id = btn.dataset.launcherIcon;
        if (typeof onSelect === 'function') onSelect(id);
      });
    }
  }

  global.NescLauncherIcons = {
    LAUNCHER_ICONS,
    renderSettingsGrid,
    applyLauncherIcon
  };
})(typeof window !== 'undefined' ? window : globalThis);
