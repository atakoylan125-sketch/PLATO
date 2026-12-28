// Ground contact schedule in world space. Left and right feet alternate.
// During stance the shoe's toe or sole is anchored, never integrated from frame rate.
import {Vector3,MathUtils} from 'three'
const V=(...p)=>new Vector3(...p),S=(a,b,t)=>MathUtils.smoothstep(t,a,b)
const {sin,cos,PI,max,min,hypot}=Math,up=V(0,1,0),mix=MathUtils.lerp
const footY=p=>.087*cos(p)-.049*sin(p)+hypot(.027*cos(p),.168*sin(p))
const plane=(x,z,k,yaw,w=.123)=>V(k*w,0,0).applyAxisAngle(up,yaw).add(V(x,0,z))
function gaitArc(stops,u){
 let i=stops.findIndex(a=>a[0]>u)
 if(i===0)return stops[0][1]
 if(i===-1)return stops.at(-1)[1]
 let [a,x,m=0]=stops[i-1],[b,y,n=0]=stops[i],f=(u-a)/(b-a)
 return mix(x,y,f*f*(3-2*f))+(b-a)*f*(1-f)*(m*(1-f)-n*f)
}
const plant=(t,p,yaw)=>({t,p,yaw})
export function makeFootwork(path,defence){
 let cache={}
 function steps(id,k){
 if(cache[id+'_'+k])return cache[id+'_'+k]
 const anchors=[]
 if(!id){
 anchors.push(plant(k===1?-.35:-.03,V(k*.167,0,k*.14),0))
 for(let j=k===1?0:1;j<10;j+=2){
 let t=.2+.28*j,{x,z}=path(t)
 let yaw=Math.atan2(path(t-.08).x-path(t+.08).x,path(t-.08).z-path(t+.08).z)
 let p=plane(x,z,k,yaw,j===9?.17:.123)
 if(j===9)p.z-=.11
 anchors.push(plant(t,p,yaw+k*(-.045)))
 }
 }else{
 let b=id===1?1:1.55
 for(let j=k===1?-3:-2;j<8;j+=2){
 let t=b+.244*j,q=defence(t,id),stance=.31-.16*S(-.13,.8,t-b)
 anchors.push(plant(t,plane(q.x,q.z,k,q.yaw,stance),q.yaw-k*.14))
 }
 }
 return cache[id+'_'+k]=anchors
 }
 return function footwork(s,id,k){
 let u=s.u,stops=steps(id,k),index=stops.findIndex(q=>q.t>u)
 let a=index===0?stops[0]:index<0?stops.at(-1):stops[index-1],b=index>0?stops[index]:null
 let width=id?.117:.092
 let p=a.p.clone(),yaw=a.yaw,pitch=0,lift=0
 if(b){
 let take=a.t+width,land=b.t-width,r=S(0,1,(u-take)/(land-take))
 let step=MathUtils.clamp((u-take)/(land-take),0,1)
 let power=MathUtils.clamp(a.p.distanceTo(b.p)/(id?1.16:1.96),0,1)
 let sweep=S(.038,.962,step)
 p.lerp(b.p,sweep)
 yaw=mix(yaw,b.yaw,r)
 pitch=power*gaitArc([[-.2,0],[0,-.32,-2],[.24,-1.17],[.56,-.57,2.5],[.88,.09],[1,0]],(u-take)/(land-take))*(id?.36:1)
 lift=power*gaitArc([[0,0],[.27,.34],[.61,.21,-.41],[.82,.13,-.64],[1,0]],step)*(id?.37:1)
 }
 if(!id){
 // Single-foot plant. The free knee drives upward first, then the trailing leg folds.
 if(u>=a.t&&index<0){
 let j=s.jump,lead=k===1
 let take=lead?2.535:2.79
 let begin=lead?2.885:3.075
 let f=S(take,begin,u)
 let airX=s.x+k*(.155+.04*sin(PI*S(2.83,3.76,u)))
 let airZ=s.z+(lead?-.19+.27*S(3.06,3.67,u):.53-.46*S(3.17,3.72,u))
 let reach=lead?.44-.41*S(3.12,3.80,u):.215-.208*S(3.32,3.81,u)
 let downAt=lead?3.85:3.83,q=S(3.49,downAt,u)
 let ground=path(downAt)
 let landing=V(ground.x+k*.191,0,ground.z-k*.112)
 p.lerp(V(airX,0,airZ),f).lerp(landing,q)
 yaw=mix(yaw,-.065*k,f)+.28*S(3.46,3.84,u)
 pitch=gaitArc([[take-.085,0],[take,-.33,-1.9],[begin,lead?-.45:-1.06],[3.34,lead?-.52:-.89],[3.78,-.28],[downAt+.065,0]],u)
 lift=mix(0,reach,f)+j
 if(!lead)lift+=.034*sin(PI*S(2.79,2.92,u))
 if(lead)lift+=.06*(1-S(3.78,3.864,u))*S(3.52,3.78,u)
 // Recovery step after the landing compression.
 if(k===-1){let g=S(4.01,4.37,u);p.lerp(V(-.978,0,-13.48),g);lift+=.111*sin(g*PI);pitch-=.48*sin(g*PI)}
 }
 }
 p.y=footY(pitch)+lift
 return {ankle:p,yaw,pitch,lift}
 }
}
