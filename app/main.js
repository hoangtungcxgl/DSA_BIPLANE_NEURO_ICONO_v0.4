import {createInteractionEvidence} from './interaction-evidence.js';
import {store,tick} from './state.js';
import {LabRenderer} from './renderer.js';
import {FallbackRenderer} from './fallback.js';
import {ImagingSession} from './imaging.js';
import {vessels,vesselById,vesselCenter,namedTargets,anatomyRegions,vascularAccess,catheterRoute,catheterTipInfo,vesselVisible} from './anatomy.js';
import {angleBetween,angleText,cameraProject,clamp,dist,add,geometrySignature} from './geometry.js';
import {getCArmAssembly} from './carm.js';
import {lessons,evaluateLesson} from './lessons.js';
const $=id=>document.getElementById(id),txt=(id,t)=>{const el=$(id);if(el&&el.textContent!==String(t))el.textContent=t;};
const params=new URLSearchParams(location.search),imaging=new ImagingSession(store);
let renderer,canvas=$('lab-canvas'),last=performance.now(),renderAt=0,lastRevision=-1,toastTimer,fluoroTimer,down,largePlane='A',lessonBaseline=null;
try{if(params.has('fallback'))throw Error('Chế độ fallback được yêu cầu');renderer=new LabRenderer(canvas);txt('scene-status','WebGL2 · GPU');}
catch(e){const c=canvas.cloneNode();canvas.replaceWith(c);canvas=c;renderer=new FallbackRenderer(canvas);txt('scene-status','Canvas2D · CPU');$('scene-status').title=String(e);}
const cameras={
 room:{yaw:.86,pitch:.38,distance:4.65,target:[0,.22,.05]},foot:{yaw:0,pitch:.18,distance:4.50,target:[0,.24,0]},
 head:{yaw:Math.PI,pitch:.20,distance:4.70,target:[0,.22,-.20]},side:{yaw:-Math.PI/2,pitch:.06,distance:4.75,target:[0,.23,.03]},
 top:{yaw:0,pitch:1.535,distance:5.70,target:[0,.10,-.24]},
 'source-a':{yaw:.83,pitch:-.16,distance:2.45,target:[0,-.28,-.10]},'source-b':{yaw:-1.15,pitch:.28,distance:3.0,target:[-.15,.24,0]},
 iso:{yaw:.7,pitch:.32,distance:.65,target:[0,.01,-.02]}
};
function cameraPreset(name){store.set({camera:{...cameras[name]}});document.querySelectorAll('[data-camera]').forEach(e=>e.classList.toggle('active',e.dataset.camera===name));}
function toast(message){txt('alert',message);$('alert').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('alert').classList.remove('visible'),4800);}
// One input stream, latest target only; release commits without restarting motion.
for(const e of document.querySelectorAll('[data-motion],[data-table]')){
 const rollback=()=>{e.value=e.dataset.motion?store.get()[e.dataset.motion]:store.get().table[+e.dataset.table]*100;};
 e.addEventListener('input',()=>{
  const s=store.get();let patch;
  if(e.dataset.motion)patch={[e.dataset.motion]:Number(e.value)};
  else{const table=[...(s.desiredPose?.table||s.table)];table[+e.dataset.table]=Number(e.value)/100;patch={table};}
  if(!store.liveTarget(patch))rollback();
 });
 e.addEventListener('change',()=>store.commitLive());
 e.addEventListener('pointerup',()=>store.commitLive());
 e.addEventListener('pointercancel',()=>{store.cancelLive();rollback();});
 e.addEventListener('blur',()=>{store.cancelLive();rollback();});
}
store.onEvent(e=>{if(e.type==='liveBlocked')for(const el of document.querySelectorAll('[data-motion],[data-table]'))el.value=el.dataset.motion?store.get()[el.dataset.motion]:store.get().table[+el.dataset.table]*100;});
for(const e of document.querySelectorAll('[data-input]'))e.addEventListener('input',()=>{if(e.dataset.input==='contrastFrame'){store.pause();store.set({view:'preview'});}store.set({[e.dataset.input]:Number(e.value)});});
for(const e of document.querySelectorAll('[data-toggle]'))e.addEventListener('change',()=>store.set({[e.dataset.toggle]:e.checked}));
for(const e of document.querySelectorAll('[data-preset]'))e.addEventListener('click',()=>store.preset(e.dataset.preset));
for(const e of document.querySelectorAll('[data-camera]'))e.addEventListener('click',()=>cameraPreset(e.dataset.camera));
for(const e of document.querySelectorAll('[data-view]'))e.addEventListener('click',()=>{store.stopFluoro();store.set({view:e.dataset.view});});
for(const e of document.querySelectorAll('[data-focus]'))e.addEventListener('click',()=>{const f=e.dataset.focus;store.set({focus:f});if(f==='anatomy')anatomyCamera('front');if(f==='lab')cameraPreset('room');});
$('btn-panel').onclick=()=>{$('workspace').classList.toggle('panel-hidden');txt('btn-panel',$('workspace').classList.contains('panel-hidden')?'Hiện điều khiển':'Ẩn điều khiển');lastRevision=-1;};
$('btn-reset').onclick=()=>{clearTimeout(fluoroTimer);if(store.reset()){lessonBaseline=null;txt('lesson-feedback','');cameraPreset('room');}};
$('btn-center-target').onclick=()=>store.centerTarget();
$('btn-focus-target').onclick=()=>store.set({camera:{...cameras.iso,target:vesselCenter(store.get().selectedVessel,store.get().table),distance:.50}});
$('btn-help').onclick=()=>$('help-dialog').showModal();for(const e of document.querySelectorAll('[data-close]'))e.onclick=()=>$(e.dataset.close).close();
$('btn-acquire').onclick=()=>store.acquire();$('btn-contrast').onclick=()=>store.inject();$('btn-roadmap').onclick=()=>store.roadmap();$('btn-mask').onclick=()=>store.mask();$('btn-clear-mask').onclick=()=>store.clearMask();
$('btn-pause').onclick=()=>store.pause();$('btn-replay').onclick=()=>store.replay();$('playback-speed').onchange=e=>store.set({playbackSpeed:Number(e.target.value)});
$('btn-stop').onclick=()=>{clearTimeout(fluoroTimer);store.emergency();};
$('btn-fluoro').onclick=()=>{if(store.get().fluoroscopy){clearTimeout(fluoroTimer);store.stopFluoro();}else if(store.startFluoro()){clearTimeout(fluoroTimer);fluoroTimer=setTimeout(()=>{store.stopFluoro();store.notify('Đã ngắt fluoro cảm ứng sau 8 giây.');},8000);}};
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!['INPUT','BUTTON','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)){e.preventDefault();store.startFluoro();}});
window.addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();store.stopFluoro();}});
window.addEventListener('blur',()=>{store.stopFluoro();store.cancelLive();});document.addEventListener('visibilitychange',()=>{if(document.hidden){store.stopFluoro();store.cancelLive();}});
for(const v of vessels){const o=document.createElement('option');o.value=v.id;o.textContent=v.label;$('vessel-select').append(o);}
$('vessel-select').onchange=e=>store.set({selectedVessel:e.target.value});
$('vessel-search').addEventListener('input',()=>{const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d'),q=norm($('vessel-search').value);for(const option of $('vessel-select').options)option.hidden=!norm(option.textContent+' '+option.value).includes(q);});
for(const a of vascularAccess){const o=document.createElement('option');o.value=a.id;o.textContent=a.name;$('access-select').append(o);}
$('access-select').onchange=e=>store.set({catheterAccess:e.target.value});
for(const [id,label]of anatomyRegions){const o=document.createElement('option');o.value=id;o.textContent=label;$('region-select').append(o);if(id==='all')continue;const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=true;c.dataset.region=id;c.onchange=()=>store.set({regionVisibility:{...store.get().regionVisibility,[id]:c.checked}});l.append(c,document.createTextNode(label));$('region-toggles').append(l);}
let anatomyView='front';
function anatomyCamera(view=anatomyView){anatomyView=view;const s=store.get(),vs=vessels.filter(v=>s.anatomyRegion==='all'||v.region===s.anatomyRegion),ps=vs.flatMap(v=>v.points),lo=[0,1,2].map(k=>Math.min(...ps.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...ps.map(p=>p[k]))),target=lo.map((v,k)=>(v+hi[k])/2+s.table[k]),span=Math.max(...hi.map((x,k)=>x-lo[k]));store.set({camera:{yaw:view==='side'?Math.PI/2:view==='top'?Math.PI:0,pitch:view==='front'?1.535:view==='top'?.02:0,distance:Math.max(.31,span*1.72),target}});}
$('region-select').onchange=e=>{store.set({anatomyRegion:e.target.value});anatomyCamera();};
for(const e of document.querySelectorAll('[data-anatomy-view]'))e.onclick=()=>anatomyCamera(e.dataset.anatomyView);

for(const t of namedTargets){const o=document.createElement('option');o.value=t.id;o.textContent=t.name;$('catheter-select').append(o);}
$('catheter-select').onchange=e=>store.set({catheterTarget:e.target.value,selectedVessel:e.target.value});
$('case-select').onchange=e=>store.set({caseId:Number(e.target.value)});
$('mode-select').onchange=e=>store.set({mode:e.target.value});$('plane-select').onchange=e=>store.set({planeSelected:e.target.value});
for(const [i,l] of lessons.entries()){const o=document.createElement('option');o.value=i;o.textContent=String(i+1).padStart(2,'0')+' · '+l[0];$('lesson-select').append(o);}
$('lesson-select').onchange=e=>{store.set({lesson:+e.target.value});lessonBaseline=null;txt('lesson-feedback','');};
$('lesson-start').onclick=()=>{lessonBaseline=store.get();txt('lesson-feedback','Đã ghi mốc bắt đầu. Thực hiện yêu cầu rồi bấm Kiểm tra.');if(store.get().lesson===1)store.set({selectedVessel:'m1--1'});};
$('lesson-check').onclick=()=>{const s=store.get(),[pass,feedback]=evaluateLesson(s.lesson,s,lessonBaseline,$('prediction').value);txt('lesson-feedback',feedback);if(pass)store.complete(s.lesson);};
for(const e of document.querySelectorAll('[data-enlarge]'))e.onclick=()=>{largePlane=e.dataset.enlarge;txt('large-title','Plane '+largePlane);$('monitor-dialog').showModal();lastRevision=-1;};
// Camera is display-only, never enters geometrySignature or acquisition transforms.
canvas.addEventListener('pointerdown',e=>{const c=store.get().camera;down={x:e.clientX,y:e.clientY,c,shift:e.shiftKey,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,c=down.c;if(Math.abs(dx)+Math.abs(dy)>4)down.moved=true;store.set({camera:down.shift?{...c,target:[c.target[0]-dx*c.distance*.0016,c.target[1]+dy*c.distance*.0016,c.target[2]]}:{...c,yaw:c.yaw-dx*.008,pitch:clamp(c.pitch+dy*.006,-1.48,1.54)}});});
canvas.addEventListener('pointerup',e=>{if(down&&!down.moved)pick(e);down=null;});canvas.addEventListener('pointercancel',()=>down=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();const c=store.get().camera;store.set({camera:{...c,distance:clamp(c.distance*Math.exp(e.deltaY*.0012),.25,12)}});},{passive:false});
function pick(e){const r=canvas.getBoundingClientRect(),s=store.get(),q={x:e.clientX-r.left,y:e.clientY-r.top};let best=12,id;
 for(const v of vessels.filter(v=>vesselVisible(v,s)))for(const p of v.points){const px=cameraProject(add(p,s.table),s.camera,r.width,r.height),d=Math.hypot(px.x-q.x,px.y-q.y);if(px.depth>0&&d<best){best=d;id=v.id;}}
 if(id)store.set({selectedVessel:id});
}
const tags={};for(const [id,text,cls] of [['source-a','Nguồn A','source-a'],['detector-a','Detector A','detector-a'],['source-b','Nguồn B','source-b'],['detector-b','Detector B','detector-b'],['iso','Isocenter','iso']]){const e=document.createElement('button');e.textContent=text;e.className='part-label '+cls;e.onclick=()=>{store.action('identify:'+text);store.notify(text==='Isocenter'?'Isocenter cơ khí cố định; mục tiêu giải phẫu di chuyển cùng mặt bàn.':text+(text.startsWith('Nguồn')?' · đầu phát tia X':' · mặt thu hướng về nguồn'));};$('equipment-labels').append(e);tags[id]=e;}
function labels(s){const w=canvas.clientWidth,h=canvas.clientHeight,placed=[];
 const pts={iso:[0,0,0]};for(const p of ['A','B']){const m=getCArmAssembly(s.planes[p]);pts['source-'+p.toLowerCase()]=m.sourceHousing;pts['detector-'+p.toLowerCase()]=m.detectorHousing;}
 for(const id of ['source-a','detector-a','source-b','detector-b','iso']){const e=tags[id],p=cameraProject(pts[id],s.camera,w,h);e.hidden=s.focus==='anatomy'||!s.showLabels||p.depth<.07||p.x<-25||p.x>w+25||p.y<0||p.y>h;if(e.hidden)continue;
  let x=clamp(p.x,45,w-45),y=clamp(p.y+(id.startsWith('source')?24:-22),55,h-34);for(let n=0;n<6&&placed.some(q=>Math.abs(q.x-x)<88&&Math.abs(q.y-y)<25);n++)y=clamp(y+27,55,h-29);
  placed.push({x,y});e.style.left=x+'px';e.style.top=y+'px';
 }
}
let lastNotice='';
function sync(s){
 for(const k of ['aPrimary','aCran','bPrimary','bCran','aSid','bSid','aFov','bFov','zoom','collimation']){const e=$(k);if(document.activeElement!==e||s.emergencyStop||(!s.liveControl&&!s.moving))e.value=s[k];txt(k+'-output',k.endsWith('Sid')?(s[k]*100).toFixed(0)+' cm':k.endsWith('Fov')?s[k].toFixed(0)+' cm':k==='zoom'?s[k].toFixed(1)+'×':k==='collimation'?Math.round(s[k]*100)+'%':s[k].toFixed(0)+'°');}
 for(const k of ['aPrimary','aCran','bPrimary','bCran','aSid','bSid'])if(s.desiredPose&&Math.abs(s.desiredPose[k]-s[k])>1e-6){const f=x=>k.endsWith('Sid')?(x*100).toFixed(1)+' cm':x.toFixed(1)+'°';txt(k+'-output','Thực '+f(s[k])+' · đích '+f(s.desiredPose[k]));}
 for(const [i,k] of ['x','y','z'].entries()){const e=$('table-'+k);if(document.activeElement!==e||s.emergencyStop||(!s.liveControl&&!s.moving))e.value=s.table[i]*100;txt('table-'+k+'-output',(s.table[i]*100).toFixed(1)+' cm'+(s.desiredPose?' · đích '+(s.desiredPose.table[i]*100).toFixed(1):''));}
 for(const e of document.querySelectorAll('[data-toggle]'))e.checked=!!s[e.dataset.toggle];for(const e of document.querySelectorAll('[data-region]'))e.checked=s.regionVisibility[e.dataset.region]!==false;
 for(const e of document.querySelectorAll('[data-view]'))e.classList.toggle('active',e.dataset.view===s.view);
 for(const e of document.querySelectorAll('[data-focus]'))e.classList.toggle('active',e.dataset.focus===s.focus);
 const ws=$('workspace'),hidden=ws.classList.contains('panel-hidden');ws.className='workspace '+s.focus+(hidden?' panel-hidden':'');
 $('training-panel').hidden=s.focus!=='training';
 $('anatomy-tools').hidden=s.focus!=='anatomy';txt('scale-label',s.vesselScale.toFixed(1)+'× · chỉ 3D');
 txt('view-title',s.focus==='anatomy'?'Một mạng mạch. Bốn ngõ vào.':s.focus==='training'?'Học bằng thao tác.':s.focus==='images'?'Hình học hiện tại / ảnh đã thu.':'Hai bình diện. Một mục tiêu.');
 txt('a-status',angleText(s.aPrimary,s.aCran));txt('b-status',Math.abs(s.bParkZ)>.01?'B ĐANG RỜI TÂM':angleText(s.bPrimary,s.bCran));
 const angle=angleBetween(s.planes.A,s.planes.B);txt('axis-angle',angle.toFixed(1)+'°');txt('metric-axes',Math.abs(s.bParkZ)>.01?'B rời isocenter':angle.toFixed(1)+'° · chung tâm');
 txt('metric-target',(dist(vesselCenter(s.selectedVessel,s.table),[0,0,0])*1000).toFixed(1)+' mm');txt('metric-table',s.table.map(x=>(x*100).toFixed(1)).join(' / ')+' cm');
 txt('selected-label',vesselById[s.selectedVessel]?.label);const vessel=vesselById[s.selectedVessel];txt('vessel-description',vessel?`${vessel.label} · bán kính ${vessel.radiusMm.map(x=>x.toFixed(2)).join(' → ')} mm (ước lệ) · dài ${vessel.lengthMm.toFixed(0)} mm. ${vessel.segment||vessel.region}. LIH giữ nguyên lần thu.`:'');
 $('vessel-select').value=s.selectedVessel;$('catheter-select').value=s.catheterTarget;$('access-select').value=s.catheterAccess;$('region-select').value=s.anatomyRegion;const route=catheterRoute(s.catheterTarget,s.catheterAccess);txt('route-description',route.valid?`${route.edges.length} cạnh liên tục · ${(route.lengthMm/10).toFixed(1)} cm centerline · chỉ minh họa đường đi`:'Không có tuyến hợp lệ');$('case-select').value=s.caseId;$('mode-select').value=s.mode;$('plane-select').value=s.planeSelected;
 if(document.activeElement!==$('catheterProgress'))$('catheterProgress').value=s.catheterProgress;txt('catheter-progress-output',Math.round(s.catheterProgress*100)+'%');
 if(document.activeElement!==$('contrastFrame'))$('contrastFrame').value=s.contrastFrame;txt('contrast-output',s.contrastFrame.toFixed(2)+' s');
 const tip=catheterTipInfo(s),tipText=tip?.vessel?` · đầu catheter tại ${tip.vessel.label}`:'';
 txt('case-description',s.caseId===2?'M1 trái bị ngắt giữa đoạn; M2/M3/M4 phía xa không đổ thuốc. Chưa mô hình hóa bàng hệ.':s.caseId===3?'Túi phình ACom ước lệ; bơm chọn lọc từ vị trí đầu catheter'+tipText+'.':'Bơm thuốc chọn lọc xuôi dòng từ đầu catheter'+(tipText||' · chọn ngõ vào và tiến/lui catheter')+'.');
 txt('motion-status',s.motionLabel+(s.desiredPose?' · yêu cầu A '+s.desiredPose.aPrimary.toFixed(1)+'° / thực '+s.aPrimary.toFixed(1)+'° · Y '+(s.desiredPose.table[1]*100).toFixed(1)+' / '+(s.table[1]*100).toFixed(1)+' cm':''));txt('collision-status',s.collision?'CHẶN · '+s.collision:'');document.body.classList.toggle('estopped',s.emergencyStop);
 txt('btn-stop',s.emergencyStop?'MỞ KHÓA E-STOP':'■ E-STOP');$('btn-fluoro').classList.toggle('active',s.fluoroscopy);$('btn-roadmap').classList.toggle('active',s.roadmap);
 const seconds=Math.floor(s.fluoroSeconds);txt('fluoro-time',String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'));txt('dose-index',s.doseIndex.toFixed(1));txt('expo-counts',s.exposures.A+' / '+s.exposures.B);txt('frame-counts',s.fluoroFrames.A+' / '+s.fluoroFrames.B);
 txt('hold-note',s.view==='preview'?'Xem trước: không phát tia, không tăng bộ đếm.':'LIH giữ raster + thông số ở lần thu, kể cả khi hình học hiện tại đổi.');
 txt('lesson-description',lessons[s.lesson][1]);txt('lesson-score',s.completed.length+'/7');$('lesson-select').value=s.lesson;$('prediction').style.display=s.lesson===2?'block':'none';
 for(const e of document.querySelectorAll('[data-motion],[data-table],[data-preset],#btn-center-target,#btn-acquire,#btn-contrast,#btn-mask,#btn-fluoro'))e.disabled=s.emergencyStop;
 if(s.notice&&s.notice!==lastNotice){lastNotice=s.notice;toast(s.notice);}
}
store.subscribe(sync);sync(store.get());
const interactionEvidence=createInteractionEvidence(store,canvas,params.has('diagnostics'));
const times=[];let lastSize='';
function draw(){const s=store.get(),t=performance.now();renderer.render(s);labels(s);for(const p of ['A','B']){const id=p.toLowerCase(),m=imaging.draw($('monitor-'+id),p,s);txt('status-'+id,m.status);txt('angles-'+id,m.angles);txt('detail-'+id,m.detail);txt('warning-'+id,[m.mask,m.roadmap,m.overlay].filter(Boolean).join(' · '));}
 if($('monitor-dialog').open){const m=imaging.draw($('large-monitor'),largePlane,s);txt('large-caption',[m.status,m.angles,m.detail,m.mask,m.roadmap].filter(Boolean).join(' · '));}
 interactionEvidence.frame(s);times.push(performance.now()-t);if(times.length>80)times.shift();txt('perf-tag',(times.reduce((a,b)=>a+b,0)/times.length).toFixed(1)+' ms / lần vẽ');}
function loop(now){const dt=clamp((now-last)/1000,0,.1);last=now;tick(dt);const size=canvas.clientWidth+':'+canvas.clientHeight;
 if(now>=renderAt&&(store.get().revision!==lastRevision||size!==lastSize)){
  try{draw();lastRevision=store.get().revision;lastSize=size;}catch(e){txt('scene-status','Lỗi render');console.error(e);}renderAt=now+(store.get().moving?0:33);
 }requestAnimationFrame(loop);
}
if(!params.has('selftest'))requestAnimationFrame(loop);window.addEventListener('resize',()=>lastRevision=-1);
if(params.has('selftest'))import('./selftest.js').then(async({run})=>{const result=await run({store,imaging,renderer,canvas,draw});const pre=document.createElement('pre');pre.id='selftest-results';pre.className='selftest-panel';pre.textContent=JSON.stringify(result,null,2);pre.onclick=()=>pre.remove();document.body.append(pre);document.documentElement.dataset.selftest=result.tests.every(t=>t.pass)?'PASS':'FAIL';lastRevision=-1;requestAnimationFrame(loop);});
