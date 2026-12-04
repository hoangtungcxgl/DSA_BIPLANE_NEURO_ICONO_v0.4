import {buildId} from './build-info.js';
import {pixelHash} from './imaging.js';
// Opt-in diagnostic DOM report. Records actual native or authored UI events;
// Read-only unless the explicit QA E-STOP checkbox is armed; it invokes the real button.
export function createInteractionEvidence(store,canvas,enabled){
 if(!enabled)return {frame(){}};
 const details=document.createElement('details');details.className='diagnostic-log';const summary=document.createElement('summary');summary.textContent='Bằng chứng tương tác (QA)';const pre=document.createElement('pre');pre.id='interaction-evidence';const armLabel=document.createElement('label'),arm=document.createElement('input');arm.type='checkbox';arm.id='qa-arm-estop';armLabel.append(arm,document.createTextNode('QA: bấm E-STOP ở input thứ 3 của lượt kéo tiếp theo'));details.append(summary,armLabel,pre);document.body.append(details);
 const reports=[];let active=null;const pose=s=>({emergencyStop:s.emergencyStop,collision:s.collision,desiredPose:s.desiredPose,beamA:s.planes.A.beam,beamB:s.planes.B.beam,sourceA:s.planes.A.source,detectorA:s.planes.A.detector,sourceB:s.planes.B.source,detectorB:s.planes.B.detector,aPrimary:s.aPrimary,aSid:s.aSid,bPrimary:s.bPrimary,bSid:s.bSid,table:[...s.table]});
 const pixels=c=>{try{return pixelHash(c.getContext('2d').getImageData(0,0,c.width,c.height).data);}catch{return 'GPU: use frame/pose evidence';}};
 const snapshot=()=>({mesh:pixels(canvas),A:pixels(document.getElementById('monitor-a')),B:pixels(document.getElementById('monitor-b'))});
 for(const el of document.querySelectorAll('[data-motion],[data-table]')){
  el.addEventListener('pointerdown',e=>{active={control:el.id,pointerType:e.pointerType,trusted:e.isTrusted,pointerDownAt:performance.now(),before:pose(store.get()),beforePixels:snapshot(),inputs:[],frames:[]};});
  el.addEventListener('input',e=>{if(active){active.inputs.push({at:performance.now(),value:Number(el.value),trusted:e.isTrusted});if(arm.checked&&active.inputs.length===3){active.stopTriggeredAt=performance.now();active.stopPose=pose(store.get());active.stopSource='QA calls the real E-STOP button during native pointer gesture';document.getElementById('btn-stop').click();arm.checked=false;}}});
 }
 const end=e=>{if(!active)return;active.pointerUpAt=performance.now();active.endEvent=e.type;active.after=pose(store.get());active.framesBeforeRelease=active.frames.length;active.releasePixels=snapshot();reports.push(active);active=null;pre.textContent=JSON.stringify({version:'0.4.0',buildId,recordedAt:new Date().toISOString(),renderer:canvas.getContext('2d')?'Canvas2D':'WebGL2',reports},null,2);};
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
 return {frame(s){if(!active){const r=reports.at(-1);if(r&&(!r.afterRelease||(!s.moving&&r.afterRelease.moving))){r.afterRelease={at:performance.now(),moving:s.moving,pose:pose(s),pixels:snapshot()};pre.textContent=JSON.stringify({version:'0.4.0',buildId,recordedAt:new Date().toISOString(),renderer:canvas.getContext('2d')?'Canvas2D':'WebGL2',reports},null,2);}return;}if(!active.inputs.length)return;active.frames.push({at:performance.now(),pose:pose(s),pixels:snapshot()});if(active.frames.length>120)active.frames.shift();}};
}
