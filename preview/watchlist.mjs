const endpoint='https://docs.google.com/spreadsheets/d/e/2PACX-1vQGWCkGLkmxeOrEAEPx0avgwTTVsOtf-h_Lmj-msakQ3Ng5TxzYKEHSH5QfRxh69UygcdKFiEORWe3-/pub?output=csv';
export function parseCSV(text){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else quoted=false}else field+=c}else if(c==='"'&&!field)quoted=true;else if(c===','){row.push(field);field=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field=''}else field+=c}
 if(quoted)throw Error('Invalid CSV');if(row.length||field){row.push(field);rows.push(row)}return rows;
}
export async function loadWatchlist(){
 const res=await fetch(endpoint,{credentials:'omit',mode:'cors',signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error('HTTP '+res.status);const raw=await res.text();if(raw.length>2000000)throw Error('Feed too large');
 const [header,...rows]=parseCSV(raw.replace(/^\uFEFF/,''));if(!header)throw Error('Empty feed');const keys=header.map(x=>x.trim().toLowerCase());const required=['title','year','type','platform','is_public'];if(required.some(k=>!keys.includes(k)))throw Error('Invalid feed schema');const val=(r,k)=>(r[keys.indexOf(k)]||'').trim();
 return rows.filter(r=>val(r,'is_public').toUpperCase()==='TRUE'&&val(r,'title')).map(r=>Object.fromEntries(required.slice(0,4).map(k=>[k,val(r,k)])));
}
