import * as THREE from "three"; import { setBase, V, wp } from "../kit"; import { makeCamel, poseCamel, RUN } from "../actors";
setBase((u)=>"/"+u);
(window as any).draw=async()=>{const C=await makeCamel(1); const N=40; for(const amp of [1.32,1.55]) for(const sh of [0,.1,.2,.3,.4,.5,.6,.7,.8,.9]){RUN.shift=sh;RUN.amp=amp;const Z:number[][]=[[],[],[],[]],Y:number[][]=[[],[],[],[]],X:number[]=[];for(let i=0;i<N;i++){poseCamel(C,{p:V(),yaw:0,play:{g:"run",t:i/N},t:0,s:1});C.feet.forEach((f,j)=>{const p=wp(f);Z[j].push(p.z);Y[j].push(p.y);X[j]=p.x})}
 const cor=(a:number[],b:number[])=>{const m=(x:number[])=>x.reduce((p,q)=>p+q,0)/N;const ma=m(a),mb=m(b);let s=0,x=0,y=0;for(let i=0;i<N;i++){s+=(a[i]-ma)*(b[i]-mb);x+=(a[i]-ma)**2;y+=(b[i]-mb)**2}return +(s/Math.sqrt(x*y)).toFixed(2)};
 console.log(amp,sh,"x",X.map(x=>x.toFixed(1)).join(" "),"f0-b2",cor(Z[0],Z[2]),"f0-b3",cor(Z[0],Z[3]),"range",Z.map(z=>(Math.max(...z)-Math.min(...z)).toFixed(2)).join(" "),"minY",Y.map(z=>Math.min(...z).toFixed(3)).join(" "))}
 return document.createElement("canvas")};
