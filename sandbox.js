/* Only used by the sandbox preview. */
(function(){
  'use strict';
  const host=document.querySelector('[data-observer-now="sandbox"]');
  const button=document.querySelector('#layer');
  const result=document.querySelector('#result');
  const theme=document.querySelector('#theme');
  const labels={off:'Bear default • widget dilepas',loading:'Memuat data JSON…',ready:'Observer Layer • data JSON berhasil dimuat',unavailable:'Data tidak tersedia • konten dasar tetap tampil'};
  host.addEventListener('observer:status',e=>{result.textContent=labels[e.detail]||'';});
  button.addEventListener('click',()=>{
    const enabled=button.getAttribute('aria-pressed')!=='true';
    button.setAttribute('aria-pressed',String(enabled));
    button.textContent=enabled?'Observer Layer':'Bear default';
    host.dispatchEvent(new Event(enabled?'observer:load':'observer:disable'));
  });
  theme.addEventListener('click',()=>{
    const root=document.documentElement;
    const actual=root.dataset.previewTheme||(matchMedia('(prefers-color-scheme: dark)').matches?'black-gold':'forest');
    root.dataset.previewTheme=actual==='forest'?'black-gold':'forest';
    theme.textContent=root.dataset.previewTheme==='forest'?'Forest':'Black Gold';
  });
})();
