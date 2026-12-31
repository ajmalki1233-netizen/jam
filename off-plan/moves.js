'use strict'
// Walking, sneaking, aiming, being hit. Feet stay where they are put: a planted foot moves back exactly as fast as the body moves on.
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t*t*(3-2*t),near=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt),turnTo=(a,b,k,dt)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*(1-Math.exp(-k*dt))}
// b.m holds what the body is doing: vx, vz (own directions, m/s), low 0..1, aim 0..1, pitch, look, hold ('pistol','torch',null)
function move(b,dt){const m=b.m||(b.m={vx:0,vz:0,low:0,aim:0,pitch:0,look:0,lookUp:0,ph:Math.random(),t:0,kick:0,lean:0,go:0});const p=b.p;m.t+=dt;const v=Math.hypot(m.vx,m.vz);m.go=near(m.go,clamp(v/.45),12,dt);const run=clamp((v-2)/1.6),low=m.low,duty=lerp(lerp(.61,.38,run),.68,low),cyc=lerp(lerp(1.0+.22*v,2.35,run),.92+.12*v,low),reach=cyc*duty,go=m.go,dx=v>.05?m.vx/v:0,dz=v>.05?m.vz/v:1,back=dz<-.3?-1:1;m.ph=(m.ph+v/cyc*dt)%1
 let sway=0,drop=0;const idle=1-go,br=Math.sin(m.t*1.5)
 for(const s of [1,-1]){const u=(m.ph+(s<0?.5:0))%1,f=p.foot[s],wide=lerp(.092,.075,go)+low*.045+m.aim*.05*(1-go);let along,lift=0,pit=0;if(u<duty){const t=u/duty;along=reach*(.5-t);if(low>.5)pit=t<.2?.34*(1-t/.2):t>.8?.62*ease((t-.8)/.2):0;else pit=t<.16?-.30*(1-t/.16)*(1-run*.7):t>.62?lerp(.72,.95,run)*ease((t-.62)/.38):0;sway+=s*Math.sin(t*Math.PI)*.5}
  else{const t=(u-duty)/(1-duty);along=reach*(-.5+ease(t));lift=Math.sin(Math.PI*Math.min(1,t*1.08))*lerp(lerp(.055,.17,run),.12,low);pit=low>.5?lerp(.62,.34,t):t<.5?lerp(lerp(.72,.95,run),.1,ease(t*2)):lerp(.1,-.30*(1-run*.7),ease(t*2-1))}
  if(back<0)pit=Math.max(0,.4-Math.abs(pit))*.5
  const stand=m.aim>.5?{x:s*.13,z:s*.085,yaw:s*.2}:{x:s*(.10+low*.05),z:s*(.03+low*.12),yaw:s*.17};f.x=lerp(stand.x,s*wide+along*dx,go);f.z=lerp(stand.z,along*dz,go);f.y=lift*go;f.pitch=pit*go+low*idle*(s<0?.55:0);f.toe=Math.max(0,f.pitch)*(lift>0&&go>.5?.35:.92);f.yaw=lerp(stand.yaw,s*.10,go)}
 const step=Math.cos(m.ph*4*Math.PI-1.1),swing=Math.sin(m.ph*2*Math.PI+.35)
 p.hip.set(sway*.030*go+idle*Math.sin(m.t*.45)*.012*(1-m.aim),.936-low*.205-run*.055-go*(.028+.012*(1-low))-m.aim*.022+step*lerp(.013,.030,run)*go*(1-low*.6)+br*.002*idle,-low*.07+run*.03)
 p.hipYaw=-swing*.13*go*(1-low*.5)*dz+m.aim*idle*0;p.hipRoll=-sway*.055*go;p.hipPitch=.04+low*.22+run*.15;p.bend=lerp(.02+low*.36+run*.10,.10+low*.24,m.aim)+m.pitch*.35*m.aim+br*.008;p.twist=swing*.17*go*(1-m.aim)*(1-low*.4)-p.hipYaw*0;p.side=sway*.03*go;p.lookYaw=m.look;p.lookPitch=m.lookUp-.02+(m.aim?m.pitch*.8:0);p.tilt=m.aim*.06
 // arms: hanging and swinging, crept out for balance when low, or on the gun
 for(const s of [1,-1]){const h=p.hand[s]={},w=s*swing;h.swing=lerp(w*lerp(.42,.85,run)*go-.04-low*.32,0,0);h.elbow=lerp(.24+.16*go*(.5-w*.5),1.45,run)+low*.62;h.out=.06+low*.22+run*.04;h.turn=-.12;p.shrug[s]=low*.10;p.curl[s]=[.34+run*.7,.32+run*.6,.2]}
 p.trigger={}
 const kick=m.kick;m.kick=near(m.kick,0,13,dt)
 if(m.hold==='pistol'){const h=p.hand[-1];if(m.aim>.02||low<2){const up=m.pitch,a=ease(m.aim),fwd=V(0,-Math.sin(up),Math.cos(up)),chest=V(0,p.hip.y+.44-low*.02,p.hip.z+.03+low*.13),aimAt=chest.clone().addScaledVector(fwd,.50-kick*.05).add(V(-.085,.075+kick*.035,0)),rest=V(-.205-low*.02,p.hip.y+.02+low*.17+step*.008*go,.10+low*.17+run*.1);const W=rest.lerp(aimAt,a),q=V(0,-Math.sin(up)-.16+kick*.20,1).lerp(V(.12,-.62+low*.45,.55),1-a);h.at=W;h.way=q;h.back=V(-1,.08*a+.1,0).normalize();h.pole=V(-.40,-1,-.1);h.reach=.50*a;p.curl[-1]=[1.25,1.35,.55];p.trigger[-1]=[.55,.75]
   if(a>.3){const l=p.hand[1];l.at=W.clone().add(V(.062,-.040,.012));l.way=V(-.62,-.20,.78);l.back=V(.80,-.15,.60);l.pole=V(.35,-1,-.1);l.reach=.62*a;p.curl[1]=[1.0,1.15,.5];if(a<.98){const o=V(.24,p.hip.y+.05,.12);l.at.lerpVectors(o,l.at.clone(),(a-.3)/.7)}}}}
 if(m.hold==='torch'){const h=p.hand[1];h.at=V(.235,p.hip.y+.245+step*.007*go,.265);h.way=V(-.92,.10,.12+0);h.back=V(-.12,.12,1);h.pole=V(.55,-.9,-.35);p.curl[1]=[1.35,1.35,.75]}
 if(b.hurt)b.hurt(dt)}
const gripPistol=new THREE.Matrix4().makeBasis(V(0,-1,0),V(1,0,0),V(0,0,1)).setPosition(.022,-.030,.074).multiply(new THREE.Matrix4().makeRotationX(-.16)) // the gun sits in the right hand: its top is on the thumb side
const gripTorch=new THREE.Matrix4().makeBasis(V(0,0,1),V(0,1,0),V(-1,0,0)).setPosition(0,-.030,.084)
function hand(b,s,name){const t=thing(name,name==='torch'?stuff:stuff);t.matrixAutoUpdate=false;t.matrix.copy(name==='torch'?gripTorch:gripPistol);b.give(s,t);return t}
