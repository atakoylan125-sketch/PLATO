import {makeFootwork} from './gait.js'
import {Vector3,MathUtils} from 'three'
const {PI,sin,cos,min,max,atan2,hypot}=Math,V=(...p)=>new Vector3(...p)
const S=(a,b,t)=>MathUtils.smoothstep(t,a,b)
function curve(p,t){
 if(t<=p[0][0])return p[0][1]
 const i=p.findIndex(a=>a[0]>t)
 if(i<0)return p.at(-1)[1]
 let [a,A,d]=p[i-1],[b,B,e]=p[i],h=b-a,r=(t-a)/h
 return A+(B-A)*r*r*(3-2*r)+r*(1-r)*h*(d*(1-r)-e*r)
}
// Film seconds to physical seconds. Slow the flight while retaining gravity.
export const clock=t=>curve([[0,-1.1,.4],[2.54,0,.6],[6.42,2.32,.6],[7.42,2.85,.36],[9.6,3.34,.2],[10.45,3.58,.4],[11,3.83,.52],[12,4.56,.84]],t)
const G=9.81,launch=2.85,apex=3.34,land=3.83,release=3.33
const down=2.8,ground=release+(Math.sqrt(down**2+2*G*(3.34-.12))-down)/G
function at(u){let a=0,b=12;for(let i=0;i<26;i++){let m=(a+b)*.5;if(clock(m)<u)a=m;else b=m}return (a+b)/2}
export const strikes=[.29,.87,1.45,2.03,ground].map(at)
export const shots=[2.2,strikes[0],at(1.45),at(launch),at(apex),at(ground)]
export const hoopStart=at(3.39),hoopEnd=at(3.63)
function path(u){
 const z=curve([[-.21,0,0],[.27,-1.01,-4.08],[2.5,-10.11,-4.08],[2.85,-11.29,-2.3],[3.34,-12.31,-1.56],[3.83,-12.95,-.97],[4.44,-13.36,0]],u)
 const x=curve([[-.12,0,0],[.79,.37,.38],[1.08,.43,-.17],[1.92,-.64,0],[2.47,-.35,.36],[launch,-.252,.23],[apex,-.285,-.43],[3.57,-.438,-.7],[land,-.591,-.56],[4.5,-.83,0]],u) 
 return {x,z}
}
export const stepFoot=makeFootwork(path,defence)
export function fly(t){
 const u=clock(t),step=(u-.2)/.28,run=S(-.16,.28,u)*(1-S(2.51,2.84,u))
 const {x,z}=path(u)
 const sway=.031*run*cos(step*PI)

 const jump=max(0,.5*G*(.49**2-(u-apex)**2))
 let hip=1.017+.005*sin(t*3)
 let stride=.897-.037*cos(step*2*PI)
 let start=curve([[-.21,1.017,0],[-.025,.855,0],[.085,.923,0],[.20,.86,0]],u)
 if(u>-.21&&u<.20)hip=start
 if(u>=.2&&u<2.43)hip=stride
 if(u>=2.43&&u<launch)hip=curve([[2.43,.861,-.16],[2.538,.906,0],[2.715,.741,0],[2.85,1.017,4.72]],u)
 if(u>=launch&&u<=land)hip=1.017+jump
 if(u>land)hip=curve([[land,1.017,-4.8],[3.97,.732,0],[4.24,.928,.3],[4.37,.897,0],[4.6,.976,0]],u)
 const body=V(x+sway,hip,z)
 let ball
 if(u<0){
  let f=S(-.34,0,u)
  ball=V(x+.058+.356*f,1.17+.019*sin(t*3)-.04*f,z-.412-.052*f)
 }else if(u<2.32){
  let a=Math.abs(u%.58-.29),h=.12+4.9*a-G*.5*a*a
  let side=1-2*S(.59,1.16,u)+2*S(1.75,2.32,u)
  ball=V(x+(.414+.146*sin(PI*u/.58)**2)*side,h,z-.464-.59*(1-side*side)-(.078+.30*S(1.17,1.38,u)*(1-S(1.5,1.74,u)))*sin(PI*u/.58)**2)
 }else if(u<release){
  
  let bx=curve([[2.32,.414,0],[2.55,.134,-.18],[2.84,.248,.38],[3.06,.36,0],[3.33,.283,-.16]],u)
  let by=curve([[2.32,.22,0],[2.52,.41,.72],[2.79,.59,.91],[3.08,1.00,1.0],[3.24,1.175,.27],[3.33,1.145,-2.7]],u)
  let bz=curve([[2.32,.464,.28],[2.58,.564,0],[2.9,.618,0],[3.15,.26,-.9],[3.33,.446,1.6]],u)
  ball=V(x+bx,hip+by,z-bz).lerp(V(0,3.34,-12.74),S(3.29,3.33,u)*.98)
 }else if(u<ground){
  let a=u-release
  ball=V(0,3.34-down*a-.5*G*a*a,-12.74+.38*max(0,a-.24))
 }else{
  let a=u-ground,v=5.35
  while(a>2*v/G&&v>.06){a-=2*v/G;v*=.61}
  ball=V(1.08*(u-ground),.12+max(0,v*a-.5*G*a*a),-12.74+.38*(ground-release-.24)+1.9*(u-ground))
 }
 return {t,u,step,run,z,x:body.x,ball,jump,hip,body,yaw:.2*sin(step*PI)*run+.28*S(3.48,3.85,u)}
}
export function guard(t,i){return {...defence(clock(t),i),t}}
function defence(u,i){
 let k=i===1?-1:1,b=i===1?1:1.55,q=u-b
 let lane=S(-.56,.03,q),recover=S(.15,1.72,q)
 let x=k*((i===1?1.35:1.51)+.64*(1-lane)+.65*recover)
 let z=-(i===1?4.58:6.71)-lane*.46-3.04*recover
 let hip=.825+.029*sin(8*u)-.078*sin(PI*lane)+.055*recover
 return {body:V(x,hip,z),x,z,hip,step:q*3.2,run:0,jump:0,ball:V(),u,guard:i,q,yaw:k*(2.76-2.7*S(-.03,.93,q)),reach:sin(PI*S(-.46,.38,q))}
}
// Coordinates for each control point are relative to the moving pelvis in XZ.
// Targets follow independent 3D landmarks. Rotation is authored as a continuous bank.
export function flightKeys(){
 const keys=[]
 function key(time,dx,y,dz,target,lens,roll=0,stop=5.6){
  let f=Math.round(time*48),t=f/48,{x,z}=fly(t),a=V(x+dx,y,z+dz)
  let d=target.clone().sub(a)
  let yaw=atan2(d.x,-d.z)*180/PI
  if(keys.length){let prev=keys.at(-1).yaw; yaw+=360*Math.round((prev-yaw)/360)}
  keys.push({t:f/575,x:a.x,y:a.y,z:a.z,yaw,pitch:atan2(d.y,hypot(d.x,d.z))*180/PI,lens,roll,focus:max(.35,d.length()),fstop:stop})
 }
 for(let f of [0,10,21,32,43,51]){
  let t=f/24,q=S(0,51,f),r=2.96-2.19*q,{x,z,hip}=fly(t)
  key(t,.32*r,1.704,-r-.23,V(x,hip+.664,z-.23),85-61*q,-.8*q,4.5+q*3)
 }
 function track(t,dx,y,dz,h,lens,roll=0,mix=0,aim=-.1,stop=5.6){
  let {x,z,ball}=fly(Math.round(t*48)/48)
  key(t,dx,y,dz,V(x,h,z+aim).lerp(ball,mix),lens,roll,stop)
 }
 track(2.35,.21,1.62,-1.12,1.586,22,-2)
 track(2.59,.52,1.32,-1.28,1.12,19,7,.58)
 track(2.88,.98,.57,-1.14,.8,16,14,.76)
 track(3.04,1.14,.19,-.87,.79,15,6,.87)
 track(3.22,1.33,.174,-.39,.83,15,-4,.80)
 track(3.49,1.57,.36,-.04,1,16,-9,.45)
 track(3.76,1.28,.63,.92,.94,15,-14,.25,-.34)
 track(4.04,.39,.85,1.97,.87,16,-9,.06,-.68)
 track(4.34,-.32,1.03,2.14,.98,17,2,0,-.88)
 track(4.67,-.85,1.29,1.68,1.12,15,11,0,-.84)
 track(5.04,-.88,1.77,.92,1.39,14,14,0,-.76)
 track(5.36,-.5,2.09,.67,1.34,14,8,0,-.76)
 track(5.74,.29,2.42,1.39,1.13,16,-8,0,-1.04)
 track(6.06,1.28,1.78,1.87,1.10,17,-15,.07,-1.04)
 track(6.48,1.68,1.02,1.44,1.13,17,-7,.11,-.78)
 track(6.92,1.52,.43,1.02,1.21,14,0,.13,-.51)
 track(7.23,1.57,.245,.68,1.31,14,6,.15,-.45)
 track(7.46,1.7,.31,.5,1.62,14,14,.24,-.36)
 track(7.87,1.89,.71,.20,1.95,15,44,.23,-.27)
 track(8.29,1.96,1.28,-.21,2.20,15,90,.25,-.18)
 track(8.74,1.88,1.99,-.56,2.37,15,141,.3,-.18)
 track(9.08,1.70,2.59,-.6,2.52,16,184,.38,-.27)
 track(9.4,1.38,3.25,-.34,2.62,16,235,.49,-.25)
 track(9.64,1.21,3.91,.04,2.60,15,292,.68,-.3)
 track(9.92,1.15,3.93,.48,2.54,15,345,.81,-.35)
 track(10.15,1.27,3.34,.87,2.44,15,362,.67,-.3)
 track(10.4,1.58,2.57,1.22,2.15,15,370,.64,-.2)
 track(10.75,1.75,1.22,1.15,1.31,16,364,.68,-.05)
 track(11.04,1.76,.27,1.04,.73,16,355,.8,.06)
 track(11.25,1.8,.18,.78,.72,16,352,.81,.22)
 track(11.57,2.44,.36,1.2,.95,17,356,.58,.36)
 track(575/48,2.93,.61,2.31,1.18,20,360,.31,.23)
 return keys
}

// Synchronous witness camera. Only the camera changes, never the players' clock.
export function sideline(){
 const keys=[]
 for(let frame of [0,60,94,110,125,140,166,200,230,258,280,305,335,360,392,428,470,499,526,553,575]){
  const t=frame/48,{x,z}=path(clock(t))
  const rise=S(6.1,8.25,t)*(1-S(10.25,12,t))
  const lead=.32+.55*S(2,3.8,t)*(1-S(6,9,t))
  const y=1.36+.51*rise,dist=5.95
  keys.push({t:frame/575,x:x+dist,y,z:z-1.35,yaw:-90-Math.atan2(1.35-lead,dist)*180/PI,
   pitch:Math.atan2(.97+.86*rise-y,dist)*180/PI,lens:43-6*S(2,3,t)-13*rise,roll:0,focus:6.04,fstop:3.4})
 }
 return keys
}
