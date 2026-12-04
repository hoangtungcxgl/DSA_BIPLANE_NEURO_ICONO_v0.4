import {getGeometry,add,sub,scale,dot,cross,norm,dist,clamp,FLOOR} from './geometry.js';
import {getCArmAssembly,tableAssembly} from './carm.js';
const I=[[1,0,0],[0,1,0],[0,0,1]];
const local=(p,b)=>(b.axes||I).map(v=>dot(sub(p,b.center),v));
export function pointBoxDistance(p,b){const v=local(p,b);return Math.hypot(...v.map((x,i)=>Math.max(0,Math.abs(x)-b.size[i]/2)));}
export function boxesOverlap(a,b,pad=.004){
 const A=a.axes||I,B=b.axes||I,T=sub(b.center,a.center);
 for(const n of [...A,...B,...A.flatMap(x=>B.map(y=>cross(x,y)))]){
  if(dot(n,n)<1e-10)continue;
  const u=norm(n),ra=A.reduce((s,v,i)=>s+Math.abs(dot(v,u))*a.size[i]/2,0),rb=B.reduce((s,v,i)=>s+Math.abs(dot(v,u))*b.size[i]/2,0);
  if(Math.abs(dot(T,u))>ra+rb+pad)return false;
 }return true;
}
export function segmentDistance(p1,q1,p2,q2){
 const d1=sub(q1,p1),d2=sub(q2,p2),r=sub(p1,p2),a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r);let s,t;
 if(a<=1e-12&&e<=1e-12)return dist(p1,p2);
 if(a<=1e-12){s=0;t=clamp(f/e,0,1);}else{const c=dot(d1,r);if(e<=1e-12){t=0;s=clamp(-c/a,0,1);}else{const b=dot(d1,d2),den=a*e-b*b;s=den!==0?clamp((b*f-c*e)/den,0,1):0;t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c/a,0,1);}else if(t>1){t=1;s=clamp((b-c)/a,0,1);}}}
 return dist(add(p1,scale(d1,s)),add(p2,scale(d2,t)));
}
function capsuleBox(c,b){
 const a=local(c.a,b),z=local(c.b,b);
 if(a.some((v,i)=>Math.min(v,z[i])>b.size[i]/2+c.r+.004||Math.max(v,z[i])<-b.size[i]/2-c.r-.004))return false;
 // squared distance to convex box along segment is convex
 let lo=0,hi=1;const f=t=>pointBoxDistance(add(c.a,scale(sub(c.b,c.a),t)),b);
 for(let i=0;i<22;i++){const l=(2*lo+hi)/3,r=(lo+2*hi)/3;if(f(l)<f(r))hi=r;else lo=l;}
 return Math.min(f(0),f(1),f((lo+hi)/2))<c.r+.004;
}
const volumeCache=new Map();
export function equipmentVolumes(s,plane){const key=JSON.stringify([plane,s.aPrimary,s.aCran,s.aSid,s.bPrimary,s.bCran,s.bSid,s.bParkZ]);if(volumeCache.has(key))return volumeCache.get(key);const g=getGeometry(plane,s),m=getCArmAssembly(g),caps=[];
 for(const rail of [m.arc1,m.arc2])for(let i=1;i<rail.length;i++)caps.push({a:rail[i-1],b:rail[i],r:.049,name:`Cung ${plane}`});
 for(const p of m.support.points)caps.push({a:p,b:p,r:.09,name:`Khớp đỡ ${plane}`});
 for(let i=1;i<m.support.points.length;i++)caps.push({a:m.support.points[i-1],b:m.support.points[i],r:.066,name:`Giá đỡ ${plane}`});
 caps.push({a:m.detectorSlide[0],b:m.detectorSlide[1],r:.045,name:`Thanh trượt detector ${plane}`});
 caps.push({a:m.sourceMount[0],b:m.sourceMount[1],r:.06,name:`Giá nguồn ${plane}`});
 const result={g,m,boxes:m.parts.map(b=>b.name.startsWith('Detector')?{...b,size:[.36,.42,.115]}:b),caps};volumeCache.set(key,result);if(volumeCache.size>24)volumeCache.delete(volumeCache.keys().next().value);return result;
}
export function collisionReason(s){
 const E=['A','B'].map(p=>equipmentVolumes(s,p)),t=tableAssembly(s);
 const obstacles=[{...t.top,name:'Mặt bàn'},{...t.headrest,name:'Đỡ đầu'},{...t.body,name:'Thân bệnh nhân'},{...t.base,name:'Đế bàn'},{...t.column,name:'Cột bàn'},
  {center:[0,-.77,-1.38],size:[.29,.58,.34],name:'Trụ sàn A'},
  {center:[0,1.58,s.bParkZ],size:[.24,.25,.24],name:'Giá treo cố định B'}];
 for(const e of E){
  if(!e.m.support.reachable)return `Giới hạn khớp đỡ ${e.g.plane}`;
  for(const b of e.boxes){
   const extent=b.axes.reduce((sum,a,i)=>sum+Math.abs(a[1])*b.size[i]/2,0);
   if(b.center[1]-extent<FLOOR+.006)return `${b.name} ↔ sàn`;
   if(pointBoxDistance(t.head.center,b)<.122)return `${b.name} ↔ đầu bệnh nhân`;
   for(const o of obstacles)if(boxesOverlap(b,o))return `${b.name} ↔ ${o.name}`;
  }
  for(const c of e.caps){
   if(Math.min(c.a[1],c.b[1])-c.r<FLOOR+.006)return `${c.name} ↔ sàn`;
   if(segmentDistance(c.a,c.b,t.head.center,t.head.center)<c.r+.122)return `${c.name} ↔ đầu bệnh nhân`;
   for(const o of obstacles){if(o.name===`Trụ sàn ${e.g.plane}`||o.name===`Giá treo cố định ${e.g.plane}`)continue;if(capsuleBox(c,o))return `${c.name} ↔ ${o.name}`;}
  }
 }
 const [a,b]=E;
 for(const x of a.boxes)for(const y of b.boxes)if(boxesOverlap(x,y))return `${x.name} ↔ ${y.name}`;
 for(const x of a.caps)for(const y of b.caps)if(!x.a.some((v,i)=>Math.min(v,x.b[i])-x.r>Math.max(y.a[i],y.b[i])+y.r+.004||Math.max(v,x.b[i])+x.r<Math.min(y.a[i],y.b[i])-y.r-.004)&&segmentDistance(x.a,x.b,y.a,y.b)<x.r+y.r+.004)return `${x.name} ↔ ${y.name}`;
 for(const [u,v] of [[a,b],[b,a]])for(const c of u.caps)for(const box of v.boxes)if(capsuleBox(c,box))return `${c.name} ↔ ${box.name}`;
 return null;
}
export const MOTION_KEYS=['aPrimary','aCran','bPrimary','bCran','aSid','bSid','bParkZ','table'];
export function interpolatePose(a,b,t){const o={...a};for(const k of MOTION_KEYS)o[k]=k==='table'?a[k].map((v,i)=>v+(b[k][i]-v)*t):a[k]+(b[k]-a[k])*t;return o;}
export function checkPath(from,to){let n=1;for(const k of MOTION_KEYS){const diff=k==='table'?dist(from[k],to[k]):Math.abs(from[k]-to[k]);n=Math.max(n,Math.ceil(diff/(['aPrimary','aCran','bPrimary','bCran'].includes(k)?1:.006)));}
 for(let i=1;i<=n;i++){const reason=collisionReason(interpolatePose(from,to,i/n));if(reason)return {reason,fraction:i/n,samples:n};}return null;
}
