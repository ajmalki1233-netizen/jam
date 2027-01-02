'use strict'
const LEG_=(thigh+shin)*.996,rnd01=()=>Math.random()
// Walking, sneaking, aiming, being hit. Feet stay where they are put: a planted foot moves back exactly as fast as the body moves on.
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t*t*(3-2*t),near=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt),turnTo=(a,b,k,dt)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*(1-Math.exp(-k*dt))}
// b.m holds what the body is doing: vx, vz (own directions, m/s), low 0..1, aim 0..1, pitch, look, hold ('pistol','torch',null)
function move(b,dt){const m=b.m||(b.m={vx:0,vz:0,low:0,aim:0,pitch:0,look:0,lookUp:0,ph:Math.random(),t:rnd01()*20,kick:0,lean:0,bank:0,go:0});const p=b.p;m.t+=dt;const v=Math.hypot(m.vx,m.vz);m.go=near(m.go,clamp(v/.45),10,dt);const run=clamp((v-2)/1.6),low=m.low,brisk=clamp((v-.7)/1.1),/* measured people: a stride grows with the speed, 1.2 m at a stroll, 1.6 m when brisk */duty=lerp(lerp(lerp(.64,.575,brisk),.32,run),.66,low),cyc=lerp(lerp(.66+.48*v,2.55,run),.80+.16*v,low),reach=cyc*duty,front=lerp(.41,.36,run),go=m.go,dx=v>.05?m.vx/v:0,dz=v>.05?m.vz/v:1,back=dz<-.3?-1:1;m.ph=(m.ph+v/cyc*dt)%1
 const idle=1-go,br=Math.sin(m.t*1.5),rest=idle*(1-m.aim)*(1-low);let sway=0
 // the weight rests on one leg, then on the other
 const shift=rest*Math.tanh(4*Math.sin(m.t*.31))
 for(const s of [1,-1]){const u=(m.ph+(s<0?.5:0))%1,f=p.foot[s],wide=lerp(.090,.070,go)+low*.045+m.aim*.05*(1-go);let along,lift=0,pit=0;const heel=-lerp(.24,.36,brisk)*(1-run*.8)*(1-low*.9),toe=lerp(lerp(lerp(.74,.98,brisk),1.0,run),.66,low)
  if(u<duty){const t=u/duty;along=reach*(front-t);pit=t<.16?heel*(1-ease(t/.16)):t>.48?toe*((t-.48)/.52)**1.55:0;sway+=s*Math.sin(t*Math.PI)*.5}
  else{const t=(u-duty)/(1-duty);/* a foot leaves the floor and comes back to it at the speed of the floor, so nothing jerks; it overtakes the body and is drawn back a little before the heel lands */const m0=-reach*(1-duty)/duty,walk=reach*(front-1+t*t*(3-2*t))+m0*(2*t-1)*(t-1)*t,jog=reach*(front-1+ease(t)*.6+.4*Math.sin(t*Math.PI/2)),q=Math.max(run,low);along=lerp(walk,jog,q);/* the ball just clears the floor on the way through, then the toes come up and the heel leads */const clear=.050*Math.sin(Math.PI*clamp(t/.62))**.8+.045*Math.sin(Math.PI*clamp((t-.45)/.55));lift=lerp(clear,lerp(lerp(.045,.30,run),.10,low)*Math.sin(Math.PI*Math.min(1,t**.85*1.02)),q);const top=lerp(toe*1.10,1.35,run),up=lerp(.16,.28,q);pit=t<up?lerp(toe,top,ease(t/up)):lerp(top,heel,ease(clamp((t-up)/lerp(.60,.62,q))))}
  if(back<0)pit=Math.max(0,.4-Math.abs(pit))*.5
  const free=clamp(-s*shift),stand=m.aim>.5?{x:s*.13,z:s*.085,yaw:s*.2}:{x:s*((b.lady?.07:.095)+low*.05+free*.02),z:s*((b.lady?.02:.03)+low*.13)+free*.05,yaw:s*(.17+free*.12)};f.x=lerp(stand.x,s*wide+along*dx,go);f.z=lerp(stand.z,along*dz,go);f.y=lift*go;f.pitch=pit*go+low*idle*(s<0?.62:0);f.toe=Math.max(0,f.pitch)*(lift>0&&go>.5?.30:.92);f.yaw=lerp(stand.yaw,s*.08,go)}
 // the arms are farthest out when the feet are; the hips are highest over the standing leg, and in a run highest in the air
 const w=2*Math.PI,C=Math.cos((m.ph-.03)*w),C2=Math.cos((m.ph-.10)*w),step=-Math.cos((m.ph-lerp(.05,.16,run))*2*w)
 const ax=(m.vx-(m.ox??m.vx))/Math.max(dt,.001),az=(m.vz-(m.oz??m.vz))/Math.max(dt,.001);m.ox=m.vx;m.oz=m.vz;m.lean=near(m.lean,clamp(az*.014,-.13,.13),6,dt);m.bank=near(m.bank||0,clamp(-ax*.010,-.10,.10),6,dt)
 p.hip.set(sway*.034*go+shift*.030+idle*Math.sin(m.t*.45)*.008*(1-m.aim),.945-low*.235-run*.052-go*(.012+.012*(1-low))-m.aim*.022*(1-low)-rest*.006+step*lerp(.019,.030,run)*go*(1-low*.6)+br*.002*idle,-low*.08+run*.02)
 p.hipYaw=-C*lerp(.085,.13,run)*go*(1-low*.4)*dz;p.hipRoll=sway*.075*go+shift*.055;p.hipPitch=.03+low*.20+run*.10+m.lean*.8;p.bend=lerp(.015+low*.30+run*.08,.10+low*.22,m.aim)+m.pitch*.35*m.aim+br*.010+m.lean*.4;p.twist=C*lerp(.13,.32,run)*go*(1-m.aim)*(1-low*.4)*dz;p.side=-sway*.02*go-shift*.035+m.bank;p.lookYaw=m.look;p.lookPitch=m.lookUp-.02+(m.aim?m.pitch*.8:0);p.tilt=m.aim*.06+m.bank*.5
 {let y=p.hip.y;for(const s of [1,-1]){const A=ankleAt(s,p.foot[s]),x=p.hip.x+s*.092*Math.cos(p.hipYaw)-A.x,z=p.hip.z-s*.092*Math.sin(p.hipYaw)-A.z,top=A.y+Math.sqrt(Math.max(.2,LEG_*LEG_-x*x-z*z))+.03-s*.092*Math.sin(p.hipRoll),k=.03,q=Math.max(k-Math.abs(y-top),0)/k;y=Math.min(y,top)-q*q*k/4}p.hip.y=y}
 // arms: hanging and swinging, crept out for balance when low, or on the gun
 for(const s of [1,-1]){const c=s*C*go*dz,c2=s*C2*go*dz,fwd=.5-.5*c2,h=p.hand[s]={};h.swing=c*lerp(lerp(lerp(.20,.33,brisk),.16,low),.78,run)-lerp(.07,-.12,run)-low*.30;h.elbow=lerp(.17+.17*go*fwd,1.38+.42*fwd,run)+low*.55;h.out=.02+low*.20+run*.06+(b.big?.13:0)+(b.lady?-.02:0);h.turn=-.10-run*.10;h.across=lerp(.10,.42,run);h.flop=s*Math.sin((m.ph-.10)*w)*go*lerp(.09,.16,run)*(1-low);p.shrug[s]=low*.08+run*.03*step;p.curl[s]=[.34+run*.75,.44+run*.7,.38+run*.3]}
 p.trigger={}
 m.kick=near(m.kick,0,13,dt);if(m.pumpT>0)m.pumpT-=dt
 if(m.hold!=='pistol')m.put=m.two=0
 if(m.hold==='pistol'&&b.gun)holdGun(b,dt,step,go,run,low)
 if(m.hold==='torch'){const h=p.hand[1];h.at=V(.235,p.hip.y+.245+step*.007*go,.265+low*.1);h.way=V(-.92,.10,.12+0);h.back=V(-.12,.12,1);h.pole=V(.55,-.9,-.35);p.curl[1]=[1.35,1.35,.75]}
 if(b.cls)stanceFrame(b);joltFrame(b,dt)}
const gripPistol=new THREE.Matrix4().makeBasis(V(0,-1,0),V(1,0,0),V(0,0,1)).setPosition(.022,-.030,.074).multiply(new THREE.Matrix4().makeRotationX(-.16)) // the gun sits in the right hand: its top is on the thumb side
const gripTorch=new THREE.Matrix4().makeBasis(V(0,0,1),V(0,1,0),V(-1,0,0)).setPosition(0,-.030,.084)
function hand(b,s,name){const t=thing(name,name==='torch'?stuff:stuff);t.matrixAutoUpdate=false;t.matrix.copy(name==='torch'?gripTorch:gripPistol);b.give(s,t);return t}
