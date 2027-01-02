/* Observer Native Connection Test — no production, no content replacement. */
(() => {
  'use strict';
  const version = 'native-connect-01';
  const hostname = 'okkyachmadlainnya.bearblog.dev';
  const routes = new Map([['/', 'home'], ['/blog/', 'blog'], ['/fediverse-ternyata-keren/', 'post']]);
  if (location.protocol !== 'https:' || location.hostname !== hostname ||
      !routes.has(location.pathname) || !document.querySelector('meta[name="okkyachmadlainnya"]')) return;
  const script = document.currentScript;
  if (!script || !script.src) return;
  const source = new URL(script.src);
  if (source.origin !== 'https://okkyachmad.github.io' ||
      source.pathname !== '/bearblog-frontend/native/dev/observer.js') return;
  const start = async () => {
    const main = document.querySelector('body > main');
    if (!main || !document.body.classList.contains(routes.get(location.pathname)) ||
        document.getElementById('observer-native-check')) return;
    const check = document.createElement('aside');
    check.id = 'observer-native-check';
    check.setAttribute('role', 'status');
    const css = getComputedStyle(document.documentElement).getPropertyValue('--observer-native-css').trim() === version;
    const show = json => {
      check.textContent = 'Observer Native · CSS ' + (css ? 'PASS' : 'FAIL') +
        ' · JS PASS · JSON ' + json;
    };
    show('CHECKING');
    main.after(check);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const url = new URL('config.json', source);
      url.search = source.search;
      const response = await fetch(url, { credentials: 'omit', mode: 'cors', signal: controller.signal });
      if (!response.ok) throw Error('HTTP');
      const data = await response.json();
      if (data.version !== version || data.environment !== 'sandbox' ||
          data.hostname !== hostname || data.enabled !== true) throw Error('Schema or disabled');
      show('PASS');
    } catch {
      show('FAIL');
    } finally { clearTimeout(timer); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
