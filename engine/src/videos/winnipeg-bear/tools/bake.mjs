import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';import * as THREE from 'three';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const Q=THREE.Quaternion,V=THREE.Vector3;const chunks=[];let off=0;const meta={};
const push=(arr,k)=>{const i=new Int16Array(arr.length);for(let j=0;j<arr.length;j++)i[j]=Math.max(-32767,Math.min(32767,Math.round(arr[j]*k)));chunks.push(Buffer.from(i.buffer));const o=off;off+=i.length;return o};
const chans=(a)=>{const m={};for(const c of a.listChannels()){const n=c.getTargetNode().getName(),p=c.getTargetPath();const s=c.getSampler();(m[n]??={})[p]={t:s.getInput().getArray(),o:s.getOutput(),i:s.getInterpolation()}}return m};
const samp=(c,t,quat)=>{const T=c.t;let i=0;while(i<T.length-1&&T[i+1]<=t)i++;const j=Math.min(i+1,T.length-1);const u=j>i?Math.max(0,Math.min(1,(t-T[i])/(T[j]-T[i]))):0;const A=c.o.getElement(i,[]),B=c.o.getElement(j,[]);if(quat)return new Q(...A).normalize().slerp(new Q(...B).normalize(),u);return new V(...A).lerp(new V(...B),u)};
const nm=(s)=>s.replace(/^Bip01 /,'');
// -------- people
let HB=null;
const human=async(file,out,t0,t1)=>{const d=await io.read(`../mo-${file}.glb`);const c=chans(d.getRoot().listAnimations()[0]);HB??=Object.keys(c).filter(n=>c[n].rotation&&n!=='Bip01'&&!/Eye|Mouth|Cheek|brow|lip|Caninus|Masseter|Tongue|Nose/i.test(n)).sort();
 const n=Math.round((t1-t0)*30)+1,r=[],p=[];for(let f=0;f<n;f++){const t=t0+f/30;for(const b of HB){const q=samp(c[b].rotation,t,true);r.push(q.x,q.y,q.z,q.w)}const v=samp(c['Bip01 Pelvis'].translation,t);p.push(v.x,v.y,v.z)}
 meta[out]={set:'h',n,r:push(r,32767),p:push(p,100),dur:(n-1)/30}};
const L=[['m-idle-neutral-01','idleA',0,8],['m-idle-breathe-02','idleB',0,9],['m-idle-look-around-03','look',0,10],['m-gestic-talk-neutral-01','talkA',0,10],['m-gestic-talk-relaxed-01','talkB',0,10],['m-gestic-listen-neutral-01','listen',0,8],['m-claphands-01','clap',0,7],['m-cheer-04','cheerA',0,6.7],['m-cheer-05','cheerB',0,6.3],['m-cheer-03','cheerC',0,4.2],['m-wave-01','wave',0,2.8],['m-wave-02','waveB',0,6.2],['m-gestic-laugh-low','laugh',0,8],['m-gestic-laugh-loud','laughB',0,8],['m-crouch-idle','crouch',0,6.8],['m-crouch-gestic','crouchG',0,10],['m-sit-chair-idle-neutral-01','sit',0,8],['m-sit-chair-breathe-01','sitB',0,8],['m-sit-chair-idle-look-around','sitLook',0,8],['m-documents-take','take',0,5],['m-documents-idle','docs',0,6],['m-gestic-listen-sad-01','sad',0,10],['m-gestic-thoughtful-01','think',0,10],['m-idle-touch-face-01','face',0,6],['m-hold-bag-idle','bag',0,8],['m-newspaper-hand-idle','paper',0,6],['m-gestic-listen-excited-01','excited',0,10],['f-claphands-01','fclap',0,7],['f-cheer-04','fcheerA',0,6.7],['f-cheer-05','fcheerB',0,6.7],['f-idle-neutral-01','fidle',0,8],['f-idle-look-around-01','flook',0,4.4],['f-gestic-listen-excited-01','fexcited',0,10],['f-gestic-laugh-low','flaugh',0,8],['f-wave-01','fwave',0,5.5],['f-umbrella-idle-01','fumb',0,8]];
for(const l of L)await human(...l);
// -------- walk: retarget three.js Xbot (Mixamo) walk/run on the Rocketbox skeleton
const toThree=(d,anims)=>{const map=new Map(),by={};const mk=(n)=>{const o=new THREE.Object3D();o.name=n.getName();o.position.fromArray(n.getTranslation());o.quaternion.fromArray(n.getRotation());o.scale.fromArray(n.getScale());by[o.name]??=o;map.set(n,o);n.listChildren().forEach(c=>o.add(mk(c)));return o};const r=new THREE.Object3D();d.getRoot().listScenes()[0].listChildren().forEach(c=>r.add(mk(c)));r.updateMatrixWorld(true);return{r,by}};
const X=await io.read('../t-Xbot.glb'),A=await io.read('../pl/pilot-male-01.glb');
const S=toThree(X),D=toThree(A);const M={Pelvis:'Hips',Spine:'Spine',Spine1:'Spine1',Spine2:'Spine2',Neck:'Neck',Head:'Head'};for(const [a,b] of [['L','Left'],['R','Right']])Object.assign(M,{[a+' Clavicle']:b+'Shoulder',[a+' UpperArm']:b+'Arm',[a+' Forearm']:b+'ForeArm',[a+' Hand']:b+'Hand',[a+' Thigh']:b+'UpLeg',[a+' Calf']:b+'Leg',[a+' Foot']:b+'Foot',[a+' Toe0']:b+'ToeBase'});
const wq=o=>o.getWorldQuaternion(new Q()),wp=o=>o.getWorldPosition(new V());
const dirS=(k)=>{const o=S.by['mixamorig:'+M[k]];const c=o.children[0]; return wp(k.endsWith('Hand')?S.by['mixamorig:'+M[k]+'Middle1']:c).sub(wp(o)).normalize()};const childD={UpperArm:'Forearm',Forearm:'Hand',Hand:'Finger2',Thigh:'Calf',Calf:'Foot',Foot:'Toe0'};
const rest={};for(const k in M){const b=D.by['Bip01 '+k];let q=wq(b);const m=k.match(/^([LR]) (\w+)$/);if(m&&childD[m[2]]){const dd=wp(D.by[`Bip01 ${m[1]} ${childD[m[2]]}`]).sub(wp(b)).normalize();q=new Q().setFromUnitVectors(dd,dirS(k)).multiply(q)}rest[k]={d:q,s:wq(S.by['mixamorig:'+M[k]])}}
const pelRest=wp(D.by['Bip01 Pelvis']),hipRest=wp(S.by['mixamorig:Hips']);const pelParent=D.by['Bip01 Pelvis'].parent;
const loc0={};for(const b of HB)loc0[b]=D.by[b].quaternion.clone();
for(const [an,out] of [['walk','walk'],['run','run']]){const a=X.getRoot().listAnimations().find(a=>a.getName()===an);const c=chans(a);const dur=Math.max(...Object.values(c).map(x=>x.rotation?.t.at(-1)||0));const n=Math.round(dur*30)+1,r=[],p=[];const feet=[];
 for(let f=0;f<n;f++){const t=f/(n-1)*dur;for(const k in c){const o=S.by[k];if(c[k].rotation)o.quaternion.copy(samp(c[k].rotation,t,true));if(c[k].translation)o.position.copy(samp(c[k].translation,t))}S.r.updateMatrixWorld(true);
  for(const b of HB)D.by[b].quaternion.copy(loc0[b]);
  const hip=wp(S.by['mixamorig:Hips']).sub(hipRest).multiplyScalar(pelRest.y/hipRest.y);D.r.updateMatrixWorld(true);const P=pelRest.clone().add(new V(hip.x,hip.y,0));D.by['Bip01 Pelvis'].position.copy(pelParent.worldToLocal(P.clone()));
  const order=['Pelvis','Spine','Spine1','Spine2','Neck','Head',...['L','R'].flatMap(s=>['Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0'].map(x=>s+' '+x))];
  for(const k of order){const b=D.by['Bip01 '+k];b.parent.updateWorldMatrix(true,false);const W=wq(S.by['mixamorig:'+M[k]]).multiply(rest[k].s.clone().invert()).multiply(rest[k].d);b.quaternion.copy(wq(b.parent).invert().multiply(W))}
  // relaxed fingers
  for(const b of HB)if(/Finger[1-4]/.test(b)){const q=new Q().setFromAxisAngle(new V(0,0,1),-.35);D.by[b].quaternion.copy(loc0[b]).multiply(q)}
  D.r.updateMatrixWorld(true);feet.push([wp(D.by['Bip01 L Toe0']),wp(D.by['Bip01 R Toe0'])]);
  for(const b of HB){const q=D.by[b].quaternion;r.push(q.x,q.y,q.z,q.w)}const v=D.by['Bip01 Pelvis'].position;p.push(v.x,v.y,v.z)}
 // stance speed: median backward speed of whichever toe is lower
 const v=[];for(let f=1;f<n;f++){const s=feet[f][0].y<feet[f][1].y?0:1;v.push((feet[f-1][s].z-feet[f][s].z)*(n-1)/dur)}v.sort((a,b)=>a-b);const sp=v[v.length>>1];console.log(an,dur,'speed',sp,'pelY',pelRest.y);
 meta[out]={set:'h',n,r:push(r,32767),p:push(p,100),dur,speed:sp,loop:1}}
// -------- bear
const B=await io.read('../pl/bear.glb');let BB=null;const want=['Walk','WalkSlow','Trot','Run','Stand_Idle_01','Stand_Idle_02','Stand_Breathing_01','Stand_Eating_01','Lying_Breathing_01','Lying_Idle_01','Lying_Idle_02','Sitting_Idle_01','Sitting_Idle_02','Sitting_Breathing_01','SittingSpec_Breathing01','StandHind_Idle_01','StandHind_Idle_02','StandHind_Breathing_01','Trans_Stand_to_Sitting','Trans_Stand_to_StandHind','Trans_Sitting_to_StandHind','Trans_Sitting_to_Stand','Trans_StandHind_to_Stand','Trans_Lying_to_Stand','Sneak','CanonBall','Attack_StandAngry_01_High'];
for(const a of B.getRoot().listAnimations()){if(!want.includes(a.getName()))continue;const c=chans(a);BB??=Object.keys(c).filter(n=>/^Rig/.test(n)&&!/_end$/.test(n)).sort();const dur=Math.max(...Object.values(c).map(x=>x.rotation?.t.at(-1)||0));const n=Math.round(dur*30)+1,r=[],p=[];const bd=toThree(B).by;
 const root=c['RigRoot_01']?.translation;const z0=root?samp(root,0):new V(),z1=root?samp(root,dur):new V();const stride=z1.z-z0.z;const lin=/^(Walk|WalkSlow|Trot|Run|Sneak)$/.test(a.getName());
 for(let f=0;f<n;f++){const t=f/(n-1)*dur;for(const b of BB){const q=c[b]?.rotation?samp(c[b].rotation,t,true):bd[b].quaternion;r.push(q.x,q.y,q.z,q.w)}
  const pel=c['RigPelvis_02']?.translation?samp(c['RigPelvis_02'].translation,t):bd['RigPelvis_02'].position.clone();const rt=root?samp(root,t):new V();if(lin)rt.z-=stride*f/(n-1);p.push(pel.x+rt.x,pel.y+rt.y,pel.z+rt.z)}
 meta['b.'+a.getName()]={set:'b',n,r:push(r,32767),p:push(p,100),dur,...(lin?{speed:stride*.012/dur,loop:1}:{})};console.log(a.getName(),dur.toFixed(2),lin?(stride*.012/dur).toFixed(2):'')}
const O='/home/claude/history-animation/engine/public/winnie/';fs.writeFileSync(O+'clips.bin',Buffer.concat(chunks));fs.writeFileSync(O+'clips.json',JSON.stringify({bones:{h:HB,b:BB},clips:meta}));console.log(off*2/1e6,'MB',HB.length,BB.length);
