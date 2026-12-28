import path from 'node:path'
import assert from 'node:assert/strict'
const deps=path.resolve(process.env.PLATO_DEPS||'node_modules')
const {build}=await import(deps+'/esbuild/lib/main.js')
const T=await import(deps+'/three/build/three.module.js')
const code=(await build({stdin:{contents:"export * from './hang-time.js';export * from './attack.js';export * from './blocking.js';export * from './views.js';export * from './players.js'",resolveDir:process.cwd()},write:false,bundle:true,format:'cjs',external:['three']})).outputFiles[0].text
let m={}
new Function('module','require',code)(m,()=>T)
let {attackAt,attackSetup,makeViews,trio,locate,player,speedRamp,inverseRamp,checkBlocking}=m.exports
let p={blocking:trio(),shots:[{}]}
attackSetup(p);makeViews(p,(t,x,y,z,yaw,pitch,lens,roll)=>({t,x,y,z,yaw,pitch,lens,roll}))
checkBlocking(p.blocking)
let scene=new T.Scene(),rigs=[0,1,2].map(i=>player(scene,i))
let min={},max={},prev,prior=[]
function metric(key,q,t){assert.ok(Number.isFinite(q),key);if(!(key in min)||q<min[key][0])min[key]=[q,t];if(!(key in max)||q>max[key][0])max[key]=[q,t]}
const V=T.Vector3
let rim=q=>Math.hypot(Math.hypot(q.x,q.z+12.74)-.2286,q.y-3.05)
let at=t=>attackAt(p.blocking,t,locate)
for(let j=0;j<=5000;j++){
 let t=j/1000
 let {people,ball}=at(t)
 if(prev)metric('speed',ball.distanceTo(prev)*1000,t)
 prev=ball
 metric('floor',ball.y-.12,t);metric('rim',rim(ball)-.132,t)
 let actors=[]
 for(let i=0;i<3;i++){
  let a=people[i],b=people[(i+1)%3]
  rigs[i](a)
  const body=scene.children[i]
  body.updateMatrixWorld()
  const get=o=>o.getWorldPosition(new V())
  let root=body.children[0]
  let head=get(root.children.at(-1))
  let chest=root.localToWorld(new V(0,.36,0))
  let hands=body.children.filter(o=>o.name.endsWith('.hand')).map(get)
  for(let k of body.children.filter(o=>o.name.endsWith('.knee')).map(get))metric('knee'+i,k.distanceTo(ball)-.191,t)
  if(i&&prior[i])metric('handSpeed'+i,hands[1].distanceTo(prior[i])*1000,t)
  prior[i]=hands[1]
  for(let side of ['left','right']){
   const joint=name=>get(body.getObjectByName(side+'.'+name))
   const elbow=joint('elbow'),hand=joint('hand'),shoulder=joint('shoulder')
   const near=(p,q)=>new T.Line3(p,q).closestPointToPoint(ball,true,new V()).distanceTo(ball)
   metric('arm'+i,near(shoulder,elbow)-.185,t)
   metric('forearm'+i,near(elbow,hand)-.162,t)
   for(let u of [0,.25,.5,.75,1])metric('wrist'+i,rim(elbow.clone().lerp(hand,u))-.066,t)
  }
  actors.push([head,chest,...hands])
  metric('players',Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]),t)
  metric('head'+i,head.distanceTo(ball)-.268,t)
  metric('chest'+i,chest.distanceTo(ball)-.31,t)
  metric('hand'+i,Math.min(...hands.map(h=>h.distanceTo(ball)))-.174,t)
  for(let hand of hands)metric('rimHand'+i,rim(hand)-.066,t)
  if(i===1&&t>=3.7&&t<=3.973)metric('dunkHand',hands[1].distanceTo(ball)-.174,t)
  if(i===2&&t>=2.43&&t<=2.84)metric('lobHand',hands[1].distanceTo(ball)-.174,t)
 }
 for(let i=0;i<3;i++)for(let k=0;k<4;k++)for(let z=0;z<4;z++){
  let radii=[.14,.185,.056,.056]
  metric('bodies'+i,actors[i][k].distanceTo(actors[(i+1)%3][z])-radii[k]-radii[z],t)
 }
}
const round=(k,v)=>typeof v==='number'?+v.toFixed(4):v

for(let f=0;f<=209;f++)assert.ok(Math.abs(inverseRamp(speedRamp(f/30))-f/30)<1e-7)
for(let s of p.shots)for(let [i,k] of s.keys.entries()){
 assert.ok(Object.values(k).every(x=>Number.isFinite(+x)))
 assert.ok(k.t<=1&&k.t>=0&&(!i||k.t>s.keys[i-1].t))
}
assert.ok(at(4.082).ball.distanceTo(new V(0,3.05,-12.74))<1e-5)
assert.ok(min.floor[0]>=-1e-6&&min.rim[0]>0)
for(const [name,[gap,t]] of Object.entries(min)){
 assert.ok(gap>=-1e-6,`${name} penetrated by ${-gap} m at ${t} s`)
}
for(const key of ['lobHand','dunkHand'])assert.ok(max[key][0]<.001,key)
assert.ok(max.speed[0]<11 && max.handSpeed1[0]<13 && max.handSpeed2[0]<13)
assert.equal(p.shots.length,5)
assert.equal(p.shots[0].keys.filter(k=>k.cut).length,6)
assert.equal(p.shots[0].fps*p.shots[0].duration,210)
assert.ok(Math.abs(speedRamp(7)-5)<1e-7)
assert.equal(new Set(scene.children.map(body=>body.children[0].children[0].material.color.getHex())).size,3)
for(const root of scene.children){
 assert.equal(root.userData.model,'plato.clay/1')
 let materials=new Set()
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent)materials.add(o.material)})
 assert.equal(materials.size,1)
 let [mat]=materials
 assert.ok(!mat.map&&mat.roughness>=.8&&!mat.metalness)
 assert.equal(root.children[0].children.at(-1).children.length,1)
}
console.log('PASS · 5,001 instants, 3 clay actors, 5 views, 7 segments, 210 frames')
console.log(JSON.stringify({floorGap:min.floor,rimGap:min.rim,wristGap:min.wrist1,lobGap:max.lobHand,dunkGap:max.dunkHand},round))
const {makeFilm,filmTime,filmPosition,sunFromReference,hold}=m.exports
const pose=(t,x,y,z,yaw,pitch,lens,roll)=>({t,x,y,z,yaw,pitch,lens,roll})
const film=structuredClone(p),control=structuredClone(p)
makeFilm(film,pose)
makeFilm(control,pose,true)
const shot=film.shots[0],ref=sunFromReference()
assert.equal(shot.fps*shot.duration,360)
assert.equal(shot.keys.filter(k=>k.cut).length,6)
assert.deepEqual(shot.keys,control.shots[0].keys)
assert.deepEqual(film.blocking,control.blocking)
for(let i=0;i<film.shots.length;i++){
 const {az,hour,shake,endLight}=film.shots[i]
 assert.ok(az===ref.az&&hour===ref.hour&&shake===0&&!endLight)
 assert.equal(control.shots[i].az-az,90)
}
for(let n=0;n<360;n++){
 const at=filmTime(n/30)
 assert.ok(at>=0&&at<=5)
 if(n)assert.ok(at>=filmTime((n-1)/30))
 if(n>=156&&n<=276)assert.equal(at,hold.instant)
 else assert.ok(Math.abs(filmPosition(at)-n/30)<1e-6)
}
const orbit=shot.keys.filter(k=>k.t>=156/359&&k.t<=276/359)
assert.equal(orbit.length,41)
assert.equal(new Set(orbit.map(k=>[k.x,k.y,k.z].join(','))).size,40)
for(let k of ['x','y','z','yaw','pitch','roll','lens','focus','fstop']){
 assert.ok(Math.abs(orbit[0][k]-orbit.at(-1)[k])<1e-10)
}
console.log('PASS · Hang Time, identical camera paths, 360° orbit, fixed set time, +90° light control')
console.log('Sun azimuth',ref.az.toFixed(2),'elevation',((18-ref.hour)*15).toFixed(2))
