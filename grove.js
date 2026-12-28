import * as T from 'three'
export function grove({surf,root,canvas,rand,rod,batch,ao}){
 const texture=canvas(512,512,(p,w,h)=>{
  for(let i=0;i<240;i++){
   let a=rand()*6.28,d=rand()**.55*196,x=256+d*Math.cos(a),y=256+d*Math.sin(a)
   for(let j=0;j<52;j++){
    let ang=rand()*6.28,s=rand()**.77*63,light=20+rand()*32-(y-256)/24
    p.fillStyle='hsl('+(68+rand()*28)+',38%,'+light+'%)'
    p.beginPath();p.ellipse(x+s*Math.cos(ang),y+s*Math.sin(ang),3+rand()*7,1+rand()*3.1,ang,0,6.29);p.fill()
   }
  }
 })
 const leaves=new T.MeshStandardMaterial({map:texture,alphaTest:.48,side:T.DoubleSide,roughness:.94})
 const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),leaves,5500),t=new T.Object3D
 let count=0
 function bush(x,y,z,r,s=1){
 for(let j=0;j<3;j++){
 t.position.set(x,y,z);t.rotation.set(rand()*.89-.44,j*1.047+rand()*.2,.24-rand()*.48,'YXZ')
 t.scale.set(r*2.3,r*1.96*s,1);t.updateMatrix();o.setMatrixAt(count,t.matrix)
 o.setColorAt(count++,new T.Color().setScalar(.20+rand()*.55))
 }
 }
 function tree(x,z,r){
 let h=r*1.05
 rod([x,0,z],[x+.18,h,z],r*.096,'#504436',r*.049)
 for(let n=0;n<12;n++){
 let a=n*2.4,d=(rand()*.5+.32)*r,p=x+Math.cos(a)*d,q=z+Math.sin(a)*d,y=h+r*(.05+rand()*.85)
 rod([x+.09,h*(.46+rand()*.4),z],[p,y,q],r*.036,'#413731',r*.008)
 bush(p,y,q,r*(.48+rand()*.37))
 }
 ao(x,z,r*3,r*3,root)
 }
 for(let k of [-1,1]){
 for(let i=-5;i<=5;i++){
 tree(i*9+rand()*2,k*(41+rand()*3),1.87+rand()*1.15)
 tree(k*(34+rand()*5),i*8.4,1.87+rand()*1.2)
 }
 for(let i=0;i<20;i++)bush(k*(22.8+rand()),.65,rand()*39-19,rand()+.49)
 }
 for(let [x,z,r] of [[-22,-5,2.31],[-23,11,3.3],[-22,16,2.8],[20,-12,3.2],[20,9,3.3],[-19,-31,2.84],[-26,-30,2.04],[9,-31,1.56],[-12,30,3.6],[14,30,3.8]])tree(x,z,r)
 o.count=count;o.receiveShadow=true;root.add(o);batch(root,false)
}
