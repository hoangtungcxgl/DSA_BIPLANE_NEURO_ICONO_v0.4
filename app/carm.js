/* Parameterized educational mechanism. Fixed-radius rigid C rails, telescopic
 * detector, fixed floor anchor and longitudinal ceiling carriage. Two-link
 * universal-joint supports use explicit fixed link lengths (not OEM IK). */
import {add,sub,scale,norm,cross,dot,dist,PARAMS,FLOOR,CEILING} from './geometry.js';
export const FLOOR_ANCHOR=[0,FLOOR+.07,-1.38];
export const RAILS=[[-.37,CEILING-.04,-1.35],[.37,CEILING-.04,-1.35]];
const at=(g,v)=>add(g.isocenter,v);
export function twoLink(start,end,L,hint){
 const d=dist(start,end),axis=norm(sub(end,start));
 const v=norm(sub(hint,scale(axis,dot(hint,axis))));
 const elbow=add(add(start,scale(axis,d/2)),scale(v,Math.sqrt(Math.max(0,L*L-d*d/4))));
 return {points:[start,elbow,end],length:L,reachable:d<=2*L+1e-8};
}
export function getCArmAssembly(g){
 const R=PARAMS[g.plane].radius,out=g.plane==='A'?g.up:scale(g.right,-1);
 const normal=norm(cross(g.beam,out));
 const arc=Array.from({length:49},(_,i)=>{const t=i*Math.PI/48;return at(g,add(scale(g.beam,-R*Math.cos(t)),scale(out,R*Math.sin(t))));});
 const crown=arc[24],sourceHousing=add(g.source,scale(g.beam,-.085)),detectorHousing=add(g.detector,scale(g.beam,.045));
 const carriage=[0,CEILING-.13,g.isocenter[2]];
 const shoulder=g.plane==='A'?[0,-.55,-1.38]:[0,1.40,g.isocenter[2]];
 const support=twoLink(shoulder,crown,g.plane==='A'?.61:.42,g.plane==='A'?[0,0,-1]:[0,0,-1]);
 const parts=[
  {name:`Nguồn ${g.plane}`,center:sourceHousing,size:[.29,.30,.23]},
  {name:`Collimator ${g.plane}`,center:add(g.source,scale(g.beam,.07)),size:[.19,.20,.10]},
  {name:`Detector ${g.plane}`,center:detectorHousing,size:[.36,.42,.09]},
 ];
 return {plane:g.plane,arc,arc1:arc.map(p=>add(p,scale(normal,.048))),arc2:arc.map(p=>add(p,scale(normal,-.048))),
   sourceHousing,detectorHousing,detectorFace:g.detector,collimator:parts[1].center,
   sourceAnchor:arc[0],detectorAnchor:arc.at(-1),crown,radial:out,normal,axes:g.axes,
   pedestal:[...FLOOR_ANCHOR],carriage,shoulder,support,parts:parts.map(p=>({...p,axes:g.axes})),
   detectorSlide:[arc.at(-1),add(detectorHousing,scale(g.beam,.05))],
   sourceMount:[arc[0],add(sourceHousing,scale(g.beam,-.11))]};
}
export function tableAssembly(s){const t=s.table;
 return {base:{center:[0,FLOOR+.06,1.08],size:[.62,.12,.72]},
   column:{center:[0,(FLOOR+.12+(-.19+t[1]))/2,1.08],size:[.26,(-.19+t[1])-(FLOOR+.12),.40]},
   top:{center:add([0,-.17,1.02],t),size:[.50,.065,1.72]},
   headrest:{center:add([0,-.135,-.025],t),size:[.23,.045,.37]},
   head:{center:add([0,.005,-.018],t),radii:[.085,.105,.12]},
   body:{center:add([0,.005,.73],t),size:[.39,.27,1.20]}};
}
