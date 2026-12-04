/* Patient RAS in millimetres; right-handed room world in metres: (-R,+A,-S),
 * so +X is patient left, +Y is anterior, +Z is inferior (-Z is superior).
 * DICOM PS3.3 C.8.7.5: primary +LAO, secondary +cranial. */
export const add=(a,b)=>a.map((x,i)=>x+b[i]);
export const sub=(a,b)=>a.map((x,i)=>x-b[i]);
export const scale=(a,s)=>a.map(x=>x*s);
export const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const length=a=>Math.hypot(...a);
export const norm=a=>scale(a,1/(length(a)||1));
export const dist=(a,b)=>length(sub(a,b));
export const lerp=(a,b,t)=>add(a,scale(sub(b,a),t));
export const deg=n=>n*Math.PI/180;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const rasToWorld=([r,a,s])=>[-r/1000,a/1000,-s/1000];
export const worldToRAS=([x,y,z])=>[-1000*x,1000*y,-1000*z];
export const ISO=[0,0,0];
export const FLOOR=-1.12,CEILING=1.785; // 2.905 m room, reference planning p5; iso height assumed
export const PARAMS={A:{sod:.75,radius:.94},B:{sod:.80,radius:1.12}}; // educational assumptions, not OEM
export function getGeometry(plane,s){
 const a=plane==='A', primary=a?s.aPrimary:s.bPrimary, secondary=a?s.aCran:s.bCran;
 const p=deg(primary),c=deg(secondary);
 const beam=[Math.sin(p)*Math.cos(c),Math.cos(p)*Math.cos(c),-Math.sin(c)];
 const up=[-Math.sin(p)*Math.sin(c),-Math.cos(p)*Math.sin(c),-Math.cos(c)];
 const right=norm(cross(up,beam));
 const isocenter=a?[...ISO]:[0,0,s.bParkZ||0];
 const sod=PARAMS[plane].sod,sid=a?s.aSid:s.bSid;
 return {plane,primary,secondary,beam,right,up,axes:[right,up,beam],
   displayRight:right,displayUp:up,
   isocenter,source:add(isocenter,scale(beam,-sod)),detector:add(isocenter,scale(beam,sid-sod)),
   sid,sod,sourceDistance:sod,detectorDistance:sid-sod,fov:(a?s.aFov:s.bFov)/100,
   parked:!a&&Math.abs(s.bParkZ||0)>.01};
}
export function projectWorld(point,g){
 const sight=sub(point,g.source),depth=dot(sight,g.beam);
 if(depth<=.001)return {visible:false,x:0,y:0,depth};
 const hit=add(g.source,scale(sight,g.sid/depth)),v=sub(hit,g.detector);
 return {visible:true,x:dot(v,g.displayRight),y:dot(v,g.displayUp),depth};
}
export function toScreen(point,g,w,h,zoom=1){const p=projectWorld(point,g),f=Math.min(w,h)/g.fov*zoom;return {...p,x:w/2+p.x*f,y:h/2-p.y*f};}
export function angleBetween(a,b){return Math.acos(clamp(dot(a.beam,b.beam),-1,1))*180/Math.PI;}
export const angleText=(primary,secondary)=>`${Math.abs(primary)<.05?'PA 0°':(primary>0?'LAO ':'RAO ')+Math.abs(primary).toFixed(0)+'°'} · ${secondary>=0?'CRA':'CAU'} ${Math.abs(secondary).toFixed(0)}°`;
export function directionLabel(v){return [[-v[0],'R','L'],[v[1],'A','P'],[-v[2],'S','I']].sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).filter(a=>Math.abs(a[0])>.3).map(a=>a[a[0]>0?1:2]).join('');}
export function rotationMarker(g){return [directionLabel(scale(g.displayRight,-1)),directionLabel(g.displayRight),directionLabel(g.displayUp),directionLabel(scale(g.displayUp,-1))];}
export function geometrySignature(s,plane){const a=plane==='A';return JSON.stringify([a?s.aPrimary:s.bPrimary,a?s.aCran:s.bCran,a?s.aSid:s.bSid,a?s.aFov:s.bFov,a?0:s.bParkZ,...s.table,s.collimation,s.caseId]);}
export function lookAt(eye,target,up=[0,1,0]){const f=norm(sub(target,eye)),r=norm(cross(f,up)),u=cross(r,f);return {f,r,u};}
export function cameraEye(c){return add(c.target,[Math.sin(c.yaw)*Math.cos(c.pitch)*c.distance,Math.sin(c.pitch)*c.distance,Math.cos(c.yaw)*Math.cos(c.pitch)*c.distance]);}
export function cameraProject(p,c,w,h){const eye=cameraEye(c),axes=lookAt(eye,c.target),v=sub(p,eye),depth=dot(v,axes.f),f=h/(2*Math.tan(deg(48)/2));return {x:w/2+dot(v,axes.r)*f/Math.max(depth,.001),y:h/2-dot(v,axes.u)*f/Math.max(depth,.001),depth};}
