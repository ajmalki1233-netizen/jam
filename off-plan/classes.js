'use strict'
// The six classes: who they are made of, how they stand, and how their build shows through a disguise. Their models are more_class_<id>.js, only the chosen one is loaded
const CLASSES={
 bull:{name:'The Bull',body:'c_bull',head:['head_bull','tache_bull'],suit:'sea',dye:'black',hand:1,stance:{out:.17,shrug:.03},build:{chest:[1.15,1.17],waist:[1.20,1.22],neck:1.24,arm:1.17,fore:1.10,leg:1.15}},
 cat:{name:'The Cat',body:'c_cat',head:['head_cat','hair_cat'],suit:'charcoal',dye:'black',hand:.84,lady:true,cloth:'scarf',stance:{out:.02},build:{chest:[.86,.90],waist:[.80,.84],neck:.84,arm:.80,fore:.82,leg:.86}},
 ear:{name:'The Ear',body:'c_ear',head:['head_ear','hair_ear','loupe'],suit:'sea',dye:'white',cloth:'skirt',hand:.93,stance:{stoop:.20,tilt:.10},build:{chest:[.95,.98],waist:[.95,1.02],neck:.92,arm:.92,fore:.94,leg:.97,hump:.020}},
 face:{name:'The Face',body:'c_face',head:['head_face','hair_face'],suit:'cream',dye:'black',hand:.93,stance:{},build:{chest:[1.02,1],waist:[.95,.93],neck:1,arm:.96,fore:.97,leg:.95}},
 conjurer:{name:'The Conjurer',body:'c_conjurer',head:['head_conjurer','hair_conjurer','tophat'],suit:'charcoal',dye:'black',hand:.85,lady:true,stance:{out:.03},build:{chest:[.88,.92],waist:[.83,.86],neck:.86,arm:.84,fore:.86,leg:.88}},
 major:{name:'The Major',body:'c_major',head:['head_major','patch','hair_major','tache_major'],suit:'sea',dye:'white',cloth:'skirt',hand:.97,stance:{tall:.05},build:{chest:[1.03,1.02],waist:[.99,.98],neck:1,arm:1,fore:1,leg:.98}}}
function takeClassModels(){for(const k in propData)if(/^(c_|head_|hair_|tache_|patch|loupe|tophat)/.test(k)&&!peopleData[k])peopleData[k]=propData[k]}takeClassModels();const classReady=id=>!!CLASSES[id]&&!!peopleData[CLASSES[id].body] // Body looks for the light copies there
for(const c of Object.values(CLASSES))GRIP[c.body]=c.hand
const OVERHEAD=new Set(['loupe','tophat']) // comes off when a disguise brings a hat
// a disguise in this person's size: every vertex moves away from or towards the bone it belongs to. Hands, feet and lengths stay, so every grip and step still fits
function builtShape(name,id){const key=name+'@'+id;if(peopleData[key]||shapes[key])return key;for(const n of [name,name+'_low']){const g=shape(n),k=CLASSES[id].build,P=g.attributes.position.array,B=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,Q=new Int16Array(P),seg=[[SHO,ELB],[ELB,WRI]];const mix=(a,b,t)=>a+(b-a)*clamp(t),soft=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
  for(let i=0;i<P.length/3;i++){const x=P[i*3]/4000,y=P[i*3+1]/4000,z=P[i*3+2]/4000,s=x>0?1:-1;let up=0,fo=0,ha=0,th=0,tr=0;for(let j=0;j<4;j++){const b=B[i*4+j],w=W[i*4+j]/255;if(b>=23)th+=w;else if(b<5)tr+=w;else{const q=(b-5)%9;if(q===0)tr+=w;else if(q===1)up+=w;else if(q===2)fo+=w;else ha+=w}}
   let dx=0,dy=0,dz=0;{const t=soft(1.04,1.24,y),nk=soft(1.44,1.50,y),lo=soft(.80,.95,y),sx=mix(mix(mix(1,k.waist[0],lo),k.chest[0],t),k.neck,nk),sz=mix(mix(mix(1,k.waist[1],lo),k.chest[1],t),k.neck,nk);dx+=tr*x*(sx-1);dz+=tr*(z+.012)*(sz-1);if(k.hump&&z<0)dz-=tr*k.hump*Math.exp(-(((y-1.385)/.075)**2))}
   for(const [w,a,b,f0,f1] of [[up,...seg[0],k.arm,k.arm],[fo,...seg[1],k.arm,k.fore]]){if(!w)continue;const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[s*x-a[0],y-a[1],z-a[2]],t=(q[0]*e[0]+q[1]*e[1]+q[2]*e[2])/(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]),u=clamp(t),f=(f0+(f1-f0)*u-1)*(a===ELB?1-soft(.72,.96,t):1)*w;dx+=s*(q[0]-e[0]*u)*f;dy+=(q[1]-e[1]*u)*f;dz+=(q[2]-e[2]*u)*f}
   if(th){const u=clamp((.92-y)/.83),cx=s*(.092+.016*u),f=(k.leg-1)*soft(.10,.24,y)*th;dx+=(x-cx)*f;dz+=(z+.004)*f}
   Q[i*3]=Math.round((x+dx)*4000);Q[i*3+1]=Math.round((y+dy)*4000);Q[i*3+2]=Math.round((z+dz)*4000)}
  const o=new THREE.BufferGeometry;for(const a in g.attributes)o.setAttribute(a,a==='position'?new THREE.BufferAttribute(Q,3):g.attributes[a]);o.setIndex(g.index);o.boundingSphere=g.boundingSphere;shapes[n===name?key:key+'_low']=o}
 GRIP[key]=GRIP[name]||1;return key}
// the person of a class: in their own clothes, or in a disguise {body, hat, extra, swap}
function classBody(id,G,look={}){const C=CLASSES[id],hat=G?.hat,mask=look.mask,b=new Body(G?builtShape(G.body,id):C.body,{head:[...C.head.filter(n=>!(OVERHEAD.has(n)&&(G||hat))),G?.extra==='tache'&&C.head.some(n=>/tache/.test(n))?null:G?.extra||look.glass,mask?'mask':null,hat].filter(Boolean),swap:dyes(G?SUITS[G.swap]:SUITS[look.suit&&look.suit!=="teal"?look.suit:C.suit],look.tone,look.dye||C.dye)});if(hat)for(const q of [b.head,b.lowHead])for(const m of q.children)if(C.head.some(n=>n.startsWith('hair')&&[shapes[n],shapes[n+'_low']].includes(m.geometry)))m.scale.multiply(V(.97,.92,.96));b.lady=C.lady;b.cls=C;if(!G&&C.cloth)clothBones(b,C.cloth);return b}
// somebody nobody has met: all black, no face, no seams (ink.js). And out of the dark again
const shadow=b=>{b.mat.uniforms.swap.value=[V(-2,0,0),...b.mat.uniforms.swap.value.slice(1)]},light_=(b,c)=>{const C=CLASSES[c.id];b.mat.uniforms.swap.value=dyes(SUITS[C.suit],null,C.dye)}
// ---- cloth on bones of its own: 31 to 34 hang a skirt from the hips (front left, front right, back left, back right), 35 to 38 fold it at the knee, 39 swings the ends of a scarf. Worked out from the legs, nothing is simulated
const CL={q:new THREE.Quaternion,hip:new THREE.Quaternion,d:V(),f:V(),r:V(),to:V(),e:new THREE.Euler,inv:new THREE.Quaternion},KNOT=V(.04,1.474,.052)
function clothBones(b,kind){b.cloth={kind,vx:0,vz:0,ax:0,az:0,t:b.m?.t||0};const K=new THREE.Skeleton(b.bones,b.bones.map(()=>new THREE.Matrix4)),up=K.update;K.update=function(){clothFrame(b);up.call(this)};b.mesh.skeleton.dispose();b.mesh.bind(K,b.mesh.bindMatrix);b.low.bind(K,b.mesh.bindMatrix);b.solve()}
function clothFrame(b){const C=b.cloth,B=b.bones;if(C.kind==='scarf'){const m=b.m,dt=m?clamp(m.t-C.t,0,.05):0;if(m)C.t=m.t;const x=m?-m.vx*.16:0,z=m?clamp(-m.vz*.17,-.75,.3):0,hop=m?Math.sin(m.ph*12.566)*.16*m.go:0;if(dt){C.vz+=((z+hop-C.az)*90-C.vz*8)*dt;C.vx+=((clamp(x,-.5,.5)+hop*.4-C.ax)*90-C.vx*8)*dt;C.az+=C.vz*dt;C.ax+=C.vx*dt}
  const M=B[2].matrixWorld;CL.hip.setFromRotationMatrix(M);CL.q.copy(CL.hip).multiply(CL.inv.setFromEuler(CL.e.set(C.az,C.az*-.5,C.ax)));CL.to.copy(KNOT).applyMatrix4(M);b.set(39,CL.q,KNOT,CL.to);return}
 // the way the hips face, without their lean
 CL.hip.setFromRotationMatrix(B[0].matrixWorld);CL.f.set(0,0,1).applyQuaternion(CL.hip).setY(0);if(CL.f.lengthSq()<1e-4)CL.f.set(0,0,1);CL.f.normalize();const yaw=Math.atan2(CL.f.x,CL.f.z);CL.r.set(CL.f.z,0,-CL.f.x);const ang=i=>{CL.inv.setFromRotationMatrix(B[i].matrixWorld);CL.d.set(0,-1,0).applyQuaternion(CL.inv);return Math.atan2(CL.d.dot(CL.f),-CL.d.y)}
 const limp=b.limp;for(let i=0;i<2;i++){const s=i?-1:1,L=LEGS[s],th=ang(L),out=Math.asin(clamp(CL.d.dot(CL.r),-1,1)),sh=ang(L+1)
  for(const k of [0,2]){const up=limp?th:k?(th<0?th:th*.30):Math.max(th,-.04)+.03,low=limp?sh:k?Math.min(up*.5,Math.max(sh,-.9)*.75,.1):Math.max(sh,th*.22)+.05,P=at(HIP,s),K=at(KNEE,s);K.y=.53
   CL.q.setFromEuler(CL.e.set(-up,yaw,out*.9,'YXZ'));CL.to.copy(P).applyMatrix4(B[0].matrixWorld);b.set(31+k+i,CL.q,P,CL.to);CL.to.copy(K).applyMatrix4(B[31+k+i].matrixWorld);CL.q.setFromEuler(CL.e.set(-low,yaw,out*.6,'YXZ'));b.set(35+k+i,CL.q,K,CL.to)}}}
// how they stand, on top of what move() did. Called just before the body is solved
function stanceFrame(b){const S=b.cls?.stance;if(!S)return;const p=b.p,m=b.m,calm=(1-m.aim)*(1-m.low*.6);if(S.stoop){p.bend+=S.stoop*calm;p.lookPitch-=.02*calm}if(S.tall){p.bend-=S.tall*calm;p.lookPitch-=.03*calm}if(S.tilt)p.tilt=(p.tilt||0)+S.tilt*calm*(1-m.go*.6);for(const s of [1,-1]){const h=p.hand[s];if(h&&S.out)h.out=(h.out||0)+S.out*calm;if(S.shrug)p.shrug[s]+=S.shrug}}
// how each one stands in a line-up. After move(), instead of its own solve
const PORTRAIT={
 bull:p=>{for(const s of [1,-1]){Object.assign(p.hand[s],{out:.20,elbow:.30,swing:-.04,across:.05});p.curl[s]=[1.1,1.25,.85];p.foot[s].x=s*.145;p.foot[s].yaw=s*.26}p.hip.y-=.006;p.lookPitch=.02},
 cat:p=>{p.hand[-1]={at:V(-.200,1.015,.030),way:V(.30,-.55,.78),back:V(-1,.15,.05),pole:V(-1,-.1,-.55)};p.curl[-1]=[.5,.5,.2];p.hipRoll=-.07;p.side=.06;p.hip.x=-.025;p.lookYaw=.30;p.foot[1]={x:.135,y:0,z:.10,yaw:.35,pitch:.42,toe:.42};p.foot[-1].x=-.075},
 // both thumbs behind the bib of his apron, as old shopkeepers stand
 ear:p=>{for(const s of [1,-1]){p.hand[s]={at:V(s*.135,1.115,.165),way:V(-s*.62,-.72,.10),back:V(s*.25,.05,1),pole:V(s*1,-.45,-.35)};p.curl[s]=[.35,.5,.1]}p.tilt=-.07;p.bend=.12;p.foot[1].yaw=.30;p.foot[-1].yaw=-.24},
 face:p=>{p.hand[1]={at:V(.168,.945,.040),way:V(-.25,-1,.10),back:V(1,-.1,.25),pole:V(.75,-.2,-.9)};p.curl[1]=[.35,.45,.25];p.hipRoll=.05;p.hip.x=.02;p.side=-.05;p.tilt=.05;p.foot[-1]={x:-.13,y:0,z:.09,yaw:-.38,pitch:0,toe:0}},
 conjurer:p=>{p.hand[1]={at:V(.560,1.330,.200),way:V(1,.22,.25),back:V(.1,-1,-.1),pole:V(.2,-1,-.2)};p.curl[1]=[.10,.10,-.1];p.hand[-1]={at:V(-.020,1.085,.215),way:V(1,-.12,.10),back:V(-.05,.25,1),pole:V(-1,-.5,-.1)};p.curl[-1]=[.25,.2,.1];p.twist=.10;p.lookYaw=.14;p.lookPitch=-.06;p.foot[1].yaw=.4},
 major:p=>{for(const s of [1,-1]){Object.assign(p.hand[s],{out:-.015,elbow:.14,swing:.02});p.curl[s]=[.5,.45,.25];p.foot[s]={x:s*.075,y:0,z:0,yaw:s*.30,pitch:0,toe:0}}p.bend=-.06;p.hip.y+=.006;p.lookPitch=-.04}}
function portrait(b,id){move(b,.001);PORTRAIT[id]?.(b.p);b.solve()}
