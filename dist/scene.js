import {patientScene,patientKey} from './patient-scene.js';
/* Shared primitive scene consumed by BOTH renderers. No renderer owns geometry. */
import {add,scale,FLOOR,CEILING,ISO} from './geometry.js';
import {getCArmAssembly,tableAssembly,RAILS} from './carm.js';
import {vessels,fullPoints,catheterPolyline,syntheticAneurysm,vesselCenter} from './anatomy.js';
export const colors={white:[.89,.93,.96,1],gray:[.52,.63,.70,1],dark:[.10,.19,.25,1],blue:[.24,.68,.91,1],mint:[.31,.83,.75,1],gold:[1,.67,.26,1]};
export function sceneKey(s){return JSON.stringify([s.focus,patientKey(s),s.aPrimary,s.aCran,s.bPrimary,s.bCran,s.aSid,s.bSid,s.bParkZ,s.table,s.selectedVessel,s.caseId,s.catheterProgress,s.catheterTarget,s.showVessels,s.showPatient,s.showSkull,s.showCatheter,s.showBeams,s.showCone,s.showIsocenter,s.aFov,s.bFov,s.collimation]);}
export function buildScene(s){const list=[];if(s.focus==='anatomy')return patientScene(s).map(o=>({...o,offset:s.table}));
 const box=(center,size,color,axes)=>list.push({kind:'box',center,size,color,axes});
 const tube=(points,r,color)=>list.push({kind:'tube',points,r,color});
 const sphere=(center,radii,color)=>list.push({kind:'sphere',center,radii,color});
 const quad=(points,color)=>list.push({kind:'quad',points,color});
 box([0,FLOOR-.045,.15],[6.5,.09,7], [.10,.17,.23,1]);
 list.at(-1).renderLayer='floor';
 for(let x=-3;x<=3;x+=.5)tube([[x,FLOOR+.002,-3.3],[x,FLOOR+.002,3.5]],.0018,[.21,.32,.40,1]);
 for(let z=-3;z<=3.5;z+=.5)tube([[-3.2,FLOOR+.002,z],[3.2,FLOOR+.002,z]],.0018,[.21,.32,.40,1]);
 for(const primitive of list.slice(1))primitive.renderLayer='floor-grid';
 // No ceiling slab: rail positions remain visible from above.
 for(const c of RAILS){box(c,[.095,.095,4.5],colors.gray);box(add(c,[0,.047,0]),[.19,.025,4.5],colors.white);}
 const table=tableAssembly(s);
 box(table.base.center,table.base.size,colors.white);
 box(table.column.center,table.column.size,colors.gray);
 box(table.top.center,table.top.size,[.19,.29,.34,1]);
 box(add(table.top.center,[0,.043,0]),[.49,.026,1.70],[.34,.47,.53,1]);
 box(table.headrest.center,table.headrest.size,[.33,.47,.52,1]);
 for(const plane of ['A','B']){
  const g=s.planes[plane],m=getCArmAssembly(g),col=plane==='A'?colors.blue:colors.mint;
  tube(m.arc1,.049,colors.white);tube(m.arc2,.049,colors.gray);
  for(const i of [2,10,20,30,40,46])tube([m.arc1[i],m.arc2[i]],.031,colors.gray);
  tube(m.support.points,.066,colors.white);for(const p of m.support.points)sphere(p,[.09,.09,.09],colors.gray);
  tube(m.sourceMount,.048,colors.white);
  // A long outer track with a sliding inner rod: fixed C rail does not deform with SID.
  tube(m.detectorSlide,.032,colors.gray);
  tube([m.detectorSlide[0],add(m.detectorSlide[0],scale(g.beam,-.20))],.051,colors.white);
  box(m.sourceHousing,[.29,.30,.23],colors.white,m.axes);
  box(add(m.sourceHousing,scale(g.beam,-.12)),[.24,.25,.018],colors.gold,m.axes);
  box(m.collimator,[.19,.20,.10],colors.gray,m.axes);
  box(add(m.collimator,scale(g.beam,.055)),[.145,.15,.016],colors.dark,m.axes);
  box(m.detectorHousing,[.36,.42,.09],colors.white,m.axes);
  box(add(g.detector,scale(g.beam,-.004)),[.32,.38,.012],colors.dark,m.axes);
  box(add(add(g.detector,scale(g.up,-.20)),scale(g.beam,-.011)),[.32,.020,.017],col,m.axes);
  box(m.crown,[.23,.18,.17],colors.white,m.axes);
  if(plane==='A'){
   box(m.pedestal,[.55,.14,.62],colors.white);
   box([0,-.79,-1.38],[.27,.51,.32],colors.gray);
   sphere(m.shoulder,[.12,.12,.12],colors.white);
  }else{
   box(m.carriage,[.85,.15,.42],colors.white);
   box(add(m.carriage,[0,-.17,0]),[.22,.22,.25],colors.gray);
  }
  if(!g.parked&&s.showBeams)tube([g.source,g.detector],.0026,[...col.slice(0,3),.68]);
  if(!g.parked&&s.showCone){
   const f=g.fov*s.collimation/2;
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>add(g.detector,add(scale(g.right,x*f),scale(g.up,y*f))));
   for(let i=0;i<4;i++){quad([g.source,corners[i],corners[(i+1)%4],g.source],[...col.slice(0,3),.065]);tube([g.source,corners[i]],.001,[...col.slice(0,3),.34]);}
  }
 }
 if(s.showIsocenter){for(const v of [[.032,0,0],[0,.032,0],[0,0,.032]])tube([scale(v,-1),v],.0015,[.97,.83,.30,1]);sphere(ISO,[.003,.003,.003],colors.gold);}
 // A small console outside the head and central beam area.
 box([1.75,.35,.95],[.78,.48,.07],colors.dark);
 box([1.75,.35,.908],[.71,.40,.012],[.10,.33,.41,1]);
 tube([[1.75,FLOOR+.05,1],[1.75,.35,1]],.035,colors.gray);
 box([1.75,FLOOR+.03,1],[.44,.05,.39],colors.gray);
 return [...list,...patientScene(s).map(o=>({...o,offset:s.table}))];
}
