/* ==========================================================================
   NESC // CLIENT AI UNIFICATO (core/ai-client.js)
   Punto unico per chiamate BYOK (Gemini, Claude, OpenAI, Groq, OpenRouter)
   e Cloud: timeout uniforme, retry automatico su errori transitori, fallback
   modelli Gemini e sanitizzazione consistente.
   ========================================================================== */
(function (global) {
  'use strict';

  const DEFAULT_TIMEOUT_MS = 45000;
  const TRANSIENT_STATUSES = new Set([429, 502, 503, 504]);

  function cleanApiKeyString(raw) {
    return String(raw || '').replace(/[\r\n\t\s]+/g, '').trim();
  }

  async function fetchOnceWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      return await fetch(url, { ...options, signal: controller ? controller.signal : undefined });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Timeout risposta AI (connessione troppo lenta). Riprova.');
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchWithRetry(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS, maxRetries = 1) {
    let attempt = 0;
    while (true) {
      try {
        const res = await fetchOnceWithTimeout(url, options, timeoutMs);
        if (TRANSIENT_STATUSES.has(res.status) && attempt < maxRetries) {
          attempt++;
          await new Promise((r) => setTimeout(r, 900 * attempt));
          continue;
        }
        return res;
      } catch (err) {
        if (attempt < maxRetries && !/Timeout/i.test(err?.message || '')) {
          attempt++;
          await new Promise((r) => setTimeout(r, 750 * attempt));
          continue;
        }
        throw err;
      }
    }
  }

  async function executeDirectProviderCall(opts) {
    const {
      provider,
      apiKey,
      customModel,
      systemPrompt,
      userPrompt,
      maxTokens = 4096,
      temperature = 0.72,
      defaultModels = {},
      providerLabels = {},
      onModelFallback = null
    } = opts || {};

    if (!apiKey) throw new Error('API Key mancante.');
    const safeMaxTokens = Math.max(512, Number(maxTokens) || 4096);
    const safeTemp = typeof temperature === 'number' ? temperature : 0.72;

    if (provider === 'gemini') {
      const cleanKey = cleanApiKeyString(apiKey);
      const primaryModel = (customModel || '').trim() || defaultModels.gemini || 'gemini-3.1-flash-lite-preview';
      const fallbackChain = [
        primaryModel,
        'gemini-3.1-flash-lite-preview',
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-1.5-flash'
      ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

      let lastErr = null;
      for (let i = 0; i < fallbackChain.length; i++) {
        const model = fallbackChain[i];
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`;
        const res = await fetchWithRetry(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            safetySettings: [
              { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
              { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
            ],
            generationConfig: {
              temperature: safeTemp,
              maxOutputTokens: safeMaxTokens
            }
          })
        });

        let data = {};
        try {
          data = await res.json();
        } catch (_) {}

        if (!res.ok) {
          const apiMsg = data.error?.message || `Errore HTTP ${res.status} sul modello ${model}.`;
          lastErr = new Error(`${apiMsg} (Modello: ${model})`);
          const isModelMissing = res.status === 404 || /not\s+found|not\s+supported/i.test(apiMsg);
          if (isModelMissing && i < fallbackChain.length - 1) {
            continue;
          }
          throw lastErr;
        }

        if (data.promptFeedback?.blockReason) {
          throw new Error(`Richiesta filtrata dal provider (${data.promptFeedback.blockReason}).`);
        }

        if (model !== primaryModel && typeof onModelFallback === 'function') {
          try {
            onModelFallback(model);
          } catch (_) {}
        }

        const cand = data.candidates?.[0];
        const parts = cand?.content?.parts || [];
        const visibleParts = parts.filter((p) => !p.thought && typeof p.text === 'string');
        const joined = (visibleParts.length ? visibleParts : parts).map((p) => p.text || '').join('\n').trim();
        return joined || 'OK';
      }
      throw lastErr || new Error('Nessun modello Gemini disponibile sulla chiave.');
    }

    if (provider === 'claude') {
      const model = (customModel || '').trim() || defaultModels.claude || 'claude-3-5-sonnet-latest';
      const res = await fetchWithRetry('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': cleanApiKeyString(apiKey),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model,
          max_tokens: safeMaxTokens,
          temperature: safeTemp,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }]
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Errore API Claude.');
      return data.content?.map((b) => b.text || '').join('\n') || '';
    }

    let endpoint = 'https://api.openai.com/v1/chat/completions';
    let defaultModel = defaultModels.openai || 'gpt-4o-mini';
    if (provider === 'groq') {
      endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      defaultModel = defaultModels.groq || 'llama-3.3-70b-versatile';
    } else if (provider === 'openrouter') {
      endpoint = 'https://openrouter.ai/api/v1/chat/completions';
      defaultModel = defaultModels.openrouter || 'google/gemini-2.5-flash';
    }

    const model = (customModel || '').trim() || defaultModel;
    const res = await fetchWithRetry(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cleanApiKeyString(apiKey)}`
      },
      body: JSON.stringify({
        model,
        max_tokens: safeMaxTokens,
        temperature: safeTemp,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `Errore API ${providerLabels[provider] || provider}.`);
    return data.choices?.[0]?.message?.content || '';
  }

  async function executeCloudCall({ cloudUrl, cloudToken, payload, timeoutMs = DEFAULT_TIMEOUT_MS }) {
    const targetUrl = cloudUrl || '/api/nesc';
    const headers = { 'Content-Type': 'application/json' };
    if (cloudToken && String(cloudToken).trim()) {
      headers['x-nesc-token'] = String(cloudToken).trim();
    }
    const res = await fetchWithRetry(
      targetUrl,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(payload || {})
      },
      timeoutMs
    );
    if (!res.ok) throw new Error(`Server Cloud non raggiungibile (${res.status}).`);
    const data = await res.json();
    return data.reply || '';
  }

  global.NescAiClient = {
    cleanApiKeyString,
    fetchWithTimeout: fetchWithRetry,
    executeDirectProviderCall,
    executeCloudCall
  };
})(typeof window !== 'undefined' ? window : globalThis);
