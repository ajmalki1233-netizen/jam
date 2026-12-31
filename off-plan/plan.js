'use strict'
// The building is one list of walls and doors in metres (x to the right, z down the sheet). The drawing on the table, the rooms and what blocks your way all come from it.
const PLAN={w:32,h:21,tall:3.5,
 // [x0,z0,x1,z1,half thickness]
 walls:[[0,0,32,0,.25],[0,21,32,21,.25],[0,0,0,21,.25],[32,0,32,21,.25],[5,0,5,21,.12],[8,0,8,6,.12],[8,6,17,6,.12],[13,0,13,6,.12],[17,0,17,8.2,.12],[5,8.2,15,8.2,.12],[17,8.2,21,8.2,.12],[15,8.2,15,13,.12],[11.7,8.2,11.7,13,.12],[15,10.6,21,10.6,.12],[21,0,21,13,.15],[21,5.6,24,5.6,.22],[24,5.6,32,5.6,.22],[24,0,24,5.6,.22],[30.2,0,30.2,5.6,.22],[5,13,32,13,.15],[0,5,5,5,.12],[0,9.5,5,9.5,.12],[0,14,5,14,.12]],
 // x, z, width, kind: 1 one leaf, 2 two leaves, 3 the vault, 0 open. swing: which way the leaf goes
 doors:[[6.5,0,1.9,2,-1],[10.6,6,1,1,-1],[15,6,1,1,-1],[5,3,1,1,-1],[5,7.1,1,1,-1],[9.4,8.2,1,1,1],[13.4,8.2,1,1,1],[8.2,13,1,1,-1],[19,8.2,1,1,-1],[18,10.6,1,1,1],[21,9.4,1,1,1],[22.4,5.6,1,1,-1],[27.1,5.6,2.38,3,1],[26.5,13,1.9,2,1],[5,17.2,1,1,-1],[5,11.7,1.2,0],[16,21,2.2,2,-1]],
 windows:[[2.5,0],[10.5,0],[15,0],[19,0],[0,2.5],[0,7.2],[0,12],[0,17],[32,9.2],[32,16],[32,18.6],[9.5,21],[22.5,21],[27,21],[2.5,21]],
 desks:[[2,2.2],[2,7],[10.5,2.2],[15,2.2],[2.2,17.4]],start:[6.5,.9],vault:[27.1,2.7],goal:[27.1,6.4],
 cameras:[[16.55,6.4,2.62],[31.45,12.55,3.75],[5.6,20.2,-.62],[31.4,20.2,-2.5]],pillars:[[24.4,9.3],[29.3,9.3]],posts:[[29,8.6],[24.6,11],[13.5,7.1],[14,18.5],[24.5,17]]}
// solid pieces: every wall cut open at its doors
const solids=[];for(const [a,b,c,d,t] of PLAN.walls){const flatZ=b===d,lo=flatZ?a:b,hi=flatZ?c:d,fix=flatZ?b:a,cuts=PLAN.doors.filter(q=>flatZ?Math.abs(q[1]-fix)<.01&&q[0]>lo&&q[0]<hi:Math.abs(q[0]-fix)<.01&&q[1]>lo&&q[1]<hi).map(q=>[(flatZ?q[0]:q[1])-q[2]/2,(flatZ?q[0]:q[1])+q[2]/2,q]).sort((p,q)=>p[0]-q[0]);let from=lo;for(const [x,y] of [...cuts,[hi]]){if(x-from>.01)solids.push(flatZ?{x0:from-(from===lo?t:0),x1:x+(x===hi?t:0),z0:fix-t,z1:fix+t,flatZ,t}:{x0:fix-t,x1:fix+t,z0:from-(from===lo?t:0),z1:x+(x===hi?t:0),flatZ,t});from=y}}
for(const [x,z] of PLAN.pillars)solids.push({x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3,flatZ:true,t:.3,pillar:true})
const blocked=(x,z,r=0)=>x<.3||z<-.4||x>31.7||z>20.7||solids.some(s=>x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)
const doorAcross=q=>PLAN.walls.some(w=>w[1]===w[3]&&Math.abs(w[1]-q[1])<.01&&q[0]>w[0]&&q[0]<w[2]) // true when the wall runs along x

// ---- the sheet: ink on paper, drawn once
const SHEET={W:2048,H:1400,x0:-1.7,z0:-2.4,per:0};SHEET.per=SHEET.W/35.4
const toSheet=(x,z)=>[(x-SHEET.x0)*SHEET.per,(z-SHEET.z0)*SHEET.per]
function drawPlan(){const c=document.createElement('canvas');c.width=SHEET.W;c.height=SHEET.H;const g=c.getContext('2d',{willReadFrequently:true}),k=SHEET.per,col=n=>'#'+INK[n].toString(16).padStart(6,'0');let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,wob=a=>(rnd()-.5)*a
 g.fillStyle=col('cream');g.fillRect(0,0,c.width,c.height);const T=col('teal');g.fillStyle=g.strokeStyle=T;g.lineCap='butt';g.lineJoin='miter'
 const P=(x,z)=>toSheet(x,z),cutBox=(x0,z0,x1,z1)=>{const [a,b]=P(x0,z0),[e,d]=P(x1,z1);g.beginPath();g.moveTo(a+wob(3),b+wob(3));g.lineTo((a+e)/2,b+wob(3));g.lineTo(e+wob(3),b+wob(3));g.lineTo(e+wob(3),d+wob(3));g.lineTo((a+e)/2,d+wob(3));g.lineTo(a+wob(3),d+wob(3));g.closePath();g.fill()},line=(p,w,dash)=>{g.lineWidth=w;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...P(...q)));g.stroke()}
 const outer=t=>t>.2
 for(const s of solids){const e=outer(s.t)?.10:.04;cutBox(s.x0-(s.flatZ?0:e),s.z0-(s.flatZ?e:0),s.x1+(s.flatZ?0:e),s.z1+(s.flatZ?e:0))}
 for(const [x,z] of PLAN.windows){const along=z===0||z===21,L=.85;g.fillStyle=col('cream');along?cutBox(x-L,z-.38,x+L,z+.38):cutBox(x-.38,z-L,x+.38,z+L);g.fillStyle=T;for(const o of [-.24,0,.24])along?line([[x-L,z+o],[x+L,z+o]],3.4):line([[x+o,z-L],[x+o,z+L]],3.4)}
 for(const q of PLAN.doors){const [x,z,w,kind,sw]=q,alongX=doorAcross(q);if(kind===0||kind===3)continue;const leaf=(hx,hz,dirAlong,len)=>{const [a,b]=P(hx,hz),r=len*k;let a0,a1;if(alongX){a0=dirAlong>0?0:Math.PI;a1=sw>0?Math.PI/2:-Math.PI/2}else{a0=dirAlong>0?Math.PI/2:-Math.PI/2;a1=sw>0?0:Math.PI}let d=a1-a0;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;g.lineWidth=3.2;g.beginPath();g.arc(a,b,r,a0,a0+d,d<0);g.stroke();g.lineWidth=6;g.beginPath();g.moveTo(a,b);g.lineTo(a+Math.cos(a1)*r,b+Math.sin(a1)*r);g.stroke()}
  if(kind===2)for(const s of [-1,1])alongX?leaf(x+s*w/2,z,-s,w/2):leaf(x,z+s*w/2,-s,w/2);else alongX?leaf(x-w/2,z,1,w):leaf(x,z-w/2,1,w)}
 // the vault: a thick round shell with bolts and a wheel
 {const [x,y]=P(27.1,2.75),R=2.42*k;g.lineWidth=.62*k;g.beginPath();g.arc(x,y,R,0,7);g.stroke();g.fillStyle=col('cream');for(let i=0;i<16;i++){const a=i/16*6.283+.1;g.beginPath();g.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,.135*k,0,7);g.fill()}g.lineWidth=4;g.beginPath();g.arc(x,y,1.62*k,0,7);g.stroke();g.beginPath();g.arc(x,y,1.45*k,0,7);g.stroke();g.lineWidth=.16*k;g.beginPath();g.arc(x,y,.5*k,0,7);g.stroke();for(let i=0;i<8;i++){const a=i/8*6.283;g.lineWidth=.13*k;g.beginPath();g.moveTo(x+Math.cos(a)*.2*k,y+Math.sin(a)*.2*k);g.lineTo(x+Math.cos(a)*1.02*k,y+Math.sin(a)*1.02*k);g.stroke()}g.fillStyle=T;g.beginPath();g.arc(x,y,.27*k,0,7);g.fill();g.fillStyle=col('cream');g.beginPath();g.arc(x,y,.1*k,0,7);g.fill()
  for(const s of [-1,1]){const [a,b]=P(27.1+s*1.05,4.95);g.save();g.translate(a,b);g.fillStyle=T;g.fillRect(-.2*k,-.35*k,.4*k,.7*k);g.fillStyle=col('cream');g.fillRect(-.09*k,-.22*k,.18*k,.16*k);g.fillRect(-.09*k,.06*k,.18*k,.16*k);g.restore()}g.fillStyle=T}
 for(const [x,z] of PLAN.desks){cutBox(x-.95,z-.1,x+.95,z+.62);cutBox(x-.3,z-.62,x+.3,z-.26)}
 // teller counter, stairs, security room, loading van, stools
 for(let i=0;i<6;i++){const x=9.5+i*2.25;cutBox(x+.7,15.0,x+1.55,15.35);if(i<6){line([[x,15.6],[x+2.25,15.6]],5);line([[x,16.15],[x+2.25,16.15]],5)}cutBox(x-.1,15.55,x+.1,16.85)}cutBox(22.9,15.55,23.1,16.85)
 for(let i=0;i<11;i++)line([[1,9.95+i*.36],[3.1,9.95+i*.36]],4);line([[1,9.8],[1,13.7]],5);line([[3.1,9.8],[3.1,13.7]],5)
 cutBox(17.8,.7,20.2,1.5);g.fillStyle=col('cream');for(let i=0;i<3;i++)cutBox(17.95+i*.75,.82,18.55+i*.75,1.3);g.fillStyle=T;for(let i=0;i<3;i++){const [a,b]=P(18.25+i*.75,2.0);g.beginPath();g.arc(a,b,.13*k,0,7);g.fill()}cutBox(18.2,3.1,19.8,3.7);{const [a,b]=P(19,2.65);g.beginPath();g.arc(a,b,.24*k,0,7);g.fill()}
 cutBox(4.4,-2.05,7.7,-.75);cutBox(7.8,-1.7,8.7,-.75);{g.fillStyle=col('cream');cutBox(8.05,-1.55,8.5,-1.2);g.fillStyle=T;for(const x of [5.1,5.6,8.2]){const [a,b]=P(x,-.72);g.beginPath();g.arc(a,b,.2*k,0,7);g.fill()}}
 cutBox(5.6,9.2,6.1,12);cutBox(6.9,10,10.2,11.2);for(let i=0;i<4;i++){cutBox(7.05+i*.8,9.5,7.55+i*.8,9.8);cutBox(7.05+i*.8,11.4,7.55+i*.8,11.7)}for(let i=0;i<4;i++)cutBox(12.0+i*.72,12.1,12.6+i*.72,12.75);cutBox(12.05,10.2,12.75,11.7);for(const x of [16.2,17.1,18])cutBox(x,11,x+.5,11.5);cutBox(13.5,20.2,14.5,21.9);cutBox(17.5,20.2,18.5,21.9);for(const x of [7.4,24.6,28])cutBox(x,18.9,x+2,19.5);cutBox(5.5,13.4,6.4,13.9);{for(const [x,z] of [[5.6,14.6],[31.3,13.8],[12.6,20.2],[19.4,20.2]]){const [a,b]=P(x,z);g.beginPath();for(let i=0;i<14;i++){const q=i/14*6.283,r=(i%2?.2:.42)*k;g.lineTo(a+Math.cos(q)*r,b+Math.sin(q)*r)}g.fill()}}
 cutBox(30.6,7.4,31.5,9);cutBox(22,11.6,24.4,12.4);for(let i=0;i<4;i++)cutBox(21.45+i*.62,.4,21.95+i*.62,2.4)
 // what is guarded: people as dots, cameras with their view in printed dots
 for(const [x,z] of PLAN.posts){const [a,b]=P(x,z);g.beginPath();g.arc(a,b,.33*k,0,7);g.fill()}
 for(const [x,z,a] of PLAN.cameras){const [p,q]=P(x,z);g.save();g.translate(p,q);g.rotate(a);g.fillRect(-.42*k,-.2*k,.72*k,.4*k);g.fillRect(.3*k,-.12*k,.16*k,.24*k);g.restore();const S=.30;for(let j=-19;j<20;j++)for(let i=-19;i<20;i++){const X=x+(i+(j&1)*.5)*S+wob(.03),Z=z+j*S*.87+wob(.03),r=Math.hypot(X-x,Z-z);let t=Math.atan2(Z-z,X-x)-a;t=Math.atan2(Math.sin(t),Math.cos(t))+a;if(r<.7||r>5.2||Math.abs(t-a)>.42||X<.3||Z<.3||X>31.7||Z>20.7||blocked(X,Z,.1))continue;let see=true;for(let s=.6;s<r;s+=.2)if(blocked(x+Math.cos(t)*s,z+Math.sin(t)*s)){see=false;break}if(!see)continue;const [u,v]=P(X,Z);g.beginPath();g.arc(u,v,(.142-.015*r)*k,0,7);g.fill()}}
 // stairs shadow and worn ink: small bites out of every dark edge
 const d=g.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<26000;i++){const x=rnd()*c.width|0,y=rnd()*c.height|0,o=(y*c.width+x)*4;if(a[o]<90){const n=rnd()<.2?2:1;for(let u=0;u<n;u++)for(let v=0;v<n;v++){const w=o+(v*c.width+u)*4;a[w]=205;a[w+1]=188;a[w+2]=150}}else if(rnd()<.4){a[o]-=34;a[o+1]-=36;a[o+2]-=34}}g.putImageData(d,0,0)
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
