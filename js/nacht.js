// Nachtmodus: staat standaard uit, de keuze wordt op dit toestel onthouden.
(function(){
var d=document.documentElement,K='meer-nacht',aan=false;
function toon(){d.toggleAttribute('data-nacht',aan);var b=document.querySelector('.nacht');if(b){b.lastElementChild.textContent=aan?'Dag':'Nacht';b.setAttribute('aria-label',aan?'Zet de nachtmodus uit':'Zet de nachtmodus aan')}}
function lees(){try{aan=localStorage.getItem(K)==='1'}catch(e){}toon()}
lees();
document.addEventListener('DOMContentLoaded',toon);
addEventListener('pageshow',function(e){if(e.persisted)lees()});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.nacht')){aan=!aan;try{localStorage.setItem(K,aan?'1':'0')}catch(_){}toon()}});
})();
