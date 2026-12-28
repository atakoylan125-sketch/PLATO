import * as T from 'three'
const {PI,cos,sin,atan2,hypot,min,max,sqrt,abs}=Math
const V=(...v)=>new T.Vector3(...v),UP=V(0,1,0)
const S=(a,b,x)=>T.MathUtils.smoothstep(x,a,b),mix=T.MathUtils.lerp
const g=9.81,L=2.84,C=3.70,D=3.973,H=4.082
const rim=V(0,3.05,-12.74)
const arc=(p,q,u,d)=>{let v=p.clone().lerp(q,u/d);v.y+=.5*g*u*(d-u);return v}
const turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u
const toward=([x,z],[u,v])=>atan2(u-x,z-v)
const pulse=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t))
const jump=(a,b,t)=>max(0,g*.5*(t-a)*(b-t))
export const cues=[[0,'Fast break'],[.83,'Crossover'],[1.32,'Drive past'],[2.4,'Drive to the rim'],[L,'Lob pass'],[3.405,'Takeoff'],[C,'Midair catch'],[3.88,'Block attempt'],[3.97,'Dunk'],[4.115,'Basket'],[4.35,'Landing']]
export const beat=t=>cues.filter(x=>x[0]<=t+.0001).at(-1)?.[1]||cues[0][1]
// Integrate the speed curve: 5 real seconds, a 7 second cut, quarter speed at the rim.
function easeIntegral(x){
 return x<=0?0:x>=.4?x-.2:x*x/0.8
}
export const speedRamp=x=>x-.75*(easeIntegral(x-3.15)-easeIntegral(x-3.15-8/3))
export function inverseRamp(t){
 let lo=0,hi=max(7,t+2)
 for(let j=0;j<36;j++){let mid=(lo+hi)/2;if(speedRamp(mid)<t)lo=mid;else hi=mid}
 return (lo+hi)/2
}
const routes=[
 [[0,.58,-4.5],[.54,.13,-4.72],[.99,-.46,-5.16],[1.35,-.32,-5.61],[1.83,.78,-6.83],[2.35,1.16,-8.55],[2.83,.95,-9.8],[3.43,1.02,-11.3],[3.85,.90,-11.99],[4.36,.9,-12.56],[4.88,1.31,-12.79]],
 [[0,-3.81,-1.65],[.68,-4.09,-3.25],[1.49,-3.7,-4.86],[2.18,-3.31,-6.79],[2.84,-2.47,-8.89],[3.19,-1.74,-10.33],[3.44,-1.06,-11.32],[3.7,-.69,-11.79],[3.965,-.37,-12.31],[4.34,-.40,-12.98],[4.67,-.57,-13.51],[4.98,-.92,-13.77]],
 [[0,.47,-.92],[.45,.20,-2.28],[.87,-.23,-3.44],[1.05,.08,-3.94],[1.48,1.72,-4.98],[2.05,2.56,-6.52],[2.55,2.47,-7.91],[2.84,2.17,-8.69],[3.45,1.98,-9.48],[4.1,2.21,-10.24],[4.92,2.97,-11.01]]
]
export function attackSetup(p){
 p.index=0;p.link=true;p.name='Palmetto  /  Alley-oop'
 p.blocking.play='attack'
 p.blocking.tracks.forEach((r,i)=>{
  const a=routes[i]
  Object.assign(r,{pts:a.map(([t,x,z])=>[x,z]),start:0,end:a.at(-1)[0],times:a.map(v=>v[0]/a.at(-1)[0])})
 })
 p.design={location:'Palmetto · A concrete court lined with palm trees at sunset.',character:'A in yellow defends. B in blue finishes at the rim. C in purple runs the offense.',props:'One basketball and two hoops.',beat:'Purple crosses over to the right and throws a lob. Blue cuts in from the left, catches the ball in midair and dunks one-handed over the defender.'}
}
// Shape-preserving Hermite curves. Timing survives path translation and duration changes.
export function timedPath(r,t){
 let p=r.pts,n=p.length,ts=r.times
 if(!ts||ts.length!==n||n<2)return null
 let u=T.MathUtils.clamp((t-r.start)/(r.end-r.start),0,1)
 let i=0;while(i<n-2&&ts[i+1]<u)i++
 let h=ts[i+1]-ts[i],s=(u-ts[i])/h
 function slope(j,k){
  if(j===0||j===n-1)return 0
  const a=(p[j][k]-p[j-1][k])/(ts[j]-ts[j-1]),b=(p[j+1][k]-p[j][k])/(ts[j+1]-ts[j])
  return a*b<=0?0:2*a*b/(a+b)
 }
 let res=p[i].map((a,k)=>mix(a,p[i+1][k],s*s*(3-2*s))+h*s*(1-s)*((1-s)*slope(i,k)-s*slope(i+1,k)))
 let vel=p[i].map((a,k)=>(6*s*(1-s)*(p[i+1][k]-a)/h+(1-s)*(1-3*s)*slope(i,k)+s*(3*s-2)*slope(i+1,k))/(r.end-r.start))
 const speed=hypot(...vel)
 return {p:res,face:atan2(vel[0],-vel[1]),speed,d:t*2,moving:min(1,speed/1.4)}
}
const beats=[0,.365,.736,1.127,1.52,1.94,2.36]
function drive(t) {
 let j=0;while(j<beats.length-2&&beats[j+1]<t)j++
 let phase=min(1,max(0,(t-beats[j])/(beats[j+1]-beats[j])))
 let bounce=abs(phase*2-1),height=[1.02,.94,.83,.80,.92,1.05,1.025]
 const floor=.121
 // Downward push followed by a free rebound. The two apexes track opposite hands.
 let y=floor+(height[j+(phase>.5?1:0)]-floor)*bounce*(1+.31*(1-bounce))
 let x=mix(-.395,.423,S(.754,1.1,t))
 let v=V(x,y,-.505-.145*pulse(.72,.91,.94,1.14,t))
 v.lerp(V(.24,1.14,-.39),S(2.36,2.52,t))
 v.lerp(V(.224,1.69,-.415),S(2.52,2.72,t))
 v.lerp(V(.208,1.99,-.55),S(2.72,L,t))
 return v
}
const place=(v,p,face,jump=0)=>v.clone().applyAxisAngle(UP,-face).add(V(p[0],jump,p[1]))
const local=(v,s)=>v.clone().sub(V(s.p[0],s.jump,s.p[1])).applyAxisAngle(UP,s.face)
const towardsRim=p=>toward(p,[0,-12.74])
function stance(b,i,t,locate){
 let r=b.tracks[i],s=locate(r,t),p=s.p
 const dir=a=>toward(locate(r,a-.09).p,locate(r,a+.09).p)
 let face=dir(min(r.end-.115,max(r.start+.115,t))),lean=.115,crouch=.09,y=0
 if(i===0){
  let turnTo=toward(p,locate(b.tracks[2],t).p)
  face=turn(turnTo,dir(t),S(1.17,1.81,t))
  face=turn(face,-.84,S(2.65,3.41,t))
  face=turn(face,-1.84,S(4.07,4.57,t))
  lean=.056+.15*pulse(.4,.86,1.12,1.46,t)+.065*pulse(1.6,2,3.06,3.32,t)
  crouch=.107+.112*pulse(.42,.82,1.15,1.66,t)+.115*pulse(3,3.37,3.37,3.58,t)-.095*pulse(3.37,3.58,4.17,4.32,t)+.157*pulse(4.19,4.33,4.33,4.65,t)
  y=jump(3.55,4.265,t)
 }else if(i===1){
  face=turn(face,.18,S(3.195,3.59,t))
  face=turn(face,.04,S(3.62,3.91,t))
  face=turn(face,-.65,S(4,4.46,t))
  face=turn(face,-2.51,S(4.52,4.98,t))
  y=jump(3.405,4.375,t)
  crouch=.082+.152*pulse(3.13,3.325,3.325,3.49,t)-.078*pulse(3.32,3.47,4.25,4.39,t)+.18*pulse(4.25,4.42,4.42,4.71,t)
  lean=.133-.107*pulse(3.34,3.59,3.9,4.33,t)+.094*pulse(4.28,4.42,4.46,4.72,t)
 }else{
  face=turn(face,-.54,S(2,2.62,t))
  face=turn(face,towardsRim(p),S(3.07,3.47,t))
  y=jump(2.65,3.06,t)
  crouch=.117+.086*pulse(.45,.78,1.12,1.43,t)+.082*pulse(2.18,2.45,2.46,2.67,t)-.105*pulse(2.45,2.7,3,3.18,t)+.089*pulse(3.03,3.12,3.15,3.4,t)
  lean=.124+.06*pulse(.46,.83,1.13,1.43,t)-.106*pulse(2.37,2.66,3.01,3.28,t)
 }
 return {...s,p,face,lean,jump:y,crouch}
}
function launch(s){return place(drive(L),s.p,s.face,s.jump)}
function catchBall(s){return place(V(.378,2.031,-.384),s.p,s.face,s.jump)}
function cutBall(s,t){
 const start=catchBall(s),high=place(V(.263,2.157,-.32),s.p,s.face,s.jump)
 start.lerp(high,S(C,3.846,t))
 const f=S(3.786,D,t)
 return start.lerp(V(0,3.266+1.0*(D-t),-12.74),f)
}
function netBall(t){
 const v=(.216-.5*g*(H-D)**2)/(H-D)
 const impact=(sqrt(v*v+2*g*3.146)-v)/g,dt=t-D
 let h=3.266-dt*(v+.5*g*dt)
 if(dt>impact){
  let u=dt-impact,w=(v+g*impact)*.655
  while(w>.08&&u>2*w/g){u-=2*w/g;w*=.655}
  h=.12+(w>.08?u*(w-.5*g*u):0)
 }
 const dist=.98*max(0,dt-.322)
 return V(.55*dist,h,-12.74+.57*dist)
}
export function attackAt(block,t,locate){
 let people=block.tracks.map((r,i)=>stance(block,i,t,locate))
 const [a,b,c]=people
 let ball=t<=L?place(drive(t),c.p,c.face,c.jump):t<C?arc(launch(stance(block,2,L,locate)),catchBall(stance(block,1,C,locate)),t-L,C-L):t<D?cutBall(b,t):netBall(t)
 for(const [i,s] of people.entries()){
  let info={i,t,target:local(ball,s),feet:[]},r=block.tracks[i]
  const[a1,a2]=[[3.55,4.265],[3.405,4.375],[2.65,3.06]][i]
  const air=pulse(a1,a1+.19,a2-.19,a2,t)
  const phase=[.258,.254,.269][i]
  const inAir=t>=a1&&t<=a2
  for(const k of [-1,1]){
   // Lock support foot in court coordinates through stance. Swing the free leg to the next contact.
   let base=t<a1?a1:a2,per=t<a1?phase:.293
   let wave=(t-base)/(2*per)+(k===1?.5:0),cycle=Math.floor(wave),u=wave-cycle
   let mark=base+2*per*(cycle-(k===1?.5:0))
   const anchor=sec=>{
    let q=stance(block,i,sec,locate)
    return place(V(k*(.152+.059*(i===0?1:0)),.072,0),q.p,q.face)
   }
   let w=anchor(mark).lerp(anchor(mark+2*per),S(.185,.815,u))
   if(inAir)w=anchor(t)
   let foot=local(w,s);foot.y=.072
   let effort=min(1,(s.speed??s.moving*2)/1.64)
   let lift=.208*sin(PI*T.MathUtils.clamp((u-.185)/.63,0,1))*effort
   let fade=1-S(0,.15,Math.min(abs(t-a1),abs(t-a2)))
   foot.lerp(V(k*.148,.072,0),fade)
   foot.z=T.MathUtils.clamp(foot.z,-.46,.48)
   foot.x=T.MathUtils.clamp(foot.x*k,.076,.44)*k
   foot.y+=lift*(1-fade)
   let tuck=V(k*.17,k===1?.475:.252,k===1?-.37:.51)
   if(i===0)tuck.set(k*.17,k<0?.33:.23,k<0?-.28:.33)
   if(i===2)tuck.set(k*.135,.119,k*.135)
   foot.lerp(tuck,air)
   info.feet.push(foot)
  }
  s.attack=info
 }
 return {people,ball,net:t<=H||t>=H+.44?0:sin(PI*(t-H)/.44)}
}
