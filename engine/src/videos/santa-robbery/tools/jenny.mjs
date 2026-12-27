// the search plane: navy numbers, stars and stripes painted out, wings in bare linen. usage: node jenny.mjs
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});const F='/home/claude/history-animation/engine/public/cisco/props/jenny.glb';
const d=await io.read(F);const t=d.getRoot().listMaterials()[0].getBaseColorTexture();const {data,info}=await sharp(t.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,k=W/260;
const R=[[64,58,92,85],[179,58,207,85],[67,146,95,172],[127,146,155,172],[0,184,29,230],[198,212,228,259],[26,180,124,203],[108,208,202,238]];
for(let y=0;y<W;y++)for(let x=0;x<228*k;x++){const i=(y*W+x)*3,u=x/k,v=y/k;let [r,g,b]=[data[i],data[i+1],data[i+2]];if(r>150&&b<g*.6){const l=(r*.4+g*.6)/215;[r,g,b]=[206*l,184*l,138*l]}
 for(const [a,c,e,f] of R)if(u>a&&u<e&&v>c&&v<f){const l=(r+g+b)/3;const sat=Math.max(r,g,b)-Math.min(r,g,b);const lin=v>144&&v<174;if(lin){[r,g,b]=[200,178,132]}else if(l<150||sat>26||l>205)[r,g,b]=[176,176,176]}
 data[i]=Math.min(255,r);data[i+1]=Math.min(255,g);data[i+2]=Math.min(255,b)}
t.setImage(await sharp(data,{raw:{width:W,height:info.height,channels:3}}).jpeg({quality:90}).toBuffer()).setMimeType('image/jpeg');await io.write(F,d);await sharp(data,{raw:{width:W,height:info.height,channels:3}}).resize(700).jpeg().toFile('/tmp/spr/jj.jpg');
