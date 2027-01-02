const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'dev/observer.js'),'utf8');
const config = require('./dev/config.json');
const host='okkyachmadlainnya.bearblog.dev';
const src='https://okkyachmad.github.io/bearblog-frontend/native/dev/observer.js?v=native-connect-01';
async function run(options={}) {
  const o={hostname:host, pathname:'/', className:'home', meta:true, css:true, response:config, src, ...options};
  let badge=null, calls=0;
  const main={after(el){badge=el}};
  const document={
    currentScript:{src:o.src}, readyState:'complete', documentElement:{},
    body:{classList:{contains:c=>c===o.className}},
    querySelector:s=>s.startsWith('meta')?(o.meta?{}:null):main,
    getElementById:()=>badge,
    createElement:()=>({setAttribute(){}})
  };
  const context={location:{protocol:'https:',hostname:o.hostname,pathname:o.pathname},document,URL,AbortController,
    setTimeout,clearTimeout,getComputedStyle:()=>({getPropertyValue:()=>o.css?'native-connect-01':''}),
    fetch:async (url,options)=>{calls++;assert.equal(url.href,src.replace('observer.js','config.json'));assert.equal(options.credentials,'omit');assert.equal(options.mode,'cors');return {ok:!o.httpFail,json:async()=>o.response}}
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve=>setImmediate(resolve));
  return {text:badge?.textContent,calls};
}
for(const [name,opts,expected] of [
 ['home',{},'CSS PASS · JS PASS · JSON PASS'],
 ['blog',{pathname:'/blog/',className:'blog'},'CSS PASS · JS PASS · JSON PASS'],
 ['post',{pathname:'/fediverse-ternyata-keren/',className:'post'},'CSS PASS · JS PASS · JSON PASS'],
 ['missing CSS',{css:false},'CSS FAIL · JS PASS · JSON PASS'],
 ['invalid JSON',{response:{}},'CSS PASS · JS PASS · JSON FAIL'],
 ['HTTP fail',{httpFail:true},'CSS PASS · JS PASS · JSON FAIL'],
 ['disabled',{response:{...config,enabled:false}},'CSS PASS · JS PASS · JSON FAIL'],
 ['production blocked',{hostname:'okkyachmad.com'},null],
 ['unknown route blocked',{pathname:'/private/',className:'post'},null],
 ['missing sandbox meta blocked',{meta:false},null],
 ['unexpected body class blocked',{className:'post'},null],
 ['unexpected asset host blocked',{src:'https://other.example/observer.js'},null]
]) test(name,async()=>{const r=await run(opts);if(expected){assert.ok(r.text.endsWith(expected));assert.equal(r.calls,1)}else{assert.equal(r.text,undefined);assert.equal(r.calls,0)}});
