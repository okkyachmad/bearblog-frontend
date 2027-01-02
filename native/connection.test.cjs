// Connection regression for current native release; historical 9/9 live diagnostic is archived.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const config=require('./dev/config.json');
const source=fs.readFileSync(__dirname+'/dev/observer.js','utf8');
const host='okkyachmadlainnya.bearblog.dev';
async function simulate(o={}){
 const opt={hostname:host,pathname:'/',meta:true,css:'v023',bodyClass:'home',config, ...o};
 let calls=0,mutations=0;
 const attrs={classList:{contains:x=>x===opt.bodyClass,add:()=>mutations++}};
 const header={querySelector:()=>({})},main={},footer={};
 const document={currentScript:{src:'https://okkyachmad.github.io/bearblog-frontend/native/dev/observer.js?v=native-connect-01'},readyState:'complete',documentElement:{},body:attrs,
 querySelector:s=>s==='meta[name="okkyachmadlainnya"]'?(opt.meta?{}:null):s==='meta[property="og:type"]'?(opt.article?{getAttribute:()=>opt.article}:null):s==='link[rel="canonical"]'?(opt.canonical?{getAttribute:()=>opt.canonical}:null):({'body > header':header,'body > main':main,'body > footer':footer}[s]),
 createElement:()=>{mutations++;throw Error('unexpected activation')}};
 if(opt.early)document[Symbol.for('observer.native.config.v023')]=Promise.resolve(opt.config);
 const context=vm.createContext({location:{protocol:'https:',hostname:opt.hostname,pathname:opt.pathname,origin:'https://'+opt.hostname},document,URL,AbortController,setTimeout,clearTimeout,
 getComputedStyle:()=>({getPropertyValue:()=>opt.css}),
 fetch:async (u,opts)=>{calls++;assert.equal(u,'https://okkyachmad.github.io/bearblog-frontend/native/dev/config.json?v=023');assert.equal(opts.credentials,'omit');if(opt.fail)throw Error('offline');return {ok:true,headers:new Map(),text:async()=>JSON.stringify(opt.config)}}});
 for(let i=0;i<(opt.copies||1);i++)vm.runInContext(source,context);
 await new Promise(r=>setImmediate(r));return {calls,mutations};
}
for(const [name,options,calls] of [
 ['production', {hostname:'okkyachmad.com'},0],['private route',{pathname:'/private/'},0],['wrong body class',{bodyClass:'post'},0],['missing meta',{meta:false},0],['missing CSS',{css:''},0],['stale CSS',{css:'native-connect-01'},0],['disabled config',{config:{...config,enabled:false}},1],['stale config',{config:{...config,release:'0.1.0'}},1],['network down',{fail:true},1]
])test(name+' — native fallback',async()=>{assert.deepEqual(await simulate(options),{calls,mutations:0})});

test('duplicate script before config resolves — one request',async()=>{assert.deepEqual(await simulate({copies:3,config:{...config,enabled:false}}),{calls:1,mutations:0})});

test('early config promise reused without a duplicate request, disabled falls back',async()=>{assert.deepEqual(await simulate({early:true,config:{...config,enabled:false}}),{calls:0,mutations:0})});
