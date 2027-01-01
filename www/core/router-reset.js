/* ==========================================================================
   NESC // REGISTRO CENTRALE RESET SCHEDE & TAVOLI CARTE
   Ogni modulo registra una sola volta la propria funzione di reset;
   il router invoca resetAllExcept(keepSubTabId) ad ogni cambio scheda.
   ========================================================================== */
(function (global) {
  'use strict';

  const entries = new Map();

  function register(subTabId, resetFn, options = {}) {
    if (!subTabId || typeof resetFn !== 'function') return;
    entries.set(String(subTabId), {
      resetFn,
      respectAutoResetPref: options.respectAutoResetPref !== false
    });
  }

  function unregister(subTabId) {
    entries.delete(String(subTabId));
  }

  function resetOne(subTabId) {
    const entry = entries.get(String(subTabId));
    if (!entry) return;
    try {
      entry.resetFn();
    } catch (err) {
      console.error(`[NescBoardRegistry] Errore reset "${subTabId}":`, err);
    }
  }

  function resetAllExcept(keepSubTabId = '', autoResetEnabled = true) {
    const keep = String(keepSubTabId || '');
    entries.forEach((entry, id) => {
      if (id === keep) return;
      if (entry.respectAutoResetPref && !autoResetEnabled) return;
      try {
        entry.resetFn();
      } catch (err) {
        console.error(`[NescBoardRegistry] Errore reset "${id}":`, err);
      }
    });
  }

  function list() {
    return Array.from(entries.keys());
  }

  global.NescBoardRegistry = {
    register,
    unregister,
    resetOne,
    resetAllExcept,
    list
  };
})(typeof window !== 'undefined' ? window : globalThis);
