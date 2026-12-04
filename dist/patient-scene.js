import {vessels,catheterPolyline,syntheticAneurysm,vesselVisible} from './anatomy.js';
export const regionColors={brain:[.97,.31,.28,1],neck:[1,.48,.28,1],arch:[.90,.20,.25,1],'arm-right':[.98,.42,.39,1],'arm-left':[.98,.42,.39,1],pelvis:[.91,.32,.43,1]};
export function patientKey(s){return JSON.stringify([s.showPatient,s.showSkull,s.showVessels,s.showCatheter,s.selectedVessel,s.isolateVessel,s.regionVisibility,s.tissueOpacity,s.vesselScale,s.caseId,s.catheterTarget,s.catheterAccess,s.catheterProgress]);}
let cacheKey='',cache=[];
export function patientScene(s){const key=patientKey(s);if(key===cacheKey)return cache;
 const list=[],sphere=(center,radii,color)=>list.push({kind:'sphere',center,radii,color,patient:true}),tube=(points,r,color,radii)=>list.push({kind:'tube',points,r,color,radii,patient:true});
 const tissue=[.50,.71,.74,s.tissueOpacity],bone=[.77,.82,.77,Math.min(.34,s.tissueOpacity+ .12)];
 if(s.showPatient){
  sphere([0,.005,-.018],[.087,.112,.12],s.showSkull?bone:[.80,.65,.55,.85]);
  sphere([0,-.006,.145],[.048,.05,.08],tissue);sphere([0,-.012,.425],[.174,.11,.22],tissue);sphere([0,-.012,.67],[.147,.1,.16],tissue);sphere([0,-.012,.862],[.15,.1,.13],tissue);
  for(const sign of [-1,1]){
   sphere([sign*.093,-.018,1.124],[.076,.084,.18],tissue);sphere([sign*.09,-.018,1.49],[.058,.068,.23],tissue);
   sphere([sign*.196,-.002,.417],[.038,.041,.145],tissue);sphere([sign*.239,.006,.69],[.034,.034,.13],tissue);sphere([sign*.256,.012,.858],[.039,.024,.056],tissue);
   sphere([sign*.037,-.012,-.045],[.043,.077,.066],[.70,.65,.78,s.tissueOpacity*.5]);
   // Clavicle, first rib, arm bones, pelvis ring: schematic landmarks only.
   tube([[sign*.013,.04,.241],[sign*.065,.035,.244],[sign*.115,.018,.26]],.004,bone);
   tube([[sign*.022,-.025,.26],[sign*.081,-.015,.274],[sign*.108,.02,.29],[sign*.025,.065,.29]],.003,bone);
   tube([[sign*.19,-.005,.32],[sign*.213,-.006,.55]],.006,bone);
   tube([[sign*.227,.002,.57],[sign*.267,.006,.803]],.004,bone);tube([[sign*.211,-.004,.57],[sign*.236,.003,.803]],.004,bone);
   tube([[sign*.04,-.035,.82],[sign*.13,-.025,.84],[sign*.12,.029,.91],[sign*.01,.045,.956]],.006,bone);
   // Same craniocaudal level as the EIA/CFA junction, 10 mm ANTERIOR.
   // Synthetic landmark clearance, not a patient measurement; artery passes behind it.
   tube([[sign*.125,.050,.930],[sign*.076,.038,.949],[sign*.007,.021,.976]],.0018,[.75,.83,.58,.65]);
   list.at(-1).landmark=`inguinal-${sign}`;
   // Inferior teres-major level: schematic band, not a muscle reconstruction.
   tube([[sign*.173,.010,.360],[sign*.192,.010,.360],[sign*.215,.010,.360]],.0018,[.75,.83,.58,.55]);
  }
  sphere([0,-.045,.016],[.017,.018,.035],[.62,.71,.77,.25]);sphere([0,-.062,.04],[.052,.031,.029],[.62,.71,.77,.20]);
  for(let i=0;i<7;i++)sphere([0,-.046,.068+i*.023],[.017,.014,.008],bone);
  tube([[0,-.045,.23],[0,-.055,.55],[0,-.056,.82]],.009,bone);
 }
 if(s.showVessels)for(const v of vessels)if(vesselVisible(v,s)){
  const factor=s.vesselScale||1;tube(v.points,v.radius*factor,s.selectedVessel===v.id?[1,.77,.28,1]:regionColors[v.region],v.radii.map(x=>x*factor));
 }
 if(s.caseId===3)sphere(syntheticAneurysm(),[.004,.005,.004],[1,.67,.26,1]);
 if(s.showCatheter){const p=catheterPolyline(s.catheterTarget,s.catheterProgress,[0,0,0],s.catheterAccess);if(p.length){tube(p,.00065,[1,.96,.82,1]);sphere(p.at(-1),[.0015,.0015,.0015],[1,.77,.28,1]);}}
 cacheKey=key;cache=list;return list;
}
