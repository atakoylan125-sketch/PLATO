import * as T from 'three'
const V=(...v)=>new T.Vector3(...v),up=V(0,1,0)
const {sin,cos,PI,sqrt}=Math
export function setupClip(p,pose){
 const [lead,blue,violet]=p.blocking.tracks
 p.name='Palmetto  /  Soloist'
 p.index=0
 p.blocking.play='clip'
 Object.assign(lead,{pts:[[1.26,1.3]],yaw:180,start:0,end:8})
 Object.assign(blue,{pts:[[-1.01,-.91],[1.32,-1.26],[3.72,-.86]],start:0,end:8,speed:4})
 Object.assign(violet,{pts:[[4.03,-2.96],[1.63,-2.29],[-1.62,-2.81]],start:0,end:8,speed:7})
 function shot(name,index,keys){
 return {...p.shots[index],name,flight:false,actor:false,ball:false,shake:0,fps:30,duration:8,ease:'soft',offset:0,rate:1,hour:17.24,az:-57,wet:7,keys}
 }
 const front=(t,d,y)=>({...pose(t,1.26,y,1.3+d,0,0,58),focus:d-.126,fstop:3.2})
 p.shots=[
 shot('Soloist · Push-in',0,[front(0,2.56,1.493),front(1,2.04,1.554)]),
 shot('Static medium close-up',1,[front(0,2.38,1.514)]),
 shot('Wide rehearsal',2,[{...pose(0,4.9,2.46,6.89,-25,-10,28),focus:7,fstop:8}])]
}
// The soloist has a separate rig. All motion uses scene seconds, independent of the extras.
export function singer(root){
 const group=parent=>{let o=new T.Group();parent.add(o);return o}
 const rig=group(root),chest=group(rig),head=group(chest)
 chest.position.y=.94
 head.position.y=.715
 const surface=(color,metalness=.04,roughness=.6,glow=.06)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:glow})
 const gold=surface('#ffbc39',.16,.49,.145),honey=surface('#ec941f',.08,.53,.1)
 const cloth=surface('#192932'),black=surface('#10171e'),stripe=surface('#ffca5a'),lens=surface('#14212c',.24,.2),silver=surface('#b1b9bb',.65,.4),mouthInk=surface('#632914')
 const ball=new T.SphereGeometry(1,40,28)
 function mesh(parent,g,m,x,y,z){
 let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
 }
 function ell(parent,m,x,y,z,a,b,c){
 let o=mesh(parent,ball,m,x,y,z);o.scale.set(a,b,c);return o
 }
 function cone(parent,m,x,y,z,a,b,h){
 return mesh(parent,new T.CylinderGeometry(a,b,h,40),m,x,y,z)
 }
 function pipe(parent,m,pts,r){
 let curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
 return mesh(parent,new T.TubeGeometry(curve,24,r,8,false),m,0,0,0)
 }
 function stick(parent,m,r){
 let o=cone(parent,m,0,0,0,r,r*.91,1)
 return (a,b)=>{
 let v=b.clone().sub(a)
 o.position.copy(a).lerp(b,.5);o.scale.y=v.length()
 o.quaternion.setFromUnitVectors(up,v.normalize())
 }
 }
 // Simple fitted jacket, ribbed collar and raised piping.
 ell(rig,cloth,0,.927,0,.19,.125,.133)
 for(const k of [-1,1]){
 let leg=stick(rig,cloth,.082)
 leg(V(k*.157,.071,k*.055),V(k*.102,.953,0))
 ell(rig,black,k*.157,.065,k*.055-.035,.092,.065,.155)
 }
 const jacket=cone(chest,cloth,0,.247,0,.247,.18,.50);jacket.scale.z=.625
 ell(chest,cloth,0,.472,0,.251,.079,.155)
 cone(chest,honey,0,.549,0,.079,.083,.15)
 for(let j=0;j<5;j++)cone(chest,j===2?stripe:black,0,.511+j*.009,0,.111-j*.004,.114-j*.004,.01)
 pipe(chest,silver,[[0,.026,-.116],[0,.27,-.138],[0,.456,-.154],[0,.498,-.152]],.0036)
 ell(chest,stripe,0,.458,-.16,.007,.019,.004)
 for(let k of [-1,1]){
 pipe(chest,stripe,[[k*.068,.535,-.066],[k*.135,.507,-.132],[k*.191,.447,-.107],[k*.232,.36,-.054]],.005)
 ell(chest,cloth,k*.22,.425,0,.098,.104,.113)
 }
 ell(head,gold,0,0,0,.139,.169,.145)
 const lips=ell(head,mouthInk,0,-.068,-.133,.035,.011,.009)
 for(let k of [-1,1]){
 ell(head,honey,k*.135,-.005,.007,.018,.035,.024)
 ell(head,black,k*.06,.015,-.135,.064,.046,.025).rotation.y=-k*.38
 ell(head,lens,k*.06,.015,-.14,.058,.039,.025).rotation.y=-k*.38
 pipe(head,black,[[k*.106,.029,-.117],[k*.138,.029,-.066],[k*.145,.022,.02]],.006)
 pipe(head,silver,[[k*.035,.039,-.158],[k*.053,.041,-.154],[k*.075,.038,-.145]],.0016)
 }
 ell(head,black,0,.025,-.147,.021,.006,.006)
 // Handheld stage microphone. The grille and handle share one rigid transform.
 const mic=group(chest)
 cone(mic,black,0,-.121,0,.021,.014,.191)
 cone(mic,silver,0,-.194,0,.016,.016,.007)
 cone(mic,silver,0,-.041,0,.024,.023,.009)
 ell(mic,silver,0,0,0,.041,.044,.041)
 for(let j=-7;j<=7;j++){
 let y=j*.0053,r=.041*sqrt(1-(y/.044)**2)
 mesh(mic,new T.TorusGeometry(r,j===-1?.0029:.0012,6,44),j===-1?black:cloth,0,y,0).rotation.x=PI/2
 }
 let arms=[-1,1].map(k=>{
 const shoulder=V(k*.222,.447,0),upper=stick(chest,cloth,.087),lower=stick(chest,cloth,.067)
 const elbow=ell(chest,cloth,0,0,0,.078,.078,.079)
 const hand=ell(chest,gold,0,0,0,.054,.061,.06)
 const cuff=stick(chest,stripe,.064)
 return target=>{
 const v=target.clone().sub(shoulder),l=v.length(),axis=v.normalize()
 let pole=V(k*.49,-1,.31);pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 const joint=shoulder.clone().lerp(target,.5).addScaledVector(pole,sqrt(Math.max(.0001,.303**2-.25*l*l)))
 elbow.position.copy(joint);upper(joint,shoulder);lower(target,joint)
 cuff(target.clone().lerp(joint,.16),target.clone().lerp(joint,.205))
 hand.position.copy(target)
 }
 })
 return (state,time,withMic=true)=>{
 rig.visible=!!state
 if(!state)return
 let t=time
 rig.position.set(state.p[0],0,state.p[1]);rig.rotation.y=-state.face
 chest.rotation.set(.017*sin(2*t),.048*sin(1.68*t),.026*sin(t*2.3))
 head.rotation.set(.028+.038*sin(3.76*t)+.019*cos(t*6.31),.115*sin(1.16*t)-.044*sin(2*t),.046*sin(t*2+.7))
 lips.scale.y=.005+.014*(.5+.5*sin(12.4*t+.92*sin(5.12*t)))*(.73+.27*sin(2.4*t))
 mic.position.copy(V(-.041,-.092,-.218).applyQuaternion(head.quaternion)).add(head.position)
 mic.rotation.set(.58+.043*cos(t*2.28),.04,-.49+.051*sin(2.35*t))
 mic.visible=withMic
 const accent=.5+.5*sin(t*2.21+.36*sin(t*3.82))
 arms[0](withMic?V(0,-.117,0).applyQuaternion(mic.quaternion).add(mic.position):V(-.24+.138*accent,.056+.39*accent,-.225-.09*accent))
 const gesture=.5-.5*cos(2*PI*t/4.85)
 arms[1](V(.312+.096*gesture,.003+.42*gesture,-.287-.068*gesture))
 }
}

// Seven moving performers. All court marks are in metres on the same floor as the main set.
export function setupGame(p){
 const b=p.blocking
 p.name='Palmetto  /  Soloist + 7'
 b.game=5
 b.tracks[0].pts=[[0,1.3]]
 Object.assign(b.tracks[1],{pts:[[-1.23,-.91],[.06,-1.26],[2.46,-.86]],speed:6.5})
 Object.assign(b.tracks[2],{pts:[[1.7,-2.96],[.37,-2.29],[-2.88,-2.81]],speed:8})
 for(const [speed,...pts] of [
 [8,[-2.8,-4.4],[-.86,-4.68],[2.8,-5.1]],
 [7.5,[-1.62,-6.05],[1.49,-6.35],[3.25,-6.07]],
 [6.5,[2.75,-7.58],[.54,-7.87],[-2.66,-8.38]],
 [8.25,[1.45,-9.5],[-1.37,-9.64],[-3.34,-9.31]],
 [3.5,[-.77,-11.98],[0,-12.18],[.77,-11.98]]
 ]) b.tracks.push({pts,start:0,end:8,yaw:0,speed})
 for(const s of p.shots.slice(0,2))for(const k of s.keys){
 const d=k.z-1.3,u=(2.56-d)/.52
 k.x=0;k.y=1.605+.04*u;k.pitch=Math.atan2(1.535+.049*u-k.y,d)*180/PI;k.fstop=5.6
 }
 p.shots[2].keys=[{...p.shots[2].keys[0],x:0,y:4.55,z:7.8,yaw:0,pitch:-17,lens:23,focus:10,fstop:11}]
}
// Physical time within each fast-break. Ball endpoints use the actual edited paths
// sampled at the pass/release frames, so independent retiming preserves contact.
const Y=V(0,1,0),S=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
export function pickup(block,sec,locate){
 const tracks=block.tracks,speed=block.game,cycle=5
 const tick=sec*speed,base=Math.floor(tick/cycle)*cycle,t=tick-base
 const rim=V(0,3.05,-12.74)
 const at=(i,q)=>locate({...tracks[i],end:125},(base+q)/5)
 function mark(i,q){
 const a=at(i,q),[x,z]=a.p
 const def=i===4||i===6
 const target=def?at(i-1,q).p:i===3?at(5,q).p:i===7?at(3,q).p:[0,-12.74]
 let aim=Math.atan2(target[0]-x,z-target[1])
 // Turn to the incoming pass and pivot toward the target on the gather.
 if(i===5||i===7){
 const from=i===5?at(3,q).p:[0,-12.74]
 let w=i===5?S(q,1.07,1.6)*(1-S(q,1.71,2.22)):S(q,3.1,3.66)*(1-S(q,3.85,4.25))
 let delta=Math.atan2(from[0]-x,z-from[1])-aim
 aim+=Math.atan2(sin(delta),cos(delta))*w
 }
 const pulse=(a,b,c)=>S(q,a,b)*(1-S(q,b,c))
 const jumpTime=i===5?2.29:i===6?2.22:i===7?3.61:-1
 const jump=Math.max(0,4.905*(q-jumpTime)*(jumpTime+.48-q))
 const crouch=(def?.093:.04)+.09*pulse(jumpTime-.45,jumpTime-.19,jumpTime)
 const reach=i===4?pulse(.52,1.01,1.52):i===6?pulse(1.92,2.43,3.24):0
 const h=V(0,1.25,-.5)
 let weight=0,dribble=0
 if(i===3){
 let f=q<1?(q%.4)/.4:0
 dribble=1-S(q,.75,1)
 h.set(-.275,1.06-3.76*f*(1-f),-.33).lerp(V(0,1.24,-.42),S(q,.78,1)).lerp(V(0,1.38,-.64),S(q,1,1.2))
 if(q>3){h.set(-.275,1.06,-.33).lerp(V(0,1.26,-.52),1-S(q,4.86,5));dribble=S(q,4.86,5)}
 weight=1-S(q,1.2,1.55)+S(q,4.44,4.86)
 }else if(i===5){
 h.set(0,1.33,-.58).lerp(V(.04,1.01,-.37),S(q,1.71,2)).lerp(V(.065,1.64,-.345),S(q,2,2.3)).lerp(V(.06,2.08,-.36),S(q,2.3,2.48))
 weight=S(q,1.23,1.68)*(1-S(q,2.62,3.23))
 }else if(i===7){
 h.set(0,1.91,-.38).lerp(V(0,1.18,-.37),S(q,3.85,4.09)).lerp(V(0,1.46,-.63),S(q,4.09,4.26))
 weight=S(q,3.25,3.78)*(1-S(q,4.26,4.58))
 }
 const hand=h.clone().applyAxisAngle(Y,-aim).add(V(x,jump,z))
 return {...a,face:aim,jump,lean:def?.092:.047,crouch,reach,hand,game:{h,weight,dribble,def}}
 }
 const people=tracks.map((r,i)=>i<3?locate(r,sec):mark(i,t))
 function arc(a,b,start,end){
 const v=a.clone().lerp(b,(t-start)/(end-start))
 v.y+=4.905*(t-start)*(end-t)
 return v
 }
 let ball
 if(t<1.2)ball=people[3].hand
 else if(t<1.71)ball=arc(mark(3,1.2).hand,mark(5,1.71).hand,1.2,1.71)
 else if(t<2.48)ball=people[5].hand
 else if(t<3.55)ball=arc(mark(5,2.48).hand,rim,2.48,3.55)
 else if(t<3.85){
 const under=V(0,2.55,-12.74)
 ball=t<3.65?rim.clone().lerp(under,(t-3.55)*10):arc(under,mark(7,3.85).hand,3.65,3.85)
 }else if(t<4.26)ball=people[7].hand
 else if(t<4.86)ball=arc(mark(7,4.26).hand,mark(3,4.86).hand,4.26,4.86)
 else ball=people[3].hand
 return {people,ball,net:t>3.55&&t<3.89?sin(PI*(t-3.55)/.34):0}
}
