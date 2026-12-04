import {getGeometry,clamp,geometrySignature,dist} from './geometry.js';
import {collisionReason,checkPath,interpolatePose,MOTION_KEYS} from './collision.js';
import {vesselCenter} from './anatomy.js';
export const initial=()=>({
 aPrimary:0,aCran:0,bPrimary:90,bCran:0,aSid:1.20,bSid:1.25,aFov:32,bFov:32,bParkZ:0,table:[0,0,0],
 camera:{yaw:.86,pitch:.38,distance:4.65,target:[0,.22,.05]},
 regionVisibility:{},isolateVessel:false,anatomyRegion:'all',tissueOpacity:.16,vesselScale:1,catheterAccess:'femoral-right',selectedVessel:'m1--1',catheterTarget:'m1--1',catheterProgress:.88,caseId:1,
 showPatient:true,showSkull:true,showVessels:true,showCatheter:true,showBeams:true,showCone:false,showLabels:true,
 showIsocenter:true,overlay3d:false,view:'preview',mode:'native',zoom:1,inverted:false,collimation:1,
 planeSelected:'Both',syncAngles:false,fluoroscopy:false,fluoroSeconds:0,acquisitions:0,
 exposures:{A:0,B:0},fluoroFrames:{A:0,B:0},doseIndex:0,
 contrastFrame:0,contrastPlaying:false,playbackSpeed:1,contrastDuration:6,
 holds:{A:null,B:null},masks:{A:null,B:null},roadmaps:{A:null,B:null},roadmap:false,
 desiredPose:null,liveControl:false,emergencyStop:false,moving:false,motionLabel:'Sẵn sàng',collision:'',notice:'',
 lesson:0,lessonBaseline:null,completed:[],actions:[],focus:'lab',revision:0
});
const limits={aPrimary:[-65,65],aCran:[-28,28],bPrimary:[55,125],bCran:[-25,25],aSid:[1.12,1.45],bSid:[1.16,1.50],bParkZ:[-2.15,0]};
const displayKeys=new Set(['regionVisibility','isolateVessel','anatomyRegion','tissueOpacity','vesselScale','catheterAccess','camera','selectedVessel','catheterTarget','catheterProgress','caseId','showPatient','showSkull','showVessels','showCatheter','showBeams','showCone','showLabels','showIsocenter','overlay3d','view','mode','zoom','inverted','collimation','aFov','bFov','planeSelected','syncAngles','playbackSpeed','contrastFrame','focus','lesson','lessonBaseline']);
const derive=s=>({...s,planes:{A:getGeometry('A',s),B:getGeometry('B',s)}});
function freeze(o){if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(freeze);}return o;}
export function createStore(){
 let data=freeze(derive(initial())),queue=[],motion=null,live=null,frameClock=0,recordId=0;
 const listeners=new Set(),events=new Set();
 const emit=(type,planes,extra={})=>events.forEach(f=>f({type,planes,state:data,...extra}));
 const update=patch=>{data=freeze(derive({...data,...patch,revision:data.revision+1}));listeners.forEach(f=>f(data));};
 const note=notice=>{update({notice});return false;};
 const activePlanes=()=>data.planeSelected==='Both'?['A','B']:[data.planeSelected];
 const canExpose=()=>!data.emergencyStop&&!data.moving&&(!activePlanes().includes('B')||Math.abs(data.bParkZ)<.001);
 function validate(pose){for(const k of Object.keys(limits)){if(!Number.isFinite(pose[k])||pose[k]<limits[k][0]||pose[k]>limits[k][1])return `${k}: ngoài giới hạn mô phỏng`;}
  if(!Array.isArray(pose.table)||pose.table.length!==3||pose.table.some((n,i)=>!Number.isFinite(n)||Math.abs(n)>[.20,.12,.27][i]))return 'Bàn ngoài hành trình mô phỏng';return null;}
 function recordAction(name){update({actions:[...data.actions.slice(-79),name]});}
 function makeRecord(plane,type){return {id:++recordId,type,signature:geometrySignature(data,plane),contrastFrame:data.contrastFrame,selectedVessel:data.selectedVessel,geometry:{primary:data.planes[plane].primary,secondary:data.planes[plane].secondary,sid:data.planes[plane].sid,fov:data.planes[plane].fov},table:[...data.table],mode:data.mode};}
 function expose(kind){if(!canExpose())return note(data.emergencyStop?'E-STOP: đang khóa phát tia.':data.moving?'Chờ chuyển động hoàn tất.':'Plane B đang đỗ: chọn Plane A hoặc đưa B về Neuro.');
  const planes=activePlanes(),holds={...data.holds},exposures={...data.exposures},frames={...data.fluoroFrames};
  for(const p of planes){holds[p]=makeRecord(p,kind);if(kind==='fluoro')frames[p]++;else exposures[p]++;}
  update({holds,exposures,fluoroFrames:frames,view:'acquired',acquisitions:data.acquisitions+(kind==='acquire'?1:0),doseIndex:data.doseIndex+planes.length*(kind==='fluoro'?.06:3)});
  emit('capture',planes,{kind});if(kind==='acquire')recordAction('acquire:'+planes.join(''));return true;
 }
 function beginNext(){if(!queue.length){motion=null;update({moving:false,motionLabel:Math.abs(data.bParkZ)>2?'B đã đỗ':'Sẵn sàng'});return;}
  const item=queue.shift(),from=data,to={...data,...item.patch};let duration=.30;
  for(const k of MOTION_KEYS){const delta=k==='table'?dist(from[k],to[k]):Math.abs(from[k]-to[k]);duration=Math.max(duration,delta/(['aPrimary','aCran','bPrimary','bCran'].includes(k)?22:k==='bParkZ'?.65:.14));}
  motion={from,to,elapsed:0,duration};update({moving:true,motionLabel:item.label,fluoroscopy:false,contrastPlaying:false});
 }
 function moveSequence(steps,label){if(data.emergencyStop)return note('E-STOP: đang khóa mọi chuyển động.');
  let start=data;const cleaned=[];
  for(const step of steps){const patch={};for(const k of MOTION_KEYS)if(k in step)patch[k]=step[k];const to={...start,...patch},invalid=validate(to);if(invalid)return note(invalid);
   const hit=checkPath(start,to);if(hit){update({collision:hit.reason,notice:'CHẶN: '+hit.reason+' trên đường chuyển động.'});return false;}
   if(MOTION_KEYS.some(k=>JSON.stringify(start[k])!==JSON.stringify(to[k])))cleaned.push({patch,label});start=to;
  }
  queue=cleaned;motion=null;live=null;update({desiredPose:null,liveControl:false,collision:'',notice:label,fluoroscopy:false});recordAction(label);beginNext();return true;
 }
 const poseOf=s=>Object.fromEntries(MOTION_KEYS.map(k=>[k,k==='table'?[...s.table]:s[k]]));
 const axes=['aPrimary','aCran','bPrimary','bCran','aSid','bSid','bParkZ','tx','ty','tz'];
 const values=s=>[s.aPrimary,s.aCran,s.bPrimary,s.bCran,s.aSid,s.bSid,s.bParkZ,...s.table];
 function follow(dt){
  if(!live||data.emergencyStop||dt<=0)return;
  const current=values(data),target=values(live.target),next=[...current];let settled=true;
  if(!data.moving&&current.every((x,i)=>Math.abs(x-target[i])<1e-8)&&live.velocity.every(v=>Math.abs(v)<1e-8)){if(!live.open){live=null;update({liveControl:false,desiredPose:null});}return;}
  for(let i=0;i<axes.length;i++){
   const maxSpeed=i<4?22:i===6?.65:.14,accel=maxSpeed*6,error=target[i]-current[i];
   // Braking distance bounds desired speed. Velocity survives incoming targets.
   const wanted=Math.sign(error)*Math.min(maxSpeed,Math.sqrt(2*accel*Math.abs(error)));
   live.velocity[i]+=clamp(wanted-live.velocity[i],-accel*dt,accel*dt);
   const step=live.velocity[i]*dt;
   if(Math.sign(step)===Math.sign(error)&&Math.abs(step)>=Math.abs(error)){next[i]=target[i];live.velocity[i]=0;}
   else next[i]+=step;
   if(Math.abs(target[i]-next[i])>1e-8||Math.abs(live.velocity[i])>1e-8)settled=false;
  }
  const patch=Object.fromEntries(axes.slice(0,7).map((k,i)=>[k,next[i]]));patch.table=next.slice(7);
  const invalid=validate({...data,...patch}),hit=invalid||checkPath(data,{...data,...patch})?.reason;
  if(hit){live=null;queue=[];motion=null;update({moving:false,liveControl:false,desiredPose:null,collision:hit,motionLabel:'Dừng tại tư thế an toàn',notice:'CHẶN: '+hit});emit('liveBlocked',[],{reason:hit});return;}
  update({...patch,moving:!settled,liveControl:!settled||live.open,desiredPose:poseOf(live.target),collision:'',motionLabel:settled?'Sẵn sàng':'Đang bám điều khiển'});
  if(settled&&!live.open){live=null;update({liveControl:false,desiredPose:null});}
 }
 const api={
 get:()=>data,
 liveTarget(patch){
  if(data.emergencyStop)return note('E-STOP: đang khóa mọi chuyển động.');
  const previous=live?.target||data,allowed=Object.fromEntries(Object.entries(patch).filter(([k])=>MOTION_KEYS.includes(k)));
  if(data.syncAngles)for(const [a,b]of [['aPrimary','bPrimary'],['aCran','bCran']]){
   if(a in allowed&&!(b in allowed))allowed[b]=previous[b]+allowed[a]-previous[a];
   if(b in allowed&&!(a in allowed))allowed[a]=previous[a]+allowed[b]-previous[b];
  }
  const target={...poseOf(previous),...allowed},invalid=validate(target);if(invalid)return note(invalid);
  if(!live)live={target,velocity:Array(10).fill(0),open:true};else live.target=target;
  queue=[];motion=null;update({desiredPose:poseOf(target),liveControl:true,moving:true,fluoroscopy:false,contrastPlaying:false,collision:'',motionLabel:'Đang bám điều khiển'});return true;
 },
 commitLive(){if(live)live.open=false;},
 cancelLive(reason='Đã hủy điều khiển khi mất tương tác'){
  if(!live)return false;live=null;queue=[];motion=null;update({desiredPose:null,liveControl:false,moving:false,motionLabel:'Đã dừng',notice:reason});return true;
 },subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn);},onEvent(fn){events.add(fn);return()=>events.delete(fn);},notify:note,
 set(patch){
  if(Object.keys(patch).some(k=>MOTION_KEYS.includes(k)))return api.move(patch);
  if(Object.keys(patch).some(k=>!displayKeys.has(k)))return false;
  if(data.emergencyStop&&Object.keys(patch).some(k=>['aFov','bFov','collimation','catheterProgress','catheterTarget','catheterAccess'].includes(k)))return note('E-STOP: điều khiển này đang khóa.');
  if('planeSelected'in patch&&(data.fluoroscopy||data.moving))return note('Ngắt chiếu trước khi đổi plane.');
  if('contrastFrame'in patch)patch={...patch,contrastFrame:clamp(patch.contrastFrame,0,6)};
  if('aFov'in patch)patch={...patch,aFov:clamp(patch.aFov,20,32)};if('bFov'in patch)patch={...patch,bFov:clamp(patch.bFov,20,32)};
  if('collimation'in patch)patch={...patch,collimation:clamp(patch.collimation,.45,1)};
  if('caseId'in patch){api.stopFluoro();emit('clear',['A','B']);update({...patch,holds:{A:null,B:null},masks:{A:null,B:null},roadmaps:{A:null,B:null},roadmap:false,contrastFrame:0,contrastPlaying:false,view:'preview'});return true;}
  update(patch);return true;
 },
 move(patch){const allowed=Object.fromEntries(Object.entries(patch).filter(([k])=>MOTION_KEYS.includes(k)));
  if(data.syncAngles){if('aPrimary'in allowed&&!('bPrimary'in allowed))allowed.bPrimary=data.bPrimary+allowed.aPrimary-data.aPrimary;if('bPrimary'in allowed&&!('aPrimary'in allowed))allowed.aPrimary=data.aPrimary+allowed.bPrimary-data.bPrimary;
   if('aCran'in allowed&&!('bCran'in allowed))allowed.bCran=data.bCran+allowed.aCran-data.aCran;if('bCran'in allowed&&!('aCran'in allowed))allowed.aCran=data.aCran+allowed.bCran-data.bCran;}
  return moveSequence([allowed],'Đang di chuyển');
 },
 preset(name){
  const neutral={aPrimary:0,aCran:0,bPrimary:90,bCran:0};
  if(name==='park')return moveSequence([{bSid:1.50},{bPrimary:90,bCran:0},{bParkZ:-2.15}], 'Park B · lùi về phía đầu');
  if(name==='access')return moveSequence([{bSid:1.50},{bPrimary:90,bCran:0},{bParkZ:-2.15},{aSid:1.45,aPrimary:0,aCran:0}], 'Access · mở vùng tiếp cận');
  if(name==='neuro')return moveSequence([{aSid:1.45,bSid:1.50},{...neutral},{table:[0,0,0]},{bParkZ:0},{aSid:1.20,bSid:1.25}], 'Neuro · hai bình diện');
  if(name==='lao')return moveSequence([{aPrimary:20,aCran:0}], 'A · LAO 20°');
  if(name==='rao')return moveSequence([{aPrimary:-20,aCran:0}], 'A · RAO 20°');
  if(name==='table')return moveSequence([{table:[0,0,0]}],'Bàn về mục tiêu Willis');return false;
 },
 centerTarget(){return api.move({table:vesselCenter(data.selectedVessel).map(v=>-v)});},
 startFluoro(){if(!canExpose())return expose('fluoro');update({fluoroscopy:true,view:'acquired'});frameClock=0;return expose('fluoro');},
 stopFluoro(){if(data.fluoroscopy)update({fluoroscopy:false,notice:'LIH · giữ nguyên ảnh cuối đã thu.'});},
 acquire(){return expose('acquire');},
 mask(){if(!canExpose())return note('Không thể thu mask khi E-STOP, đang di chuyển hoặc B đang đỗ.');
  const planes=activePlanes(),masks={...data.masks},exposures={...data.exposures};
  for(const p of planes){masks[p]=makeRecord(p,'mask');exposures[p]++;}
  update({masks,exposures,doseIndex:data.doseIndex+planes.length*3,notice:'Đã thu mask nền tổng hợp (không thuốc).'});emit('mask',planes);recordAction('mask');return true;
 },
 clearMask(){update({masks:{A:null,B:null},notice:'Đã xóa mask A/B.'});emit('clearMask',['A','B']);},
 inject(){if(!canExpose())return note('Chưa thể bắt đầu chuỗi: kiểm tra E-STOP, chuyển động và Plane B.');
  update({contrastFrame:0,contrastPlaying:false});if(!api.mask())return false;update({mode:'dsa',contrastPlaying:true,fluoroscopy:true,view:'acquired',notice:'Chuỗi tổng hợp: mask → thuốc → trừ ảnh.'});frameClock=0;return expose('fluoro');
 },
 replay(){update({contrastFrame:0,contrastPlaying:true,fluoroscopy:false,view:'preview',notice:'Phát lại mô hình thuốc · không phát tia, không thu ảnh mới.'});},
 pause(){update({contrastPlaying:false,fluoroscopy:false,notice:'Đã dừng chuỗi · giữ ảnh thu gần nhất.'});},
 roadmap(){if(data.roadmap){update({roadmap:false});return true;}const planes=activePlanes(),maps={...data.roadmaps};
  for(const p of planes){const h=data.holds[p];if(!h||(h.contrastFrame<.5||h.contrastFrame>5.4)||h.signature!==geometrySignature(data,p))return note('Thu ảnh có thuốc ở hình học hiện tại trước khi lưu roadmap 2D.');maps[p]={...h};}
  update({roadmaps:maps,roadmap:true,notice:'Đã lưu raster roadmap 2D; đổi hình học sẽ mất đăng ký.'});emit('roadmap',planes);recordAction('roadmap');return true;
 },
 emergency(){const on=!data.emergencyStop;queue=[];motion=null;live=null;update({desiredPose:null,liveControl:false,emergencyStop:on,moving:false,fluoroscopy:false,contrastPlaying:false,motionLabel:on?'E-STOP':'Đã mở khóa',notice:on?'E-STOP · khóa chuyển động và phát tia.':'Đã mở khóa mô phỏng.'});},
 reset(){if(data.emergencyStop)return note('Mở E-STOP trước khi reset.');queue=[];motion=null;live=null;frameClock=0;recordId=0;data=freeze(derive(initial()));emit('clear',['A','B']);listeners.forEach(f=>f(data));return true;},
 complete(id){if(!data.completed.includes(id))update({completed:[...data.completed,id]});},action:recordAction,
 tick(dt){dt=clamp(dt,0,.1);
  if(live)follow(dt);
  if(motion&&!data.emergencyStop){motion.elapsed+=dt;const f=clamp(motion.elapsed/motion.duration,0,1),t=f*f*(3-2*f);const pose=interpolatePose(motion.from,motion.to,t);update(Object.fromEntries(MOTION_KEYS.map(k=>[k,pose[k]])));if(f>=1)beginNext();}
  if(data.contrastPlaying){const n=Math.min(6,data.contrastFrame+dt*data.playbackSpeed);update({contrastFrame:n});if(n>=6)update({contrastPlaying:false,fluoroscopy:false});}
  if(data.fluoroscopy&&!data.emergencyStop){update({fluoroSeconds:data.fluoroSeconds+dt});frameClock+=dt;if(frameClock>=1/8){frameClock=0;expose('fluoro');}}
 }
 };return api;
}
export const store=createStore();
export const tick=dt=>store.tick(dt);
