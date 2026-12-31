'use strict'
// Walls that really break. The sea wall is drawn in one piece until something hits it; then that section is swapped for the
// stones it is built of (props.py: wallbit, ironbit), which jolt at every blow and at last fly apart, tumble and lie where they fall.
const wallR=29.5,wallStep=8.9*rad,wallFrom=-110*rad
const [wallWhole,ironWhole]=['wall','ram'].map(id=>fittings.find(f=>f[0]===id)[1]),wallCount=wallWhole[0].count
const bitKinds=[...Object.keys(propParts)].filter(n=>/^(wall|iron)bit\d/.test(n)).map(name=>{
 const parts=geometry(name),b=new T.Box3();for(const [,g] of parts){g.computeBoundingBox();b.union(g.boundingBox)}
 const c=b.getCenter(new V3()),size=b.getSize(new V3())
 const meshes=parts.map(([kind,g])=>{const own=g.clone().translate(-c.x,-c.y,-c.z),o=new T.InstancedMesh(own,skins[kind],wallCount);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.count=0;scene.add(o);return o})
 return {iron:name.startsWith('iron'),c,half:Math.min(size.x,size.y,size.z)*.5,long:Math.max(size.x,size.y,size.z)*.5,meshes}
})
const wallHome=Array.from({length:wallCount},(_,i)=>{const m=new T.Matrix4();wallWhole[0].getMatrixAt(i,m);return m}),gone=new T.Matrix4().makeScale(0,0,0)
// Each section: how many blows it still takes, its loose stones once it has been hit, and how hard it is ringing.
let rampart=[],openWalls=0
const sectionAt=b=>{const i=Math.round((wrap(b)-wallFrom)/wallStep);return i>=0&&i<wallCount?i:-1}
const standing=i=>i>=0&&rampart[i]?.hp>0
function buildRampart(){
 const strength=has('ram')?6:has('wall')?3:0
 for(let i=0;i<wallCount;i++)if(rampart[i]?.bits)for(const o of [...wallWhole,...ironWhole]){o.setMatrixAt(i,wallHome[i]);o.instanceMatrix.needsUpdate=true}
 for(const k of bitKinds)for(const m of k.meshes)m.count=0
 openWalls=0;rampart=Array.from({length:strength?wallCount:0},()=>({hp:strength,full:strength,bits:null,ring:0}))
}
function openWall(i){
 const w=rampart[i],q=new T.Quaternion().setFromRotationMatrix(wallHome[i]);w.slot=openWalls++
 for(const o of [...wallWhole,...ironWhole]){o.setMatrixAt(i,gone);o.instanceMatrix.needsUpdate=true}
 w.bits=bitKinds.filter(k=>!k.iron||has('ram')).map(kind=>({kind,at:kind.c,p:kind.c.clone().applyMatrix4(wallHome[i]),q:q.clone(),v:new V3(),w:new V3(),loose:false,phase:Math.random()*tau}))
 for(const k of bitKinds)if(!k.iron||has('ram'))for(const m of k.meshes)m.count=openWalls
}
const spinQ=new T.Quaternion(),spinE=new T.Euler(),bodyM=new T.Matrix4(),bodyS=new V3(1,1,1),bodyP=new V3()
// One blow on a section, from outside. Returns true when it comes down.
function hitWall(i,power,along=false){
 const w=rampart[i],b=wallFrom+i*wallStep,out=new V3(-Math.sin(b),0,-Math.cos(b)),side=new V3(-out.z,0,out.x);if(!w.bits)openWall(i)
 w.hp-=power;w.ring=1;const face=new V3(out.x*(wallR+.6),wallHome[i].elements[13]+1.2,out.z*(wallR+.6)),worn=1-Math.max(0,w.hp)/w.full
 if(w.hp>0){
   for(const s of w.bits){ // stones near the blow are knocked in and twisted out of line
     const near=Math.exp(-((s.at.x/1.1)**2+((s.at.y-1.2)/.9)**2));s.p.addScaledVector(out,-near*(.12+.2*Math.random())*power**.5);s.p.addScaledVector(side,(Math.random()-.5)*.05*near)
     s.q.premultiply(spinQ.setFromEuler(spinE.set((Math.random()-.5)*.4*near,(Math.random()-.5)*.5*near,(Math.random()-.5)*.24*near)))
   }
   // Past halfway the top course starts to drop off.
   if(worn>=.5)for(const s of w.bits.filter(s=>!s.loose&&!s.kind.iron&&s.at.y>1.6).sort((a,b)=>Math.abs(a.at.x)-Math.abs(b.at.x)).slice(0,2)){s.loose=true;s.still=0;s.v.copy(out).multiplyScalar(-1.6-Math.random()).setY(1.6);s.w.set(Math.random()-.5,0,Math.random()-.5).multiplyScalar(7)}
   puff(face,20,stone,{glow:.2,speed:2.4,up:1.6,size:.5,fall:2.2,life:1.1,spread:.9,alpha:.6,grow:2.4});shards(face,7+Math.round(5*worn),out,{speed:4,up:3.5,size:.16});rock('hit',face,.9);quakeFrom(face,.42)
   return false
 }
 w.hp=0
 for(const s of w.bits){
   const low=!s.kind.iron&&s.at.y<.6,near=Math.exp(-((s.at.x/1.3)**2)),k=low?.12+.3*near:.55+.75*near
   s.loose=true;s.still=0;s.v.set(0,0,0).addScaledVector(out,-(1.2+3.6*Math.random())*k).addScaledVector(side,(s.at.x*1.5+(Math.random()-.5)*3.4)*k);s.v.y=(2.5+5.5*Math.random()+s.at.y)*k
   s.w.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(11*k)
 }
 const mid=face.clone().addScaledVector(out,-.6)
 puff(mid,along?36:80,stone,{glow:.25,speed:6,up:4.2,size:1.5,fall:1.9,life:2.6,spread:2,alpha:.68,grow:3});puff(mid,26,dust,{glow:.2,speed:1.8,up:3.4,size:1.5,fall:.5,life:3.2,spread:1.8,alpha:.34,grow:2.6})
 shards(mid,30,out.clone().negate(),{speed:7,up:7,size:.2});if(has('ram'))puff(mid,26,gold,{speed:7,up:5,size:.1,glow:1,life:.8,fall:9,grow:.4,spread:1})
 if(!along){rock('break',mid,1.25);rock('rubble',mid,1,.18);quakeFrom(mid,1)}return true
}
// Splinters: a pool of small broken stones that fly, bounce and fade into the grass.
const shardCount=140,shardGeo=(()=>{const g=geometry('wallbit0')[0][1].clone();g.computeBoundingSphere();const s=g.boundingSphere;return g.translate(-s.center.x,-s.center.y,-s.center.z).scale(1/s.radius,1/s.radius,1/s.radius)})()
const shardMesh=new T.InstancedMesh(shardGeo,skins.stone,shardCount);shardMesh.frustumCulled=false;shardMesh.castShadow=true;shardMesh.count=0;scene.add(shardMesh)
const shardList=Array.from({length:shardCount},()=>({life:0,p:new V3(),v:new V3(),q:new T.Quaternion(),w:new V3(),kind:{half:.1,long:.1}}))
let nextShard=0
function shards(p,n,dir,{speed=4,up=4,size=.16,spread=.7}={}){
 for(;n>0;n--){const s=shardList[nextShard=(nextShard+1)%shardCount],k=.35+Math.random()
  s.p.set(p.x+(Math.random()-.5)*spread*2,p.y+(Math.random()-.5)*spread*1.6,p.z+(Math.random()-.5)*spread*2);s.v.set((Math.random()-.5)*speed,up*(.3+.9*Math.random()),(Math.random()-.5)*speed).addScaledVector(dir,speed*k)
  s.w.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(26);s.size=size*(.45+Math.random()**2*1.5);s.kind.half=s.kind.long=s.size*.6;s.life=5+Math.random()*4;s.loose=true;s.still=0}
}
// Fall, spin, bounce and come to rest on whatever is below.
function tumble(s,dt){
 s.v.y-=15*dt;s.p.addScaledVector(s.v,dt);const spin=s.w.length()*dt;if(spin>1e-5)s.q.premultiply(spinQ.setFromAxisAngle(bodyP.copy(s.w).normalize(),spin))
 const floor=floorAt(s.p.x,s.p.z)+s.kind.half*.85;if(s.p.y>floor)return
 if(s.v.y<-3&&s.kind.long>.3&&Math.random()<.5)puff(s.p,3,dust,{speed:1.2,up:.8,size:.5,life:.9,alpha:.4,spread:.3,grow:2.2})
 s.p.y=floor;s.v.y=s.v.y<-1.4?-s.v.y*.26:0;s.v.x*=.62;s.v.z*=.62;s.w.multiplyScalar(.55)
 if(s.v.lengthSq()<.12&&++s.still>5)s.loose=false
}
function stepRampart(dt){
 const step=Math.min(dt,.04)
 for(const w of rampart)if(w.bits&&(w.ring>.004||w.moving!==false)){
   w.ring*=Math.exp(-5.5*dt);let moving=false
   for(const s of w.bits){
     if(s.loose){tumble(s,step);moving=true}
     const shake=w.hp>0&&!calm()?w.ring*.055*Math.min(1.6,s.at.y):0;bodyP.copy(s.p);bodyP.x+=Math.sin(clock*71+s.phase)*shake;bodyP.y+=Math.abs(Math.sin(clock*53+s.phase))*shake*.4;bodyP.z+=Math.sin(clock*64+s.phase*2)*shake
     bodyM.compose(bodyP,s.q,bodyS.set(1,1,1));for(const m of s.kind.meshes){m.setMatrixAt(w.slot,bodyM);m.instanceMatrix.needsUpdate=true}
   }
   w.moving=moving
 }
 let n=0;for(const s of shardList)if(s.life>0){s.life-=dt;if(s.loose)tumble(s,step);shardMesh.setMatrixAt(n++,bodyM.compose(s.p,s.q,bodyS.setScalar(s.size*Math.min(1,s.life))))}
 shardMesh.count=n;if(n)shardMesh.instanceMatrix.needsUpdate=true
}
// The ground shakes for whoever is near enough to feel it.
let quake=0
const quakeFrom=(p,power)=>{quake=Math.min(1.3,quake+power*clamp(1.3-Math.hypot(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z)/60,.3,1))}
// Real stone, recorded (CC0): placed left or right of where the keeper looks, duller and quieter with distance.
function rock(id,p,loud=1,wait=0){
 const b=stones_[id];if(!audio||!b||!settings.effects)return
 const d=Math.hypot(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z),t=audio.currentTime+wait,o=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),side=audio.createStereoPanner()
 o.buffer=b;o.playbackRate.value=(id==='rubble'?.72:.55)*(.9+Math.random()*.2);f.type='lowpass';f.frequency.value=9000/(1+d*.06);g.gain.value=settings.effects*.017*loud*(1-.55*ease(5,45,d));side.pan.value=clamp(Math.sin(wrap(heading-Math.atan2(-p.x+camera.position.x,-p.z+camera.position.z)))*.8,-.8,.8)
 o.connect(f).connect(g).connect(side);side.connect(bus);side.connect(echo);o.start(t);if(id!=='rubble')sound('slam',wait,loud*(1-.4*ease(5,45,d)))
}
const stones_={}
function loadStones(){for(const id in stoneSounds)audio.decodeAudioData(bytes(stoneSounds[id]).buffer).then(b=>stones_[id]=b).catch(()=>{})}
