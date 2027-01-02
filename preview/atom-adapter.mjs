/* v0.2 sandbox adapter; never fetch individual pages. */
export const BASE='https://okkyachmad.com';
const NS='http://www.w3.org/2005/Atom';
export function publicURL(raw){
 if(typeof raw!=='string'||!raw.trim())return null;
 try{const u=new URL(raw,BASE);const p=decodeURIComponent(u.pathname);
 if(u.origin!==BASE||u.username||u.password||u.search||u.hash||/private|secret|dashboard|admin|login|locked/i.test(p))return null;
 return u.href;}catch{return null;}
}
export function dayWIB(raw){
 const d=new Date(raw);if(!raw||!Number.isFinite(+d))return null;
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
 const get=t=>parts.find(p=>p.type===t).value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
export function filterPosts(posts,tag){return posts.filter(p=>tag===null||(tag===''?!p.tags.length:p.tags.includes(tag)));}
export function searchPosts(posts,q){q=q.trim().toLocaleLowerCase('id');return q?posts.filter(p=>(p.title+' '+p.body).toLocaleLowerCase('id').includes(q)):[];}

/* Parse remote markup in an inert template. Never insert it directly. */
const allowed=new Set('p br hr h1 h2 h3 h4 h5 h6 blockquote ul ol li strong b em i u s del ins mark small sub sup code pre a img figure figcaption table caption thead tbody tfoot tr th td dl dt dd div span'.split(' '));
const blocked=new Set('script style iframe object embed template form input button textarea select svg math video audio source link meta base noscript canvas'.split(' '));
const blocks=new Set('p br hr h1 h2 h3 h4 h5 h6 blockquote ul ol li pre figure figcaption table tr td th dl dt dd div'.split(' '));
const HTML_NS='http://www.w3.org/1999/xhtml';
function inert(html){const t=document.createElement('template');t.innerHTML=html;return t.content;}
function indexedText(root){
 const chunks=[];
 function visit(n,depth){
  if(depth>80)return;
  if(n.nodeType===3){chunks.push(n.data);return;}
  if(n.nodeType===1&&(n.namespaceURI!==HTML_NS||blocked.has(n.localName)))return;
  const block=blocks.has(n.localName);if(block)chunks.push(' ');
  for(const c of n.childNodes)visit(c,depth+1);
  if(block)chunks.push(' ');
 }
 visit(root,0);return chunks.join('').replace(/\s+/g,' ').trim();
}
function safeURL(raw,base,image=false){
 if(!raw||!raw.trim())return null;
 try{
  const u=new URL(raw,base);
  if(u.username||u.password||!(image?u.protocol==='https:':['https:','http:','mailto:'].includes(u.protocol)))return null;
  if(u.origin===BASE&&/private|secret|dashboard|admin|login|locked/i.test(decodeURIComponent(u.pathname)))return null;
  return u.href;
 }catch{return null;}
}
export function articleFragment(html,base=BASE){
 const output=document.createDocumentFragment();
 function copy(n,parent,depth){
  if(depth>80)return;
  if(n.nodeType===3){parent.append(document.createTextNode(n.data));return;}
  if(n.nodeType!==1||n.namespaceURI!==HTML_NS||blocked.has(n.localName))return;
  const tag=n.localName;
  if(!allowed.has(tag)){for(const c of n.childNodes)copy(c,parent,depth+1);return;}
  const e=document.createElement(tag);
  if(tag==='a'){
   const url=safeURL(n.getAttribute('href'),base);if(url)e.href=url;
   e.referrerPolicy='no-referrer';
  }
  if(tag==='img'){
   const url=safeURL(n.getAttribute('src'),base,true);if(!url)return;
   e.alt=n.getAttribute('alt')||'';e.loading='lazy';e.decoding='async';e.referrerPolicy='no-referrer';
   for(const k of ['width','height']){const v=n.getAttribute(k);if(v&&/^\d{1,4}$/.test(v)&&+v>0)e.setAttribute(k,v);}
   e.src=url;
  }
  if(tag==='ol'||tag==='td'||tag==='th'){
   for(const k of tag==='ol'?['start']:['colspan','rowspan']){const v=n.getAttribute(k);if(v&&/^\d{1,3}$/.test(v)&&+v>0)e.setAttribute(k,v);}
  }
  for(const c of n.childNodes)copy(c,e,depth+1);
  parent.append(e);
 }
 for(const n of inert(html).childNodes)copy(n,output,0);
 return output;
}
function entryContent(node){
 if(!node)return {html:'',body:''};
 const type=(node.getAttribute('type')||'html').toLowerCase();
 if(type==='text'||type==='text/plain')return {html:'',body:node.textContent||''};
 const html=type==='xhtml'?Array.from(node.childNodes).map(n=>new XMLSerializer().serializeToString(n)).join(''):node.textContent||'';
 return {html,body:indexedText(inert(html))};
}

export function parseAtom(xml){
 const d=new DOMParser().parseFromString(xml,'application/xml');
 if(d.querySelector('parsererror')||d.documentElement.namespaceURI!==NS||d.documentElement.localName!=='feed')throw Error('Invalid Atom');
 const nodes=(e,n)=>Array.from(e.getElementsByTagNameNS(NS,n));
 const get=(e,n)=>nodes(e,n)[0]?.textContent||'';
 const seen=new Set(),posts=[];
 for(const e of nodes(d,'entry')){
 const url=publicURL(nodes(e,'link').find(l=>!l.getAttribute('rel')||l.getAttribute('rel')==='alternate')?.getAttribute('href'));
 const date=dayWIB(get(e,'published')),title=get(e,'title').trim();
 if(!url||!date||!title||seen.has(url))continue;
 const {html,body}=entryContent(nodes(e,'content')[0]||nodes(e,'summary')[0]);
 const tags=[...new Set(nodes(e,'category').map(n=>(n.getAttribute('term')||'').trim()).filter(Boolean))];
 seen.add(url);posts.push({id:'p'+posts.length,title,url,date,tags,body,html});
 }
 return posts.sort((a,b)=>b.date.localeCompare(a.date));
}
export async function loadAtom(){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);
 try{const r=await fetch(BASE+'/feed/',{credentials:'omit',mode:'cors',redirect:'error',signal:c.signal,cache:'no-cache'});
 if(!r.ok)throw Error('HTTP '+r.status);
 const xml=await r.text();if(xml.length>2000000)throw Error('Feed too large');
 return parseAtom(xml);}finally{clearTimeout(timer);}
}
