import './style.css'
import './studio.css'
import {RELEASE} from './release.js'
// Every navigation checks the deployed release, without relying on a manually refreshed link.
// Immutable hashed bundles and versioned media keep subsequent requests coherent.
if(!new URLSearchParams(location.search).has('film')&&!new URLSearchParams(location.search).has('qa')){
 fetch(new URL('./release.json?check='+Date.now(),document.baseURI),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(info=>{
  if(!info?.release||info.release===RELEASE||!/^([a-f0-9]{16})$/.test(info.release))return
  const u=new URL(location.href);if(u.searchParams.get('v')===info.release)return
  u.searchParams.set('v',info.release);location.replace(u.href)
 }).catch(()=>{})
}
document.querySelector('#graphicsReload').onclick=()=>location.reload();document.querySelector('#graphicsText').onclick=()=>{const u=new URL(location.href);u.searchParams.set('mode','text');location.href=u.href}
if(new URLSearchParams(location.search).get('mode')==='text'){
 await import('./fallback.js')
}else{
 try {await import('./main.js')}catch(error){
  if(error?.message==='SOLAR_WEBGL_UNAVAILABLE')await import('./fallback.js')
  else {console.error(error);document.querySelector('#graphicsLost').hidden=false;document.querySelector('#graphicsLostText').textContent='The 3D model could not start. Reload or use the text guide.'}
 }
}
