'use strict'
// Everything that lives out there: bats in the caves, hares, lizards, vultures and tumbleweeds above, vines that sway, and the stones bedded in the rock.
const wildMat=thingMaterial(1.25)
// a left wing or leg is the right one mirrored, with its triangles turned round again
const mirrored={},mirror=name=>{if(mirrored[name])return mirrored[name];const g=mirrored[name]=new THREE.BufferGeometry,from=shape(name);unpacked(()=>{g.copy(from);for(const k of ['position','normal']){const a=g.attributes[k].array;for(let i=0;i<a.length;i+=3)a[i]=-a[i]}const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}});return g}
const pair=(name,s)=>s>0?thing(name):new THREE.Mesh(mirror(name),roughMat)
const holeAt=(x,z)=>{const h=core.height(x,z);return solid(x,h-.5,z)<0}

// ---- bats: a colony hangs from the roof of a cavern until you come close, then it is all wings for a while
const BATS=12,bats=[],batMesh=[['bat_body',0],['bat_arm',1],['bat_arm',-1],['bat_hand',1],['bat_hand',-1]].map(([n,s])=>{const m=new THREE.InstancedMesh(s<0?mirror(n):shape(n),wildMat,BATS);m.frustumCulled=false;m.count=0;scene.add(m);return m})
const wm=new THREE.Matrix4,am=new THREE.Matrix4,hm=new THREE.Matrix4,lm=new THREE.Matrix4,wq=new THREE.Quaternion,hq=new THREE.Quaternion,we=new THREE.Euler,ws=new V3,wp=new V3,goal=new V3;let roostT=0
function moveBats(dt){const T=U.time.value
 if((roostT-=dt)<0){roostT=.5;for(let i=bats.length;i--;)if(bats[i].o.dead?bats[i].t>14:bats[i].home.distanceTo(me.p)>28){bats[i].o.out=false;bats.splice(i,1)}
  if(bats.length<BATS)for(const c of chunks.values())for(const o of c.things||[])if(o.kind==='roost'&&!o.out&&!o.dead&&Math.hypot(o.x-me.p.x,o.y-me.p.y,o.z-me.p.z)<21&&!(me.p.y>-2&&o.y<-9)&&solid(o.x,o.y+.2,o.z)>0){
   for(let i=0;i<o.many&&bats.length<BATS;i++){const a=i*2.4,r=.24+.17*i,x=o.x+Math.cos(a)*r,z=o.z+Math.sin(a)*r;let y=o.y-.8;while(y<o.y+1.2&&solid(x,y,z)<0)y+=.05;if(y>=o.y+1.2||solid(x,y-.4,z)>-.2)continue;const home=new V3(x,y-.17,z);o.out=true;bats.push({o,home,p:home.clone(),v:new V3,t:0,fly:false,hang:1,seed:core.hash(i,o.many,7,7),turn:a*2,yaw:0,roll:0,beat:i})}}}
 let k=0;for(const b of bats){const near=b.p.distanceTo(me.p);b.t+=dt
  if(!b.o.dead&&solid(b.o.x,b.o.y+.2,b.o.z)<0)b.o.dead=true // someone dug the roof away
  if(!b.fly&&(b.o.dead||flash||near<4+b.seed*3)){b.fly=true;b.t=0;b.life=9+b.seed*9;b.v.set(rnd(1,-1),-1.6,rnd(1,-1));sound('bat',clamp(1.1-near/14,.1,1),rnd(1.15,.85),clamp((b.p.x-me.p.x)/6,-1,1));tell('bats','Bats. They mean no harm, you woke them up.')}
  if(b.fly){const back=b.t>b.life&&!b.o.dead,a=b.t*1.25*(b.seed>.5?1:-1)+b.seed*40,R=1.8+b.seed*2.6;if(back)goal.copy(b.home);else if(b.t<1.6)goal.set(me.p.x+Math.sin(b.seed*50),me.p.y+1.9,me.p.z+Math.cos(b.seed*50));else goal.set(b.o.x+Math.cos(a)*R,b.o.y-1.3+Math.sin(b.t*1.9+b.seed*9)*.6,b.o.z+Math.sin(a)*R)
   wp.copy(goal).sub(b.p);const d=wp.length();b.v.addScaledVector(wp.multiplyScalar((back&&d<1?2:4.6)/Math.max(d,.01)).sub(b.v),1-Math.exp(-dt*(back&&d<1?6:2.6)))
   for(const f of [.1,.3]){const s=solid(b.p.x+b.v.x*f,b.p.y+b.v.y*f,b.p.z+b.v.z*f)+(back&&d<1.2?.05:.5);if(s>0){slope(b.p.x+b.v.x*f,b.p.y+b.v.y*f,b.p.z+b.v.z*f,n);b.v.addScaledVector(n,s*dt*26)}}
   const old=b.yaw;if(Math.hypot(b.v.x,b.v.z)>.2){const w=Math.atan2(b.v.x,b.v.z);b.yaw+=Math.atan2(Math.sin(w-b.yaw),Math.cos(w-b.yaw))*(1-Math.exp(-dt*7))}b.roll=lerp(b.roll,clamp((old-b.yaw)/Math.max(dt,.001)*.22,-.8,.8),1-Math.exp(-dt*6));b.p.addScaledVector(b.v,dt)
   if(back&&d<.16){b.fly=false;b.p.copy(b.home);b.v.set(0,0,0)}else if(near<3&&Math.random()<dt*.6)sound('flap',.6,rnd(1.2,.85))}
  b.hang+=((b.fly?0:1)-b.hang)*(1-Math.exp(-dt*(b.fly?9:5)));b.beat+=dt*(b.fly?17+b.seed*5+b.v.y*1.6:0)
  const h=b.hang,f=Math.sin(b.beat),stir=Math.max(0,Math.sin(T*.7+b.seed*60)-.9)*2.5
  wq.setFromEuler(we.set(-clamp(b.v.y*.13,-.7,.7),b.yaw,b.roll,'YXZ'));if(h>.002)wq.slerp(hq.setFromEuler(we.set(Math.PI/2+Math.sin(T*.9+b.seed*30)*.05,0,b.turn,'YXZ')),h)
  wm.compose(ws.copy(b.p).addScaledVector(Y,b.fly?-f*.035:0),wq,wp.setScalar(1.15));batMesh[0].setMatrixAt(k,wm)
  for(const s of [1,-1]){am.compose(ws.set(s*.03,.012,.045),hq.setFromEuler(we.set(0,s*lerp(0,.55,h),s*lerp(.12+.78*f,-1.2+stir*.25,h),'YXZ')),wp.setScalar(lerp(1,.8,h)));am.premultiply(wm);batMesh[s>0?1:2].setMatrixAt(k,am)
   hm.compose(ws.set(s*.252,.004,.052),hq.setFromEuler(we.set(0,s*lerp(.5*Math.max(0,Math.cos(b.beat)),.9,h),s*lerp(.05+.6*Math.sin(b.beat-1.1),-1.75+stir*.3,h),'YXZ')),wp.setScalar(lerp(1,.72,h)));hm.premultiply(am);batMesh[s>0?3:4].setMatrixAt(k,hm)}k++}
 for(const m of batMesh){m.count=k;m.visible=k>0;if(k)m.instanceMatrix.needsUpdate=true}}

// ---- vines and roots sway, and give way when you walk through them; water falls from their tips
const hanging=new Set;let dripT=0
let sightT=0
// from the desert nobody sees what stands 16 m down, and leaves are not worth drawing far off
function outOfSight(dt){if((sightT-=dt)>0)return;sightT=.2;const above=me.p.y>-2;for(const c of chunks.values()){const deep=above&&c.y<-2;for(const o of c.things||[])if(o.mesh)o.mesh.visible=!deep&&(o.x-me.p.x)**2+(o.y-me.p.y)**2+(o.z-me.p.z)**2<(o.id[0]==='g'?250:780)}}
function moveVines(dt){const T=U.time.value,close=[];for(const o of hanging){const dx=o.x-me.p.x,dz=o.z-me.p.z,d=Math.hypot(dx,dz),dy=o.y-me.p.y;if(d>13||Math.abs(dy)>9)continue;close.push(o);const in_=d<.75&&dy>.6&&dy<4?(.75-d)*1.1:0,s=o.x*5+o.z*3,m=o.mesh,w=1-Math.exp(-dt*7),k=o.kind==='roots'?.3:1
  o.px=(o.px||0)+(dx/(d+.05)*in_-(o.px||0))*w;o.pz=(o.pz||0)+(dz/(d+.05)*in_-(o.pz||0))*w;m.rotation.set((-o.pz+Math.sin(T*.9+s)*.035)*k,(o.x*7.3+o.z*3.1)%6.28,(o.px+Math.sin(T*.7+s*1.7)*.035)*k,'ZXY');m.updateMatrix()}
 if(close.length&&(dripT-=dt)<0){dripT=rnd(1.4,.25);const o=close[Math.random()*close.length|0];bit(0,tmp.set(o.x+rnd(.1,-.1),o.y-(o.kind==='roots'?.5:1.2)*o.grow,o.z+rnd(.1,-.1)),tmp2.set(0,0,0),.035,1.1,[.5,.68,.74],9)}}

// ---- the desert
const wind=new V3(.944,0,.33),weeds=[],hares=[],lizards=[],birds=[],turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
const outThere=(near,far)=>{for(let i=0;i<12;i++){const a=rnd(6.28),r=rnd(far,near),x=me.p.x+Math.cos(a)*r,z=me.p.z+Math.sin(a)*r;if(Math.hypot(x,z)>11&&!holeAt(x,z))return[x,z]}return[me.p.x+far,me.p.z+far]}
function hare(){const g=new THREE.Group,trunk=new THREE.Group,head=thing('rabbit_head'),legs=[];trunk.position.set(0,.2,-.1);const body=thing('rabbit_body');body.position.set(0,-.2,.1);head.position.set(0,.145,.325);trunk.add(body,head);for(const s of [1,-1]){const f=pair('rabbit_fore',s),h=pair('rabbit_hind',s);f.position.set(s*.04,0,.23);h.position.set(s*.062,.2,-.1);trunk.add(f);g.add(h);legs.push([f,h])}g.add(trunk);g.scale.setScalar(1.25);return{g,trunk,head,legs,x:0,z:0,yaw:rnd(6.28),hops:0,t:1,wait:2,look:0}}
function vulture(){const g=new THREE.Group,wings=[];g.add(thing('vulture'));for(const s of [1,-1]){const w=pair('vulture_wing',s);w.position.set(s*.07,.03,.03);g.add(w);wings.push(w)}g.scale.setScalar(2.1);return{g,wings,flap:0}}
function startWild(){for(const b of bats)b.o.out=false;bats.length=0;hanging.clear();bedAt.set(1e9,0,0);if(weeds.length)return
 for(let i=0;i<3;i++){const m=thing('tumbleweed',softMat);scene.add(m);weeds.push({m,x:-14+i*13,z:-16+i*9,y:9,vy:0,s:i*2.1,k:.8+i*.22})}
 for(let i=0;i<2;i++){const h=hare();h.x=[9,-13][i];h.z=[-11,8][i];scene.add(h.g);hares.push(h)}
 for(let i=0;i<3;i++){const m=thing('lizard');m.scale.setScalar(1.15);scene.add(m);lizards.push({m,x:[4.6,-3,-8][i],z:[7.2,-7.4,2.5][i],yaw:i*2,run:0,wait:1+i})}
 for(let i=0;i<2;i++){const v=vulture();v.a=i*2.6;v.R=17+i*9;v.h=21+i*6;scene.add(v.g);birds.push(v)}}
function moveDesert(dt){const up=camera.position.y>-14,T=U.time.value;for(const l of [weeds,lizards])for(const o of l)o.m.visible=up;for(const l of [hares,birds])for(const o of l)o.g.visible=up;if(!up||!me.ready)return
 for(const w of weeds){const gust=(1.7+1.5*Math.sin(T*.37+w.s)+.7*Math.sin(T*1.1+w.s*3))*.9,v=Math.max(.35,gust),d=Math.hypot(w.x,w.z),side=d<8.5?(w.x*-wind.z+w.z*wind.x>0?1:-1)*(8.5-d)*.5:0,vx=wind.x*v-wind.z*side,vz=wind.z*v+wind.x*side,R=.4*w.k
  w.x+=vx*dt;w.z+=vz*dt;w.vy-=6*dt;w.y+=w.vy*dt;const g=core.height(w.x,w.z)+R;if(w.y<g){w.y=g;if(w.vy<-.5&&v>1.2&&w.m.position.distanceTo(me.p)<16)puff(tmp.set(w.x,g-R+.05,w.z),tmp2.set(vx*.3,.25,vz*.3),.13,.5,[.86,.66,.46],-.1,1);w.vy=Math.random()<.45?v*rnd(.95,.3):0}
  w.m.position.set(w.x,w.y,w.z);w.m.scale.setScalar(w.k);const l=Math.hypot(vx,vz);w.m.quaternion.premultiply(wq.setFromAxisAngle(ws.set(vz/l,0,-vx/l),l*dt/R))
  if(Math.hypot(w.x-me.p.x,w.z-me.p.z)>43){const q=rnd(24,-24);w.x=me.p.x-wind.x*34-wind.z*q;w.z=me.p.z-wind.z*34+wind.x*q;w.y=core.height(w.x,w.z)+2}}
 for(const h of hares){const dx=h.x-me.p.x,dz=h.z-me.p.z,d=Math.hypot(dx,dz);if(d>46){[h.x,h.z]=outThere(24,36);h.hops=0;h.t=1}
  if(d<8.5&&!h.scared){h.scared=1;h.hops=Math.max(h.hops,7);h.wait=0}if(d>15)h.scared=0
  if(h.t<1){h.t=Math.min(1,h.t+dt/(h.scared?.3:.42));h.x+=Math.sin(h.yaw)*h.far*dt/(h.scared?.3:.42);h.z+=Math.cos(h.yaw)*h.far*dt/(h.scared?.3:.42);if(h.t===1&&d<14){puff(tmp.set(h.x,core.height(h.x,h.z)+.06,h.z),tmp2.set(0,.3,0),.09,.4,[.86,.66,.46],-.1,1)}}
  else if(h.hops>0){let a=h.scared?Math.atan2(dx,dz)+rnd(.5,-.5):h.yaw+rnd(.7,-.7);h.far=h.scared?rnd(1.75,1.3):rnd(.7,.4);for(let i=0;i<6&&(Math.hypot(h.x+Math.sin(a)*h.far*1.6,h.z+Math.cos(a)*h.far*1.6)<9||holeAt(h.x+Math.sin(a)*h.far*1.4,h.z+Math.cos(a)*h.far*1.4));i++)a+=.9;h.go=a;h.yaw=turnTo(h.yaw,a,h.scared?.8:.6);h.hops--;h.t=0}
  else if((h.wait-=dt)<0){h.wait=rnd(8,2.5);h.hops=1+Math.random()*3|0}
  const k=h.t,on=k<1?1:0,air=Math.sin(k*Math.PI)*on,sit=h.sit=lerp(h.sit??1,on||h.hops?0:1,1-Math.exp(-dt*6)),reach=h.far>1?1:.55;h.g.position.set(h.x,core.height(h.x,h.z)-.01+air*.26*reach,h.z);h.g.rotation.y=h.yaw;h.trunk.rotation.x=-.3*sit-Math.cos(k*Math.PI)*.32*on*reach
  h.look=turnTo(h.look,d<17?clamp(Math.atan2(Math.sin(Math.atan2(-dx,-dz)-h.yaw),Math.cos(Math.atan2(-dx,-dz)-h.yaw)),-1.15,1.15):Math.sin(T*.4+h.x)*.6,1-Math.exp(-dt*4));h.head.rotation.set(-h.trunk.rotation.x*.85+Math.max(0,Math.sin(T*9))*Math.max(0,Math.sin(T*.8+h.z))*.05,h.look*sit,0,'YXZ')
  for(const [f,b] of h.legs){f.rotation.x=.3*sit+on*reach*(k<.5?-1.1*Math.sin(k*Math.PI):-1.1+(k-.5)*2.4);b.rotation.x=on*reach*(k<.45?1.15*Math.sin(k/.45*1.57):1.15-(k-.45)*3.2)}}
 for(const l of lizards){const dx=l.x-me.p.x,dz=l.z-me.p.z,d=Math.hypot(dx,dz);if(d<2.6&&l.run<=0){l.yaw=Math.atan2(dx,dz)+rnd(.6,-.6);l.run=rnd(.9,.5);l.v=3.4}else if(l.run<=0&&(l.wait-=dt)<0){l.wait=rnd(5,1);l.yaw+=rnd(1.4,-1.4);l.run=rnd(.45,.15);l.v=1.7}if(d>32){[l.x,l.z]=outThere(9,16);l.wait=2}
  const go=l.run>0;if(go){l.run-=dt;const x=l.x+Math.sin(l.yaw)*l.v*dt,z=l.z+Math.cos(l.yaw)*l.v*dt;if(holeAt(x,z)||boxes.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+.12))l.yaw+=1.7;else{l.x=x;l.z=z}}
  const e=.12,h=core.height(l.x,l.z),bob=go?0:Math.max(0,Math.sin(T*8))*(Math.sin(T*.6+l.x)>.72?.012:0);l.m.position.set(l.x,h+.012+bob,l.z);tmp.set(core.height(l.x-e,l.z)-core.height(l.x+e,l.z),2*e,core.height(l.x,l.z-e)-core.height(l.x,l.z+e)).normalize();l.m.quaternion.setFromUnitVectors(Y,tmp).multiply(wq.setFromAxisAngle(Y,l.yaw+(go?Math.sin(T*34)*.17:0)))}
 for(const b of birds){const w=b.R>20?-1:1;b.a+=dt*.24*w*17/b.R;b.g.position.set(5+Math.cos(b.a)*b.R,b.h+Math.sin(T*.21+b.R)*2,-6+Math.sin(b.a)*b.R);b.g.rotation.set(0,Math.atan2(-Math.sin(b.a)*w,Math.cos(b.a)*w),w*.3+Math.sin(T*.8+b.R)*.06,'YXZ');b.flap=Math.sin(T*.19+b.R)>.9?Math.min(1,b.flap+dt*2):Math.max(0,b.flap-dt*2);const f=.17+Math.sin(T*6.5)*.42*b.flap+Math.sin(T*1.3)*.02;b.wings[0].rotation.z=f;b.wings[1].rotation.z=-f}}

// ---- real stones, half bedded in the walls you dig. Each belongs to a fixed spot in the world: it shows where the cut passes through it and is gone when you dig it out
const BED=.5,BEDS=340,bedAt=new V3(1e9,0,0),bedMesh=[0,1,2].map(s=>{const m=new THREE.InstancedMesh(stoneShape(s,1),stoneMat,BEDS);m.setColorAt(0,new THREE.Color);m.frustumCulled=false;m.count=0;scene.add(m);return m})
function bedding(c){const S=core.S,ox=c.x*S,oy=c.y*S,oz=c.z*S,p=c.mesh.geometry.attributes.position.array,seen=new Set,out=[],list=core.rooms(ox,oy,oz,ox+S,oy+S,oz+S,3)
 for(let q=0;q<p.length;q+=3){const i=Math.floor((p[q]+ox)/BED),j=Math.floor((p[q+1]+oy)/BED),k=Math.floor((p[q+2]+oz)/BED),key=(i&1023)|(j&1023)<<10|(k&1023)<<20;if(seen.has(key))continue;seen.add(key)
  const x=(i+.1+.8*core.hash(i,j,k,62))*BED,y=(j+.1+.8*core.hash(i,j,k,63))*BED,z=(k+.1+.8*core.hash(i,j,k,64))*BED;if(core.hash(i,j,k,61)>.4+.5*core.smooth(.0,.25,core.noise(x*.16,y*.8,z*.16)))continue
  if(x<ox||y<oy||z<oz||x>=ox+S||y>=oy+S||z>=oz+S||core.height(x,z)-y<.9)continue;const h=core.hash(i,j,k,65),r=.055+.2*h*h*h+.05*h,d=solid(x,y,z);if(d<-r*.05||d>r*.75)continue
  out.push([x,y,z,r,layerId(y,core.zoneOf(x,y,z,list)),core.hash(i,j,k,66),h*7+i])}
 return out}
function moveBeds(){let left=2,fresh=bedAt.distanceTo(me.p)>2;const S=core.S,near=[];for(const c of chunks.values()){if(!c.mesh)continue;const d=Math.hypot((c.x+.5)*S-me.p.x,(c.y+.5)*S-me.p.y,(c.z+.5)*S-me.p.z);if(d>17)continue;if(c.bedOf!==c.mesh&&left){left--;c.beds=bedding(c);c.bedOf=c.mesh;fresh=true}near.push(c)}
 if(!fresh)return;bedAt.copy(me.p);const all=[];for(const c of near)for(const b of c.beds||[]){const d=(b[0]-me.p.x)**2+(b[1]-me.p.y-1)**2+(b[2]-me.p.z)**2;if(d<110*Math.min(1,b[3]*9))all.push(b)}
 const k=[0,0,0];for(const [x,y,z,r,id,shade,s] of all){const w=Math.abs(Math.floor(s))%3;if(k[w]>=BEDS)continue;wm.compose(ws.set(x,y,z),wq.setFromEuler(we.set(s*3.1,s*5.7,s*1.9)),wp.set(r*(1.05+.35*shade),r*(.7+.3*((shade*7)%1)),r));bedMesh[w].setMatrixAt(k[w],wm);bedMesh[w].setColorAt(k[w]++,RGB.setRGB(id,shade,0))}
 bedMesh.forEach((m,i)=>{m.count=k[i];m.visible=k[i]>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true})}
function moveWild(dt){moveDesert(dt);if(!me.ready)return;moveBeds();outOfSight(dt);moveBats(dt);moveVines(dt)}
