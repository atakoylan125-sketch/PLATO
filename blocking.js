import {attackAt,timedPath} from './attack.js'
import {player as makePlayer} from './players.js'
import {singer,pickup} from './clip.js'
import {playAt,ballModel,rig} from './pass.js'
import * as T from 'three'
import {palette as colors} from './clay-human.js'
const names='ABCDEFGH'
const {sin,cos,PI,hypot,min,max}=Math,clamp=T.MathUtils.clamp
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
const X=7.62,Z=14.325
const bound=([x,z])=>[clamp(x,-X+.28,X-.28),clamp(z,-Z+.28,Z-.28)]
export function trio(){
 return {enabled:true,tracks:[[0,-.8],[-2.5,-5.5],[2.5,-5.5]].map((p,i)=>({pts:[p],start:0,end:4,yaw:[0,150,-150][i]}))}
}
export function checkBlocking(b){
 if(b?.play==='attack')for(const r of b.tracks)if(r.times&&(!Array.isArray(r.times)||r.times[0]!==0||r.times.at(-1)!==1||r.times.some((t,i)=>!Number.isFinite(t)||(i&&t<=r.times[i-1]))))throw Error('Invalid path timing')
 if(b===undefined)return
 if(!b||typeof b.enabled!=='boolean'||!Array.isArray(b.tracks)||(b.game!==undefined&&(b.play!=='clip'||!Number.isFinite(b.game)||b.game<1||b.game>10))||b.tracks.length!==(b.game?8:3)||b.tracks.some(r=>!r||(r.speed!==undefined&&(!Number.isFinite(r.speed)||r.speed<0||r.speed>10))||![r.start,r.end,r.yaw].every(Number.isFinite)||r.start<0||r.end>125||r.start>=r.end||Math.abs(r.yaw)>180||!Array.isArray(r.pts)||!r.pts.length||r.pts.length>160||r.pts.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||dist(p,bound(p))>.001)))throw Error('Invalid blocking data')
}
// Rounded corners, with arc length shared by the plan view and the 3D scene.
const cache=new WeakMap()
function path(r){
 let pts=r.pts
 if(cache.has(pts))return cache.get(pts)
 let nodes=[{p:pts[0],d:0}],length=0
 function add(p){let d=dist(nodes.at(-1).p,p);if(d>1e-6)nodes.push({p,d:length+=d})}
 for(let i=1;i<pts.length-1;i++){
 let a=pts[i-1],b=pts[i],c=pts[i+1],u=dist(a,b),v=dist(b,c),f=min(.52,.32*u,.32*v)
 if(!f){add(b);continue}
 for(let j=0;j<=10;j++){
 let t=j/10
 add(b.map((q,k)=>q+f*((a[k]-q)*(1-t)**2/u+(c[k]-q)*t*t/v)))
 }
 }
 add(pts.at(-1))
 function pos(d){
 d=clamp(d,0,length)
 if(!length)return pts[0]
 let i=1
 while(i<nodes.length-1&&nodes[i].d<d)i++
 let a=nodes[i-1],b=nodes[i],t=(d-a.d)/(b.d-a.d)
 return a.p.map((q,k)=>q+(b.p[k]-q)*t)
 }
 let result={nodes,length,pos};cache.set(pts,result);return result
}
export function locate(r,time){
 const timed=timedPath(r,time)
 if(timed)return timed
 let {length,pos}=path(r),u=clamp((time-r.start)/(r.end-r.start),0,1)
 if(r.speed!==undefined&&length){
 // Reflect at each end, keeping the stroke editable and positions deterministic on seeks.
 const local=clamp(time-r.start,0,r.end-r.start)
 const phase=local*1.36*r.speed/length,leg=Math.floor(phase),x=phase-leg,rev=leg%2
 const e=.095,q=(x<e?x*x/(2*e):x>1-e?1-e-(1-x)**2/(2*e):x-e*.5)/(1-e)
 let d=length*(rev?1-q:q),a=pos(d-.16),b=pos(d+.16)
 let face=Math.atan2(b[0]-a[0],a[1]-b[1])
 let spin=(rev?PI:0)+PI*(.5*T.MathUtils.smoothstep(x,1-e,1)-(leg?.5*(1-T.MathUtils.smoothstep(x,0,e)):0))
 return {p:pos(d),face:face+spin,d:leg*length+length*q,moving:r.speed&&time<r.end?min(1,x/e,(1-x)/e):0}
 }
 let f=v=>v<.12?v*v/.24:v>.88?.88-(1-v)**2/.24:v-.06
 let d=length*f(u)/.88,p=pos(d),a=pos(d-.22),b=pos(d+.22)
 let face=length?Math.atan2(b[0]-a[0],a[1]-b[1]):r.yaw*PI/180
 return {p,face,d,moving:length>0?min(1,u/.12,(1-u)/.12):0}
}
export function mannequins(scene){
 let root=new T.Group();scene.add(root)
 const shapes=[new T.SphereGeometry(1,24,16),new T.CapsuleGeometry(.5,1,6,16),new T.CylinderGeometry(.5,.37,1,24)]
 const ball=ballModel(root)
 let perform=null,squad=null
 const people=colors.map((color,i)=>{
 let body=new T.Group;root.add(body)
 let mat=new T.MeshStandardMaterial({color,roughness:.64,emissive:color,emissiveIntensity:.11})
 let dark=new T.MeshStandardMaterial({color:'#222833',roughness:.66})
 function part(g,m,x,y,z,w,h,d,parent=body){
 let o=new T.Mesh(shapes[g],m);parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;return o
 }
 part(0,mat,0,1.641,0,.136,.163,.145)
 part(0,dark,0,1.654,-.128,.088,.027,.026)
 part(1,dark,0,1.47,0,.128,.113,.128)
 part(2,mat,0,1.197,0,.452,.51,.282)
 part(0,mat,0,1.445,0,.226,.061,.141)
 part(0,mat,0,.942,0,.179,.117,.122)
 const torso=new T.Group()
 for(let child of [...body.children])torso.add(child)
 body.add(torso)
 const skeleton=new T.Group();body.add(skeleton)
 const pose=rig(skeleton,i,mat,dark)
 let limbs=[-1,1].map(k=>{
 let leg=new T.Group,arm=new T.Group;body.add(leg,arm)
 leg.position.set(.103*k,.92,0);arm.position.set(.25*k,1.41,0)
 part(1,mat,0,-.42,0,.148,.437,.148,leg)
 let shoe=part(0,dark,.103*k,.065,-.045,.083,.065,.143)
 part(1,mat,0,-.28,0,.118,.344,.118,arm);arm.rotation.z=k*.09
 return {leg,arm,k,shoe}
 })
 return (state,sec)=>{
 body.visible=!!state
 if(!state)return
 let {p,face,d,moving,jump=0,lean=0,crouch=0}=state
 body.position.set(p[0],jump,p[1]);body.rotation.y=-face
 torso.rotation.x=-Math.atan2(lean,.485)
 torso.position.set(0,.92-crouch-.92*cos(torso.rotation.x),-.92*sin(torso.rotation.x))
 skeleton.visible=state.jump!==undefined
 for(let limb of limbs)limb.leg.visible=limb.arm.visible=limb.shoe.visible=!skeleton.visible
 if(skeleton.visible){pose(state,sec);return}
 // A constant backward sweep keeps the supporting foot still through the stride.
 for(let {leg,arm,k,shoe} of limbs){
 let phase=(d/1.44+(k<0?.5:0))%1,step=phase*2
 let z=(phase<.5?step-.5:cos((step-1)*PI)*.5)*.72*moving
 let lift=phase<.5?0:sin((step-1)*PI)*.115*moving
 let angle=Math.atan2(-z,.855-lift)
 leg.rotation.x=angle;arm.rotation.x=-angle*.87
 leg.scale.y=hypot(z,.855-lift)/.855
 shoe.position.y=.065+lift
 shoe.position.z=z-.045
 }
 }
 })
 return (block,sec)=>{
 root.visible=!!block
 if(!block)return 0
 const clip=block.play==='clip'
 if(clip)perform??=singer(root)
 if(perform)perform(clip?locate(block.tracks[0],sec):null,sec,!block.game)
 if(block.play==='attack'){
  squad??=[0,1,2].map(i=>makePlayer(root,i))
  const move=attackAt(block,sec,locate)
  people.forEach(apply=>apply(null))
  squad.forEach((update,i)=>update(move.people[i]))
  ball.visible=true;ball.position.copy(move.ball)
  ball.rotation.set(sec*7.5,sec*1.5,-sec*2.9)
  return move.net
 }
 squad?.forEach(update=>update(null))
 let play=block.game?pickup(block,sec,locate):block.play==='pass'?playAt(block,sec,locate):null
 ball.visible=!!play
 if(play){ball.position.copy(play.ball);ball.rotation.set(sec*6,sec*1.5,sec*.8)}
 people.forEach((apply,i)=>apply(!block.tracks[i]||clip&&i===0?null:play?play.people[i]:locate(block.tracks[i],sec),sec))
 return play?.net||0
 }
}
function simplify(pts,tol=.24){
 if(pts.length<3)return pts
 let a=pts[0],b=pts.at(-1),v=b.map((x,k)=>x-a[k]),best=tol,idx=0
 for(let j=1;j<pts.length-1;j++){
 let p=pts[j],u=clamp(v.reduce((s,x,k)=>s+x*(p[k]-a[k]),0)/(dist(a,b)**2||1),0,1)
 let d=dist(p,a.map((x,k)=>x+v[k]*u))
 if(d>best){best=d;idx=j}
 }
 return idx?[...simplify(pts.slice(0,idx+1),tol).slice(0,-1),...simplify(pts.slice(idx),tol)]:[a,b]
}
const $=id=>document.getElementById(id)
export function board({data,time,camera,translateCamera,save,history,halt,redraw,notify,range,progress}){
 const el=$('board'),c=el.getContext('2d')
 let selected=0,mode='move',drag=null,W=1,H=1,S=1,R=1,vertical=false,hover=null
 const cur=()=>data().tracks[selected]
 const musicVideo=()=>data()?.play==='clip'
 const solo=()=>musicVideo()&&selected===0
 function select(i){selected=i;if(solo())mode='move';hover=null;ui()}
 // On wide displays the far basket is to the right. Portrait boards rotate with the court.
 function xy([x,z]){return vertical?[W/2+x*S,H/2+z*S]:[W/2-z*S,H/2+x*S]}
 function pointer(e){
 let b=el.getBoundingClientRect(),u=(e.clientX-b.left-W/2)/S,v=(e.clientY-b.top-H/2)/S
 return vertical?[u,v]:[v,-u]
 }
 function resize(){
 W=el.clientWidth;H=el.clientHeight
 if(!W||!H)return
 vertical=H>W
 let d=min(devicePixelRatio,2)
 el.width=Math.round(W*d);el.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0)
 S=min((max(W,H)-44)/28.65,(min(W,H)-40)/15.24);S=max(1,S)
 R=clamp(S*.6,11,21);paint()
 }
 new ResizeObserver(resize).observe(el)
 function line(pts,col,w,dashes=[]){
 c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))
 c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dashes);c.stroke();c.setLineDash([])
 }
 function dot(x,y,r,fill,edge,w=1){
 c.beginPath();c.arc(x,y,r,0,PI*2)
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function court(){
 c.fillStyle='#11171b';c.fillRect(0,0,W,H);c.save();c.translate(W/2,H/2)
 if(!vertical)c.rotate(PI/2)
 c.scale(S,S)
 let chalk='#a5c4c670'
 c.fillStyle='#1d3037';c.fillRect(-X,-Z,2*X,2*Z)
 c.lineWidth=1/S;c.strokeStyle='#acede80d';c.beginPath()
 for(let x=-7;x<=7;x++){c.moveTo(x,-Z);c.lineTo(x,Z)}
 for(let z=-14;z<=14;z++){c.moveTo(-X,z);c.lineTo(X,z)}
 c.stroke()
 c.strokeStyle=chalk;c.lineWidth=1.45/S;c.strokeRect(-X,-Z,2*X,2*Z)
 line([[-X,0],[X,0]],chalk,1.5/S)
 dot(0,0,1.829,'#83b8c00d',chalk,1.5/S);dot(0,0,.085,chalk)
 for(let k=0;k<2;k++){
 c.fillStyle='#27424a';c.fillRect(-2.44,-Z,4.88,5.79)
 c.strokeStyle=chalk;c.lineWidth=1.4/S;c.strokeRect(-2.44,-Z,4.88,5.79)
 c.beginPath();c.arc(0,-8.535,1.829,0,PI);c.stroke()
 c.beginPath();c.arc(0,-8.535,1.829,PI,2*PI);c.setLineDash([.28,.22]);c.stroke();c.setLineDash([])
 c.beginPath();c.moveTo(-6.696,-Z);c.lineTo(-6.696,-9.98)
 c.arc(0,-12.74,hypot(6.696,2.76),PI-Math.atan2(2.76,6.696),Math.atan2(2.76,6.696),true)
 c.lineTo(6.696,-Z);c.stroke()
 c.beginPath();c.arc(0,-12.74,1.22,0,PI);c.stroke()
 for(let j of [-1,1])for(let z of [9.02,9.94,10.86,11.78])line([[2.44*j,-z],[2.67*j,-z]],chalk,1.3/S)
 line([[-.94,-13.14],[.94,-13.14]],'#c5d7d8',2.7/S)
 dot(0,-12.74,.23,'#0f1b25','#e69a60',2.1/S);c.rotate(PI)
 }
 c.restore()
 }
 function paint(){
 if(!data()||el.hidden||!el.clientWidth)return
 court()
 let p=camera(),cam=xy([p.x,p.z]),az=p.yaw*PI/180,ang=Math.atan(18/p.lens)
 cam=[clamp(cam[0],9,W-9),clamp(cam[1],9,H-9)]
 let ray=a=>{let q=a+(vertical?0:PI/2);return [cam[0]+sin(q)*S*5,cam[1]-cos(q)*S*5]}
 c.save();c.beginPath();c.moveTo(...cam);c.lineTo(...ray(az-ang));c.lineTo(...ray(az+ang));c.closePath()
 c.fillStyle='#e7f7ff10';c.fill();line([ray(az-ang),cam,ray(az+ang)],'#cdefff60',1.1,[4,4])
 dot(...cam,5,'#e3edf0','#203337',2);c.restore()
 let tracks=data().tracks,sec=time()
 let play=data().play==='attack'?attackAt(data(),sec,locate):data().game?pickup(data(),sec,locate):data().play==='pass'?playAt(data(),sec,locate):null
 if(!tracks[selected])selected=0
 let order=tracks.map((r,i)=>i).filter(i=>i!==selected).concat(selected)
 for(let i of order){
 let r=tracks[i],color=colors[i],sel=selected===i,{nodes}=path(r)
 if(r.pts.length>1&&(!data().game||sel||i<3)){
 let pts=r.times?.length===r.pts.length?Array.from({length:96},(_,j)=>xy(locate(r,r.start+(r.end-r.start)*j/95).p)):nodes.map(n=>xy(n.p))
 line(pts,'#0a1a22aa',5);line(pts,color+(sel?'ff':'99'),sel?2.8:2)
 if(sel)for(let pt of r.pts.slice(1,-1))dot(...xy(pt),5,'#18262c',color,2)
 dot(...xy(r.pts.at(-1)),7,'#172329',color,2);dot(...xy(r.pts.at(-1)),2.6,color)
 dot(...pts[0],6,'#142328',color,2)
 }
 }
 if(hover&&!drag&&mode==='draw'){
 line([xy(cur().pts.at(-1)),xy(hover)],colors[selected]+'ab',1.6,[5,5])
 dot(...xy(hover),4,colors[selected])
 }
 for(let i of order){
 let {p,face}=play?play.people[i]:locate(tracks[i],sec),[x,y]=xy(p),color=colors[i]
 c.save();c.translate(x,y)
 if(i===selected)dot(0,0,R+4,null,color,1.7)
 c.save();c.rotate(face+(vertical?0:PI/2))
 c.fillStyle=color;c.beginPath();c.moveTo(0,-R-11);c.lineTo(5,-R-3);c.lineTo(-5,-R-3);c.fill();c.restore()
 c.shadowColor='#000a';c.shadowBlur=6;c.shadowOffsetY=3
 dot(0,0,R,color,'#101b20',2);c.shadowBlur=c.shadowOffsetY=0
 c.fillStyle='#121b21';c.font='bold '+Math.round(R*.98)+'px Plex, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(names[i],0,.8);c.restore()
 }
 if(play){
 let [x,y]=xy([play.ball.x,play.ball.z]),r=clamp(R*.42+play.ball.y*.55,5.5,12)
 dot(x,y,r+1,'#ff842d','#1b110a',1.7)
 line([[x-r,y],[x+r,y]],'#64300f',1.2)
 line([[x,y-r],[x,y+r]],'#64300f',1.2)
 }
 }
 function ui(){
 if(!data()||el.hidden)return
 if(!data().tracks[selected])selected=0
 $('soloTools').hidden=!solo()
 $('people').classList.toggle('squad',!!data().game)
 $('extraSpeed').hidden=!data().game||selected<3
 if(data().game&&selected>=3){
 $('extraName').textContent=names[selected]+' · Speed'
 $('extraTempo').value=cur().speed
 $('extraRead').textContent=cur().speed+'×'
 $('extraTempo').style.setProperty('--amt',cur().speed*10+'%')
 }
 $('btmove').parentElement.hidden=solo()
 $('pointUndo').parentElement.hidden=solo()
 if(solo())mode='move'
 let r=cur(),length=path(r).length
 for(let [i,b] of [...$('people').children].entries()){
 b.hidden=!data().tracks[i]
 b.setAttribute('aria-label',musicVideo()&&!i?'A Soloist':'Player '+names[i])
 b.lastChild.textContent=musicVideo()&&!i?'A Soloist':names[i]
 b.classList.toggle('chosen',selected===i);b.setAttribute('aria-pressed',selected===i)
 }
 for(let id of ['move','draw']){$('bt'+id).classList.toggle('on',mode===id);$('bt'+id).setAttribute('aria-pressed',mode===id)}
 el.style.cursor=mode==='draw'?'crosshair':'grab'
 $('blockHint').textContent=solo()?'Drag the yellow player (A) or tap a spot on the court.':mode==='move'?'Drag a player or a point on the path.':'Click the court or drag to draw.'
 $('routeInfo').textContent=solo()?'Soloist · 1×':names[selected]+'  ·  '+length.toFixed(1)+' m'
 $('pointUndo').disabled=$('clearPath').disabled=r.pts.length<2
 $('faceCtrl').hidden=r.pts.length>1
 $('face').value=r.yaw;$('faceValue').textContent=r.yaw+'°'
 $('face').style.setProperty('--amt',(r.yaw+180)/3.6+'%')
 for(let k of ['start','end'])if(document.activeElement!==$('b'+k))$('b'+k).value=r[k]
 let [lo,hi]=range()
 $('blockWarn').textContent=musicVideo()?'':length&&hi===lo?'Set clock paused. Choose a speed in the Set tab.':length&&(r.start>=hi||r.end<=lo)?'The movement falls outside this shot.':length&&r.end>hi+.05?'The shot ends before the path does. Extend its duration to see the full path.':!musicVideo()&&length/(r.end-r.start)>9?'Speed exceeds 9 m/s. Try a later end time.':''
 $('blockWarn').hidden=!$('blockWarn').textContent
 paint()
 }
 function edit(fn,kind){halt();history(kind);fn(cur());save();ui();redraw()}
 $('btmove').onclick=()=>{mode='move';hover=null;ui()}
 $('btdraw').onclick=()=>{mode='draw';ui()}
 $('people').replaceChildren(...Array.from(names,(name,i)=>{
 let b=document.createElement('button');b.style.setProperty('--who',colors[i]);b.innerHTML='<i></i>'+name
 b.setAttribute('aria-label','Player '+name);b.onclick=()=>select(i);return b
 }))
 $('clearPath').onclick=()=>edit(r=>r.pts=r.pts.slice(0,1))
 $('pointUndo').onclick=()=>edit(r=>r.pts=r.pts.slice(0,-1))
 $('extraTempo').oninput=e=>{
 if(!data().game||selected<3)return
 history('tempo'+selected);cur().speed=+e.target.value;ui();redraw();save()
 }
 $('face').oninput=e=>edit(r=>r.yaw=+e.target.value,'face'+selected)
 for(let k of ['start','end'])$('b'+k).onchange=e=>{
 let r=cur(),v=Number(e.target.value)
 if(!e.target.value||!Number.isFinite(v)||v<0||v>125||(k==='start'?v>=r.end:v<=r.start)){
 e.target.value=r[k];notify('End time must be later than start time.');return
 }
 edit(r=>r[k]=v)
 }
 el.onpointerdown=e=>{
 if(drag||e.button!==0||!data())return
 document.activeElement?.blur()
 let p=pointer(e),tracks=data().tracks,sec=time()
 let squad=data().game?pickup(data(),sec,locate).people:null
 let hits=tracks.map((r,i)=>({i,d:dist(p,(squad?squad[i]:locate(r,sec)).p)*S})).sort((a,b)=>a.d-b.d||Number(b.i===selected)-Number(a.i===selected))
 let who=hits[0].d<=R+6?hits[0].i:-1
 let node=cur().pts.findIndex(pt=>dist(pt,p)*S<=10)
 if(who>=0)selected=who
 if(solo())mode='move'
 let r=cur(),step=who>=0?0:node,draw=mode==='draw'&&(who>=0||node<0)
 const place=solo()&&who<0
 if(!draw&&step<0&&!place)return
 let press=bound(p)
 drag={step:place?0:step,draw,press:place?r.pts[0]:press,raw:[...r.pts],id:e.pointerId,who,sec,changed:false}
 el.setPointerCapture(e.pointerId);hover=null;ui()
 if(place){begin();movePoints(press)}
 if(draw&&who<0)extend(press)
 }
 function begin(){
 if(!drag.changed){halt();history();drag.changed=true}
 }
 function extend(p){
 let r=cur()
 if(dist(r.pts.at(-1),p)<.12)return
 if(r.pts.length>=160){
 if(drag.changed&&drag.raw.length<159)r.pts=drag.raw.slice(0,-1).concat(simplify(r.pts.slice(drag.raw.length-1)))
 if(r.pts.length>=160){if(!drag.warned)notify('The path has reached the 160-point limit.');drag.warned=true;return}
 }
 begin();r.pts=[...r.pts,p];paint();redraw()
 }
 el.onpointermove=e=>{
 let p=bound(pointer(e))
 if(!drag){if(mode==='draw'){hover=p;paint()}return}
 if(drag.id!==e.pointerId)return
 if(!drag.changed&&dist(p,drag.press)*S<3)return
 if(drag.draw){extend(p);return}
 begin();movePoints(p)
 }
 function movePoints(p){
 let delta=p.map((v,k)=>v-drag.press[k]),r=cur()
 // Dragging a player translates their whole path. Handles move individual marks.
 const [x,z]=r.pts[0]
 r.pts=drag.raw.map((q,i)=>drag.who>=0||i===drag.step?bound(q.map((v,k)=>v+delta[k])):q)
 if(solo()&&$('followSolo').checked)translateCamera(r.pts[0][0]-x,r.pts[0][1]-z)
 paint();redraw()
 }
 el.onpointerleave=()=>{hover=null;paint()}
 el.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 if(drag.draw&&dist(drag.press,bound(pointer(e)))*S>=3)extend(bound(pointer(e)))
 }
 el.onlostpointercapture=()=>{
 if(!drag)return
 if(drag.changed){
 let r=cur()
 if(drag.draw)r.pts=drag.raw.slice(0,-1).concat(simplify(r.pts.slice(drag.raw.length-1)))
 save();redraw()
 }
 drag=null;ui()
 }
 function bands(){
 let [lo,hi]=range()
 if(!data()||hi<=lo)return ''
 return data().tracks.map((r,i)=>{
 let l=clamp(progress(r.start),0,1),h=clamp(progress(r.end),0,1)
 return i>2||r.pts.length<2||r.speed===0?'':'<i class="routeBand" style="top:'+(36+13*i)+'px;left:'+l*100+'%;width:'+(h-l)*100+'%;background:'+colors[i]+'"></i>'
 }).join('')
 }
 return {paint,ui,resize,bands,select}
}
