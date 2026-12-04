import {spawnSync} from 'node:child_process';import {readdir,writeFile} from 'node:fs/promises';import {updateCheckpoint} from './checkpoint.mjs';
const files=(await readdir('tests')).filter(n=>n.endsWith('.test.mjs')).sort().map(n=>'tests/'+n);
const run=spawnSync(process.execPath,['--test','--test-reporter=tap',...files],{encoding:'utf8'}),output=(run.stdout||'')+(run.stderr||'');
process.stdout.write(output);await writeFile('test-output.txt',output);
const n=k=>Number(output.match(new RegExp('^# '+k+' (\\d+)','m'))?.[1]||0);
await updateCheckpoint({unitTests:{at:new Date().toISOString(),node:process.version,total:n('tests'),passed:n('pass'),failed:n('fail'),exitCode:run.status}});
process.exitCode=run.status??1;
