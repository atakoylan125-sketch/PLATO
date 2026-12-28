import * as T from 'three'
import {attackAt} from './attack.js'
import {locate} from './blocking.js'

// Mark the estimated center of the backlight in the 2048 × 1152 reference.
// Unproject the marked pixel through the existing wide lens. This estimates
// a direction, not light intensity or a full environment map.
export const wideLens={x:5.1,y:1.43,z:18.98,yaw:-24.666,pitch:4.796,mm:31.166}
const rad=Math.PI/180
export function sunFromReference(pixelX=408,pixelY=318){
 const {yaw,pitch,mm}=wideLens
 const ray=new T.Vector3(pixelX-1024,576-pixelY,-2048*mm/36).normalize()
 ray.applyEuler(new T.Euler(pitch*rad,-yaw*rad,0,'YXZ'))
 const elevation=Math.asin(ray.y)/rad
 return {az:Math.atan2(ray.x,-ray.z)/rad,hour:18-elevation/15}
}
export const hold={start:5.2,end:9.2,instant:3.76}
export function filmTime(t){
 if(t<=2.9)return t
 if(t<hold.start){
  const x=(t-2.9)/(hold.start-2.9)
  return 2.9+(hold.instant-2.9)*x*x*(3-2*x)+(hold.start-2.9)*x*(1-x)**2
 }
 if(t<=hold.end)return hold.instant
 const x=t-hold.end
 return x<2.8?hold.instant+(5-hold.instant)*(x/2.8)**2:5+(x-2.8)*(5-hold.instant)/1.4
}
export function filmPosition(sec){
 if(sec===hold.instant)return hold.start
 let a=0,b=Math.max(12,sec*2+10)
 for(let i=0;i<45;i++){let mid=(a+b)/2;if(filmTime(mid)<sec)a=mid;else b=mid}
 return (a+b)/2
}

export function makeFilm(project,pose,control=false){
 const time=sunFromReference()
 const light={...time,az:time.az+(control?90:0),weather:'clear',wet:5,power:1.03,endLight:false,shake:0}
 for(const shot of project.shots)Object.assign(shot,light)
 project.name=control?'Hang Time / Light control':'Hang Time / Palmetto'
 const {sin,cos,PI,atan2,hypot}=Math
 const keys=[]
 const shots=[[0,'wide'],[24,'break'],[58,'pass'],[84,'lob'],[114,'orbit'],[300,'dunk'],[323,'landing']]
 const interpolate=(p,q,u)=>p.map((x,i)=>x+(q[i]-x)*u)
 function frame(n,mode,u){
  const seconds=n/30,t=n/359,at=filmTime(seconds)
  const {people:[,blue,purple],ball}=attackAt(project.blocking,at,locate)
  const [px,pz]=purple.p,[bx,bz]=blue.p
  const look=([x,y,z],[X,Y,Z],lens,roll=0,fstop=5.6)=>{
   let d=hypot(X-x,Z-z)
   return {...pose(t,x,y,z,atan2(X-x,z-Z)/rad,atan2(Y-y,d)/rad,lens,roll),focus:hypot(d,Y-y),fstop}
  }
  const s=(a,b)=>T.MathUtils.smoothstep(at,a,b)
  if(mode==='wide'){
   const l=wideLens
   return {...pose(t,l.x-.72*u,l.y-.11*u,l.z-1.2*u,l.yaw+.88*u,l.pitch-2.01*u,l.mm),focus:11,fstop:11}
  }
  if(mode==='break')return look([px+2.34,.27+.55*u,pz-3.08+2.49*u],[px,.91,pz-.46],27-7*u,-5+9*u,3.8)
  if(mode==='pass')return look([5.14-.5*u,.78+.39*u,-8.7-1.38*u],[px,.92+purple.jump+.63*s(2.41,2.78),pz-.35],24+1.1*u,3-5*u)
  if(mode==='lob')return look([-5.04+2.2*u,.71+.54*u,-13.68-.61*u],interpolate([.73,1.94,-10.77],[-.22,2.03,-11.83],u),21-3*u,-2+4*u)
  if(mode==='orbit'){
   // The camera travels 360 degrees while the players and the ball hold one pose.
   const r=T.MathUtils.smoothstep(seconds,hold.start,hold.end)
   const a=(-8-360*(r===1?0:r))*rad,back=(1-cos(a))*.5,arc=Math.max(0,back-.17)/.83
   const rise=6.1*arc**2+1.45*Math.max(0,sin(a))**2
   const pull=.58*(1-s(3.59,hold.instant))+.58*s(hold.instant,3.93)
   const radius=3.87+pull-1.7*arc**2
   const target=[bx*.6,1.33+blue.jump,bz-.12]
   return look([target[0]+sin(a)*radius,1.37+rise,target[2]+cos(a)*radius],target,23+4*arc,r===1?0:3*sin(2*PI*r),6)
  }
  if(mode==='dunk')return look([-2.45+.52*u,4.35+.37*u,-10.91+.4*u],[ball.x*.43,2.86-.57*u,-12.39],30-6*u,-4+6*u,5)
  return look([2.72+.46*u,1.16-.65*u,-15.99],interpolate([-.08,1.99,-12.44],[.3,1.01,-13.02],s(4.09,4.63)),22-3*u,-1+2*u)
 }
 for(let [i,[first,mode]] of shots.entries()){
  const last=(shots[i+1]?.[0]??360)-1
  for(let n=first;n<=last;n++){
   if(n!==last && (n-first)%(mode==='orbit'?3:5)!==0)continue
   let key=frame(n,mode,(n-first)/(last-first))
   if(i&&n===first)key.cut=true
   keys.push(key)
  }
 }
 project.shots[0]={...project.shots[0],name:control?'Light control':'Hang Time',short:'Film',keys,duration:12,film:true}
}
