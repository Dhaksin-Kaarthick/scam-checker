// An original, generated soundtrack: tanpura-like drone, soft plucks, light pulse and a few sound marks.
import fs from "node:fs";const SR=48000,N=Math.round(68.3*SR),L=new Float32Array(N),R=new Float32Array(N);
let seed=7;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);const hz=n=>440*2**((n-69)/12);
const add=(t,g,pan,fn,d)=>{const s=Math.round(t*SR),e=Math.min(N,s+Math.round(d*SR));for(let i=Math.max(0,s);i<e;i++){const v=fn((i-s)/SR)*g;L[i]+=v*Math.min(1,1-pan);R[i]+=v*Math.min(1,1+pan)}};
const pluck=(t,n,g,pan=0,d=2.2,damp=.996)=>{const P=Math.round(SR/hz(n)),b=Float32Array.from({length:P},()=>rnd()*2-1);for(let k=0;k<3;k++)for(let i=0;i<P;i++)b[i]=(b[i]+b[(i+1)%P])/2;let i=0;add(t,g,pan,x=>{const j=(i+1)%P,v=b[i];b[i]=damp*(b[i]+b[j])/2;i=j;return v*Math.min(1,(d-x)*4)},d)};
const V=[[.3,8.46],[9.2,14.4],[15.15,19.71],[21.5,31.25],[31.95,37.71],[38.45,46.37],[47.1,53.5],[54.25,60.25],[61.2,67.04]];
// Drone and pad
for(let t=0;t<66;t+=3.2){const g=t<8.9?.3:.2;[[0,45],[.8,50],[1.6,50],[2.4,38]].forEach(([o,n],k)=>pluck(t+o,n,g,(k-1.5)*.2,3.4,.9985))}
const pad=(t,d,notes,g)=>notes.forEach((n,k)=>{const f=hz(n);add(t,g,(k-1)*.3,x=>Math.min(1,x/1.2,(d-x)/1.2)*(Math.sin(2*Math.PI*f*x)+.35*Math.sin(2*Math.PI*f*1.003*x)+.2*Math.sin(4*Math.PI*f*x)),d)});
pad(0,9.2,[50,53,57],.045);const CH=[[50,54,57],[55,59,62],[52,55,59],[57,61,64]];for(let i=0;i<8;i++)pad(8.9+i*6.6,7.6,i===7?CH[0]:CH[i%4],.034);
// Plucks and pulse, 90 beats a minute
const M=[74,78,81,78,76,78,74,69,71,74,78,76,74,71,69,66];for(let i=0,t=11.9;t<61;i++,t+=2/3){if(i%8!==7)pluck(t,M[i%16],.2,i%2?.35:-.35,1.6,.994);
 add(t,i%2?.1:.2,0,x=>Math.sin(2*Math.PI*(48*x+18*(1-Math.exp(-x*30))/30*4))*Math.exp(-x*11),.5);if(i%2)add(t,.018,.2,x=>(rnd()*2-1)*Math.exp(-x*60),.12)}
// Keep the music under the voices
let g=1;for(let i=0;i<N;i++){const t=i/SR,talk=V.some(([a,b])=>t>a-.25&&t<b+.1);g+=((talk?.42:1)-g)/(SR*.18);const f=Math.min(1,t/1.2,(68.3-t)/2);L[i]*=g*f;R[i]*=g*f}
// Sound marks
const bell=(t,n,g)=>add(t,g,0,x=>(Math.sin(2*Math.PI*hz(n)*x)+.4*Math.sin(2*Math.PI*hz(n)*2.76*x))*Math.exp(-x*5),1.6);
bell(.25,81,.12);bell(.4,86,.12);
const whoosh=(t,g)=>{let a=0;add(t,g,0,x=>{const k=Math.sin(Math.PI*x/.7);a+=(rnd()*2-1-a)*(.04+.22*k);return a*k},.7)};[8.55,12.1,31.4,60.35].forEach(t=>whoosh(t,.7));
const hit=(t,g)=>add(t,g,0,x=>Math.sin(2*Math.PI*(42*x+10*(1-Math.exp(-x*18))/18*6))*Math.exp(-x*4.5),1.4);hit(20.2,.75);hit(43.2,.55);hit(9.25,.4);
for(let i=0;i<14;i++)add(43.2+i*.085,.05,0,x=>Math.sin(2*Math.PI*1500*x)*Math.exp(-x*120),.05);
[74,78,81,86].forEach((n,i)=>bell(61+i*.12,n,.09));
const o=Buffer.alloc(44+N*4);o.write("RIFF",0);o.writeUInt32LE(36+N*4,4);o.write("WAVEfmt ",8);o.writeUInt32LE(16,16);o.writeUInt16LE(1,20);o.writeUInt16LE(2,22);o.writeUInt32LE(SR,24);o.writeUInt32LE(SR*4,28);o.writeUInt16LE(4,32);o.writeUInt16LE(16,34);o.write("data",36);o.writeUInt32LE(N*4,40);
let pk=0;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const k=pk>.9?.9/pk:1;for(let i=0;i<N;i++){o.writeInt16LE(Math.max(-1,Math.min(1,L[i]*k))*32000,44+i*4);o.writeInt16LE(Math.max(-1,Math.min(1,R[i]*k))*32000,46+i*4)}fs.writeFileSync(process.argv[2],o);console.log("peak",pk.toFixed(2));
