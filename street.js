// Low-rise residential blocks, built in metres around the court.
import * as T from 'three'
export function street({B,Y,rod,add,round,path,batch,root,surf,canvas,rand,ao,night}){
 const {sin,cos,PI}=Math, dark='#26292a',ivory='#e8dbc2',iron='#635b52',rubber='#16161b'
 const palette=['#ebb576','#e3c18d','#d8967c','#b7c5bc','#eee0c7','#8cb4ac','#c7a27b']
 function materialNoise(hex,scale,amp){
 let map=canvas(512,512,(p,w,h)=>{
 p.fillStyle=hex;p.fillRect(0,0,w,h);let pix=p.getImageData(0,0,w,h)
 for(let j=0;j<pix.data.length;j+=4){let n=(rand()-.5)*amp;for(let l=0;l<3;l++)pix.data[j+l]+=n}
 p.putImageData(pix,0,0)
 for(let i=0;i<5000;i++){p.fillStyle=rand()>.5?'#230e0b22':'#ffda7622';p.fillRect(512*rand(),512*rand(),2,6)}
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(scale,scale);return new T.MeshStandardMaterial({map,roughness:1})
 }
 surf(new T.PlaneGeometry(185,185),materialNoise('#8c9c32',42,105),0,-.036,0).rotation.x=-PI/2
 for(let k of [-1,1]){
 B(0,-.118,k*24.4,120,.192,7.2,'#646367')
 B(k*16,-.114,0,7,.19,42,'#666366')
 for(let j of [-1,1]){
 let z=k*(24.4+3.62*j)
 B(0,.012,z,120,.097,.14,'#b3afa0')
 for(let i=-26;i<26;i++)B(i*2.27,.007,z+k*j*.8,2.256,.071,1.44,'#b1a699')
 B(k*(16+j*3.5),.006,0,.12,.081,41.45,'#b9ac96')
 for(let i=-9;i<9;i++)B(k*(16+j*4.27),0,i*2.3+1.15,1.42,.072,2.285,'#beb2a5')
 }
 }
 // Each wall group has its own local frontage for reverse angles.
 function group(x,z,rot){
 const g=new T.Group;g.position.set(x,0,z);g.rotation.y=rot;root.add(g);return g
 }
 batch(root,false)
 
 function house(x,z,rot,id,w=13){
 let wall=palette[(id+1)%palette.length],roof=['#875044','#747677','#66534b','#967365','#524842'][id%5]
 let g=group(x,z,rot),h=2.88+rand()*.27,d=8.4
 B(0,h/2,-d/2,w,h,d,wall)
 B(0,.16,.01,w,.31,.09,'#8a7361')
 B(0,h-.2,.01,w,.37,.18,'#725243')
 B(0,h+.085,-d/2,w+1,.18,d+1,ivory)
 for(let j of [-1,1]){
 B(0,h+.73,-d/2+j*2.39,w+1.08,.16,4.97,roof,j*.25)
 B(j*w/2,h+.55,-d/2,.05,1.14,4.95,wall)
 B(0,h+.174,-d/2+j*4.79,w+1.07,.136,.12,'#c9ba9e')
 for(let t=0;t<16;t++)B(0,h+1.414-t*.076,-d/2+j*(t*.3+.13),w+1.07,.022,.07,'#312c2b',j*.25)
 }
 B(0,h+1.45,-4.2,w+1.16,.126,.25,roof)
 if(rand()>.48){B(3.1,h+1.32,-5.9,.82,1.63,.75,'#976759');B(3.1,h+2.16,-5.9,.93,.14,.88,ivory)}
 let side=id%2===0?-1:1
 let garage=w*.273*side
 B(garage,1.21,.066,3.9,2.51,.18,'#615243')
 B(garage,1.14,.18,3.65,2.29,.036,'#d9cfb9')
 for(let n=0;n<5;n++){
 B(garage,.39+n*.41,.211,3.64,.02,.02,'#a69980')
 for(let j=-1;j<=1;j++)B(garage+j*1.12,.21+n*.41,.206,1.04,.3,.018,ivory)
 }
 B(garage,.009,3.35,4.47,.087,6.63,'#bfb09b')
 B(-side*1.11,1.28,.07,1.53,2.62,.2,'#493b37')
 B(-side*1.11,1.14,.183,1,2.24,.038,id%2?'#914133':'#52493e')
 B(-side*1.11,1.75,.217,.72,.58,.031,'#463e33')
 B(-side*1.11,.093,.57,1.72,.16,1.2,'#cabca5')
 B(-side*1.11,.02,3.71,1.22,.049,5.6,'#cdbca5')
 B(-side*1.11,2.7,.74,2.48,.14,1.71,roof,.07)
 for(let i of [-1,1])B(-side*1.11+i*1.11,1.35,1.35,.09,2.74,.09,ivory)
 function window(a,y,width){
 B(a,y,.083,width+.18,1.54,.13,'#573d33')
 B(a,y,.135,width+.1,1.47,.083,ivory)
 B(a,y,.197,width,1.34,.05,'#2e4145')
 if(rand()>.34)B(a,y,.23,width,1.31,.016,'!#ffb65b')
 for(let j of [-1,1]){
 B(a+j*(width*.5+.22),y,.112,.29,1.47,.155,id%2?'#783c32':'#3a554b')
 B(a+j*width*.31,y,.244,width*.13,1.34,.012,'#9c927f')
 }
 B(a,y,.26,.046,1.36,.017,ivory);B(a,y-.105,.25,width,.042,.02,ivory)
 B(a,y-.74,.22,width+.22,.09,.22,'#cac1ac')
 }
 window(-side*w*.326,1.56,2.06)
 if(w>13.5)window(side*.99,1.58,1.12)
 for(let a of [w*.492,-w*.492])Y(a,1.52,.17,.09,3.04,.09,'#b0a08a')
 B(-side*2.05,2.06,.214,.14,.29,.17,'!#ffbd68')
 for(let i=0;i<10;i++)add(new T.IcosahedronGeometry(1,1),-side*(2.75+rand()*3.5),.34,.58+rand()*.3,.4+rand()*.5,.42+rand()*.48,.61,rand()<.52?'#455425':'#344128')
 if(id%2){Y(-w*.45,.6,4.42,.092,1.27,.092,iron);round(-w*.45,1.26,4.42,.325,.29,.6,'#633931')}
 batch(g)
 ao(0,0,w*1.37,4,g);ao(-side*w*.31,1,6,2,g)
 }
 for(let i=-3;i<=3;i++){
 house(-1.15+i*14.7,-34.4-rand()*.8,0,(i+7)%7,14.4)
 house(i*14.7,35.1,PI,i+5,14.34)
 }
 for(let k of [-1,1])for(let j=-1;j<=1;j++)house(k*26,j*14,-k*PI/2,j+4,13.83)
 function auto(x,z,a,paint,suv=0){
 let g=group(x,z,a)
 round(0,.53,0,4.46,.58,1.89,paint,.185)
 round(-.03,.77,0,4.21,.48,1.83,paint,.15)
 round(.22,.988+suv*.09,0,2.66+suv*.63,.94+suv*.23,1.69,'#213138',.22)
 round(.22,1.45+suv*.2,0,2.33+suv*.53,.126,1.51,paint,.063)
 for(let j of [-1,1]){
 B(.32,1.19,j*.844,.088,.53+suv*.23,.063,'#151a1d')
 B(0,.986,j*.91,3.78,.044,.034,'#b2b4ad')
 B(.15,.375,j*.93,2.15,.11,.029,dark)
 B(-.92,1.077,j*1.001,.23,.129,.19,paint)
 for(let k of [-1,1]){
 rod([k*1.417,.347,j*.78],[k*1.417,.347,j*.983],.347,rubber,.347,20)
 rod([k*1.417,.347,j*.99],[k*1.417,.347,j*1.006],.216,'#b4afaa',.216,14)
 rod([k*1.417,.347,j*1.01],[k*1.417,.347,j*1.024],.107,'#524e49')
 B(k*2.194,.686,j*.616,.112,.181,.49,k<0?'#e6e5ce':'#af2412')
 B(k*2.22,.48,0,.065,.16,.49,'#e9e1cf')
 B(k*.69+.25,.905,j*.919,.222,.05,.03,iron)
 }
 }
 B(-2.225,.716,0,.068,.182,.684,dark)
 batch(g);ao(0,0,6.55,3.48,g);ao(0,0,5.18,2.81,g)
 }
 auto(-18.9,-21.7,.23,'#bbc6bb',1);auto(-21.9,-14.45,-1.41,'#cfd4c9');auto(-22.3,-11.7,-1.43,'#693730')
 auto(2.72,-31.06,-1.59,'#973327');auto(11,-31,.5,'#364349',1)
 auto(21,4,1.4,'#c9ae81',1);auto(-4,30,1.88,'#879693')
 for(let z of [-19.6,20.1]){
 for(let i=-2;i<=2;i++){
 let x=-6.94+27*i,h=9.1
 rod([x,0,z],[x,h,z],.174,'#754a32',.098,10)
 B(x,8.86,z,1.97,.105,.134,'#755139')
 for(let y of [7.82,8.82])for(let j of [-1,1])rod([x,j===1?y-.5:y-.42,z],[x+.77*j,y+.04,z],.023,iron)
 for(let j of [-1,0,1]){
 let u=x+.87*j,Y0=8.99
 Y(u,Y0,z,.099,.237,.099,dark)
 path([[u,Y0,z],[u+5,Y0-.32,z],[u+13.5,Y0-.54,z],[u+22,Y0-.32,z],[u+27,Y0,z]],.008,'#302626')
 }
 path([[x,7.74,z],[x+13.5,6.98,z],[x+27,7.74,z]],.015,dark)
 }
 }
 batch(root)
}
