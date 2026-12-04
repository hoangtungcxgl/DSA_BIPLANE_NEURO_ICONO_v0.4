#!/usr/bin/env python3
"""Package verified source with version/build identity, integrity checks and checkpoint."""
from pathlib import Path
import hashlib,json,re,subprocess,zipfile
root=Path(__file__).resolve().parent.parent
version=json.loads((root/'package.json').read_text())['version']
archive=root.parent/f'DSA_BIPLANE_NEURO_ICONO_v{version.rsplit(".",1)[0]}.zip'
state=json.loads((root/'CHECKPOINT_STATE.json').read_text())
unit=state.get('unitTests',{})
if unit.get('exitCode')!=0 or unit.get('failed')!=0 or not unit.get('passed') or unit.get('passed')!=unit.get('total'):
 raise SystemExit('Run npm test successfully before packaging')
h=hashlib.sha256()
for p in sorted((root/'app').iterdir()):
 if p.is_file() and p.name!='build-info.js':h.update((p.name+'\0').encode());h.update(p.read_bytes())
build_id=h.hexdigest()
if build_id not in (root/'app/build-info.js').read_text():raise SystemExit('Build fingerprint is stale')
reports=[]
for name in ['browser-local.json','browser-offline.json']:
 report=json.loads((root/'qa'/name).read_text());reports.append(report)
 if report.get('version')!=version or report.get('buildId')!=build_id or not report.get('tests') or not all(t.get('pass') and not t.get('skipped') for t in report['tests']):
  raise SystemExit('Browser QA failed, skipped or stale: '+name)
if [t['name'] for t in reports[0]['tests']]!=[t['name'] for t in reports[1]['tests']]:raise SystemExit('Browser suites differ')
for file in (root/'app').rglob('*'):
 if file.is_file() and file.read_bytes()!=(root/'dist'/file.relative_to(root/'app')).read_bytes():raise SystemExit('Build is stale: '+str(file.relative_to(root)))
if (root/'DSA_BIPLANE_NEURO_OFFLINE.html').read_bytes()!=(root/'dist/DSA_BIPLANE_NEURO_OFFLINE.html').read_bytes():raise SystemExit('Standalone HTML does not match dist')
required=['README.md','TEST_REPORT.md','CHANGELOG.md','GEOMETRY_REFERENCE.md','ANATOMY_REFERENCE.md','VESSEL_CONNECTIVITY_REPORT.md','MASTER_PROMPT_v0.4.md','PROJECT_CHECKPOINT.md','data/vascular-network.json','preview.jpg','qa/anatomy-all-final.jpg','qa/arch-front-final.jpg','qa/arch-side-final.jpg','qa/neck-front-final.jpg','qa/willis-axial-final.jpg','qa/willis-side-final.jpg','qa/pelvis-final.jpg','qa/arm-right-final.jpg','qa/arm-left-final.jpg','qa/native-live-controls.json','qa/native-final.json','qa/native-safety.json','qa/native-lih.json','qa/native-estop.json','qa/responsive-final.json']
for name in required:
 if not (root/name).is_file() or not (root/name).stat().st_size:raise SystemExit('Missing '+name)
native=json.loads((root/'qa/native-final.json').read_text())
if native.get('buildId')!=build_id or not any(r.get('trusted') and r.get('framesBeforeRelease',0)>1 for r in native.get('reports',[])):raise SystemExit('Final native interaction evidence missing/stale')
gestures=[r for r in native['reports'] if r.get('trusted') and r.get('framesBeforeRelease',0)>1]
live=next((r for r in gestures if r['control']=='aPrimary' and r['before']['aPrimary']==0 and not r.get('stopTriggeredAt')),None)
if not live or not any(f['pixels']['mesh']!=live['beforePixels']['mesh'] and f['pixels']['A']!=live['beforePixels']['A'] and f['pixels']['B']==live['beforePixels']['B'] and f['pose']['beamA']!=live['before']['beamA'] and f['at']<live['pointerUpAt'] for f in live['frames']):raise SystemExit('Native A held-pointer pixel/beam evidence failed')
stopped=next((r for r in gestures if r.get('stopTriggeredAt')),None)
if not stopped or not stopped['after']['emergencyStop'] or stopped['after']['desiredPose'] is not None or stopped['after']['aPrimary']!=stopped['stopPose']['aPrimary']:raise SystemExit('Native E-STOP evidence failed')
lih=next((r for r in gestures if r['control']=='table-y'),None)
if not lih or not all(f['pixels']['A']==lih['beforePixels']['A'] and f['pixels']['B']==lih['beforePixels']['B'] for f in lih['frames']) or lih['frames'][-1]['pixels']['mesh']==lih['beforePixels']['mesh']:raise SystemExit('Native LIH pixel evidence failed')
blocked=next((r for r in gestures if r.get('afterRelease',{}).get('pose',{}).get('collision')=='Detector A ↔ Detector B'),None)
reverse=next((r for r in gestures if r['before']['collision']=='Detector A ↔ Detector B' and not r['frames'][-1]['pose']['collision'] and r['frames'][-1]['pose']['aPrimary']<r['before']['aPrimary']),None)
if not blocked or not reverse:raise SystemExit('Native collision/reverse evidence failed')
responsive=json.loads((root/'qa/responsive-final.json').read_text())
if not responsive or any(r['scroll']>r['width'] for r in responsive):raise SystemExit('Responsive layout overflows')
matrix=json.loads((root/'qa/responsive-matrix.json').read_text())
if matrix.get('buildId')!=build_id or not matrix.get('complete') or len(matrix.get('tests',[]))!=16 or not all(t.get('pass') for t in matrix['tests']):raise SystemExit('Responsive matrix missing, stale or failed')
state.update(zipPath=str(archive),zipReady=True,stage=f'v{version}: functional Canvas2D checkpoint; Node {unit["passed"]}/{unit["total"]}; browser {len(reports[0]["tests"])} local + {len(reports[1]["tests"])} standalone; native held-pointer evidence; GPU/Mac/performance limits documented')
(root/'CHECKPOINT_STATE.json').write_text(json.dumps(state,ensure_ascii=False,indent=2)+'\n')
def checkpoint():subprocess.run(['node',str(root/'scripts/checkpoint.mjs')],cwd=root,check=True)
def included(p):
 parts=p.relative_to(root).parts
 return p.is_file() and not any(s.startswith('.') or s in ['__pycache__','history','node_modules'] for s in parts) and p.suffix!='.zip' and p.name!='MANIFEST.sha256'
try:
 checkpoint();files=sorted(p for p in root.rglob('*') if included(p))
 manifest={str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in files}
 (root/'MANIFEST.sha256').write_text(''.join(f'{d}  {n}\n' for n,d in manifest.items()))
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as out:
  for p in [*files,root/'MANIFEST.sha256']:out.write(p,root.name+'/'+str(p.relative_to(root)))
 with zipfile.ZipFile(archive) as out:
  if out.testzip() is not None:raise RuntimeError('ZIP CRC mismatch')
  for n,d in manifest.items():
   if hashlib.sha256(out.read(root.name+'/'+n)).hexdigest()!=d:raise RuntimeError('ZIP SHA mismatch: '+n)
 digest=hashlib.sha256(archive.read_bytes()).hexdigest();archive.with_suffix('.zip.sha256').write_text(f'{digest}  {archive.name}\n')
 print(json.dumps({'archive':str(archive),'files':len(files)+1,'bytes':archive.stat().st_size,'sha256':digest,'buildId':build_id,'crc':'passed','manifest':'all entries verified'},ensure_ascii=False))
except Exception:
 state.update(zipReady=False,stage='Đóng gói thất bại; cần kiểm tra trước khi bàn giao');(root/'CHECKPOINT_STATE.json').write_text(json.dumps(state,ensure_ascii=False,indent=2)+'\n');checkpoint();raise
