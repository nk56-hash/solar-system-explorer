import './style.css'
import './studio.css'
document.querySelector('#graphicsReload').onclick=()=>location.reload();document.querySelector('#graphicsText').onclick=()=>{const u=new URL(location.href);u.searchParams.set('mode','text');location.href=u.href}
if(new URLSearchParams(location.search).get('mode')==='text'){
 await import('./fallback.js')
}else{
 try {await import('./main.js')}catch(error){
  if(error?.message==='SOLAR_WEBGL_UNAVAILABLE')await import('./fallback.js')
  else {console.error(error);document.querySelector('#graphicsLost').hidden=false;document.querySelector('#graphicsLostText').textContent='The 3D model could not start. Reload or use the text guide.'}
 }
}
