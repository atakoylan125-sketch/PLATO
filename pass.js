import * as T from 'three'
const V=(...v)=>new T.Vector3(...v),Y=V(0,1,0)
const {sin,cos,PI,sqrt,hypot,atan2,min,max}=Math
const S=(a,b,t)=>T.MathUtils.smoothstep(t,a,b),mix=T.MathUtils.lerp
const pass=37/24,receive=51/24,release=73/24,score=100/24,gravity=9.81
const hoop=V(0,3.05,-12.74)
const towards=(p,q)=>atan2(q[0]-p[0],p[1]-q[1])
const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
export function playSetup(p,pose){
 p.name='Palmetto  /  Pass and score';p.index=0
 let b=p.blocking
 b.play='pass'
 const [a,blue,c]=b.tracks
 Object.assign(a,{pts:[[3.65,-1.34],[3.09,-3.06],[2.98,-4.64]],end:1.14})
 Object.assign(c,{pts:[[2.48,-5.46],[2.65,-5.88]],start:.7,end:1.17})
 Object.assign(blue,{pts:[[-2.12,-6.06],[-2.87,-7.35],[-2.8,-8.65]],start:.32,end:1.95})
 // Camera keys look at measured world-space marks, not the mannequin's local frame.
 function view(name,points){
 let s=p.shots.shift()
 let keys=points.map(([sec,x,y,z,tx,ty,tz,lens])=>{
 let d=hypot(tx-x,tz-z)
 return {...pose(sec*24/119,x,y,z,atan2(tx-x,z-tz)*180/PI,atan2(ty-y,d)*180/PI,lens),focus:hypot(d,ty-y),fstop:8}
 })
 return {...s,name,keys,fps:24,shake:0,rate:1,offset:0,duration:5}
 }
 let main=view('Steal attempt · Pass · Shot',[
 [0,9.05,1.36,-3.5,2.8,1.08,-3.49,31],
 [.72,8.94,1.21,-4.46,2.76,.99,-4.6,39],
 [1.15,8.67,1.18,-5.68,2.74,.96,-5.22,43],
 [1.53,8.26,1.26,-6.67,2.6,1.08,-6.29,39],
 [2.12,7.22,1.43,-7.18,-2.6,1.12,-8.58,43],
 [2.62,6.43,1.45,-7.14,-2.35,1.36,-9.06,39],
 [3.06,6.14,1.43,-7.1,-1.58,1.91,-10,30],
 [3.6,6.12,1.46,-7.19,-.83,2.27,-10.82,29],
 [4.13,6.13,1.65,-7.43,-.4,2.04,-11.41,30],
 [4.72,6.23,1.81,-7.58,-.4,1.62,-11.46,30],
 [119/24,6.27,1.8,-7.62,-.4,1.6,-11.47,30]])
 let wide=view('Full play',[[0,8.36,5.2,-6.02,.1,1.35,-6.5,17],[119/24,8.55,5.17,-7.81,-.3,1.45,-8.55,20]])
 let base=view('Under the basket',[[0,-4.3,1.05,-14.52,1.35,1.24,-5.95,28],[2.12,-4.5,1.14,-14.5,-.5,1.21,-7.88,26],[3.51,-4.9,1.23,-14.44,-1.16,2.31,-10.83,22],[119/24,-4.9,1.23,-14.44,-1,1.57,-11,22]])
 p.shots.unshift(main,wide,base)
}
export function beat(t){
 return t<.75?'Purple · Ball control':t<1.18?'Yellow · Steal attempt':t<pass?'Purple · Protect the ball':t<receive?'Purple → Blue · Pass':t<release?'Blue · Gather':t<score?'Blue · Shot':'Basket'
}
function stance(states,i,t){
 let {p,d,moving,face}=states[i],a=states[0].p,b=states[1].p,c=states[2].p
 let rim=towards(p,[0,-12.74]),lean=0,crouch=0,jump=0,reach=0
 if(i===0){
 reach=S(.67,1,t)*(1-S(1.07,1.43,t))
 face=turn(towards(a,c),towards(a,b),S(1.39,2.03,t))
 face=turn(face,rim,S(3,3.98,t))
 lean=.08+.14*reach;crouch=.06+.13*reach
 }else if(i===2){
 face=turn(towards(c,a),towards(c,b),S(1.01,1.48,t))
 face=turn(face,rim,S(2.9,3.88,t))
 crouch=.085+.07*S(.75,1,t)-.15*S(1.19,1.52,t)
 lean=.042+.033*S(1.25,1.51,t)-.075*S(1.67,2.3,t)
 }else{
 face=turn(towards(b,c),rim,S(2.17,2.67,t))
 crouch=.07+.125*S(2.2,2.63,t)-.195*S(2.63,2.91,t)+.12*S(3.35,3.5,t)-.12*S(3.5,3.96,t)
 jump=max(0,gravity*.5*(t-2.91)*(3.39-t))
 }
 let local=null
 if(i===2){
 // Two low bounces, gather against the body, then a chest pass.
 let phase=t%.42/.42
 let dribble=t<.84?1.03-.91*(1-Math.abs(phase*2-1))*(1-.38*Math.abs(phase*2-1)):1.03
 local=V(-.266,dribble,-.33)
 local.lerp(V(-.14,1.08,-.44),S(.82,1,t)).lerp(V(-.07,1.27,-.32),S(1,1.29,t))
 local.lerp(V(0,1.39,-.723),S(1.29,pass,t))
 }else if(i===1){
 local=V(0,1.32,-.65).lerp(V(.035,1.02,-.37),S(receive,2.49,t))
 local.lerp(V(.067,1.654,-.315),S(2.49,2.84,t)).lerp(V(.055,2.122,-.373),S(2.84,release,t))
 }
 let ball=local&&local.clone().applyAxisAngle(Y,-face).add(V(p[0],jump,p[1]))
 return {p,d,moving,face,lean,crouch,jump,reach,local,ball}
}
function flight(a,b,dt,duration){
 let f=dt/duration,p=a.clone().lerp(b,f)
 p.y+=.5*gravity*dt*(duration-dt)
 return p
}
export function playAt(block,t,locate){
 let statesAt=sec=>block.tracks.map(r=>locate(r,sec))
 let states=statesAt(t),people=states.map((s,i)=>stance(states,i,t))
 let anchor=(sec,i)=>stance(statesAt(sec),i,sec).ball,ball
 if(t<=pass)ball=people[2].ball
 else if(t<receive)ball=flight(anchor(pass,2),anchor(receive,1),t-pass,receive-pass)
 else if(t<=release)ball=people[1].ball
 else if(t<=score)ball=flight(anchor(release,1),hoop,t-release,score-release)
 else{
 // Net absorbs transverse momentum. The next flight starts at floor contact.
 let dt=t-score,src=anchor(release,1),dir=hoop.clone().sub(src);dir.y=0;dir.normalize()
 let speed=gravity*(score-release)/2-(hoop.y-src.y)/(score-release)
 let impact=(sqrt(speed*speed+2*gravity*2.93)-speed)/gravity
 let dy=3.05-speed*dt-.5*gravity*dt*dt
 if(dt>impact){
 let rest=dt-impact,v=.62*(speed+gravity*impact)
 while(v>.1&&rest>2*v/gravity){rest-=2*v/gravity;v*=.62}
 dy=.12+(v>.1?rest*(v-.5*gravity*rest):0)
 }
 ball=hoop.clone().addScaledVector(dir,.082*(1-Math.exp(-dt*15))+.62*max(0,dt-.12))
 ball.y=dy
 }
 return {people,ball,net:clipped(t-score,.34)}
}
function clipped(t,width){return t<=0||t>=width?0:sin(PI*t/width)}
export function ballModel(root){
 let g=new T.Group();root.add(g)
 let ball=new T.Mesh(new T.SphereGeometry(.12,32,20),new T.MeshStandardMaterial({color:'#ee630e',emissive:'#b33900',emissiveIntensity:.21,roughness:.72}))
 ball.castShadow=true;g.add(ball)
 let seams=new T.MeshStandardMaterial({color:0x361d10})
 for(let j=0;j<4;j++){
 let rim=new T.Mesh(new T.TorusGeometry(.119,.0033,6,48),seams)
 if(j<3)rim.rotation.y=j*PI/3
 else rim.rotation.x=PI/2
 g.add(rim)
 }
 return g
}
export function rig(body,i,mat,dark){
 const sphere=new T.SphereGeometry(1,18,14),capsule=new T.CapsuleGeometry(.5,1,5,12)
 function mesh(shape,m=mat){
 let o=new T.Mesh(shape,m);o.castShadow=o.receiveShadow=true;body.add(o);return o
 }
 const joint=(r,m)=>{let o=mesh(sphere,m);o.scale.setScalar(r);return o}
 function link(r){
 let o=mesh(capsule)
 return (a,b)=>{
 let v=b.clone().sub(a)
 o.position.copy(a).lerp(b,.5);o.scale.set(2*r,(v.length()+r)/2,2*r)
 o.quaternion.setFromUnitVectors(Y,v.normalize())
 }
 }
 function limb(size,width){
 let a=link(width),b=link(width*.9),elbow=joint(width*.97)
 return (start,end,pole)=>{
 let delta=end.clone().sub(start),len=delta.length()
 let mid=start.clone().lerp(end,.5),dir=delta.normalize()
 pole.addScaledVector(dir,-dir.dot(pole)).normalize()
 mid.addScaledVector(pole,sqrt(max(.00035,size*size-len*len/4)))
 elbow.position.copy(mid);a(start,mid);b(mid,end)
 }
 }
 let limbs=[-1,1].map(k=>{
 let shoe=joint(.1,dark);shoe.scale.set(.085,.063,.146)
 return {k,leg:limb(.442,.079),arm:limb(.328,.062),hand:joint(.067),shoe}
 })
 return (s,t)=>{
 let {moving,d,lean,crouch,jump,reach,local}=s
 for(let {k,leg,arm,hand,shoe} of limbs){
 let phase=(d/1.44+(k<0?.5:0))%1,step=phase*2
 let z=(phase<.5?step-.5:cos((step-1)*PI)*.5)*.69*moving+k*.075*(1-moving)
 let lift=phase<.5?0:sin((step-1)*PI)*.136*moving
 let ankle=V(k*.168,.075+lift,z)
 shoe.position.copy(ankle);shoe.position.z-=.05;shoe.position.y-=.012
 leg(V(.103*k,.92-crouch,0),ankle,V(k*.1,0,-1))
 let start=V(k*.215,1.405-crouch,-lean)
 let palm=V(k*.288,.92-crouch,-.22-lean-z*.87)
 if(s.game){
 const {h,def,weight,dribble}=s.game
 if(def)palm.lerp(V(k*.42,1.36,-.35),.55).lerp(V(k*.33,1.97,-.24),reach)
 else{
 const aim=h.clone().add(V(k*.141,-.035,.022))
 if(k===-1)aim.lerp(V(h.x,1.01+.19*h.y,h.z),dribble)
 palm.lerp(aim,weight*(k===1?1-dribble:1))
 }
 }else if(i===0){
 let near=k===-1
 palm.lerp(V(k*.235,near?1.07:1.28,near?-.81:-.48),reach)
 palm.lerp(V(k*.43,1.24,-.35),S(1.25,1.57,t)*(1-S(1.62,2.32,t)))
 }else if(i===2){
 let hold=local.clone().add(V(k*.153,0,.035))
 if(k===-1){
 let bounce=V(local.x,.955+.24*Math.abs(cos(PI*t/.42)),local.z)
 palm.copy(bounce.lerp(hold,S(.75,.87,t)))
 }else palm.lerp(hold,S(.78,1.05,t))
 palm.lerp(V(k*.184,1.36,-.64),S(pass,1.67,t))
 palm.lerp(V(k*.306,.88,-.186),S(1.69,2.3,t))
 }else{
 let guide=local.clone().add(V(k*.158,-.02,.01))
 if(k===1)guide.lerp(local.clone().add(V(.018,-.13,.077)),S(2.4,2.91,t))
 palm.lerp(guide,S(1.58,2.075,t))
 palm.lerp(k===1?V(.142,1.985,-.32):V(-.32,1.48,-.48),S(release,3.32,t))
 palm.lerp(V(.295*k,.88,-.15),S(3.83,4.68,t))
 }
 hand.position.copy(palm);arm(start,palm,V(k*.28,-1,.62))
 }
 }
}
