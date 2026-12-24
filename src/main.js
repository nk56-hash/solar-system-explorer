import * as THREE from 'three';
import {STARS,NAMES,LINES} from './sky.js';
import './style.css';
import {lang,tr,nameOf,starName,period,facts,description,ui,headings,speeds,HindiHelp,params,readPref,remember} from './locale.js';
import {player,mount} from './studio.js';
import './studio.css';
import {P,M,NOTES,WOW,G,modelNote,sourceFor} from './catalog.js';
import {showDialog,closeDialog,wireSearch} from './ui-tools.js';

var $=function(i){return document.getElementById(i)};
var V=THREE.Vector3,PI=Math.PI,RAD=PI/180,EPS=23.4393*RAD,AU=149597870.7;
var LITE=matchMedia('(pointer:coarse)').matches||(navigator.deviceMemory&&navigator.deviceMemory<=4);
let quality=readPref('graphics','auto');if(!['auto','smooth','high'].includes(quality))quality='auto';
function qualityLimit(q=quality){const native=devicePixelRatio||1,budget=q==='high'?4200000:q==='smooth'?780000:1550000,cap=q==='high'?1.65:q==='smooth'?1: LITE?1:1.35;return Math.max(.55,Math.min(native,cap,Math.sqrt(budget/Math.max(1,innerWidth*innerHeight))))}
var DPR=qualityLimit(),overviewReady=false;
if(params.has('film'))DPR=Math.min(devicePixelRatio||1,1.5);
var renderer;try{renderer=new THREE.WebGLRenderer({antialias:!LITE&&quality!=='smooth',logarithmicDepthBuffer:true,powerPreference:'high-performance'})}catch(e){$('date').textContent=tr('This browser cannot show 3D graphics.','यहाँ त्रिआयामी दृश्य नहीं दिख रहा है।');throw new Error('SOLAR_WEBGL_UNAVAILABLE',{cause:e})}
renderer.setPixelRatio(DPR);renderer.autoClear=false;renderer.setClearColor(0x10132e,1);renderer.domElement.setAttribute('aria-hidden','true');document.body.insertBefore(renderer.domElement,document.body.firstChild);
var scene=new THREE.Scene(),sky=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.0005,200000);
function fit(){var h=$('bottom').offsetHeight;if(!h)return;$('zoom').style.bottom=h+8+'px';var c=$('card'),small=matchMedia('(max-width:700px)').matches||(innerHeight<=520&&innerWidth<=700);c.style.bottom=small?h+8+'px':''}
function resize(){setTimeout(fit,0);renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;if(innerWidth<=700&&innerHeight>520)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.075,innerWidth,innerHeight);else cam.clearViewOffset();cam.updateProjectionMatrix();if(overviewReady&&$('all').getAttribute('aria-pressed')==='true'&&!params.has('film')){const fit=bestOverview();yaw=fit.yaw;pitch=fit.pitch;want=dist=fit.distance;fly=null;pan.set(0,0,0);lastAt.copy(sun.pos)}}
addEventListener('resize',()=>{DPR=Math.min(DPR,qualityLimit());renderer.setPixelRatio(DPR);resize()});resize();
var world=new THREE.Group();scene.add(world);
var sunLight=new THREE.PointLight(0xfff4e0,.9,0,0);world.add(sunLight);scene.add(new THREE.AmbientLight(0xc4ccee,.5));

/* coordinates: ecliptic (x,y,z) is shown as (x,z,-y) */
function ecl(x,y,z){return new V(x,z,-y)}
function eq(x,y,z){return ecl(x,y*Math.cos(EPS)+z*Math.sin(EPS),-y*Math.sin(EPS)+z*Math.cos(EPS))}
function radec(a,d){a*=RAD;d*=RAD;return eq(Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d))}
function kepler(a,e,i,node,w,M){
  M=((M%360)+540)%360-180;M*=RAD;var E=e<.8?M:PI*Math.sign(M||1);for(var k=0;k<12;k++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  var x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),cw=Math.cos(w*RAD),sw=Math.sin(w*RAD),cn=Math.cos(node*RAD),sn=Math.sin(node*RAD),ci=Math.cos(i*RAD),si=Math.sin(i*RAD);
  var u=x*cw-y*sw,v=x*sw+y*cw;return [u*cn-v*sn*ci,u*sn+v*cn*ci,v*si];
}

/* sky: real star positions and constellation lines */
var SKY=1000,dot=(function(){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function starLayer(min,max,size){var p=[],c=[];for(var i=0;i<STARS.length;i+=4){var m=STARS[i+2];if(m<min||m>=max)continue;var v=radec(STARS[i],STARS[i+1]).multiplyScalar(SKY),bv=STARS[i+3],col=new THREE.Color(bv<0?'#aac4ff':bv<.4?'#dfe8ff':bv<.8?'#fff6e6':bv<1.3?'#ffdcb0':'#ffbd8a'),b=Math.max(.35,1-(m-min)*.18);p.push(v.x,v.y,v.z);c.push(col.r*b,col.g*b,col.b*b)}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));sky.add(new THREE.Points(g,new THREE.PointsMaterial({size:size,sizeAttenuation:false,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})))}
var pr=DPR;starLayer(-2,1.5,10*pr);starLayer(1.5,3,6.5*pr);starLayer(3,4.5,4*pr);starLayer(4.5,7,2.6*pr);
var lp=[];LINES.forEach(function(l){for(var i=1;i<l.length;i++){var a=radec(l[i-1][0],l[i-1][1]).multiplyScalar(SKY),b=radec(l[i][0],l[i][1]).multiplyScalar(SKY);lp.push(a.x,a.y,a.z,b.x,b.y,b.z)}});
var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));
var cons=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x4a68c8,transparent:true,opacity:.45}));cons.visible=false;sky.add(cons);

/* procedural surfaces */
function hash(x,y,z){var h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1440662683))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y,z){var X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  function L(p,q,t){return p+(q-p)*t}
  return L(L(L(hash(X,Y,Z),hash(X+1,Y,Z),a),L(hash(X,Y+1,Z),hash(X+1,Y+1,Z),a),b),L(L(hash(X,Y,Z+1),hash(X+1,Y,Z+1),a),L(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),a),b),c)}
function fbm(x,y,z,o){var s=0,a=.5;for(var i=0;i<o;i++){s+=a*noise(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s/(1-a*2)*1}
function canvas(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}

/* data: a (AU), e, i, node, long. of perihelion, mean longitude at J2000, period (days); r radius km; pole RA, Dec; W0 and deg per day */
var trueScale=false,U=100;/* scene units per AU in true scale */
function dmap(au){return trueScale?au*U:9*Math.pow(au,.55)}
function place(el,d){var M0=el[5]===null?360*(d+5074)/el[6]:el[5]-el[4]+360*d/el[6];var p=kepler(el[0],el[1],el[2],el[3],el[4]-el[3],M0),r=Math.hypot(p[0],p[1],p[2]),s=dmap(r)/r;return ecl(p[0]*s,p[1]*s,p[2]*s)}
var bodies=[],byName={},labels=$('labels');
function addLabel(b){var l=document.createElement('div');l.textContent=nameOf(b.n);labels.appendChild(l);b.lab=l}
var blank=(function(){var c=canvas(2,2),g=c.getContext('2d');g.fillStyle='#8f8a82';g.fillRect(0,0,2,2);return new THREE.CanvasTexture(c)})(),sunAt={value:new V()};
var VS='#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 u;varying vec3 n;varying vec3 wp;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}';
var LIGHT='vec3 N=normalize(n),L=normalize(sunAt-wp),E=normalize(cameraPosition-wp);float mu=clamp(dot(N,E),0.,1.),nl=dot(N,L),day=smoothstep(-.22,.3,nl)*(.55+.5*max(nl,0.));';
function skin(atm,cloud){return new THREE.ShaderMaterial({uniforms:{map:{value:blank},sunAt:sunAt,atm:{value:new THREE.Color(atm||'#8a93b8')},air:{value:atm?1:.25},cloud:{value:cloud?1:0}},transparent:!!cloud,depthWrite:!cloud,
  vertexShader:VS,fragmentShader:'#include <logdepthbuf_pars_fragment>\nuniform sampler2D map;uniform vec3 sunAt;uniform vec3 atm;uniform float air,cloud;varying vec2 u;varying vec3 n;varying vec3 wp;void main(){\n#include <logdepthbuf_fragment>\n'+LIGHT+'vec4 t=texture2D(map,u);vec3 base=cloud>.5?vec3(1.):t.rgb;vec3 c=base*(.24+.9*day)*(.66+.34*sqrt(mu));c+=atm*air*pow(1.-mu,2.5)*(.2+day)*(cloud>.5?0.:.8);gl_FragColor=vec4(c,cloud>.5?t.r*.9:1.);}'})}
function halo(color){return new THREE.Mesh(new THREE.SphereGeometry(1.09,48,24),new THREE.ShaderMaterial({uniforms:{sunAt:sunAt,atm:{value:new THREE.Color(color)}},transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,vertexShader:VS,
  fragmentShader:'#include <logdepthbuf_pars_fragment>\nuniform vec3 sunAt;uniform vec3 atm;varying vec2 u;varying vec3 n;varying vec3 wp;void main(){\n#include <logdepthbuf_fragment>\n'+LIGHT+'float d=clamp(-dot(N,E),0.,1.),a=smoothstep(0.,.42,d);gl_FragColor=vec4(atm,a*a*(.15+.75*day));}'}))}
function sphere(small){return new THREE.Mesh(new THREE.SphereGeometry(1,small?32:LITE?48:64,small?20:LITE?32:44),skin())}
/* small bodies are lumpy, not round */
function lumpy(mesh,seed){var p=mesh.geometry.attributes.position,v=new V();for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var k=.72+.6*fbm(v.x*1.6+seed,v.y*1.6,v.z*1.6,3);p.setXYZ(i,v.x*k*1.25,v.y*k*.85,v.z*k)}mesh.geometry.computeVertexNormals()}
function glow(color,scale,op){var c=canvas(256,256),g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,color);r.addColorStop(.25,color+'88');r.addColorStop(1,color+'00');g.fillStyle=r;g.fillRect(0,0,256,256);var s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(scale);return s}
function frameQuat(ra,dec){var y=radec(ra,dec).normalize(),x=radec(ra+90,0).normalize();x.addScaledVector(y,-x.dot(y)).normalize();var z=new V().crossVectors(x,y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}

var sunMat=new THREE.ShaderMaterial({uniforms:{t:{value:0}},
 vertexShader:'#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 p;varying vec3 n;varying vec3 v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;\n#include <logdepthbuf_vertex>\n}',
 fragmentShader:'#include <logdepthbuf_pars_fragment>\nuniform float t;varying vec3 p;varying vec3 n;varying vec3 v;float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}float no(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){\n#include <logdepthbuf_fragment>\nfloat a=no(p*7.+t*.25)*.5+no(p*18.-t*.4)*.3+no(p*45.+t*.6)*.2;float mu=clamp(dot(n,normalize(v)),0.,1.);vec3 c=mix(vec3(.95,.34,.02),vec3(1.,.86,.36),smoothstep(.28,.75,a));c=mix(c,vec3(1.,.97,.8),smoothstep(.72,.88,a));gl_FragColor=vec4(c*(.62+.45*mu),1.);}'});
var sun={n:'Sun',r:695700,vis:2.6,mesh:new THREE.Mesh(new THREE.SphereGeometry(1,48,32),sunMat),pos:new V(),q:frameQuat(286.13,63.87),w:[84.18,14.1844],info:['Spins in about 25 days at its equator','Holds more than 99% of the solar system\'s mass']};
var corona=glow('#ffb347',1,.9);world.add(sun.mesh,corona);bodies.push(sun);byName.Sun=sun;

P.forEach(function(p){
  p.pos=new V();p.mesh=sphere();if(p.elongated)p.mesh.geometry.scale(1,.65,.78);p.q=frameQuat(p.pole[0],p.pole[1]);p.vis=p.v;world.add(p.mesh);
  if(p.atm){p.mesh.material=skin(p.atm);p.mesh.add(halo(p.atm))}
  if(p.comet){lumpy(p.mesh,5);p.coma=glow('#9fd8ff',1,.55);world.add(p.coma)}
  if(p.ring){var sat=p.n==='Saturn',a0=p.ring[0],a1=p.ring[1],g=new THREE.RingGeometry(a0,a1,180,1),pos=g.attributes.position,uv=g.attributes.uv,v=new V();for(var i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);uv.setXY(i,(v.length()-a0)/(a1-a0),.5)}
    var c=canvas(1024,2),x=c.getContext('2d');for(var k=0;k<1024;k++){var r=a0+(a1-a0)*k/1023,al,col;if(sat){al=r<1.52?.22:r<1.95?.92:r<2.02?.06:Math.abs(r-2.215)<.006?.05:.72;al*=.78+hash(k>>2,3,5)*.35;col=r<1.52?'150,135,115':r<1.95?'226,205,170':'200,185,160'}else if(p.n==='Jupiter'){al=r<1.78?.055:r<1.9?.16:.045;col='170,155,132'}else if(p.n==='Neptune'){al=[1.7,2.01,2.15,2.55].some(z=>Math.abs(r-z)<.013)?.19:0;col='153,173,201'}else{al=[1.64,1.75,1.86,1.99].some(function(z){return Math.abs(r-z)<.007})?.55:0;col='170,190,200'}x.fillStyle='rgba('+col+','+Math.min(1,al)+')';x.fillRect(k,0,1,2)}
    var ring=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:THREE.DoubleSide,depthWrite:false,color:0xdddddd}));ring.rotation.x=-PI/2;p.mesh.add(ring)}
  if(p.comet){var tg=new THREE.BufferGeometry(),n=2600,arr=new Float32Array(n*3),col=new Float32Array(n*3);for(var i=0;i<n;i++){var u=Math.pow(Math.random(),1.5),sp=.02+u*(i%3?.1:.26);arr[i*3]=u;arr[i*3+1]=(Math.random()-.5)*sp;arr[i*3+2]=(Math.random()-.5)*sp;col[i*3]=(1-u)*.6;col[i*3+1]=(1-u)*.8;col[i*3+2]=1-u}tg.setAttribute('position',new THREE.BufferAttribute(arr,3));tg.setAttribute('color',new THREE.BufferAttribute(col,3));p.tail=new THREE.Points(tg,new THREE.PointsMaterial({size:4*pr,sizeAttenuation:false,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));world.add(p.tail)}
  p.line=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:p.comet?0x86dde0:p.dwarf?0xf6a994:0x8d96e8,transparent:true,opacity:.7}));p.line.frustumCulled=false;world.add(p.line);
  bodies.push(p);byName[p.n]=p;
});
var count={};
M.forEach(function(m){
  var par=byName[m[0]],idx=count[m[0]]=(count[m[0]]||0)+1,craft=m[5];
  var b={n:m[1],r:m[2],km:m[3],per:m[4],par:par,pos:new V(),craft:craft,inc:m[6],idx:idx};
  if(craft){b.vis=.035}
  else{b.vis=Math.max(.05,.17*Math.sqrt(m[2]/1737));b.mesh=sphere(true);if(m[2]<20)lumpy(b.mesh,m[2])}
  var base=par.n==='Saturn'?2.55:par.n==='Uranus'?2.3:1.9;b.vd=par.vis*(base+(idx-1)*.55)+(par.n==='Earth'&&!craft?.25:0);
  if(b.n==='Moon')b.vd=par.vis*3;if(b.n==='ISS')b.vd=par.vis*1.2;if(b.n==='Hubble')b.vd=par.vis*1.35;if(craft==='l2')b.vd=par.vis*3.6;
  world.add(b.mesh);
  b.line=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x6a7390,transparent:true,opacity:.16}));b.line.frustumCulled=false;if(craft!=='l2')world.add(b.line);
  bodies.push(b);byName[b.n]=b;
});
bodies.forEach(addLabel);
var starLabs=NAMES.map(function(s){var l=document.createElement('div');l.className='star';l.textContent=s[0];labels.appendChild(l);return{l:l,v:radec(s[1],s[2]).multiplyScalar(SKY)}});

function belt(n,a0,a1,spread,color){var p=new Float32Array(n*3),el=[];for(var i=0;i<n;i++)el.push([a0+(a1-a0)*Math.random(),Math.random()*.1,(Math.random()-.5)*spread,Math.random()*360,Math.random()*360,Math.random()*360]);
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));var pts=new THREE.Points(g,new THREE.PointsMaterial({size:1.4*pr,sizeAttenuation:false,color:color,transparent:true,opacity:.6}));pts.frustumCulled=false;world.add(pts);
  return function(from,count){var end=count?from+count:n;for(var i=from||0;i<end;i++){var e=el[i%n],q=kepler(e[0],e[1],e[2],e[3],e[4],e[5]),r=Math.hypot(q[0],q[1],q[2]),s=dmap(r)/r;var j=(i%n)*3;p[j]=q[0]*s;p[j+1]=q[2]*s;p[j+2]=-q[1]*s}g.attributes.position.needsUpdate=true}}
var belts=[belt(LITE?1000:1800,2.15,3.3,20,0x9d9486),belt(LITE?1000:1800,32,49,24,0x7f8fa8)];

/* orbit plane of a moon */
function moonBasis(b,d){
  if(b.n==='Moon'||b.craft==='l2')return null;
  if(b.basis)return b.basis;
  var y=new V(0,1,0).applyQuaternion(b.par.q),x=new V(1,0,0).applyQuaternion(b.par.q),z=new V().crossVectors(x,y);
  if(b.inc){var n=x.clone().applyAxisAngle(y,b.idx*1.7);y.applyAxisAngle(n,b.inc*RAD);x=n;z=new V().crossVectors(x,y)}
  return b.basis=[x,z]}
function moonOffset(b,d,dist,phase){
  if(b.craft==='l2')return b.par.pos.clone().setY(0).normalize().multiplyScalar(dist);
  if(b.n==='Moon'){var node=125.04-.052954*d,peri=83.35+.111404*d,L=218.316+13.176396*d+(phase||0),q=kepler(1,.0549,5.145,node,peri-node,L-peri);return ecl(q[0],q[1],q[2]).multiplyScalar(dist)}
  var B=moonBasis(b,d),a=2*PI*((b.idx*.37)%1+d/b.per)+(phase||0)*RAD;return B[0].clone().multiplyScalar(Math.cos(a)*dist).addScaledVector(B[1],Math.sin(a)*dist)}
function moonDist(b){return trueScale?b.km/AU*U:b.vd}
function radius(b){if(trueScale)return b.r/AU*U;return b.vis}

var modelDirty=true;
function rebuild(d){modelDirty=true;
  P.forEach(function(p){var pts=[],e=p.el;for(var k=0;k<=720;k++){var E=k/720*2*PI,x=e[0]*(Math.cos(E)-e[1]),y=e[0]*Math.sqrt(1-e[1]*e[1])*Math.sin(E),w=(e[4]-e[3])*RAD,n=e[3]*RAD,i=e[2]*RAD,u=x*Math.cos(w)-y*Math.sin(w),v=x*Math.sin(w)+y*Math.cos(w),X=u*Math.cos(n)-v*Math.sin(n)*Math.cos(i),Y=u*Math.sin(n)+v*Math.cos(n)*Math.cos(i),Z=v*Math.sin(i),r=Math.hypot(X,Y,Z),s=dmap(r)/r;pts.push(ecl(X*s,Y*s,Z*s))}p.line.geometry.dispose();p.line.geometry=new THREE.BufferGeometry().setFromPoints(pts)});
  bodies.forEach(function(b){var r=radius(b);if(b.craft)b.mesh.scale.setScalar(trueScale?r*.6:r);else b.mesh.scale.setScalar(r);
    if(b.par&&b.line){var pts=[];for(var k=0;k<=128;k++)pts.push(moonOffset(b,d,moonDist(b),k/128*360));b.line.geometry.dispose();b.line.geometry=new THREE.BufferGeometry().setFromPoints(pts)}});
  corona.scale.setScalar(radius(sun)*(trueScale?6:5));belts.forEach(function(f){f()});
}

/* camera */
var reflowing=false;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const flightSeconds=(seconds)=>reduceMotion.matches?.25:seconds;
var target=sun,fly=null,pan=new V(),lastAt=new V(),yaw=.5,pitch=.55,dist=110,want=110;
/* Fit the actual positions of every primary planet and minor heliocentric body.
   A near-top-down view and safe screen margins prevent narrow screens losing outer worlds. */
function overview(az=yaw,tilt=pitch){
 const tanY=Math.tan(22.5*RAD),tanX=tanY*cam.aspect;
 const forward=new V(Math.sin(az)*Math.cos(tilt),Math.sin(tilt),Math.cos(az)*Math.cos(tilt)),right=new V(Math.cos(az),0,-Math.sin(az)),up=new V().crossVectors(forward,right),mobile=cam.aspect<.85;
 let distance=trueScale?U*12:34;
 for(const p of P){const v=place(p.el,d),r=radius(p)*2.5,depth=v.dot(forward);
  distance=Math.max(distance,depth+(Math.abs(v.dot(right))+r)/(tanX*(mobile?.76:.85)),depth+(Math.abs(v.dot(up))+r)/(tanY*(mobile?.62:.77)))
 }
 return distance*1.06
}
function bestOverview(){const tilt=.95;let best={yaw,distance:overview(yaw,tilt),pitch:tilt};for(let i=0;i<24;i++){const a=i/24*PI*2,dist=overview(a,tilt);if(dist<best.distance)best={yaw:a,distance:dist,pitch:tilt}}return best}
function minDist(){var r=radius(target);return pan.length()>r*1.5?(trueScale?.002:.35):r*(target.craft?4:2.5)*Math.max(1,.75/cam.aspect)}
function stopFly(){if(fly){fly=null;pan.copy(lastAt).sub(target.pos);want=dist}}
function sm(x){return x*x*(3-2*x)}
/* pick a sunlit viewing angle where nothing from the same family sits in front */
function angle(b){if(b===sun)return yaw;var base,c;
  if(b.par){var o=b.pos.clone().sub(b.par.pos);base=Math.atan2(o.x,o.z);c=[1.35,-1.35,1,-1]}
  else{base=Math.atan2(-b.pos.x,-b.pos.z);c=b.comet?[1.6,-1.6]:[.6,-.6,1,-1,.2]}
  var fam=bodies.filter(function(x){return b.par?x===b.par:x.par===b&&!x.craft}),sunDir=b.pos.clone().negate().normalize(),best=-1e9,out=base;
  c.forEach(function(k,i){var a=base+k,dir=new V(Math.sin(a)*Math.cos(.22),Math.sin(.22),Math.cos(a)*Math.cos(.22)),score=dir.dot(sunDir)*.8-i*.02;
    fam.forEach(function(x){var r=x.pos.clone().sub(b.pos).normalize().dot(dir);score-=b.par?Math.max(0,-r-.55)*3:Math.max(0,r-.6)*4});if(score>best){best=score;out=a}});return out}
function focus(b){
  if(!reflowing)player.visit(b.n);
  var y1=angle(b);y1=yaw+Math.atan2(Math.sin(y1-yaw),Math.cos(y1-yaw));
  target=b;pan.set(0,0,0);
  want=(b===sun?radius(sun)*6:radius(b)*(b.ring?6.4:b.craft?9:b.comet?14:5))*Math.max(1,.8/cam.aspect);
  fly={t:0,from:lastAt.clone(),d0:dist,y0:yaw,y1:y1,p0:pitch,p1:b===sun?pitch:.22,dur:flightSeconds(1.45)};
  select(b)}
function select(b){$('overviewNav').hidden=true;$('destinationStatus').textContent=nameOf(b.n);$('all').setAttribute('aria-pressed','false');bodies.forEach(function(x){if(x.btn)x.btn.setAttribute('aria-pressed',x===b)});if(b!==sun)family(b);card(b)}
function wholeCard(){$('overviewNav').hidden=false;$('destinationStatus').textContent=tr('Whole system','पूरा सौरमंडल');$('all').setAttribute('aria-pressed','true');bodies.forEach(function(x){if(x.btn)x.btn.setAttribute('aria-pressed','false')});$('card').className='';$('card').innerHTML='<h2>'+tr('Whole system','पूरा सौरमंडल')+'</h2><p>'+tr('Choose any planet below, or use Planets to find smaller worlds and moons.','नीचे कोई ग्रह चुनें, या छोटे पिंड और उपग्रह ग्रह सूची में खोजें।')+'</p><div class="x"><p id="note"></p></div><button id="more">Details</button>';note();moreBtn()}
/* switch the followed body without moving the view */
function adopt(b){pan.add(target.pos).sub(b.pos);target=b;if(b===sun){wholeCard();player.visit(null)}else{select(b);player.visit(b.n)}}
function whole(){player.visit(null);reflowing=true;focus(sun);reflowing=false;const fit=bestOverview();want=fit.distance;fly.y1=yaw+Math.atan2(Math.sin(fit.yaw-yaw),Math.cos(fit.yaw-yaw));fly.p1=fit.pitch;fly.dur=flightSeconds(1.35);wholeCard()}



var kg=60;
function note(){
 const n=$('note')
 if(n)n.textContent=tr(...modelNote)+' '+(trueScale?tr('True scale is on. Use the names to find tiny planets.','आकार और दूरियाँ असली अनुपात में हैं। छोटे ग्रह ढूँढ़ने के लिए उनके नाम चुनें।'):tr('Sizes and distances are compressed. Choose True scale to see real proportions.','दिखाने के लिए आकार और दूरियाँ बदली गई हैं। असली अनुपात देखने के लिए वास्तविक अनुपात चुनें।'))
}
function fmt(x){return Math.round(x).toLocaleString('en-IN')}
function detail(v){return v?tr('Close','बंद करें'):tr('Details','विवरण')}
function moreBtn(){
 const btn=$('more'); if(!btn)return
 btn.textContent=detail(false);btn.setAttribute('aria-expanded','false')
 btn.onclick=()=>{const open=$('card').classList.toggle('open');btn.textContent=detail(open);btn.setAttribute('aria-expanded',open)}
}
function weigh(b){
 const o=$('wout')
 if(o)o.textContent=$('kg').value&&$('kg').checkValidity()?(kg*G[b.n]).toFixed(1)+tr(' kg',' किग्रा'):'…'
}
function card(b){
 const k=b.n, name=nameOf(k), km=tr(' km',' किमी')
 const lead=tr(WOW[k],description[k])
 let h='<h2>'+name+'</h2>'+(lead?'<p class="wow">'+lead+'</p>':'')+'<div class="x">'
 const p=s=>'<p>'+s+'</p>'
 const radius=p(tr(b.illustrated?'Approx. equatorial radius: ':'Radius: ',b.illustrated?'अनुमानित विषुवतीय त्रिज्या: ':'त्रिज्या: ')+fmt(b.r)+km)
 if(b===sun)h+=tr(b.info,facts.Sun).map(p).join('')+radius
 else if(b.par){
   const home=nameOf(b.par.n)
   h+=p(tr('Moon of '+home,home+' का उपग्रह'))+radius+p(tr('Orbit: ','परिक्रमा: ')+Math.abs(b.per)+tr(' days',' दिन'))+
     p(tr('Distance from '+home+': ',home+' से दूरी: ')+fmt(b.km)+km)
   if(NOTES[k])h+=p(tr(NOTES[k],facts[k]))
 }else{
   h+=p(tr(b.fact,facts[k]))+radius+(b.day==='not shown'?'':p(tr(b.rotation?'Solar day: ':'Rotation period: ',b.rotation?'सौर दिवस: ':'घूर्णन अवधि: ')+period(b.day)))+(b.rotation?p(tr('Rotation period: ','घूर्णन अवधि: ')+period(b.rotation)):'')+p(tr('Year: ','वर्ष: ')+period(b.year))+'<p id="far"></p>'+(b.illustrated?p(tr('Illustrative surface and rotation axis; not directly imaged.','सतह और धुरी केवल समझाने के लिए हैं।')):'')
 }
 if(G[k]){
   h+='<p class="w">'+tr('Mass on Earth: ','पृथ्वी पर द्रव्यमान: ')+'<input id="kg" type="number" step="any" min="1" max="300" value="'+kg+'" aria-label="'+tr('Your weight in kilograms','अपना वज़न किलोग्राम में डालें')+'">'+tr(' kg',' किग्रा')+'<br>'+tr('Earth-equivalent scale reading: ','तराज़ू पर पृथ्वी के बराबर रीडिंग: ')+'<b id="wout"></b>'+tr('.',' जैसा लगेगा।')+'</p>'
   if(['Saturn','Jupiter','Neptune','Uranus','Sun'].includes(k))h+=p(tr('Estimate only. No solid surface.','यह केवल अनुमान है। यहाँ ठोस सतह नहीं है।'))
 }
 $('card').className='';$('card').innerHTML=h+'<p class="factSource"><a href="'+sourceFor(k,b.par?.n)+'" target="_blank" rel="noopener noreferrer">'+tr('NASA reference','नासा संदर्भ')+'</a></p></div><button id="more"></button>';moreBtn()
 const i=$('kg')
 if(i){i.oninput=()=>{if(i.value&&i.checkValidity())kg=Number(i.value);weigh(b)};weigh(b)}
}
function item(into,b){var e=document.createElement('button');e.textContent=nameOf(b.n);e.dataset.body=b.n;e.setAttribute('aria-pressed','false');e.onclick=function(){stopTour();menu();focus(b)};into.appendChild(e);b.btn=e}
const primaryNames=['Sun','Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
const planetColors=['#ffbf60','#bbb4aa','#ddbe82','#6aabe9','#db805a','#c7a27c','#ebd4a0','#91dbe1','#678ee7'];
primaryNames.forEach(function(n,i){item($('main'),byName[n]);const b=byName[n],e=document.createElement('button');e.textContent=nameOf(n);e.dataset.planet=n;e.style.setProperty('--planet-color',planetColors[i]);e.onclick=()=>{stopTour();menu();focus(b)};$('overviewNav').append(e);b.lab.classList.add('primary')});
['Pluto','Ceres','Haumea','Makemake','Eris',"Halley's Comet"].forEach(function(n){item($('small'),byName[n])});
['Earth','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'].forEach(function(q){var g=document.createElement('div');g.className='fam';g.innerHTML='<span>'+q+'</span><div></div>';$('moons').appendChild(g);M.filter(function(m){return m[0]===q}).forEach(function(m){item(g.lastChild,byName[m[1]])})});
wireSearch();
var MENUS=[['bPlanets','mPlanets'],['bView','mView'],['bAudio','mAudio']];
function menu(id){MENUS.forEach(function(m){var on=m[1]===id;$(m[1]).classList.toggle('on',on);$(m[0]).setAttribute('aria-expanded',on)});if(id){if(id==='mPlanets'){$('bodySearch').value='';$('bodySearch').dispatchEvent(new Event('input'))}$('card').classList.remove('open');var t=$('more');if(t){t.textContent=detail(false);t.setAttribute('aria-expanded','false')}}}
MENUS.forEach(function(m){$(m[0]).onclick=function(){guide(false);menu($(m[1]).classList.contains('on')?null:m[1])}});
addEventListener('keydown',function(e){if(e.key==='Escape')menu()});
var moveMode=false;
function stopTour(){player.stop()}
var hintT,TOUCH=matchMedia('(pointer:coarse)').matches;
function say(text,ms){clearTimeout(hintT);$('hint').textContent=text;$('hint').className='on';hintT=setTimeout(function(){$('hint').className=$('show').className=''},ms)}
function guide(on){var g=$('guide');if(!on){closeDialog();return;}
  var rows=lang==='hi'?HindiHelp:TOUCH?[['Zoom','Pinch on any spot or planet'],['Zoom in fast','Double-tap'],['Turn the view','Drag with one finger'],['Move around','Drag with two fingers'],['Visit','Tap a planet or its name']]
    :[['Zoom','Scroll or pinch over any spot or planet'],['Zoom in fast','Double-click'],['Turn the view','Drag, or arrow keys'],['Move around','Right-drag or Shift-drag'],['Visit','Click a planet or its name'],['Clean view','Press H']];
  g.innerHTML='<h2>'+tr('How to use','कैसे चलाएँ')+'</h2><table>'+rows.map(function(r){return'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'}).join('')+'</table><button id="gx">'+tr('Got it','ठीक है')+'</button>';$('gx').onclick=function(){guide(false)};showDialog()}
$('howto').onclick=function(){menu();guide($('guide').className!=='on')};
function clean(on){document.body.classList.toggle('clean',on);guide(false);clearTimeout(hintT);$('hint').className=$('show').className='';
  if(on){$('show').className='on';say(tr('Use Show controls to return.','वापस आने के लिए बटन दिखाएँ चुनें।'),4000)}}
$('keys').textContent=TOUCH?'Drag: turn · Two fingers: move · Pinch: zoom':'Drag: turn · Right-drag: move · Scroll: zoom';
$('mode').onclick=function(){moveMode=!moveMode;this.setAttribute('aria-pressed',moveMode);say(moveMode?tr('Drag to slide the view','खिसकाने के लिए खींचें'):tr('Drag to turn the view','घुमाने के लिए खींचें'),2500)};
$('clean').onclick=function(){menu();clean(true)};$('show').onclick=function(){clean(false)};
addEventListener('keydown',function(e){if(/INPUT|SELECT/.test(e.target.tagName))return;if(e.key==='Escape'&&!e.defaultPrevented)guide(false);if(e.key==='h'||e.key==='H')clean(!document.body.classList.contains('clean'));if(e.key==='Escape')clean(false)});
$('all').onclick=function(){menu();whole()};

/* time */
var J2000=Date.UTC(2000,0,1,12),d=(Date.now()-J2000)/864e5,mode='auto',speed=2,playing=true,showOrb=true,showNames=true;
$('speed').onchange=function(e){mode=e.target.value};
$('play').onclick=function(){playing=!playing;this.textContent=playing?tr('Pause motion','गति रोकें'):tr('Resume motion','गति चलाएँ');this.setAttribute('aria-label',playing?tr('Pause orbits','ग्रहों की चाल रोकें'):tr('Resume orbits','ग्रहों की चाल चलाएँ'))};
$('now').onclick=function(){d=(Date.now()-J2000)/864e5;mode='0.0000115741';$('speed').value=mode;rebuild(d)};
function tog(id,fn){$(id).onclick=function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);fn(on)}}
tog('orbits',function(v){showOrb=v});tog('names',function(v){showNames=v});tog('cons',function(v){cons.visible=v});
tog('true',function(v){trueScale=v;rebuild(d);if($('all').getAttribute('aria-pressed')==='true'){fly=null;want=dist=overview();note()}else{reflowing=true;focus(target);reflowing=false;fly.t=1;yaw=fly.y1;pitch=fly.p1;dist=want;fly=null}});
// Sound assets are played by studio.js, independently of the model clock.
var el=renderer.domElement,ptr={},pinch=0,mid=null,moved=0,lastTap=0,ray=new THREE.Raycaster(),el2=$('labels');
function screenOf(b){var v=b.pos.clone().add(world.position),d0=v.distanceTo(cam.position);v.project(cam);if(v.z>1)return null;return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,r:radius(b)*(b.k===undefined?1:b.k)/d0*innerHeight/.83}}
function bodyAt(x,y){var best=null,bs=1e9,t=document.elementFromPoint(x,y);if(t&&t.parentNode===el2){var lb=bodies.filter(function(b){return b.lab===t})[0];if(lb)return lb}bodies.forEach(function(b){if(!b.mesh.visible)return;var p=screenOf(b);if(!p)return;var dd=Math.hypot(p.x-x,p.y-y),reach=Math.max(LITE?30:22,p.r*1.05);if(dd<reach){var sc=dd/reach+(b.par?.15:0);if(sc<bs){bs=sc;best=b}}});return best}
function pointAt(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);var o=ray.ray.origin,dr=ray.ray.direction,n=cam.position.clone().normalize(),k=-o.dot(n)/dr.dot(n);return o.clone().addScaledVector(dr,k)}
/* f below 1 zooms in. With a screen position, the spot under it stays put. */
var held=0;
function zoom(f,x,y){stopFly();var keep=f<1&&target!==sun&&Date.now()-held<700;
  if(f<1&&x!==undefined&&!keep){var b=bodyAt(x,y);if(b&&b!==sun&&b!==target){adopt(b)}}
  var old=Math.max(dist,1e-6),nw=Math.max(minDist(),Math.min(overview()*4,old*f)),r=nw/old;
  if(r<1&&x!==undefined){var hit=keep?target:bodyAt(x,y);if(hit===target&&hit!==sun)held=Date.now();if(hit===target){var sp=screenOf(hit);pan.multiplyScalar(sp&&sp.r>36?r*r*r:r)}else pan.addScaledVector(pointAt(x,y),1-r)}
  else if(r>1){pan.multiplyScalar(1/(r*r));if(nw>overview()*.55&&target!==sun){adopt(sun);pan.multiplyScalar(.6)}}
  want=dist=nw}
function move(dx,dy){stopFly();var k=.83*dist/innerHeight,m=cam.matrixWorld.elements;pan.addScaledVector(new V(m[0],m[1],m[2]),-dx*k).addScaledVector(new V(m[4],m[5],m[6]),dy*k);var lim=overview()*1.5;if(pan.length()>lim)pan.setLength(lim)}
function glide(f){stopFly();want=Math.max(minDist(),Math.min(overview()*4,want*f));if(f>1){pan.multiplyScalar(.5);if(want>overview()*.55&&target!==sun){adopt(sun);want=Math.max(want,overview()*.6)}}}
$('in').onclick=function(){stopTour();glide(.65)};$('out').onclick=function(){stopTour();glide(1.5)};
function onUI(t){return t.closest&&t.closest('#card,#bottom,#zoom,#show,#guide,#welcome')}
addEventListener('wheel',function(e){if(onUI(e.target))return;e.preventDefault();stopTour();var dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);zoom(Math.exp(Math.max(-240,Math.min(240,dy))*(e.ctrlKey?.01:.0018)),e.clientX,e.clientY)},{passive:false});
/* Safari trackpad pinch */
var gs=1;addEventListener('gesturestart',function(e){e.preventDefault();gs=1},{passive:false});
addEventListener('gesturechange',function(e){e.preventDefault();if(Object.keys(ptr).length<2&&e.scale){zoom(gs/e.scale,e.clientX,e.clientY);gs=e.scale}},{passive:false});
function down(e){guide(false);menu();try{e.target.setPointerCapture(e.pointerId)}catch(_){}ptr[e.pointerId]={x:e.clientX,y:e.clientY,b:e.button,pan:moveMode||e.button===2||e.button===1||e.shiftKey};pinch=0;mid=null;if(Object.keys(ptr).length===1)moved=0;else moved=99}
function drag(e){var p=ptr[e.pointerId];if(!p)return;var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);var k=Object.keys(ptr);
  if(k.length>1){var a=ptr[k[0]],b=ptr[k[1]],h=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(pinch&&h){zoom(pinch/h,mx,my);move(mx-mid.x,my-mid.y)}pinch=h;mid={x:mx,y:my};return}
  if(moved<6)return;if(p.pan){move(dx,dy);return}
  stopFly();yaw-=dx*.005;pitch=Math.max(-1.5,Math.min(1.5,pitch+dy*.005))}
function up(e){var p=ptr[e.pointerId];if(!p)return;delete ptr[e.pointerId];pinch=0;mid=null;
  if(e.type!=='pointerup'||moved>=8||p.b!==0||Object.keys(ptr).length)return;
  var now=Date.now(),dbl=now-lastTap<350;lastTap=now;var b=bodyAt(e.clientX,e.clientY);
  if(dbl){lastTap=0;if(!b||b===target){zoom(.45,e.clientX,e.clientY)}return}
  if(b&&(b!==target||$('all').getAttribute('aria-pressed')==='true')){stopTour();focus(b)}else if(b&&pan.length()>radius(b)*.1)focus(b)}
[el,el2].forEach(function(t){t.addEventListener('pointerdown',down);t.addEventListener('pointermove',drag);t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up);t.addEventListener('contextmenu',function(e){e.preventDefault()})});
addEventListener('keydown',function(e){if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.key==='+'||e.key==='=')glide(.7);else if(e.key==='-')glide(1.4);else if(e.key==='ArrowLeft'){stopFly();yaw-=.1}else if(e.key==='ArrowRight'){stopFly();yaw+=.1}else if(e.key==='ArrowUp'){stopFly();pitch=Math.min(1.5,pitch+.08)}else if(e.key==='ArrowDown'){stopFly();pitch=Math.max(-1.5,pitch-.08)}});
el.addEventListener('webglcontextlost',function(e){e.preventDefault();$('graphicsLost').hidden=false;$('graphicsLostText').textContent=tr('Graphics interrupted. Reload or use the text guide.','दृश्य रुक गया। पुनः खोलें या पाठ्य मार्गदर्शिका देखें।');player.pause(true)});
/* ready-painted surfaces: planets first, then moons */
var texDone=false;
function illustratedSkin(b){const c=canvas(128,64),g=c.getContext('2d'),im=g.createImageData(128,64),color=b.n==='Makemake'?[168,117,92]:b.n==='Eris'?[197,197,191]:[169,176,180];for(let y=0;y<64;y++)for(let x=0;x<128;x++){let a=(y*128+x)*4,k=.85+.22*fbm(x/14,y/12,1,3);for(let j=0;j<3;j++)im.data[a+j]=color[j]*k;im.data[a+3]=255}g.putImageData(im,0,0);b.mesh.material.uniforms.map.value=new THREE.CanvasTexture(c)}
function skinUp(n,img){const max=quality==='high'?2048:LITE?1024:1536;if(img.width>max){const c=canvas(max,Math.max(1,Math.round(img.height*max/img.width)));c.getContext('2d').drawImage(img,0,0,c.width,c.height);img=c}var t=new THREE.Texture(img);t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),quality==='high'?4:2);t.needsUpdate=true;
  if(n==='Clouds'){var cl=new THREE.Mesh(new THREE.SphereGeometry(1.012,LITE?48:64,LITE?32:44),skin(null,true));cl.material.uniforms.map.value=t;byName.Earth.mesh.add(cl)}
  else byName[n].mesh.material.uniforms.map.value=t;
  }
var asked={};
function picture(n){if(asked[n])return Promise.resolve();asked[n]=1;if(byName[n]?.illustrated){illustratedSkin(byName[n]);return Promise.resolve()}var img=new Image();img.src='img/'+n.replace(/[^A-Za-z0-9]+/g,'-')+'.webp';
  return img.decode().then(function(){skinUp(n,img)},function(){asked[n]=0;say(tr('Some textures did not load; simplified surfaces are shown.','कुछ चित्र नहीं खुले; सरल सतहें दिखाई जा रही हैं।'),7000)})}
function family(b){var p=b.par||b;M.forEach(function(m){if(m[0]===p.n)picture(m[1])})}
var last=performance.now(),spinD=d,frameNo=0,proj=new V();
function hidden(v){if(target===sun&&$('all').getAttribute('aria-pressed')==='true')return false;var R=radius(target),c=target.pos.clone().add(world.position).sub(cam.position),p=v.clone().sub(cam.position),len=p.length();p.divideScalar(len);var t=c.dot(p);return t>0&&t<len-R&&c.lengthSq()-t*t<R*R}
function hide(l){if(l._on!==false){l.style.display='none';l._on=false}if(l._leader)l._leader.style.display='none';l._overview=false}
function label(l,v,show){if(l._leader)l._leader.style.display='none';if(l._overview){l._x=l._y=null;l._overview=false}if(!show||(l.className!=='star'&&hidden(v))){hide(l);return}proj.copy(v).project(cam);if(proj.z>1||Math.abs(proj.x)>1.05||Math.abs(proj.y)>1.05){hide(l);return}
  if(l._on!==true){l.style.display='block';l._on=true}
  var x=Math.round((proj.x+1)/2*innerWidth*2)/2,y=Math.round((1-proj.y)/2*innerHeight*2)/2;if(x!==l._x||y!==l._y){l._x=x;l._y=y;l.style.transform='translate('+x+'px,'+y+'px) '+(l.className==='star'?'translate(6px,-50%)':'translate(-50%,-150%)')}}
// Resolve the dense inner-system labels in screen space. Leaders show their real positions.
function labelOverview(){
 const used=[],major=[sun,...P.filter(b=>!b.dwarf&&!b.comet)],minor=P.filter(b=>b.dwarf||b.comet);
 const offsets=[[0,-21],[0,24],[-35,-25],[35,-25],[-48,0],[48,0],[-26,35],[26,35],[0,-45],[-63,-37],[63,-37],[-58,30],[58,30],[0,51],[-80,0],[80,0]];
 for(const b of [...major,...minor]){
  const l=b.lab,p=b.pos.clone().add(world.position).project(cam);
  if(!showNames||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1){hide(l);continue}
  const x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2,halfW=Math.min(86,Math.max(15,l.textContent.length*(innerWidth<=700?3.15:3.5)+7)),halfH=10;
  const candidates=offsets.map(([dx,dy])=>({x:Math.max(halfW+3,Math.min(innerWidth-halfW-3,x+dx)),y:Math.max(15,Math.min(innerHeight-32,y+dy))}));
  let pos=candidates.find(c=>used.every(q=>Math.abs(c.x-q.x)>halfW+q.w+3||Math.abs(c.y-q.y)>halfH+q.h+4));
  if(!pos&&b.dwarf){hide(l);continue}pos||=candidates[0];used.push({...pos,w:halfW,h:halfH});
  if(l._on!==true){l.style.display='block';l._on=true}
  l._overview=true;const px=Math.round(pos.x*2)/2,py=Math.round(pos.y*2)/2;
  if(px!==l._x||py!==l._y){l._x=px;l._y=py;l.style.transform='translate('+px+'px,'+py+'px) translate(-50%,-50%)'}
  const dx=px-x,dy=py-y,len=Math.hypot(dx,dy);
  if(len>25){const line=l._leader||=Object.assign(document.createElement('span'),{className:'labelLeader'});if(!line.isConnected)labels.append(line);
   line.style.display='block';line.style.width=Math.max(0,len-8)+'px';line.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(dy,dx)+'rad)'
  }else if(l._leader)l._leader.style.display='none';
 }
}
var avg=16,qualityAt=0,slow=0,fast=0;
function setRenderRatio(v){const next=Math.round(v*100)/100;if(Math.abs(next-DPR)<.025)return;DPR=next;renderer.setPixelRatio(DPR);}
function pace(ms){
 if(params.has('film')||quality!=='auto'||ms<=0||ms>280||document.hidden||!texDone)return
 avg+=(ms-avg)*.06;slow=avg>29?slow+1:Math.max(0,slow-2);fast=avg<18.5?fast+1:0
 if(last-qualityAt>2000&&slow>=35&&DPR>.56){setRenderRatio(Math.max(.55,DPR*.8));qualityAt=last;slow=fast=0;avg=22}
 else if(last-qualityAt>8000&&fast>=250&&DPR<qualityLimit()-.03){setRenderRatio(Math.min(qualityLimit(),DPR*1.1));qualityAt=last;slow=fast=0}
}
$('quality').value=quality;$('quality').onchange=()=>{quality=$('quality').value;remember('graphics',quality);setRenderRatio(qualityLimit());avg=16;slow=fast=0;}

function frame(now){
  pace(now-last);if(document.hidden){last=now;requestAnimationFrame(frame);return} // Static belt geometry only needs regeneration on a scale/model change.
  // Animation time should track real elapsed time even on a slower GPU.
  // Cap exceptionally long gaps (e.g. background tabs), not ordinary slow frames.
  var dt=Math.max(0,Math.min((now-last)/1000,.25));last=now;speed=mode==='auto'?(target===sun?.85:.045):+mode;var step=playing?dt*speed:0;d+=step;
  spinD=speed<.5?d:spinD+Math.min(step,dt*.03);
  if(playing&&!reduceMotion.matches)sunMat.uniforms.t.value+=dt;
  if(playing||frameNo===0||modelDirty||target.comet)bodies.forEach(function(b){
    if(b===sun){b.mesh.quaternion.copy(b.q).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),(b.w[0]+b.w[1]*spinD)*RAD));return}
    if(b.par){var o=moonOffset(b,d,moonDist(b));b.pos.copy(b.par.pos).add(o);b.line.position.copy(b.par.pos);b.mesh.position.copy(b.pos);
      if(!b.craft){b.mesh.lookAt(b.par.mesh.getWorldPosition(new V()));b.mesh.rotateY(-PI/2)}return}
    b.pos.copy(place(b.el,d));b.mesh.position.copy(b.pos);
    b.mesh.quaternion.copy(b.q).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),(b.w[0]+b.w[1]*spinD)*RAD));
    if(b.tail){var mine=target===b,r=b.pos.length()/(trueScale?U:9);b.tail.material.size=(mine?7:4)*pr;var len=mine?radius(b)*13:(trueScale?U*.4:6)*Math.min(1.5,1.6/Math.max(r,.3));b.tail.position.copy(b.pos);b.tail.quaternion.setFromUnitVectors(new V(1,0,0),b.pos.clone().normalize());b.tail.scale.setScalar(len);b.tail.visible=b.coma.visible=mine||b.pos.length()<dmap(8);b.coma.position.copy(b.pos);b.coma.scale.setScalar(radius(b)*5)}
  });
  modelDirty=false;
  if(++frameNo%30===0){bodies.forEach(function(b){if(b.n==='Moon'&&speed>.5){var pts=[];for(var k=0;k<=128;k++)pts.push(moonOffset(b,d,moonDist(b),k/128*360));b.line.geometry.setFromPoints(pts)}});
    $('date').textContent=new Date(J2000+d*864e5).toLocaleString(tr('en-IN','hi-IN'),{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:lang==='en'});
    var far=$('far');if(far&&target.el){var p=place(target.el,d),au=trueScale?p.length()/U:Math.pow(p.length()/9,1/.55);far.textContent=tr('From the Sun: ','सूर्य से दूरी: ')+fmt(au*AU/1e6)+tr(' million km',' मिलियन किमी')}}
  want=Math.max(want,minDist());
  var cp=pitch,cd;
  if(fly){fly.t=Math.min(1,fly.t+(player.active&&player.paused&&!player.detour&&!player.state.exercise?0:dt)/fly.dur);var e=sm(fly.t),arc=Math.sin(PI*e),travel=fly.from.distanceTo(target.pos);
    lastAt.lerpVectors(fly.from,target.pos,e);lastAt.y+=arc*travel*.12;
    dist=Math.exp(Math.log(fly.d0)*(1-e)+Math.log(want)*e)+arc*Math.min(travel*.45,40);
    yaw=fly.y0+(fly.y1-fly.y0)*e;pitch=fly.p0+(fly.p1-fly.p0)*e;cp=Math.min(1.5,pitch+arc*.2);if(fly.t>=1)fly=null}
  else{lastAt.copy(target.pos).add(pan);dist=Math.exp(Math.log(dist)+(Math.log(want)-Math.log(dist))*(1-Math.pow(.05,dt)));cp=pitch}
  world.position.copy(lastAt).negate();sunAt.value.copy(world.position);
  cam.position.set(Math.sin(yaw)*Math.cos(cp),Math.sin(cp),Math.cos(yaw)*Math.cos(cp)).multiplyScalar(dist);cam.lookAt(0,0,0);
  cam.near=Math.max(dist*.005,1e-5);cam.updateProjectionMatrix();
  /* in a close-up, shrink the other worlds and soften the lines so the chosen one stands out */
  var close=$('all').getAttribute('aria-pressed')!=='true'&&pan.length()<radius(target)*8,ease=1-Math.pow(.08,dt);
  const wholeView=$('all').getAttribute('aria-pressed')==='true';
  P.forEach(function(p){var fam=!close||p===target||p===target.par,scale=fam?1:.04;
   // The illustrative overview uses a minimum visible size, not actual physical scale.
   if(wholeView&&!trueScale&&!p.dwarf&&!p.comet)scale=Math.max(1,Math.min(3.2,dist*.83*3.4/(innerHeight*radius(p))));
   p.k=p.k===undefined?scale:p.k+(scale-p.k)*ease;p.mesh.scale.setScalar(radius(p)*p.k);p.line.material.opacity+=((close?.2:.7)-p.line.material.opacity)*ease});
  P.forEach(function(p){p.line.visible=showOrb});
  bodies.forEach(function(b){if(b.par){var near=target===b.par||target.par===b.par||target===b;b.line.visible=showOrb&&near;b.mesh.visible=near&&!wholeView;label(b.lab,proj.copy(b.pos).add(world.position).clone(),showNames&&near&&!wholeView&&dist<moonDist(b)*30&&target!==b)}
    else if(!wholeView)label(b.lab,b.pos.clone().add(world.position),showNames&&target!==b&&!close)});if(wholeView)labelOverview();
  if(player.active&&!player.paused&&!fly&&!reduceMotion.matches&&player.name!=='Saturn')yaw+=dt*.20;player.tick(dt,!!fly);
  if(renderer.getContext().isContextLost()){requestAnimationFrame(frame);return}
  var p0=cam.position.clone();cam.position.set(0,0,0);cam.updateMatrixWorld();var nr=cam.near;cam.near=1;cam.updateProjectionMatrix();
  renderer.clear();renderer.render(sky,cam);
  starLabs.forEach(function(s){label(s.l,s.v,cons.visible)});
  renderer.clearDepth();cam.position.copy(p0);cam.near=nr;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  renderer.render(scene,cam);
  requestAnimationFrame(frame)}
rebuild(d);whole();dist=want;yaw=fly.y1;pitch=fly.p1;fly=null;lastAt.copy(sun.pos);overviewReady=true;fit();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
let savedSpeed, savedOrbits, savedScale, savedPlaying

function localise(){
  const open=$('card').classList.contains('open')
  document.title=tr('Solar System Explorer','सौरमंडल की सैर')
  document.querySelector('h1').textContent=$('chooseTitle').textContent=document.title
  $('welcomeSummary').textContent=tr('36 celestial destinations. Explore at your own pace or follow an 11-stop narrated journey.','36 खगोलीय गंतव्य। अपनी गति से घूमें या 11 पड़ावों वाली सैर में आवाज़ के साथ जानें।')
  const author=$('by').lastChild
  if(!author.en)author.en=author.textContent
  author.textContent=tr(author.en,'निशांत के. की प्रस्तुति')
  $('date').textContent=new Date(J2000+d*864e5).toLocaleString(tr('en-IN','hi-IN'),{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:lang==='en'})
  $('modelNote').textContent=tr(...modelNote);$('bodySearch').placeholder=tr('Find a destination','पिंड खोजें');$('bodySearch').setAttribute('aria-label',$('bodySearch').placeholder);$('resetView').textContent=tr('Reset view','दृश्य रीसेट करें');$('sourcesBtn').textContent=tr('Model & sources','मॉडल और स्रोत');
  $('keys').textContent=TOUCH?tr('Drag to turn · Two fingers to move · Pinch to zoom','उँगली से घुमाएँ · दो उँगलियों से खिसकाएँ · चुटकी से पास जाएँ'):tr('Drag to turn · Right-drag to move · Scroll to zoom','खींचकर घुमाएँ · दायाँ बटन दबाकर खिसकाएँ · पहिए से पास जाएँ')
  for(const [id,pair] of Object.entries(ui)){
    const e=$(id);if(!e)continue
    const title=tr(...pair)
    e.setAttribute('aria-label',title)
    if(!['in','out','guide','mPlanets','mAudio','mView','speed','howto','repeat','back'].includes(id))e.textContent=title
  }
  $('mode').title=tr('Drag to move instead of turning','घुमाने की जगह खिसकाएँ')
  $('clean').title=tr('Hide controls (H)','बटन छिपाएँ (एच)')
  $('play').textContent=playing?tr('Pause motion','गति रोकें'):tr('Resume motion','गति चलाएँ')
  $('play').setAttribute('aria-label',playing?tr('Pause orbits','ग्रहों की चाल रोकें'):tr('Resume orbits','ग्रहों की चाल चलाएँ'))
  for(const [i,e] of [...$('speed').options].entries())e.textContent=tr(...speeds[i])
  document.querySelectorAll('#mPlanets h3,#mView h3:not(#qualityHeading)').forEach((e,i)=>e.textContent=tr(...headings[i]))
  $('qualityHeading').textContent=tr('Graphics','दृश्य गुणवत्ता');$('qualityLabel').textContent=tr('Rendering quality','दृश्य गुणवत्ता');
  [...$('quality').options].forEach((o,i)=>o.textContent=[tr('Auto','अपने आप'),tr('Smooth','सहज'),tr('High','उच्च')][i]);
  $('overviewNav').setAttribute('aria-label',tr('Quick planet destinations','ग्रह चुनें'));$('overviewNav').querySelectorAll('button').forEach(e=>e.textContent=nameOf(e.dataset.planet));
  bodies.forEach(b=>{b.lab.textContent=nameOf(b.n);if(b.btn)b.btn.textContent=nameOf(b.n)})
  starLabs.forEach(({l},i)=>l.textContent=starName(NAMES[i][0],i))
  document.querySelectorAll('#moons .fam>span').forEach(e=>{e.dataset.key||=e.textContent;e.textContent=nameOf(e.dataset.key)})
  $('all').getAttribute('aria-pressed')==='true'?wholeCard():card(target)
  if(open)$('more').click()
  if($('guide').classList.contains('on'))guide(true)
  $('hint').className=''
  fit()
}
function demo(n){
 if(n==='Mars'){if(!$('card').classList.contains('open'))$('more').click();$('kg')?.focus();$('kg')?.select();return}
 if(n==='Mercury'){$('speed').value=mode='10';if(!playing)$('play').click();return}
 if(n==='Jupiter'){if(!showNames)$('names').click();want=radius(target)*14;return}
 if(n==='Earth'){pitch=.18;yaw=angle(target)+1.1;return}
 if(n==='Saturn'){
   // The ring lies in the local XZ plane. Use its normal to find an edge on view.
   const pole=new V(0,1,0).applyQuaternion(target.q)
   const y=Math.atan2(pole.x,pole.z)+Math.PI/2
   const t=performance.now(),a=yaw,b=pitch
   const delta=Math.atan2(Math.sin(y-a),Math.cos(y-a))
   function animate(now){
     if(player.name!=='Saturn'||player.paused||fly)return
     let u=Math.min(1,(now-t)/2200)
     yaw=a+delta*sm(u);pitch=b*(1-sm(u))
     if(u<1)requestAnimationFrame(animate)
   }
   requestAnimationFrame(animate)
 }
}
mount({
 translate:localise,fit,close(){menu();guide(false);clean(false)},
 prepare(){savedSpeed=mode;savedScale=trueScale;savedOrbits=showOrb;savedPlaying=playing
   if(trueScale)$('true').click();if(!showOrb)$('orbits').click();if(!playing)$('play').click();$('speed').value=mode='auto'},
 restore(){if(savedScale!==trueScale)$('true').click();if(savedOrbits!==showOrb)$('orbits').click();if(savedPlaying!==playing)$('play').click();$('speed').value=mode=savedSpeed},
 target(){return $('all').getAttribute('aria-pressed')==='true'?null:target.n},
 go(n){menu();focus(byName[n]);fly.dur=flightSeconds(1.25)},
 home:whole, demo,challenge(){say(tr('Can you find Earth? Choose its name or tap the planet.','अब पृथ्वी ढूँढ़ो। उसका नाम या ग्रह चुनो।'),6200)}
})
$('resetView').onclick=()=>{stopTour();menu();whole()};$('sourcesBtn').onclick=()=>{menu();const g=$('guide');g.innerHTML='<h2>'+tr('Model and sources','मॉडल और स्रोत')+'</h2><p>'+tr(...modelNote)+'</p><p>'+tr('Fast time steps illustrate orbits; surface spin is simplified. True scale uses proportional distances and radii.','तेज़ समय में कक्षाएँ दिखती हैं; घूर्णन सरल है। असली अनुपात में दूरियाँ और त्रिज्याएँ सही अनुपात में हैं।')+'</p><p><a href="https://science.nasa.gov/solar-system/" target="_blank" rel="noopener">NASA</a> · <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener">JPL</a></p><p>'+tr('Three.js · d3-celestial star data · Inter, Playfair Display, Space Grotesk and Akshar fonts. AI-generated guide and audio.','थ्री जेएस · डी थ्री सेलेस्टियल तारा डेटा · फ़ॉन्ट लाइसेंस · कृत्रिम बुद्धिमत्ता से बनी आवाज़ और ध्वनि।')+'</p><button id="gx">'+tr('Close','बंद करें')+'</button>';$('gx').onclick=closeDialog;showDialog()};
new ResizeObserver(fit).observe($('bottom'))
$('all').onclick=()=>{stopTour();menu();whole()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&player.active&&!e.defaultPrevented)stopTour()})


frame(performance.now());
(async()=>{const names=P.map(p=>p.n).concat(['Clouds','Moon']);for(let i=0;i<names.length;i+=3)await Promise.all(names.slice(i,i+3).map(picture));texDone=true})()
window.__solar={audio:()=>player.state,focus:function(n){focus(byName[n]);fly.t=1;yaw=fly.y1;pitch=fly.p1;dist=want;fly=null},fly:function(n){focus(byName[n])},whole:whole,state:function(){return{t:target.n,dist:dist,pan:pan.length(),at:lastAt.toArray(),quality,DPR,avgFPS:1000/avg}},where:function(n){return screenOf(byName[n])},ready:function(){return texDone}};
if(params.has('qa'))window.__solar.tick=(seconds)=>{const step=player.index;for(let i=0;i<seconds*10&&player.index===step;i++)player.tick(.1,false)};
