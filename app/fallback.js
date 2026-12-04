import {add,scale,cameraProject,cameraEye,lookAt,FLOOR,sub,cross,norm,dot} from './geometry.js';
import {buildScene,sceneKey} from './scene.js';
/* Same primitive centers, axes, sizes and C rail points as WebGL. CPU painter
 * sorting is approximate at intersecting transparent surfaces. */
export class FallbackRenderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');if(!this.ctx)throw Error('Canvas2D unavailable');this.key='';this.frames=0;}
 render(s){const c=this.canvas,ctx=this.ctx,dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0b1822';ctx.fillRect(0,0,w,h);
 const key=sceneKey(s);if(key!==this.key){this.scene=buildScene(s);this.key=key;}
 let offset=[0,0,0];const eye=cameraEye(s.camera),axes=lookAt(eye,s.camera.target),f=h/(2*Math.tan(48*Math.PI/360));
 const P=p=>{const x=p[0]+offset[0]-eye[0],y=p[1]+offset[1]-eye[1],z=p[2]+offset[2]-eye[2],depth=x*axes.f[0]+y*axes.f[1]+z*axes.f[2],d=Math.max(depth,.001);return {x:w/2+(x*axes.r[0]+y*axes.r[1]+z*axes.r[2])*f/d,y:h/2-(x*axes.u[0]+y*axes.u[1]+z*axes.u[2])*f/d,depth};},items=[];
 // From above the floor, every equipment surface is above the ground plane.
 // A large floor face's mean depth cannot order it against small far objects.
 // Draw floor, then its grid, then depth-sorted equipment. Below-floor camera
 // views retain ordinary depth sorting rather than forcing a background floor.
 const aboveFloor=eye[1]>=FLOOR;let layer=2;const light=norm([.48,.83,1]);
 const poly=(ps,col)=>{const q=ps.map(P);if(q.some(p=>p.depth<.06))return;
  const n=norm(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0]))),shade=.54+.46*Math.abs(dot(n,light));
  items.push({layer,depth:q.reduce((a,p)=>a+p.depth,0)/q.length,draw(){ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=`rgba(${col.slice(0,3).map(x=>Math.round(x*shade*255)).join(',')},${col[3]})`;ctx.fill();}});
 };
 for(const o of this.scene){
  offset=o.offset||[0,0,0];
  layer=aboveFloor?(o.renderLayer==='floor'?0:o.renderLayer==='floor-grid'?1:2):2;
  if(o.kind==='box'){
   const [x,y,z]=(o.axes||[[1,0,0],[0,1,0],[0,0,1]]).map((a,i)=>scale(a,o.size[i]/2));const v=(a,b,d)=>add(o.center,add(add(scale(x,a),scale(y,b)),scale(z,d)));
   const cs=[v(-1,-1,-1),v(1,-1,-1),v(1,1,-1),v(-1,1,-1),v(-1,-1,1),v(1,-1,1),v(1,1,1),v(-1,1,1)];
   for(const f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])poly(f.map(i=>cs[i]),o.color);
  }else if(o.kind==='tube'){
   const q=o.points.map(P);for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i];if(a.depth<.06||b.depth<.06||Math.max(a.x,b.x)<-8||Math.min(a.x,b.x)>w+8||Math.max(a.y,b.y)<-8||Math.min(a.y,b.y)>h+8)continue;const depth=(a.depth+b.depth)/2;
    items.push({layer,depth,draw(){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineWidth=Math.max(.65,((o.radii?.[i-1]??o.r)+(o.radii?.[i]??o.r))*.5*h/(Math.tan(48*Math.PI/360)*depth));ctx.lineCap='round';ctx.strokeStyle=`rgba(${o.color.slice(0,3).map(x=>Math.round(x*255)).join(',')},${o.color[3]})`;ctx.stroke();}});
   }
  }else if(o.kind==='sphere'){
   const p=(t,f)=>add(o.center,[o.radii[0]*Math.sin(t)*Math.cos(f),o.radii[1]*Math.cos(t),o.radii[2]*Math.sin(t)*Math.sin(f)]);
   const center=P(o.center),radius=Math.max(...o.radii)*f/Math.max(center.depth,.06);if(center.x+radius<0||center.x-radius>w||center.y+radius<0||center.y-radius>h)continue;const lat=radius<15?4:7,lon=radius<15?8:12;for(let i=0;i<lat;i++)for(let j=0;j<lon;j++)poly([p(i*Math.PI/lat,j*2*Math.PI/lon),p(i*Math.PI/lat,(j+1)*2*Math.PI/lon),p((i+1)*Math.PI/lat,(j+1)*2*Math.PI/lon),p((i+1)*Math.PI/lat,j*2*Math.PI/lon)],o.color);
  }else if(o.kind==='quad')poly(o.points,o.color);
 }
 items.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);items.forEach(o=>o.draw());this.frames++;
 }
}
