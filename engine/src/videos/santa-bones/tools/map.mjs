// outlines of the eastern Mediterranean from Natural Earth (world-atlas, public domain) -> map.json ; run in engine/
import fs from 'fs';import {feature} from 'topojson-client';
const T=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));const L=feature(T,T.objects.land);const out=[];const X0=5,X1=42,Y0=28,Y1=49;
const polys=L.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates);
for(const p of polys)for(const r of p){if(!r.some(([a,b])=>a>X0&&a<X1&&b>Y0&&b<Y1))continue;const o=[];let q=null;for(const [a0,b0] of r){const a=Math.max(X0-3,Math.min(X1+3,a0)),b=Math.max(Y0-3,Math.min(Y1+3,b0));if(q&&Math.hypot(a-q[0],b-q[1])<.035)continue;q=[+a.toFixed(3),+b.toFixed(3)];o.push(q)}if(o.length>5)out.push(o)}
fs.writeFileSync('src/videos/santa-bones/map.json',JSON.stringify(out));console.log(out.length,fs.statSync('src/videos/santa-bones/map.json').size)
