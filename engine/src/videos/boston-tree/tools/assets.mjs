// boston-tree: public/eggnog from Poly Haven (CC0, /home/claude/ph) and Objaverse/Sketchfab CC BY (/home/claude/obja/glb). usage: node assets.mjs [name...]
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';import {prune,dedup,simplify,weld,metalRough,meshopt} from '@gltf-transform/functions';import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});const O='/home/claude/history-animation/engine/public/boston/';for(const d of ['props','tex','hdr','people','spr'])fs.mkdirSync(O+d,{recursive:true});
const only=process.argv.slice(2);
const go=async(src,out,{tris=14000,size=1024,keep,drop,err=.004}={})=>{if(only.length&&!only.includes(out))return;const d=await io.read(src);const R=d.getRoot();for(const a of R.listAnimations())a.dispose();
 for(const n of R.listNodes()){const m=n.getMesh();if(!m)continue;const nm=n.getName()+' '+m.getName()+' '+m.listPrimitives().map(p=>p.getMaterial()?.getName()).join(' ');if((keep&&!keep.test(nm))||(drop&&drop.test(nm)))n.setMesh(null)}
 await d.transform(metalRough(),prune({keepLeaves:false}),dedup(),weld());const cnt=()=>{let t=0;for(const m of R.listMeshes())for(const p of m.listPrimitives())t+=(p.getIndices()?.getCount()??0)/3;return t};const tr=cnt();
 if(tr>tris)await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:tris/tr,error:err}));
 let webp=false;for(const t of R.listTextures()){const im=t.getImage();const md=await sharp(im).metadata();const al=md.hasAlpha&&!(await sharp(im).stats()).isOpaque;const s=sharp(im).resize(Math.min(size,md.width),Math.min(size,md.height),{fit:'fill'});if(al){webp=true;t.setImage(await s.webp({quality:88,alphaQuality:95}).toBuffer()).setMimeType('image/webp')}else t.setImage(await s.removeAlpha().jpeg({quality:88}).toBuffer()).setMimeType('image/jpeg')}
 if(webp)d.createExtension(EXTTextureWebP).setRequired(true);
 await d.transform(prune(),meshopt({encoder:MeshoptEncoder,level:'medium'}));await io.write(O+'props/'+out+'.glb',d);console.log(out,Math.round(tr),'->',Math.round(cnt()),(fs.statSync(O+'props/'+out+'.glb').size/1024|0)+'K')};
const ph=n=>`/home/claude/ph/${n}/${n}.gltf`,ob=n=>`/home/claude/obja/glb/${n}.glb`;
await go(ob('loco3'),'loco',{tris:32000,drop:/rail|sleeper/});await go(ob('key1'),'key',{tris:40000});await go(ob('relay'),'relay',{tris:40000});await go(ob('bag'),'bag',{tris:3000});
