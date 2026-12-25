/* ==========================================================================
   NESC // ESPORTAZIONE SCHEDA GRAFICA PNG & MEMORIA INCROCIATA DOSSIER
   Genera una card PNG cyberpunk (condivisibile su WhatsApp/Galleria) e
   richiama l'ultimo precedente valutato dai Dossier salvati.
   ========================================================================== */
(function (global) {
  'use strict';

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const clean = String(text || '')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/🔒[^\n]*\n?/g, '')
      .replace(/\r/g, '')
      .trim();
    const paragraphs = clean.split('\n');
    const lines = [];
    for (const para of paragraphs) {
      const p = para.trim();
      if (!p) {
        if (lines.length && lines[lines.length - 1] !== '') lines.push('');
        continue;
      }
      const words = p.split(/\s+/);
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = w;
          if (lines.length >= maxLines) break;
        } else {
          line = test;
        }
      }
      if (line && lines.length < maxLines) lines.push(line);
      if (lines.length >= maxLines) break;
    }
    return lines.slice(0, maxLines);
  }

  async function saveOrSharePngBlob(blob, fileName, title = 'Scheda NESC') {
    if (!blob) {
      global.NescBridge?.toast?.('Impossibile generare immagine PNG.', 'err');
      return;
    }

    const isNative = Boolean(global.Capacitor && typeof global.Capacitor.isNativePlatform === 'function' && global.Capacitor.isNativePlatform());
    if (isNative) {
      const fs = global.Capacitor?.Plugins?.Filesystem;
      const sharePlugin = global.Capacitor?.Plugins?.Share;
      if (fs && typeof fs.writeFile === 'function') {
        const base64Data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const res = String(reader.result || '');
            resolve(res.includes(',') ? res.split(',')[1] : res);
          };
          reader.onerror = () => reject(new Error('FileReader error'));
          reader.readAsDataURL(blob);
        });

        try {
          await fs.writeFile({
            path: `Download/${fileName}`,
            data: base64Data,
            directory: 'EXTERNAL_STORAGE',
            recursive: true
          });
          global.NescBridge?.toast?.(`Scheda salvata in Download (${fileName}).`, 'ok');
          return;
        } catch (_) {}

        try {
          const docRes = await fs.writeFile({
            path: `NESC/${fileName}`,
            data: base64Data,
            directory: 'DOCUMENTS',
            recursive: true
          });
          global.NescBridge?.toast?.(`Scheda salvata in Documenti/NESC (${fileName}).`, 'ok');
          if (sharePlugin && typeof sharePlugin.share === 'function' && docRes?.uri) {
            try { await sharePlugin.share({ title, url: docRes.uri, dialogTitle: 'Salva o condividi scheda NESC' }); } catch (_) {}
          }
          return;
        } catch (_) {}

        try {
          const cacheRes = await fs.writeFile({
            path: fileName,
            data: base64Data,
            directory: 'CACHE',
            recursive: true
          });
          if (sharePlugin && typeof sharePlugin.share === 'function' && cacheRes?.uri) {
            await sharePlugin.share({ title, url: cacheRes.uri, dialogTitle: 'Salva o condividi scheda NESC' });
            global.NescBridge?.toast?.('Scheda pronta per il salvataggio o condivisione.', 'ok');
            return;
          }
        } catch (_) {}
      }
    }

    try {
      if (navigator.share && typeof File === 'function') {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title, files: [file] });
          global.NescBridge?.toast?.('Scheda condivisa.', 'ok');
          return;
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    global.NescBridge?.toast?.(`Scheda salvata (${fileName}).`, 'ok');
  }

  async function exportReadingCard(opts) {
    const title = String(opts?.title || 'Lettura NESC').trim();
    const subtitle = String(opts?.subtitle || new Date().toLocaleDateString('it-IT')).trim();
    const cards = Array.isArray(opts?.cards) ? opts.cards : [];
    const text = String(opts?.text || '').trim();
    if (!text && !cards.length) {
      global.NescBridge?.toast?.('Esegui prima una lettura da esportare.', 'err');
      return;
    }

    const W = 1080;
    const pad = 64;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
    const bodyLines = wrapLines(ctx, text, W - pad * 2, 26);

    const cardRows = cards.length ? Math.ceil(Math.min(cards.length, 10) / 2) : 0;
    const cardsBlockH = cardRows ? cardRows * 58 + 34 : 0;
    const H = Math.max(920, 290 + cardsBlockH + bodyLines.length * 38 + 110);
    canvas.width = W;
    canvas.height = H;

    // Sfondo cyberpunk
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#070812');
    grad.addColorStop(0.55, '#0d1024');
    grad.addColorStop(1, '#12071e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Cornice neon
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.strokeStyle = 'rgba(255, 43, 214, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    // Header
    ctx.fillStyle = '#00f0ff';
    ctx.font = '700 22px "Roboto Mono", monospace';
    ctx.fillText('NESC // PROTOCOLLO KARMICO', pad, 86);

    ctx.fillStyle = '#9aa8c7';
    ctx.font = '500 20px "Roboto Mono", monospace';
    ctx.fillText(subtitle.slice(0, 56), pad, 120);

    ctx.fillStyle = '#f1f5ff';
    ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(title.slice(0, 42), pad, 174);

    let y = 212;

    // Lame estratte sul tavolo
    if (cards.length) {
      const colW = (W - pad * 2 - 18) / 2;
      cards.slice(0, 10).forEach((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = pad + col * (colW + 18);
        const by = y + row * 58;
        const cObj = item?.card || item;
        const rev = Boolean(item?.reversed);
        const label = `${idx + 1}. ${cObj?.name || ''}${rev ? ' (R)' : ''}`;

        ctx.fillStyle = rev ? 'rgba(255, 59, 92, 0.16)' : 'rgba(0, 240, 255, 0.10)';
        ctx.strokeStyle = rev ? 'rgba(255, 59, 92, 0.55)' : 'rgba(0, 240, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, colW, 46, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = rev ? '#ff9eb0' : '#eaf6ff';
        ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(label.slice(0, 32), bx + 14, by + 30);
      });
      y += cardsBlockH;
    }

    // Separatore
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(W - pad, y);
    ctx.stroke();
    y += 42;

    // Corpo testo
    ctx.font = '400 27px "Plus Jakarta Sans", system-ui, sans-serif';
    for (const line of bodyLines) {
      if (!line) {
        y += 18;
        continue;
      }
      ctx.fillStyle = /^[⏱🎯⚡🧭📐⚖️🔥⚠️]/.test(line) ? '#00f0ff' : '#dce6ff';
      ctx.fillText(line, pad, y);
      y += 38;
    }

    // Footer
    ctx.fillStyle = 'rgba(184, 164, 255, 0.72)';
    ctx.font = '600 18px "Roboto Mono", monospace';
    ctx.fillText('NESC • Generato sul dispositivo', pad, H - 52);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const fileName = `nesc-scheda-${new Date().toISOString().slice(0, 10)}-${Date.now().toString().slice(-4)}.png`;
    await saveOrSharePngBlob(blob, fileName, title);
  }

  function findDossierRecall(tokens) {
    if (!global.NescAuthSync?.loadLocalHistory || !Array.isArray(tokens) || !tokens.length) return null;
    const list = global.NescAuthSync.loadLocalHistory();
    const rated = list.filter((x) => x && x.outcome && (x.outputText || x.plainText || x.title));
    const cleanTokens = tokens.map((t) => String(t || '').trim()).filter((t) => t.length >= 3);
    if (!cleanTokens.length) return null;

    for (const item of rated) {
      const hay = `${item.title || ''} ${item.plainText || ''} ${item.outputText || ''}`.toLowerCase();
      const matched = cleanTokens.find((tok) => hay.includes(tok.toLowerCase()));
      if (matched) {
        const outcomeLabel =
          item.outcome === 'hit' ? '✓ Centrato' : item.outcome === 'partial' ? '~ Parziale' : '✕ Mancato';
        const dt = item.createdAt ? new Date(item.createdAt).toLocaleDateString('it-IT') : '';
        return {
          token: matched,
          outcomeLabel,
          date: dt,
          title: (item.title || 'Lettura').slice(0, 52)
        };
      }
    }
    return null;
  }

  function renderRecallBanner(container, tokens) {
    if (!container) return;
    const rec = findDossierRecall(tokens);
    if (!rec) return;
    const el = document.createElement('div');
    el.className = 'nesc-recall-chip';
    el.textContent = `📌 Memoria Dossier (${rec.date}): l'ultima volta con "${rec.token}" ("${rec.title}") hai segnato ${rec.outcomeLabel}.`;
    container.appendChild(el);
  }

  global.NescCardExport = {
    exportReadingCard,
    saveOrSharePngBlob,
    findDossierRecall,
    renderRecallBanner
  };
})(typeof window !== 'undefined' ? window : globalThis);
