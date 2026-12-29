{
// Zoeken in de tekst van 1912, ook met de spelling van nu: beide kanten worden naar dezelfde vereenvoudigde vorm gebracht.
const $=i=>document.getElementById(i),q=$('q'),uit=$('uit'),stand=$('stand'),meer=$('meer');
let D=null,T=[],n=0,W=[];
const vouw=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'").replace(/meir/g,'meer').replace(/ae/g,'aa').replace(/ck/g,'k').replace(/gh/g,'g').replace(/ph/g,'f').replace(/c(?=[aou])/g,'k').replace(/y/g,'ij').replace(/sch(?![aeiourl])/g,'s').replace(/sch(?=e[ns]?\b)/g,'s').replace(/([aeou])\1/g,'$1');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function knip(t){ // stukje rond de eerste treffer, met markering per woord
  const ws=t.split(' '),hit=ws.map(w=>{const v=vouw(w);return W.some(x=>v.includes(x))}),i=Math.max(0,hit.indexOf(true)),a=Math.max(0,i-14),b=Math.min(ws.length,i+26),p=document.createDocumentFragment();
  if(a)p.append('… ');for(let k=a;k<b;k++){p.append(hit[k]?el('mark','',ws[k]):ws[k],' ')}if(b<ws.length)p.append('…');return p}
function toon(){for(const r of T.slice(n,n+30)){const li=el('li'),a=el('a','',CH[r[0]][1]+' ');const nw=r[1]>1000;a.href=CH[r[0]][0]+'.html#'+(nw?'s'+(r[1]-1000):'p'+r[1]);a.append(el('small','',nw?'sinds 1912':'bladzijde '+r[1]));li.append(a,knip(r[2]));uit.append(li)}n+=30;meer.hidden=n>=T.length}
async function zoek(s){
  uit.textContent='';n=0;meer.hidden=true;s=s.trim();if(!s){return}
  if(!D){stand.textContent='De tekst wordt geladen…';try{D=(await(await fetch('js/zoekindex.json')).json()).map(r=>[...r,vouw(r[2])])}catch(e){stand.textContent='De tekst kon niet geladen worden. Probeer het straks opnieuw.';return}}
  W=vouw(s).split(/[^a-z0-9']+/).filter(w=>w.length>1);const zin=vouw(s);
  T=D.filter(r=>W.length&&W.every(w=>r[3].includes(w))).sort((a,b)=>b[3].includes(zin)-a[3].includes(zin)||a[1]-b[1]);
  stand.textContent=T.length?T.length+(T.length==1?' plaats':' plaatsen')+' gevonden voor “'+s+'”':'Niets gevonden voor “'+s+'”. Probeer een korter woord of een andere spelling.';toon()}
$('f').addEventListener('submit',e=>{e.preventDefault();zoek(q.value);try{sessionStorage.setItem('zoek',q.value)}catch(_){}});
meer.addEventListener('click',toon);
let s='';const h=location.hash.match(/^#q-(.*)/);if(h){try{s=decodeURIComponent(h[1].replace(/_/g,'%'))}catch(_){}}else{try{s=sessionStorage.getItem('zoek')||''}catch(_){}}
if(s){q.value=s;zoek(s)}
}
