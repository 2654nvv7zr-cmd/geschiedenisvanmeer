// Gedeelde verbeteringen: elk toestel bewaart zijn eigen versleuteld bestand in de tak "werk" van de opslagplaats op GitHub.
window.Opslag=(()=>{
const REPO='2654nvv7zr-cmd/geschiedenisvanmeer',TAK='werk',API=window.OPSLAG_API||'https://api.github.com/repos/'+REPO,RUW=window.OPSLAG_RUW||'https://raw.githubusercontent.com/'+REPO+'/'+TAK+'/',LS='meir-nakijk-1',LZ='meir-log-1',LB='meir-koppel-1';
const lees=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},zet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let dev=lees('meir-toestel',null);if(!dev){dev=[...crypto.getRandomValues(new Uint8Array(5))].map(x=>x.toString(16).padStart(2,'0')).join('');zet('meir-toestel',dev)}
// log: sleutel -> [waarde of null, tijd]; sleutels: l/<regel>, a/<twijfel>, k/<bladzijde>
const Z=lees(LZ,{}),andere=lees('meir-andere',{});let klaar={},vorig={},pas=()=>{},meld=()=>{},token=null,sha=null,vuil=false,wacht=0,bezig=false,staat='los';
const plat=S=>{const o={};for(const k in S.l||{})o['l/'+k]=S.l[k];for(const k in S.a||{})o['a/'+k]=S.a[k];for(const b of S.klaar||[])o['k/'+b]=1;return o};
const samen=()=>{const m={};for(const bron of[...Object.values(andere).map(x=>x.z),Z])for(const k in bron)if(!m[k]||bron[k][1]>m[k][1])m[k]=bron[k];for(const k in m)if(klaar[k]>=m[k][1])delete m[k];return m};
const uit=()=>{const m=samen(),S={a:{},l:{},klaar:[]};for(const k in m){const v=m[k][0],s=k.slice(2);if(v===null)continue;if(k[0]==='l')S.l[s]=v;else if(k[0]==='a')S.a[s]=v;else S.klaar.push(+s)}S.klaar.sort((a,b)=>a-b);return S};
const gelijk=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function wijzig(S){const n=plat(S),t=Date.now();let d=false;for(const k in n)if(!gelijk(n[k],vorig[k])){Z[k]=[n[k],t];d=true}for(const k in vorig)if(!(k in n)){Z[k]=[null,t];d=true}vorig=n;if(d){zet(LZ,Z);vuil=true;plan(2500)}}
// sleutel van de site (staat na het wachtwoord op dit toestel)
let sl=null;const hx=()=>Uint8Array.from((localStorage.getItem('meir-slot')||'').match(/../g)||[],x=>parseInt(x,16)),sleutel=async()=>sl||(sl=await crypto.subtle.importKey('raw',hx(),'AES-GCM',false,['encrypt','decrypt']));
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},ub64=s=>Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0));
const dicht=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await sleutel(),new TextEncoder().encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)};
const openen=async s=>{const u=ub64(s);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},await sleutel(),u.slice(12))))};
const api=(p,o={},t=token)=>fetch(API+p,{cache:'no-store',...o,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+t,...(o.body?{'Content-Type':'application/json'}:{}),...o.headers}});
const schrijf=async(pad,inhoud,s,t=token)=>api('/contents/'+pad,{method:'PUT',body:JSON.stringify({message:'Nalezen',branch:TAK,content:btoa(inhoud),...(s?{sha:s}:{})})},t);
const kijk=async(pad,t=token)=>{const r=await api('/contents/'+pad+'?ref='+TAK,{},t);return r.ok?r.json():null};
function plan(ms){clearTimeout(wacht);wacht=setTimeout(ronde,ms)}
function zeg(s){staat=s;meld(s)}
async function ronde(){if(bezig){plan(1500);return}if(!token){zeg('los');return}bezig=true;zeg('bezig');try{
  const r=await api('/contents/w?ref='+TAK);if(r.status===401||r.status===403){zeg(r.headers.get('x-ratelimit-remaining')==='0'?'fout':'verlopen');return}const L=r.ok?await r.json():r.status===404?[]:null;if(!L)throw 0;let nieuw=false;
  for(const f of L){const d=f.name.replace(/\.txt$/,'');if(d===dev){sha=f.sha;continue}if(andere[d]?.sha===f.sha)continue;const q=await api('/contents/w/'+f.name+'?ref='+TAK,{headers:{Accept:'application/vnd.github.raw+json'}});if(!q.ok)continue;try{const o=await openen(await q.text());andere[d]={sha:f.sha,z:o.z||{},naam:o.naam||''};nieuw=true}catch(e){}}
  if(vuil){vuil=false;const q=await schrijf('w/'+dev+'.txt',await dicht({naam:lees('meir-naam',''),z:Z}),sha);if(!q.ok){vuil=true;if(q.status===409||q.status===422){sha=(await kijk('w/'+dev+'.txt'))?.sha||null;plan(800);return}throw 0}sha=(await q.json()).content.sha}
  for(const d in andere)if(!L.some(f=>f.name===d+'.txt')){delete andere[d];nieuw=true}
  if(nieuw){zet('meir-andere',andere);const S=uit();vorig=plat(S);pas(S)}zeg('goed')}catch(e){zeg('fout')}finally{bezig=false;if(!document.hidden)plan(staat==='fout'?20000:45000)}}
async function koppel(t){t=t.trim();const r=await api('',{},t);if(!r.ok)throw new Error('GitHub aanvaardt deze sleutel niet. Kijk of ze volledig gekopieerd is.');const o=await kijk('sleutel.txt',t),q=await schrijf('sleutel.txt',await dicht({t}),o?.sha,t);
  if(!q.ok)throw new Error(q.status===404||q.status===403?'De sleutel mag niet schrijven in deze opslagplaats. Kies bij Repository access "geschiedenisvanmeer" en bij Contents "Read and write".':'GitHub gaf een fout ('+q.status+'). Probeer opnieuw.');token=t;zet(LB,await dicht({t}));vuil=Object.keys(Z).length>0;await ronde()}
async function begin(o){await window.Drempel?.klaar;pas=o.pas||pas;meld=o.meld||meld;try{const r=await fetch(o.map+'verwerkt.json');if(r.ok)klaar=await r.json()}catch(e){}
  if(!Object.keys(Z).length){const S=lees(LS,null);if(S){vorig={};wijzig(S)}}
  const S=uit();vorig=plat(S);vuil=Object.keys(Z).length>0;
  (async()=>{try{let c=null;const r=await fetch(RUW+'sleutel.txt',{cache:'no-cache'}).catch(()=>null);if(r&&r.ok)c=await r.text();c=c||lees(LB,null);if(c){token=(await openen(c)).t;zet(LB,c)}}catch(e){}ronde()})();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(vuil)ronde()}else plan(300)});return S}
const scan=async u=>{const b=await(await fetch(u)).arrayBuffer();return URL.createObjectURL(new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await sleutel(),b.slice(12))],{type:'image/webp'}))};
return{scan,begin,wijzig,koppel,nu:()=>plan(0),staat:()=>staat,gekoppeld:()=>!!token}})();
