'use strict'
// What the thief carries can be seen: the satchel fills until it hardly shuts, then the pockets swell, paintings hang on the back, tools and keys on the belt.
// One set of things, moved to the new body whenever he changes clothes. Nothing here changes what anything is worth
const CARRY={amt:{pocket:0,pouch:0,roll:[0,0,0,0]},open:0,side:0,at:null,hop:0,things:[],root:new THREE.Group},POCKETFULL=2600 // dollars in loose things before the side pockets run over
// only the satchel and the canvases throw a shadow: a shadow costs as much as the thing itself, once for every lamp
const carryMat=inkMaterial(),onThief=(n,to=CARRY.root)=>{const m=layer(thing(n,carryMat),n==='pouch'||n==='canvasroll'?1:2);m.visible=false;to.add(m);return m}
// where the cloth gives: both side pockets, and behind them on the hips. Points on the unposed body
const SWELL=[[.128,.888,.085],[-.128,.888,.085],[.120,.895,-.075],[-.120,.895,-.075]]
{const C=CARRY,g=()=>{const q=new THREE.Group;q.matrixAutoUpdate=false;C.root.add(q);return q}
 C.chest=g();C.hips=g()
 C.strap=makeStrap(C.root);C.cord=onThief('packcord',C.chest);C.back=new THREE.Group;C.chest.add(C.back);C.rolls=[0,1,2,3].map(i=>{const m=onThief('canvasroll',C.back);m.rotation.set(0,0,1.02-.05*(i%2),'ZYX');m.position.set(.030+.066*(i%2)+.02*(i>>1),-.075+.03*(i%2),-.072*(i>>1)-.045);return m})
 C.bag=makeSatchel(carryMat);C.pouch=C.bag.g;C.root.add(C.pouch);C.show=new THREE.Group;C.show.visible=false;C.pouch.add(C.show);C.sway=pendulum(.17,3.4);C.held=pendulum(.42,2.4);C.roll=pendulum(.30,5);C.ring=pendulum(.05,2.2);C.hang=new THREE.Group;C.back.add(C.hang)
 const belt=(n,x,y,z,ry,rz,s,on)=>{const m=onThief(n,C.hips);m.position.set(x,y,z);m.rotation.set(0,ry,rz,'YXZ');m.scale.setScalar(s);return{m,on}};C.belt=[belt('crowbar',-.045,1.005,-.172,Math.PI/2,0,.80,()=>heist.gear?.has('crow')),belt('tin',-.118,.915,-.150,Math.PI+.55,0,.72,()=>heist.tins>0),belt('keyring',-.172,.925,-.055,0,0,.78,()=>heist.keys?.size>0),belt('charge',-.165,.905,.035,-Q,0,.62,()=>heist.boom>0)];C.belt[2].m.rotation.set(Math.PI/2,0,1.5)}
function wearLoot(b){const C=CARRY;b.g.add(C.root);b.belt=strapPath(b);b.worn=carryPose;SWELL.forEach((q,i)=>b.mat.uniforms.swell.value[i].set(q[0],q[1],q[2],0))}
const CE=new THREE.Euler
// called at the end of every pose, so it holds while walking, falling, riding and being carried off
function carryPose(b){const C=CARRY;C.chest.matrix.compose(b.chest.at,b.chest.q,ONE);C.chest.matrixWorldNeedsUpdate=true;C.hips.matrix.copy(b.bones[0].matrixWorld);C.hips.matrixWorldNeedsUpdate=true
 const dt=C.dt||0;C.dt=0;if(!C.at)hangBag(b,dt)
 // what hangs on the back, the keys on the belt, the big bag on its strap and the one in the hand: each on its own string
 if(!(dt>0))return;const wy=b.g.rotation.y;if(C.cord.visible||thief.bags){BQ.copy(b.chest.at).applyAxisAngle(UP,wy).add(b.g.position);swingIt(C.roll,BQ,wy+Math.PI,dt,-.03);C.back.rotation.x=C.roll.x*.55;C.back.rotation.z=C.roll.z*.5;if(thief.bags&&thief.bag){const d=thief.bag.children[1];d.rotation.set(-1.42+C.roll.x*.45,C.roll.lagZ*.4,-.72-C.roll.z*.5,'ZYX');d.position.y=-.02+C.roll.y*.8}}
 const k=C.belt[2].m;if(k.visible){BQ.setFromMatrixPosition(b.bones[0].matrixWorld).applyAxisAngle(UP,wy).add(b.g.position);swingIt(C.ring,BQ,wy-Math.PI/2,dt,-.1);k.rotation.y=C.ring.z*1.1;k.rotation.x=Math.PI/2-Math.max(0,C.ring.x)*.9}}
// a thing taken off its stand comes along as itself: small ones look out of the satchel, flat and long ones hang on the back
const ONBACK=new Set(['easel','swordwall','shipmodel','lifering']),KEEP=12
function stowThing(q,geo){let x0=9,y0=9,z0=9,x1=-9,y1=-9,z1=-9;const P=geo.attributes.position,ix=geo.index.array;for(let i=0;i<ix.length;i++){const k=ix[i],x=P.getX(k)/4000,y=P.getY(k)/4000,z=P.getZ(k)/4000;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z)}if(x1<x0)return
 CARRY.things.push({geo,c:V((x0+x1)/2,y0,(z0+z1)/2),h:y1-y0,size:Math.max(x1-x0,y1-y0,z1-z0),back:ONBACK.has(q.t.n)});CARRY.hop=1;showThings()}
function thingMesh(o,size){const g=new THREE.Group,m=new THREE.Mesh(o.geo,carryMat),k=Math.min(1,size/o.size);m.scale.setScalar(k);m.position.copy(o.c).multiplyScalar(-k);g.add(m);g.h=o.h*k;return layer(g,1)}
// what was taken lies in the bag as itself, the newest on top. Only seen while the flap is up. Small change lies on the money that is in there already
const SLOTS=[[.058,.02,.5],[-.060,-.02,-.7],[.0,-.10,1.9],[-.050,.12,2.6],[.060,-.12,-1.2]]
function showThings(){const C=CARRY;C.show.clear();C.hang.clear();const inBag=C.things.filter(o=>!o.back).slice(-SLOTS.length),on=C.things.filter(o=>o.back).pop();for(let i=0;i<2;i++){const m=thing('wad',carryMat);m.position.set((i-.5)*.106,-.046-.004*i,0);m.rotation.y=.06*(i-.5);C.show.add(m)}inBag.forEach((o,i)=>{const q=SLOTS[inBag.length-1-i],g=thingMesh(o,.118);g.position.set(q[0],-Math.min(.05,g.h*.5)-.006*i,q[1]*.10);g.rotation.set(.16*Math.sin(i*3),q[2],.5*Math.sin(i*2.1),'YXZ');C.show.add(g)});layer(C.show,1);if(on){const g=thingMesh(on,.74);g.position.set(0,-g.h*.55,0);g.rotation.y=Math.PI;C.hang.add(g)}}
// the bag opened, with what is in it, at this moment of its opening
function bagState(f,open){const C=CARRY,B=C.bag;B.set(f,open);C.show.visible=open>.04&&C.amt.pouch>.22;if(C.show.visible){const hz=.013+.049*f;C.show.position.set(0,Math.min(B.top,-.012),-.046+hz);C.show.scale.set(.92,1,clamp((hz-.006)/.058,.2,1))}}
const BP=V(),BQ=V(),BE=[V(),V()],BA=[0,0],BN=new THREE.Matrix4,BS=new THREE.Matrix4
// on the strap at his left hip, a little behind; side 1 brings it round to the front for the hands. It lies against the clothes and swings out from there
function hangBag(b,dt){const C=CARRY,B=C.bag,H=b.bones[0].matrixWorld,p=b.p;const a=lerp(2.50,1.02,C.side),r=girthAt(b,a)+.058+.010*C.amt.pouch;BP.set(Math.sin(a)*r,.985,Math.cos(a)*r).applyMatrix4(H);const yaw=a+p.hipYaw,wy=b.g.rotation.y;BQ.copy(BP).applyAxisAngle(UP,wy).add(b.g.position);const lean=Math.max(0,-Math.cos(a)*(p.hipPitch||0))*.9;swingIt(C.sway,BQ,yaw+wy,dt,lean-.02)
 const o=C.sway,tip=C.tip||0,x=-o.x*(1-tip)+2.0*tip,z=o.z*(C.round?.35:.8);if(tip){BP.x+=Math.sin(yaw)*.24*tip;BP.z+=Math.cos(yaw)*.24*tip;BP.y+=.20*tip}const e=BN.makeRotationFromEuler(CE.set(x,yaw,z,'YXZ')).elements;BS.set(1,o.lagZ*.9,0,0, 0,1+o.y*2.2,0,0, 0,o.lagX*-.9,1,0, 0,0,0,1);BN.setPosition(BP.x,BP.y+o.y*.5,BP.z);B.g.matrixAutoUpdate=false;B.g.matrix.multiplyMatrices(BN,BS);B.g.matrixWorldNeedsUpdate=true
 for(let i=0;i<2;i++){BE[i].copy(B.ring[i]).add(RINGUP).applyMatrix4(B.g.matrix);BA[i]=Math.atan2(BE[i].x-p.hip.x,BE[i].z-p.hip.z)}layStrap(C.strap,b,BE,BA)}
const RINGUP=V(0,.029,0)
function resetCarry(){const C=CARRY;endWork();C.things.length=0;showThings();C.amt.pocket=C.amt.pouch=0;C.amt.roll.fill(0);C.open=C.side=C.want=C.round=C.hop=C.tip=C.fed=C.bulge=0;lendBag(null)}
// a close-up borrows the bag: it hangs in that picture, wide open, and comes back to its strap after
function lendBag(to){const C=CARRY,g=C.bag.g;C.at=to;C.bag.fold=to?1:0;(to||C.root).add(g);if(to){g.matrix.identity();g.matrixWorldNeedsUpdate=true;C.bag.fine.visible=g.visible=true}}
// what is taken in a close-up goes on top of the rest
const stashThing=geo=>stowThing({t:{n:''}},geo)
// how full everything is, easing after what was really taken. It all goes in the satchel; what it cannot take swells the pockets
function carryFrame(dt){const C=CARRY,A=C.amt,b=thief.b,base=heist.base,loose=base?0:heist.pocket||0,slots=base?0:(heist.pockets||0)/pocketsOf(),U_=b.mat.uniforms
 const hide=heist.game?.close&&eyeMix.k>.3||!b.g.visible;C.root.visible=!hide;const wantB=clamp(Math.max(slots*.92,loose/6500,(C.things.length+(heist.small||0)*.45)*(loose>0)*.055)),wantP=clamp((loose-3600)/POCKETFULL);const was=A.pocket+A.pouch;A.pocket=near(A.pocket,wantP,5,dt);A.pouch=near(A.pouch,wantB,5,dt);if(wantP+wantB>was+.03&&!C.hop)C.hop=1;C.hop=near(C.hop,0,6,dt);if(hide)return
 const step=Math.sin(b.m.ph*12.566)*b.m.go,jig=1+.10*step+.35*Math.sin(C.hop*Math.PI)*C.hop
 for(let i=0;i<4;i++){const k=clamp(A.pocket*1.45-(i===1?.12:i>1?.34:0));U_.swell.value[i].w=(i<2?.050:.034)*ease(k)*jig}
 // the satchel
 const job=!base;C.bag.g.visible=C.strap.visible=job;C.dt=C.held.dt=dt;C.open=near(C.open,C.want||0,15,dt);C.side=near(C.side,C.round||0,11,dt);C.bulge=near(C.bulge||0,C.fed||0,C.fed?16:5,dt);bagState(Math.max(A.pouch,C.bulge),C.open);C.bag.fine.visible=camera.position.distanceToSquared(b.g.position)<5.5
 // the back: rolled canvases and what hangs there move out when a bag is slung too
 const n=base?0:heist.rolls||0,bags=thief.bags>0;let any=C.hang.children.length>0;for(let i=0;i<4;i++){const k=A.roll[i]=near(A.roll[i],i<n?1:0,9,dt),m=C.rolls[i];m.visible=k>.02;any=any||m.visible;m.scale.set(.80,Math.max(.01,k),Math.max(.01,k))}C.back.position.set(0,0,near(C.back.position.z,bags?-.46:C.hang.children.length?-.205:-.155,9,dt));C.hang.position.z=n?-.03-.075*Math.ceil(n/2):0;C.cord.visible=any
 for(const q of C.belt)q.m.visible=job&&!!q.on();
 // a full bag is a fat bag
 if(bags){const s=thief.sacks[thief.sacks.length-1],d=thief.bag.children[1];if(d&&s){const k=.80*(.66+.42*(s.full??.7));d.scale.y=near(d.scale.y,k,9,dt);d.scale.z=near(d.scale.z,k,9,dt)}}carryMat.uniforms.fade.value=b.mat.uniforms.fade.value}
