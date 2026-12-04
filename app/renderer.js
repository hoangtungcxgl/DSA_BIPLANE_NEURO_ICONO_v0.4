import {patientKey} from './patient-scene.js';
import {add,sub,scale,cross,norm,lookAt,dist,cameraEye} from './geometry.js';
import {buildScene,sceneKey} from './scene.js';
const VS=`#version 300 es
precision highp float;
in vec3 pos;in vec3 normal;in vec4 col;
uniform vec3 eye,vr,vu,vf,offset;uniform float fov,aspect;
out vec3 vNorm;out vec4 vCol;out float depth;
void main(){vec3 a=pos+offset-eye;float z=dot(a,vf);depth=z;float f=1.0/tan(radians(fov)*.5);gl_Position=vec4(dot(a,vr)*f/aspect,dot(a,vu)*f,(70.1/69.9)*z-(14.0/69.9),z);vNorm=normal;vCol=col;}`;
const FS=`#version 300 es
precision highp float;in vec3 vNorm;in vec4 vCol;in float depth;
out vec4 frag;
void main(){if(depth<=.10)discard;float diffuse=abs(dot(normalize(vNorm),normalize(vec3(.48,.83,1.0))));float shade=.48+.52*diffuse;frag=vec4(vCol.rgb*shade,vCol.a);}`;
const palette={steel:[.88,.92,.95,1],steel2:[.63,.73,.80,1],panel:[.19,.28,.36,1],xray:[.34,.75,.97,1],source:[.96,.96,.92,1],floor:[.087,.139,.21,1],wall:[.13,.20,.28,1],table:[.72,.83,.88,1],blanket:[.27,.42,.54,1],skin:[.78,.66,.59,1],vessel:[.89,.38,.36,1],selected:[1,.79,.33,1],wire:[.92,.96,.99,1]};
export class Builder{
 constructor(){this.opaque=[];this.transparent=[];}
 tri(a,b,c,color){const n=norm(cross(sub(b,a),sub(c,a)));const dest=color[3]===1?this.opaque:this.transparent;for(const p of [a,b,c])dest.push(...p,...n,...color);}
 quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color);}
 box(center,sz,color,axes=[[1,0,0],[0,1,0],[0,0,1]]){
  const [x,y,z]=axes.map((a,i)=>scale(a,sz[i]*.5));
  const v=(sx,sy,sz0)=>add(center,add(add(scale(x,sx),scale(y,sy)),scale(z,sz0)));
  const a=v(-1,-1,-1),b=v(1,-1,-1),c=v(1,1,-1),d=v(-1,1,-1);
  const e=v(-1,-1,1),f=v(1,-1,1),g=v(1,1,1),h=v(-1,1,1);
  for(const q of [[a,d,c,b],[e,f,g,h],[a,b,f,e],[d,h,g,c],[a,e,h,d],[b,c,g,f]])this.quad(...q,color);
 }
 tube(pts,r,color,sides=8,radii){
  if(pts.length<2)return;let previous=[0,1,0];const rings=pts.map((p,i)=>{
   const axis=norm(sub(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)]));
   let t=sub(previous,scale(axis,previous.reduce((v,x,k)=>v+x*axis[k],0)));
   if(Math.hypot(...t)<.001)t=cross(axis,Math.abs(axis[1])<.85?[0,1,0]:[1,0,0]);
   t=norm(t);previous=t;const u=norm(cross(axis,t)),radius=radii?.[i]??r;
   return Array.from({length:sides},(_,j)=>add(p,add(scale(t,Math.cos(j*2*Math.PI/sides)*radius),scale(u,Math.sin(j*2*Math.PI/sides)*radius))));
  });
  for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){const k=(j+1)%sides;this.quad(rings[i-1][j],rings[i-1][k],rings[i][k],rings[i][j],color);}
 }
 sphere(center,radii,color,lat=9,lon=15){for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){
  const point=(t,p)=>add(center,[radii[0]*Math.sin(t)*Math.cos(p),radii[1]*Math.cos(t),radii[2]*Math.sin(t)*Math.sin(p)]);
  const t0=i*Math.PI/lat,t1=(i+1)*Math.PI/lat,p0=j*2*Math.PI/lon,p1=(j+1)*2*Math.PI/lon;
  this.quad(point(t0,p0),point(t0,p1),point(t1,p1),point(t1,p0),color);
 }}
}
function compile(gl,type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
export class LabRenderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL2 unavailable');
 const p=this.program=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,VS));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
 for(const [name,size,offset] of [['pos',3,0],['normal',3,3],['col',4,6]]){const l=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,40,offset*4);}
 this.u=Object.fromEntries(['eye','vr','vu','vf','fov','aspect','offset'].map(k=>[k,gl.getUniformLocation(p,k)]));this.key='';this.patientKey='';this.patientBuffer=gl.createBuffer();this.frames=0;
 }
 render(s){const gl=this.gl,c=this.canvas,dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(c.clientWidth*dpr)),h=Math.max(1,Math.round(c.clientHeight*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
 const key=sceneKey(s);gl.bindVertexArray(this.vao);
 const pkey=patientKey(s),scene=key!==this.key||pkey!==this.patientKey?buildScene(s):null;
 const upload=(items,buffer)=>{const b=new Builder();for(const o of items){
  if(o.kind==='box')b.box(o.center,o.size,o.color,o.axes);if(o.kind==='tube')b.tube(o.points,o.r,o.color,8,o.radii);
  if(o.kind==='sphere')b.sphere(o.center,o.radii,o.color,8,12);if(o.kind==='quad')b.quad(...o.points,o.color);
 }gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...b.opaque,...b.transparent]),gl.DYNAMIC_DRAW);return [b.opaque.length/10,b.transparent.length/10];};
 if(key!==this.key){[this.opaqueCount,this.transparentCount]=upload(scene.filter(o=>!o.patient),this.buffer);this.key=key;}
 if(pkey!==this.patientKey){[this.patientOpaque,this.patientTransparent]=upload(scene.filter(o=>o.patient),this.patientBuffer);this.patientKey=pkey;}

 gl.viewport(0,0,w,h);gl.clearColor(.044,.085,.12,1);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);
 const eye=cameraEye(s.camera),v=lookAt(eye,s.camera.target);for(const k of ['eye','vr','vu','vf'])gl.uniform3fv(this.u[k],k==='eye'?eye:k==='vr'?v.r:k==='vu'?v.u:v.f);
 gl.uniform1f(this.u.fov,48);gl.uniform1f(this.u.aspect,w/h);const bind=buffer=>{gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,size,offset]of [['pos',3,0],['normal',3,3],['col',4,6]]){const l=gl.getAttribLocation(this.program,name);gl.vertexAttribPointer(l,size,gl.FLOAT,false,40,offset*4);}};
 const renderPart=(buffer,offset,start,count)=>{bind(buffer);gl.uniform3fv(this.u.offset,offset);gl.drawArrays(gl.TRIANGLES,start,count);};
 renderPart(this.buffer,[0,0,0],0,this.opaqueCount);renderPart(this.patientBuffer,s.table,0,this.patientOpaque);
 gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 renderPart(this.buffer,[0,0,0],this.opaqueCount,this.transparentCount);renderPart(this.patientBuffer,s.table,this.patientOpaque,this.patientTransparent);
 gl.depthMask(true);gl.disable(gl.BLEND);this.frames++;
 }
}
