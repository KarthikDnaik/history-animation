// Natural Earth (public domain) outlines for the glass map: npm world-atlas, us-atlas -> map.json (lon/lat polylines)
import {feature,mesh} from 'topojson-client';import fs from 'fs';const J=p=>JSON.parse(fs.readFileSync('node_modules/'+p));
const w=J('world-atlas/countries-50m.json'),l=J('world-atlas/land-50m.json'),u=J('us-atlas/states-10m.json');const D=Math.PI/180;
const dist=([a,b])=>Math.acos(Math.min(1,Math.sin(b*D)*Math.sin(52*D)+Math.cos(b*D)*Math.cos(52*D)*Math.cos((a+98)*D)))/D;
const simp=(L,e)=>{if(L.length<3)return L;const k=[0,L.length-1],st=[[0,L.length-1]];while(st.length){const[a,b]=st.pop();let m=0,mi=0;const ax=L[a][0],ay=L[a][1],bx=L[b][0],by=L[b][1],c=Math.cos((ay+by)/2*D)||.1;const dx=(bx-ax)*c,dy=by-ay,n=Math.hypot(dx,dy)||1e-9;for(let i=a+1;i<b;i++){const px=(L[i][0]-ax)*c,py=L[i][1]-ay;const d=n<1e-6?Math.hypot(px,py):Math.abs(px*dy-py*dx)/n;if(d>m){m=d;mi=i}}if(m>e){k.push(mi);st.push([a,mi],[mi,b])}}return k.sort((a,b)=>a-b).map(i=>L[i])};
const near=L=>L.some(p=>dist(p)<52);const rd=L=>L.map(([a,b])=>[+a.toFixed(2),+b.toFixed(2)]);
const land=[];for(const f of feature(l,l.objects.land).features)for(const poly of(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates))for(const r of poly){if(!near(r)||r.length<14)continue;const h=r.length>>1;const s=[...simp(r.slice(0,h+1),.09),...simp(r.slice(h),.09).slice(1)];if(s.length>5)land.push(rd(s))}
const mm=(t,o,f,e)=>mesh(t,o,f).coordinates.filter(near).map(x=>rd(simp(x,e))).filter(x=>x.length>1);
const bord=mm(w,w.objects.countries,(a,b)=>a!==b,.08),st=mm(u,u.objects.states,(a,b)=>a!==b,.05);
fs.writeFileSync('/home/claude/history-animation/engine/src/videos/norad-santa/map.json',JSON.stringify({land,bord,st}));console.log(land.length,bord.length,st.length,fs.statSync('/home/claude/history-animation/engine/src/videos/norad-santa/map.json').size);
