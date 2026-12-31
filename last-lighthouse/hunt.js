'use strict'
// A creature ashore that sees the keeper out in the dark comes for them. It walks round the tower, the cottage and the stairs, loses
// its prey on the stairs or indoors, and takes it out on the tower. Whoever it catches is eaten, and the run is over.
// By kind - 1. How fast it runs and turns, the middle of its open mouth before scale, and how high or low its voice is.
const runs=[4.9,4.5,3.9,0,5,0,4.6,5.3,4.8,4.7],turns=[2.2,2.6,2,0,3.6,0,1.9,3.6,1.9,2.6],voice=[.72,.95,.6,1,1.35,.4,.55,1.45,.85,1.15]
const mouths=[[0,-.1,3.7],[0,1.2,2.5],[0,-.15,2.3],0,[.95,.5,2.15],0,[0,1.5,3.5],[0,.1,1.6],[0,3.35,3.3],[0,.12,1.5]]
const nose=e=>reach[e.kind-1]*beastScale[e.kind-1]
const stairSafe=2.6,outside=()=>height<stairSafe&&!inRoom()
const huntable=e=>e.kind&&e.kind!==4&&e.kind!==6&&!e.done
// ---- Finding a way: a grid of one metre squares, and how many steps each is from the prey.
const gridN=96,gridAt=i=>i-gridN/2+.5,cellOf=v=>clamp(Math.floor(v+gridN/2),0,gridN-1),closed=new Uint8Array(gridN*gridN),steps_=new Int16Array(gridN*gridN),queue_=new Int32Array(gridN*gridN)
const tall=(px,pz)=>Math.hypot(px,pz)<3.7||Math.abs(px)<3.4&&pz>3.4&&pz<12.3
function shut(px,pz){
 const r=Math.hypot(px,pz)
 if(r<5||r>47||Math.abs(px)<4.5&&pz>0&&pz<13.4||Math.abs(px+5.48)<1.8&&pz>.4&&pz<17.4||Math.abs(px)<3.1&&pz>23&&pz<36)return true
 if(Math.abs(r-wallR)<1.7&&standing(sectionAt(Math.atan2(-px,-pz))))return true
 return trunks.some(([tx,tz,tr])=>Math.hypot(px-tx,pz-tz)<tr+1.1)||solid.some(([id,bx,bz,br])=>has(id)&&Math.hypot(px-bx,pz-bz)<br+1)
}
const survey=()=>{for(let j=0;j<gridN;j++)for(let i=0;i<gridN;i++)closed[j*gridN+i]=shut(gridAt(i),gridAt(j))}
const isShut=(px,pz)=>closed[cellOf(pz)*gridN+cellOf(px)]===1
function clearLine(ax,az,bx,bz,bad){
 const n=Math.ceil(Math.hypot(bx-ax,bz-az)*2);for(let i=1;i<=n;i++)if(bad(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false
 return true
}
const sees=(ax,az,bx,bz)=>clearLine(ax,az,bx,bz,tall),freeWay=(ax,az,bx,bz)=>clearLine(ax,az,bx,bz,isShut)
// Counts outward from every open square near the prey that has it in view.
const beside=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
function flood(tx,tz){
 steps_.fill(-1);let head=0,tail=0
 for(let wide=1.5;wide<14&&!tail;wide+=2)for(let j=cellOf(tz-wide);j<=cellOf(tz+wide);j++)for(let i=cellOf(tx-wide);i<=cellOf(tx+wide);i++){
   const k=j*gridN+i;if(!closed[k]&&steps_[k]<0&&(wide>8||sees(gridAt(i),gridAt(j),tx,tz))){steps_[k]=0;queue_[tail++]=k}
 }
 while(head<tail){
   const k=queue_[head++],i=k%gridN,j=(k-i)/gridN
   for(const [a,b] of beside){
     const u=i+a,v=j+b,q=v*gridN+u;if(u<0||v<0||u>=gridN||v>=gridN||closed[q]||steps_[q]>=0||a&&b&&(closed[j*gridN+u]||closed[v*gridN+i]))continue
     steps_[q]=steps_[k]+1;queue_[tail++]=q
   }
 }
}
// The furthest point along the shortest way that can be walked to in a straight line.
function nextPoint(px,pz,tx,tz){
 if(freeWay(px,pz,tx,tz))return [tx,tz]
 let i=cellOf(px),j=cellOf(pz),best=null
 for(let n=0;n<9;n++){
   let low=steps_[j*gridN+i],to=null;if(low<0)low=1e4
   for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const u=i+a,v=j+b,s=u<0||v<0||u>=gridN||v>=gridN?-1:steps_[v*gridN+u];if(s>=0&&s<low){low=s;to=[u,v]}}
   if(!to)break
   [i,j]=to;const p=[gridAt(i),gridAt(j)];if(n&&!freeWay(px,pz,...p))break;best=p
 }
 return best||[tx,tz]
}
// ---- Seeing, chasing, giving up.
let dread=0
function spy(e,dt){
 const p=e.model.position,d=Math.hypot(p.x-x,p.z-z)
 if(!outside()||d>24||e.r>38||(e.shore??0)<.3||e.siege&&!e.siege.tower||rampart.length&&!e.past&&e.kind!==9||!sees(p.x,p.z,x,z)){e.spot=Math.max(0,(e.spot||0)-dt);return}
 e.spot=(e.spot||0)+dt*(d<10?3:1.5);if(e.spot<1)return
 e.spot=0;e.gate=e.gate??e.lane;e.hunt={yaw:e.bearing,lost:0,x:p.x,z:p.z,speed:0};e.siege=null;e.pull=e.jar=0;e.seen=9;e.met=true
 cry('roar',p,1,voice[e.kind-1]);sound('growl');message('The '+e.spec.name.toLowerCase()+' has seen you · run for the light')
}
let surveyed=0
function huntStep(e,dt){
 const h=e.hunt,k=e.kind-1,s=beastScale[k],away=!outside(),p=e.model.position
 e.seen=9
 // Out of reach: it prowls a while, longer round the cottage than at the stairs, then goes for the tower instead.
 h.lost=away?h.lost+dt:Math.max(0,h.lost-dt*2)
 if(!h.goal&&h.lost>(inRoom()?7:1.6)){
   const b=nearSpot(Math.atan2(-h.x,-h.z)),at=b+.12*Math.sin(e.at*7);h.goal=[-Math.sin(at)*e.spec.r1,-Math.cos(at)*e.spec.r1,b,at];message('The '+e.spec.name.toLowerCase()+' has lost you · it is going for the tower')
 }else if(h.goal&&!away&&Math.hypot(h.x-x,h.z-z)<20&&sees(h.x,h.z,x,z)){h.goal=null;h.lost=0;cry('roar',p,.8,voice[k])}
 if((h.think=(h.think||0)-dt)<=0){
   h.think=.3;if(clock-surveyed>.25||clock<surveyed){surveyed=clock;survey()}
   const [tx,tz]=h.goal||[x,z];if(freeWay(h.x,h.z,tx,tz))h.way=[tx,tz];else{flood(tx,tz);h.way=nextPoint(h.x,h.z,tx,tz)}
 }
 let [wx,wz]=h.way;if(!h.goal&&freeWay(h.x,h.z,x,z))[wx,wz]=[x,z]
 const dx=wx-h.x,dz=wz-h.z,far=Math.hypot(dx,dz),near=Math.hypot(x-h.x,z-h.z),stop=h.goal?.25:away?nose(e)+1.4:nose(e)*.6
 const arrived=h.goal&&Math.hypot(h.goal[0]-h.x,h.goal[1]-h.z)<.9,want=arrived?h.goal[3]:far>.2?Math.atan2(dx,dz):h.yaw,off=wrap(want-h.yaw)
 h.yaw=wrap(h.yaw+clamp(off,-turns[k]*dt,turns[k]*dt))
 const pace=arrived||(!h.goal&&near<stop)?0:runs[k]*(h.goal?.7:1)*(e.covered?.35:1)*(.25+.75*Math.max(0,Math.cos(off)));h.speed=mix(h.speed,pace,1-Math.exp(-5*dt))
 let nx=h.x+Math.sin(h.yaw)*h.speed*dt,nz=h.z+Math.cos(h.yaw)*h.speed*dt
 if(arrived){nx=mix(h.x,h.goal[0],Math.min(1,dt*3));nz=mix(h.z,h.goal[1],Math.min(1,dt*3))}
 for(const o of events)if(o!==e&&huntable(o)&&!o.siege&&o.hunt){const ax=nx-o.hunt.x,az=nz-o.hunt.z,d=Math.hypot(ax,az)||1,room=1.1*(s+beastScale[o.kind-1]);if(d<room){nx+=ax/d*(room-d)*dt*2;nz+=az/d*(room-d)*dt*2}}
 if(isShut(nx,nz)&&!isShut(h.x,h.z)){if(!isShut(nx,h.z))nz=h.z;else if(!isShut(h.x,nz))nx=h.x;else{nx=h.x;nz=h.z}}
 h.x=nx;h.z=nz;e.r=Math.hypot(nx,nz)
 e.bearing=h.yaw;const shore=tread(e,dt,nx,nz,3.4,Number(!!e.covered));e.bearing=Math.atan2(-nx,-nz);e.near=1
 e.model.userData.u.gape.value=mix(e.model.userData.u.gape.value,near<9&&!h.goal?.5+.3*Math.sin(clock*7):0,1-Math.exp(-6*dt))
 if(shore>.6&&(h.puff=(h.puff||0)-dt)<0&&h.speed>2){h.puff=.22;puff({x:nx,y:p.y-gaits[k][0]*s+.1,z:nz},4,dust,{speed:1.4,up:1,size:.3,life:.8,spread:.9,alpha:.45});if(s*reach[k]>4)sound('thud',0,.6*(1-Math.min(.9,near/40)),clamp(Math.sin(wrap(heading-Math.atan2(x-nx,z-nz))),-.9,.9))}
 if(arrived&&Math.abs(wrap(h.goal[3]-h.yaw))<.12){ // at the tower: back on its old course, with nothing left of the way in
   e.az=h.goal[2];e.hunt=null;e.lane=-1;e.past=true;return shore
 }
 dread=Math.max(dread,h.goal||away?.25:clamp(1.25-near/22,.35,1))
 if(!away&&near<nose(e)+.75&&Math.abs(wrap(Math.atan2(x-nx,z-nz)-h.yaw))<.6&&sees(nx,nz,x,z))seize(e)
 return shore
}
// ---- Caught. It roars in the keeper's face and lunges; then the keeper is between its jaws, looking out, while it bites down, shakes
// its food or rolls with it, and at last tips its head back and swallows.
let caught=null
const bites=[.52,1.12,1.62,2.1,2.55],swallow=2.75,eaten=3.9
// By kind - 1: which jaws, the colour of the flesh, how far it stoops, and how it handles its food (0 shakes, 1 rolls like a crocodile),
// and which way its face is turned (the nearest crab of the pack looks aside), and how close it hangs.
const maws=[[0,0xe8d8a8,.42,1,0,.5],[2,0xb89a78,.45,0],[1,0x8a6a9a,.1,0],0,[2,0xd88a5a,0,0,1],0,[0,0xd0a0a0,.25,0],[1,0x8fb89a,.3,0],[2,0xd8a890,.75,0],[0,0xa890d0,.3,0]]
const mawSets=graphics?[0,1,2].map(i=>{
 const o=new T.Group(),halves=['top','low'].map(n=>prop('maw'+n+i,0,0,-.4,0,(()=>{const h=new T.Group();h.position.z=.4;o.add(h);return h})()).parent)
 o.traverse(m=>{m.castShadow=m.receiveShadow=false;m.frustumCulled=false});if(i===2)o.rotation.z=0;o.visible=false;camera.add(o);return {o,halves}
}):[]
function seize(e){
 aim=false;squeeze=false;craft=meal=null;if(job)mended();vx=vz=hop=hopSpeed=0
 data.ended='lost';persist()
 const m=e.model,lone=m.userData.face.filter(o=>!o.userData.lure),mid=new V3(...mouths[e.kind-1]),face=new V3();for(const o of lone)face.add(o.userData);face.divideScalar(lone.length||1).add(mid).multiplyScalar(.5)
 caught={e,t:0,bit:0,face,from:camera.position.clone(),turn:camera.quaternion.clone(),yaw:Math.atan2(x-e.hunt.x,z-e.hunt.z)};hud.classList.add('eaten')
 cry('scream',m.position,1.5,voice[e.kind-1]);cry('roar',m.position,1,voice[e.kind-1]*.8);if(!calm())quake=.8
}
// How far the jaws are open: wide for the lunge, then shut on every bite, and wide again to swallow.
function gapeAt(t){
 if(t<bites[0])return ease(0,.14,t)*(1-ease(.44,bites[0],t))
 if(t>=bites[4])return .9*ease(bites[4]+.05,swallow+.1,t)
 const i=bites.findLastIndex(b=>t>=b),k=(t-bites[i])/(bites[i+1]-bites[i]);return .8*ease(.1,.55,k)*(1-ease(.8,1,k))
}
function caughtStep(dt){
 const c=caught,{e}=c,k=e.kind-1,was=c.t;c.t+=dt;clock+=dt;const t=c.t,[set,tint]=maws[k],p=e.model.position
 damageTilt=Math.max(0,damageTilt-dt);quake*=Math.exp(-2.9*dt)
 bites.forEach((at,i)=>{if(was<at&&t>=at){
   c.bit=1;cry(i%2?'bone':'crunch',p,1.3,.7+Math.random()*.2);cry('eat',p,1.1,voice[k]*.9);sound('slam',0,.6);damageTilt=.65;if(!calm())quake=.8
   if(!i){e.model.visible=false;c.eyes=visualHeight;for(const s of mawSets)s.o.visible=s===mawSets[set];mawSets[set].o.traverse(m=>{if(m.isMesh)m.material=skins.flesh});skins.flesh.color.set(tint)}
 }})
 if(was<swallow&&t>=swallow){sound('gulp',0,2);cry('eat',p,.8,.55)}
 c.bit*=Math.exp(-9*dt)
 if(t>=eaten){letGo();ending(e)}
}
function letGo(){if(!caught)return;for(const s of mawSets)s.o.visible=false;caught.e.model.userData.u.gape.value=0;caught=null;hud.classList.remove('eaten')}
const jawTurn=new T.Quaternion(),jawView=new T.Matrix4(),jawAt=new V3()
function caughtView(cam){
 const {e,t,from,turn,yaw,face,bit}=caught,k=e.kind-1,s=beastScale[k],m=e.model,u=m.userData.u,still=calm(),shake=still?0:quake,[set,,stoop,rolls,aside=0,near=1]=maws[k],open=gapeAt(t)
 if(t<bites[0]){
   // Its open mouth comes at the keeper's eyes, however tall it stands. It hangs there for a moment, then strikes.
   const gap=mix(mix(2.6,1.35,ease(0,.13,t)),.1,ease(.38,bites[0],t)**2)*s*.75*near;u.gape.value=open*1.35;u.glow.value=.3;u.flinch.value=0;u.swim.value=0;u.shore.value=1;u.gait.value=0
   m.rotation.set(stoop+(still?0:.05*Math.sin(t*50)*open),yaw-aside,0,'YXZ');jawAt.set(...mouths[k]).multiplyScalar(s);jawAt.x+=gap*Math.sin(aside);jawAt.z+=gap*Math.cos(aside);m.position.copy(from).sub(jawAt.applyEuler(m.rotation));m.updateMatrixWorld(true)
   jawView.lookAt(from,jawAt.copy(face).applyMatrix4(m.matrixWorld),new V3(0,1,0));cam.position.copy(from);cam.quaternion.copy(turn).slerp(jawTurn.setFromRotationMatrix(jawView),ease(0,still?.25:.1,t))
 }else{
   // Inside: hauled up to the height of its head, facing out between the teeth.
   const q=t-bites[0],hold=ease(0,.3,q)*(1-ease(swallow-.35,swallow,t)),up=ease(swallow-.25,swallow+.35,t),down=ease(swallow+.1,eaten-.25,t),lift=Math.min(5,s*(gaits[k][0]+mouths[k][1])*.8)
   const nod=hold*(still?0:rolls?.1*Math.sin(q*9):.17*Math.sin(q*11+1)),sway=hold*(still?0:rolls?.12*Math.sin(q*7):.5*Math.sin(q*13)),spinning=still?0:rolls?tau*1.5*ease(.35,2,q):hold*.22*Math.sin(q*9)
   cam.position.set(from.x,mix(from.y-.5*Math.exp(-q*5),footing(x,z)+Math.max(1.3,lift),ease(.05,.5,q))+.3*up,from.z)
   cam.rotation.set(-.12+nod+1.1*up,yaw+Math.PI+sway,spinning,'YXZ')
   const {o,halves}=mawSets[set],half=.07+.5*open;halves[0].rotation.x=half*(set===2?.9:.8);halves[1].rotation.x=-half
   o.rotation.z=set===2&&e.kind!==9?Math.PI/2:0;o.position.set(0,.02-.02*bit,-1.7*down);o.scale.setScalar(1-.45*down)
 }
 cam.position.y+=Math.sin(clock*47)*shake*.04;cam.rotation.z+=Math.sin(clock*28)*shake*.03
}
const caughtDark=()=>Math.max(.8*caught.bit*Number(caught.t>=bites[0]),ease(swallow+.35,eaten-.3,caught.t))
// Recorded voices, placed like the breaking stones are.
const cries_={}
function loadCries(){for(const id in crySounds)audio.decodeAudioData(bytes(crySounds[id]).buffer).then(b=>cries_[id]=b).catch(()=>{})}
function cry(id,p,loud=1,rate=1){
 const b=cries_[id];if(!audio||!b||!settings.effects)return
 const d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z),o=audio.createBufferSource(),g=audio.createGain(),side=audio.createStereoPanner()
 o.buffer=b;o.playbackRate.value=rate*(.95+Math.random()*.1);g.gain.value=settings.effects*.0062*loud*(1-.7*ease(4,40,d));side.pan.value=clamp(Math.sin(wrap(heading-Math.atan2(-p.x+camera.position.x,-p.z+camera.position.z)))*.8,-.8,.8)
 o.connect(g).connect(side);side.connect(bus);side.connect(echo);o.start()
}
