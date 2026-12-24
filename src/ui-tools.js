import {tr,tracks,nameOf} from './locale.js'
const $=id=>document.getElementById(id)
let prior=null, madeInert=[]
export function showDialog(){
 const g=$('guide');if(!g.classList.contains('on')){
  prior=document.activeElement;madeInert=[...document.body.children].filter(e=>e!==g&&!e.inert&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE')
  madeInert.forEach(e=>e.inert=true)
 }
 g.classList.add('on');g.setAttribute('aria-modal','true'); $('howto').setAttribute('aria-pressed','true')
 g.querySelector('h2')?.setAttribute('tabindex','-1');(g.querySelector('h2')||g).focus()
}
export function closeDialog(){
 const g=$('guide');if(!g.classList.contains('on'))return
 g.classList.remove('on');g.removeAttribute('aria-modal');$('howto').setAttribute('aria-pressed','false')
 madeInert.forEach(e=>e.inert=false);madeInert=[]
 if(prior?.isConnected)prior.focus({preventScroll:true});prior=null
}
document.addEventListener('keydown',e=>{
 const g=$('guide');if(!g?.classList.contains('on'))return
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeDialog();return}
 if(e.key==='Tab'){
  const focusable=[...g.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(x=>x.getClientRects().length)
  if(!focusable.length){e.preventDefault();return}
  const i=focusable.indexOf(document.activeElement)
  if(i===-1||(!e.shiftKey&&i===focusable.length-1)||(e.shiftKey&&i===0)){e.preventDefault();focusable[e.shiftKey?focusable.length-1:0].focus()}
 }
},true)
export function wireSearch(){
 const input=$('bodySearch'), menu=$('mPlanets')
 input.addEventListener('input',()=>{
  const q=input.value.trim().toLocaleLowerCase()
  for(const b of menu.querySelectorAll('#main button,#small button,#moons button')){
   const n=b.dataset.body||Object.keys(tracks.intro).find(k=>k===b.textContent||tracks.intro[k].label===b.textContent)
   b.hidden=!!q&&![n,tracks.intro[n]?.label,b.textContent].some(t=>t?.toLocaleLowerCase().includes(q))
  }
  for(const g of menu.querySelectorAll('.fam'))g.hidden=!!q&&![...g.querySelectorAll('button')].some(b=>!b.hidden)
  for(const g of menu.querySelectorAll('#main,#small,#moons'))if(g.previousElementSibling?.tagName==='H3')g.previousElementSibling.hidden=!!q&&![...g.querySelectorAll('button')].some(b=>!b.hidden)
 })
}
