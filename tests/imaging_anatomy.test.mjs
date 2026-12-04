import test from 'node:test';import assert from 'node:assert/strict';
import {subtractPixels,pixelHash} from '../app/imaging.js';import {vessels,vesselById,contrastVesselPoints,catheterPolyline,polylineAtFraction,contrastOpacity,selectiveContrastMap} from '../app/anatomy.js';import {dist} from '../app/geometry.js';
test('Actual pixel subtraction cancels identical mask signal',()=>{const a=new Uint8ClampedArray([60,60,60,255,180,180,180,255]);assert.deepEqual([...subtractPixels(a,a)],[22,22,22,255,22,22,22,255]);});
test('Additional contrast survives subtraction',()=>{const out=subtractPixels(new Uint8ClampedArray([140,140,140,255]),new Uint8ClampedArray([40,40,40,255]));assert.equal(out[0],187);assert.equal(out[3],255);});
test('Left M1 obstruction suppresses all downstream M2/M3 contrast, right preserved',()=>{for(const id of ['m2sup--1','m2inf--1','m3a--1','m3b--1'])assert.equal(contrastVesselPoints(vesselById[id],2).length,0);assert.ok(contrastVesselPoints(vesselById['m2sup-1'],2).length>2);assert.ok(contrastVesselPoints(vesselById['m1--1'],2).length<vesselById['m1--1'].points.length);});
test('Smoothing preserves exact endpoints and dense finite trajectories',()=>{for(const v of vessels){assert.ok(dist(v.points[0],v.controls[0])<1e-12);assert.ok(dist(v.points.at(-1),v.controls.at(-1))<1e-12);assert.ok(v.points.length>v.controls.length);assert.ok(v.points.flat().every(Number.isFinite));}});
test('ICA to M1 and M1 to M2 form continuous junctions',()=>{for(const side of [-1,1])for(const [parent,child] of [['ica-oph','m1'],['m1','m2sup'],['m1','m2inf']])assert.ok(dist(vesselById[parent+'-'+side].points.at(-1),vesselById[child+'-'+side].points[0])<1e-10);});
test('Both vertebrals join basilar with no catheter jump',()=>{for(const side of [-1,1])assert.ok(dist(vesselById['vert-'+side].points.at(-1),vesselById.basilar.points[0])<1e-10);});
test('Catheter fraction follows arc length, exact endpoints and finite path',()=>{const early=catheterPolyline('m1--1',0),late=catheterPolyline('m1--1',1);assert.ok(dist(early[0],late.at(-1))>.1);assert.ok(dist(late.at(-1),vesselById['m1--1'].points.at(-1))<1e-10);assert.deepEqual(polylineAtFraction([[0,0,0],[1,0,0],[10,0,0]],.5),[5,0,0]);});
test('No contrast before injection; distal branches have delayed arrival',()=>{assert.equal(contrastOpacity(vesselById['m1--1'],0),0);assert.ok(contrastOpacity(vesselById['cca--1'],.5)>contrastOpacity(vesselById['m3a--1'],.5));});
test('Selective contrast follows catheter tip territory without cross-hemisphere leak',()=>{
 const leftIca=selectiveContrastMap({catheterAccess:'femoral-right',catheterTarget:'m1--1',catheterProgress:.88});
 assert.ok(leftIca.has('m1--1')&&leftIca.has('a2--1')&&!leftIca.has('m1-1')&&!leftIca.has('basilar'));
 const vert=selectiveContrastMap({catheterAccess:'femoral-right',catheterTarget:'basilar',catheterProgress:.88});
 assert.ok(vert.has('basilar')&&vert.has('p1--1')&&vert.has('p1-1')&&!vert.has('m1--1'));
});
