const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('observer.js','utf8');
class Element extends EventTarget{
  constructor(){super();this.hidden=true;this.children=[];}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  setAttribute(){}
}
const pause=()=>new Promise(r=>setImmediate(r));
function fixture(fetchFn,hostname='localhost',pathname='/'){
 const host=new Element(),doc=new EventTarget();
 doc.currentScript={src:'http://localhost:8000/observer.js'};
 doc.querySelector=()=>host;doc.createElement=()=>new Element();
 const states=[];host.addEventListener('observer:status',e=>states.push(e.detail));
 vm.runInNewContext(source,{document:doc,location:{hostname,pathname},fetch:fetchFn,URL,AbortController,CustomEvent,Intl,Date,Number,setTimeout,clearTimeout});
 doc.dispatchEvent(new Event('DOMContentLoaded'));
 return {host,states};
}
const good={updated:'2027-01-01',items:['<img src=x onerror=alert(1)>','Catatan']};
test('renders text and correct data URL; toggle off/on',async()=>{
 const {host,states}=fixture(async(url,opt)=>{assert.equal(url.href,'http://localhost:8000/data/now.json');assert.equal(opt.credentials,'omit');return {ok:true,json:async()=>good}});
 await pause();assert.equal(host.hidden,false);assert.equal(host.children[1].children[0].textContent,good.items[0]);assert.equal(states.at(-1),'ready');
 host.dispatchEvent(new Event('observer:disable'));assert.equal(host.hidden,true);assert.equal(host.children.length,0);
 host.dispatchEvent(new Event('observer:load'));await pause();assert.equal(host.hidden,false);
});
test('network, invalid response, invalid date and missing data fail closed',async()=>{
 for(const fn of [async()=>{throw Error('offline')},async()=>({ok:false}),async()=>({ok:true,json:async()=>({updated:'2027-02-30',items:['x']})}),async()=>({ok:true,json:async()=>({updated:'2027-01-01',items:[]})})]){
 const {host,states}=fixture(fn);await pause();assert.equal(host.hidden,true);assert.equal(states.at(-1),'unavailable');
 }
});
test('disable while fetch pending blocks late render',async()=>{
 let resolve;const {host}=fixture(()=>new Promise(r=>resolve=r));host.dispatchEvent(new Event('observer:disable'));resolve({ok:true,json:async()=>good});await pause();assert.equal(host.hidden,true);
});
test('never fetches on production or unrelated Pages path',async()=>{
 for(const [domain,path] of [['okkyachmad.com','/'],['okkyachmad.github.io','/watchlist/']]){
 let count=0;const {host}=fixture(async()=>{count++},domain,path);await pause();assert.equal(count,0);assert.equal(host.hidden,true);
 }
});
