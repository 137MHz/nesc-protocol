(function (global) {
  'use strict';

  const templates = {};
  const mounted = new Set();
  const mountHooks = {};

  function registerView(menuId, htmlString) {
    templates[menuId] = htmlString;
  }

  function onMount(menuId, fn) {
    if (typeof fn !== 'function') return;
    if (!mountHooks[menuId]) mountHooks[menuId] = [];
    if (mounted.has(menuId)) {
      fn();
      return;
    }
    mountHooks[menuId].push(fn);
  }

  function mount(menuId) {
    if (mounted.has(menuId)) return true;
    const html = templates[menuId];
    const host = document.getElementById('nescViewsHost');
    if (!html || !host) return false;

    const tpl = document.createElement('template');
    tpl.innerHTML = html.trim();
    const node = tpl.content.firstElementChild;
    if (node) {
      host.appendChild(node);
    }
    mounted.add(menuId);

    const hooks = mountHooks[menuId] || [];
    mountHooks[menuId] = [];
    hooks.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error(`[ViewLoader] Errore init view "${menuId}":`, err);
      }
    });
    return true;
  }

  function isMounted(menuId) {
    return mounted.has(menuId);
  }

  function mountAll() {
    Object.keys(templates).forEach((id) => mount(id));
  }

  global.NescViewLoader = {
    registerView,
    onMount,
    mount,
    mountAll,
    isMounted
  };
})(typeof window !== 'undefined' ? window : globalThis);
