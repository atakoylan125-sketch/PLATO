import {street} from './street.js'
import {grove} from './grove.js'
import {clouds,precipitation,mirror} from './weather.js'
import {hoopStart,hoopEnd} from './flight.js'
import * as T from 'three'

import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {PI,sin,cos}=Math, V=T.Vector3, C=T.Color
import {player} from './athlete.js'
export function town(scene){
let seed=491, rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
let globe=new T.Group;scene.add(globe)
const night=[];let meshes=[[],[]], signs=[], glows=[]
const boxGeo=new T.BoxGeometry().toNonIndexed(),cyGeo=new T.CylinderGeometry(.5,.5,1,16).toNonIndexed()
function add(geo,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
 let g=geo.clone().scale(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
 const glow=c[0]==='!',color=new C(glow?c.slice(1):c),n=g.attributes.position.count,buf=new Float32Array(n*3)
 for(let i=0;i<n;i++)color.toArray(buf,i*3)
 g.setAttribute('color',new T.BufferAttribute(buf,3));meshes[+glow].push(g)
}
const B=(...a)=>add(boxGeo,...a),Y=(...a)=>add(cyGeo,...a)
function round(x,y,z,w,h,d,c,r=.08){add(new RoundedBoxGeometry(w,h,d,2,r),x,y,z,1,1,1,c)}
function path(pts,r,c){
 let curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
 add(new T.TubeGeometry(curve,Math.max(12,pts.length*4),r,6,false).toNonIndexed(),0,0,0,1,1,1,c)
}
const iron='#34383c', black='#161a21', trim='#c0b298',silver='#a3a7a4', glass='#1e3641', rust='#883c2f',red='#ce3622', gold='!#ffb459',lamp='!#ffedbb',ice='!#93f6fb',pink='!#ff4439'
function canvas(w,h,draw){
 let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
function sign(x,y,z,w,h,str,bg,fg,sz=.65,font='Helvetica Neue',lit=true,angle=0){
 let tex=canvas(1024,Math.max(96,Math.round(1024*h/w)),(p,W,H)=>{
 p.fillStyle=bg;p.fillRect(0,0,W,H);p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle'
 p.font='bold '+H*sz+'px "'+font+'", Arial, sans-serif'
 if(lit){p.shadowColor=fg;p.shadowBlur=H*.06}
 p.fillText(str,W/2,H*.535,W*.94)
 })
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 o.position.set(x,y,z);o.rotation.y=angle;globe.add(o);signs.push([o,lit])
}
const TAU=2*PI, steel='#708082', chalk='#f3ebd6', oak='#9a6745', ink='#242b30', orange='#f55b2f'
let root=new T.Group;globe.add(root)
let props=new T.Group;root.add(props)
function batch(parent,shadow=true){
 for(let parts of meshes)if(parts.length){
 let geo=mergeGeometries(parts)
 let mat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78,side:T.DoubleSide})
 if(parts===meshes[1]){mat.emissive.set(0xffb667);mat.color.setScalar(.045);night.push(mat)}
 let o=new T.Mesh(geo,mat);o.castShadow=shadow;o.receiveShadow=true;parent.add(o)
 parts.forEach(g=>g.dispose());parts.length=0
 }
}
let up=new V(0,1,0)
function rod(a,b,r,c,R=r,n=8){
 a=new V(...a);b=new V(...b)
 let v=b.clone().sub(a),p=a.clone().lerp(b,.5)
 let g=new T.CylinderGeometry(R,r,v.length(),n).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize())).toNonIndexed()
 add(g,...p,1,1,1,c)
}
function surf(g,m,x,y,z,group=root){
 let o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;group.add(o);return o
}
const noise=`float H(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}`
let U={wet:{value:0},cover:{value:0},day:{value:0},sun:{value:new V},dusk:{value:.4},time:{value:0}}
const sky=surf(new T.SphereGeometry(610,40,32),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:`
varying vec3 dir;
void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
`+noise+clouds}),0,0,0,globe)
sky.frustumCulled=false
// Hand-painted court at 100 px per metre, hairline crazing and worn chips
const asphalt=canvas(2048,4096,(p,w,h)=>{
 p.scale(100,100);p.translate(10.24,20.48)
 p.fillStyle='#b09c8f';p.fillRect(-11,-21,22,42)
 p.fillStyle='#ae9f99';p.fillRect(-7.62,-14.325,15.24,28.65)
 p.strokeStyle="#fff4ce96";p.fillStyle=chalk;p.lineWidth=.045;p.strokeRect(-7.62,-14.325,15.24,28.65)
 const line=(x,y,u,v)=>{p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()}
 const arc=(x,y,r,a,b)=>{p.beginPath();p.arc(x,y,r,a,b);p.stroke()}
 line(-7.62,0,7.62,0);arc(0,0,1.829,0,TAU)
 for(let i=0;i<2;i++){
 p.fillStyle='#b19f93';p.fillRect(-2.44,-14.325,4.88,5.79)
 p.strokeRect(-2.44,-14.325,4.88,5.79);arc(0,-8.535,1.829,0,PI)
 p.setLineDash([.35,.25]);arc(0,-8.535,1.829,PI,TAU);p.setLineDash([])
 arc(0,-12.74,1.22,0,PI);arc(0,-12.74,7.24,.391,PI-.391)
 for(let j of [-1,1]){
 line(6.696*j,-14.325,6.696*j,-9.98);line(1.22*j,-12.74,1.22*j,-13.14)
 for(let z of [9.02,9.94,10.86,11.78])line(j*2.44,-z,j*2.68,-z)
 }
 p.rotate(PI)
 }
 for(let x of [-5.1,0,5.1]){p.lineWidth=.009;p.strokeStyle='#39201323';line(x,-20,x,20)}
 for(let z=-15;z<=15;z+=5){p.lineWidth=.012;p.strokeStyle='#3920134a';line(-10,z,10,z)}
 for(let i=0;i<3600;i++){
 let x=rand()*20-10,y=rand()*39-20
 p.lineWidth=.03+rand()*.14;p.strokeStyle=rand()>.5?'#74634b0a':'#ffecc413'
 line(x,y,x+rand()*.9,y+rand()*.031)
 }
 for(let j=0;j<56;j++){
 let x=rand()*20-10,y=rand()*39-20
 p.strokeStyle='rgba(40,30,24,.23)';p.lineWidth=.006+rand()*.013
 p.beginPath();p.moveTo(x,y)
 for(let i=0;i<21;i++){x+=rand()*.17-.08;y+=rand()*.095;p.lineTo(x,y)}p.stroke()
 }
 p.resetTransform();let pixels=p.getImageData(0,0,w,h),a=pixels.data
 for(let i=0;i<a.length;i+=4){let n=(rand()-.5)*53+(rand()<.009?-61:0);a[i]+=n;a[i+1]+=n;a[i+2]+=n}
 p.putImageData(pixels,0,0)
})
let mat=new T.MeshStandardMaterial({map:asphalt,roughness:.75})
let plane=new T.PlaneGeometry(20.48,40.96)
for(let i=0;i<4;i++){
 let uv=plane.attributes.uv,pp=plane.attributes.position
 pp.setXY(i,pp.getX(i)*.886,pp.getY(i)*.822)
 uv.setXY(i,.5+(uv.getX(i)-.5)*.886,.5+(uv.getY(i)-.5)*.822)
}
let ground=surf(plane,mat,0,0,0);ground.rotation.x=-PI/2
let reflect=mirror(root,scene,ground,sky,U)
mat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,U)
 s.fragmentShader=noise+'\nuniform float wet;uniform sampler2D ref;uniform mat4 refMatrix;\n'+s.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 vec2 xy=vMapUv*vec2(20.48,40.96);
 float n=N(xy*2.4)*.28+N(xy*9.)*.19+N(xy*36.)*.18+N(xy*.71)*.35;
 float puddle=smoothstep(.53,.61,N(xy*.84)*.65+.35*n+wet*.29-.203)*smoothstep(.28,.86,wet);
 diffuseColor.rgb*= (.865+.69*n)*(1.-.38*wet-.26*puddle);
 `)
 .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(.756+.24*(n-.5)-.383*wet-.207*puddle,.095,.85);`)
 .replace('#include <opaque_fragment>',`
 if(wet>=.3){
 vec4 coord=refMatrix*vec4(xy.x-10.24,0.,20.48-xy.y,1.);
 vec2 st=coord.xy/coord.w*.5+.5;
 vec3 refl=textureLod(ref,st+vec2(n-.5,N(xy*41.)-.5)*vec2(.005,.014)*(1.-.74*puddle),3.2-2.5*puddle).rgb;
 float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight=mix(outgoingLight,refl,smoothstep(.3,1.,wet)*(.11+.29*grazing+.41*puddle));
 }
 #include <opaque_fragment>`)
}
// Diamond weave, open court entrances
let wire=canvas(128,128,(p,w,h)=>{
 p.strokeStyle='#29393c';p.lineWidth=2.4;p.beginPath();p.moveTo(0,0);p.lineTo(w,h);p.moveTo(0,h);p.lineTo(w,0);p.stroke()
})
function fence(x,z,w,h,rot){
 let tex=wire.clone();tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(Math.round(w/.103),Math.round(h/.143));tex.needsUpdate=true
 let o=surf(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,transparent:true,opacity:.56,side:T.DoubleSide,depthWrite:false}),x,h*.5+.065,z);o.rotation.y=rot
 let c=cos(rot),s=sin(rot),at=(i,y)=>[x+c*i,y,z-s*i]
 for(let j=0;j<=Math.round(w/2.5);j++){
 let u=j*w/Math.round(w/2.5)-w/2
 Y(...at(u,h*.5+.08),.039,h+.13,.039,iron);Y(...at(u,h+.16),.096,.071,.096,silver);Y(...at(u,.12),.142,.26,.142,steel)
 }
 for(let y of [.09,h+.042])rod(at(-w/2,y),at(w/2,y),.018,iron)
}
fence(0,-18,19.7,2.12,0)
fence(-4.9,20.6,9.9,2.14,0);fence(8.1,20.6,3.5,2.14,0)
for(let k of [-1,1]){fence(k*9.85,-9.25,17.5,2.12,PI/2);fence(k*9.85,11.1,19,2.12,PI/2)}
batch(root)
// Backboards and knotted nets
let netGroup=new T.Group;root.add(netGroup)
for(let k of [-1,1]){
 let z=12.74*k
 const post='#343337',metal='#393236',edge='#983e21', w=k===1?1.64:2.22,h=k===1?1.254:1.14,y=k===1?3.539:3.56
 const Z=15.154
 Y(0,1.383,k*Z,.147,2.782,.147,post)
 for(let sy of [.095,.34,2.54])Y(0,sy,k*Z,.184,.032,.184,metal)
 let previous=[0,2.774,k*Z]
 for(let j=1;j<=12;j++){
 let t=j*PI/24,q=[0,2.774+.294*sin(t),k*(Z-.294+.294*cos(t))]
 rod(previous,q,.074,post,.074,16);previous=q
 }
 rod(previous,[0,3.068,k*13.22],.074,post,.074,20)
 for(let u of [13.44,14.26,14.62])rod([0,3.068,k*u],[0,3.068,k*(u+.039)],.093,metal,.093,16)
 B(0,3.089,13.257*k,.34,.165,.093,metal)
 B(0,y,k*13.177,w,h,.079,'#e2c299')
 for(let j of [-1,1]){
 for(let face of [1,-1]){
 let d=k*(13.177+face*.046)
 B(j*(w/2-.063),y,d,.051,h-.074,.014,edge)
 B(0,y+(h/2-.064)*j,d,w-.08,.055,.014,edge)
 B(j*(w/2-.006),y,d,.018,h,.021,iron)
 B(0,y+(h/2-.006)*j,d,w,.018,.021,iron)
 }
 B(.294*j,3.278,k*13.11,.041,.459,.026,edge);B(0,3.278+.21*j,k*13.11,.619,.036,.025,edge)
 B(.275*j,y,k*13.238,.032,h-.065,.048,metal)
 B(0,y+j*(h*.5-.1),k*13.237,.57,.032,.045,metal)
 rod([.014*j,3.135,k*14.63],[j*.275,y+h*.5-.094,k*13.24],.017,metal)
 for(let n of [-1,0,1])rod([j*.272,y+n*.399,k*13.27],[j*.272,y+n*.399,k*13.286],.021,iron)
 }
 B(0,3.01,z+.282*k,.207,.106,.233,orange)
 add(new T.TorusGeometry(.2286,.0115,8,60).toNonIndexed(),0,3.05,z,1,1,1,orange,PI/2)
 batch(root)
 for(let j=0;j<12;j++)for(let l of [-1,1]){
 let nodes=[]
 for(let i=0;i<=6;i++){let r=[.223,.211,.181,.153,.135,.131,.139][i],a=(j+l*i*.5)/12*TAU
 nodes.push([r*cos(a),-.07*i,r*sin(a)])}
 for(let i=0;i<6;i++)rod(nodes[i],nodes[i+1],.0034,chalk,.0034,4)
 }
 let net=k<0?netGroup:new T.Group;root.add(net);batch(net);net.position.set(0,3.036,z)
}
// Fan palms, ribbed trunks, split leaflets
function palm(x,z,h){
 let bend=(rand()-.5)*.48,top=new V(x+bend,h,z)
 let a=new V(x,0,z),m=Math.round(h*6.8)
 for(let i=1;i<=m;i++){
 let u=i/m,b=new V(x+bend*u*u,h*u,z)
 let r=.105+.058*(1-u)+.115*Math.exp(-u*21)+.08*u**14
 rod(a.toArray(),b.toArray(),r,rand()<.5?'#786253':'#695444',r*.93,9);a=b
 }
 let vs=[],co=[],shade=new C()
 function tri(p,q,r){vs.push(...p,...q,...r);co.push(...shade,...shade,...shade)}
 for(let j=0;j<32;j++){
 let phi=j*2.4+rand()*.75,b=j/32,L=(2.71+rand()*.65)*(1-.61*b**5),dir=new V(cos(phi),0,sin(phi)),cross=new V(-sin(phi),0,cos(phi))
 function pt(t){return top.clone().addScaledVector(dir,L*t*(.58+.42*sin(b*PI))).addScaledVector(up,L*(t*(1.12-b*1.84)-t*t*(.61+rand0)))}
 let rand0=rand()*.37,leaves=26,cv=b>.83?'#806038':rand()<.5?'#4b5527':'#334728'
 shade.set(cv).multiplyScalar(.75+rand()*.45)
 for(let i=0;i<leaves;i++){
 let u=i/leaves,v=(i+1)/leaves,p=pt(u),q=pt(v),w=.024*(1-u)
 tri(p.clone().addScaledVector(cross,w),p.clone().addScaledVector(cross,-w),q)
 for(let j of [-1,1]){
 let d=(.074+.394*sin(PI*u)**.65)*(.84+rand()*.39)
 let r=q.clone().addScaledVector(cross,j*d).addScaledVector(dir,.2).addScaledVector(up,-d*(.48+rand()*.9))
 tri(p,q,r)
 }
 }
 }
 let geom=new T.BufferGeometry;geom.setAttribute('position',new T.Float32BufferAttribute(vs,3));geom.setAttribute('color',new T.Float32BufferAttribute(co,3));geom.setAttribute('uv',new T.BufferAttribute(new Float32Array(vs.length/3*2),2));geom.computeVertexNormals();meshes[0].push(geom)
}
for(let [x,z,h] of [[-13.19,-2.51,4.32],[-16,-14.74,4.26],[-5.67,-22.9,5.80],[7.1,-20.96,6.72],[9.27,-23,5.73],[-11,13.4,7.35],[-11.8,15.05,5.3],[10.78,-8,5.34],[11,6,6.84],[11.8,7.9,4.35],[-4,23,6.6],[7,24,5.88],[-19,20,6.2],[-24,-21,4.5],[20,17,5.6],[-17,-30,5.31],[21,-13,5.5]])palm(x,z,h)
for(let k of [-1,1])for(let j of [-1,1]){
 let x=k*10.42,z=j*8.35
 Y(x,4.36,z,.124,8.72,.124,steel);B(x,8.7,z,.16,.105,1.18,iron)
 for(let i of [-1,1]){B(x-.085*k,8.71,z+i*.3,.19,.48,.54,iron,0,0,.47*k);B(x-.184*k,8.662,z+i*.3,.035,.42,.48,'!#c8eaff',0,0,.47*k)}
}
batch(root)
// Courtside props
let bx=7.49,bz=16.22
for(let i=0;i<5;i++){B(bx,.46,bz+i*.108,2.26,.061,.097,oak);if(i<3)B(bx,.69+i*.11,bz-.01,2.26,.098,.045,oak)}
for(let k of [-1,1]){B(bx+k*.83,.4,bz,.06,.87,.06,iron);B(bx+k*.83,.24,bz+.382,.068,.46,.065,iron);B(bx+k*.83,.39,bz+.21,.068,.078,.57,iron)}
round(bx-.46,.659,bz+.21,.729,.34,.353,'#283c42',.12)
for(let j of [-1,1])path([[bx-.67,.618,bz+.21+j*.17],[bx-.56,.894,bz+.21+j*.13],[bx-.33,.887,bz+.21+j*.13],[bx-.25,.62,bz+.21+j*.17]],.023,black)
Y(bx+.1,.622,bz+.19,.092,.261,.092,'#cd7760');Y(bx+.1,.762,bz+.19,.063,.041,.063,ink)
round(bx+.63,.54,bz+.27,.514,.092,.392,chalk,.038)
batch(props)
let cast=new T.Group;root.add(cast)
let action=player(cast)
let guards=new T.Group;root.add(guards)
let rivals=[player(guards,1),player(guards,2)]
let shadeTex=canvas(64,64,(p,w,h)=>{let g=p.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#080512cf');g.addColorStop(.42,'#0c081359');g.addColorStop(1,'#09071200');p.fillStyle=g;p.fillRect(0,0,64,64)})
function ao(x,z,w,h,owner){let o=surf(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false}),x,.003,z,owner);o.rotation.x=-PI/2}
for(let k of [-1,1])ao(0,15.154*k,1.1,1.1,root)
ao(bx,bz+.2,4,1.78,props)
for(let k of [-1,1])ao(bx+k*.83,bz+.19,.65,1.5,props)

let env={B,Y,rod,add,round,path,batch,root,surf,canvas,rand,ao,night}
street(env);grove(env)
let rain=precipitation(root,U,rand)
let sun=new T.DirectionalLight(0xffdda4,3),hemi=new T.HemisphereLight(0xd6ecff,0xfcd2b4,.93)
scene.add(sun,hemi,sun.target);sun.castShadow=true
sun.shadow.mapSize.set(3072,3072);Object.assign(sun.shadow.camera,{left:-25,right:25,top:20,bottom:-20,near:.1,far:143})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.016;sun.shadow.bias=-.000024;sun.shadow.radius=2.7
let fog=new T.FogExp2(0xbcd2d6,.006)
let lights=[]
for(let k of [-1,1])for(let j of [-1,1]){let l=new T.PointLight(0xd7eeff,0,32);l.position.set(k*9.9,8.07,j*8.3);root.add(l);lights.push(l)}
function light(hr,wet,s={},time=0){
 let angle=(hr-6)*PI/12,el=sin(angle),day=T.MathUtils.smoothstep(el,-.19,.19),dusk=Math.exp(-Math.pow((el-.026)/.235,2))
 let az=(s.az??-43)*PI/180,cover=s.weather==='rain'?1:s.weather==='cloud'?.85:0
 U.sun.value.set(sin(az)*Math.abs(cos(angle)),el,-cos(az)*Math.abs(cos(angle))).normalize()
 U.time.value=time;U.day.value=day;U.dusk.value=dusk;U.wet.value=wet;U.cover.value=cover
 rain.visible=s.weather==='rain'
 sun.target.position.set(0,1,0);sun.position.copy(U.sun.value).multiplyScalar(67).add(sun.target.position);sun.position.y=Math.max(3,sun.position.y)
 sun.intensity=Math.max(0,Math.min(1,el*8))*3.38*(s.power??1)*(1+dusk*1.18)*(1.-.925*cover)
 sun.color.set('#fff2d9').lerp(new C('#ffa860'),dusk*1.14)
 hemi.color.set('#c0dcff');hemi.groundColor.set('#ffc790');hemi.intensity=.206+day*(1.17+cover*.57)+dusk*.18
 for(let l of lights)l.intensity=(1-day)*388
 for(let mat of night)mat.emissiveIntensity=(1-day)*1.68
 fog.color.set('#424a74').lerp(new C('#bbd4ef'),day).lerp(new C('#ebb98e'),dusk*.37).lerp(new C(day>.51?'#a5bbc5':'#455575'),cover*.79)
 fog.density=.00295+cover*.011
 scene.fog=globe.visible?fog:null
 props.visible=s.props!==false;cast.visible=!s.mannequins;if(cast.visible)action(time,s)
 guards.visible=!!s.flight&&s.actor!==false
 if(guards.visible)for(let run of rivals)run(time,s)
 let hit=Math.max(0,Math.min(1,s.flight?(time-hoopStart)/(hoopEnd-hoopStart):(time-3.23)/.42))
 netGroup.scale.y=1+(s.mannequins?.34*s.netPull:s.ball?.27*sin(hit*PI):0)
 netGroup.rotation.x=s.mannequins?.16*s.netPull:s.ball?-.27*sin(2*PI*hit):0
}
return {globe,light,sky,reflect}
}
