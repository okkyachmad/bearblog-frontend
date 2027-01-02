/* Observer Native v0.3.0 — progressive enhancement of Bear Blog, sandbox only. */
(() => {
  'use strict';
  const HOST='okkyachmadlainnya.bearblog.dev', RELEASE='0.3.0';
  const ROUTES=new Map([['/','home'],['/blog/','blog']]);
  const PUBLIC='https://okkyachmad.com';
  const PAGES=[{title:'About',url:PUBLIC+'/about/'},{title:'Watchlist',url:'/#watchlist'},{title:'Guestbook',url:'/#guestbook'}];
  const CSV='https://docs.google.com/spreadsheets/d/e/2PACX-1vQGWCkGLkmxeOrEAEPx0avgwTTVsOtf-h_Lmj-msakQ3Ng5TxzYKEHSH5QfRxh69UygcdKFiEORWe3-/pub?output=csv';
  const NS='http://www.w3.org/2005/Atom';
  const blocked=/private|secret|dashboard|admin|login|locked|password/i;
  function publicURL(raw,base){
    if(!raw)return null;
    try{const u=new URL(raw,base);return u.origin===base&&!u.username&&!u.password&&!u.search&&!u.hash&&!blocked.test(decodeURIComponent(u.pathname))&&!['/','/blog/','/feed/'].includes(u.pathname)?u.href:null}catch{return null}
  }
  function redundantLinks(links,posts,base){
    const urls=new Set(posts.map(p=>p.url));return links.length>0&&links.every(a=>urls.has(publicURL(a,base)));
  }
  function parseCSV(text){
    const rows=[];let row=[],field='',quoted=false;
    for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else quoted=false}else field+=c}else if(c==='"'&&!field)quoted=true;else if(c===','){row.push(field);field=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field=''}else field+=c}
    if(quoted)throw Error('Invalid CSV');if(row.length||field){row.push(field);rows.push(row)}return rows;
  }
  function publicWatchlist(raw){
    const [header,...rows]=parseCSV(raw.replace(/^\uFEFF/,''));const keys=header?.map(x=>x.trim().toLowerCase())||[];
    const required=['title','year','type','platform','is_public'];if(required.some(k=>!keys.includes(k)))throw Error('Invalid schema');
    const val=(r,k)=>(r[keys.indexOf(k)]||'').trim();
    return rows.filter(r=>val(r,'is_public').toUpperCase()==='TRUE'&&val(r,'title')).map(r=>Object.fromEntries(required.slice(0,4).map(k=>[k,val(r,k)])));
  }
  function formatDate(raw){
    if(!raw)return '';const date=new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw)?raw+'T12:00:00+07:00':raw);
    return Number.isFinite(+date)?new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Jakarta'}).format(date):'';
  }
  function validConfig(c){return c?.version==='native-connect-01'&&c.release===RELEASE&&c.environment==='sandbox'&&c.hostname===HOST&&c.enabled===true&&typeof c.identity==='string'&&c.identity.length<=40&&typeof c.bio==='string'&&c.bio.length<=500}
  function routeFor(loc,meta,articleType,canonical){
    if(loc.protocol!=='https:'||loc.hostname!==HOST||!meta)return null;
    if(ROUTES.has(loc.pathname))return ROUTES.get(loc.pathname);
    try{
      const path=decodeURIComponent(loc.pathname),url=new URL(canonical),base='https://'+HOST;
      if(articleType!=='article'||url.origin!==base||url.pathname!==loc.pathname||url.search||url.hash||
         !/^\/[^/]+\/$/.test(path)||blocked.test(path)||/^\/(about|guestbook|watchlist|feed|rss|sitemap|pages|tags|404|search|rooms?)\/$/i.test(path)||
         /(?:token|password|secret|private|auth|key)=/i.test(loc.search||''))return null;
      return 'post';
    }catch{return null}
  }
  function allowed(loc,meta,articleType,canonical){return !!routeFor(loc,meta,articleType,canonical)}
  function nativeDate(main){const h=main?.querySelector('h1'),p=h?.nextElementSibling;return p?.matches('p')&&p.querySelector('time[datetime]')&&p.textContent.trim()===p.querySelector('time').textContent.trim()?p:null}

  function readerFont(previous,current){const p=Number(previous??16);return Math.max(13,Math.min(22,Number(current??(p===16?18:p))||18))}
  function matches(posts,q){q=q.trim().toLocaleLowerCase('id');return q?posts.filter(p=>(p.title+' '+(p.body||'')).toLocaleLowerCase('id').includes(q)).slice(0,12):[]}
  if(typeof module==='object'&&module.exports){module.exports={publicURL,publicWatchlist,parseCSV,formatDate,validConfig,allowed,routeFor,nativeDate,matches,redundantLinks,readerFont};return}
  if(location.protocol!=='https:'||location.hostname!==HOST)return;
  const route=routeFor(location,document.querySelector('meta[name="okkyachmadlainnya"]'),document.querySelector('meta[property="og:type"]')?.getAttribute?.('content'),document.querySelector('link[rel="canonical"]')?.getAttribute?.('href'));
  const clearEarly=()=>document.documentElement.removeAttribute?.('data-ob-prepaint');
  if(!route||/noindex/i.test(document.querySelector('meta[name="robots"]')?.getAttribute?.('content')||'')){clearEarly();return;}

  const script=document.currentScript;if(!script?.src)return;
  const src=new URL(script.src);if(src.origin!=='https://okkyachmad.github.io'||src.pathname!=='/bearblog-frontend/native/dev/observer.js')return;
  // Claim initialization synchronously, before DOM readiness or network requests.
  const initKey=Symbol.for('observer.native.initialized');
  if(document[initKey])return;
  document[initKey]=true;
  const asset=path=>new URL(path,src).href, ORIGIN=location.origin;
  const icons={moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>',film:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4M7 12h10"/>',book:'<path d="M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',check:'<path d="m5 12 4 4 10-10"/>',chev:'<path d="m9 18 6-6-6-6"/>'};
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
  function icon(name){const n=el('span','ob-icon');n.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>';return n}
  function anchor(label,url,cls){const a=el('a',cls,label);a.href=url;return a}
  function button(label,fn,cls){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
  function iconButton(name,label,fn,cls){const b=button('',fn,cls);b.append(icon(name));b.setAttribute('aria-label',label);b.title=label;return b}
  function get(key,fallback){try{return JSON.parse(localStorage.getItem('observer-native-'+key))??fallback}catch{return fallback}}
  function set(key,v){try{localStorage.setItem('observer-native-'+key,JSON.stringify(v))}catch{}}
  async function request(url,max=500000,mode='text'){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),6000);
    try{const r=await fetch(url,{credentials:'omit',mode:'cors',signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);
      if(+r.headers.get('content-length')>max)throw Error('Too large');
      const t=await r.text();if(t.length>max)throw Error('Too large');return mode==='json'?JSON.parse(t):t;
    }finally{clearTimeout(timer)}
  }
  let archivePromise,feedPromise,watchPromise,nowPromise;
  function readArchive(doc){
    const out=[],seen=new Set();
    for(const li of doc.querySelectorAll('ul.blog-posts > li')){
      const a=li.querySelector('a[href]'),url=publicURL(a?.getAttribute('href'),ORIGIN),time=li.querySelector('time'),title=a?.textContent.trim();
      if(!url||!title||seen.has(url))continue;seen.add(url);
      const tags=(li.getAttribute('data-tags')||'').replace(/[\[\]"']/g,'').split(/[,;]+/).map(x=>x.trim()).filter(Boolean);
      out.push({url,title,date:time?.getAttribute('datetime')||'',tags,body:''});
    }return out;
  }
  function archivePosts(){
    if(archivePromise)return archivePromise;
    const native=route==='blog'?readArchive(document):[];
    return archivePromise??=(native.length?Promise.resolve(native):request(ORIGIN+'/blog/').then(raw=>{const t=el('template');t.innerHTML=raw;return readArchive(t.content)})).catch(e=>{archivePromise=null;throw e});
  }
  function atomBody(node){
    if(!node)return '';const type=node.getAttribute('type')||'html';if(type==='text'||type==='text/plain')return node.textContent||'';
    const t=el('template');t.innerHTML=type==='xhtml'?[...node.childNodes].map(n=>new XMLSerializer().serializeToString(n)).join(''):node.textContent||'';
    t.content.querySelectorAll('script,style,iframe,object,embed,form,template,noscript,svg,math,video,audio').forEach(n=>n.remove());
    for(const node of t.content.querySelectorAll('p,br,li,h1,h2,h3,h4,h5,h6,blockquote,div,pre,td,th'))node.after(document.createTextNode(' '));
    return t.content.textContent.replace(/\s+/g,' ').trim();
  }
  function parseFeed(raw){
    const doc=new DOMParser().parseFromString(raw,'application/xml');
    if(doc.querySelector('parsererror')||doc.documentElement.namespaceURI!==NS||doc.documentElement.localName!=='feed')throw Error('Invalid feed');
    const get=(x,n)=>x.getElementsByTagNameNS(NS,n)[0],out=[],seen=new Set();
    for(const e of doc.getElementsByTagNameNS(NS,'entry')){
      const link=[...e.getElementsByTagNameNS(NS,'link')].find(n=>!n.getAttribute('rel')||n.getAttribute('rel')==='alternate');
      const url=publicURL(link?.getAttribute('href'),ORIGIN),title=get(e,'title')?.textContent.trim();if(!url||!title||seen.has(url))continue;seen.add(url);
      out.push({url,title,date:get(e,'published')?.textContent||'',body:atomBody(get(e,'content')||get(e,'summary'))});
    }return out;
  }
  function feedPosts(){return feedPromise??=request(ORIGIN+'/feed/',1500000).then(parseFeed).catch(e=>{feedPromise=null;throw e})}
  function card(p){const a=anchor('',p.url,'ob-post'),meta=el('div','ob-meta'),title=el('div','ob-post-title');meta.append(el('span','',formatDate(p.date)),el('span','',(p.tags||[]).join(' · ')));title.append(el('span','',p.title));a.append(meta,title);return a}
  function pageCard(title,url,name){const a=anchor('',url,'ob-page-card'),chev=icon('chev');chev.classList.add('ob-chevron');a.append(icon(name),el('span','',title),chev);return a}
  function copyButton(withIcon){let timer;const b=button('',async()=>{
    const url=location.origin+location.pathname;try{await navigator.clipboard.writeText(url);clearTimeout(timer);label('Copied!',true);timer=setTimeout(()=>label('Share',false),2000)}catch{window.prompt('Salin tautan artikel',url)}
  },'ob-copy');function label(text,copied){b.replaceChildren();if(withIcon)b.append(icon(copied?'check':'share'));const s=el('span','',text);s.setAttribute('aria-live','polite');b.append(s);b.classList.toggle('ob-copied',copied)}label('Share',false);return b}
  function searchUI(trigger,tabs){
    const shade=el('div','ob-shade'),popup=el('section','ob-popup'),line=el('div','ob-searchline'),input=el('input'),close=button('×',hide),count=el('p','ob-muted','Ketik untuk mencari.'),results=el('div','ob-results');
    input.type='search';input.placeholder='Cari tulisan…';input.setAttribute('aria-label','Kata pencarian');close.setAttribute('aria-label','Tutup pencarian');line.append(icon('search'),input,close);popup.append(line,count,results);popup.setAttribute('role','dialog');popup.setAttribute('aria-label','Pencarian');count.setAttribute('aria-live','polite');shade.hidden=popup.hidden=true;document.body.append(shade,popup);
    let index=[],loading=false,loaded=false,failed=false,opener=null;
    function adjust(){if(popup.hidden)return;const v=window.visualViewport,h=v?.height||innerHeight,top=v?.offsetTop||0;const gap=h<innerHeight-80?12:Math.max(12,Math.min(h-120,tabs.getBoundingClientRect().bottom-top+8));popup.style.setProperty('--ob-popup-top',top+gap+'px');popup.style.setProperty('--ob-popup-max',Math.max(60,Math.min(280,h-gap-12))+'px')}
    function hide(){if(popup.hidden)return;shade.hidden=popup.hidden=true;trigger.setAttribute('aria-expanded','false');input.blur();opener?.focus()}
    function render(){const q=input.value.trim(),found=matches(index,q);results.replaceChildren();count.textContent=!q?'Ketik untuk mencari judul atau isi artikel.':loading?'Memuat indeks…':found.length+' hasil'+(failed?' · pencarian judul saja':'');
      for(const p of found){const a=anchor('',p.url,'ob-result');a.append(el('span','',p.title));const body=p.body||'',i=body.toLocaleLowerCase('id').indexOf(q.toLocaleLowerCase('id'));a.append(el('small','',p.page?'Halaman · judul saja':i>=0?body.slice(Math.max(0,i-45),i+q.length+65):formatDate(p.date)));if(p.page&&p.url.startsWith('/#'))a.addEventListener('click',hide);results.append(a)}
    }
    async function load(){if(loaded||loading)return;loading=true;render();const [a,f]=await Promise.allSettled([archivePosts(),feedPosts()]);const map=new Map();if(a.status==='fulfilled')for(const p of a.value)map.set(p.url,p);if(f.status==='fulfilled')for(const p of f.value)map.set(p.url,{...map.get(p.url),...p});failed=f.status==='rejected';index=[...map.values(),...PAGES.map(p=>({...p,page:true}))];loaded=a.status==='fulfilled'||f.status==='fulfilled';loading=false;render()}
    trigger.addEventListener('click',()=>{if(!popup.hidden){hide();return}opener=document.activeElement;shade.hidden=popup.hidden=false;trigger.setAttribute('aria-expanded','true');adjust();input.focus();void load()});
    shade.addEventListener('click',hide);input.addEventListener('input',render);popup.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();hide()}else if(e.key==='Tab'){const focus=[input,close,...results.querySelectorAll('a')];if(e.shiftKey&&document.activeElement===focus[0]){e.preventDefault();focus.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===focus.at(-1)){e.preventDefault();input.focus()}}});
    window.visualViewport?.addEventListener('resize',adjust);window.visualViewport?.addEventListener('scroll',adjust);window.addEventListener('resize',adjust);
  }
  function buildHome(main,config){
    const profile=el('section','ob-profile'),avatar=el('img','ob-avatar'),avatarLink=anchor('',PAGES[0].url);avatar.width=avatar.height=72;avatar.alt='About me';avatar.src=asset('avatar.webp');avatar.addEventListener('error',()=>{avatar.src=asset('../../preview/avatar.jpg')},{once:true});avatarLink.append(avatar);profile.append(avatarLink,el('p','ob-bio',config.bio));
    const tabs=el('nav','ob-tabs');tabs.setAttribute('aria-label','Rooms');const panel=el('section','ob-panel');panel.id='ob-panel';
    let token=0,guestSection=null;const entries=new Map();
    const nativeLists=[...main.querySelectorAll('ul.blog-posts')].filter(n=>!n.hidden);
    const initialArchive=readArchive(document);
    function hideRedundant(posts){
      for(const list of nativeLists){
        const links=[...list.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'));
        if(redundantLinks(links,posts,ORIGIN))list.hidden=true;
      }
    }
    function restoreLists(){for(const list of nativeLists)list.hidden=false}
    const views=new Set(['blog','pages','guestbook','now','watchlist']);
    function current(){const id=location.hash.slice(1);return views.has(id)?id:'blog'}
    function navigate(id){const hash=id==='blog'?'':'#'+id;if(location.hash===hash)void show(id);else location.hash=hash}
    function guestbook(){
      if(guestSection)return guestSection;
      guestSection=el('section','ob-guestbook');
      guestSection.innerHTML=`<div id="guestbooks___guestbook-form-container"><form id="guestbooks___guestbook-form" action="https://guestbooks.meadow.cafe/guestbook/9/submit" method="post"><div class="guestbooks___input-container"><input type="text" id="name" name="name" placeholder="Your Name" aria-label="Your Name" required></div><div class="guestbooks___input-container"><input type="url" id="website" name="website" placeholder="Website (optional)" aria-label="Website (optional)"></div><div id="guestbooks___challenge-answer-container"></div><div class="guestbooks___input-container"><textarea id="text" name="text" placeholder="Leave your message here..." aria-label="Leave your message here" rows="4" required></textarea></div><button type="submit" disabled>Sign Guestbook</button><div id="guestbooks___error-message"></div></form></div><div id="guestbooks___guestbook-made-with"><small>Powered by <a href="https://guestbooks.meadow.cafe" target="_blank" rel="noopener noreferrer">Guestbooks</a></small></div><hr/><h3 id="guestbooks___guestbook-messages-header">Messages</h3><div id="guestbooks___guestbook-messages-container"></div>`;
      const notice=el('p','ob-muted','Mode sandbox · pengiriman pesan dinonaktifkan.');
      notice.setAttribute('role','status');guestSection.prepend(notice);
      const form=guestSection.querySelector('form');
      form.submit=()=>{}; // No native programmatic submission in this sandbox.
      form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true);
      // Independent guard against external script enabling the submit control.
      document.addEventListener('submit',e=>{if(e.target===form){e.preventDefault();e.stopImmediatePropagation()}},true);
      panel.after(guestSection);
      const js=el('script');js.async=true;js.src='https://guestbooks.meadow.cafe/resources/js/embed_script/9/script.js';
      js.addEventListener('load',()=>{form.querySelector('button[type="submit"]').disabled=true},{once:true});
      js.addEventListener('error',()=>guestSection.append(el('p','ob-muted','Guestbook belum tersedia. Coba muat ulang halaman.')),{once:true});
      guestSection.append(js);return guestSection;
    }
    function active(id){for(const [key,b] of entries)b.setAttribute('aria-pressed',String(key===id))}
    function loading(text){const p=el('p','ob-muted',text);p.setAttribute('role','status');panel.append(p)}
    async function show(id){const ticket=++token;active(id);panel.replaceChildren();panel.hidden=id==='guestbook';if(guestSection)guestSection.hidden=id!=='guestbook';
      if(id==='blog'){loading('Memuat tulisan…');try{const posts=initialArchive.length?initialArchive:await archivePosts();if(ticket!==token)return;panel.replaceChildren();for(const p of posts.slice(0,4))panel.append(card(p));if(posts.length)hideRedundant(posts);else {restoreLists();loading('Belum ada tulisan.')}}catch{if(ticket!==token)return;panel.replaceChildren();restoreLists();loading('Daftar tulisan belum tersedia.')}panel.append(anchor('Lihat semua tulisan →','/blog/','ob-archive'));}
      if(id==='pages')panel.append(pageCard('Watchlist',PAGES[1].url,'film'));
      if(id==='guestbook')guestbook().hidden=false;
      if(id==='now'){loading('Memuat status…');try{const n=await(nowPromise??=request(asset('../../data/now.json'),16000,'json').catch(e=>{nowPromise=null;throw e}));if(ticket!==token)return;if(!Array.isArray(n.items)||!n.items.length||n.items.some(x=>typeof x!=='string'||x.length>240))throw Error('Invalid status');panel.replaceChildren();const head=el('div','ob-status-head');head.append(el('span','','Status'),el('span','',formatDate(n.updated)+(typeof n.time==='string'?' · '+n.time+' WIB':'')));panel.append(head);for(const item of n.items.slice(0,8)){const c=el('div','ob-status-card');c.append(el('p','',item));panel.append(c)}}catch{if(ticket===token){panel.replaceChildren();loading('Status belum tersedia.')}}}
      if(id==='watchlist'){active('pages');panel.append(button('‹ Pages',()=>navigate('pages'),'ob-page-back'));const status=el('p','ob-muted','Memuat watchlist…');panel.append(status);
        try{const rows=await(watchPromise??=request(CSV,2000000).then(publicWatchlist).catch(e=>{watchPromise=null;throw e}));if(ticket!==token)return;status.remove();const groups=new Map();for(const r of rows){const key=r.platform||'Lainnya';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}const frag=document.createDocumentFragment();for(const [key,items] of groups){const group=el('section','ob-watch-group'),head=el('div','ob-watch-head');head.append(el('span','',key),el('span','',String(items.length)));group.append(head);for(const r of items){const row=el('div','ob-watch-row');row.append(el('span','',r.title),el('small','',[r.year,r.type].filter(Boolean).join(' · ')));group.append(row)}frag.append(group)}panel.append(frag);if(!rows.length)loading('Belum ada tontonan.')}catch{if(ticket===token){status.textContent='Watchlist belum tersedia.';panel.append(button('Coba lagi',()=>void show('watchlist'),'ob-page-back'))}}}
    }
    for(const [id,label] of [['blog','Blog'],['pages','Pages'],['guestbook','Guestbook'],['now','Now']]){const b=button(label,()=>navigate(id));b.setAttribute('aria-controls','ob-panel');entries.set(id,b);tabs.append(b)}
    const trigger=iconButton('search','Search',()=>{},'ob-search');trigger.setAttribute('aria-expanded','false');tabs.append(trigger);
    // Native homepage content is retained after the enhanced panel, even if it has text.
    main.prepend(profile,tabs,panel);searchUI(trigger,tabs);window.addEventListener('hashchange',()=>void show(current()));
    // Deep links may open directly in a room; keep unrelated native content intact.
    if(current()!=='blog'&&initialArchive.length)hideRedundant(initialArchive);
    void show(current());
  }
  function buildReader(main,header){
    const h=main.querySelector('h1'),date=nativeDate(main);if(!h||!date)throw Error('No native article metadata');
    const controls=el('div','ob-reader-controls'),meta=el('div','ob-reader-meta'),size=el('div','ob-aa');size.hidden=true;
    let font=readerFont(get('font',16),get('font-v030',null));const value=el('span','',font+'px');
    function setFont(v){font=Math.max(13,Math.min(22,v));document.body.style.setProperty('--ob-reading-size',font+'px');value.textContent=font+'px';set('font-v030',font);update()}
    const aa=button('Aa',()=>{size.hidden=!size.hidden;aa.setAttribute('aria-expanded',String(!size.hidden))});aa.setAttribute('aria-label','Ukuran teks');aa.setAttribute('aria-expanded','false');aa.setAttribute('aria-controls','ob-font-size');size.id='ob-font-size';size.append(button('−',()=>setFont(font-1)),value,button('+',()=>setFont(font+1)));controls.append(size,aa);meta.append(controls);h.after(meta);
    // Move the native date node without modifying article content.
    meta.prepend(date);
    const track=el('div','ob-progress-track'),progress=el('span','ob-progress');track.append(progress);track.setAttribute('role','progressbar');track.setAttribute('aria-label','Progres membaca');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');header.append(track);
    const ending=el('div','ob-ending'),guest=anchor('',PAGES[2].url);guest.append(icon('book'),el('span','','Isi Guestbox'));ending.append(guest,copyButton(true));main.after(ending);
    let pending=false;function update(){const end=main.getBoundingClientRect().bottom+scrollY-innerHeight;const n=end<=0?100:Math.round(Math.max(0,Math.min(100,scrollY/end*100)));progress.style.width=n+'%';track.setAttribute('aria-valuenow',String(n))}
    function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update()})}}
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);setFont(font);schedule();
  }
  async function start(){
    const body=document.body,header=document.querySelector('body > header'),main=document.querySelector('body > main'),footer=document.querySelector('body > footer'),title=header?.querySelector('.title h1');
    if(!body.classList.contains(route)||!header||!main||!footer||!title||body.classList.contains('ob-native')||(route==='post'&&(!nativeDate(main)||main.querySelector('input[type="password"]')))){clearEarly();return;}
    const css=getComputedStyle(document.documentElement).getPropertyValue('--observer-native-release').trim();
    if(css!=='v030'){clearEarly();return;} // old cached CSS or failed stylesheet: native fallback.
    let config;try{const u=new URL('config.json',src);u.search='?v=030';const earlyConfig=document[Symbol.for('observer.native.config.v030')];config=await (earlyConfig||request(u.href,16000,'json'));if(!validConfig(config)||body.classList.contains('ob-native')){clearEarly();return}}catch{clearEarly();return}
    // Keep a reversible record of the only standard DOM mutations, for unexpected initialization errors.
    const nativeVisibility=[...main.querySelectorAll('ul.blog-posts')].map(n=>[n,n.hidden]);
    const originalTimes=route==='post'||route==='blog'?[...main.querySelectorAll('time[datetime]')].map(t=>[t,t.textContent]):[];
    const titleChildren=[...title.childNodes],headerChildren=[...header.childNodes],footerChildren=[...footer.childNodes],mainChildren=[...main.childNodes],afterMain=main.nextSibling;
    try{
      if(route==='home')buildHome(main,config);
      if(route==='post')buildReader(main,header);
      title.replaceChildren(document.createTextNode(config.identity),el('span','ob-brand-dot','.'));
      let light=!!get('light',matchMedia('(prefers-color-scheme: light)').matches);
      const toggle=iconButton(light?'moon':'sun','Ganti tema',()=>{light=!light;applyTheme();set('light',light)},'ob-theme');header.append(toggle);
      function applyTheme(){body.classList.toggle('ob-light',light);toggle.replaceChildren(icon(light?'moon':'sun'));toggle.setAttribute('aria-label',light?'Dark mode':'Light mode')}
      if(route==='home'){const links=el('nav','ob-footer-links');links.setAttribute('aria-label','Footer');links.append(anchor('About',PAGES[0].url));footer.prepend(links)}
      body.classList.add('ob-native',route==='home'?'ob-home':route==='post'?'ob-reader':'ob-archive-page');applyTheme();
      if(route==='post'||route==='blog'){for(const time of main.querySelectorAll(route==='post'?'.ob-reader-meta time[datetime]':'ul.blog-posts time[datetime]')){const label=formatDate(time.getAttribute('datetime'));if(label)time.textContent=label;}}
      clearEarly();
    }catch{
      clearEarly();body.classList.remove('ob-native','ob-home','ob-reader','ob-archive-page','ob-light');title.replaceChildren(...titleChildren);header.replaceChildren(...headerChildren);footer.replaceChildren(...footerChildren);main.replaceChildren(...mainChildren);for(const [n,hidden] of nativeVisibility)n.hidden=hidden;for(const [t,label] of originalTimes)t.textContent=label;
      const next=main.nextSibling;if(next!==afterMain&&next?.classList?.contains('ob-ending'))next.remove();document.querySelectorAll('.ob-shade,.ob-popup').forEach(n=>n.remove());
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else void start();
})();
