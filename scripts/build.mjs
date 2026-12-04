import {cp,mkdir,rm,readFile,writeFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const hash=createHash('sha256');for(const f of (await readdir('app')).filter(f=>f!=='build-info.js').sort()){hash.update(f+'\0');hash.update(await readFile(join('app',f)));}
await writeFile('app/build-info.js',`// Generated from app source, excluding this file.\nexport const buildId='${hash.digest('hex')}';\n`);
const names=['build-info','geometry','vascular-data','anatomy','carm','collision','state','patient-scene','scene','renderer','fallback','imaging','lessons','selftest','interaction-evidence','main'];
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});await cp('app','dist',{recursive:true});
for(const file of ['responsive.html','responsive-matrix.html']){
 const responsive=await readFile('qa/'+file,'utf8');await writeFile('dist/'+file,responsive.replace('../dist/index.html','./index.html'));
}
let bundle='const __modules={};\n';
for(const name of names){let code=await readFile(join('app',name+'.js'),'utf8'),exports=[];
 code=code.replace(/import\s*\{([^}]+)\}\s*from\s*'\.\/([\w-]+)\.js';/g,(_,members,dep)=>`const {${members}}=__modules["${dep}"];`);
 code=code.replace(/import\('\.\/([\w-]+)\.js'\)/g,(_,dep)=>`Promise.resolve(__modules["${dep}"])`);
 code=code.replace(/export (async )?(const|let|function|class) (\w+)/g,(_,async='',kind,id)=>{exports.push(id);return async+kind+' '+id;});
 // Comma-separated exported constants need explicit additional names.
 if(name==='geometry')exports.push('CEILING');
 if(/(?:from|import)\s*['"]\.\//.test(code))throw Error('Unbundled import: '+name);
 bundle+=`__modules["${name}"]=(()=>{\n${code}\nreturn {${exports.join(',')}};})();\n`;
}
let html=await readFile('app/index.html','utf8');const css=await readFile('app/styles.css','utf8');
html=html.replace('<link rel="stylesheet" href="./styles.css"/>','<style>'+css+'</style>');
html=html.replace('<script type="module" src="./main.js"></script>','<script>\n(()=>{\n'+bundle.replaceAll('</script','<\\/script')+'\n})();\n</script>');
await writeFile('DSA_BIPLANE_NEURO_OFFLINE.html',html);await writeFile('dist/DSA_BIPLANE_NEURO_OFFLINE.html',html);
console.log('Built local modules + standalone classic-script HTML; no CDN/import/fetch required.');

const {updateCheckpoint}=await import('./checkpoint.mjs');await updateCheckpoint({build:{at:new Date().toISOString(),status:'passed',offline:'DSA_BIPLANE_NEURO_OFFLINE.html'}});
