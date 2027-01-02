'use strict'
// A body that has let go: a real ragdoll. Thirteen solid parts with a weight of their own, hung together at the true joints. Every joint has its own range (knees and elbows are hinges,
// hips, shoulders, neck and back a cone and a twist), muscles let go over the first half second, and joints stay a little stiff after that. Small steps with one pass each (XPBD).
// Parts live in the unposed body's own space, just like the bones, so a part's turn IS the bone's turn and nothing jumps when somebody lets go
const TOE=[.115,.02,.135],ragX=V(),ragY=V(),ragZ=V(),ragR=V(),ragS=V(),ragQ=new THREE.Quaternion,ragE=new THREE.Quaternion,ragT=new THREE.Quaternion,ragF=new THREE.Quaternion
// [bone it is taken from, weight, middle, reach, round places that touch things: x y z radius grip]
const PARTS_=(()=>{const mid=(a,b,k=.5)=>a.clone().lerp(b,k),l=[[0,13,V(0,.97,0),.13,[[.085,.93,0,.105,.6],[-.085,.93,0,.105,.6],[0,1.03,0,.105,.6]]],[2,24,V(0,1.27,-.01),.17,[[.09,1.32,0,.105,.6],[-.09,1.32,0,.105,.6],[0,1.17,0,.11,.6],[.175,1.405,-.012,.07,.6],[-.175,1.405,-.012,.07,.6]]],[4,5.5,V(0,1.64,.005),.10,[[0,1.665,.012,.10,.5],[0,1.57,.03,.06,.5]]]]
 for(const s of [1,-1]){const S=at(SHO,s),E=at(ELB,s),W=at(WRI,s),H=at(HIP,s),K=at(KNEE,s),A=at(ANK,s),T=at(TOE,s),hand=W.clone().addScaledVector(W.clone().sub(E).normalize(),.10),P=(p,r,g)=>[p.x,p.y,p.z,r,g]
  l.push([ARMS[s]+1,2.4,mid(S,E),.11,[P(E,.046,.12)]],[ARMS[s]+2,2,mid(E,W,.6),.12,[P(W,.036,.1),P(hand,.036,.1)]],[LEGS[s],9,mid(H,K,.45),.17,[P(mid(H,K),.075,.6),P(K,.06,.6)]],[LEGS[s]+1,3.8,mid(K,A,.45),.16,[P(A,.048,.6)]],[LEGS[s]+2,1.3,mid(A,T),.08,[P(T,.022,.95),[s*.10,.035,-.055,.035,.95]]])}
 return l})()
// what hangs on what: [parent, part, where, the way the part runs, the axis it bends about, bend from..to, sideways (+ is outward), twist, how long the muscles hold, how stiff the dead joint is]
const JOINTS_=(()=>{const x=V(1,0,0),up=V(0,1,0),l=[[0,1,V(0,1.07,-.01),up,x,[-.35,.80],[-.38,.38],[-.45,.45],.34,.10],[1,2,V(0,1.49,-.015),up,x,[-.55,.60],[-.45,.45],[-.95,.95],.22,.06]]
 ;[1,-1].forEach((s,i)=>{const o=3+i*5,S=at(SHO,s),E=at(ELB,s),W=at(WRI,s),H=at(HIP,s),K=at(KNEE,s),A=at(ANK,s),ua=E.clone().sub(S).normalize(),fa=W.clone().sub(E).normalize(),th=K.clone().sub(H).normalize(),sh=A.clone().sub(K).normalize(),out=(a,b)=>s>0?[a,b]:[-b,-a]
  l.push([1,o,S,ua,x,[-2.1,.75],out(-.55,1.15),[-.9,.9],.12,.035],[o,o+1,E,fa,ua.clone().cross(fa).normalize(),[-.20,1.95],[0,0],[-.25,.25],.12,.035],[0,o+2,H,th,x,[-1.85,.30],out(-.25,.70),[-.45,.45],.16,.07],[o+2,o+3,K,sh,x,[.05,2.35],[0,0],[-.06,.06],.10,.05],[o+3,o+4,A,V(0,-1,0),x,[-.35,.75],out(-.2,.2),[-.25,.25],.20,.08])})
 return l.map(([a,b,p,d,ax,X,Y,Z,hold,rub])=>{const z=d.clone().normalize(),x=ax.clone().addScaledVector(z,-ax.dot(z)).normalize(),y=z.clone().cross(x),F=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));return{a,b,F,I:F.clone().invert(),ra:p.clone().sub(PARTS_[a][2]),rb:p.clone().sub(PARTS_[b][2]),X,Y,Z,hold,rub}})})()
// the places others ask for, by number: hips 0 1, shoulders 2 3, neck 4, head 5, elbows 6 7, wrists 8 9
const SHOW_=[[0,HIP,1],[0,HIP,-1],[1,SHO,1],[1,SHO,-1],[1,[0,1.475,-.018],1],[2,[0,1.665,.005],1],[4,ELB,1],[9,ELB,-1],[4,WRI,1],[9,WRI,-1]].map(([i,q,s])=>[i,at(q,s).sub(PARTS_[i][2])])
// arms against the trunk, knee against knee: two round places that may not share room [part, place, part, place]
const APART=[[4,0,0,0],[4,0,0,2],[4,0,1,2],[4,1,0,0],[4,1,1,2],[9,0,0,1],[9,0,0,2],[9,0,1,2],[9,1,0,1],[9,1,1,2],[3,0,1,2],[8,0,1,2],[5,1,10,1],[6,0,11,0],[5,1,11,0],[10,1,6,0],[4,0,1,0],[4,1,1,0],[9,0,1,1],[9,1,1,1],[4,0,1,5],[4,1,1,5],[9,0,1,6],[9,1,1,6],[4,1,0,2],[9,1,0,2],[3,0,1,5],[8,0,1,6]]
const turnBy=(q,x,y,z)=>{const a=q.x,b=q.y,c=q.z,d=q.w;q.set(a+.5*(x*d+y*c-z*b),b+.5*(y*d+z*a-x*c),c+.5*(z*d+x*b-y*a),d-.5*(x*a+y*b+z*c)).normalize()}
class Limp{
 // push: {at, dir, power} in the world; v: how fast the body was going
 constructor(b,v,push){this.b=b;this.t=0;this.still=0;this.tips=0;this.acc=0;this.X=SHOW_.map(()=>V());b.g.updateMatrixWorld(true);const G=b.g.quaternion,one=V()
  this.P=PARTS_.map(([bone,m,c,r,l],n)=>{const touch=ragTouch(b,n,l),q=new THREE.Quaternion,x=V();b.bones[bone].matrixWorld.decompose(x,q,one);x.copy(c).applyMatrix4(b.bones[bone].matrixWorld).applyMatrix4(b.g.matrixWorld);q.premultiply(G);return{x,q,px:x.clone(),pq:q.clone(),v:v?v.clone():V(),w:V(),m:1/m,i:1/(m*r*r),c,touch:touch.map(t=>({p:V(t[0],t[1],t[2]).sub(c),r:t[3],grip:t[4]}))}})
  this.J=JOINTS_.map(j=>({...j,rest:this.P[j.a].q.clone().invert().multiply(this.P[j.b].q),hold:j.hold*rnd(.7,1.35)})) // never both legs at the same moment
  // where the hands and collar bones were, compared with the parts that carry them: they ease off
  this.ease=[1,-1].map(s=>{const q=i=>new THREE.Quaternion().setFromRotationMatrix(b.bones[i].matrixWorld);return[q(ARMS[s]+2).invert().multiply(q(ARMS[s]+3)),q(2).invert().multiply(q(ARMS[s]))]})
  const f=V(0,0,1).applyQuaternion(G);for(const k of [5,10])this.P[k].v.addScaledVector(f,rnd(.5,1.1));if(push)this.hit(push.at,push.dir,push.power,.22);this.seat()}
 // a blow: the part that is struck takes most of it, and is turned by it
 hit(p,dir,power,all){let n=null,nd=9;for(const P of this.P){const d=P.x.distanceTo(p);P.v.addScaledVector(dir,power*Math.exp(-d*d/.09)+power*all);if(d<nd){nd=d;n=P}}if(n)n.w.add(ragR.copy(p).sub(n.x).cross(dir).multiplyScalar(power*14)).clampLength(0,12)}
 kickAt(p,dir,power){this.still=0;this.t=Math.min(this.t,5);this.hit(p,dir,power,0)}
 shift(d){for(const P of this.P){P.x.add(d);P.px.add(d)}this.seat()}
 seat(){for(let i=0;i<SHOW_.length;i++){const [k,r]=SHOW_[i];this.X[i].copy(r).applyQuaternion(this.P[k].q).add(this.P[k].x)}}
 frame(dt){this.t=this.pull?Math.min(this.t+dt,5):this.t+dt;if(this.still>.35&&!this.pull)return false;this.around();this.acc=Math.min(.05,this.acc+dt);let n=0;while(this.acc>=1/240){this.acc-=1/240;this.tick(1/240);n++}
  let fast=0;for(const P of this.P)fast=Math.max(fast,P.v.lengthSq(),P.w.lengthSq()*.02);if(n){if(fast<.006&&this.t>.8)this.still+=dt;else this.still=0}if(this.t>7)this.still=1;this.seat()
  // nobody dead stays sitting up by chance: a push the way they lean
  const n_=this.X[4],hip=this.P[0].x;if(this.still>.05&&this.tips<3&&!this.pull&&n_.y-rise(n_.x,n_.z)>.30){this.tips++;this.still=0;ragX.set(n_.x-hip.x,0,n_.z-hip.z);if(ragX.length()<.03)ragX.set(0,0,1).applyQuaternion(this.P[1].q).setY(0);ragX.normalize();this.P[1].v.addScaledVector(ragX,1);this.P[2].v.addScaledVector(ragX,1.2);this.P[3].v.addScaledVector(ragX,1);this.P[8].v.addScaledVector(ragX,1)}return true}
 // the boxes near enough to matter are looked up once per picture
 around(){const l=this.near||(this.near=[]),x=this.P[0].x;l.length=0;for(let i=Math.floor((x.x-1.3)/2);i<=Math.floor((x.x+1.3)/2);i++)for(let j=Math.floor((x.z-1.3)/2);j<=Math.floor((x.z+1.3)/2);j++){const c=HASH.get(i*4096+j);if(c)for(const s of c)if(!s.off&&s.x0<x.x+1.3&&s.x1>x.x-1.3&&s.z0<x.z+1.3&&s.z1>x.z-1.3&&!l.includes(s))l.push(s)}}
 tick(h){const P=this.P,J=this.J,t=this.t
  for(const p of P){p.px.copy(p.x);p.pq.copy(p.q);p.v.y-=9.8*h;p.v.clampLength(0,9);p.w.clampLength(0,16);p.x.addScaledVector(p.v,h);turnBy(p.q,p.w.x*h,p.w.y*h,p.w.z*h)}
  if(this.pull)for(const q of this.pull){const p=P[SHOW_[q.i][0]];ragR.copy(SHOW_[q.i][1]).applyQuaternion(p.q);ragX.copy(q.to).sub(p.x).sub(ragR);const d=ragX.length();if(d>1e-5)this.press(p,null,ragR,null,ragX.divideScalar(d),Math.min(d*.3,.02))}
  for(const j of J)this.range(j,t)
  for(const j of J){const a=P[j.a],b=P[j.b];ragR.copy(j.ra).applyQuaternion(a.q);ragS.copy(j.rb).applyQuaternion(b.q);ragX.copy(b.x).add(ragS).sub(a.x).sub(ragR);const d=ragX.length();if(d>1e-7)this.press(a,b,ragR,ragS,ragX.divideScalar(d),d)}
  for(const [a,i,b,k] of APART){const A=P[a],B=P[b],s=A.touch[i],u=B.touch[k];ragR.copy(s.p).applyQuaternion(A.q);ragS.copy(u.p).applyQuaternion(B.q);ragX.copy(A.x).add(ragR).sub(B.x).sub(ragS);const d=ragX.length(),o=s.r+u.r-.015-d;if(o>0&&d>1e-5)this.press(A,B,ragR,ragS,ragX.divideScalar(d),Math.min(o*.3,.002))}
  for(const p of P)for(const s of p.touch)this.land(p,s)
  for(const p of P){p.v.subVectors(p.x,p.px).divideScalar(h);ragQ.copy(p.pq).invert().premultiply(p.q);const k=(ragQ.w<0?-2:2)/h;p.w.set(ragQ.x*k,ragQ.y*k,ragQ.z*k)}
  // flesh is no rubber: neighbours soon turn together
  for(const j of J){const a=P[j.a],b=P[j.b],k=Math.min(.5,j.rub+.10*Math.exp(-t*5));ragX.subVectors(b.w,a.w).multiplyScalar(k/(a.i+b.i));a.w.addScaledVector(ragX,a.i);b.w.addScaledVector(ragX,-b.i)}
  const k=t>2?.985:.9985;for(const p of P){p.w.multiplyScalar(k);p.v.multiplyScalar(t>2?.995:.9995)}}
 // moves two parts so that the gap d along n closes; the lighter one, and the one struck off its middle, gives way more. b null: only a is pushed along n
 press(a,b,ra,rb,n,d){ragY.crossVectors(ra,n);const wa=a.m+a.i*ragY.lengthSq();let wb=0;if(b){ragZ.crossVectors(rb,n);wb=b.m+b.i*ragZ.lengthSq()}const l=d/(wa+wb),u=l*a.i;a.x.addScaledVector(n,l*a.m);turnBy(a.q,ragY.x*u,ragY.y*u,ragY.z*u);if(b){const w=-l*b.i;b.x.addScaledVector(n,-l*b.m);turnBy(b.q,ragZ.x*w,ragZ.y*w,ragZ.z*w)}}
 // a joint kept in its range: the turn between two parts is split into bend, sideways and twist, each is held between its stops, and both parts take their share of what was too much
 range(j,t){const a=this.P[j.a],b=this.P[j.b],W=a.i+b.i;if(t<j.hold*3){ragE.copy(a.q).multiply(j.rest);this.turn(a,b,ragE,W,.045*Math.exp(-t/j.hold))}
  ragQ.copy(a.q).multiply(j.F);ragT.copy(ragQ).invert().multiply(b.q).multiply(j.F);if(ragT.w<0)ragT.set(-ragT.x,-ragT.y,-ragT.z,-ragT.w)
  const n=Math.hypot(ragT.z,ragT.w)||1e-9,tz=2*Math.atan2(ragT.z,ragT.w);ragF.set(0,0,-ragT.z/n,ragT.w/n);ragE.copy(ragT).multiply(ragF);const s=Math.hypot(ragE.x,ragE.y),k=s>1e-6?2*Math.atan2(s,ragE.w)/s:2,x=ragE.x*k,y=ragE.y*k,X=clamp(x,j.X[0],j.X[1]),Y=clamp(y,j.Y[0],j.Y[1]),Z=clamp(tz,j.Z[0],j.Z[1]);if(X===x&&Y===y&&Z===tz)return
  const g=Math.hypot(X,Y),q=g>1e-6?Math.sin(g/2)/g:.5;ragE.set(X*q,Y*q,0,Math.cos(g/2));ragT.set(0,0,Math.sin(Z/2),Math.cos(Z/2));ragQ.multiply(ragE).multiply(ragT).multiply(j.I);ragE.copy(ragQ);this.turn(a,b,ragE,W,lerp(.05,.6,clamp(t/.3)))}
 turn(a,b,goal,W,k){ragF.copy(b.q).invert().premultiply(goal);const m=(ragF.w<0?-2:2)*k/W,x=ragF.x*m,y=ragF.y*m,z=ragF.z*m;turnBy(b.q,x*b.i,y*b.i,z*b.i);turnBy(a.q,-x*a.i,-y*a.i,-z*a.i)}
 // one round place against the floor and the boxes round about
 land(p,s){ragR.copy(s.p).applyQuaternion(p.q);let x=p.x.x+ragR.x,y=p.x.y+ragR.y,z=p.x.z+ragR.z;const f=rise(x,z)+s.r-y;if(f>0)this.out(p,s,0,1,0,f)
  for(const b of this.near){const r=s.r;if(x<b.x0-r||x>b.x1+r||z<b.z0-r||z>b.z1+r||y<b.y0-r||y>b.y1+r)continue;let nx=x-clamp(x,b.x0,b.x1),ny=y-clamp(y,b.y0,b.y1),nz=z-clamp(z,b.z0,b.z1),d=Math.hypot(nx,ny,nz);if(d>=r)continue
   if(d>1e-5){nx/=d;ny/=d;nz/=d;d=r-d}else{nx=-1;ny=nz=0;d=x-b.x0;if(b.x1-x<d){d=b.x1-x;nx=1}if(z-b.z0<d){d=z-b.z0;nx=0;nz=-1}if(b.z1-z<d){d=b.z1-z;nx=0;nz=1}if(!b.wall&&b.y1-y<d){d=b.y1-y;nx=nz=0;ny=1}d+=r}
   this.out(p,s,nx,ny,nz,d);ragR.copy(s.p).applyQuaternion(p.q);x=p.x.x+ragR.x;y=p.x.y+ragR.y;z=p.x.z+ragR.z}}
 // a push out of something solid never becomes speed: what lies deep is moved together with where it was
 out(p,s,nx,ny,nz,d){if(d>.012){const e=Math.min(d-.012,.006);p.x.x+=nx*e;p.x.y+=ny*e;p.x.z+=nz*e;p.px.x+=nx*e;p.px.y+=ny*e;p.px.z+=nz*e}
  ragX.set(nx,ny,nz);ragR.copy(s.p).applyQuaternion(p.q).addScaledVector(ragX,-s.r);d=Math.min(d,.008);this.press(p,null,ragR,null,ragX,d)
  // what touches, sticks: cloth and shoes on a floor
  ragS.copy(s.p).applyQuaternion(p.pq).add(p.px);ragR.copy(s.p).applyQuaternion(p.q);ragX.copy(p.x).add(ragR).sub(ragS);const o=ragX.x*nx+ragX.y*ny+ragX.z*nz;ragX.x-=nx*o;ragX.y-=ny*o;ragX.z-=nz*o;const l=ragX.length();if(l<1e-7)return;ragR.x-=nx*s.r;ragR.y-=ny*s.r;ragR.z-=nz*s.r;this.press(p,null,ragR,null,ragX.divideScalar(-l),Math.min(l,s.grip*d))}
 // the parts are the bones: only the small ones between are worked out
 pose(){const b=this.b,I=b.g.matrixWorld.clone().invert(),G=b.g.quaternion.clone().invert(),P=this.P.map(p=>({q:G.clone().multiply(p.q),x:p.x.clone().applyMatrix4(I),c:p.c})),go=(i,p)=>p.clone().sub(P[i].c).applyQuaternion(P[i].q).add(P[i].x),hq=P[0].q,cq=P[1].q,lq=P[2].q,neck=go(1,NECK),head=go(2,HEAD),chest=go(1,CHEST),soft=Math.exp(-this.t*7)
  b.set(0,hq,HIPS,go(0,HIPS));b.set(1,hq.clone().slerp(cq,.5),SPINE,go(0,SPINE).lerp(go(1,SPINE),.5));b.set(2,cq,CHEST,chest);b.set(3,cq.clone().slerp(lq,.5),NECK,neck);b.set(4,lq,HEAD,head);b.head.matrix.compose(head.clone().add(V(0,-.012,.004).applyQuaternion(lq)),lq,ONE);b.head.matrixWorldNeedsUpdate=true;b.lowHead.matrix.copy(b.head.matrix);b.lowHead.matrixWorldNeedsUpdate=true;b.eye=head.clone().add(V(0,.11,.06).applyQuaternion(lq));b.chest={q:cq,at:chest}
  ;[1,-1].forEach((s,i)=>{const B=BIND[s],o=3+i*5,[hand,collar]=this.ease[i],r=V(s*.03,1.43,-.01),e=new THREE.Quaternion,wq=P[o+1].q.clone().multiply(e.clone().slerp(hand,soft)),W=go(o+1,B.W);b.set(ARMS[s],cq.clone().multiply(e.clone().slerp(collar,soft)),r,go(1,r));b.set(ARMS[s]+1,P[o].q,B.S,go(o,B.S));b.set(ARMS[s]+2,P[o+1].q,B.E,go(o+1,B.E));b.set(ARMS[s]+3,wq,B.W,W);b.p.curl[s]=[.45,.5,.25];b.fingers(s,wq,W);b.hold[s].matrix.compose(W,wq.clone().multiply(B.hq),ONE);b.hold[s].matrixWorldNeedsUpdate=true
   b.set(LEGS[s],P[o+2].q,B.H,go(o+2,B.H));b.set(LEGS[s]+1,P[o+3].q,B.K,go(o+3,B.K));b.set(LEGS[s]+2,P[o+4].q,B.A,go(o+4,B.A));const t=V(s*.12,.02,.085);b.set(LEGS[s]+3,P[o+4].q,t,go(o+4,t))})
  b.mesh.skeleton.update();if(b.worn)b.worn(b)}
}
// ---- somebody lets go: from here the pose belongs to Limp. Whatever was in the hands falls by itself
function goLimp(b,at,yaw,v,push){b.g.position.copy(at);b.g.rotation.y=yaw;b.solve();b.g.updateMatrixWorld(true);for(const h of [b.gun,b.torch])if(h&&h.visible&&h.parent)toss(h,(v||V()).clone().add(V(rnd(-.4,.4),.5,rnd(-.4,.4))));return b.limp=new Limp(b,v,push)}
function limpFrame(b,at,dt){const l=b.limp;if(!l.frame(dt))return;at.set((l.X[0].x+l.X[1].x)/2,0,(l.X[0].z+l.X[1].z)/2);at.y=rise(at.x,at.z);b.g.position.copy(at);b.g.updateMatrixWorld(true);l.pose()}
const tossed=[];function toss(m,v){m.updateWorldMatrix(true,true);const W=m.matrixWorld.clone();HEIST.add(m);m.matrixAutoUpdate=true;W.decompose(m.position,m.quaternion,m.scale);tossed.push({m,v,w:rnd(-7,7),on:true})}
function tossFrame(dt){for(const o of tossed)if(o.on){const p=o.m.position;o.v.y-=9.8*dt;p.addScaledVector(o.v,dt);const q=push(p.clone(),.06);p.x=q.x;p.z=q.z;const f=rise(p.x,p.z);if(p.y<.016+f){p.y=.016+f;if(o.v.y<-.8){sfx(o.bag?'thump':heist.coin?.some(c=>c.m===o.m)?'toss':'tink',p);o.v.y*=-.22}else o.v.y=0;o.v.x*=.5;o.v.z*=.5}
  if(p.y<.12+f){const x=(o.bag?V(0,1,0):V(1,0,0)).applyQuaternion(o.m.quaternion),up=V(0,x.y<0&&!o.bag?-1:1,0),flat=new THREE.Quaternion().setFromUnitVectors(x,up).multiply(o.m.quaternion);o.m.quaternion.slerp(flat,1-Math.exp(-16*dt));if(p.y<.017+f&&o.v.length()<.05&&Math.abs(x.y)>.999)o.on=false}else o.m.rotateZ(o.w*dt)}}
