'use strict'
// The bank itself, raised from the same list of walls as the drawing, and everything standing in the vault hall
const BANK=new THREE.Group,lid=new THREE.Group,solid3=[];BANK.visible=false;scene.add(BANK);BANK.add(lid)
{const pos=[],nor=[],tin=[],idx=[];let kindNow=0
 const face=(a,b,c,d,n)=>{const o=pos.length/3;for(const q of [a,b,c,d]){pos.push(...q);nor.push(...n);tin.push(kindNow,255)}idx.push(o,o+1,o+2,o,o+2,o+3)}
 const box=(kind,x0,y0,z0,x1,y1,z1)=>{kindNow=KIND[kind];face([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);face([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]);face([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]);face([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);face([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]);face([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0])}
 const T=PLAN.tall,band=(s,kind,y0,y1,o)=>{const ex=s.pillar||!s.flatZ?o:0,ez=s.pillar||s.flatZ?o:0;box(kind,s.x0-ex,y0,s.z0-ez,s.x1+ex,y1,s.z1+ez)}
 for(const s of solids){solid3.push({x0:s.x0,x1:s.x1,z0:s.z0,z1:s.z1,y0:0,y1:T})
  if(s.pillar){band(s,'trim',0,.24,.05);band(s,'trim',.24,.30,.025);band(s,'marble',.30,2.95,0);band(s,'gold',2.95,3.0,.03);band(s,'trim',3.0,3.12,.05);band(s,'trim',3.12,3.3,.10);band(s,'trim',3.3,T,.15);continue}
  band(s,'black',0,.13,.018);band(s,'dado',.13,.98,.004);band(s,'gold',.98,1.045,.026);band(s,'wall',1.045,3.12,0);band(s,'gold',3.02,3.05,.012);band(s,'trim',3.12,3.22,.04);band(s,'trim',3.22,3.36,.09);band(s,'trim',3.36,T,.14)}
 for(const q of PLAN.doors){const [x,z,w,kind]=q,A=doorAcross(q),t=A?PLAN.walls.find(k=>k[1]===k[3]&&Math.abs(k[1]-z)<.01&&x>k[0]&&x<k[2])[4]:PLAN.walls.find(k=>k[0]===k[2]&&Math.abs(k[0]-x)<.01&&z>k[1]&&z<k[3])[4],y=kind===3?2.6:2.14,s={x0:A?x-w/2:x-t,x1:A?x+w/2:x+t,z0:A?z-t:z-w/2,z1:A?z+t:z+w/2,flatZ:A,t};solid3.push({...s,y0:y,y1:T});band(s,'wall',y,3.12,0);if(kind!==3){band(s,'gold',3.02,3.05,.012)}band(s,'trim',3.12,3.22,.04);band(s,'trim',3.22,3.36,.09);band(s,'trim',3.36,T,.14)}
 kindNow=KIND.floor;face([0,0,PLAN.h],[PLAN.w,0,PLAN.h],[PLAN.w,0,0],[0,0,0],[0,1,0])
 const pack=()=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('tint',new THREE.BufferAttribute(new Uint8Array(tin),2));g.setIndex(idx.slice());pos.length=nor.length=tin.length=idx.length=0;return new THREE.Mesh(g,plain)}
 const walls=pack();BANK.add(walls)
 kindNow=KIND.ceil;face([0,T,0],[PLAN.w,T,0],[PLAN.w,T,PLAN.h],[0,T,PLAN.h],[0,-1,0]);for(let x=21.9;x<31.7;x+=1.78)box('ceil',x-.07,T-.16,5.8,x+.07,T,13);for(const z of [7.4,9.3,11.2])box('ceil',21,T-.16,z-.07,32,T,z+.07);for(let x=5.9;x<21;x+=1.6)box('ceil',x-.06,T-.12,x<15?6:8.2,x+.06,T,x<15?8.2:10.6)
 lid.add(pack())
 // rug under the ropes and the round threshold of the vault
 kindNow=KIND.red;face([25.6,.008,8.9],[28.6,.008,8.9],[28.6,.008,6.25],[25.6,.008,6.25],[0,1,0]);kindNow=KIND.gold;for(const [a,b,c,d] of [[25.72,6.37,28.48,6.42],[25.72,8.73,28.48,8.78],[25.72,6.37,25.77,8.78],[28.43,6.37,28.48,8.78]])face([a,.010,d],[c,.010,d],[c,.010,b],[a,.010,b],[0,1,0]);box('steel',25.95,0,5.3,28.25,.012,5.9);BANK.add(pack())}
const stand=(name,x,z,ry=0,s=1,y=0,block)=>{const m=thing(name);m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s);BANK.add(m);if(block){const [w,d,h]=block;solid3.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y,y1:y+h,low:h<1.3})}return m}
const vault={open:0,want:0,x:27.1,z:5.82,hinge:new THREE.Group,wheel:0},HOLE=1.205;stand('vaultframe',27.1,5.83,0,1,HOLE)
{const h=vault.hinge;h.position.set(27.1-1.42,HOLE,5.90);const l=thing('vaultdoor');l.position.x=1.42;h.add(l);vault.leaf=l;BANK.add(h);vault.block={x0:25.9,x1:28.3,z0:5.38,z1:5.98,y0:0,y1:2.6};solid3.push(vault.block)}
for(const q of PLAN.doors){const [x,z,w,kind]=q;if(kind===0||kind===3)continue;const A=doorAcross(q),n=kind===2?2:1,open=x===21&&z===9.4;for(let i=0;i<n;i++){const o=n===2?(i?.475:-.475):0;const c=thing('casing');c.position.set(A?x+o:x,0,A?z:z+o);c.rotation.y=A?0:Math.PI/2;c.scale.x=n===2?.95:1;if(n===1||!i){if(n===2){c.position.set(A?x:x,0,A?z:z);c.scale.x=1.9}BANK.add(c)}const d=thing('door');d.position.set(A?x+(n===2?(i?.94:-.94):-.47):x,.005,A?z:z+(n===2?(i?.94:-.94):.47));d.rotation.y=A?(i?Math.PI:0):(i?-Math.PI/2:Math.PI/2);if(open)d.position.set(21.21,.005,z-.52);BANK.add(d)}if(!open)solid3.push({x0:A?x-w/2:x-.05,x1:A?x+w/2:x+.05,z0:A?z-.05:z-w/2,z1:A?z+.05:z+w/2,y0:0,y1:2.14})}
// the hall
for(const [x,z,r] of [[23.0,5.82,0],[25.05,5.82,0],[29.15,5.82,0],[31.0,5.82,0],[23.4,12.85,Math.PI],[29.6,12.85,Math.PI],[31.75,6.9,-Math.PI/2],[31.75,11.5,-Math.PI/2],[21.15,7.2,Math.PI/2],[21.15,11.6,Math.PI/2]])stand('pilaster',x,z,r)
stand('desk',30.75,8.35,Math.PI/2,1,0,[.74,1.5,.78]);stand('chair',31.3,8.35,-Math.PI/2+.3,1,0,[.5,.5,.7]);stand('phone',30.72,8.9,Math.PI/2+.4,1,.765);stand('deskset',30.8,8.05,Math.PI/2,1,.765);stand('mug',30.55,8.55,.5,1,.765)
stand('desk',23.2,12.0,Math.PI,1,0,[1.5,.74,.78]);stand('deskset',23.0,12.0,Math.PI,1,.765);stand('chair',23.25,12.5,Math.PI,1,0,[.5,.4,.7]);stand('cabinet',21.55,12.35,Math.PI/2,1,0,[.62,.48,1.34]);stand('cabinet',21.55,11.86,Math.PI/2,1,0,[.62,.48,1.34])
stand('plant',31.2,6.4,.5,1,0,[.5,.5,1.2]);stand('plant',31.2,12.4,2,1.08,0,[.5,.5,1.2]);stand('plant',21.65,6.4,1,1,0,[.5,.5,1.2]);stand('cash',29.2,11.6,.25,1,0,[1.1,.7,.95])
stand('painting',31.74,10.4,-Math.PI/2,1.15,1.95);stand('painting',26.4,12.84,Math.PI,1,2.62-.7).visible=false;stand('clock',30.05,5.83,0,1.5,2.35);stand('clock',21.16,10.9,Math.PI/2,1.3,2.3).visible=false;stand('painting',25.0,12.84,Math.PI,1,1.95)
for(const [x,z] of [[25.75,6.6],[25.75,7.7],[25.75,8.8],[28.45,6.6],[28.45,7.7],[28.45,8.8]])stand('stanchion',x,z,0,1,0,[.2,.2,.98]);for(const x of [25.75,28.45])for(const z of [7.15,8.25])stand('cable',x,z,Math.PI/2,1.08,.90);solid3.push({x0:25.7,x1:25.8,z0:6.6,z1:8.8,y0:0,y1:.9,low:true},{x0:28.4,x1:28.5,z0:6.6,z1:8.8,y0:0,y1:.9,low:true})
const eyeCam=stand('camera',31.25,12.45,Math.PI*1.25,1,2.75);eyeCam.rotation.order='YXZ';eyeCam.rotation.x=.42
// inside the vault
for(let i=0;i<4;i++)stand('boxes',25.05+i*1.24,.50,0,1,0);for(let i=0;i<3;i++){stand('boxes',24.46,1.4+i*1.24,Math.PI/2);stand('boxes',29.74,1.4+i*1.24,-Math.PI/2)}solid3.push({x0:24.2,x1:30,z0:.2,z1:.52,y0:0,y1:2.1},{x0:24.2,x1:24.48,z0:.5,z1:4.7,y0:0,y1:2.1},{x0:29.72,x1:30,z0:.5,z1:4.7,y0:0,y1:2.1})
const loot=stand('cash',27.1,2.1,0,1.1,0,[1.2,.75,1]);stand('cash',25.6,3.3,1.2,1,0,[.7,1.1,.9])
stand('desk',17.45,8.70,0,1,0,[1.5,.74,.78]);stand('plant',20.55,10.2,0,1,0,[.5,.5,1.2]);stand('painting',19.65,10.47,Math.PI,1,1.95);stand('clock',16.3,10.47,Math.PI,1.3,2.35)
const hang=[[24.5,2.62,8.0],[28.9,2.62,10.6],[17.9,2.62,9.5],[27.1,2.72,2.7]];for(const [x,y,z] of hang){const m=stand('lampshade',x,z,0,1.35,y);m.userData.noShade=true}
const inside=(x,y,z)=>solid3.some(s=>x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1&&y>s.y0&&y<s.y1)
// first thing a line meets: distance and the way that side faces
function cast(o,d,max=60,skipLow){let best=max,n=null;for(const s of solid3){if(skipLow&&s.low)continue;let a=0,b=best,ax=null,sg=0;let ok=true;for(const [p,v,lo,hi,k] of [[o.x,d.x,s.x0,s.x1,'x'],[o.y,d.y,s.y0,s.y1,'y'],[o.z,d.z,s.z0,s.z1,'z']]){if(Math.abs(v)<1e-7){if(p<lo||p>hi){ok=false;break}continue}let t0=(lo-p)/v,t1=(hi-p)/v,g=-1;if(t0>t1){[t0,t1]=[t1,t0];g=1}if(t0>a){a=t0;ax=k;sg=g}b=Math.min(b,t1);if(a>b){ok=false;break}}if(ok&&ax&&a<best){best=a;n=V();n[ax]=sg}}
 if(d.y<0){const t=-o.y/d.y;if(t<best){best=t;n=V(0,1,0)}}else if(d.y>0){const t=(PLAN.tall-o.y)/d.y;if(t<best){best=t;n=V(0,-1,0)}}return{d:best,n}}
const clearLine=(a,b,skipLow)=>{const d=b.clone().sub(a),l=d.length();return cast(a,d.divideScalar(l),l,skipLow).n===null}
// keep a round body out of the walls
function push(p,r){for(let k=0;k<2;k++)for(const s of solid3){if(s.y0>1.6)continue;const x=clamp(p.x,s.x0,s.x1),z=clamp(p.z,s.z0,s.z1);let dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz;if(d>=r*r)continue;if(d>1e-8){d=Math.sqrt(d);p.x=x+dx/d*r;p.z=z+dz/d*r}else{const a=[p.x-s.x0+r,s.x1-p.x+r,p.z-s.z0+r,s.z1-p.z+r],i=a.indexOf(Math.min(...a));if(i===0)p.x-=a[0];if(i===1)p.x+=a[1];if(i===2)p.z-=a[2];if(i===3)p.z+=a[3]}}return p}
function bankLamps(){lamps.length=0;hang.forEach(([x,y,z],i)=>lamps.push({pos:V(x,y+.02,z),dir:V(0,-1,0),angle:i===3?1.12:1.24,reach:i===3?7:9.5,near:.25}));lamps.push({pos:V(0,1,0),dir:V(0,0,1),angle:.36,reach:11,near:.2,busy:true,on:false},{pos:V(0,1,0),dir:V(0,0,1),angle:1.2,reach:7,near:.1,on:false})}
const flickLamps=()=>{for(let i=0;i<4;i++)if(lamps[i])lamps[i].fresh=false}
