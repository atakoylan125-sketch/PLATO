import {fly as driveState,guard,stepFoot} from './flight.js'
import * as T from 'three'
const {PI,sin,cos,sqrt,abs,max,min}=Math,V=(...a)=>new T.Vector3(...a),up=V(0,1,0),clamp=x=>min(1,max(0,x)),smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const contacts=[.32,.96,1.6]
const rim=3.32, release=2.46,fly=rim-release,g=9.81,vy=(3.05-2.64+.5*g*fly*fly)/fly,fall=vy-g*fly
export const floor=rim+(fall+sqrt(fall*fall+2*g*2.93))/g
export function state(t){
 let r=min(t,2),step=r/.32,run=1-smooth(1.73,2.04,t),jump=max(0,1-((t-2.49)/.298)**2)*.434
 let z=-.74-4*r-.44*smooth(2.14,2.78,t),x=-.54+.56*smooth(0,1.95,t)+.09*sin(PI*step)*run
 let hip=1.015-.083*run-.068*abs(sin(step*PI))*run-.224*sin(PI*smooth(1.89,2.29,t))-.18*sin(PI*smooth(2.76,3.16,t))+jump
 let body=V(x,hip,z),ball
 if(t<=1.92){
 let u=t%.64-.32,h=.12+4.78*abs(u)-4.905*u*u
 ball=V(x+.435,h,z-.43-.107*cos(step*PI))
 }else if(t<release){
 let a=smooth(1.92,2.22,t),b=smooth(2.16,release,t)
 ball=V(x+.435-.257*a,1.147+.228*a+1.265*b,z-.537+.18*a-.187*b)
 }else if(t<rim){
 let a=t-release
 ball=V(.198*(1-a/fly),2.64+vy*a-.5*g*a*a,-9.504+(-12.74+9.504)*a/fly)
 }else if(t<floor){
 let a=t-rim
 ball=V(0,3.05+fall*a-.5*g*a*a,-12.74-.46*a)
 }else{
 let a=t-floor,v=4.64
 while(a>2*v/g&&v>.08){a-=2*v/g;v*=.66}
 ball=V(.29*(t-floor),.12+max(0,v*a-.5*g*a*a),-12.74-.46*(floor-rim)-.64*(t-floor))
 }
 return {body,ball,step,run,jump,z,x,hip}
}
export function player(parent,id=0){
 const black='#171922',white=id===1?'#9d2b24':id===2?'#163951':'#fdf4da',skin=id===1?'#ba754b':id===2?'#613529':'#86482c',shorts=id===1?'#512329':id===2?'#132334':'#212c38',stripe=id?'#f0d69b':'#ce4329',hair='#191619',shoe='#e4ded1',ballC='#d35320'
 let athlete=new T.Group;parent.add(athlete)
 const trim=id?'#ffdf9d':shorts
 const material=new Map
 function part(parent,geo,c,x=0,y=0,z=0){
 let m=material.get(c)
 if(!m){m=typeof c==='string'?new T.MeshStandardMaterial({color:c,roughness:.8}):c;material.set(c,m)}
 let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=false;parent.add(o);return o
 }
 function ell(p,x,y,z,w,h,d,c){let o=part(p,new T.SphereGeometry(1,20,14),c,x,y,z);o.scale.set(w,h,d);return o}
 function ring(p,x,y,z,r,w,c){return part(p,new T.TorusGeometry(r,w,8,42),c,x,y,z)}
 function group(p){let g=new T.Group;p.add(g);return g}
 function form(p,c,levels,pleat=0){
 let pts=[],idx=[],N=56
 levels.forEach(([y,w,d,z=0],j)=>{
 for(let i=0;i<N;i++){let a=i/N*2*PI,f=1+pleat*sin(9*a+y*12)*cos(a*3+y*2),q=j*N+i,k=j*N+(i+1)%N
 pts.push(sin(a)*w*f,y,z+cos(a)*d*f);if(j)idx.push(q-N,k-N,q,k-N,k,q)}
 })
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return part(p,g,c)
 }
 function segment(c,r1,r2){
 let o=part(athlete,new T.CylinderGeometry(r2,r1,1,18),c)
 return (a,b)=>{let d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize())}
 }
 function contact(group){
 let m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alpha:{value:1}},vertexShader:'varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 t; uniform float alpha;void main(){vec2 v=(t-.5)*2.;float a=exp(-dot(v,v)*4.5)*alpha;gl_FragColor=vec4(.012,.017,.023,a);}'})
 let o=new T.Mesh(new T.PlaneGeometry(1,1),m);group.add(o);o.rotation.x=-PI/2
 return (x,z,w,d,alpha)=>{o.position.set(x,.004,z);o.scale.set(w,d,1);m.uniforms.alpha.value=alpha}
 }
 let ballShade=contact(parent),bodyShade=contact(athlete)
 let torso=group(athlete)
 form(torso,white,[[.015,.153,.104],[.049,.177,.122],[.061,.185,.132],[.066,.206,.149],[.078,.211,.153],[.093,.206,.145],[.15,.179,.124],[.32,.219,.145],[.44,.228,.139],[.51,.2,.106],[.555,.109,.081],[.56,.058,.056]],.046)
 for(let k of [-1,1]){
 ell(torso,.176*k,.431,0,.069,.094,.096,skin)
 let cut=ring(torso,k*.174,.436,0,.102,.012,trim);cut.rotation.y=PI/2;cut.scale.set(1.14,1.06,1)
 }
 ring(torso,0,.544,0,.099,.013,trim).rotation.x=PI/2
 form(torso,shorts,[[-.177,.17,.131],[-.145,.197,.142],[-.066,.221,.154],[-.01,.228,.159],[.027,.209,.148],[.057,.2,.144],[.061,.198,.144],[.063,.174,.122]],.016)
 let badge=document.createElement('canvas');badge.width=badge.height=256
 let c=badge.getContext('2d');c.fillStyle=id?'#ffdfa5':'#17324a';c.font='900 173px Arial';c.textBaseline='middle';c.textAlign='center';c.fillText(['04','12','07'][id],128,159,234);c.font='bold 29px Arial';c.fillText('P A C I F I C',128,35)
 let map=new T.CanvasTexture(badge);map.colorSpace=T.SRGBColorSpace
 let num=part(torso,new T.PlaneGeometry(.284,.264),new T.MeshStandardMaterial({map,transparent:true,alphaTest:.36}),0,.316,.148)
 let front=part(torso,new T.PlaneGeometry(.212,.206),num.material,0,.319,-.146);front.rotation.y=PI
 let head=group(athlete)
 ell(head,0,-.135,.01,.071,.14,.069,skin)
 form(head,skin,[[-.133,.009,.02,-.074],[-.124,.052,.055,-.055],[-.105,.068,.079,-.033],[-.08,.079,.088,-.025],[-.051,.086,.095,-.018],[-.029,.091,.103,-.009],[-.01,.093,.105,-.005],[.015,.094,.111,-.002],[.052,.094,.111],[.084,.085,.096],[.117,.04,.04],[.12,.001,.001]])
 let fade=id===1?'#381f14':'#21181a'
 ell(head,0,.066,.014,.105,.09,.124,hair)
 ell(head,0,.005,.064,.096,.093,.063,fade)
 form(head,skin,[[-.062,.009,.011,-.115],[-.054,.019,.019,-.117],[-.044,.015,.017,-.117],[-.031,.012,.015,-.11],[.01,.007,.012,-.104]])
 ell(head,0,-.086,-.112,.032,.007,.005,'#723626')
 ell(head,0,-.08,-.112,.031,.004,.004,'#522322')
 ell(head,0,-.082,-.116,.026,.0016,.001,'#30161b')
 let eyes=[]
 for(let k of [-1,1]){
 ell(head,.013*k,-.054,-.127,.005,.002,.002,'#46251b')
 let orbit=group(head);orbit.position.set(k*.038,-.012,-.1025);orbit.rotation.y=-k*.39
 let eye=group(orbit);eyes.push(eye)
 ell(eye,0,0,0,.0195,.007,.004,'#dfceb9')
 ell(eye,-k*.001,.001,-.003,.007,.007,.002,'#39251c')
 ell(eye,-k*.001,.001,-.0045,.0048,.005,.001,'#170f0f')
 ell(eye,-.002,.003,-.0054,.0013,.0013,.0006,'#fff6c8')
 ell(eye,0,.006,-.002,.02,.002,.002,fade).rotation.z=k*.09
 ell(orbit,0,.015,-.002,.03,.0055,.004,hair).rotation.z=k*.22
 ell(orbit,0,-.01,0,.023,.004,.003,skin)
 ell(head,.093*k,-.01,-.015,.015,.034,.022,skin)
 ell(head,.092*k,.012,-.046,.008,.04,.024,fade)
 }
 for(let i=0;i<(id===2?16:120);i++){let v=(i+.25)/120,a=i*2.4,r=Math.sqrt(1-v*v)
 ell(head,.095*r*sin(a),.065+v*.093,.013+.106*r*cos(a),.018,.021,.019,hair)}
 let tape=form(head,id?'#edc684':'#202731',[[.031,.108,.121],[.032,.11,.126],[.056,.111,.128],[.058,.106,.121]])
 let patch=ell(head,.016,.043,-.126,.013,.004,.0015,'#ff7840')
 const limbs=[-1,1].map(k=>{
 let imprint=contact(athlete),thigh=segment(skin,.092,.066),short=segment(shorts,.117,.115),band=segment(stripe,.116,.116),edge=segment(white,.116,.114),knee=ell(athlete,0,0,0,.069,.075,.074,skin),calf=segment(skin,.064,.039),sock=segment(white,.056,.046),line=segment(shorts,.055,.055),muscle=ell(athlete,0,0,0,.067,.14,.069,skin)
 let foot=group(athlete)
 ell(foot,0,-.055,-.048,.067,.059,.158,shoe);ell(foot,0,-.014,.002,.061,.076,.09,white)
 ell(foot,0,-.087,-.049,.069,.027,.168,shorts)
 for(let i=0;i<4;i++)ell(foot,0,-.003-i*.006,-.049-i*.019,.044,.006,.007,white)
 let upper=form(athlete,skin,[[-.077,.004,.005],[-.063,.051,.056],[-.038,.073,.074],[.006,.082,.083],[.046,.079,.08],[.085,.072,.073],[.122,.067,.069],[.169,.065,.072],[.216,.059,.066],[.269,.049,.054],[.322,.047,.046]]),flexor=ell(athlete,0,0,0,.056,.128,.053,skin),elbow=ell(athlete,0,0,0,.054,.052,.052,skin),forearm=segment(skin,.053,.032),wrist=segment(k>0?white:black,.039,.04),hand=group(athlete)
 ell(hand,0,.045,0,.044,.065,.024,skin)
 for(let i=0;i<4;i++)ell(hand,(i-1.5)*.021,.12,0,.01,.051-.006*abs(i-1.2),.011,skin).rotation.z=(1.5-i)*.116
 ell(hand,-k*.04,.072,-.01,.016,.044,.014,skin).rotation.z=k*.6
 return (t,s)=>{
 let {step,run,jump,body,x,z,hip,ball}=s
 let phase=(step+(k>0?0:1))%2
 let swing=smooth(.72,2,phase),dz=(phase-.46-swing*2)*1.28*run
 let ankle=V(x+k*.144,.114+jump+.41*sin(swing*PI)*run,z+dz+.062*k)
 let shoePose=s.flight?stepFoot(s,id,k):null
 if(shoePose)ankle=shoePose.ankle
 imprint(ankle.x,ankle.z-.049,.46,.68,.87*Math.exp(-8*(ankle.y-.114)))
 let pelvis=V(k*.106,0,0).applyAxisAngle(up,s.yaw||0).add(body)
 let axis=ankle.clone().sub(pelvis)
 // Keep the thigh and shin at the same length. Any reach correction happens
 // on the lifted leg, before the IK solve, leaving stance anchors fixed.
 if(shoePose&&axis.length()>.942&&shoePose.lift>.009){
  ankle.copy(axis.setLength(.942)).add(pelvis)
 }
 let mid=pelvis.clone().lerp(ankle,.5)
 let bend=V(k*(id?.31:.095),0,-1).applyAxisAngle(up,shoePose?shoePose.yaw:0).projectOnPlane(axis).normalize().multiplyScalar(sqrt(max(.00045,(s.flight?.472:.465)**2-axis.lengthSq()*.25)))
 mid.add(bend);thigh(pelvis,mid);knee.position.copy(mid);calf(mid,ankle)
 let A=f=>pelvis.clone().lerp(mid,f),D=f=>ankle.clone().lerp(mid,f)
 short(A(.13),A(.72));band(A(.65),A(.69));edge(A(.704),A(.724))
 muscle.position.copy(D(.68));muscle.quaternion.setFromUnitVectors(up,mid.clone().sub(ankle).normalize())
 sock(ankle,D(.465));line(D(.383),D(.43));foot.position.copy(ankle);foot.rotation.x=-.82*sin(swing*PI)*run-.3*jump
 if(shoePose)foot.rotation.set(shoePose.pitch,shoePose.yaw,0,'YXZ')
 else foot.rotation.y=0
 let sh=V(k*.209,.439+(s.flight&&!id&&k>0?.083*jump:0),0).applyEuler(torso.rotation).add(body)
 
 let gather=smooth(1.71,2.1,t),finish=smooth(2.42,2.66,t),drop=smooth(2.84,3.6,t)
 let idle=sh.clone().add(V(k*.135,-.581,-.089))
 let target=sh.clone().add(V(k*.15,-.37,-.31-.23*sin(PI*step)))
 if(k>0){
 let d=abs(t%.64-.32)
 target=V(ball.x,min(sh.y-.09,1.01+.306*smooth(.045,.315,d)),ball.z+.082)
 }
 let cradle=ball.clone().add(V(k*.105,-.028,.112))
 if(k>0)cradle.add(V(-.09,-.08,0))
 target.lerp(cradle,gather)
 let follow=sh.clone().add(V(k*.059,k>0?.53:.32,-.325))
 target.lerp(follow,finish).lerp(idle,drop)
 let point
 if(s.flight){
 let u=s.u
 if(id){
 let ext=(k===(id===1?1:-1))?.09*s.reach:0
 target=sh.clone().add(V(k*(.46+ext),.08+.13*cos(u*6+k)+ext,-.26-.09*sin(u*6)).applyAxisAngle(up,s.yaw))
 point=target.clone().sub(sh)
 }else{
 let reach=V(k*.15,-.25+.17*k*cos(step*PI),-.232+.306*k*sin(step*PI)).add(sh)
 let control=ball.clone().add(V(k*.145,-.039,.111))
 let tap=ball.clone().add(V(k*.021,.175,.058))
 tap.y=max(tap.y,sh.y-.435)
 let cross=smooth(.56,1.1,u)-smooth(1.72,2.26,u)
 let handling=(k===1?1-cross:cross)
 let drive=smooth(-.36,-.05,u)*(1-smooth(2.32,2.58,u))
 let grip=control.clone().lerp(reach,drive).lerp(tap,drive*handling)
 if(k===1&&u>=2.32&&u<2.58){
 let a=smooth(2.32,2.58,u),n=V(.021,.175,.058).lerp(V(.145,-.039,.111),a).setLength(.187)
 grip.copy(ball).add(n)
 }
 let high=smooth(2.68,3.17,u)
 let swingArm=sh.clone().add(V(-.368,-.33,.273))
 let angle=-.94+1.41*smooth(2.81,3.34,u)
 let palm=ball.clone().add(V(.034,.141*sin(angle)-.057*cos(angle),.141*cos(angle)+.057*sin(angle)))
 let rim=V(-.115,3.178,-12.52)
 palm.lerp(rim,smooth(3.33,3.41,u))
 let retreat=sh.clone().add(V(k*.096,-.578,-.122))
 let left=sh.clone().add(V(-.33,-.20,-.32))
 target=grip.lerp(k===1?palm:swingArm,k===1?smooth(2.63,2.94,u):smooth(2.6,3.04,u))
 if(k===1&&u>2.63&&u<2.94){
 let delta=target.clone().sub(ball)
 target.copy(ball).add(delta.setLength(.186-.026*smooth(2.63,2.94,u)))
 }
 if(k===-1)target.lerp(left,smooth(3.36,3.71,u))
 target.lerp(retreat,smooth(3.42,3.88,u))
 point=V(-k*.25,.78,-.40).lerp(V(.08,-.4,-1),drive*handling)
 point.lerp(reach.clone().sub(sh).normalize(),drive*(1-handling))
 point.lerp(k===1?V(-.24,.48,-1):V(-.62,-.35,.45),high)
 if(k===1){
 point.lerp(V(-.22,cos(angle),-sin(angle)),smooth(2.63,2.94,u))
 point.lerp(V(-.03,-.63,-.79),smooth(3.328,3.412,u))
 }
 point.lerp(V(k*.13,-1,-.06),smooth(3.45,3.93,u))
 }
 }
 let v=target.clone().sub(sh).clampLength(.19,s.flight?.671:.622)
 let wr=sh.clone().add(v)
 let b=V(k*.21,-1,.33).projectOnPlane(v).normalize().multiplyScalar(sqrt(max(.0001,.319**2-v.lengthSq()/4)))
 if(s.flight&&id)b.copy(V(k*.21,-1,.33).applyAxisAngle(up,s.yaw).projectOnPlane(v).normalize().multiplyScalar(sqrt(max(.0001,.319**2-v.lengthSq()/4))))
 let e=sh.clone().lerp(wr,.5).add(b)
 upper.scale.y=max(1,v.length()/.637);upper.position.copy(sh);upper.quaternion.setFromUnitVectors(up,e.clone().sub(sh).normalize())
 flexor.position.copy(e).lerp(wr,.33);flexor.quaternion.setFromUnitVectors(up,wr.clone().sub(e).normalize())
 elbow.position.copy(e);forearm(e,wr);wrist(e.clone().lerp(wr,.77),e.clone().lerp(wr,.938))
 hand.position.copy(wr)
 let pointing=V(0,-.31,-1).lerp(V(0,.95,-.4),gather).lerp(V(0,-.46,-1),finish).lerp(V(0,-1,-.12),drop)
 hand.quaternion.setFromUnitVectors(up,(point||pointing).normalize())
 }
 })
 let ball=group(parent),orange=ell(ball,0,0,0,.12,.12,.12,ballC)
 for(let j of [0,1,2]){let o=ring(ball,0,0,0,.1192,.0027,black);o.rotation.set(j===1?PI/2:0,j===2?PI/2:0,0)}
 for(let k of [-1,1])ring(ball,k*.078,0,0,.0909,.0022,black).rotation.y=PI/2
 return (t,settings)=>{
 athlete.visible=settings.actor!==false;ball.visible=settings.ball!==false
 let s=settings.flight?(id?guard(t,id):driveState(t)):state(t)
 s.flight=!!settings.flight
 if(id)ball.visible=false
 let blink=1-.94*sin(PI*smooth(1.11,1.29,t))
 for(let eye of eyes)eye.scale.y=blink
 let h=s.ball.y-.12;ballShade(s.ball.x,s.ball.z,.44+h*.46,.44+h*.46,ball.visible?.84*Math.exp(-3.5*h):0)
 bodyShade(s.x,s.z,1.65,1.75,.26*Math.exp(-3*s.jump))
 torso.position.copy(s.body);torso.rotation.x=-.34*s.run-.12*(1-s.run)+.16*s.jump;torso.rotation.y=sin(s.step*PI)*.19*s.run
 torso.rotation.z=0
 if(s.flight){
 torso.rotation.x=id?-.24:-.10-.23*s.run+.087*s.jump-.32*sin(PI*smooth(3.66,4.29,s.u))-.13*sin(PI*smooth(2.5,2.87,s.u))
 torso.rotation.z=id?0:.048*cos(PI*s.step)*s.run+.091*sin(PI*smooth(3.1,3.86,s.u))
 torso.rotation.y=id?s.yaw:-sin(s.step*PI+.28)*.135*s.run+.32*s.jump+.28*smooth(3.48,3.85,s.u)
 }
 head.position.copy(V(0,.721,-.044).applyEuler(torso.rotation).add(s.body));head.rotation.x=.13+.22*s.jump
 head.rotation.y=id?s.yaw:s.flight?-.032+.047*sin(PI*s.step)*s.run-.97*smooth(3.55,4.45,s.u):0
 if(s.flight)head.rotation.x=id?.06:.045+.12*s.run+.19*s.jump-.21*smooth(3.77,4.23,s.u)
 ball.position.copy(s.ball);ball.rotation.x=-9*t+15*max(0,t-release);ball.rotation.y=.42*t
 if(s.flight){ball.rotation.x=-7*max(0,min(s.u,2.4))+4*max(0,s.u-3.34);ball.rotation.y=.6*s.u}
 for(let f of limbs)f(t,s)
 }
}
