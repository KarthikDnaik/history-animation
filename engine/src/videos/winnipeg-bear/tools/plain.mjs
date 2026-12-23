import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dequantize,unpartition} from '@gltf-transform/functions';import {MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
for(const n of process.argv.slice(2)){const d=await io.read(`../${n}.glb`);await d.transform(dequantize());
 for(const e of d.getRoot().listExtensionsUsed()) if(/meshopt|webp|quant/i.test(e.extensionName))e.dispose();
 let i=0;for(const t of d.getRoot().listTextures()){const png=await sharp(t.getImage()).jpeg({quality:93}).toBuffer();const m=await sharp(t.getImage()).metadata();
  if(m.hasAlpha){const s=await sharp(t.getImage()).stats();if(s.channels[3].min<250){t.setImage(await sharp(t.getImage()).png().toBuffer()).setMimeType('image/png');fs.writeFileSync(`../tx/${n}_${i}.png`,t.getImage());console.log(n,i,t.getName(),m.width,'alpha');i++;continue}}
  t.setImage(png).setMimeType('image/jpeg');fs.writeFileSync(`../tx/${n}_${i}.jpg`,png);console.log(n,i,t.getName(),m.width);i++}
 for(const m of d.getRoot().listMaterials())console.log('  mat',m.getName(),m.getAlphaMode(),m.getBaseColorTexture()?.getName(),m.getNormalTexture()?.getName(),m.getRoughnessFactor());
 await io.write(`../pl/${n}.glb`,d)}
