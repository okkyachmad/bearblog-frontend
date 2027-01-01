/* Observer Layer v0.1.0 — explicit sandbox opt-in only. */
(function () {
  'use strict';
  const script = document.currentScript;
  const host = document.querySelector('[data-observer-now="sandbox"]');
  // This release is deliberately sandbox-only; never mount on production.
  if (!script || !host || !['localhost','127.0.0.1','okkyachmad.github.io'].includes(location.hostname)) return;
  if (location.hostname === 'okkyachmad.github.io' && !location.pathname.startsWith('/bearblog-frontend/')) return;
  const url = new URL('./data/now.json', script.src);
  let generation = 0;
  let controller;
  const status = value => host.dispatchEvent(new CustomEvent('observer:status', {detail:value}));
  function disable() {
    generation++;
    if (controller) controller.abort();
    host.hidden = true;
    host.replaceChildren();
    status('off');
  }
  function valid(data) {
    return data && typeof data.updated === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.updated)
      && !Number.isNaN(Date.parse(data.updated+'T00:00:00Z'))
      && new Date(data.updated+'T00:00:00Z').toISOString().slice(0,10) === data.updated
      && Array.isArray(data.items) && data.items.length > 0 && data.items.length <= 8
      && data.items.every(s => typeof s === 'string' && s.trim().length > 0 && s.length <= 240);
  }
  async function load() {
    disable();
    const ticket = generation;
    controller = new AbortController();
    const current = controller;
    const timeout = setTimeout(()=>current.abort(), 5000);
    status('loading');
    try {
      const response = await fetch(url, {signal:current.signal, credentials:'omit', cache:'no-cache'});
      if (!response.ok) throw new Error('HTTP');
      const data = await response.json();
      if (!valid(data)) throw new Error('Invalid data');
      if (ticket !== generation) return;
      const heading = document.createElement('h2');
      heading.className = 'observer-now-heading';
      const dot = document.createElement('span');
      dot.className = 'observer-now-dot';
      dot.setAttribute('aria-hidden','true');
      const date = document.createElement('time');
      date.className = 'observer-now-date';
      date.dateTime = data.updated;
      date.textContent = new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(data.updated+'T00:00:00Z'));
      heading.append(dot, 'Now · contoh', date);
      const list = document.createElement('ul');
      list.className = 'observer-now-list';
      for (const message of data.items) {
        const item = document.createElement('li');
        item.textContent = message;
        list.append(item);
      }
      host.replaceChildren(heading, list);
      host.hidden = false;
      status('ready');
    } catch {
      if (ticket === generation) {
        host.hidden = true;
        host.replaceChildren();
        status('unavailable');
      }
    } finally { clearTimeout(timeout); }
  }
  host.addEventListener('observer:load',load);
  host.addEventListener('observer:disable',disable);
  // Defer initial load so the sandbox status listener is attached.
  document.addEventListener('DOMContentLoaded',load,{once:true});
})();
