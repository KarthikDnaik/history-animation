// textures + triangle lists (uv, bind position, bone class) of the avatars we repaint
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dequantize} from '@gltf-transform/functions';import {MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});fs.mkdirSync('px',{recursive:true});
for(const n of process.argv.slice(2)){const d=await io.read(`/home/claude/pl/${n}.glb`);await d.transform(dequantize());const R=d.getRoot(),J=R.listSkins()[0].listJoints().map(j=>j.getName());
 console.log(n,R.listAnimations().length,R.listMeshes().map(m=>m.getName()+':'+(m.getExtras().targetNames||[]).length).join(' '));
 for(const p of R.listMeshes().flatMap(m=>m.listPrimitives())){const k=p.getMaterial().getName().split('_').pop();const t=p.getMaterial().getBaseColorTexture();await sharp(t.getImage()).png().toFile(`px/${n}_${k}.png`);const M=await sharp(t.getImage()).metadata();
  const P=p.getAttribute('POSITION'),U=p.getAttribute('TEXCOORD_0'),jt=p.getAttribute('JOINTS_0'),w=p.getAttribute('WEIGHTS_0'),I=p.getIndices().getArray();const out=[];
  const cl=i=>{const a=jt.getElement(i,[]),b=w.getElement(i,[]);let h=0,f=0,ar=0;for(let q=0;q<4;q++){if(/Hand|Finger/.test(J[a[q]]))h+=b[q];if(/Foot|Toe/.test(J[a[q]]))f+=b[q];if(/UpperArm|Forearm|Hand|Finger/.test(J[a[q]]))ar+=b[q]}return[h,f,ar]};
  for(let i=0;i<P.getCount();i++)out.push([...P.getElement(i,[]),...U.getElement(i,[]),...cl(i)].map(x=>+x.toFixed(4)));fs.writeFileSync(`px/${n}_${k}.json`,JSON.stringify({v:out,i:[...I]}));console.log(' ',k,M.width,out.length)}}
