'use strict'
// The Cat: she melts away (key 3) and slides over counters (Space). Loaded after brawn.js. Pictures of the slide: a parkour speed vault, one hand planted, hips and both legs past it on the other side
const melt={t:0,full:6,k:0,due:0,L:[],slide:0},melted=()=>melt.t>0
// eyes and lenses, how many times as slow
const dimEyes=()=>melted()?1/3:1,dimLens=()=>dimEyes()*(perk('sk_lens')?.5:1),goneBy=()=>perk('sk_goneagain')?2:1
// sounds: a low breath of air, and her clothes over the top with one hand set down
SFX.melt=(t,v)=>{play('flap',t,.8*v,.72,{echo:.6});play('swoosh',t+.05,.45*v,.6,{echo:.6,len:1.3,low:700})}
SFX.vault=(t,v)=>{play('flap',t,.55*v,1.15);play('cloth',t+.03,.7*v,.9)}
KNACKS.cat={name:'Melt away',pic:'M22 16L38 30Q50 26 62 30L78 16Q85 38 80 52Q77 62 71 67V80Q68 87 65 80V71Q61 73 57 74V88Q53 95 50 88V75Q46 75 42 73V81Q39 88 36 81V70Q25 64 20 52Q15 38 22 16ZM31 46Q34 55 45 52Q42 44 31 46ZM69 46Q66 55 55 52Q58 44 69 46Z',
 wait:n=>`The ink needs ${n} more seconds`,
 use(t){melt.t=melt.full=perk('sk_longshadow')?9:6;melt.due=0;knack.full=45;knack.cool=45+melt.t;sfx('melt',t.at,.8);for(let i=0;i<26;i++)inkStroke(t,1)},
 level:()=>melted()?melt.t/melt.full:null,frame:meltFrame,reset(){melt.t=melt.k=printMat.uniforms.melt.value=0;melt.L.length=0;streaks.clear();thief.slide=null}}
// ---- what stays behind her: strokes of ink in the air that dry up from the back
const streaks=new Pool((()=>{const p=[[-.5,0],[-.18,.34],[.22,.5],[.5,.16],[.46,-.3],[.05,-.42],[-.3,-.2]],g=new THREE.ShapeGeometry(new THREE.Shape(p.map(q=>new THREE.Vector2(...q))));return g})(),'night',110),inkX=V(),inkY=V(),inkZ=V(),inkM=new THREE.Matrix4
function inkStroke(t,burst){const a=rnd(6.28),r=burst?rnd(.15,.5):rnd(.05,.24),v=Math.hypot(t.wx||0,t.wz||0),go=!burst&&v>.5,h=(t.low?1.15:1.72)*rnd(.06,1),d=go?V(t.wx/v,0,t.wz/v):burst?V(Math.sin(a),rnd(.1,.9),Math.cos(a)).normalize():V(0,-1,0);melt.L.push({at:V(t.at.x+Math.sin(a)*r,t.at.y+h,t.at.z+Math.cos(a)*r),d,v:go?rnd(.1,.5):burst?rnd(.7,2.2):rnd(.25,.6),l:go?rnd(.22,.34)+v*.10:rnd(.10,.3),w:rnd(.022,.062),u:0,T:rnd(.4,.75)});if(melt.L.length>110)melt.L.shift()}
function meltFrame(dt){const t=thief,on=melted()&&!t.dead&&!heist.over;if(melt.t>0){melt.t=heist.over||t.dead?0:Math.max(0,melt.t-dt);if(!melt.t&&!heist.over)sfx('melt',t.at,.35)}melt.k=near(melt.k,on?melt.t<.7?.5:1:0,on?9:4,dt);if(melt.k<.01&&!on)melt.k=0;printMat.uniforms.melt.value=melt.k
 if(on&&!heist.game){melt.due-=dt*(Math.hypot(t.wx||0,t.wz||0)>.5?34:9);while(melt.due<0){melt.due++;inkStroke(t)}}if(!melt.L.length)return
 streaks.clear();camera.getWorldDirection(inkZ).negate();for(let i=melt.L.length;i--;){const o=melt.L[i];o.u+=dt/o.T;if(o.u>=1){melt.L.splice(i,1);continue}o.at.addScaledVector(o.d,o.v*dt);const k=1-o.u,l=o.l*(.25+.75*k);inkX.copy(o.d).addScaledVector(inkZ,-o.d.dot(inkZ));if(inkX.lengthSq()<.02)continue;inkX.normalize();inkY.crossVectors(inkZ,inkX);inkM.makeBasis(inkX.multiplyScalar(l),inkY.multiplyScalar(o.w*Math.min(1,k*1.8)),inkZ).setPosition(o.at);streaks.put(inkM)}}
// ---- over the counter: something low right in front of her, free floor behind it, and a way round that her keys open anyway
// bars, glass and lamps on a counter are only in its model: does any of it stand where her body goes?
const inWay=(n,A,a,b,H)=>{const P=[V(),V(),V()],q=V(),f=A.y;if(TILLS.some(r=>{const X=r.at.x-A.x,Z=r.at.z-A.z,u=X*n.x+Z*n.z;return u>a-.2&&u<b+.2&&Math.abs(X*n.z-Z*n.x)<.48}))return true;return THINGS.some(t=>{if(t.gone||Math.hypot(t.x-A.x,t.z-A.z)>3.4)return false;const g=shape(t.n),p=g.attributes.position,x=g.index.array,k=p.array instanceof Int16Array?1/4000:1;for(let i=0;i<x.length;i+=3){let u0=9,u1=-9,v0=9,v1=-9,y0=9,y1=-9;for(let j=0;j<3;j++){q.fromBufferAttribute(p,x[i+j]).multiplyScalar(k).applyMatrix4(t.mat);const X=q.x-A.x,Z=q.z-A.z,u=X*n.x+Z*n.z,v=X*n.z-Z*n.x;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);y0=Math.min(y0,q.y-f);y1=Math.max(y1,q.y-f)}if(u1>a-.05&&u0<b+.1&&v1>-.34&&v0<.34&&y1>H+.14&&y0<H+.95)return true}return false})}
const overAt=V();function lowAhead(){const t=thief,A=t.at,mv=Math.hypot(t.wx||0,t.wz||0)>.4,dx=mv?t.wx:Math.sin(t.cam),dz=mv?t.wz:Math.cos(t.cam),n=Math.abs(dx)>Math.abs(dz)?V(Math.sign(dx),0,0):V(0,0,Math.sign(dz)),f=rise(A.x,A.z);if(Math.abs(n.x?dx:dz)<.8*Math.hypot(dx,dz))return null
 const top=s=>{let h=0;for(const q of [-.2,0,.2]){const x=A.x+n.x*s+n.z*q,z=A.z+n.z*s+n.x*q,l=HASH.get(Math.floor(x/2)*4096+Math.floor(z/2));if(l)for(const b of l)if(!b.off&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y0<f+2&&b.y1>f+.3)h=Math.max(h,b.y1-f)}return h}
 let a=0,b=0,H=0;for(let s=.1;s<2.4;s+=.05){const h=top(s);if(!a){if(h)a=s;else if(s>.85)return null}if(a){if(h){H=Math.max(H,h);if(H>1.16||s-a>1.15)return null}else{b=s;break}}}if(!b||H<.42)return null
 const L=V(A.x+n.x*(b+.32),A.y,A.z+n.z*(b+.32));overAt.copy(L);push(overAt,.25,true);if(Math.hypot(overAt.x-L.x,overAt.z-L.z)>.14)return null;L.x=overAt.x;L.z=overAt.z;push(overAt,.24,true);if(Math.hypot(overAt.x-L.x,overAt.z-L.z)>.004)return null;if(!roomAt(L.x,L.z)||Math.abs(rise(L.x,L.z)-f)>.05||folks.some(g=>!g.gone&&awake(g)&&Math.hypot(g.at.x-L.x,g.at.z-L.z)<.5))return null
 if(inWay(n,A,a,b,H))return null
 return{n,L,a,b,H,locked:!way([A.x,A.z],[L.x,L.z],heist.keys.has('steel')?2:heist.keys.has('staff')?1:0)}}
// true when Space was used for it
function slideOver(){const t=thief;if(!perk('sk_counter')||t.cover||t.slide||t.dead||t.grab||t.drag||t.charge||t.stun>0||heist.game||heist.base||heist.over||heist.away||heist.busy)return false;const o=lowAhead();if(!o)return false;if(o.locked){tell('What lies behind that is locked. Find the key first',2.2);sfx('empty',null,.5);return true}
 const len=Math.hypot(o.L.x-t.at.x,o.L.z-t.at.z);t.slide={...o,from:t.at.clone(),u:0,T:clamp(.50+len*.16,.62,.92),s:rnd()<.5?1:-1,low:t.low,mid:(o.a+o.b)/2/Math.max(len,.1)};t.aiming=false;t.aimHold=0;t.reach=null;t.reload=0;sfx('vault',t.at,.7);return true}
function slideFrame(dt){const p=thief,b=p.b,m=b.m,S=p.slide,u=S.u=Math.min(1,S.u+dt/S.T),n=S.n,o=S.s,yaw=yawOf(n.x,n.z),w=u<.18?u*.55:u>.86?1-(1-u)*.6:lerp(.099,.916,(u-.18)/.68),was=p.at.clone()
 p.at.lerpVectors(S.from,S.L,w);p.wx=(p.at.x-was.x)/Math.max(dt,.001);p.wz=(p.at.z-was.z)/Math.max(dt,.001);p.speed=Math.hypot(p.wx,p.wz);p.yaw=turnTo(p.yaw,yaw,18,dt);p.aim=near(p.aim,0,14,dt);p.room=roomAt(p.at.x,p.at.z)||p.room;m.hold=null;m.aim=0;m.vx=0;m.vz=near(m.vz,2,14,dt);m.look=m.lookUp=0;m.low=near(m.low,u<.16||u>.88?.55:0,16,dt);move(b,dt)
 // air: how far she is off the floor, hips just clear of the top
 const k=ease(clamp(u/.30))*ease(clamp((1-u)/.24)),P=b.p,lift=Math.max(0,S.H+.17-.80)*k,H=P.hip.y=lerp(P.hip.y,.80,k);P.hip.x=-o*.20*k;P.hipRoll=-o*.62*k;P.hipYaw+=-o*.30*k;P.hipPitch+=.16*k;P.bend+=.46*k;P.side+=o*.52*k;P.twist+=o*.26*k;P.lookYaw=o*.20*k;P.lookPitch=.20*k
 for(const s of [1,-1]){const f=P.foot[s],lead=s===-o?1:0;P.foot[s]={x:lerp(f.x,-o*(.72+.06*lead),k),y:lerp(f.y,.76+.15*lead,k),z:lerp(f.z,lerp(-.30,.26,ease(clamp((u-.2)/.6)))+.10*lead,k),yaw:lerp(f.yaw,-o*.5,k),pitch:lerp(f.pitch,.35,k),toe:0}}
 b.g.position.set(p.at.x,p.at.y+lift,p.at.z);b.g.rotation.y=p.yaw
 // the hand stays on one spot of the top while the body goes past it
 const hk=ease(clamp(u/.22))*ease(clamp((.80-u)/.22)),c=Math.cos(p.yaw),s_=Math.sin(p.yaw),hx=S.from.x+n.x*(S.a+Math.min(.30,(S.b-S.a)*.5))+c*o*.30,hz=S.from.z+n.z*(S.a+Math.min(.30,(S.b-S.a)*.5))-s_*o*.30,X=hx-p.at.x,Z=hz-p.at.z;P.hand[o]={...P.hand[o],at:V(c*X-s_*Z,S.H+.035-lift,s_*X+c*Z),way:V(-o*.25,-.1,1),back:V(0,1,.05),pole:V(o,.2,-.6),mix:hk};P.curl[o]=[.05,.05,.1]
 P.hand[-o]={...P.hand[-o],out:(P.hand[-o].out||0)+.40*Math.min(1,k*3),at:V(-o*.46,H+.52,-.10),way:V(-o*.7,.1,.5),back:V(0,.8,-.4),pole:V(-o*.6,.3,-1),mix:k*.85};P.curl[-o]=[.4,.4,.3];b.solve();showBags(b);p.lit=lightOn(chestOf())
 if(!S.put&&u>.2){S.put=1;sfx('bag',p.at,.6)}if(u>=1){p.slide=null;p.low=S.low;m.low=.6;sfx('step',p.at,.5);if(!S.low&&!melted())hear(p.at,2.3,true)}}
