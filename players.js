import {clayHuman,palette} from './clay-human.js'
import * as T from 'three'
const {PI,sin,abs,max,min,sqrt}=Math
const V=(...a)=>new T.Vector3(...a)
const S=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const pulse=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t))
const ballGap=.174
function joint(a,b,pole,size){
 let axis=b.clone().sub(a),d=axis.length()
 axis.normalize()
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 return a.clone().lerp(b,.5).addScaledVector(pole,sqrt(max(.0002,size*size-d*d*.25)))
}
export function player(parent,i){
 const {root:p,trunk,head:skull,sides:pairs}=clayHuman(parent,{color:palette[i]})
 const shade=new T.Mesh(new T.CircleGeometry(.29,32),new T.MeshBasicMaterial({color:0x341429,depthWrite:false,transparent:true,opacity:.13}))
 p.add(shade)
 shade.rotation.x=-PI/2;shade.castShadow=false
 return s=>{
  p.visible=!!s;if(!s)return
  let {t,target,feet}=s.attack
  p.position.set(s.p[0],s.jump,s.p[1]);p.rotation.y=-s.face
  shade.position.y=.003-s.jump;shade.material.opacity=.14/(1+s.jump*5)
  let sway=sin(PI*t/.258)*.028*s.moving
  trunk.scale.y=i===1?1.1:1
  let hip=(i===1?.963:.918)-s.crouch+.018*abs(sway/.028)*(1-S(0,.1,s.jump))
  trunk.position.y=hip;trunk.rotation.x=-Math.atan2(s.lean,.5)
  trunk.rotation.z=i===2?.139*pulse(.62,.86,.89,1.2,t)-.175*pulse(.96,1.31,1.43,1.82,t):sway
  skull.rotation.x=-trunk.rotation.x*.83+.46*pulse(2.47,3.35,4.02,4.59,t)
  skull.rotation.y=i===1?-.46*pulse(1.95,2.7,3.39,3.83,t):i===2?.18*pulse(2.14,2.54,3.58,4.33,t):0
  for(const [j,o] of pairs.entries()){
   const {k}=o,foot=feet[j]
   const pelvis=V(.105*k,hip,0)
   const knee=joint(pelvis,foot,V(k*.158,0,-1),i===1?.464:.442)
   o.knee.position.copy(knee)
   o.leg(pelvis,knee,foot,-s.jump)
   o.sole.position.copy(foot)
   o.sole.rotation.x=-min(1,abs(foot.y-.072)*5)*(.5+.48*S(-.2,.4,foot.z))
   const shoulder=V(k*.209,.479*trunk.scale.y+(i===1&&k===1?.05*pulse(3.3,3.67,4.06,4.37,t):0),0).applyQuaternion(trunk.quaternion).add(trunk.position)
   o.shoulder.position.copy(shoulder)
   let palm=V(k*.278,hip+.248+.345*max(0,foot.z),-.313-.76*foot.z-s.lean)
   let pole=V(k*.36,-1,.77)
   if(i===2){
    const swap=S(.75,1.1,t)
    let control=k===1?swap:1-swap
    const bounce=V(target.x,.815+.292*target.y,target.z+.078)
    bounce.y=max(target.y+.161,bounce.y-.165*S(.85,1.1,t))
    bounce.x=k*Math.max(.17,k*bounce.x)
    palm.lerp(bounce,control*(1-S(2.36,2.43,t))*(1-S(2.42,2.45,t)))
    const feed=target.clone().add(V(k*.115,-.072,.086))
    if(k===1)feed.copy(target).add(V(.047+.15*pulse(2.31,2.38,2.38,2.422,t),-.115,.107))
    if(t>=2.3&&t<=2.84)palm.lerp(feed,S(2.30,2.425,t))
    if(t>2.84){
     const end=k>0?V(.255,1.875,-.443):V(.093,1.918,-.464)
     end.lerp(V(.355*k,k>0?2.02:1.54,-.412),S(2.84,3.02,t))
     palm.lerp(end,1-S(3.07,3.54,t))
    }
    if(t<2.3)palm.lerp(V(.495*k,1.16,-.33),pulse(.43,.74,1.42,1.86,t)*(1-control))
   }else if(i===0){
    palm.lerp(V(k*.792,1.135,-.139),1-S(1.56,2.04,t))
    palm.lerp(V(k*.286,k<0?.86:1.22,k<0?-.794:-.412),pulse(.66,.948,1.04,1.43,t))
    palm.lerp(k<0?V(-.324,2.145,-.22):V(.63,1.688,-.42),pulse(3.22,3.75,3.965,4.36,t))
   }else if(k===1){
    let catchPose=V(.356,2.024,-.306)
    let grip=target.clone().add(V(.048,.018,.153))
    grip.lerp(target.clone().add(V(-.013,.054,.158)),S(3.715,3.95,t))
    grip.sub(target).setLength(ballGap).add(target)
    if(t>=3.55&&t<=3.973)catchPose.lerp(grip,S(3.55,3.7,t))
    if(t>3.973)catchPose.copy(V(.33962,2.20211,-.26536)).lerp(V(.055,2.168,-.137),S(3.973,4.061,t)).lerp(V(-.012,1.818,-.186),S(4.061,4.182,t))
    palm.lerp(catchPose,pulse(3.11,3.62,4.121,4.471,t))
   }else{
    palm.lerp(V(-.656,1.185,.203),pulse(3.16,3.58,4.01,4.44,t))
   }
   const delta=palm.clone().sub(shoulder),len=delta.length()
   const reach=i===1?.855:.792
   if(len>reach)palm.copy(shoulder).addScaledVector(delta,reach/len)
   if(palm.distanceTo(target)<ballGap)palm.sub(target).setLength(ballGap).add(target)
   const elbow=joint(shoulder,palm,pole,i===1?.426:.395)
   o.elbow.position.copy(elbow);o.hand.position.copy(palm)
   o.arm(shoulder,elbow,palm)
  }
 }
}
