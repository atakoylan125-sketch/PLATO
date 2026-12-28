import * as T from 'three'
export const clouds=`
uniform float day,dusk,cover;uniform vec3 sun;varying vec3 dir;
float fb(vec2 p){
 mat2 m=mat2(1.63,1.17,-1.17,1.63);
 float a=.51,Nt=0.;
 for(int i=0;i<7;i++){Nt+=a*N(p);p=m*p+2.32;a*=.496;}return Nt;
}
void main(){
 vec3 n=normalize(dir);float h=max(.0,n.y),g=distance(n,sun);
 float s=smoothstep(.02,.39,h);
 vec3 zen=mix(vec3(.001,.005,.022),vec3(.014,.405,.546),day);
 vec3 horiz=mix(vec3(.057,.08,.148),vec3(.86,.91,.88),day);
 vec3 c=mix(horiz,zen,1.-exp(-h*5.7));
 c=mix(c,vec3(1.,.47,.174),dusk*exp(-h*6.)*.81);
 c=mix(c,vec3(.45,.535,.64)*(.075+.85*day),cover*.83);
 vec2 p=vec2(atan(n.x,-n.z),h)*vec2(9.,11.);
 float puff=fb(p+3.4);
 float shape=puff+.946-h*5.43+cover*.48+.37*fb(p*2.5)+n.x*(-.13);
 float m=smoothstep(.466,.595,shape);
 float detail=fb(p*3.4+puff*1.6+.088);
 vec3 cloud=mix(vec3(.31,.375,.43),vec3(1.12,1.,.883),smoothstep(.09,1.12,detail*.68+h*1.07-.062*shape+.42));
 cloud*=mix(vec3(.068,.099,.162),vec3(1.,1.,.99),day);
 cloud=mix(cloud,cloud*vec3(.63,.72,.82),cover);
 c=mix(c,cloud,m*.95*smoothstep(.0,.05,h));
 c+=vec3(1.,.68,.31)*dusk*(.24+.54*m)*exp(-g*2.93);
 c+=vec3(1.,.65,.31)*(.31*exp(-g*3.47)+.71*exp(-g*11.)+2.5*exp(-g*33.)+5.*(1.-smoothstep(.012,.013,g)))*(day+.33*dusk)*(1.-cover*.98);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
export function precipitation(root,U,rand){
 let a=[]
 for(let i=0;i<5200;i++){
 let x=rand()*34-17,y=rand()*13,z=rand()*46-23
 a.push(x,y,z,x,y,z)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(a,3))
 let mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
 vertexShader:`uniform float time; varying float alpha;
 void main(){
 vec3 p=position;float end=mod(float(gl_VertexID),2.);
 float d=mod(position.y-time*10.,13.);p.y=d+end*.22;p.x+=.105*p.y;
 vec4 v=modelViewMatrix*vec4(p,1.);
 alpha=.26*smoothstep(0.,3.,-v.z)*(1.-smoothstep(7.,25.,-v.z));
 gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying float alpha; void main(){gl_FragColor=vec4(.74,.85,.97,alpha);}`})
 let rain=new T.LineSegments(geom,mat);rain.frustumCulled=false;root.add(rain);return rain
}
export function mirror(root,scene,ground,sky,U){
 const screen=new T.WebGLRenderTarget(864,486,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const cam=new T.PerspectiveCamera()
 U.ref={value:screen.texture};U.refMatrix={value:new T.Matrix4()}
 return (renderer,camera)=>{
  if(!root.parent.visible||U.wet.value<.3||camera.position.y<.05)return
  camera.updateMatrixWorld()
  cam.copy(camera)
  // Reflect the camera and its full roll, then reproject with the reflected matrix.
  cam.position.y*=-1
  cam.up.set(0,1,0).applyQuaternion(camera.quaternion);cam.up.y*=-1
  let aim=camera.getWorldDirection(new T.Vector3);aim.y*=-1
  cam.lookAt(aim.add(cam.position));cam.updateMatrixWorld()
  U.refMatrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  let update=renderer.shadowMap.autoUpdate,old=renderer.getRenderTarget()
  renderer.shadowMap.autoUpdate=false;ground.visible=false;sky.position.copy(cam.position)
  renderer.setRenderTarget(screen);renderer.render(scene,cam)
  renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=update;sky.position.copy(camera.position);ground.visible=true
 }
}
