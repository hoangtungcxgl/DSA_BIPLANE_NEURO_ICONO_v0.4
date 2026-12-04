import {buildId} from './build-info.js';
import {collisionReason} from './collision.js';
import {pixelHash,syntheticRaster,SIZE} from './imaging.js';
import {geometrySignature,getGeometry,dist,projectWorld,cameraProject} from './geometry.js';
import {getCArmAssembly} from './carm.js';
import {vesselCenter} from './anatomy.js';
export async function run({store:st,imaging:im,renderer,canvas,draw}){
 const tests=[],renderDiagnostics={},assert=(v,msg)=>{if(!v)throw Error(msg||'Assertion failed');};
 const test=(name,fn)=>{try{const details=fn();tests.push({name,pass:true,...details});}catch(e){tests.push({name,pass:false,error:String(e)});}};
 const settle=()=>{let n=0;while(st.get().moving&&n++<700)st.tick(.1);assert(n<700,'Motion timed out');};
 const hash=c=>pixelHash(c.getContext('2d').getImageData(0,0,c.width,c.height).data);
 const preview=p=>hash(syntheticRaster(st.get(),p,{preview:true}));
 const reset=()=>{if(st.get().emergencyStop)st.emergency();st.reset();};
 reset();
 test('Renderer draws non-empty current scene',()=>{renderer.render(st.get());assert(canvas.width>100&&canvas.height>100);if(!renderer.gl){const d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;let max=0;for(let i=0;i<d.length;i+=4)max=Math.max(max,d[i]);assert(max>180,'No equipment drawn');}else assert(renderer.gl.getError()===0,'WebGL error');});
 test('Overview floor does not occlude the far A C-arm rail',()=>{
  if(renderer.gl)return {skipped:true,reason:'Canvas2D-specific regression; GPU requires separate validation.'};
  const s=st.get(),m=getCArmAssembly(s.planes.A),ctx=canvas.getContext('2d');renderer.render(s);
  const scene=renderer.scene,read=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const actual=read();let reference,legacy;
  try{
   // The same equipment without ground is an occlusion reference. Keep normal
   // foreground equipment: a rail hidden by another part must remain hidden.
   renderer.scene=scene.filter(o=>!o.renderLayer);renderer.render(s);reference=read();
   // Negative control reproduces the old single mean-depth queue without
   // restoring an old source file or changing any equipment geometry.
   renderer.scene=scene.map(({renderLayer,...o})=>o);renderer.render(s);legacy=read();
  }finally{renderer.scene=scene;renderer.render(s);}
  const samples=[15,24,33].map(i=>{
   const p=cameraProject(m.arc1[i],s.camera,canvas.clientWidth,canvas.clientHeight);
   const cx=Math.round(p.x*canvas.width/canvas.clientWidth),cy=Math.round(p.y*canvas.height/canvas.clientHeight);
   let best=-1,offset=-1,x=0,y=0;
   for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
    const px=cx+dx,py=cy+dy;if(px<0||py<0||px>=canvas.width||py>=canvas.height)continue;
    const j=(py*canvas.width+px)*4,score=Math.min(...reference.slice(j,j+3));
    if(score>best){best=score;offset=j;x=px;y=py;}
   }
   assert(best>90,`A rail sample ${i} is not a visible opaque reference pixel`);
   const rgb=a=>Array.from(a.slice(offset,offset+3)),expected=rgb(reference);
   const delta=a=>Math.max(...rgb(a).map((v,k)=>Math.abs(v-expected[k])));
   return {railIndex:i,x,y,referenceRGB:expected,actualRGB:rgb(actual),legacyRGB:rgb(legacy),actualDelta:delta(actual),legacyDelta:delta(legacy)};
  });
  renderDiagnostics.floorOcclusion={samples,matchingSamples:samples.filter(p=>p.actualDelta<=3).length,legacyMatchingSamples:samples.filter(p=>p.legacyDelta<=3).length};
  assert(samples.every(p=>p.actualDelta<=3),'Floor occludes A rail: '+JSON.stringify(samples));
  assert(samples.some(p=>p.legacyDelta>20),'Regression fixture no longer reproduces the original ground occlusion');
 });
 test('Live UI collision stops safely and returns focused controls to actual',()=>{
  for(const [id,value]of [['aPrimary','65'],['table-x','20']]){
   reset();const e=document.getElementById(id);e.focus();e.value=value;
   try{e.dispatchEvent(new Event('input',{bubbles:true}));for(let i=0;i<500&&st.get().moving;i++){st.tick(1/60);assert(!collisionReason(st.get()),'Unsafe intermediate pose');}assert(!st.get().moving&&!!st.get().collision,'Unsafe target was not blocked');const actual=id==='aPrimary'?st.get().aPrimary:st.get().table[0]*100;assert(Math.abs(Number(e.value)-actual)<1.01,'Thumb did not return to actual (range step rounding)');assert(!st.get().desiredPose);}
   finally{e.blur();}
  }reset();
 });
 test('A rotation changes A pixels and preserves B pixels',()=>{const a=preview('A'),b=preview('B');st.move({aPrimary:20});settle();assert(preview('A')!==a);assert(preview('B')===b);});
 test('B rotation changes B pixels and preserves A pixels',()=>{reset();const a=preview('A'),b=preview('B');st.move({bPrimary:110});settle();assert(preview('A')===a);assert(preview('B')!==b);});
 test('Table shift changes both live projections',()=>{reset();const a=preview('A'),b=preview('B');st.move({table:[.03,.02,.02]});settle();assert(preview('A')!==a&&preview('B')!==b);});
 test('LIH raw AND displayed pixels unchanged after table motion',()=>{reset();st.set({contrastFrame:2.5});st.acquire();const a=im.hash('A'),b=im.hash('B'),c=document.getElementById('monitor-a');im.draw(c,'A',st.get());const displayed=hash(c);st.move({table:[.03,.02,0]});settle();im.draw(c,'A',st.get());assert(im.hash('A')===a&&im.hash('B')===b);assert(hash(c)===displayed,'Displayed LIH changed');});
 test('Camera orbit changes no acquired or preview image pixels',()=>{reset();st.acquire();const a=im.hash('A'),live=preview('A');st.set({camera:{...st.get().camera,yaw:2.1}});assert(im.hash('A')===a&&preview('A')===live);});
 test('Single A acquisition leaves B raster and counter untouched',()=>{reset();st.acquire();const b=im.hash('B');st.set({planeSelected:'A',contrastFrame:3});st.acquire();assert(im.hash('B')===b);assert(st.get().exposures.A===2&&st.get().exposures.B===1);});
 test('Real mask raster, subtraction and mask invalidation',()=>{reset();st.mask();st.set({mode:'dsa',contrastFrame:2.5});st.acquire();const subtracted=im.hash('A');assert(im.maskValid(st.get(),'A'));st.set({mode:'native'});st.acquire();assert(im.hash('A')!==subtracted);st.move({aSid:1.3});settle();assert(!im.maskValid(st.get(),'A'));st.clearMask();assert(!im.masks.A&&!im.masks.B);});
 test('Roadmap is frozen raster, invalid after table motion',()=>{reset();st.set({contrastFrame:2.5});st.acquire();assert(st.roadmap());assert(im.roadmapValid(st.get(),'A'));const before=hash(im.maps.A.canvas);st.move({table:[.025,0,0]});settle();assert(!im.roadmapValid(st.get(),'A'));assert(hash(im.maps.A.canvas)===before);});
 test('Reset removes held pixels, masks and maps',()=>{reset();assert(!im.frames.A&&!im.frames.B&&!im.masks.A&&!im.maps.A);});
 test('E-STOP blocks UI presets, direct mutation and irradiation',()=>{reset();document.getElementById('btn-stop').click();const before=JSON.stringify(st.get().table);document.querySelector('[data-preset="access"]').click();document.getElementById('btn-center-target').click();st.set({aPrimary:30});st.acquire();assert(st.get().aPrimary===0&&JSON.stringify(st.get().table)===before&&st.get().acquisitions===0&&st.get().emergencyStop);});
 test('Park B differs from Home and prevents paired exposure',()=>{reset();st.preset('park');settle();assert(st.get().bParkZ===-2.15);assert(!st.acquire());st.preset('neuro');settle();assert(st.get().bParkZ===0&&st.acquire());});
 test('Center target projects to center of BOTH images',()=>{reset();st.centerTarget();settle();const target=vesselCenter(st.get().selectedVessel,st.get().table);for(const p of ['A','B']){const q=projectWorld(target,st.get().planes[p]);assert(Math.hypot(q.x,q.y)<1e-8);}});
 test('Selected vessel affects both previews without modifying acquisition',()=>{reset();st.acquire();const saved=im.hash('A'),a=preview('A'),b=preview('B');st.set({selectedVessel:'basilar'});assert(preview('A')!==a&&preview('B')!==b&&im.hash('A')===saved);});
 const testAsync=async(name,fn)=>{try{const details=await fn();tests.push({name,pass:true,...details});}catch(e){tests.push({name,pass:false,error:String(e)});}};
 const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 renderDiagnostics.liveGestures=[];
 for(const fixture of [{id:'aPrimary',values:[5,10,15,20],value:s=>s.aPrimary,changes:['A']},{id:'aCran',values:[2,3,4,5],value:s=>s.aCran,changes:['A']},{id:'bCran',values:[2,3,4,5],value:s=>s.bCran,changes:['B']},{id:'bSid',values:[1.28,1.31,1.34,1.37],value:s=>s.bSid,changes:['B']},{id:'bPrimary',values:[95,100,105,110],value:s=>s.bPrimary,changes:['B']},{id:'table-x',values:[1,2,3,4],value:s=>s.table[0],changes:['A','B']},{id:'table-z',values:[1,2,3,4],value:s=>s.table[2],changes:['A','B']},{id:'aSid',values:[1.23,1.26,1.29,1.32],value:s=>s.aSid,changes:['A']},{id:'table-y',values:[2,3,4,5],value:s=>s.table[1],changes:['A','B']}]){
  await testAsync('Input handler changes mesh and preview before pointerup: '+fixture.id,async()=>{
   reset();const e=document.getElementById(fixture.id);e.focus();draw();const startPose=fixture.value(st.get()),a=preview('A'),b=preview('B'),mesh=renderer.gl?null:hash(canvas),counter=st.get().doseIndex;let pointerUp=false,frames=[];
   e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:44,pointerType:'mouse',buttons:1}));
   try{for(const value of fixture.values){e.value=value;const inputAt=performance.now();e.dispatchEvent(new Event('input',{bubbles:true}));await nextFrame();const before=performance.now();st.tick(1/60);draw();frames.push({input:value,actual:fixture.value(st.get()),beforePointerUp:!pointerUp,inputToPaintMs:+(performance.now()-inputAt).toFixed(2),frameWorkMs:+(performance.now()-before).toFixed(2),A:preview('A'),B:preview('B'),mesh:renderer.gl?'GPU':hash(canvas)});}
    assert(fixture.value(st.get())!==startPose,'No actual motion before release');assert(frames.every(f=>f.beforePointerUp));if(fixture.changes.includes('A'))assert(frames.some(f=>f.A!==a));else assert(frames.every(f=>f.A===a),'Independent A changed');if(fixture.changes.includes('B'))assert(frames.some(f=>f.B!==b));else assert(frames.every(f=>f.B===b),'Independent B changed');if(mesh)assert(frames.some(f=>f.mesh!==mesh),'Mesh pixels unchanged');assert(st.get().doseIndex===counter,'Preview exposed');
    renderDiagnostics.liveGestures.push({control:fixture.id,before:{actual:startPose,A:a,B:b,mesh},eventSource:'authored PointerEvent + input via real UI handler; not native hardware',frames,changedBeforeRelease:true});
   }finally{pointerUp=true;e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:44}));e.dispatchEvent(new Event('change',{bubbles:true}));st.tick(1/60);draw();const r=renderDiagnostics.liveGestures.at(-1);if(r?.control===fixture.id)r.afterRelease={actual:fixture.value(st.get()),A:preview('A'),B:preview('B'),mesh:renderer.gl?'GPU':hash(canvas)};e.blur();}
  });
 }
 test('EStop mid-held pointer: mesh, preview, actual pose freeze; unlock no replay',()=>{
  reset();const e=document.getElementById('aPrimary');e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:46,pointerType:'mouse',buttons:1}));
  e.value=20;e.dispatchEvent(new Event('input',{bubbles:true}));st.tick(.05);draw();assert(st.get().aPrimary>0);
  document.getElementById('btn-stop').click();draw();const actual=st.get().aPrimary,mesh=renderer.gl?null:hash(canvas),a=preview('A'),b=preview('B');
  for(const value of [30,-20,65]){e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}));st.tick(.1);draw();assert(st.get().aPrimary===actual&&!st.get().desiredPose);assert(preview('A')===a&&preview('B')===b);if(mesh)assert(hash(canvas)===mesh);}
  assert(!st.reset(),'Reset bypassed EStop');document.getElementById('btn-stop').click();st.tick(.1);assert(st.get().aPrimary===actual&&!st.get().moving);e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:46}));st.tick(.1);assert(st.get().aPrimary===actual);assert(st.reset());
 });
 test('LIH pixels stay frozen while live UI input changes actual pose',()=>{reset();st.set({contrastFrame:2.5});st.acquire();const a=im.hash('A'),b=im.hash('B'),c=document.getElementById('monitor-a');im.draw(c,'A',st.get());const displayed=hash(c),e=document.getElementById('table-y');e.value=5;e.dispatchEvent(new Event('input',{bubbles:true}));st.tick(.05);im.draw(c,'A',st.get());assert(st.get().table[1]>0&&im.hash('A')===a&&im.hash('B')===b&&hash(c)===displayed);st.cancelLive();});
 test('Anatomy camera, group visibility and access selector do not move table or expose',()=>{reset();document.querySelector('[data-focus="anatomy"]').click();document.querySelector('[data-anatomy-view="top"]').click();assert(st.get().camera.yaw===Math.PI,'Head view incorrectly looks from feet');const r=document.getElementById('region-select');r.value='pelvis';r.dispatchEvent(new Event('change',{bubbles:true}));assert(st.get().camera.target[2]>.5);assert(st.get().table.every(v=>v===0));const v=document.getElementById('vessel-select');v.value='femoral-common-1';v.dispatchEvent(new Event('change',{bubbles:true}));const meta=im.draw(document.getElementById('monitor-a'),'A',st.get());assert(meta.status.includes('NGOÀI TRƯỜNG'));const access=document.getElementById('access-select');access.value='radial-left';access.dispatchEvent(new Event('change',{bubbles:true}));assert(st.get().catheterAccess==='radial-left');assert(st.get().doseIndex===0);});
 reset();const samples=[];for(let i=0;i<12;i++){st.set({camera:{...st.get().camera,yaw:.86+i*.04}});const start=performance.now();renderer.render(st.get());samples.push(performance.now()-start);}reset();renderer.render(st.get());
 return {version:'0.4.0',buildId,recordedAt:new Date().toISOString(),url:location.protocol+'//'+location.host+location.pathname,renderer:renderer.gl?'WebGL2':'Canvas2D',webglVerified:!!renderer.gl,userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight],renderDiagnostics,renderSamplesMs:samples.map(x=>+x.toFixed(2)),medianRenderMs:+samples.sort((a,b)=>a-b)[6].toFixed(2),tests};
}
