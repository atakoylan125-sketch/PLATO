import {attackAt,speedRamp} from './attack.js'
import {locate} from './blocking.js'
// Build editable, shot-local camera keys. Cuts have independent tangents at both ends.
export function makeViews(project,pose){
 const q=project.shots[0],b=project.blocking
 const {atan2,hypot,PI}=Math
 const key=(time,pt,goal,mm,roll=0,fstop=7)=>{
  const [x,y,z]=pt,[X,Y,Z]=goal,d=hypot(x-X,z-Z)
  return {...pose(time,x,y,z,atan2(X-x,z-Z)*180/PI,atan2(Y-y,d)*180/PI,mm,roll),focus:hypot(d,y-Y),fstop}
 }
 const track=sec=>attackAt(b,sec,locate)
 function angle(mode,sec,t){
  let {people:[a,m,c],ball}=track(sec),[x,z]=c.p,[bx,bz]=m.p
  let clamp=v=>Math.min(1,Math.max(0,v)),s=(a,b)=>{let f=clamp((sec-a)/(b-a));return f*f*(3-2*f)}
  let lerp=(p,q,u)=>p.map((x,i)=>x+(q[i]-x)*u)
  const hero=[bx,1.11+m.jump,bz-.17]
  let lead=[x-.1,1.01+c.jump,z-.47]
  let basket=[0,2.37,-12.31]
  if(mode==='low')return key(t,[x+1.47,.3+.46*s(0,1),z-2.94], [x,.85,z-.18],32,-4+7*s(0,1),4)
  if(mode==='side')return key(t,[5.9-.24*sec,.75+.17*sec,-3.1-1.76*sec],[x*.92,.946,z-.47],24,4-8*s(1,2.27))
  if(mode==='feed')return key(t,[4.43,1.15,-10.92-.29*sec],lerp([x,1.28,z-.28],[ball.x,ball.y-.19,ball.z],s(2.62,3.19)),32-7*s(2.52,3.29),-3)
  if(mode==='iso')return key(t,[-1.8,1.49+.25*s(3.17,3.95),-9.2-.17*s(3.42,4.02)],lerp([ball.x,ball.y-.45,ball.z],[bx*.61,2.66,-12.36],s(3.27,3.79)),29-3*s(3.34,3.9),2)
  if(mode==='rim'){
   let u=s(2.95,4.95)
   return key(t,[-3.24+1.1*u,4.01+.45*u,-12.94+2.96*u],lerp(lead,lerp([bx,1.9+m.jump,bz-.17],basket,s(3.63,4.32)),s(2.53,3.36)),23+9*s(3.38,3.87)-10*s(4.1,4.68),4-9*u)
  }
  if(mode==='wide')return key(t,[8.82,5.88,-5.52-.89*sec],lerp([-.74,1.12,-3.08],[.05,1.63,-11.53],s(-.48,4.55)),17+3*s(2.3,4.7))
  if(mode==='end')return key(t,[2.85+.32*s(4.03,5),1.17-.48*s(4.1,4.89),-15.87],lerp([-.13,2.04,-12.49],[.22,1.14,-13.07],s(4.1,4.61)),22-3*s(4.13,4.68),-2)
  if(mode==='base'){
   return key(t,[-3.41-.99*s(2.2,4.87),.84+.34*s(3.5,4.7),-14.22],lerp([.23,1.34,z-.66],lerp([-.27,2.06,-11.84],[.18,1.52,-12.49],s(4,4.62)),s(2.19,3.62)),32-11*s(1.6,3.68)+2*s(4.09,4.86),1)
  }
  let aim=lerp(lead,[ball.x,ball.y-.55,ball.z],s(2.62,3.23))
  aim=lerp(aim,hero,s(3.23,3.64))
  aim=lerp(aim,[.04,2.11,-12.24],s(3.61,3.95))
  aim=lerp(aim,[.15,1.29,-12.74],s(4.08,4.78))
  return key(t,[4.4+2.36*s(.5,3.1)-1.43*s(3.4,5),1.31-.63*s(0,1.26)+1.23*s(1.31,3.65),-.85-2.29*sec],aim,31-8*s(1.27,2.94)+4*s(3.53,4.9),1-4*s(.38,1.42)+5*s(1.58,3.44))
 }
 const plans=[['Kurgu','Hızlı hücum','edit'],['Takip','Yandan takip','follow'],['Genel','Tüm saha','wide'],['Dip','Dip çizgi','base'],['Çember','Çember üstü','rim']]
 project.shots=plans.map(([short,name,mode])=>{
  let keys=[],edit=mode==='edit',duration=edit?7:5,frames=30*duration
  if(edit){
   let cuts=[[0,'low'],[28,'side'],[67,'feed'],[96,'base'],[127,'iso'],[157,'rim'],[184,'end']]
   for(let [j,[f,a]]of cuts.entries()){
    let to=(cuts[j+1]?.[0]??frames)-1
    for(let n=f;n<=to;n++){
     if(n!==to&&(n-f)%6!==0)continue
     let point=angle(a,speedRamp(n/30),n/(frames-1))
     if(j&&n===f)point.cut=true
     keys.push(point)
    }
   }
  }else{
   for(let n=0;n<frames;n++)if(n%8===0||n===frames-1)keys.push(angle(mode,n/30,n/(frames-1)))
  }
  return {...q,short,name,keys,edit,duration,offset:0,rate:1,hour:17.51,wet:8,az:-56,power:1.04,shake:2,weather:'clear',fps:30,ease:'spline'}
 })
}
