// print the render queue: ranges of at most 120 frames that never cross a change of set. usage: node shots.mjs [list]
import {build} from 'esbuild';await build({entryPoints:['src/videos/stubbs/story.ts'],bundle:true,format:'esm',outfile:'/tmp/stubbs-story.mjs',logLevel:'error'});const {SHOTS}=await import('/tmp/stubbs-story.mjs');
if(process.argv[2]){for(const s of SHOTS)console.log(s.id,s.name,`${s.a}-${s.b-1}`,s.place);process.exit()}
const S=[];for(const s of SHOTS){const l=S.at(-1);if(l&&l.p===s.place)l.b=s.b-1;else S.push({p:s.place,a:s.a,b:s.b-1})}for(const {a,b} of S){const n=Math.ceil((b-a+1)/120),k=Math.ceil((b-a+1)/n);for(let i=a;i<=b;i+=k)console.log(`${i}-${Math.min(b,i+k-1)}`)}
