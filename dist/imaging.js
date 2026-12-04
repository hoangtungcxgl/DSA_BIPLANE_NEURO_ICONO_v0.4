import {toScreen,rotationMarker,geometrySignature,angleText,add,clamp} from './geometry.js';
import {vessels,contrastVesselPoints,selectiveContrastMap,selectiveContrastOpacity,catheterPolyline,syntheticAneurysm,vesselById} from './anatomy.js';
import {tableAssembly} from './carm.js';
export const SIZE=448;
function surface(){const c=document.createElement('canvas');c.width=c.height=SIZE;return c;}
function line(ctx,pts,g,width,color){if(pts.length<2)return;ctx.beginPath();pts.forEach((p,i)=>{const q=toScreen(p,g,SIZE,SIZE);if(!q.visible)return;if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);});ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
export function syntheticRaster(s,plane,{mask=false,vesselsOnly=false,preview=false}={}){
 const c=surface(),ctx=c.getContext('2d',{willReadFrequently:true}),g=s.planes[plane],f=SIZE*s.collimation/2;
 ctx.fillStyle='#080f14';ctx.fillRect(0,0,SIZE,SIZE);ctx.save();ctx.beginPath();ctx.rect(SIZE/2-f,SIZE/2-f,2*f,2*f);ctx.clip();
 if(vesselsOnly){ctx.clearRect(0,0,SIZE,SIZE);}else{
  ctx.fillStyle='#1b252c';ctx.fillRect(0,0,SIZE,SIZE);
  // Projected synthetic ellipsoid rings, not a CT-derived skull or attenuation model.
  const head=tableAssembly(s).head;
  for(const axes of [[0,1],[0,2],[1,2]]){const pts=[];for(let j=0;j<=80;j++){const v=[0,0,0],t=j*Math.PI/40;v[axes[0]]=head.radii[axes[0]]*Math.cos(t);v[axes[1]]=head.radii[axes[1]]*Math.sin(t);pts.push(add(head.center,v));}line(ctx,pts,g,10,'#45515a');line(ctx,pts,g,3,'#63717a');}
  for(const x of [-.018,.018])line(ctx,[[x,-.018,.10],[x,-.018,.23]].map(p=>add(p,s.table)),g,5,'#42515a');
 }
 const hops=selectiveContrastMap(s);
 if(!mask)for(const v of vessels){const alpha=preview?(s.contrastFrame>0?Math.max(.20,selectiveContrastOpacity(v,s,hops)):1):selectiveContrastOpacity(v,s,hops);if(alpha<=.005)continue;const pts=contrastVesselPoints(v,s.caseId,s.table);
  const selected=s.selectedVessel===v.id,rMid=(v.radii[0]+v.radii.at(-1))*.5,width=Math.max(.9,2*rMid*SIZE/g.fov*g.sid/g.sod);
  line(ctx,pts,g,width,preview&&selected?'#ffca72':`rgba(223,233,235,${alpha})`);
 }
 if(!mask&&s.caseId===3&&(preview||(hops.has('acom')&&s.contrastFrame>1))){const p=toScreen(syntheticAneurysm(s.table),g,SIZE,SIZE),rPx=clamp(3.6e-3*SIZE/g.fov*g.sid/g.sod,3,9);ctx.fillStyle='#cad5d7';ctx.beginPath();ctx.ellipse(p.x,p.y,rPx,rPx*1.12,0,0,Math.PI*2);ctx.fill();}
 if(!vesselsOnly&&s.showCatheter){line(ctx,catheterPolyline(s.catheterTarget,s.catheterProgress,s.table,s.catheterAccess),g,2.0,'#b1ac8f');}
 ctx.restore();return c;
}
export function subtractPixels(current,mask){const out=new Uint8ClampedArray(current.length);for(let i=0;i<current.length;i+=4){const n=clamp(22+(current[i]-mask[i])*1.65,0,255);out[i]=n;out[i+1]=n;out[i+2]=n;out[i+3]=255;}return out;}
export function pixelHash(data){let h=2166136261;for(let i=0;i<data.length;i++)h=Math.imul(h^data[i],16777619);return (h>>>0).toString(16);}
export class ImagingSession{
 constructor(store){this.frames={A:null,B:null};this.masks={A:null,B:null};this.maps={A:null,B:null};this.cache={};this.captures=0;this.unsubscribe=store.onEvent(e=>this.event(e));}
 event({type,planes,state:s,kind}){
  for(const p of planes){
   if(type==='clear'){this.frames[p]=this.masks[p]=this.maps[p]=null;this.cache={};}
   if(type==='clearMask')this.masks[p]=null;
   if(type==='mask')this.masks[p]={canvas:syntheticRaster(s,p,{mask:true}),signature:geometrySignature(s,p)};
   if(type==='capture'){const canvas=this.render(s,p,false);this.frames[p]={canvas,state:s,signature:geometrySignature(s,p),kind,subtracted:s.mode==='dsa'&&this.maskValid(s,p),warning:s.mode==='dsa'&&!this.maskValid(s,p)?'Lần thu này không có mask phù hợp → lưu ảnh native':''};this.captures++;}
   if(type==='roadmap'&&this.frames[p])this.maps[p]={canvas:syntheticRaster(this.frames[p].state,p,{vesselsOnly:true}),signature:this.frames[p].signature};
  }
 }
 render(s,p,preview){let raw=syntheticRaster(s,p,{preview});
  if(!preview&&s.mode==='dsa'&&this.maskValid(s,p)){
   const ctx=raw.getContext('2d'),d=ctx.getImageData(0,0,SIZE,SIZE),m=this.masks[p].canvas.getContext('2d').getImageData(0,0,SIZE,SIZE);
   const sub=subtractPixels(d.data,m.data);
   for(let i=0;i<sub.length;i+=4){const v=clamp(Math.round(204-(sub[i]-22)*.96),14,210);sub[i]=v;sub[i+1]=v;sub[i+2]=v;}
   d.data.set(sub);ctx.putImageData(d,0,0);
  }return raw;
 }
 maskValid(s,p){return this.masks[p]?.signature===geometrySignature(s,p);}
 roadmapValid(s,p){return this.maps[p]?.signature===geometrySignature(s,p);}
 hash(p){const f=this.frames[p];return f?pixelHash(f.canvas.getContext('2d').getImageData(0,0,SIZE,SIZE).data):null;}
 draw(canvas,plane,s){const ctx=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#050b10';ctx.fillRect(0,0,w,h);
 let record=this.frames[plane],raw,frameState=s,status;
 if(s.view==='preview'){
  const key=JSON.stringify([geometrySignature(s,plane),s.contrastFrame,s.selectedVessel,s.catheterProgress,s.catheterTarget,s.catheterAccess,s.showCatheter]);
  if(this.cache[plane]?.key!==key)this.cache[plane]={key,canvas:this.render(s,plane,true)};raw=this.cache[plane].canvas;status='XEM TRƯỚC · KHÔNG PHÁT TIA';
 }else if(record){raw=record.canvas;frameState=record.state;status=s.fluoroscopy&&(s.planeSelected===plane||s.planeSelected==='Both')?'ĐANG THU · 8 FPS MÔ PHỎNG':'LIH · ẢNH ĐÃ LƯU';}
 else status='CHƯA THU ẢNH PLANE '+plane;
 const side=Math.min(w,h),zoom=s.zoom;
 ctx.save();ctx.beginPath();ctx.rect((w-side)/2,(h-side)/2,side,side);ctx.clip();if(s.inverted)ctx.filter='invert(1)';
 if(raw)ctx.drawImage(raw,(w-side*zoom)/2,(h-side*zoom)/2,side*zoom,side*zoom);ctx.filter='none';
 if(s.roadmap&&this.roadmapValid(s,plane)&&(!record||s.view==='preview'||record.signature===this.maps[plane].signature)){ctx.globalAlpha=.42;ctx.globalCompositeOperation='screen';ctx.drawImage(this.maps[plane].canvas,(w-side*zoom)/2,(h-side*zoom)/2,side*zoom,side*zoom);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
 if(s.overlay3d){ // Explicit live 3D overlay, deliberately separate from held raster.
  ctx.strokeStyle='#38ebdc';ctx.lineWidth=1.3;ctx.setLineDash([3,2]);const v=vessels.find(v=>v.id===s.selectedVessel);if(v){ctx.beginPath();v.points.forEach((p,i)=>{const q=toScreen(add(p,s.table),s.planes[plane],side,side,zoom);const x=q.x+(w-side)/2,y=q.y+(h-side)/2;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();}ctx.setLineDash([]);
 }
 ctx.restore();
 const g=frameState.planes[plane],markers=rotationMarker(g);ctx.font='bold 10px system-ui';ctx.fillStyle='#b7ced9';ctx.textAlign='left';ctx.fillText(markers[0],7,h/2);ctx.textAlign='right';ctx.fillText(markers[1],w-7,h/2);ctx.textAlign='center';ctx.fillText(markers[2],w/2,13);ctx.fillText(markers[3],w/2,h-7);
 if(raw){ctx.strokeStyle='#4bada88a';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(w/2-7,h/2);ctx.lineTo(w/2+7,h/2);ctx.moveTo(w/2,h/2-7);ctx.lineTo(w/2,h/2+7);ctx.stroke();}
 const selected=vesselById[s.selectedVessel],inField=selected?.points.some(p=>{const q=toScreen(add(p,s.table),s.planes[plane],SIZE,SIZE);return q.visible&&Math.abs(q.x-SIZE/2)<=SIZE*s.collimation/2&&Math.abs(q.y-SIZE/2)<=SIZE*s.collimation/2;});
 if(s.view==='preview'&&!inField)status+=' · MẠCH CHỌN NGOÀI TRƯỜNG THU';
 return {status,angles:angleText(g.primary,g.secondary),detail:`${s.view==='preview'?'3D preview':record?.subtracted?'DSA chọn lọc':'Native'} · SID ${(g.sid*100).toFixed(0)} cm · FOV detector ${(g.fov*100).toFixed(0)} cm · ${zoom.toFixed(1)}×`,mask:s.view==='preview'?'':record?.warning||(s.mode==='dsa'&&!this.maskValid(s,plane)?'Mask hiện tại thiếu / mất đăng ký; ảnh LIH không đổi':''),roadmap:s.roadmap&&!this.roadmapValid(s,plane)?'Roadmap 2D mất đăng ký — thu lại':'',overlay:s.overlay3d?'Overlay 3D hiện thời':''};
 }
}
