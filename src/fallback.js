import {P,M,NOTES,WOW,G,modelNote,sourceFor} from './catalog.js'
import {tr,lang,tracks,nameOf,description,facts,period,ui,headings} from './locale.js'
import {player,mount} from './studio.js'
import {showDialog,closeDialog,wireSearch} from './ui-tools.js'
const $=id=>document.getElementById(id)
const data=new Map([['Sun',{n:'Sun',r:695700}],...P.map(p=>[p.n,p]),...M.map(([parent,n,r,km,per])=>[n,{n,parent,r,km,per}])])
let target=null,kg=60
document.body.classList.add('textMode')
$('textScene').hidden=false; $('card').hidden=true
$('zoom').hidden=true;$('bView').hidden=true;$('play').hidden=true
const menu=(id)=>{for(const [b,m] of [['bPlanets','mPlanets'],['bAudio','mAudio']]){$(b).setAttribute('aria-expanded',String(id===m));$(m).classList.toggle('on',id===m)}}
const p=s=>'<p>'+s+'</p>'
function draw(){
 const scene=$('textScene'),b=data.get(target)
 $('destinationStatus').textContent=b?nameOf(b.n):tr('Whole system','पूरा सौरमंडल')
 if(!b){scene.innerHTML='<div class="textIntro"><h2>'+tr('Explore without 3D','त्रिआयामी दृश्य के बिना सैर')+'</h2>'+p(tr('The 3D view is not available in this browser. The full learning guide still works: choose a destination, read facts, compare gravity and take the guided tour.','इस ब्राउज़र में त्रिआयामी दृश्य उपलब्ध नहीं है। आप फिर भी पिंड चुन सकते हैं, तथ्य पढ़ सकते हैं, गुरुत्व की तुलना कर सकते हैं और सैर कर सकते हैं।'))+'<button id="textRetry">'+tr('Try 3D again','त्रिआयामी दृश्य फिर खोलें')+'</button><div id="textCatalog"></div></div>'; $('textRetry').onclick=()=>{const u=new URL(location.href);u.searchParams.delete('mode');location.href=u.href};const cats=$('textCatalog');const groups=[['Sun',...P.filter(p=>!p.dwarf&&!p.comet).map(p=>p.n)],P.filter(p=>p.dwarf||p.comet).map(p=>p.n),M.map(m=>m[1])];groups.forEach((names,i)=>{const section=document.createElement('section');section.className='textCatalogGroup';const title=document.createElement('h3');title.textContent=tr(...headings[i]);const items=document.createElement('div');for(const n of names){const e=document.createElement('button');e.textContent=nameOf(n);e.onclick=()=>{player.stop();go(n)};items.append(e)}section.append(title,items);cats.append(section)});return}
 const n=b.n,hi=facts[n];let h='<h2>'+nameOf(n)+'</h2>'+p(tr(WOW[n],description[n])||tracks.intro[n][lang])
 const imgPath='img/'+n.replace(/[^A-Za-z0-9]+/g,'-')+'.webp'
 if(n!=='Sun'&&!b.illustrated)h+='<img class="textTexture" alt="" src="'+imgPath+'">'
 h+=p(tr('Radius: ','त्रिज्या: ')+b.r.toLocaleString('en-IN')+tr(' km',' किमी'))
 if(b.parent){h+=p(tr('Moon of '+nameOf(b.parent),nameOf(b.parent)+' का उपग्रह'))+p(tr('Orbit: ','परिक्रमा: ')+Math.abs(b.per)+tr(' days',' दिन'))+p(tr('Distance: ','दूरी: ')+b.km.toLocaleString('en-IN')+tr(' km',' किमी'));if(NOTES[n])h+=p(tr(NOTES[n],hi))}
 else if(n==='Sun')h+=p(tr('The star at the centre of our solar system.','हमारे सौरमंडल का केंद्रीय तारा।'))
 else h+=p(tr(b.fact,hi))+(b.day==='not shown'?'':p(tr(b.rotation?'Solar day: ':'Rotation period: ',b.rotation?'सौर दिवस: ':'घूर्णन अवधि: ')+period(b.day)))+(b.rotation?p(tr('Rotation period: ','घूर्णन अवधि: ')+period(b.rotation)):'')+p(tr('Year: ','वर्ष: ')+period(b.year))
 if(G[n])h+='<label>'+tr('Mass on Earth (kg)','पृथ्वी पर द्रव्यमान (किग्रा)')+' <input id="kg" type="number" min="1" max="300" step="any" value="'+kg+'"></label>'+p(tr('Earth-equivalent scale reading: ','तराज़ू पर पृथ्वी के बराबर रीडिंग: ')+'<strong id="wout"></strong>')+(['Sun','Jupiter','Saturn','Uranus','Neptune'].includes(n)?p(tr('No solid surface; hypothetical comparison.','ठोस सतह नहीं है; काल्पनिक तुलना।')):'')
 h+='<p><a href="'+sourceFor(n,b.parent)+'" target="_blank" rel="noopener noreferrer">'+tr('NASA reference','नासा संदर्भ')+'</a></p><button id="textHome">'+tr('All destinations','सभी पिंड')+'</button>'
 scene.innerHTML='<article class="textInfo">'+h+'</article>';$('textHome').onclick=home
 const input=$('kg');if(input){const update=()=>{if(input.value&&input.checkValidity()){kg=Number(input.value);$('wout').textContent=(kg*G[n]).toFixed(1)+tr(' kg',' किग्रा')}else $('wout').textContent='…'};input.oninput=update;update()}
 scene.scrollTop=0
}
function go(n){menu();target=n;player.visit(n);draw();for(const b of document.querySelectorAll('[data-body]'))b.setAttribute('aria-pressed',String(b.dataset.body===n))}
function home(){player.stop();target=null;player.visit(null);document.querySelectorAll('[data-body]').forEach(b=>b.setAttribute('aria-pressed','false'));draw();menu()}
function translate(){
 document.title=tr('Solar System Explorer','सौरमंडल की सैर');document.querySelector('h1').textContent=$('chooseTitle').textContent=document.title
  $('welcomeSummary').textContent=tr('36 celestial destinations. Explore at your own pace or follow an 11-stop narrated journey.','36 खगोलीय गंतव्य। अपनी गति से घूमें या 11 पड़ावों वाली सैर में आवाज़ के साथ जानें।')
 $('by').lastChild.textContent=tr('by Nishant K.','निशांत के. की प्रस्तुति')
 $('date').textContent=tr('Text guide','पाठ्य मार्गदर्शिका');$('modelNote').textContent=tr(...modelNote)
 for(const [id,pair] of Object.entries(ui)){const e=$(id);if(e){e.setAttribute('aria-label',tr(...pair));if(!['guide','mPlanets','mAudio','mView','in','out','speed','howto','repeat','back'].includes(id))e.textContent=tr(...pair)}}
 document.querySelectorAll('#mPlanets h3').forEach((e,i)=>e.textContent=tr(...headings[i]));for(const b of document.querySelectorAll('[data-body]'))b.textContent=nameOf(b.dataset.body)
 $('bodySearch').placeholder=tr('Find a destination','पिंड खोजें');$('bodySearch').setAttribute('aria-label',$('bodySearch').placeholder);draw()
}
function button(n,where){const e=document.createElement('button');e.dataset.body=n;e.textContent=nameOf(n);e.setAttribute('aria-pressed','false');e.onclick=()=>{player.stop();go(n)};$(where).append(e)}
for(const n of data.keys())button(n,n==='Sun'||P.some(p=>p.n===n&&!p.dwarf&&!p.comet)?'main':M.some(m=>m[1]===n)?'moons':'small')
wireSearch();$('all').onclick=home
for(const [b,m] of [['bPlanets','mPlanets'],['bAudio','mAudio']])$(b).onclick=()=>menu($(m).classList.contains('on')?null:m)
$('howto').onclick=()=>{menu();$('guide').innerHTML='<h2>'+tr('How to use','कैसे चलाएँ')+'</h2>'+p(tr('Choose any destination or take the tour. The Sound menu contains language, speech, captions and music settings.','कोई पिंड चुनें या सैर शुरू करें। ध्वनि विकल्प में भाषा, आवाज़, उपशीर्षक और संगीत हैं।'))+'<button id="gx">'+tr('Close','बंद करें')+'</button>';$('gx').onclick=closeDialog;showDialog()}
function fit(){const scene=$('textScene');scene.style.bottom=$('bottom').offsetHeight+12+'px';const top=$('top').getBoundingClientRect();scene.style.top=Math.max(12,Math.ceil(top.bottom)+16)+'px'}
mount({translate,fit,close:()=>{menu();closeDialog()},prepare(){},restore(){},target:()=>target,go,home,demoAvailable:n=>['Mars','Neptune'].includes(n),demo(n){if(n==='Mars')$('kg')?.focus()},challenge(){}})
const fitObserver=new ResizeObserver(fit);fitObserver.observe($('bottom'));fitObserver.observe($('top'));fit()
window.__solar={ready:()=>true,audio:()=>player.state,state:()=>({t:target||'Sun',mode:'text'}),focus:go,whole:home}
