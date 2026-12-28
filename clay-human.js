import * as T from 'three'
// PLATO Clay 1.0. Metres, +Y up, -Z forward. Geometry has no scene-specific props.
export const clayVersion='plato.clay/1'
export const palette=Object.freeze(['#ffbf36','#489dff','#b386ff','#ff8255','#5ce2d9','#ff9a64','#4dd0ee','#ffa880'])
const V=(...a)=>new T.Vector3(...a)
const shell=new T.SphereGeometry(1,24,18)
function part(p,g,m,x=0,y=0,z=0){
 const node=new T.Mesh(g,m);p.add(node);node.castShadow=node.receiveShadow=true
 node.position.set(x,y,z);return node
}
function group(p){let q=new T.Group();p.add(q);return q}
function oval(p,m,x,y,z,w,h,d){const o=part(p,shell,m,x,y,z);o.scale.set(w,h,d);return o}
function lathe(p,m,profile,zScale=1,x=0,y=0,z=0){
 let obj=part(p,new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),32),m,x,y,z)
 obj.scale.z=zScale;return obj
}
// A continuous tapered surface from shoulder to palm or hip to ankle.
// Transport the section normal along the bend so no elbow, knee or wrist has an open end.
function limb(p,material,radii){
 const sides=18,n=radii.length,idx=[],g=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(new Float32Array(n*sides*3),3)
 g.setAttribute('position',pos)
 for(let j=1;j<n;j++)for(let i=0;i<sides;i++){
  const a=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides
  idx.push(a,b,a+sides,b,b+sides,a+sides)
 }
 g.setIndex(idx)
 const surface=part(p,g,material)
 surface.frustumCulled=false
 return (a,b,c,restY=-Infinity)=>{
  const from=b.clone().sub(a).normalize(),to=c.clone().sub(b).normalize()
  const mix=(u,v,f)=>u.clone().lerp(v,f)
  const stations=[a.clone().addScaledVector(from,-radii[3]),a.clone().addScaledVector(from,-radii[3]*.81),a.clone().addScaledVector(from,-radii[3]*.49),a,
   mix(a,b,.35),mix(a,b,.71),mix(a,b,.87),mix(mix(a,b,.94),mix(b,c,.06),.5),mix(b,c,.13),mix(b,c,.32),mix(b,c,.66),mix(b,c,.82),mix(b,c,.91),c,c.clone().addScaledVector(to,radii[13]*.66),c.clone().addScaledVector(to,radii[13]*.93),c.clone().addScaledVector(to,radii[13])]
  let normal=V(1,0,0)
  if(Math.abs(from.x)>.88)normal=V(0,0,1)
  for(let j=0;j<n;j++){
   const center=stations[j],axis=stations[Math.min(j+1,n-1)].clone().sub(stations[Math.max(0,j-1)]).normalize()
   normal.addScaledVector(axis,-normal.dot(axis)).normalize()
   const binormal=axis.clone().cross(normal)
   for(let i=0;i<sides;i++){
    const theta=2*Math.PI*i/sides,l=radii[j]*Math.cos(theta),r=radii[j]*Math.sin(theta)
    pos.setXYZ(j*sides+i,center.x+l*normal.x+r*binormal.x,Math.max(j>=9?restY:-Infinity,center.y+l*normal.y+r*binormal.y),center.z+l*normal.z+r*binormal.z)
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
}

export function clayHuman(parent,{color=palette[0],height=1.82}={}){
 const root=group(parent),trunk=group(root)
 root.name='clay';root.userData.model=clayVersion
 root.scale.setScalar(height/1.82)
 const clay=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.066,roughness:.89,metalness:0,side:T.DoubleSide})
 lathe(trunk,clay,[[-.109,0],[-.095,.092],[-.058,.153],[-.018,.179],[.032,.186],[.115,.17],[.17,.159],[.215,.161],[.34,.195],[.421,.218],[.456,.226],[.491,.219],[.522,.197],[.544,.161],[.565,.103],[.578,.084],[.599,.073],[.669,.073],[.674,0]],.711)
 const head=group(trunk);head.position.set(0,.743,-.027)
 lathe(head,clay,[[-.147,0],[-.142,.04],[-.123,.068],[-.093,.092],[-.058,.112],[-.023,.123],[.021,.125],[.055,.12],[.088,.108],[.117,.089],[.138,.066],[.152,.041],[.158,0]],1.117)
 const sides=[-1,1].map(k=>{
  const leg=limb(root,clay,[0,.052,.078,.096,.094,.079,.07,.069,.067,.062,.051,.044,.042,.042,.032,.018,0])
  const arm=limb(root,clay,[0,.048,.068,.081,.074,.061,.054,.052,.052,.053,.041,.037,.043,.053,.044,.025,0])
  const sole=group(root)
  oval(sole,clay,0,-.018,-.04,.068,.054,.141)
  const knee=group(root),hand=group(root),elbow=group(root),shoulder=group(root)
  const side=k<0?'left':'right'
  for(let [id,q] of Object.entries({knee,hand,elbow,shoulder,sole}))q.name=side+'.'+id
  return {k,hand,knee,elbow,shoulder,sole,leg,arm}
 })
 // Give a new actor a neutral standing pose before attaching any performance.
 trunk.position.y=.918
 for(const o of sides){
  let k=o.k
  o.shoulder.position.set(k*.209,1.397,0)
  o.elbow.position.set(k*.278,1.02,.045)
  o.hand.position.set(k*.297,.66,-.066)
  o.knee.position.set(k*.112,.494,-.054)
  o.sole.position.set(k*.127,.072,0)
  o.arm(o.shoulder.position,o.elbow.position,o.hand.position)
  o.leg(V(k*.105,.918,0),o.knee.position,o.sole.position,0)
 }
 return {root,trunk,head,sides,material:clay}
}
