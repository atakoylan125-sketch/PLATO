import {attackSetup,speedRamp,inverseRamp,beat,cues} from './attack.js'
import {makeFilm,filmTime,filmPosition,hold,sunFromReference} from './hang-time.js'
import {makeViews} from './views.js'
import {setupClip,setupGame} from './clip.js'
import {playSetup,beat as actionBeat} from './pass.js'
import {trio,checkBlocking,mannequins,board} from './blocking.js'
import {sideline,flightKeys,shots,strikes} from './flight.js'
import {createLens} from './optics.js'
import {contacts,floor} from './athlete.js'
import * as T from 'three'
import {zipSync,strToU8} from 'fflate'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Muxer,ArrayBufferTarget} from 'mp4-muxer'
import {town} from './set.js'
const $=id=>document.getElementById(id),ico=k=>ICONS[k],clamp=T.MathUtils.clamp,rad=Math.PI/180, copy=structuredClone
const canvas=$('v'),dialog=$('modal')
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,alpha:false})}catch(e){dialog.innerHTML='<h2>WebGL 2 unavailable</h2><p>Open Plato.html in Chrome or Safari with hardware acceleration enabled.</p>';dialog.showModal();throw e}
const scene=new T.Scene,cam=new T.PerspectiveCamera(48,2,.04,840)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const set=town(scene),lensPass=createLens(renderer)
const pose=(t,x,y,z,yaw,pitch,lens,roll=0)=>({t,x,y,z,yaw,pitch,lens,roll,focus:5.8,fstop:4})
const beats=[...contacts,floor,floor+9.28/9.81,floor+9.28*1.66/9.81,floor+9.28*2.0956/9.81]
const base={fps:24,duration:5,ratio:'16:9',hour:17.18,wet:14,shake:5,ease:'spline',power:1.18,sunEnd:18.4,endLight:false,actor:true,ball:true,props:true,rate:1,offset:0,exposure:0}
const sample=()=>({name:'Palmetto   /   Court 05',index:0,shots:[
{...base,name:'Toward the baseline',keys:[
pose(0,2.7,1.07,3.88,-21,3.2,27),
pose(.196,2.95,.74,.08,-21,5,24,-2),
pose(.381,3.1,.62,-3.65,-23,7.4,25,-3),
pose(.485,3.5,1.04,-5.2,-30,9.5,23),
pose(.593,4.16,1.79,-6.04,-35,3.6,18),
pose(.677,4.48,1.65,-6.98,-38,2.8,19),
pose(.804,4.78,1.49,-7.76,-46,0,22),
pose(1,4.99,1.46,-8.48,-51,1.1,24)]},
{...base,name:'Sideline',keys:[pose(0,8.65,1.16,.48,-58,3,24),pose(.42,8.64,1.31,-4.4,-58,4.3,28),pose(.59,8.1,1.45,-6.25,-60,5.9,30),pose(1,8.1,1.25,-7.4,-64,3.4,31)]},
{...base,name:'Above the rim',shake:0,keys:[pose(0,-2.26,3.76,-12.7,168,-13,31),pose(.41,-2.56,3.63,-12.62,145,-23,24),pose(.56,-2.15,3.5,-12.53,133,-5,20),pose(.608,-2.09,3.52,-12.5,112,-4,18),pose(.673,-2.01,3.65,-12.51,91,-15,20),pose(.767,-2.34,3.2,-12.39,88,-42,19),pose(1,-2.79,3.15,-12.18,83,-29,21)]}
]})
const presets=sample
// Bake a short symmetric smoothing pass only into the factory camera.
// User-edited poses remain exact, including any deliberately abrupt moves.
function steadyFlight(){
 let keys=flightKeys()
 return keys.map((p,i)=>{
 if(i===0||i===keys.length-1)return p
 let next={...p},width=p.t<.17?.067:.118
 for(let axis of ['x','y','z','yaw','pitch','roll','lens','focus']){
 let v=0,w=0
 for(let j=-6;j<=6;j++){
 let k=Math.exp(-.5*(j/2.4)**2)
 let pose=interpolate(p.t+j*width/28.8,{keys,ease:'spline'})
 v+=pose[axis]*k;w+=k
 }
 next[axis]=v/w
 }
 return next
 })
}
const sourceImage=REFERENCE
const hero=()=>({...pose(0,5.1,1.43,18.98,-24.666,4.796,31.166),focus:11,fstop:11})
const looks=[{hour:17.2,wet:4,az:-43,weather:'clear',power:1.15},{hour:13,wet:0,az:-43,weather:'clear',power:1},{hour:21,wet:5,az:-43,weather:'clear',power:1},{hour:19.5,wet:97,az:-43,weather:'cloud',power:1}]
const sceneMode=new URLSearchParams(location.search).get('scene')
const filmMode=sceneMode==='hangtime'||sceneMode==='control'
const gameScene=sceneMode==='clip7'
const clipScene=gameScene||sceneMode==='clip'
const passing=sceneMode==='pass'
const alley=!passing&&!clipScene, rehearsal=true
function initial(){
 let p=presets()
 let keys=[]
 function shotKey(i,id){
 let q=interpolate(i/119,p.shots[id]);keys.push(q)
 }
 shotKey(0,0);shotKey(15,0)
 keys.push(pose(16/119,2.4,.25,-3.09,-69,9,34,-5),pose(31/119,2.4,.26,-5.65,-65,9,33,1))
 for(let f of [32,48])shotKey(f,1)
 for(let f of [49,57,66])shotKey(f,0)
 for(let f of [67,72,80,86])shotKey(f,2)
 for(let f of [87,96,119])shotKey(f,1)
 p.shots.push({...base,name:'Quick cut',keys,ease:'linear',shake:4})
 p.shots.push({...base,name:'Dunk · Flight',flight:true,fps:48,shake:14,hour:16.65,wet:22,duration:12,keys:steadyFlight()})
 p.shots.push({...p.shots[4],name:'Dunk · Side tracking',side:true,shake:0,keys:sideline()})
 p.shots.push({...base,flight:true,establish:true,name:'Far basket',fps:48,duration:12,actor:false,ball:false,shake:0,keys:[hero()]})
 p.shots.push({...p.shots[6],name:'Entering the court',duration:8,fps:24,keys:[hero(),{...pose(.28,4.28,1.48,17.6,-21.5,3,28),focus:10,fstop:8},{...pose(.64,3.72,1.62,14,-16,1.7,25),focus:11,fstop:8},{...pose(1,3.2,1.69,10.4,-10.1,1.45,24),focus:13,fstop:8}]})
 for(let s of p.shots)Object.assign(s,looks[0])
 p.link=true;p.index=6
 if(rehearsal){
 p.name='Palmetto  /  ABC rehearsal';p.index=1
 p.blocking=trio()
 const [a,b,c]=p.blocking.tracks
 a.pts=[[.66,-.82],[-.55,-1.65],[.55,-6.02],[-1.28,-11.82]]
 b.pts.push([-3.8,-9.55]);b.end=3
 c.pts.push([3.25,-10.15]);c.start=.8
 if(alley){attackSetup(p);makeViews(p,pose);if(filmMode)makeFilm(p,pose,sceneMode==='control')}
 if(passing)playSetup(p,pose)
 if(clipScene)setupClip(p,pose)
 if(gameScene)setupGame(p)
 }
 return p
}
let proj=initial(),shot=()=>proj.shots[proj.index],t=0,P=copy(shot().keys[0]),playing=false,changed=false,loop=false,exporting=false,asset=null,assetURL='',restorePoint=null
let dirty=true,mapping=false,editor
const renderTrio=mannequins(scene)
const activeBlock=()=>!asset&&proj.blocking?.enabled?proj.blocking:null
const clipActive=()=>activeBlock()?.play==='clip'
const isAttack=()=>activeBlock()?.play==='attack'
function setSecond(s=shot(),at=t){
 let sec=at*(s.duration-1/s.fps)
 return clipActive()?sec:s.offset+s.rate*(isAttack()&&s.edit?(s.film?filmTime(sec):speedRamp(sec)):sec)
}
function progress(sec,s=shot()){
 if(!s.rate)return 0
 const u=(sec-s.offset)/s.rate
 return (s.edit&&isAttack()&&u>0?(s.film?filmPosition(u):inverseRamp(u)):u)/(s.duration-1/s.fps)
}
const boardRange=()=>[setSecond(shot(),0),setSecond(shot(),1)]
function angle(a,b){return a+(((b-a+180)%360+360)%360)-180}
const ratio=()=>{let [a,b]=shot().ratio.split(':');return +a/+b}
function sampleAt(t){return interpolate(t,shot())}
function interpolate(t,take){
 let k=take.keys
 if(t<=k[0].t||k.length==1)return {...k[0],t}
 if(t>=k.at(-1).t)return {...k.at(-1),t}
 let i=k.findIndex(a=>a.t>t)-1,a=k[i],b=k[i+1],dt=b.t-a.t,u=(t-a.t)/dt
 if(b.cut)return {...a,t,cut:false}
 if(take.ease==='soft')u=u*u*(3-2*u)
 let result={t}
 for(let j of ['x','y','z','yaw','pitch','roll','lens','focus','fstop']){
 let A=a[j],B=j==='yaw'?angle(A,b[j]):b[j],q=a.cut?null:k[i-1],r=k[i+2]?.cut?null:k[i+2]
 let M=q?(B-(j==='yaw'?angle(A,q[j]):q[j]))*dt/(b.t-q.t):B-A
 let N=r?((j==='yaw'?angle(B,r[j]):r[j])-A)*dt/(r.t-a.t):B-A
 result[j]=take.ease==='spline'?A+(B-A)*u*u*(3-2*u)+u*(1-u)*(M*(1-u)-N*u):A+(B-A)*u
 }
 result.focus=clamp(result.focus,.35,60);result.fstop=clamp(result.fstop,1.2,22);result.lens=clamp(result.lens,14,135);result.y=Math.max(.12,result.y);return result
}
function cameraPose(p,at){
 let s=shot(),j=s.shake/100,f=at*s.duration,noise=q=>j*(Math.sin(q*8+f*3.31)+.28*Math.sin(q*3+f*8.77)+.092*Math.sin(q*7+f*24))
 return {...p,y:p.y+noise(1)*.024,pitch:p.pitch+noise(2)*.76,yaw:p.yaw+noise(3)*.54,roll:p.roll+noise(4)*.43}
}
function draw(pose=P,at=t,exposure=-1,override=null){
 let p=cameraPose(pose,at),s=override??shot(),a=ratio()
 cam.position.set(p.x,p.y,p.z)
 cam.rotation.set(rad*p.pitch,-rad*p.yaw,-rad*p.roll,'YXZ')
 cam.aspect=a;cam.fov=2*Math.atan(18/Math.max(1,a)/p.lens)/rad;cam.updateProjectionMatrix()
 let block=activeBlock(),sec=setSecond(s,at)
 let netPull=renderTrio(block,sec)
 if(block)s={...s,actor:false,ball:false,mannequins:true,netPull}
 set.sky.position.copy(cam.position);set.light(s.endLight?s.hour+(s.sunEnd-s.hour)*at:s.hour,s.wet/100,s,sec)
 if(mapping&&!exporting)editor?.paint()
 if(asset)scene.background=new T.Color().setHSL(.59,.19,.09+.58*set.sky.material.uniforms.day.value)
 if(!asset)set.reflect(renderer,cam)
 lensPass(scene,cam,p,exposure);dirty=false
}
function resize(){
 if(exporting)return
 if(mapping&&document.body.classList.contains('full')){editor?.resize();return}
 let r=$(mapping?'monitor':'stage').getBoundingClientRect(),a=ratio(),w=Math.max(1,Math.floor(Math.min(r.width,r.height*a))),h=Math.round(w/a)
 Object.assign($('frame').style,{width:w+'px',height:h+'px'})
 if(mapping){w=Math.max(1,w);h=Math.max(1,h)}
 let d=Math.min(devicePixelRatio,playing?1.32:1.65,(playing?1152:1920)/w)
 renderer.setSize(Math.round(w*d),Math.round(h*d),false);dirty=true
}
new ResizeObserver(resize).observe($('stage'))
new ResizeObserver(resize).observe($('monitor'))
resize();draw()
const pad=n=>String(n).padStart(2,'0'), frames=()=>shot().duration*shot().fps,frameNo=()=>Math.round(t*(frames()-1)),keyAt=()=>shot().keys.findIndex(q=>Math.round(q.t*(frames()-1))===frameNo())
let undos=[],redos=[],toastTimer,keysDown=new Set,drag=null,railDrag=null,lastEdit='',editTime=0
const snapshot=()=>JSON.stringify({proj,t,P,changed})
// English presets use a separate slot so older local rehearsals remain untouched.
const slot='Plato-Palmetto-en-v1-'+(filmMode?sceneMode:alley?'alley-oop':gameScene?'clip7':clipScene?'clip':'pass')
function save(){
 if(asset)return
 try{localStorage.setItem(slot,snapshot())}catch{}
}
function history(kind=''){
 let time=performance.now()
 if(!kind||kind!=lastEdit||time-editTime>450){undos.push(snapshot());if(undos.length>65)undos.shift()}
 editTime=time;lastEdit=kind;redos=[];histUI()
}
function histUI(){$('undo').disabled=!undos.length;$('redo').disabled=!redos.length}
function restore(data){
 let obj=JSON.parse(data);if(!obj?.proj)throw Error('No saved project')
 validate(obj.proj)
 stop();({proj,t,P,changed}=obj);lastEdit='';sync();save()
}
function undo(rev=false){
 let a=rev?redos:undos,b=rev?undos:redos
 if(a.length){b.push(snapshot());restore(a.pop())}
}
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3100)}
const act=(id,f)=>$(id).onclick=f
function modal(name,body,sticky=false){
 dialog.innerHTML='<div class="row"><h2>'+name+'</h2><span class="fill"></span>'+(sticky?'':'<button class="ico" id="close" aria-label="Close">'+ico('x')+'</button>')+'</div>'+body
 if(!sticky)act('close',()=>{if(!exporting)dialog.close()})
 if(!dialog.open){stop();keysDown.clear();dialog.showModal()}
}
const btn=(id,icon,txt,cls='soft')=>'<button class="'+cls+'" id="'+id+'">'+ico(icon)+txt+'</button>'
const escapeText=x=>{let p=document.createElement('span');p.textContent=x;return p.innerHTML}
function makeCtrl(id,name,min,max,step){
 $(id+'Ctrl').innerHTML='<div><label for="'+id+'">'+name+'</label><span class="value" id="v'+id+'"></span></div><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'">'
}
makeCtrl('pitch','Tilt',-89,89,.1)
makeCtrl('focus','Focus distance',.35,60,.05)
makeCtrl('fstop','Aperture',1.2,22,.1)
makeCtrl('power','Sun intensity',0,2,.01)
makeCtrl('sunEnd','End time',0,23.95,.05)
makeCtrl('offset','Action start',0,5,.01)
makeCtrl('height','Camera height',.15,12,.01)
makeCtrl('roll','Roll',-540,540,.1)
makeCtrl('az','Sun azimuth',-180,180,1)
makeCtrl('hour','Time of day',0,23.95,.05)
makeCtrl('wet','Surface wetness',0,100,1)
makeCtrl('shake','Handheld',0,100,1)
function ctrl(id,n,txt){
 let o=$(id);o.value=n;o.style.setProperty('--amt',clamp((n-o.min)/(o.max-o.min)*100,0,100)+'%')
 $('v'+(id==='lens'?'Lens':id)).textContent=txt
}
function choices(id,array,fn){
 for(let [x,n] of array){let o=document.createElement('button');o.textContent=n;o.dataset.val=x;o.onclick=()=>fn(x);$(id).append(o)}
}
function hl(id,n){for(let o of $(id).children)o.classList.toggle('on',+o.dataset.val===n)}
choices('lenses',[18,24,35,50,85,100].map(n=>[n,n]),n=>move('lens',n))
choices('tilts',[[-18,'High angle'],[0,'Level'],[18,'Low angle']],n=>move('pitch',n))
choices('speeds',[[0,'Freeze'],[.5,'½×'],[1,'1×'],[1.5,'1½×'],[2,'2×']],n=>option('rate',n))
choices('hours',[[6.25,'Dawn'],[13,'Day'],[18.55,'Dusk'],[21,'Night']],n=>option('hour',n))
function meter(){
 let f=frameNo(),s=shot(),time='00:'+pad(Math.floor(f/s.fps/60))+':'+pad(Math.floor(f/s.fps)%60)+':'+pad(f%s.fps)
 $('clock').textContent=$('tc').textContent=time;$('head').style.left=(100*t)+'%'
 $('info').textContent=Math.round(P.lens)+' mm   /   '+s.ratio+'   /   '+s.fps+' FPS'
 $('live').textContent=playing?'PLAYING':changed?'PREVIEW · K TO SAVE':'CAMERA  '+pad(proj.index+1)
 $('keyText').textContent=keyAt()<0?'Add keyframe':'Update'
 $('del').disabled=keyAt()<0||s.keys.length<2
 $('prev').disabled=t<=s.keys[0].t;$('next').disabled=t>=s.keys.at(-1).t
 $('key').classList.toggle('on',changed)
 for(let o of $('marks').querySelectorAll('.key'))o.classList.toggle('sel',Number(o.dataset.i)===keyAt())
 ctrl('lens',P.lens,Math.round(P.lens)+' mm');hl('lenses',Math.round(P.lens))
 ctrl('pitch',P.pitch,P.pitch.toFixed(1)+'°');hl('tilts',P.pitch)
 ctrl('focus',P.focus,P.focus.toFixed(2)+' m');ctrl('fstop',P.fstop,'f/'+P.fstop.toFixed(1))
 let actTime=setSecond().toFixed(2)+' s'
 if(isAttack()){
  $('live').textContent=changed?'PREVIEW · K TO SAVE':beat(setSecond()).toUpperCase()
  for(const b of $('rallyBeats').children)b.classList.toggle('on',b.dataset.sun!==undefined?Math.abs(+b.dataset.sun-s.az)<.001:b.dataset.label===beat(setSecond()))
 }
 $('blockClock').textContent=actTime
 $('blockBadge').textContent=isAttack()?beat(setSecond()):clipActive()?'Soloist · 1×':activeBlock()?.play==='pass'?actionBeat(setSecond()):'A · B · C'
 $('setClock').textContent=asset?s.ratio:'SET  '+actTime;$('elapsed').textContent=actTime
 ctrl('height',P.y,P.y.toFixed(2)+' m');ctrl('roll',P.roll,P.roll.toFixed(1)+'°')
 dirty=true
}
function marks(){
 let s=shot(),N=s.duration<=12?s.duration:(s.duration<=30?Math.floor(s.duration/3):Math.floor(s.duration/5)),html=''
 for(let i=0;i<=N;i++)html+='<div class="tick" style="left:'+i/N*100+'%">'+(s.duration*i/N).toFixed(s.duration%N?1:0)+'s</div>'
 if(mapping)html+=editor.bands()
 else s.keys.forEach((p,i)=>html+='<span class="key" title="Keyframe '+(i+1)+' · '+(p.t*s.duration).toFixed(2)+' s" style="left:'+p.t*100+'%" data-i="'+i+'"></span>')
 if(isAttack()&&s.rate>0&&!mapping)for(const [sec,label] of cues){
  const pos=progress(sec);if(pos>0&&pos<1)html+='<i title="'+label+'" class="beat" style="left:'+pos*100+'%"></i>'
 }
 if(!activeBlock()&&!asset&&s.ball&&s.rate>0)for(let beat of (s.flight?[...strikes,shots[3],shots[4]]:[...beats,2.46,3.32])){let pos=(beat-s.offset)/(s.duration-1/s.fps)/s.rate;if(pos>=0&&pos<=1)html+='<i class="beat" style="left:'+pos*100+'%"></i>'}
 $('marks').innerHTML=html;$('count').textContent=mapping?'03':pad(s.keys.length)
}
let comparing=false
$('photo').src=sourceImage
function compare(on){
 comparing=on
 $('photo').src=proj.reference||sourceImage
 $('photo').hidden=$('divide').hidden=$('wipe').hidden=!on
 $('match').classList.toggle('on',on)
 $('match').lastChild.textContent=on?' Close':' Compare'
}
$('slide').oninput=e=>{
 let pos=+e.target.value
 e.target.style.setProperty('--amt',pos+'%')
 $('photo').style.clipPath='inset(0 '+(100-pos)+'% 0 0)'
 $('divide').style.left=pos+'%'
}
act('match',()=>{compare(!comparing)})
function atmosphere(values){
 for(let item of proj.link&&!asset?proj.shots:[shot()])Object.assign(item,values)
}
const envKeys=['az','hour','weather','wet','power','endLight','sunEnd']
$('lock').onchange=()=>{stop();history();proj.link=$('lock').checked;if(proj.link)atmosphere(Object.fromEntries(envKeys.map(k=>[k,shot()[k]])));sync();save()}
looks.forEach((o,i)=>act('look'+i,()=>{stop();history();atmosphere({...o,endLight:false});sync();save()}))
const weather=['clear','cloud','rain']
weather.forEach((q,i)=>act('w'+i,()=>option('weather',q)))
function sync(){
 let s=shot(),blocked=!!activeBlock()
 document.body.classList.toggle('musicVideo',clipActive())
 $('rally').hidden=!isAttack()
 $('rallyBeats').replaceChildren()
 if(isAttack())for(const [time,label] of [[.927,'Crossover'],[1.52,'Drive past'],[2.85,'Lob pass'],[3.72,'Midair catch'],[3.89,'Block attempt'],[3.97,'Dunk']]){
  let b=document.createElement('button');b.dataset.label=label;b.textContent=label
  let at=progress(time)
  b.title='Set · '+time.toFixed(2)+' s'
  b.disabled=!s.rate||at<0||at>1;b.onclick=()=>go(at)
  $('rallyBeats').append(b)
 }
 if(isAttack()&&s.film)for(const [time,label] of [[hold.start,'Orbit start'],[hold.end,'Orbit return']]){
  const b=document.createElement('button')
  b.textContent=label;b.disabled=time>s.duration-1/s.fps
  b.onclick=()=>go(time/(s.duration-1/s.fps))
  $('rallyBeats').append(b)
 }
 if(isAttack()&&proj.shots.some(take=>take.film)){
  const ref=sunFromReference().az
  for(const [label,az] of [['Reference sun',ref],['Sun +90°',ref+90]]){
   const b=document.createElement('button')
   b.textContent=label
   b.dataset.sun=az
   b.title='Set the sun azimuth to '+az.toFixed(2)+'° and keep the current frame'
   b.onclick=()=>option('az',az)
   $('rallyBeats').append(b)
  }
 }
 $('clipControls').hidden=!clipActive()
 if(clipActive())tempoUI()
 if(mapping&&!blocked)page('cam')
 $('blockTab').hidden=!!asset
 $('withTrio').textContent=proj.blocking?.play==='attack'?'Alley-oop':'ABC'
 $('withTrio').hidden=!proj.blocking||!!asset
 $('withTrio').classList.toggle('on',blocked)
 $('actor').parentElement.hidden=$('ball').parentElement.hidden=blocked
 if(mapping)editor.ui()
 $('location').textContent=proj.name;$('shot').textContent=pad(proj.index+1)+'  /  '+s.name
 $('ratio').value=s.ratio;$('fps').value=s.fps+' fps';$('ease').value=s.ease;$('duration').value=s.duration
 $('wetCtrl').hidden=$('timing').hidden=$('cast').hidden=!!asset
 $('views').hidden=!!asset
 $('lock').checked=!!proj.link
 $('lock').disabled=$('match').disabled=!!asset
 if(asset&&comparing)compare(false)
 $('four').hidden=$('weather').hidden=!!asset
 ctrl('az',s.az??-43,Math.round(s.az??-43)+'°')
 looks.forEach((o,i)=>$('look'+i).classList.toggle('on',!s.endLight&&Object.keys(o).every(k=>s[k]===o[k])))
 weather.forEach((q,i)=>$('w'+i).classList.toggle('on',q===(s.weather||'clear')))
 for(let j=0;j<8;j++){let o=$('a'+(j+1));o.classList.toggle('on',proj.index===j);o.hidden=!proj.shots[j];o.textContent=proj.shots[j]?.short||(clipActive()?['Dolly','Static','Wide'][j]:pad(j+1));o.title=proj.shots[j]?.name||''}
 for(let id of ['actor','ball','props','endLight'])$(id).checked=!!s[id]
 ctrl('power',s.power,Math.round(s.power*100)+'%')
 ctrl('offset',s.offset,s.offset.toFixed(2)+' s');hl('speeds',s.rate)
 ctrl('sunEnd',s.sunEnd,pad(Math.floor(s.sunEnd))+':'+pad(Math.round(s.sunEnd%1*60)))
 $('sunEndCtrl').hidden=!s.endLight
 $('empty').classList.toggle('on',!blocked&&!s.actor&&!s.ball);$('withActor').classList.toggle('on',!blocked&&s.actor&&s.ball)
 $('actionMoments').hidden=blocked||!s.actor&&!s.ball
 $('events').replaceChildren()
 for(let [i,sec] of (s.flight?shots:[...contacts,2.46,3.32,floor]).entries()){
 let b=document.createElement('button'),at=(sec-s.offset)/s.rate/(s.duration-1/s.fps)
 b.innerHTML=(s.flight?[s.side?'Setup':'Dolly zoom',s.side?'First dribble':'Low dive','Defense','Takeoff','Dunk','First bounce']:['First dribble','Second dribble','Third dribble','Release','Rim','First bounce'])[i]+'<span>'+sec.toFixed(2)+' s</span>'
 b.disabled=!!asset||!s.rate||at<0||at>1;b.onclick=()=>go(at);$('events').append(b)
 }
 let mins=Math.round(s.hour*60)
 ctrl('hour',s.hour,pad(Math.floor(mins/60))+':'+pad(mins%60));hl('hours',s.hour)
 ctrl('wet',s.wet,s.wet+'%');ctrl('shake',s.shake,s.shake+'%')
 histUI();marks();meter();resize()
}
function stop(){if(playing){playing=false;resize();$('play').innerHTML=ico('play');meter()}}
function seek(n){t=clamp(n,0,1);P=sampleAt(t);changed=false;meter()}
function record(){
 let s=shot(),i=keyAt(),q={...P,t}
 if(i<0)s.keys.push(q);else s.keys[i]={...q,cut:s.keys[i].cut}
 s.keys.sort((a,b)=>a.t-b.t);changed=false;marks();meter();save()
}
function commit(){if(changed)record()}
function go(n){stop();commit();seek(n);save()}
function move(k,n){stop();history(k);P[k]=n;changed=true;meter();save()}
function option(k,n){
 stop();history(k);if(envKeys.includes(k))atmosphere({[k]:n});else shot()[k]=n
 if(k==='ease'&&!changed)seek(t)
 if(k==='duration'||k==='fps'){
 let a=shot().keys
 if(a.some((q,i)=>i&&Math.round(q.t*(frames()-1))<=Math.round(a[i-1].t*(frames()-1)))){undo();toast('Two keyframes would overlap at this duration.');return}
 }
 sync();save()
}
editor=board({data:activeBlock,time:()=>setSecond(),camera:()=>P,range:boardRange,progress,
 translateCamera(dx,dz){
 // Keep custom keyframes, focal lengths, focus pulls and timing intact.
 for(const s of proj.shots)for(const k of s.keys){k.x+=dx;k.z+=dz}
 P=sampleAt(t);meter()
 },
 save,history,halt:()=>{stop();commit()},redraw:()=>{dirty=true;marks()},notify:toast})
function page(name){
 mapping=name==='block'
 if(mapping&&comparing)compare(false)
 for(let tab of ['cam','set','block']){$(tab+'Tab').classList.toggle('on',name===tab);$(tab+'Page').hidden=tab!==name}
 document.body.classList.toggle('mapping',mapping)
 $('board').hidden=$('blockHints').hidden=$('blockBadge').hidden=!mapping
 $('laneTitle').textContent=mapping?'Paths':'Camera'
 let target=$(mapping?'monitor':'stage')
 if($('frame').parentNode!==target)target.append($('frame'))
 document.querySelector('aside').scrollTop=0
 if(mapping){keysDown.clear();editor.resize();editor.ui()}
 marks();resize()
}
function tempoUI(){
 const game=activeBlock().game
 $('gameSpeed').hidden=!game
 if(game){
 $('gameTempo').value=game;$('gameRead').textContent=game+'×'
 $('gameTempo').style.setProperty('--amt',(game-1)/9*100+'%')
 }
 for(let [i,k] of [[1,'B'],[2,'C']]){
 const rate=activeBlock().tracks[i].speed??1
 $('speed'+k).value=rate
 $('speed'+k).style.setProperty('--amt',rate*10+'%')
 $('read'+k).textContent=String(rate).replace('.',',')+'×'
 }
}
for(let [i,k] of [[1,'B'],[2,'C']]){
 act('pick'+k,()=>{page('block');editor.select(i)})
 $('speed'+k).oninput=e=>{
 if(!clipActive())return
 history('speed'+k)
 activeBlock().tracks[i].speed=+e.target.value
 tempoUI();dirty=true;marks();save()
 }
}
$('gameTempo').oninput=e=>{
 if(!activeBlock()?.game)return
 history('gameSpeed');activeBlock().game=+e.target.value;tempoUI();dirty=true;save()
}
act('editClip',()=>{page('block');editor.select(1)})
act('pickA',()=>{page('block');editor.select(0)})
function enableTrio(){
 if(asset)return
 if(!activeBlock()){
 stop();commit();history()
 proj.blocking??=trio();proj.blocking.enabled=true
 if(t>=.999)seek(0)
 sync();save()
 }
}
for(let name of ['cam','set','block'])act(name+'Tab',()=>{
 if(name==='block')enableTrio()
 page(name)
})
act('withTrio',enableTrio)
act('showCamera',()=>page('cam'))
act('monitor',()=>{if(mapping)page('cam')})
act('backToCast',()=>{
 stop();commit();history();proj.blocking.enabled=false;page('set');sync();save()
 toast('Preset loaded. Open Blocking to restore your paths.')
})
act('widePreview',()=>{
 let i=proj.shots.findIndex(s=>s.probe)
 if(i<0){
 stop();commit();history()
 let s=copy(shot())
 Object.assign(s,{probe:true,name:'Blocking · Wide',flight:false,side:false,establish:false,ratio:'16:9',offset:0,rate:1,shake:0,keys:[{...pose(0,17.6,12,0,-90,-35,16),focus:21,fstop:11}]})
 proj.shots.push(s);i=proj.shots.length-1
 }
 switchView(i)
})
for(let id of ['ball','actor','props','endLight'])$(id).onchange=()=>option(id,$(id).checked)
for(let i=0;i<8;i++)act('a'+(i+1),()=>switchView(i))
// A four-second orbit maps to one set instant. Return to the same camera
// position when the director checks another angle without advancing the play.
const lastOrbit=new WeakMap()
function switchView(i){
 if(!proj.shots[i]||i===proj.index)return
 let was=playing;stop();commit()
 let sec=setSecond()
 if(shot().film)lastOrbit.set(shot(),t)
 const reset=!activeBlock()&&(!!shot().flight!==!!proj.shots[i].flight||i===7||proj.index===7)
 proj.index=i
 const s=shot(),saved=lastOrbit.get(s)
 const sameFrame=saved!==undefined&&Math.abs(setSecond(s,saved)-sec)<1e-7
 seek(reset?0:sameFrame?saved:s.rate?progress(sec,s):t)
 sync();save()
 if(was&&t<1)$('play').click()
}
for(let id of ['withActor','empty'])act(id,()=>{stop();history();if(activeBlock())proj.blocking.enabled=false;shot().actor=shot().ball=id==='withActor';sync();save()})
for(let id of ['lens','height','roll','az','hour','shake','wet','power','sunEnd','pitch','offset','fstop','focus'])$(id).oninput=e=>['lens','height','roll','pitch','focus','fstop'].includes(id)?move(id==='height'?'y':id,+e.target.value):option(id,+e.target.value)
for(let id of ['ratio','ease','duration','fps'])$(id).onchange=e=>option(id,id==='duration'?clamp(Math.round(+e.target.value)||1,1,60):id==='fps'?parseInt(e.target.value):e.target.value)
act('key',()=>{stop();history();let i=keyAt();record();toast(i<0?'Camera keyframe added':'Camera keyframe updated')})
act('del',()=>{stop();let i=keyAt();if(i>=0&&shot().keys.length>1){history();shot().keys.splice(i,1);marks();seek(t);save()}})
act('prev',()=>{commit();go(shot().keys.filter(x=>x.t<t).at(-1)?.t??0)})
act('next',()=>{commit();go(shot().keys.find(x=>x.t>t)?.t??1)})
act('start',()=>go(0));act('end',()=>go(1));act('loop',()=>$('loop').classList.toggle('on',loop=!loop))
act('undo',()=>undo());act('redo',()=>undo(true))
act('play',()=>{
 if(playing)return stop()
 commit();if(t>=1)seek(0)
 last=performance.now();playStart=last-t*1000*(shot().duration-1/shot().fps);playing=true;resize();$('play').innerHTML=ico('pause');meter()
})
for(let [id,which] of [['hudBtn','hud'],['grid','guides']])act(id,()=>{$(which).hidden=!$(which).hidden;$(id).classList.toggle('on',!$(which).hidden)})
act('full',()=>{$('full').classList.toggle('on',document.body.classList.toggle('full'));resize()})
act('home',()=>{stop();history();P={...(asset?restorePoint:isAttack()?sampleAt(t):hero()),t};changed=!isAttack();meter();save()})
let rail=$('rail')
function railMove(e){
 let r=rail.getBoundingClientRect(),a=shot().keys,i=railDrag.i,m=frames()-1,n=clamp(Math.round((e.clientX-r.left)/r.width*m),0,m)
 if(Number.isInteger(i)){
 if(Math.abs(e.clientX-railDrag.x)<3&&!railDrag.moved)return
 if(!railDrag.moved){history();railDrag.moved=true}
 n=clamp(n,i?Math.round(a[i-1].t*m)+1:0,i<a.length-1?Math.round(a[i+1].t*m)-1:m)
 a[i].t=n/m;marks()
 }
 seek(n/m)
}
rail.onpointerdown=e=>{
 let raw=e.target.dataset.i,old=raw==null?null:shot().keys[+raw];stop();commit()
 let i=old?shot().keys.findIndex(k=>k.t===old.t):null
 rail.setPointerCapture(e.pointerId);railDrag={x:e.clientX,i:i!=null&&i>=0?i:null}
 if(i!=null&&i>=0)seek(shot().keys[i].t);else railMove(e)
}
rail.onpointermove=e=>{if(railDrag)railMove(e)}
rail.onlostpointercapture=()=>{railDrag=null;save()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(mapping)return
 if(drag)return
 document.activeElement?.blur();stop();canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey}
}
canvas.onpointermove=e=>{
 if(!drag)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(!x&&!y)return
 if(!drag.moved){history();drag.moved=true}
 if(drag.pan){
 let a=P.yaw*rad;P.x-=Math.cos(a)*x*.011;P.z-=Math.sin(a)*x*.011;P.y=clamp(P.y+y*.011,.15,12)
 }else{
 let speed=cam.fov/canvas.clientHeight;P.yaw+=x*speed;P.pitch=clamp(P.pitch-y*speed,-89,89)
 }
 drag.x=e.clientX;drag.y=e.clientY;changed=true;meter()
}
canvas.onlostpointercapture=()=>{drag=null;save()}
canvas.onwheel=e=>{if(mapping)return;e.preventDefault();move('lens',clamp(Math.round(P.lens-Math.sign(e.deltaY)*Math.max(1,Math.abs(e.deltaY)*.05)),14,135))}
function steps(dt){
 let k=c=>Number(keysDown.has(c)),d=dt*(k('shift')?7:2.3),x=k('d')-k('a'),z=k('w')-k('s'),y=k('e')-k('q')
 if(x||y||z){
 stop();history('walk');let a=P.yaw*rad
 P.x+=d*(Math.cos(a)*x+Math.sin(a)*z);P.z+=d*(Math.sin(a)*x-Math.cos(a)*z);P.y=clamp(P.y+y*d,.15,12)
 changed=true;meter()
 }
}
onkeydown=e=>{
 if(dialog.open||exporting)return
 if(e.target.tagName==='INPUT'&&e.target.type!=='range'){if(e.key==='Enter')e.target.blur();return}
 if(e.target.tagName==='SELECT'&&e.key.startsWith('Arrow'))return
 const k=e.key.toLowerCase()
 if(e.metaKey||e.ctrlKey){
 if(k==='z'){e.preventDefault();undo(e.shiftKey)}else if(k==='s'){e.preventDefault();downloadProject()}return
 }
 if(mapping&&['w','s','a','d','e','q','shift','k','h','g','delete','backspace'].includes(k))return
 if(['w','s','a','d','e','q','shift'].includes(k)){keysDown.add(k);return}
 if(['1','2','3','4','5','6','7','8'].includes(k)&&!asset){switchView(+k-1);return}
 const map={' ':'play',k:'key',g:'grid',h:'hudBtn',f:'full',delete:'del',backspace:'del',home:'start',end:'end','?':'help'}
 if(map[k]){e.preventDefault();if(!e.repeat)$(map[k]).click()}
 if(k==='escape'&&document.body.classList.contains('full'))$('full').click()
 if(k==='arrowleft'||k==='arrowright'){
 if(e.target.type==='range')return
 e.preventDefault();go((frameNo()+(k==='arrowleft'?-1:1))/(frames()-1))
 }
}
onkeyup=e=>{keysDown.delete(e.key.toLowerCase());if(changed)save()}
onblur=()=>{keysDown.clear();save()}
window.addEventListener('pagehide',save)
let last=performance.now(),playStart=0
function update(now){
 let dt=(now-last)/1000;last=now
 if(!exporting&&!dialog.open){
 if(keysDown.size)steps(Math.min(dt,.09))
 if(playing){
 let n=(now-playStart)/(1000*shot().duration)
 if(n>=1&&!loop){seek(1);stop();save()}else{if(n>=1){playStart+=Math.floor(n)*1000*shot().duration}seek(shot().flight?Math.min(1,n%1*frames()/(frames()-1)):Math.floor((n%1)*frames())/(frames()-1))}
 }
 if(dirty)draw()
 }
 requestAnimationFrame(update)
}
function switchTo(i){dialog.close();proj.index=i;seek(0);sync();save()}
function create(duplicate){
 stop();commit();history()
 let s=copy(shot());s.name=duplicate?s.name+' · Copy':'Shot '+pad(proj.shots.length+1)
 delete s.probe;delete s.short
 if(!duplicate)s.keys=[{...P,t:0}]
 proj.shots.push(s);switchTo(proj.shots.length-1)
 if(!duplicate)toast('Static shot ready. Move forward in time, reposition the camera and press K.')
}
act('new',()=>create(false))
act('shots',()=>{
 commit()
 modal('Shots','<div class="list" id="all"></div><div class="row"><input class="fill" maxlength="42" id="name" aria-label="Shot name" type="text">'+btn('rename','check','Rename')+'</div><p></p><div class="row">'+btn('create','plus','New shot','primary')+btn('dup','copy','Duplicate')+btn('remove','trash-2','Delete')+'</div>')
 proj.shots.forEach((s,i)=>{
 let b=document.createElement('button');b.className=i===proj.index?'on':'soft'
 b.innerHTML=ico(i===proj.index?'check':'film')+pad(i+1)+' / '+escapeText(s.name)+'<span class="fill"></span><small>'+s.duration+' s</small>'
 b.onclick=()=>switchTo(i);$('all').append(b)
 })
 $('name').value=shot().name
 act('rename',()=>{history();shot().name=$('name').value.trim()||shot().name;sync();dialog.close();save()})
 $('name').onkeydown=e=>{if(e.key==='Enter')$('rename').click()}
 act('dup',()=>create(true));act('create',()=>create(false));$('remove').disabled=proj.shots.length===1
 act('remove',()=>{history();proj.shots.splice(proj.index,1);switchTo(Math.max(0,proj.index-1));toast('Shot deleted · Press ⌘Z to undo')})
})
function download(blob,name){
 let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),90000)
}
const filename=()=>('Plato-'+pad(proj.index+1)+'-'+shot().name.replace(/[^\p{L}\p{N}_-]/gu,'-'))
function downloadProject(){
 commit();download(new Blob([JSON.stringify({version:1,asset:asset?proj.name:null,project:proj},null,2)],{type:'application/json'}),'Plato-'+proj.name+'.json');dialog.close()
}
function validate(p){
 checkBlocking(p?.blocking)
 if(p?.reference&&!/^data:image\/jpeg;base64,/.test(p.reference))throw Error('Invalid reference image format')
 if(!p||!Number.isInteger(p.index)||typeof p.name!=='string'||!Array.isArray(p.shots)||!p.shots[p.index])throw Error('Invalid project')
 for(let s of p.shots){
 // Discard obsolete mixer settings from older project files and browser snapshots.
 delete s.sound;delete s.vol;delete s.sea
 for(let k of Object.keys(base))s[k]??=base[k]
 if(![s.rate,s.power,s.offset,s.sunEnd].every(Number.isFinite)||s.rate<0||s.rate>2||s.offset<0||s.offset>5)throw Error('Invalid set settings')
 if(typeof s.name!=='string'||!s.keys?.length||![24,25,30,48].includes(s.fps)||!Number.isInteger(s.duration)||s.duration<1||s.duration>60||!['spline','linear','soft'].includes(s.ease)||![...$('ratio').options].some(o=>o.value===s.ratio)||![s.hour,s.shake,s.wet].every(Number.isFinite))throw Error('Invalid shot')
 let prev=-1
 for(let q of s.keys){q.focus??=5.8;q.fstop??=4;
 if(!['t','x','y','z','yaw','pitch','roll','lens','focus','fstop'].every(k=>Number.isFinite(q[k]))||q.t<=prev||q.t<0||q.t>1||q.lens<14||q.lens>135)throw Error('Invalid keyframe')
 prev=q.t
 }
 }
 return p
}
function detach(){
 if(asset){scene.remove(asset);asset.traverse(o=>{o.geometry?.dispose();if(o.material)for(let m of [].concat(o.material)){Object.values(m).filter(v=>v?.isTexture).forEach(v=>v.dispose());m.dispose()}})}
 asset=null;scene.background=null;set.globe.visible=true
}
function load(p){proj=p;undos=[];redos=[];switchTo(proj.index)}
async function openFile(glb){
 let picker=document.createElement('input');picker.type='file';picker.accept=glb?'.glb':'.json'
 picker.onchange=async()=>{
 let file=picker.files[0];if(!file)return
 try{
 if(!glb){
 let data=JSON.parse(await file.text()),p=validate(data.project)
 if(data.asset&&(!asset||data.asset!==proj.name))throw Error('Open '+data.asset+' first.')
 if(!data.asset)detach()
 load(p);return
 }
 let mgr=new T.LoadingManager()
 mgr.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('Embed all external files in the GLB.');return url})
 let obj=(await new GLTFLoader(mgr).parseAsync(await file.arrayBuffer(),'' )).scene
 let bounds=new T.Box3().setFromObject(obj),center=bounds.getCenter(new T.Vector3),size=bounds.getSize(new T.Vector3)
 if(!size.length())throw Error('The model has no geometry to display.')
 let group=new T.Group();group.add(obj);group.scale.setScalar(9/Math.max(size.x,size.y,size.z))
 obj.position.sub(center);obj.position.y+=size.y*.5
 let height=size.y*group.scale.x*.5
 commit();save();detach();asset=group;set.globe.visible=false;scene.add(asset)
 restorePoint=pose(0,0,height+1.3,12,0,-6,31)
 let s=sample().shots[0];s.name='Wide shot';s.hour=12;s.shake=0;s.keys=[copy(restorePoint)]
 load({name:file.name,index:0,shots:[s]});toast('GLB loaded. Save your shots as JSON from the project menu.')
 }catch(err){dialog.close();toast('Could not open file · '+err.message)}
 }
 picker.click()
}
act('project',()=>{
 modal('Set and project','<p>'+escapeText(proj.name)+' · '+proj.shots.length+(proj.shots.length===1?' shot':' shots')+'</p><div class="list">'+btn('saveProj','download','Save project (.json)')+btn('readProj','folder-open','Open project (.json)')+btn('glb','box','Open custom set (.glb)')+(asset?btn('back','arrow-left','Back to Palmetto'):btn('reset','file-plus','Restore sample shots'))+'</div><p>'+(asset?'Save your shots before leaving. To reopen them, load the same GLB file first, then the project JSON.':'Palmetto autosaves in this browser. Save the project to keep a separate copy. Opening another project replaces the current shots.')+'</p><p>Use one uncompressed GLB with embedded textures. The preview scales its longest side to 9 meters.</p>')
 act('saveProj',downloadProject);act('readProj',()=>openFile(false));act('glb',()=>openFile(true))
 if(asset)act('back',()=>{detach();try{restore(localStorage.getItem(slot)||'{}');undos=[];redos=[];histUI();dialog.close()}catch{load(initial())}})
 else act('reset',()=>{history();proj=initial();switchTo(proj.index);toast('Sample shots restored · Press ⌘Z to undo')})
})
const defaultDesign={location:'Palmetto. A faded concrete court, chain-link fence, palm trees and detached houses. Two cream backboards with rust-red trim.',character:'Player 04 wears an off-white jersey and navy shorts. Two defenders guard the basket.',props:'Orange basketball, two hoops, bench, bag, towel and bottle.',beat:'Wide shot from the far hoop. Shots 5 and 6 follow the drive and dunk.'}
act('design',()=>{
 let d=proj.design||defaultDesign
 modal('Scene design','<p>Add production notes and a wide reference image. To change the geometry, open a GLB from the project menu.</p><div class="list">'+Object.entries({location:'Location',character:'Cast',props:'Props',beat:'Action'}).map(([k,title])=>'<label>'+title+'<textarea rows="2" id="d'+k+'"></textarea></label>').join('')+'<img class="ref" id="ref" hidden><input id="pick" type="file" accept="image/jpeg,image/png,image/webp" hidden></div><div class="row">'+btn('addPic','image','Add reference')+btn('clearPic','x','Remove')+'<span class="fill"></span>'+btn('designSave','check','Save','primary')+'</div>')
 Object.keys(defaultDesign).forEach(k=>$('d'+k).value=d[k]||'')
 let image=proj.reference??sourceImage
 function showRef(){$('ref').hidden=!image;$('clearPic').hidden=!image;if(image)$('ref').src=image}
 showRef();act('addPic',()=>$('pick').click());act('clearPic',()=>{image='';showRef()})
 $('pick').onchange=async ev=>{
 let file=ev.target.files[0];if(!file)return
 let src=await createImageBitmap(file),c=document.createElement('canvas'),f=Math.min(1,1280/src.width,800/src.height)
 c.width=src.width*f;c.height=src.height*f;c.getContext('2d').drawImage(src,0,0,c.width,c.height)
 image=c.toDataURL('image/jpeg',.86);src.close();showRef()
 }
 act('designSave',()=>{history();proj.design=Object.fromEntries(Object.keys(defaultDesign).map(k=>[k,$('d'+k).value]));if(image===sourceImage)delete proj.reference;else proj.reference=image;dialog.close();save()})
})
act('help',()=>modal('Rehearse your first shot',`
 <p><b>Block the action.</b> In Blocking, drag A, B or C to place a player. Select Draw path and click or drag across the court. Set start and end times on the set clock. Expand returns to the camera. Back to preset keeps your paths.</p>
 <p><b>Frame the shot.</b> Drag to look around, right-drag to pan and scroll to zoom. Use WASD to move, Q and E to move down and up, and Shift to move faster.</p>
 <p><b>Move the camera.</b> Select + for a static shot. Move along the timeline, reposition the camera and press K to save a keyframe. Drag a diamond to retime it. Playing or scrubbing also saves pending camera changes.</p>
 <p><b>Review the play.</b> Space plays or pauses. In Alley-oop, press 1 for the edit or film, 2 for tracking, 3 for the full court, 4 for the baseline and 5 for the rim. The standard edit slows to quarter speed. Hang Time freezes the catch for a full camera orbit. Switching views keeps the same set time. Step through frames with ← and →. F expands the viewfinder, G toggles guides, H toggles the overlay and ⌘Z undoes the last edit.</p>
 <p><b>Save your work.</b> Save frame captures a clean PNG. Export renders the current shot. Select the set name to manage project files.</p>`))
function cameraData(){
 let s=shot()
 return {...(activeBlock()?{blocking:activeBlock()}:{}),...(s.film?{hold,referencePixel:[408,318]}:{}),fps:s.fps,ratio:s.ratio,hour:s.hour,azimuth:s.az,wet:s.wet,weather:s.weather,shake:s.shake,setStart:s.offset,setSpeed:s.rate,lightEnd:s.endLight?s.sunEnd:s.hour,axis:'Y up, camera forward -Z, YXZ Euler rotations = (-yaw, pitch, -roll) in degrees. t normalized. Handheld offset included.',sensorLongEdgeMM:36,samples:Array.from({length:frames()},(_,i)=>{let a=i/(frames()-1);return {...cameraPose(sampleAt(a),a),frame:i,seconds:i/s.fps,story:setSecond(s,a)}})}
}
async function pack(video,width,height){
 exporting=true
 let button=$('pack')
 button.disabled=true;button.textContent='Preparing frames…'
 try{
 let data=cameraData(),s=shot()
 renderer.setSize(width,height,false)
 let files={'motion.mp4':new Uint8Array(await video.arrayBuffer()),'camera.json':strToU8(JSON.stringify(data,null,2)),'project.json':strToU8(JSON.stringify({version:1,asset:asset?proj.name:null,project:proj},null,2))}
 for(let [n,a] of [['first',0],['last',1]]){
 draw(sampleAt(a),a)
 files[n+'.png']=new Uint8Array(await (await frameBlob()).arrayBuffer())
 }
 let m=data.samples,first=m[0],last=m.at(-1)
 let desc=(s.edit||s.name==='Quick cut'?'Edited basketball sequence, ':'Single continuous ')+s.duration+'-second shot, '+s.ratio+', '+s.fps+' fps. Use motion.mp4 as a camera and spatial reference. Follow the same pace, parallax and occlusions. Preserve the set layout, light direction and screen positions. Match the opening and closing compositions. Lens at start '+first.lens.toFixed(1)+' mm, at end '+last.lens.toFixed(1)+' mm. '+(s.edit||s.name==='Quick cut'?'Match all edits in the reference video. ':'No cuts. ')
 if(s.film)desc+='Hold the action at set time 3.76 s while the camera circles the catch. Keep the sun fixed in world space. '
 if(isAttack())desc+='Purple crosses over, accelerates past gold and lofts an alley-oop. Blue cuts in from the left, leaps, catches the lob in the air, and dunks over a late contest. Preserve the ball, pace, net movement and screen positions. '
 else if(activeBlock()?.game)desc+='A soloist without a microphone performs at normal speed in a chest shot, aligned with the hoop. Seven figures in accelerated motion behind the performer, two crossing and five playing basketball. Preserve the exact timing, blocking and slow camera push.'
 else if(clipActive())desc+='Silent performance blocking study. A soloist at natural speed faces the camera, with independently accelerated blue and violet performers crossing behind. Hold the exact paths, framing and timing.'
 else if(activeBlock()?.play==='pass')desc+='Yellow tries to steal from purple, who passes to blue. Blue catches, jumps and sinks the shot at the far basket. Match the exact handoffs, timing and ball trajectory.'
 else if(activeBlock())desc+='Preserve the three color-coded geometric figures and their exact paths, timing and spacing on the basketball court.'
 else if(!asset)desc+='Outdoor residential basketball court. Preserve the worn concrete, two cream backboards with dark red trim, chain-link fence, palm trees, parked cars, overhead wires and single-storey houses. '+(s.actor&&s.ball?'Preserve the timing of the player and ball.':!s.actor&&!s.ball?'This is a clean plate without player or ball.':'Preserve the visible action.')
 if(!activeBlock()&&s.establish)desc+=' View from behind the near hoop.'
 else if(!activeBlock()&&s.side)desc+=' Side tracking view of a drive through two defenders and a one-handed dunk.'
 else if(!activeBlock()&&s.flight)desc+=' A push-in dolly zoom, low FPV weave past two defenders and clockwise full roll around a rising one-handed dunk. Keep the player at the center of the roll. '
 if(!asset)desc+=' Time of day '+(Math.floor(s.hour))+':'+pad(Math.round(s.hour%1*60))+'. Sky '+s.weather+'. Ground wetness '+s.wet+'%.'
 if(proj.design)files['scene.txt']=strToU8(Object.values(proj.design).join('\n\n'))
 files['reference.txt']=strToU8(desc+'\n\nShot · '+s.name+'\n Use motion.mp4 as a video reference or first.png and last.png as stills. See camera.json for the camera path. Open project.json in PLATO. Keep any external GLB with the project.')
 let zip=zipSync(files,{level:0})
 download(new Blob([zip],{type:'application/zip'}),filename()+'-reference.zip')
 }catch(e){button.textContent=e.message;return}
 finally{exporting=false;resize();draw();button.disabled=false}
 button.innerHTML=ico('box')+'Reference ZIP'
}
function dimensions(n){
 let a=ratio(),short=Math.round((a>=1?n/a:n*a)/2)*2
 return a>=1?[n,short]:[short,n]
}
function frameBlob(){return new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('Could not create the PNG.')),'image/png'))}
async function still(){
 stop();exporting=true
 try{
 let [w,h]=dimensions(3840)
 renderer.setSize(w,h,false);draw()
 let b=await frameBlob();download(b,filename()+'-f'+frameNo()+'.png');toast(w+' × '+h+' PNG ready')
 }catch(e){toast(e.message)}finally{exporting=false;resize();draw()}
}
act('still',still)
act('four',async()=>{
 if(exporting||asset)return
 stop();exporting=true
 const take=copy(shot()),pose=copy(P),at=t
 const [w,h]=dimensions(2048),titles=['01-Golden-hour','02-Daylight','03-Night','04-After-rain']
 const files={}
 try{
 modal('Export four lighting tests','<p id="progress">Camera locked.</p>',true)
 renderer.setSize(w,h,false)
 for(const [i,look] of looks.entries()){
 $('progress').textContent=(i+1)+' / 4  ·  '+$('look'+i).textContent
 draw(pose,at,-1,{...take,...look,endLight:false})
 files[titles[i]+'.png']=new Uint8Array(await (await frameBlob()).arrayBuffer())
 }
 files['camera.json']=strToU8(JSON.stringify({camera:cameraPose(pose,at),ratio:take.ratio,frame:frameNo(),fps:take.fps,settings:looks},null,2))
 download(new Blob([zipSync(files,{level:0})],{type:'application/zip'}),'Palmetto-Lighting-'+pad(proj.index+1)+'.zip')
 toast('Saved four PNGs and the camera settings.')
 }catch(e){toast(e.message)}finally{exporting=false;dialog.close();resize();draw()}
})
let cancel=false
dialog.oncancel=e=>{if(exporting){e.preventDefault();cancel=true}}
act('export',()=>{
 commit()
 let s=shot()
 modal('Export shot','<p>'+escapeText(s.name)+' · '+s.duration+' s · '+s.fps+' fps · '+s.ratio+'</p><div class="list"><label>Long edge</label><select id="pixels">'+[1280,1920,3840].map(w=>'<option value="'+w+'" '+(w===1920?'selected':'')+'>'+dimensions(w).join(' × ')+' px</option>').join('')+'</select></div><p>Guides are hidden during export. '+(s.flight||clipActive()?'At 720p and 1080p, motion blur uses '+(clipActive()?'nine':'three')+' samples per frame. ':'')+'Use Chrome with H.264 support for MP4. Keep this tab open until the export finishes.</p><div class="row">'+btn('path','file-json','Camera data')+'<span class="fill"></span>'+btn('encode','film','Create MP4','primary')+'</div>')
 act('path',()=>{
 let data=cameraData()
 download(new Blob([JSON.stringify(data)],{type:'application/json'}),filename()+'-camera.json')
 })
 act('encode',()=>encode(+$('pixels').value))
})
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
async function encode(size){
 let [width,height]=dimensions(size),fps=shot().fps,n=frames(),encoder,err,output
 exporting=true;cancel=false
 modal('Rendering shot','<p id="progress">Starting encoder…</p><progress id="bar" value="0" max="'+n+'"></progress><div class="row"><span class="fill"></span>'+btn('cancel','x','Cancel')+'</div>',true)
 act('cancel',()=>cancel=true)
 try{
 if(!window.VideoEncoder)throw Error('This browser cannot export MP4 locally. Open the file in Chrome.')
 let conf
 for(let profile of ['6400','4d00','4200']){
 let level=size>1920&&fps>30?'34':size>1920?(width*height>8500000?'3e':'34'):(width*height>2228224?'33':'2a')
 let cfg={codec:'avc1.'+profile+level,width,height,bitrate:Math.round(width*height*fps*(fps>30?.21:.31)),framerate:fps,avc:{format:'avc'}}
 if((await VideoEncoder.isConfigSupported(cfg)).supported){conf=cfg;break}
 }
 if(!conf)throw Error('H.264 is unavailable at this resolution. Try a smaller size or use Chrome.')
 let mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width,height,frameRate:fps},fastStart:'in-memory',firstTimestampBehavior:'offset'})
 encoder=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta)}catch(e){err=e}},error:e=>{err=e}})
 encoder.configure(conf)
 renderer.setSize(width,height,false)
 let start=performance.now()
 for(let i=0;i<n&&!cancel;i++){
 if(err)throw err
 let a=i/(n-1)
 if((shot().flight||clipActive())&&size<=1920){
 // Real shutter integration. Each exposure re-poses all joints, the
 // flying ball and the moving camera before evaluating shadows and focus.
 const samples=clipActive()?9:3
 for(let j=0;j<samples;j++){
 let at=clamp((i+(j/(samples-1)-.5)*.5)/(n-1),0,1)
 draw(sampleAt(at),at,{index:j,n:samples})
 }
 }else draw(sampleAt(a),a)
 let frame=new VideoFrame(canvas,{timestamp:Math.round(1e6*i/fps),duration:Math.round(1e6*(i+1)/fps)-Math.round(1e6*i/fps)})
 encoder.encode(frame,{keyFrame:i%(fps*2)===0});frame.close()
 $('bar').value=i+1;$('progress').textContent=width+' × '+height+'   ·   '+(i+1)+' / '+n+' frames   ·   '+Math.round((performance.now()-start)/1000)+' s'
 while(encoder.encodeQueueSize>4&&!err&&!cancel)await wait(8)
 if(i%3===0)await wait(1)
 }
 if(cancel){dialog.close();toast('Export canceled.');return}
 await encoder.flush();if(err)throw err
 mux.finalize()
 output=new Blob([mux.target.buffer],{type:'video/mp4'})
 if(output.size<512)throw Error('Video encoding failed.')
 }catch(e){modal('Could not create video','<p>'+escapeText(e.message)+'</p><p>Try again in Chrome at 1280 px.</p>')}
 finally{
 if(encoder&&encoder.state!=='closed')encoder.close()
 exporting=false;resize();draw()
 }
 if(output&&!cancel){
 let url=URL.createObjectURL(output)
 modal('Shot ready','<p>'+width+' × '+height+' · '+fps+' fps · '+n+' frames · '+(output.size/1048576).toFixed(1)+' MB</p><video controls playsinline style="width:100%;max-height:44vh;background:black" id="result"></video><p></p><div class="row">'+btn('again','download','Save MP4','primary')+btn('pack','box','Reference ZIP')+'</div><p>The ZIP includes the video, first and last frames, camera data, project file and a reference prompt.</p>')
 $('result').src=url
 dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 act('again',()=>download(output,filename()+'.mp4'));act('pack',()=>pack(output,width,height))
 }
}
try{let prev=localStorage.getItem(slot);if(prev)restore(prev);else sync()}catch{proj=initial();P=sampleAt(0);sync()}
requestAnimationFrame(update)

if(passing||clipScene&&!changed){seek(0);save()}
$(isAttack()||clipActive()?'camTab':(activeBlock()||location.hash==='#blocking')?'blockTab':'setTab').click()
