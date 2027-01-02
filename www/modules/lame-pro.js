/* ==========================================================================
   NESC // STORY 9:16 EXPORTER NATIVO ANDROID & WEB (modules/lame-pro.js)
   Genera Card Social 9:16 PNG (1080×1920 True OLED) con salvataggio nativo
   Android (@capacitor/filesystem) e condivisione nativa (@capacitor/share),
   più fallback desktop web.
   ========================================================================== */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function isNativeCapacitor() {
    try {
      return Boolean(global.Capacitor && typeof global.Capacitor.isNativePlatform === 'function' && global.Capacitor.isNativePlatform());
    } catch (_) {
      return false;
    }
  }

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

  async function saveStoryPngNativeOrWeb(dataUrl, fileName) {
    const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;

    if (isNativeCapacitor()) {
      const fs = global.Capacitor?.Plugins?.Filesystem;
      const sharePlugin = global.Capacitor?.Plugins?.Share;
      if (fs && typeof fs.writeFile === 'function') {
        try {
          await fs.writeFile({
            path: `Download/${fileName}`,
            data: base64Data,
            directory: 'EXTERNAL_STORAGE',
            recursive: true
          });
          global.NescBridge?.toast?.(`Story salvata in Download (${fileName}).`, 'ok');
          return true;
        } catch (_) {}

        try {
          const docRes = await fs.writeFile({
            path: `NESC/${fileName}`,
            data: base64Data,
            directory: 'DOCUMENTS',
            recursive: true
          });
          global.NescBridge?.toast?.(`Story salvata in Documenti/NESC (${fileName}).`, 'ok');
          if (sharePlugin && typeof sharePlugin.share === 'function' && docRes?.uri) {
            try { await sharePlugin.share({ title: 'Story NESC', url: docRes.uri, dialogTitle: 'Salva o condividi Story NESC' }); } catch (_) {}
          }
          return true;
        } catch (_) {}

        try {
          const cacheRes = await fs.writeFile({
            path: fileName,
            data: base64Data,
            directory: 'CACHE',
            recursive: true
          });
          if (sharePlugin && typeof sharePlugin.share === 'function' && cacheRes?.uri) {
            await sharePlugin.share({ title: 'Story NESC', url: cacheRes.uri, dialogTitle: 'Salva Story NESC' });
            global.NescBridge?.toast?.('Seleziona Galleria / File per salvare.', 'ok');
            return true;
          }
        } catch (_) {}
      }
    }

    // Fallback Web / Desktop
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      global.NescBridge?.toast?.(`Story scaricata (${fileName}).`, 'ok');
      return true;
    } catch (_) {
      global.NescBridge?.toast?.('Impossibile scaricare il PNG su questo browser.', 'err');
      return false;
    }
  }

  async function shareStoryPngNativeOrWeb(dataUrl, fileName, title = 'NESC — Protocollo Karmico') {
    const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;

    if (isNativeCapacitor()) {
      const fs = global.Capacitor?.Plugins?.Filesystem;
      const sharePlugin = global.Capacitor?.Plugins?.Share;
      if (fs && typeof fs.writeFile === 'function' && sharePlugin && typeof sharePlugin.share === 'function') {
        try {
          const cacheRes = await fs.writeFile({
            path: fileName,
            data: base64Data,
            directory: 'CACHE',
            recursive: true
          });
          if (cacheRes?.uri) {
            await sharePlugin.share({
              title,
              url: cacheRes.uri,
              dialogTitle: 'Condividi Story NESC'
            });
            return true;
          }
        } catch (_) {}
      }
    }

    // Web Share API (se supportata con file)
    try {
      const blob = await (await fetch(dataUrl)).blob();
      if (navigator.share && typeof File === 'function') {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title, files: [file] });
          return true;
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return false;
    }

    // Fallback automatico al salvataggio diretto
    return saveStoryPngNativeOrWeb(dataUrl, fileName);
  }

  function exportStoryCard({ kind = 'NESC', title = '', subtitle = '', badge = 'NESC PRO', accent = '#00f0ff', lines = [] }) {
    $('nescStoryOverlay')?.remove();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 1080, 1920);
    const grad = ctx.createRadialGradient(540, 420, 40, 540, 420, 780);
    grad.addColorStop(0, `${accent}28`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 4;
    ctx.strokeRect(54, 54, 972, 1812);

    ctx.fillStyle = accent;
    ctx.font = '700 32px monospace';
    ctx.fillText(String(kind).toUpperCase(), 110, 180);

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '600 28px sans-serif';
    ctx.fillText(String(subtitle || ''), 110, 232);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 66px sans-serif';
    let nextY = wrapCanvasText(ctx, title, 110, 360, 860, 78, 3);

    ctx.fillStyle = accent;
    ctx.fillRect(110, nextY + 18, 180, 6);
    nextY += 86;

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

    ctx.fillStyle = accent;
    ctx.font = '800 38px monospace';
    ctx.fillText('NESC // PROTOCOLLO KARMICO', 110, 1745);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '600 26px monospace';
    ctx.fillText(`${badge} • 100% ON-DEVICE`, 110, 1795);

    const dataUrl = canvas.toDataURL('image/png');
    const fileName = `nesc-story-${todayIso()}-${Date.now().toString().slice(-4)}.png`;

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
          <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" id="btnStoryDownload">📥 Scarica PNG</button>
        </div>
      </div>
    `;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
    document.body.appendChild(overlay);
    $('btnCloseStoryModal')?.addEventListener('click', () => overlay.remove());
    $('btnStoryShare')?.addEventListener('click', () => {
      shareStoryPngNativeOrWeb(dataUrl, fileName, `NESC — ${title || kind}`);
    });
    $('btnStoryDownload')?.addEventListener('click', () => {
      saveStoryPngNativeOrWeb(dataUrl, fileName);
    });
  }

  global.NescLamePro = {
    exportStoryCard
  };
})(typeof window !== 'undefined' ? window : globalThis);
