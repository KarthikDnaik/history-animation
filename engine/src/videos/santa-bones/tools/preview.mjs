// Render picture frames straight from the browser (no captions): node frames.mjs <outdir> <a-b> [a-b ...]  one fresh page per range of at most 150 frames
import {build} from 'esbuild';import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const rq=createRequire('/opt/node22/lib/node_modules/');let pw;pw=rq('playwright')
const E='/home/claude/history-animation/engine',D=path.dirname(new URL(import.meta.url).pathname);const [out,...ranges]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const f=`/tmp/fr-${process.pid}.js`;await build({entryPoints:[D+'/t-film.ts'],bundle:true,outfile:f,format:'iife',loader:{'.json':'json'},logLevel:'error',nodePaths:[E+'/node_modules']});const js=fs.readFileSync(f);fs.unlinkSync(f);
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')return s.setHeader('content-type','text/html'),s.end('<body><script src="/lab.js"></script>');if(u==='/lab.js')return s.end(js);fs.readFile(path.join(E,'public',u),(e,b)=>{if(e){s.statusCode=404;return s.end()}s.end(b)})}).listen(0);await new Promise(r=>srv.once('listening',r));
for(const r of ranges){const [a,b]=r.split('-').map(Number);const t0=Date.now();const br=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{const t=m.text();if(/ERROR|FAIL|Shader/.test(t))console.log(t.slice(0,400))});p.setDefaultTimeout(600000);await p.goto(`http://127.0.0.1:${srv.address().port}/`);
 for(let i=a;i<=b;i++){const d=await p.evaluate(async i=>{const c=await window.draw(String(i),270,480);return c.toDataURL('image/jpeg',.9)},i);fs.writeFileSync(`${out}/f${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
 await br.close();console.log(r,b-a+1,'frames',((Date.now()-t0)/1000).toFixed(0)+'s')}
srv.close();process.exit(0);
