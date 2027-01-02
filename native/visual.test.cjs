const { test }=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {publicURL,publicWatchlist,parseCSV,formatDate,validConfig,allowed,matches,redundantLinks}=require('./dev/observer.js');
const config=require('./dev/config.json');
const HOST='okkyachmadlainnya.bearblog.dev',BASE='https://'+HOST;
const src=fs.readFileSync(__dirname+'/dev/observer.js','utf8');
const css=fs.readFileSync(__dirname+'/dev/observer.css','utf8');
test('locked three sandbox routes, all other hosts and routes denied',()=>{
 for(const pathname of ['/','/blog/','/fediverse-ternyata-keren/'])assert.ok(allowed({hostname:HOST,protocol:'https:',pathname},true));
 for(const pathname of ['/private/','/about/','/guestbook/','/other/'])assert.ok(!allowed({hostname:HOST,protocol:'https:',pathname},true));
 assert.ok(!allowed({hostname:'okkyachmad.com',protocol:'https:',pathname:'/'},true));
 assert.ok(!allowed({hostname:HOST,protocol:'http:',pathname:'/'},true));
 assert.ok(!allowed({hostname:HOST,protocol:'https:',pathname:'/'},false));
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
test('CSS and JS version lock and all visible CSS rules gated',()=>{assert.ok(css.includes('--observer-native-release: v021'));assert.ok(src.includes("css!=='v021'"));assert.ok(css.includes('body.ob-native'));assert.ok(!css.includes('@import'));assert.ok(!src.includes('eval('));assert.ok(!src.includes('document.write'))});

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
