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
 const html=get(e,'content')||get(e,'summary');
 // Template content is inert; never insert remote markup into the document.
 const t=document.createElement('template');t.innerHTML=html;
 t.content.querySelectorAll('script,style,iframe,object,template,form').forEach(n=>n.remove());
 const body=t.content.textContent.replace(/\s+/g,' ').trim();
 const tags=[...new Set(nodes(e,'category').map(n=>(n.getAttribute('term')||'').trim()).filter(Boolean))];
 seen.add(url);posts.push({id:'p'+posts.length,title,url,date,tags,body});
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
