import {rasToWorld,add,lerp,dist,clamp} from './geometry.js';
import {vascularData,accessSites,regions,vascularSchema} from './vascular-data.js';
// Shape-preserving Hermite interpolation (per-axis monotone tangents), no coordinate overshoot.
function smooth(P,r){const out=[],n=P.length,d=P.slice(1).map((p,i)=>p.map((v,k)=>v-P[i][k]));
 const tangents=P.map((p,i)=>p.map((_,k)=>i===0?d[0][k]:i===n-1?d[n-2][k]:d[i-1][k]*d[i][k]<=0?0:2*d[i-1][k]*d[i][k]/(d[i-1][k]+d[i][k])));
 for(let i=0;i<n-1;i++){const count=Math.max(3,Math.min(18,Math.ceil(dist(P[i],P[i+1])/Math.max(2,Math.min(9,r*2)))));for(let j=0;j<count;j++){const t=j/count,t2=t*t,t3=t2*t;out.push(P[i].map((v,k)=>(2*t3-3*t2+1)*v+(t3-2*t2+t)*tangents[i][k]+(-2*t3+3*t2)*P[i+1][k]+(t3-t2)*tangents[i+1][k]));}}
 out.push([...P.at(-1)]);return out;
}
export function partialPolyline(points,f){if(!points.length)return [];const lengths=points.slice(1).map((p,i)=>dist(p,points[i])),total=lengths.reduce((a,b)=>a+b,0),limit=clamp(f,0,1)*total,out=[points[0]];let travelled=0;
 for(let i=0;i<lengths.length;i++){if(travelled+lengths[i]>=limit){out.push(lerp(points[i],points[i+1],(limit-travelled)/(lengths[i]||1)));return out;}out.push(points[i+1]);travelled+=lengths[i];}return out;
}
export function polylineAtFraction(points,f){return partialPolyline(points,f).at(-1);}
export const vessels=vascularData.map(v=>{const sampledMm=smooth(v.pointsMm,v.radiusMm[1]),points=sampledMm.map(rasToWorld),lens=[0];for(let i=1;i<points.length;i++)lens.push(lens.at(-1)+dist(points[i-1],points[i]));const radii= lens.map(l=>(v.radiusMm[0]+(v.radiusMm[1]-v.radiusMm[0])*l/lens.at(-1))/1000);return {...v,controls:v.pointsMm.map(rasToWorld),sampledMm,points,radii,radius:v.radiusMm[0]/1000,lengthMm:lens.at(-1)*1000,units:'mm'};});
export const vesselById=Object.fromEntries(vessels.map(v=>[v.id,v]));
export const graph={nodes:{},edges:[],adjacency:{},schema:vascularSchema};
const nodeId=p=>p.join(','),ensure=p=>{const id=nodeId(p);if(!graph.nodes[id]){graph.nodes[id]={id,pointMm:[...p],point:rasToWorld(p)};graph.adjacency[id]=[];}return id;};
// Every branch endpoint and access point splits its parent's centerline into true graph edges.
for(const v of vessels){ensure(v.pointsMm[0]);ensure(v.pointsMm.at(-1));}for(const a of accessSites)ensure(a.pointMm);
for(const v of vessels){const junctions=v.sampledMm.map((p,i)=>graph.nodes[nodeId(p)]?i:-1).filter(i=>i>=0);v.startNode=nodeId(v.pointsMm[0]);v.endNode=nodeId(v.pointsMm.at(-1));v.edgeIds=[];
 for(let k=1;k<junctions.length;k++){const lo=junctions[k-1],hi=junctions[k],points=v.points.slice(lo,hi+1),id=v.id+':'+(k-1),startNode=nodeId(v.sampledMm[lo]),endNode=nodeId(v.sampledMm[hi]);const e={id,vesselId:v.id,startNode,endNode,points,pointsMm:v.sampledMm.slice(lo,hi+1),radii:v.radii.slice(lo,hi+1),lengthMm:points.slice(1).reduce((sum,p,i)=>sum+dist(points[i],p)*1000,0)};graph.edges.push(e);v.edgeIds.push(id);graph.adjacency[startNode].push({edge:e,reverse:false,to:endNode});graph.adjacency[endNode].push({edge:e,reverse:true,to:startNode});}
}
export const vascularAccess=accessSites.map(a=>({...a,node:nodeId(a.pointMm)}));
export const anatomyRegions=regions;
export const namedTargets=[{id:'m1--1',name:'M1 trái'},{id:'m1-1',name:'M1 phải'},{id:'ica-oph--1',name:'ICA tận trái'},{id:'ica-oph-1',name:'ICA tận phải'},{id:'basilar',name:'Thân nền'},{id:'vert--1',name:'V4 trái'},{id:'vert-1',name:'V4 phải'},{id:'acom',name:'Thông trước'},{id:'a2--1',name:'ACA A2 trái'},{id:'a2-1',name:'ACA A2 phải'}];
const routeCache=new Map();
export function catheterRoute(targetId,accessId='femoral-right'){
 const key=accessId+'|'+targetId;if(routeCache.has(key))return routeCache.get(key);
 const access=vascularAccess.find(a=>a.id===accessId),target=vesselById[targetId];if(!access||!target)return {points:[],edges:[],valid:false};
 const goal=target.endNode,cost={[access.node]:0},previous={},pending=new Set([access.node]);
 while(pending.size){let u=[...pending].reduce((a,b)=>cost[a]<cost[b]?a:b);pending.delete(u);if(u===goal)break;
  for(const link of graph.adjacency[u]){const v=vesselById[link.edge.vesselId];if(v.branchType==='communicating'&&v.id!==targetId)continue;
   // Routing is bidirectional; NOT a model of blood/contrast propagation.
   const c=cost[u]+link.edge.lengthMm;if(c<(cost[link.to]??Infinity)){cost[link.to]=c;previous[link.to]={from:u,...link};pending.add(link.to);}}
 }
 if(!Number.isFinite(cost[goal]))return {points:[],edges:[],valid:false};
 const edges=[];let u=goal;while(u!==access.node){const step=previous[u];if(!step)return {points:[],edges:[],valid:false};edges.unshift(step);u=step.from;}
 const points=[];for(const step of edges){const p=step.reverse?[...step.edge.points].reverse():step.edge.points;for(const q of p)if(!points.length||dist(q,points.at(-1))>1e-12)points.push(q);}
 const result={points,edges:edges.map(s=>({id:s.edge.id,vesselId:s.edge.vesselId,reverse:s.reverse})),valid:true,lengthMm:cost[goal]};routeCache.set(key,result);return result;
}
export function catheterPolyline(targetId,progress=.5,table=[0,0,0],accessId='femoral-right'){return partialPolyline(catheterRoute(targetId,accessId).points,progress).map(p=>add(p,table));}
export function fullPoints(v,table){return v.points.map(p=>add(p,table));}
export function vesselCenter(id,table=[0,0,0]){const v=vesselById[id]||vessels[0];return add(polylineAtFraction(v.points,.5),table);}
export function syntheticAneurysm(table=[0,0,0]){return add(rasToWorld([0,19,10]),table);}
export const m1Occlusion='m1--1';
export const willisTarget=[0,0,0];
export function catheterTipInfo(s){
 const accessId=s?.catheterAccess||'femoral-right',targetId=s?.catheterTarget||'m1--1',progress=clamp(s?.catheterProgress??.88,0,1);
 const route=catheterRoute(targetId,accessId);
 if(!route.valid||!route.edges.length)return null;
 const limit=progress*route.lengthMm;let travelled=0,chosen=route.edges[0];
 for(const step of route.edges){
  const edge=graph.edges.find(e=>e.id===step.id);if(!edge)continue;
  if(travelled+edge.lengthMm>=limit){chosen={...step,edge};break;}
  travelled+=edge.lengthMm;chosen={...step,edge};
 }
 return {vesselId:chosen.vesselId,edge:chosen.edge,reverse:chosen.reverse,vessel:vesselById[chosen.vesselId]};
}
const selectiveCache=new Map();
export function selectiveContrastMap(s){
 const tip=catheterTipInfo(s);
 if(!tip)return new Map();
 const key=`${tip.edge.id}|${s?.caseId||1}`;
 if(selectiveCache.has(key))return selectiveCache.get(key);
 const hops=new Map([[tip.vesselId,0]]);
 const startNode=tip.vesselId==='aortic'?vesselById.aortic.startNode:tip.edge.startNode;
 const distNode=new Map([[startNode,0]]),queue=[startNode];
 while(queue.length){
  const u=queue.shift(),d=distNode.get(u);
  for(const link of graph.adjacency[u]||[]){
   if(link.reverse)continue;
   const v=vesselById[link.edge.vesselId];
   if(!v||v.branchType==='communicating')continue;
   const step=link.edge.vesselId===tip.vesselId?0:1,nd=d+step;
   if(nd<(hops.get(v.id)??Infinity))hops.set(v.id,nd);
   if(nd<(distNode.get(link.to)??Infinity)){distNode.set(link.to,nd);queue.push(link.to);}
  }
 }
 for(const side of ['-1','1']){
  const c6=hops.get('ica-c6-'+side);
  if(c6!==undefined)hops.set('pcom-'+side,c6+1);
 }
 const a1L=hops.get('a1--1'),a1R=hops.get('a1-1');
 if(a1L!==undefined||a1R!==undefined){
  const base=Math.min(a1L??Infinity,a1R??Infinity);
  hops.set('acom',base+1);
 }
 if(selectiveCache.size>48)selectiveCache.clear();
 selectiveCache.set(key,hops);
 return hops;
}
export function contrastVesselPoints(v,caseId,table=[0,0,0]){if(caseId===2&&/^m[234].*--1$/.test(v.id))return [];const p=caseId===2&&v.id==='m1--1'?partialPolyline(v.points,.52):v.points;return p.map(x=>add(x,table));}
export function contrastOpacity(v,t){if(t<=0||!['brain','neck'].includes(v.region)||v.group==='external')return 0;const arrival=.12+v.order*.18;return clamp((t-arrival)/.45,0,1)*clamp((6-t)/1.7,0,1);}
export function selectiveContrastOpacity(v,s,hops=selectiveContrastMap(s)){
 const t=s?.contrastFrame??0;if(t<=0)return 0;
 const hop=hops.get(v.id);if(hop===undefined)return 0;
 const arrival=.06+hop*.14;
 return clamp((t-arrival)/.42,0,1)*clamp((6-t)/1.7,0,1);
}
export function vesselVisible(v,s){return s.showVessels&&(!s.isolateVessel||v.id===s.selectedVessel)&&s.regionVisibility?.[v.region]!==false;}
