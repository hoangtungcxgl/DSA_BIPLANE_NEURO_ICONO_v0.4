import test from 'node:test';import assert from 'node:assert/strict';
import {vessels,vesselById as by,graph,vascularAccess,namedTargets,catheterRoute,catheterPolyline,fullPoints,vesselCenter,contrastVesselPoints} from '../app/anatomy.js';
import {vascularSchema} from '../app/vascular-data.js';import {dist,rasToWorld,sub} from '../app/geometry.js';import {initial,createStore} from '../app/state.js';import {buildScene} from '../app/scene.js';import {patientScene,patientKey} from '../app/patient-scene.js';
const near=(a,b)=>assert.ok(dist(a,b)<1e-9);
test('Graph uses explicit mm/RAS with every vessel metadata and positive taper',()=>{assert.equal(vascularSchema.units,'mm');for(const v of vessels){for(const key of ['id','label','term','region','side','reference','assumption','startNode','endNode'])assert.ok(v[key],v.id+':'+key);assert.ok(v.edgeIds.length>0);assert.ok(v.radiusMm.every(r=>Number.isFinite(r)&&r>0));assert.ok(v.radiusMm[1]<=v.radiusMm[0]);near(v.points[0],rasToWorld(v.pointsMm[0]));assert.equal(v.radii.length,v.points.length);}});
test('Every edge meets shared nodes exactly and full graph is connected',()=>{for(const e of graph.edges){near(e.points[0],graph.nodes[e.startNode].point);near(e.points.at(-1),graph.nodes[e.endNode].point);assert.ok(e.lengthMm>0);}
 const seen=new Set(),todo=[vascularAccess[0].node];while(todo.length){const id=todo.pop();if(seen.has(id))continue;seen.add(id);for(const a of graph.adjacency[id])todo.push(a.to);}assert.equal(seen.size,Object.keys(graph.nodes).length);assert.ok(graph.edges.length>=seen.size,'Physiologic loops are expected');});
test('Typical arch has brachiocephalic then independent left CCA/subclavian origins',()=>{const coords=id=>by[id].pointsMm[0],arch=by.aortic.pointsMm;assert.equal(arch.findIndex(p=>dist(p,coords('brachio'))===0),1);assert.equal(arch.findIndex(p=>dist(p,coords('cca--1'))===0),2);assert.equal(arch.findIndex(p=>dist(p,coords('subclavian--1'))===0),3);near(by.brachio.points.at(-1),by['cca-1'].points[0]);near(by.brachio.points.at(-1),by['subclavian-1'].points[0]);assert.ok(by['aorta-thoracic'].pointsMm[0][0]<0&&by['aorta-thoracic'].pointsMm[0][1]<0);});
test('Both arm chains and leg bifurcations meet; radial thumb side in supination',()=>{for(const s of [-1,1]){for(const [a,b]of [['subclavian','axillary'],['axillary','brachial'],['brachial','radial'],['brachial','ulnar'],['iliac-common','iliac-external'],['iliac-common','iliac-internal'],['iliac-external','femoral-common'],['femoral-common','femoral-deep'],['femoral-common','femoral-superficial']])near(by[`${a}-${s}`].points.at(-1),by[`${b}-${s}`].points[0]);assert.ok(Math.abs(by[`radial-${s}`].pointsMm.at(-1)[0])>Math.abs(by[`ulnar-${s}`].pointsMm.at(-1)[0]));}});
test('All four access sites reach all declared targets with no gaps or Willis shortcut',()=>{for(const a of vascularAccess)for(const t of namedTargets){const r=catheterRoute(t.id,a.id);assert.ok(r.valid,a.id+' '+t.id);near(r.points[0],rasToWorld(a.pointMm));near(r.points.at(-1),by[t.id].points.at(-1));for(let i=1;i<r.points.length;i++)assert.ok(dist(r.points[i-1],r.points[i])<.02,'route jump');assert.ok(r.edges.some(e=>e.reverse),'Retrograde traversal required');assert.ok(!r.edges.some(e=>e.vesselId.startsWith('pcom')));if(a.id.startsWith('femoral')){for(const prefix of ['femoral-common','iliac-external','iliac-common','aorta-abdominal','aorta-thoracic','aortic'])assert.ok(r.edges.some(e=>e.vesselId.startsWith(prefix)),prefix);}}});
test('ICA C1-C7 and vertebral V1-V4 are correctly segmented, no gaps',()=>{for(const s of [-1,1]){const ids=['ica-cerv','ica-pet','ica-lac','ica-cav','ica-clin','ica-c6','ica-oph'].map(x=>`${x}-${s}`);ids.forEach((id,i)=>assert.equal(by[id].segment,'C'+(i+1)));for(let i=1;i<ids.length;i++)near(by[ids[i-1]].points.at(-1),by[ids[i]].points[0]);for(const [a,b]of [['vert-v1','vert-v2'],['vert-v2','vert-v3'],['vert-v3','vert']])near(by[`${a}-${s}`].points.at(-1),by[`${b}-${s}`].points[0]);assert.ok(by[`vert-v2-${s}`].pointsMm.every(p=>p[1]<by[`cca-${s}`].pointsMm.at(-1)[1]));}});
test('Circle communications use exact ACA/ICA/PCA nodes, MCA remains an outflow branch',()=>{for(const s of [-1,1]){near(by[`pcom-${s}`].points[0],by[`ica-c6-${s}`].points.at(-1));near(by[`pcom-${s}`].points.at(-1),by[`p1-${s}`].points.at(-1));near(by.acom.points[s<0?0:by.acom.points.length-1],by[`a1-${s}`].points.at(-1));assert.notEqual(by[`m1-${s}`].branchType,'communicating');}});
test('Brain territories follow declared landmarks; M2 insular / M3 opercular not mislabeled',()=>{for(const s of [-1,1]){for(const key of ['a2','a3','aca-dist','a5'])assert.ok(by[`${key}-${s}`].pointsMm.every(p=>Math.abs(p[0])<=5));assert.match(by[`m2sup-${s}`].segment,/insular/);assert.match(by[`m3a-${s}`].segment,/opercular/);assert.ok(Math.abs(by[`m3a-${s}`].pointsMm.at(-1)[0])>Math.abs(by[`m2sup-${s}`].pointsMm.at(-1)[0]));assert.ok(by[`p4-${s}`].pointsMm.at(-1)[1]<-90);assert.ok(by[`a3-${s}`].pointsMm.every(p=>p[1]>25));}});
test('Shape-preserving samples stay inside each control interval bounds',()=>{for(const v of vessels)for(const p of v.sampledMm){assert.ok(v.pointsMm.slice(1).some((b,i)=>p.every((x,k)=>x>=Math.min(b[k],v.pointsMm[i][k])-1e-9&&x<=Math.max(b[k],v.pointsMm[i][k])+1e-9)),v.id);}});
test('Table preserves all body/vessel/catheter relationships without rescaling/rebuilding data',()=>{const s=initial(),t=[.02,.03,.01],p0=patientScene(s),p1=patientScene({...s,table:t});assert.equal(p0,p1);assert.equal(patientKey(s),patientKey({...s,table:t,aPrimary:5}));const v=by['radial-1'];near(sub(fullPoints(v,t)[0],v.points[0]),t);const a=catheterPolyline('m1--1',.9),b=catheterPolyline('m1--1',.9,t);near(sub(b.at(-1),a.at(-1)),t);for(const p of buildScene({...s,planes:createStore().get().planes,table:t}).filter(p=>p.patient))assert.deepEqual(p.offset,t);});
test('Femoral selection does not move table; centering cannot bypass travel',()=>{const s=createStore();s.set({selectedVessel:'femoral-common-1'});assert.deepEqual(s.get().table,[0,0,0]);assert.equal(s.centerTarget(),false);assert.ok(s.get().notice.includes('hành trình'));});
test('External iliac/CFA junction lies behind inguinal landmark with physical clearance',()=>{
 const scene=patientScene(initial());for(const sign of [-1,1]){
  const eia=by[`iliac-external-${sign}`],cfa=by[`femoral-common-${sign}`],junction=cfa.points[0];
  near(eia.points.at(-1),junction);
  const ligament=scene.find(p=>p.landmark===`inguinal-${sign}`);assert.ok(ligament);
  const crossing=ligament.points[1];assert.equal(crossing[0],junction[0]);assert.equal(crossing[2],junction[2]);
  assert.ok(crossing[1]-junction[1]>Math.max(eia.radii.at(-1),cfa.radii[0])+ligament.r,'Vessel must be posterior with no overlap at crossing');
  assert.ok(crossing[1]-junction[1]<.02,'Schematic ligament must stay near the junction');
 }
});
test('M1 occlusion also suppresses new M4 cortical branches',()=>{for(const v of vessels.filter(v=>/^m4.*--1$/.test(v.id)))assert.equal(contrastVesselPoints(v,2).length,0);});

// Mesh integrity can be checked without claiming a working GPU context.
import {Builder} from '../app/renderer.js';
test('Tapered tube mesh has finite outward faces and exact shared rings',()=>{
 const b=new Builder();b.tube([[0,0,0],[0,0,.02],[0,0,.04]],.003,[1,1,1,1],8,[.003,.002,.001]);
 const rings=new Map();for(let i=0;i<b.opaque.length;i+=10){const p=b.opaque.slice(i,i+3),n=b.opaque.slice(i+3,i+6);assert.ok([...p,...n].every(Number.isFinite));assert.ok(p[0]*n[0]+p[1]*n[1]>0,'Inward face would disappear under culling');const r=p[2]===0?.003:p[2]===.02?.002:.001;assert.ok(Math.abs(Math.hypot(p[0],p[1])-r)<1e-12);const key=p.join(',');rings.set(key,(rings.get(key)||0)+1);}
 assert.equal(rings.size,24,'Disconnected or duplicated ring geometry');
 for(const id of ['aortic','ica-cav--1','vert-v3-1','palmar-arch-1','popliteal--1']){const v=by[id],mesh=new Builder();mesh.tube(v.points,v.radius,[1,1,1,1],8,v.radii);assert.ok(mesh.opaque.every(Number.isFinite),id);}
});
test('Full-body 1B branches connect cleanly to palmar arch, renal/visceral and leg arteries',()=>{
 for(const id of ['celiac','sma','renal--1','renal-1'])assert.ok(by[id]);
 for(const s of [-1,1]){
  near(by[`palmar-arch-${s}`].points[0],by[`ulnar-hand-${s}`].points.at(-1));
  near(by[`palmar-arch-${s}`].points.at(-1),by[`radial-hand-${s}`].points.at(-1));
  near(by[`popliteal-${s}`].points[0],by[`femoral-superficial-${s}`].points.at(-1));
  near(by[`tibial-ant-${s}`].points[0],by[`popliteal-${s}`].points.at(-1));
  near(by[`tibial-post-${s}`].points[0],by[`popliteal-${s}`].points.at(-1));
 }
});
