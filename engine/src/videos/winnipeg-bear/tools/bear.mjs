import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {metalRough} from '@gltf-transform/functions';import sharp from 'sharp';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read('/home/claude/history-animation/engine/public/cast/bear.glb');
for(const m of d.getRoot().listMaterials()){const e=m.getExtension('KHR_materials_pbrSpecularGlossiness');console.log(m.getName(),m.getAlphaMode(),e?.getDiffuseTexture()?.getName(),e?.getDiffuseFactor(),e?.getSpecularGlossinessTexture()?.getName(),m.getNormalTexture()?.getName())}
let i=0;for(const t of d.getRoot().listTextures()){const s=await sharp(t.getImage()).metadata();console.log(i,t.getName(),s.width,s.hasAlpha,t.getMimeType());await sharp(t.getImage()).flatten().jpeg().toFile(`../tx/bear_${i++}.jpg`)}
await d.transform(metalRough());await io.write('../pl/bear.glb',d);
