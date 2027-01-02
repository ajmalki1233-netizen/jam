'use strict'
const LEG_=(thigh+shin)*.996,rnd01=()=>Math.random()
// Walking, sneaking, aiming, being hit. Feet stay where they are put: a planted foot moves back exactly as fast as the body moves on.
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t*t*(3-2*t),near=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt),turnTo=(a,b,k,dt)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*(1-Math.exp(-k*dt))}
// b.m holds what the body is doing: vx, vz (own directions, m/s), low 0..1, aim 0..1, pitch, look, hold ('pistol','torch',null)
// where a stride of real motion is at phase ph, 0 to 1, for the left side; the right side is half a stride later
const stride=(G,ph,out)=>{const n=G.rows.length,x=(((ph%1)+1)%1)*n,i=Math.floor(x)%n,u=x-Math.floor(x),a=G.rows[i],b=G.rows[(i+1)%n];for(let k=0;k<a.length;k++)out[k]=a[k]+(b[k]-a[k])*u;return out},WALK_={1:[],'-1':[]},RUN_={1:[],'-1':[]},/* the same stride with the foot on the floor for a smaller part d of it: whoever goes faster stands shorter */quicker=(G,u,d,out)=>{stride(G,u<d?u*G.duty/d:G.duty+(u-d)*(1-G.duty)/(1-d),out);out[0]*=d/G.duty;return out},mixed=(s,k,q)=>WALK_[s][k]+(RUN_[s][k]-WALK_[s][k])*q
function move(b,dt){const m=b.m||(b.m={vx:0,vz:0,low:0,aim:0,pitch:0,look:0,lookUp:0,ph:Math.random(),t:rnd01()*20,kick:0,lean:0,bank:0,go:0});const p=b.p;m.t+=dt;const v=Math.hypot(m.vx,m.vz);m.go=near(m.go,clamp(v/.45),10,dt);const run=clamp((v-2)/1.6),low=m.low,brisk=clamp((v-.7)/1.1),/* measured people: a stride grows with the speed, 1.2 m at a stroll, 1.6 m when brisk */duty=lerp(lerp(GAIT.walk.duty,.555,brisk),.66,low),cyc=lerp(lerp(.70+.35*v,2.40,run),.80+.16*v,low),reach=cyc*duty,front=lerp(.41,.36,run),go=m.go,dx=v>.05?m.vx/v:0,dz=v>.05?m.vz/v:1,back=dz<-.3?-1:1;m.ph=(m.ph+v/cyc*dt)%1
 const idle=1-go,br=Math.sin(m.t*1.5),rest=idle*(1-m.aim)*(1-low);let sway=0
 // the weight rests on one leg, then on the other
 const shift=rest*Math.tanh(4*Math.sin(m.t*.31))
 // upright the feet, hips, chest and arms move as people do (gait.js); only sneaking is made up
 for(const s of [1,-1]){const u=(m.ph+(s<0?.5:0))%1;quicker(GAIT.walk,u,duty,WALK_[s]);quicker(GAIT.run,u,.34,RUN_[s])}
 for(const s of [1,-1]){const u=(m.ph+(s<0?.5:0))%1,f=p.foot[s],wide=lerp(.090,.070,go)+low*.045+m.aim*.05*(1-go);const air=u<.34?0:Math.sin(Math.PI*(u-.34)/.66)**.6*run;/* in the air a leg swings as far as a leg does, however long the stride */let along=mixed(s,0,run)*cyc*(1-.34*air),lift=mixed(s,2,run),pit=mixed(s,3,run),out=mixed(s,1,run);sway+=u<duty?s*Math.sin(u/duty*Math.PI)*.5:0
  if(low>.01){const heel=-.03,toe=.66;let A,L=0,P=0;if(u<duty){const t=u/duty;A=reach*(front-t);P=t<.16?heel*(1-ease(t/.16)):t>.48?toe*((t-.48)/.52)**1.55:0}else{const t=(u-duty)/(1-duty);A=reach*(front-1+ease(t)*.6+.4*Math.sin(t*Math.PI/2));L=.10*Math.sin(Math.PI*Math.min(1,t**.85*1.02));P=t<.28?lerp(toe,.8,ease(t/.28)):lerp(.8,heel,ease(clamp((t-.28)/.62)))}along=lerp(along,A,low);lift=lerp(lift,L,low);pit=lerp(pit,P,low);out*=1-low}
  if(back<0)pit=Math.max(0,.4-Math.abs(pit))*.5
  const free=clamp(-s*shift),stand=m.aim>.5?{x:s*.13,z:s*.085,yaw:s*.2}:{x:s*((b.lady?.07:.095)+low*.05+free*.02),z:s*((b.lady?.02:.03)+low*.13)+free*.05,yaw:s*(.17+free*.12)};f.x=lerp(stand.x,s*(wide+out*.6)+along*dx,go);f.z=lerp(stand.z,along*dz,go);f.y=lift*go;f.pitch=pit*go+low*idle*(s<0?.62:0);f.toe=Math.max(0,f.pitch)*(lift>0&&go>.5?.30:.92);f.yaw=lerp(stand.yaw,s*.08,go);f.air=air*go}
 // the arms are farthest out when the feet are; the hips are highest over the standing leg, and in a run highest in the air
 const w=2*Math.PI,C=Math.cos((m.ph-.03)*w),C2=Math.cos((m.ph-.10)*w),step=-Math.cos((m.ph-lerp(.05,.16,run))*2*w)
 const ax=(m.vx-(m.ox??m.vx))/Math.max(dt,.001),az=(m.vz-(m.oz??m.vz))/Math.max(dt,.001);m.ox=m.vx;m.oz=m.vz;m.lean=near(m.lean,clamp(az*.014,-.13,.13),6,dt);m.bank=near(m.bank||0,clamp(-ax*.010,-.10,.10),6,dt)
 p.hip.set(sway*.034*go+shift*.030+idle*Math.sin(m.t*.45)*.008*(1-m.aim),.945-low*.235-run*.052-go*(.012+.012*(1-low))-m.aim*.022*(1-low)-rest*.006+(low>.5?step*.019*.4:mixed(1,4,run)*1.15)*go+br*.002*idle,-low*.08+run*.02)
 p.hipYaw=lerp(mixed(1,6,run),-C*.06,low)*go*dz;p.hipRoll=lerp(mixed(1,7,run),sway*.045,low)*go+shift*.055;p.hipPitch=.03+low*.20+run*.10+m.lean*.8;p.bend=lerp(.015+low*.30+run*.08,.10+low*.22,m.aim)+m.pitch*.35*m.aim+br*.010+m.lean*.4;p.twist=lerp(mixed(1,8,run),C*.10,low)*go*(1-m.aim)*dz;p.side=mixed(1,9,run)*.6*go*(1-low)-shift*.035+m.bank;p.lookYaw=m.look;p.lookPitch=m.lookUp-.02+(m.aim?m.pitch*.8:0);p.tilt=m.aim*.06+m.bank*.5
 {let y=p.hip.y;for(const s of [1,-1]){const A=ankleAt(s,p.foot[s]),x=p.hip.x+s*.092*Math.cos(p.hipYaw)-A.x,z=p.hip.z-s*.092*Math.sin(p.hipYaw)-A.z,top=A.y+Math.sqrt(Math.max(.2,LEG_*LEG_-x*x-z*z))+.03-s*.092*Math.sin(p.hipRoll)+.5*(p.foot[s].air||0),k=.03,q=Math.max(k-Math.abs(y-top),0)/k;y=Math.min(y,top)-q*q*k/4}p.hip.y=y}
 // arms: hanging and swinging, crept out for balance when low, or on the gun
 for(const s of [1,-1]){const c=s*C*go*dz,c2=s*C2*go*dz,fwd=.5-.5*c2,h=p.hand[s]={};const k=1+.9*brisk*(1-run),W_=WALK_[s],G_=RUN_[s],sw=lerp(-.085+(W_[11]+.085)*k*dz,G_[11],run),el=lerp(.17+(W_[13]-.10)*k,Math.max(.85,G_[13]),run),ou=lerp(.03+W_[12]*.5,G_[12],run),ac=lerp(.10,G_[14],run);/* arms of a slow walk, swung wider the brisker it is */h.swing=lerp(lerp(-.07,sw,go),c*.16-.37,low);h.elbow=lerp(lerp(.17,el,go),.72+.17*go*fwd,low);h.out=lerp(.02,ou,go*(1-low))+low*.20+(b.big?.13:0)+(b.lady?-.02:0);h.turn=-.10;h.across=lerp(.10,ac,go*(1-low));h.flop=s*Math.sin((m.ph-.10)*w)*go*lerp(.09,.16,run)*(1-low);p.shrug[s]=low*.08+run*.03*step;p.curl[s]=[.34+run*.75,.44+run*.7,.38+run*.3]}
 p.trigger={}
 m.kick=near(m.kick,0,13,dt);if(m.pumpT>0)m.pumpT-=dt
 if(m.hold!=='pistol')m.put=m.two=0
 if(m.hold==='pistol'&&b.gun)holdGun(b,dt,step,go,run,low)
 if(m.hold==='torch'){const h=p.hand[1];h.at=V(.235,p.hip.y+.245+step*.007*go,.265+low*.1);h.way=V(-.92,.10,.12+0);h.back=V(-.12,.12,1);h.pole=V(.55,-.9,-.35);p.curl[1]=[1.35,1.35,.75]}
 if(b.cls)stanceFrame(b);restArms(b);joltFrame(b,dt)}
const gripPistol=new THREE.Matrix4().makeBasis(V(0,-1,0),V(1,0,0),V(0,0,1)).setPosition(.022,-.030,.074).multiply(new THREE.Matrix4().makeRotationX(-.16)) // the gun sits in the right hand: its top is on the thumb side
const gripTorch=new THREE.Matrix4().makeBasis(V(0,0,1),V(0,1,0),V(-1,0,0)).setPosition(0,-.030,.084)
function hand(b,s,name){const t=thing(name,name==='torch'?stuff:stuff);t.matrixAutoUpdate=false;t.matrix.copy(name==='torch'?gripTorch:gripPistol);b.give(s,t);return t}
