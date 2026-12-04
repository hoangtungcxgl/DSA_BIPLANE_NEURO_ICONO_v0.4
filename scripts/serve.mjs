import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const args=process.argv.slice(2),get=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d;
const root=resolve(get('--directory','dist')),port=Number(get('--port','8765')),host=get('--host','127.0.0.1');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.json':'application/json'};
http.createServer(async(req,res)=>{try{let p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p!==root&&!p.startsWith(root+sep))throw Error('Forbidden');if((await stat(p)).isDirectory())p=resolve(p,'index.html');res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(await readFile(p));}catch{res.writeHead(404);res.end('Not found');}}).listen(port,host,()=>console.log(`DSA local preview http://${host}:${port}`));
