const { test }=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {publicURL,publicWatchlist,parseCSV,formatDate,validConfig,allowed,routeFor,nativeDate,matches,redundantLinks}=require('./dev/observer.js');
const config=require('./dev/config.json');
const HOST='okkyachmadlainnya.bearblog.dev',BASE='https://'+HOST;
const src=fs.readFileSync(__dirname+'/dev/observer.js','utf8');
const css=fs.readFileSync(__dirname+'/dev/observer.css','utf8');
test('sandbox home/archive and only verified public native articles',()=>{
 const loc=pathname=>({hostname:HOST,protocol:'https:',pathname});
 for(const pathname of ['/','/blog/'])assert.ok(allowed(loc(pathname),true));
 for(const pathname of ['/fediverse-ternyata-keren/','/tips-pulang-pergi-bandung-jakarta-pake-whoosh/','/new-public-post/']){
   assert.equal(routeFor(loc(pathname),true,'article',BASE+pathname),'post');
   assert.ok(!allowed(loc(pathname),true,'website',BASE+pathname));
   assert.ok(!allowed(loc(pathname),true,'article','https://okkyachmad.com'+pathname));
 }
 for(const pathname of ['/private/','/secret-room/','/about/','/guestbook/','/watchlist/','/admin/','/nested/post/','/%70rivate/'])assert.ok(!allowed(loc(pathname),true,'article',BASE+pathname));
 assert.ok(!allowed({...loc('/some-post/'),search:'?token=secret'},true,'article',BASE+'/some-post/'));
 assert.ok(!allowed({hostname:'okkyachmad.com',protocol:'https:',pathname:'/'},true));
 assert.ok(!allowed({hostname:HOST,protocol:'http:',pathname:'/'},true));
 assert.ok(!allowed(loc('/'),false));
});
test('config validates exact release and kill switch',()=>{assert.ok(validConfig(config));for(const c of [{...config,enabled:false},{...config,release:'0.1'},{...config,hostname:'okkyachmad.com'},{}])assert.ok(!validConfig(c))});
test('public links are same origin, deny private and unsafe links',()=>{
 assert.equal(publicURL('/fediverse-ternyata-keren/',BASE),BASE+'/fediverse-ternyata-keren/');
 for(const u of ['/private-room/','/secret/','/%70rivate/','/admin/','/x/?token=1','/x/#hash','https://okkyachmad.com/x/','javascript:alert(1)','//evil.test/x/','/blog/'])assert.equal(publicURL(u,BASE),null);
});
test('CSV quotes and public rows only',()=>{const rows=publicWatchlist('title,year,type,platform,is_public\r\n"A, B",2026,Film,Netflix,TRUE\r\nPrivate,2025,Film,HBO,FALSE\r\n"C ""D""",2024,Series,HBO,true');assert.deepEqual(rows.map(r=>r.title),['A, B','C "D"']);assert.throws(()=>publicWatchlist('invalid\nhello'));assert.throws(()=>parseCSV('"unterminated'))});
test('full text search and max results',()=>{const rows=[{title:'Test',body:'wastafel'},{title:'Blog lain',body:'Botol air mineral'}];assert.equal(matches(rows,' WASTAFEL ')[0],rows[0]);assert.equal(matches(rows,'botol')[0],rows[1]);assert.deepEqual(matches(rows,''),[]);assert.equal(matches(Array(20).fill(rows[0]),'test').length,12)});
test('WIB date formatting',()=>{assert.equal(formatDate('2026-12-04'),'4 Des 2026');assert.equal(formatDate('2026-12-03T18:30:00Z'),'4 Des 2026');assert.equal(formatDate('oops'),'')});
test('production returns before DOM read, mutation or request',()=>{vm.runInNewContext(src,{location:{protocol:'https:',hostname:'okkyachmad.com',pathname:'/'},document:{querySelector:()=>null},fetch:()=>{throw Error('unexpected network')}})});
test('unapproved script origin exits before initialization',()=>{vm.runInNewContext(src,{location:{protocol:'https:',hostname:HOST,pathname:'/'},document:{querySelector:()=>({}),currentScript:{src:'https://evil.test/script.js'}},URL,fetch:()=>{throw Error('unexpected network')}})});
test('CSS and JS version lock and all visible CSS rules gated',()=>{assert.ok(css.includes('--observer-native-release: v030'));assert.ok(src.includes("css!=='v030'"));assert.ok(css.includes('body.ob-native'));assert.ok(!css.includes('@import'));assert.ok(!src.includes('eval('));assert.ok(!src.includes('document.write'))});

test('hide only completely redundant native lists',()=>{
 const posts=[{url:BASE+'/a/'},{url:BASE+'/b/'}];
 assert.ok(redundantLinks(['/a/','/b/'],posts,BASE));
 for(const links of [[],['/a/','/private/'],['/a/','/unlisted/'],['/a/','https://okkyachmad.com/a/']])assert.ok(!redundantLinks(links,posts,BASE));
});
test('sandbox watchlist and guestbook links, lazy guestbook and submission guard',()=>{
 assert.ok(src.includes("url:'/#watchlist'"));assert.ok(src.includes("url:'/#guestbook'"));
 assert.ok(!src.includes("PUBLIC+'/watchlist/'"));assert.ok(src.includes('guestbook/9/submit'));
 assert.ok(src.includes('embed_script/9/script.js'));assert.ok(src.includes('type="submit" disabled'));
 assert.ok(src.includes("form.submit=()=>{}"));assert.ok(src.includes('e.preventDefault();e.stopImmediatePropagation()'));
 assert.ok(src.includes("if(guestSection)return guestSection"));
});

test('reader date requires native adjacent dated paragraph',()=>{
 const time={textContent:'29 May, 2024'},p={matches:()=>true,querySelector:()=>time,textContent:time.textContent};
 const main={querySelector:()=>({nextElementSibling:p})};
 assert.equal(nativeDate(main),p);assert.equal(nativeDate({querySelector:()=>({})}),null);
 assert.equal(nativeDate({querySelector:()=>({nextElementSibling:{...p,textContent:'other content'}})}),null);
});
test('reader visual corrections and footer route gating',()=>{
 assert.ok(!src.includes('ob-home-button'));assert.ok(!src.includes("iconLink('home'"));
 assert.ok(css.includes('.ob-reader-meta time{font:var(--ob-meta-size)'));
 assert.ok(src.includes('controls.append(size,aa)'));assert.ok(!src.includes('controls.append(aa,copyButton(false))'));
 assert.ok(src.includes("if(route==='home'){const links"));assert.ok(css.includes('justify-content:center;text-align:center'));
 assert.ok(src.includes("ending.append(guest,copyButton(true))"));assert.ok(src.includes("links.append(anchor('About',PAGES[0].url))"));
});
test('early paint directive is sandbox scoped and fails open',()=>{
 const head=fs.readFileSync(__dirname+'/dev/head-directive.html','utf8');
 assert.ok(head.includes("location.hostname !== host"));assert.ok(head.includes('data-ob-prepaint'));
 assert.ok(head.includes('7500'));assert.ok(!/visibility\s*:\s*hidden|opacity\s*:\s*0|display\s*:\s*none/.test(head));
 assert.ok(head.includes('observer-native-light'));assert.ok(/applyTheme\(\);[\s\S]{0,400}clearEarly\(\)/.test(src));
 const script=head.match(/<script>([\s\S]*?)<\/script>/)[1];
 let attr=null,timer;
 const t={setAttribute:(k,v)=>attr=v,removeAttribute:()=>attr=null};
 const ctx={location:{protocol:'https:',hostname:HOST,pathname:'/',origin:BASE,href:BASE+'/',search:''},document:{documentElement:t,querySelector:s=>s==='meta[name="okkyachmadlainnya"]'?{}:null},URL,matchMedia:()=>({matches:false}),localStorage:{getItem:()=> 'true'},setTimeout:(fn,ms)=>{if(ms===7500)timer=fn},clearTimeout:()=>{},AbortController,fetch:(url,opt)=>{assert.ok(url.endsWith('config.json?v=030'));assert.equal(opt.credentials,'omit');return Promise.resolve({ok:false,headers:new Map()})}};
 vm.runInNewContext(script,ctx);assert.equal(attr,'light');timer();assert.equal(attr,null);
 vm.runInNewContext(script,{...ctx,location:{...ctx.location,hostname:'okkyachmad.com'}});assert.equal(attr,null);
});

test('first paint rules are temporary, scope home truncation only, and retain readable article',()=>{
 assert.ok(css.includes('html[data-ob-prepaint] body.home:not(.ob-native)>main ul.blog-posts>li:nth-child(n+5){display:none}'));
 assert.ok(css.includes('html[data-ob-prepaint] body.post:not(.ob-native)>main>h1:first-of-type+p:has(>time[datetime])'));
 assert.ok(!/body[^{}]*\{[^{}]*(?:visibility\s*:\s*hidden|opacity\s*:\s*0\b)/.test(css));
 assert.ok(src.includes("const earlyConfig=document[Symbol.for('observer.native.config.v030')]"));
});

test('Spacious Essentials type scale and first paint match, no font requests',()=>{
 assert.ok(css.includes('--ob-width:720px'));assert.ok(css.includes('--ob-reader-default:18px'));assert.ok(css.includes('--ob-meta-size:14px'));assert.ok(css.includes('--ob-font:system-ui'));
 assert.ok(css.includes('font-size:var(--ob-reading-size,var(--ob-reader-default));line-height:1.7'));
 assert.ok(css.includes('font-size:var(--ob-prepaint-reading-size,var(--ob-reader-default));line-height:1.7'));
 assert.ok(css.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
 assert.ok(css.includes('@media(max-width:480px)'));assert.ok(css.includes('grid-template-columns:minmax(0,1fr)'));
 assert.ok(!/@font-face|@import/.test(css));assert.ok(!src.includes("'↗'"));
 const head=fs.readFileSync(__dirname+'/dev/head-directive.html','utf8');
 assert.ok(head.includes('max-width:720px'));assert.ok(head.includes('var(--ob-prepaint-reading-size,18px);line-height:1.7'));
 assert.ok(head.includes('observer.css?v=030'));assert.ok(head.includes('observer.js?v=030'));
});
test('reader font migration retains non-default old preferences, rollback key stays intact',()=>{
 const {readerFont}=require('./dev/observer.js');
 for(const [old,cur,want] of [[undefined,undefined,18],[16,null,18],[20,null,20],[16,16,16],[20,19,19],[99,null,22],[12,null,13],['bad',null,18]])assert.equal(readerFont(old,cur),want);
 assert.ok(src.includes("set('font-v030',font)"));assert.ok(!src.includes("set('font',font)"));
});
