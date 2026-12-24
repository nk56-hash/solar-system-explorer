// One player owns the selected story. Media events are scoped to a selection.
import {lang,tr,language,remember,readPref,tracks,params,nameOf,starName,period,facts,description,ui,headings,speeds,HindiHelp} from './locale.js'
import {RELEASE} from './release.js'
const $=id=>document.getElementById(id)
const ids=Object.keys(tracks.tour)
const url=(file)=>new URL('./media/'+file+'?v='+RELEASE,document.baseURI).href
const on=(id,v)=>$(id).setAttribute('aria-pressed',String(!!v))
const hidden=(id,v)=>$(id).hidden=!!v
const bind=(id,f)=>$(id).onclick=f
const prefs={voice:true,cc:true,fx:false,music:false}
for(const k in prefs)prefs[k]=readPref(k==='music'||k==='fx'?'quiet.'+k:k,String(prefs[k]))==='true'
let unlocked=false, current=null, step=-1, visited=new Set(), ready=false, manual=false, exercise=false, detour=false, hooks
const blocked=()=>manual||exercise||document.hidden||!!document.querySelector('.menu.on,#guide.on')
let narrationRate=Number(readPref('rate','1'))===1.15?1.15:1
const limits={}, sounds={}, bed=new Audio()
const lengthReady={en:false,hi:false}
bed.loop=true
bed.preload='none'
function level(){bed.volume=current?.speaking ? .14 : .32}
function music(){
  if(!prefs.music||document.hidden||!unlocked){bed.pause();return}
  if(!bed.src)bed.src=url('orbit.mp3')
  level()
  bed.play().catch(()=>{})
}
function effect(id){
  if(!prefs.fx||!unlocked||document.hidden)return
  const a=sounds[id] ||= new Audio(url(id+'.mp3'))
  a.volume=id==='touch' ? .13 : .10
  a.currentTime=0
  a.play().catch(()=>{})
}
function unlock(){unlocked=true;music()}
function prefsPaint(){
  for(const k of Object.keys(prefs)){
    for(const id of [k,'init'+k]){
      const el=$(id)
      const textOnly=lang==='hi'&&!Object.keys(limits.hi||{}).length
      const locked=textOnly&&(k==='voice'||k==='cc')
      el.disabled=locked
      el.textContent=locked?(k==='voice'?'आवाज़ उपलब्ध नहीं':'उपशीर्षक चालू'):tr(...ui[k])
      el.setAttribute('aria-label',el.textContent)
      on(id,locked?k==='cc':prefs[k])
    }
  }
  for(const group of ['first','set']){
    on(group+'En',lang==='en');on(group+'Hi',lang==='hi')
  }
}
function captions(){
  const show=current&&!detour&&current.display&&(prefs.cc||current.fallback||!prefs.voice)
  $('transcript').textContent=show?current.line[lang]:''
  hidden('transcript',!show)
  $('again').disabled=!(current||ready&&fromStart())
  document.body.classList.toggle('captioned',!!show)
}
function switchPref(k){
  prefs[k]=!prefs[k];remember(k==='music'||k==='fx'?'quiet.'+k:k,String(prefs[k]))
  if(ready){unlock();music()}
  if(k==='fx'&&!prefs.fx)for(const a of Object.values(sounds))a.pause()
  if(k==='voice'&&current)listen(current.line)
  prefsPaint();captions()
}
function transport(){
 const c=current,active=!!c&&!c.done&&!manual&&!exercise
 const b=$('narration')
 b.textContent=active?tr('Pause audio','आवाज़ रोकें'):tr('Play audio','आवाज़ चलाएँ')
 b.setAttribute('aria-label',active?tr('Pause narration','वर्णन रोकें'):tr('Play narration','वर्णन चलाएँ'))
 b.setAttribute('aria-pressed',String(active))
}
function controls(){
  transport()
  $('tour').setAttribute('aria-pressed',String(step>=0))
  $('tour').textContent=step>=0?tr('Exit tour','सैर छोड़ें'):tr(...ui.tour)
  document.body.classList.toggle('inTour',step>=0)
  hidden('journey',step<0)
  if(step<0)return
  const key=ids[step],paused=manual||exercise
  $('chapterSelect').value=String(step)
  $('position').value=step+1
  $('position').setAttribute('aria-label',tr('Tour progress','सैर की प्रगति'))
  $('stopName').textContent=(step+1)+' / '+ids.length+'  ·  '+nameOf(key)
  $('hold').textContent=paused?tr('Resume','जारी रखें'):tr('Pause tour','सैर रोकें')
  $('back').disabled=step===0
  hidden('offer',hooks?.demoAvailable&&!hooks.demoAvailable(key)||!(key==='Saturn'||key==='Mars'||key==='Mercury'||key==='Jupiter'||key==='Neptune'||key==='Earth'))
  $('offer').textContent=key==='Mars'?tr('Compare weight','वज़न की तुलना'):key==='Mercury'?tr('Speed up','चाल बढ़ाएँ'):key==='Neptune'?(detour?tr('Return to Neptune','वरुण पर लौटें'):tr('Find Triton','ट्राइटन देखें')):tr(...ui.demo)
  $('next').textContent=step===ids.length-1?tr('Finish','समाप्त'):tr('Next ›','आगे ›')
}
function cancel(){

  if(current?.a){let a=current.a;a.onended=a.onerror=a.onplaying=null;a.pause();a.removeAttribute('src');a.load()}
  current=null;captions();level();transport()
}
function listen(line,delay=0){
  cancel()
  if(!line)return
  const c=current={line,wait:delay,time:0,display:false,get paused(){return blocked()},started:false,speaking:false,
    done:false,spent:0,duration:limits[lang]?.[line.id]||Math.max(5,line[lang].split(/\s+/).length*(lang==='hi'?.48:.42)+.75)}
  captions();controls()
}
function finishSpeech(c){
  if(c!==current||c.done)return
  c.done=true;c.speaking=false;c.spent=0;level();transport()
}
function textMode(c){
  if(c!==current||c.done)return
  if(c.a){c.a.onplaying=c.a.onended=c.a.onerror=null;c.a.pause();c.a=null}
  c.speaking=false;c.fallback=true;captions();level()
}
function speak(c){
  c.started=true;c.display=true;if(step<0)visited.add(lang+'|'+hooks.target())
  const available=Boolean(limits[lang]?.[c.line.id])
  if(!prefs.voice||!available||!unlocked){textMode(c);return}
  captions()
  const a=c.a=new Audio();a.playbackRate=narrationRate
  a.onplaying=()=>{if(current!==c||c.paused){a.pause();return}c.speaking=true;level()}
  a.onended=()=>finishSpeech(c)
  a.onerror=()=>textMode(c)
  a.src=url(lang+'/'+c.line.id+'.mp3')
  a.play().catch(()=>{if(c.a===a&&!c.paused)textMode(c)})
}
function syncPause(){
  const c=current;if(!c)return
  if(blocked()){c.a?.pause();c.speaking=false;level()}
  else if(c.a&&!c.done&&c.a.paused)c.a.play().catch(()=>{if(current===c&&!blocked())textMode(c)})
  controls()
}
function pause(v){manual=!!v;syncPause()}
function resumeTour(){
  if(detour){detour=false;hooks.go(ids[step]);listen(tracks.tour[ids[step]],.15)}
  exercise=false;manual=false;syncPause();captions();controls()
}
function tick(dt,travelling){
  const c=current
  if(!c||c.paused||document.hidden||document.querySelector('.menu.on,#guide.on'))return
  if(!c.started){
    if(travelling||!lengthReady[lang])return
    c.wait-=dt
    if(c.wait<=0)speak(c)
    return
  }
  c.time+=dt
  if(c.a&&!c.done&&c.time>Math.max(18,c.duration+7,(c.a.duration||0)+4))textMode(c)
  if(c.fallback&&!c.done&&c.time>=c.duration)finishSpeech(c)
  if(!c.done)return
  c.spent+=dt
  if(c.display&&c.spent>1.1){c.display=false;captions()}
  if(step>=0&&c.spent>1.6)advance(1)
}
function visit(n){
  if(!ready||step>=0)return
  manual=false;exercise=false;detour=false;cancel();effect('flight')
  if(!n||!tracks.intro[n]){$('again').disabled=true;return}
  const tag=lang+'|'+n
  if(visited.has(tag)){ $('again').disabled=false;return }
  listen(tracks.intro[n],.14)
}
function fromStart(){return step>=0?tracks.tour[ids[step]]:tracks.intro[hooks?.target()||'Sun']}
function toggleNarration(){
 unlock()
 if(!prefs.voice){prefs.voice=true;remember('voice','true');prefsPaint();replay();return}
 if(current&&!current.done){
  if(manual||exercise){if(step>=0&&exercise)resumeTour();else pause(false)}
  else pause(true)
 }else{
  if(!prefs.voice){prefs.voice=true;remember('voice','true');prefsPaint()}
  replay()
 }
 transport()
}
function replay(){unlock();if(detour){detour=false;hooks.go(ids[step])}manual=false;exercise=false;listen(fromStart());effect('touch')}
function stop(){
  if(step>=0){step=-1;manual=false;exercise=false;detour=false;hooks.restore();cancel();controls();hooks.fit()}
}
function advance(dir){jump(step+dir)}
function jump(index){
  if(index>=ids.length){stop();hooks.home();hooks.challenge();effect('glint');return}
  if(index<0)return
  manual=false;exercise=false;detour=false;step=index;const name=ids[step]
  hooks.go(name);listen(tracks.tour[name],.15)
  controls();hooks.fit();effect('flight')
}
function begin(){
  unlock();hooks.close();stop();hooks.prepare();step=-1;advance(1)
}
function change(l){
  if(l===lang)return
  language(l)
  remember('lang',lang)
  if(params.has('lang')){params.set('lang',lang);history.replaceState(null,'','?'+params.toString()+location.hash)}
  const old=current?.line
  hooks.translate();prefsPaint();paintChapters()
  if(old)listen(old)
  else if(ready&&step<0&&hooks.target())visit(hooks.target())
  controls();hooks.fit()
}
function paintChapters(){
  const sel=$('chapterSelect');sel.replaceChildren(...ids.map((n,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=(i+1)+' · '+nameOf(n);return o}));sel.setAttribute('aria-label',tr('Jump to chapter','अध्याय चुनें'));if(step>=0)sel.value=String(step)
  $('rateLabel').textContent=tr('Narration speed','आवाज़ की चाल');$('rate').value=String(narrationRate)
}
function enter(tour){
  hidden('welcome',true);document.body.classList.remove('landing');ready=true
  unlock();if(tour)begin();else{effect('touch');$('bPlanets').focus({preventScroll:true})}
}
export function mount(app){
  hooks=app; $('sounds').append($('music'))
  for(const key of Object.keys(prefs)){
    for(const [into,id] of [['initialSound','init'+key],['sounds',key]]){
      if(!$(id)){const b=document.createElement('button');b.id=id;$(into).append(b)}
      bind(id,()=>switchPref(key))
    }
  }
  for(const group of ['set','first']){
    bind(group+'Hi',()=>change('hi'));bind(group+'En',()=>change('en'))
  }
  for(const l of ['en','hi'])fetch(url(l+'/lengths.json')).then(r=>r.ok?r.json():{}).then(d=>{limits[l]=d;lengthReady[l]=true;if(lang===l)prefsPaint()}).catch(()=>{lengthReady[l]=true})
  bind('start',()=>enter(true));bind('freely',()=>enter(false))
  bind('tour',()=>step<0?begin():stop());bind('exit',stop);bind('repeat',replay)
  bind('back',()=>advance(-1));bind('next',()=>advance(1));bind('hold',()=>manual||exercise?resumeTour():pause(true))
  $('chapterSelect').onchange=e=>jump(Number(e.target.value));$('rate').onchange=e=>{narrationRate=Number(e.target.value);remember('rate',String(narrationRate));if(current?.a)current.a.playbackRate=narrationRate}
  bind('again',()=>{hooks.close();replay()});bind('narration',toggleNarration)
  bind('offer',()=>{const n=ids[step];if(n==='Neptune'){if(detour){resumeTour();return}exercise=true;detour=true;syncPause();hooks.go('Triton');captions();controls();return}if(n==='Mars'){exercise=true;syncPause()}hooks.demo(n);effect('glint')})
  document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#journey,#welcome')&&e.target.id!=='tour')effect('touch')})

  const menuObserver=new MutationObserver(syncPause)
  document.querySelectorAll('.menu,#guide').forEach(m=>menuObserver.observe(m,{attributes:true,attributeFilter:['class']}))
  document.addEventListener('visibilitychange',()=>{syncPause();if(document.hidden)Object.values(sounds).forEach(a=>a.pause());music()})
  hooks.translate();prefsPaint();paintChapters();controls();captions()
  if(!params.has('welcome')&&(!params.has('qa')||params.has('lang')||readPref('started','')||params.has('film')))ready=true
  else{$('welcome').hidden=false;document.body.classList.add('landing');$('start').focus({preventScroll:true})}
  $('welcome').addEventListener('click',e=>{if(e.target.closest('#freely,#start'))remember('started','yes')})
  const act=e=>{if(!ready||!e.isTrusted)return;unlock();document.removeEventListener('pointerdown',act,true);document.removeEventListener('keydown',act,true)}
  document.addEventListener('pointerdown',act,true);document.addEventListener('keydown',act,true)
  addEventListener('keydown',e=>{if(!ready&&e.key==='Escape'){remember('started','yes');enter(false)}})
}
export const player={visit,tick,stop,pause,replay,controls,change,get active(){return step>=0},get paused(){return !!current?.paused},get detour(){return detour},get name(){return ids[step]},get index(){return step},
  get state(){return {step,paused:!!current?.paused,line:current?.line.id,playing:!!current?.speaking,fallback:!!current?.fallback,mode:lang,manual,exercise,detour}}}

