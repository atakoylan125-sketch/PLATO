import * as T from 'three'
export function createLens(renderer){
 let target=new T.WebGLRenderTarget(2,2,{samples:4,depthTexture:new T.DepthTexture(2,2)})
 let quad=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 let u={rgb:{value:target.texture},zbuffer:{value:target.depthTexture},resolution:{value:new T.Vector2},lens:{value:35},stop:{value:5.6},focus:{value:5}}
 let prog=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 uniform sampler2D rgb,zbuffer;uniform float lens,focus,stop;uniform vec2 resolution;
 varying vec2 st;
 float depth(vec2 uv){float d=texture2D(zbuffer,uv).x;return 33.6/(840.-d*839.96);}
 float coc(float d){return clamp(lens*lens*abs(d-focus)/(2.*max(d,.05)*stop*(1000.*focus-lens))*max(resolution.x,resolution.y)/36.,0.,14.);}
 void main(){
 vec3 c=texture2D(rgb,st).rgb;
 float z=depth(st);float r=coc(z);
 if(r>.56){
 float sum=1.;
 for(int i=1;i<=16;i++){
 float j=float(i),a=j*2.39996;
 vec2 p=st+vec2(sin(a),cos(a))*r*sqrt(j*.0625)/resolution;
 float w=smoothstep(z*.71,z,depth(p)+.005);
 c+=texture2D(rgb,p).rgb*w;sum+=w;
 }
 c/=sum;
 }
 c*=1.065-.278*dot(st-.5,st-.5);
 c=(c*(1.+.09*c))/(.97+.19*c);
 c=pow(max(c,vec3(.0)),vec3(1.024,1.022,1.024));
 c+=vec3(.0015,.002,.0035);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)*.025;
 }`})
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),prog))
 const taps=Array.from({length:9},()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false}))
 let resolve=new T.Scene,mix=new T.ShaderMaterial({
 depthTest:false,depthWrite:false,
 uniforms:{frames:{value:taps.map(o=>o.texture)},count:{value:3}},
 vertexShader:prog.vertexShader,fragmentShader:`
 varying vec2 st;
 uniform sampler2D frames[9];
 uniform float count;
 void main(){
 vec3 linearRGB=vec3(0.);
 ${taps.map((o,i)=>'if(count>'+i+'.) linearRGB+=texture2D(frames['+i+'],st).rgb;').join('\n')}
 linearRGB/=count;
 gl_FragColor=vec4(linearRGB,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)*.009;
 }`})
 resolve.add(new T.Mesh(new T.PlaneGeometry(2,2),mix))
 return function(scene,camera,p,pass=-1){
 renderer.getDrawingBufferSize(u.resolution.value)
 let {x,y}=u.resolution.value
 if(x!==target.width||y!==target.height){
 target.samples=x*y>4300000?0:4;target.setSize(x,y)
 }
 u.lens.value=p.lens;u.focus.value=p.focus??5;u.stop.value=p.fstop??5.6
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 if(pass<0){renderer.setRenderTarget(null);renderer.render(quad,cam);return}
 const n=typeof pass==="object"?pass.n:3
 pass=typeof pass==="object"?pass.index:pass
 taps[pass].setSize(x,y)
 renderer.setRenderTarget(taps[pass]);renderer.render(quad,cam)
 renderer.setRenderTarget(null)
 if(pass===n-1){mix.uniforms.count.value=n;renderer.render(resolve,cam)}
 }
}
