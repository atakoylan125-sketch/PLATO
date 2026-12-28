import * as T from 'three'
import {town} from './set.js'
import {fly} from './flight.js'
import {createLens} from './optics.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),host=document.querySelector('main'),dialog=document.querySelector('dialog')
const click=(id,f)=>$(id).onclick=f, clamp=T.MathUtils.clamp,rad=Math.PI/180,pad=n=>String(n).padStart(2,'0')
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene,cam=new T.PerspectiveCamera(44,16/9,.04,840),set=town(scene),draw=createLens(renderer)
const initial={frame:444,yaw:63,distance:3.62,elevation:-19,lens:24,ratio:'16:9',mode:'Takip',minute:1032,az:-43,wet:false,rain:false}
let s={...initial},playing=false,dirty=true,origin=0,toastId,drag=null,pinch=null
const storage='PLATO/palmetto/finder1'
let plans=[]
try{plans=JSON.parse(localStorage.getItem(storage)||'[]')}catch{}
const aspect=()=>s.ratio.split(':').map(Number).reduce((a,b)=>a/b)
const target=f=>{
 let q=fly(f/48)
 return q.body.clone().add(new T.Vector3(0,.17+.14*q.jump,-.1)).lerp(q.ball,.1)
}
function resize(){
 const a=aspect(),w=Math.max(1,Math.min(host.clientHeight*a,host.clientWidth)),h=w/a
 Object.assign($('frame').style,{width:w+'px',height:h+'px'})
 $('frame').classList.toggle('narrow',w<495)
 let k=Math.min(devicePixelRatio,(playing||drag?1120:1920)/Math.max(w,h))
 renderer.setSize(Math.round(w*k),Math.round(h*k),false);dirty=true
}
function render(){
 const t=s.frame/48,pt=target(s.mode==='Sabit'?s.fixed:s.frame),a=aspect()
 let radius=s.distance,theta=s.yaw*rad,el=s.elevation*rad
 if(s.mode==='El kamerası'){
 theta+=.009*Math.sin(4*t)+.003*Math.sin(14*t)
 el+=.012*Math.cos(5*t)+.002*Math.sin(17*t)
 }
 cam.position.setFromSphericalCoords(radius,Math.PI/2-el,theta).add(pt)
 cam.position.y=Math.max(.14,cam.position.y)
 cam.lookAt(pt)
 if(s.mode==='El kamerası')cam.rotateZ(.014*Math.sin(4.25*t))
 cam.aspect=a;cam.fov=2*Math.atan(18/(s.lens*Math.max(1,a)))/rad;cam.updateProjectionMatrix()
 set.sky.position.copy(cam.position)
 set.light(s.minute/60,s.wet?.96:.04,{weather:s.rain?'rain':'clear',power:1.15,az:s.az,actor:true,ball:true,props:true,flight:true},t)
 set.reflect(renderer,cam)
 draw(scene,cam,{lens:s.lens,focus:cam.position.distanceTo(pt),fstop:4})
 $('measure').textContent=s.lens+' mm  ·  '+cam.position.y.toFixed(2)+' m'
 dirty=false
}
const time=f=>'00:'+pad(Math.floor(f/48))+':'+pad(f%48),sunTime=m=>pad(Math.floor(m/60))+':'+pad(m%60)
function clock(){
 $('seek').value=s.frame
 $('seek').style.setProperty('--fill',s.frame/575*100+'%')
 $('tc').textContent=time(s.frame)
 $('clock').textContent=(s.frame/48).toFixed(2)+' / 12 s'
 $('status').textContent=playing?'Oynatılıyor':'An sabit'
 $('tip').textContent=playing?'Boşluk · Anı tut':'Sürükle · Açı değiştir   /   Tekerlek · Yaklaş'
 $('jump').textContent=playing?'Anı tut':'Smaç'
 $('play').setAttribute('aria-label',playing?'Duraklat':'Oynat')
 dirty=true
}
function ui(){
 $('ratio').value=s.ratio;$('lens').value=s.lens+' mm';$('mode').value=s.mode
 $('count').textContent=plans.length
 $('hour').value=s.minute;$('hourout').value=sunTime(s.minute)
 $('az').value=s.az;$('azout').value=s.az+'°'
 const label=({1032:'Altın saat',780:'Gündüz',1260:'Gece'})[s.minute]||sunTime(s.minute)
 $('lightname').textContent=label+(s.rain?' · Yağmur':s.wet?' · Islak':'')
 for(let id of ['wet','rain'])$(id).classList.toggle('on',s[id])
 for(let id of ['sunset','noon','night'])$(id).classList.toggle('on',$(id).textContent===label)
 clock()
}
function pause(){
 if(playing){playing=false;$('play').innerHTML=ICONS.play;resize();clock()}
}
function toggle(){
 if(playing){pause();return}
 if(s.frame>=575)s.frame=0
 origin=performance.now()-s.frame/48*1000;playing=true;$('play').innerHTML=ICONS.pause
 $('light').open=false;resize();clock()
}
function frame(f){pause();s.frame=clamp(f,0,575);clock()}
click('play',toggle);click('jump',()=>playing?pause():frame(461))
$('seek').oninput=e=>frame(+e.target.value)
for(let [at,label] of [[153,'İlk sekme'],[239,'Savunma'],[356,'Kalkış'],[461,'Çember'],[528,'İniş']]){
 let el=document.createElement('i');el.style.left=(at/575*100)+'%';el.title=label+' · '+(at/48).toFixed(2)+' s';el.onclick=()=>frame(at);$('track').append(el)
}
$('lens').onchange=e=>{s.lens=parseInt(e.target.value);dirty=true}
$('ratio').onchange=e=>{s.ratio=e.target.value;resize()}
$('mode').onchange=e=>{s.mode=e.target.value;s.fixed=s.frame;dirty=true}
for(let [id,m] of [['sunset',1032],['noon',780],['night',1260]])click(id,()=>{s.minute=m;ui()})
$('hour').oninput=e=>{s.minute=+e.target.value;ui()}
$('az').oninput=e=>{s.az=+e.target.value;ui()}
for(let id of ['wet','rain'])click(id,()=>{s[id]=!s[id];ui()})
document.addEventListener('pointerdown',e=>{if(!$('light').contains(e.target))$('light').open=false})
click('grid',()=>{$('hud').classList.toggle('active');$('grid').classList.toggle('active')})
click('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Bu tarayıcıda tam ekran kullanılamıyor.')}})
function orbit(dx,dy){
 s.yaw-=dx*230/canvas.clientWidth;s.elevation=clamp(s.elevation+dy*120/canvas.clientHeight,-76,83);dirty=true
}
const fingers=new Map()
canvas.onpointerdown=e=>{
 pause();canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])
 drag=true
 if(fingers.size===2){const [a,b]=[...fingers.values()];pinch=[Math.hypot(a[0]-b[0],a[1]-b[1]),s.distance]}
 resize()
}
canvas.onpointermove=e=>{
 const prev=fingers.get(e.pointerId);if(!prev)return
 fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(fingers.size===1)orbit(e.clientX-prev[0],e.clientY-prev[1])
 else if(pinch){let [a,b]=[...fingers.values()];s.distance=clamp(pinch[1]*pinch[0]/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),.85,12);dirty=true}
}
canvas.onlostpointercapture=e=>{fingers.delete(e.pointerId);if(fingers.size<2)pinch=null;if(!fingers.size){drag=null;resize()}}
canvas.onwheel=e=>{e.preventDefault();s.distance=clamp(s.distance*Math.exp(clamp(e.deltaY,-140,140)*.0025),.85,12);dirty=true}
canvas.ondblclick=()=>{Object.assign(s,{yaw:initial.yaw,elevation:initial.elevation,distance:initial.distance});dirty=true}
function toast(msg){$('msg').textContent=msg;$('msg').hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>$('msg').hidden=true,2400)}
function persist(){
 $('count').textContent=plans.length
 try{localStorage.setItem(storage,JSON.stringify(plans));return true}catch{return false}
}
click('keep',()=>{
 pause();render()
 const c=document.createElement('canvas');let w=440,h=248
 if(aspect()>w/h)h=Math.round(w/aspect());else w=Math.round(h*aspect())
 c.width=w;c.height=h;c.getContext('2d').drawImage(canvas,0,0,w,h)
 plans.unshift({data:{...s},thumb:c.toDataURL('image/jpeg',.89)})
 toast(persist()?'Kadraj ve set anı kaydedildi.':'Depolama dolu. Bu kadraj yalnızca açık sekmede duruyor.')
})
function still(item,btn){
 const old=s;s={...item.data};const a=aspect()
 btn.disabled=true
 try{
 const w=a>=1?3840:Math.round(3840*a),h=a>=1?Math.round(3840/a):3840
 renderer.setSize(w,h,false);render()
 canvas.toBlob(blob=>{
 btn.disabled=false
 if(!blob){btn.textContent='Kaydedilemedi';return}
 let u=URL.createObjectURL(blob),link=document.createElement('a');link.href=u;link.download='Palmetto-'+safename(item.data)+'.png'
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)
 })
 }finally{s=old;resize();render()}
}
const safename=d=>d.frame+'f-'+d.lens+'mm-'+Math.round(d.yaw)+'deg'
function gallery(){
 const list=$('roll');list.replaceChildren()
 if(!plans.length)list.innerHTML='<p>Bir anı durdurup kadrajı kaydet. Başka bir açı bulduğunda onu da buraya ekleyebilirsin.</p>'
 plans.forEach((p,i)=>{
 let card=document.createElement('figure'),image=new Image();image.src=p.thumb;image.alt='Palmetto '+(plans.length-i);card.append(image)
 let d=p.data,caption=document.createElement('figcaption')
 caption.textContent=pad(plans.length-i)+'   /   '+time(d.frame)+'   ·   '+d.lens+' mm   ·   '+sunTime(d.minute)+(d.rain?'   Yağmur':d.wet?'   Islak':'')
 let bar=document.createElement('nav')
 function action(text,fn,tip){let b=document.createElement('button');b.textContent=text;b.title=tip;b.onclick=()=>fn(b);bar.append(b)}
 action('Geri çağır',()=>{s={...d};dialog.close();ui();resize();toast('Plan geri çağrıldı.')},'Kamerayı, set anını ve ışığı geri yükle')
 action('Açıyı al',()=>{const {yaw,elevation,distance,lens,ratio,mode}=d;Object.assign(s,{yaw,elevation,distance,lens,ratio,mode,fixed:s.frame});dialog.close();ui();resize();toast('Yalnızca kamera değişti.')},'Şu anki aksiyonu ve ışığı koruyarak kamerayı uygula')
 action('4K PNG',b=>still(p,b),'Bu kaydı 4K indir')
 action('×',b=>{if(b.textContent==='Sil'){plans.splice(i,1);persist();gallery()}else b.textContent='Sil'},'Bu kadrajı sil')
 card.append(caption,bar);list.append(card)
 })
}
click('library',()=>{pause();gallery();dialog.showModal()})
click('close',()=>dialog.close())
document.onkeydown=e=>{
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Escape')$('light').open=false
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle();return}
 if(e.target.matches('input,select'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();frame(s.frame+(e.key==='ArrowRight'?1:-1))}
 if(['a','d','w','s'].includes(e.key)){pause();if(e.key==='a'||e.key==='d')s.yaw+=e.key==='a'?-10:10;else s.elevation=clamp(s.elevation+(e.key==='w'?5:-5),-76,83);dirty=true}
 if(e.key==='Home'){e.preventDefault();frame(0)}
 if(e.key==='g')$('grid').click()
 if(e.key==='h')$('hud').hidden=!$('hud').hidden
}
function tick(now){
 if(playing){
 let f=Math.max(0,Math.floor((now-origin)*.048))
 if(f!==s.frame){s.frame=Math.min(f,575);clock()}
 if(f>=576)pause()
 }
 if(dirty)render()
 requestAnimationFrame(tick)
}
new ResizeObserver(resize).observe(host)
ui();resize();requestAnimationFrame(tick)
