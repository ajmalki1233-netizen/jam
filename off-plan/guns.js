'use strict'
// Guns and how they are held. The gun is placed first; both hands are worked out from it, so they can never drift apart.
// A hand is where the wrist is on the gun, where the fingers point and where its back faces. Gun space: +z muzzle, +y up, +x the shooter's left
const GRIPS={
 pistol:{parts:['pistol','slide','magazine'],muzzle:[0,.049,.14],load:8,L:{at:[.050,-.052,-.098],way:[-.30,.02,.95],back:[.92,-.28,.28],curl:[.95,1.15,.35]}},
 revolver:{parts:['revolver'],muzzle:[0,.046,.158],load:6,L:{at:[.050,-.052,-.098],way:[-.30,.02,.95],back:[.92,-.28,.28],curl:[.95,1.15,.35]}},
 shotgun:{parts:['shotgun','pump'],muzzle:[0,.05,.57],load:5,long:true,L:{at:[.058,-.030,.245],way:[-.42,.10,.90],back:[.62,-.76,.10],curl:[.70,.95,.55]}}}
const RIGHT=new THREE.Matrix4().copy(gripPistol).invert(),MAGHAND={at:[.036,-.158,-.080],way:[-.10,.92,.36],back:[1,.05,.1]}
const placed=(M,h)=>({at:V(...h.at).applyMatrix4(M),way:V(...h.way).transformDirection(M),back:V(...h.back).transformDirection(M)})
const gunAt=(pos,dir,up)=>new THREE.Matrix4().compose(pos,basis(dir,up),ONE)
function giveGun(b,kind){const G=GRIPS[kind],g=new THREE.Group;g.matrixAutoUpdate=false;g.matrix.copy(gripPistol);for(const n of G.parts)g.add(g[n]=thing(n));layer(g,1);g.kind=kind;g.G=G;g.hold=new THREE.Matrix4;b.give(-1,g);b.gun=g;return g}
const muzzle=b=>{b.g.updateMatrixWorld(true);return V(...b.gun.G.muzzle).applyMatrix4(b.gun.matrixWorld)}
const mixP=V(),mixP2=V(),mixS=V(),mixQ=new THREE.Quaternion,mixQ2=new THREE.Quaternion,mixPose=(A,B,k)=>{const p=mixP,q=mixQ,s=mixS,p2=mixP2,q2=mixQ2;A.decompose(p,q,s);B.decompose(p2,q2,s);return new THREE.Matrix4().compose(p.lerp(p2,k),q.slerp(q2,k),ONE)}
// called at the end of move(). A calm or running thief carries a small gun in the hand that swings; the other hand joins for the low ready and to aim. m.ready 0: calm.
// Where the gun is comes first, then the hands. m.aim 0..1, m.pitch down is positive, m.one = the left hand has something else to do
function holdGun(b,dt,step,go,run,low){const m=b.m,p=b.p,g=b.gun,G=g.G,a=ease(m.aim),kick=m.kick,up=m.pitch,H=p.hip.y,Z=p.hip.z+low*.13,fwd=V(0,-Math.sin(up),Math.cos(up)),rise=V(0,Math.cos(up),Math.sin(up)),shake=m.sore>0?m.sore*.03*Math.sin(m.t*31):0
 const tip=fwd.clone().applyAxisAngle(V(1,0,0),-kick*(G.long?.10:.22)),tipUp=rise.clone().applyAxisAngle(V(1,0,0),-kick*(G.long?.10:.22));let aimed,ready
 if(G.long){aimed=gunAt(V(-.125,H+.500-low*.03,Z+.05).addScaledVector(fwd,.365-kick*.05),tip,tipUp);ready=gunAt(V(-.10,H+.17+low*.10+step*.006*go,Z+.20),V(.66,-.42+low*.2,.62),V(.1,1,.2));p.twist-=.42*a;p.lookYaw+=.06*a;p.tilt=-.14*a}
 else{aimed=gunAt(V(-.025+shake,H+.565-low*.03+kick*.028,Z+.05).addScaledVector(fwd,.605-kick*.05),tip,tipUp);ready=gunAt(V(-.035,H+.265-low*.03+step*.006*go,Z+.285+low*.12),V(.10,-.62+low*.20,.78),V(0,.78,.62));p.tilt=.05*a}
 let M=mixPose(ready,aimed,a);const fast=run>.35&&!G.long,busy=m.reload||m.aim>.02,want=busy||m.ready!==0&&!fast?1:0;m.put=near(m.put||0,want,busy?16:9,dt);m.two=near(m.two||0,want&&!m.one?1:0,busy?14:8,dt);if(m.reload)M=mixPose(M,m.reload.gun(H,Z),m.reload.k)
 const R={at:V(),way:V(),back:V()};{const W=M.clone().multiply(RIGHT);R.at.setFromMatrixPosition(W);R.way.set(0,0,1).transformDirection(W);R.back.set(0,1,0).transformDirection(W)}
 const arm=p.hand[-1];if(run<.6){arm.swing*=lerp(.55,1,run);arm.elbow+=.10*(1-run)}
 p.hand[-1]={...arm,mix:m.put>.995?1:m.put,at:R.at,way:R.way,back:R.back,pole:V(-.34,-1,-.28),reach:G.long?.10*a:.30*a+.12};p.curl[-1]=G.long?[1.15,1.2,.55]:[1.25,1.35,.55];p.trigger[-1]=m.aim>.5?[.55,.75]:[.12,.10]
 g.hold.copy(M);if(g.slide)g.slide.position.z=-.036*Math.max(kick>.35?(kick-.35)*1.5:0,m.empty?1:0);if(g.pump)g.pump.position.z=-.075*Math.max(0,Math.sin(clamp((m.pumpT||0)/.42)*Math.PI))
 if(m.two>.01){const L=placed(M,G.L);if(g.pump)L.at.add(V(0,0,g.pump.position.z).transformDirection(M).multiplyScalar(Math.abs(g.pump.position.z)));const k=m.two>.995?1:m.two;p.hand[1]={...p.hand[1],mix:k,at:L.at,way:L.way,back:L.back,pole:V(.38,-1,-.22),reach:G.long?.42:.46*a+.30};p.curl[1]=G.L.curl.map((c,i)=>lerp(p.curl[1][i],c,k))}
 if(m.reload)m.reload.hands(b,M)}
// ---- a new magazine, step by step. A part-used one goes back into the pocket with what is left in it, an empty one drops
const RELOAD=1.75
function reloadStep(b,u,old,left){const g=b.gun,k=ease(clamp(u/.20))*(1-ease(clamp((u-1.45)/.30))),pouch=(H,Z)=>V(.19,H+.05,.06+Z)
 const low=u<.55?ease(clamp((u-.30)/.25)):1-ease(clamp((u-1.02)/.26)) // 0 seated, 1 pulled right out
 g.magazine.visible=u<.30||u>=1.28;b.mag.visible=!g.magazine.visible&&(u<.55?left>0:u<.78?left>0&&u<.70:u>.84)
 return{k,gun:(H,Z)=>gunAt(V(-.07,H+.40,Z+.31),V(.32,.30,.90),V(-.52,.85,-.1)),hands:(b,M)=>{const H=b.p.hip.y,Z=b.p.hip.z,seat=M.clone().multiply(new THREE.Matrix4().makeTranslation(0,-.115*low,-.032*low)),A=placed(seat,MAGHAND),h={...A,pole:V(.7,-1,-.1),reach:.15}
  const far=u<.55?0:u<.78?ease((u-.55)/.23):1-ease(clamp((u-.78)/.24));if(far>0){h.at.lerp(pouch(H,Z),far);h.way.lerp(V(-.1,-.9,.3),far).normalize();h.back.lerp(V(1,0,.2),far)}
  if(u<.22||u>1.36){const q=u<.22?1-ease(u/.22):ease(clamp((u-1.36)/.30)),L=placed(M,b.gun.G.L);h.at.lerp(L.at,q);h.way.lerp(L.way,q).normalize();h.back.lerp(L.back,q).normalize()}b.p.hand[1]=h;b.p.curl[1]=[.95,1.0,.6]}}}
// ---- being hit while standing: the place that is hit is pushed, and springs back
function jolt(b,on,part,dir,yaw,power=1){const j=b.j||(b.j={bend:0,twist:0,side:0,vb:0,vt:0,vs:0,leg:{1:0,'-1':0},nod:0,vn:0}),c=Math.cos(yaw),s=Math.sin(yaw),fz=dir.x*s+dir.z*c,fx=dir.x*c-dir.z*s,side=on.x>0?1:-1
 if(part==='head'){j.vn+=fz*9*power;return}const armHit=Math.abs(on.x)>.20&&on.y>.95,legHit=on.y<.90;if(legHit){j.leg[side]=Math.min(1,j.leg[side]+.8*power);j.vb+=2.2*power;b.m.lame=Math.min(1,(b.m.lame||0)+.5)}else{const high=clamp((on.y-.95)/.5);j.vb+=(fz>0?1:-1)*(on.y<1.15?-2.6:3.4)*Math.abs(fz)*power;j.vs-=fx*2.6*high*power;j.vt+=-fz*on.x*(armHit?26:20)*power;if(armHit)b.m.sore=1}
 if(armHit&&side<0)b.m.kick=Math.max(b.m.kick,.8)}
function joltFrame(b,dt){const j=b.j,m=b.m,p=b.p;if(m.sore>0)m.sore=Math.max(0,m.sore-dt*.55);if(m.lame>0&&!m.lameStays)m.lame=Math.max(0,m.lame-dt*.10);if(m.lame>.05){const u=Math.sin(m.ph*2*Math.PI);p.hip.y-=.035*m.lame*Math.max(0,u)*m.go;p.side+=.10*m.lame*Math.max(0,u)*m.go}if(!j)return
 for(let i=0,h=dt/2;i<2;i++)for(const [x,v] of [['bend','vb'],['twist','vt'],['side','vs'],['nod','vn']]){j[v]+=(-150*j[x]-15*j[v])*h;j[x]+=j[v]*h}
 p.bend+=j.bend;p.twist+=j.twist;p.side+=j.side;p.lookPitch+=j.nod+j.bend*.5;p.hipYaw+=j.twist*.3;for(const s of [1,-1])if(j.leg[s]>.01){const k=j.leg[s];p.hip.y-=.13*k*k;p.hip.x+=s*.04*k;p.side-=s*.12*k;p.bend+=.10*k;j.leg[s]=near(k,0,4.2,dt)}}
const MAGGRIP=new THREE.Matrix4().compose(V(...MAGHAND.at),basis(V(...MAGHAND.way),V(...MAGHAND.back)),ONE).invert()
function giveMag(b){const m=b.mag=layer(thing('magazine'),1);m.matrixAutoUpdate=false;m.matrix.copy(MAGGRIP);m.visible=false;b.give(1,m);return m}
