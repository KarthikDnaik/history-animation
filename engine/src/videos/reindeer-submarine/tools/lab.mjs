// Fast stills without Remotion: node lab.mjs <entry.ts> <out-prefix> <scale> <args,comma> ; the entry sets window.draw(arg,W,H) -> canvas
import {build} from 'esbuild';import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const rq=createRequire('/usr/lib/node_modules/');let pw;try{pw=(await import('playwright')).default}catch{pw=createRequire(import.meta.url)('playwright')}
const [entry,out,scale='0.4',args='0',port='0']=process.argv.slice(2);const E='/home/claude/history-animation/engine';
await build({entryPoints:[entry],bundle:true,outfile:`/tmp/lab-${process.pid}.js`,format:'iife',loader:{'.json':'json'},logLevel:'error',nodePaths:[E+'/node_modules']});
const js=fs.readFileSync(`/tmp/lab-${process.pid}.js`);fs.unlinkSync(`/tmp/lab-${process.pid}.js`);
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')return s.setHeader('content-type','text/html'),s.end('<body><script src="/lab.js"></script>');if(u==='/lab.js')return s.end(js);const f=(u.startsWith('/pl/')?'/home/claude'+u:path.join(E,'public',u));fs.readFile(f,(e,b)=>{if(e){console.log('404',u);s.statusCode=404;return s.end()}s.end(b)})}).listen(+port);await new Promise(r=>srv.once('listening',r));
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver|PCFSoft/.test(t))console.log(t)});p.on('pageerror',e=>console.log('ERR',e.message));p.setDefaultTimeout(600000);
await p.goto(`http://127.0.0.1:${srv.address().port}/`);const W=Math.round(1080*+scale/2)*2,H=Math.round(1920*+scale/2)*2;
for(const a of args.split(',')){const d=await p.evaluate(async([a,W,H])=>{const c=await window.draw(a,W,H);return c.toDataURL('image/jpeg',.92)},[a,W,H]).catch(e=>{console.log('FAIL',a,e.message.slice(0,600));return null});if(d)fs.writeFileSync(`${out}${a.replace(/[/|:]/g,"_").slice(0,90)}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();srv.close();process.exit(0);
