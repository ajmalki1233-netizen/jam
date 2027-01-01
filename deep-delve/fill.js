'use strict'
// The shovel: puts dug ground back exactly as it was before anyone dug there. It never makes more than that, so caves stay open and the camp ends up as flat as on the first day.
// A throw takes 1 dirt, which comes from digging or from the shop.
const DIRT_MOST=99,THROW=1.16,FLIGHT=.27,FILL=1.3,LID=2.6,spade=()=>BELT[held]==='dirt'
// ---- the ground itself
const heaped=groundMaterial.clone();heaped.uniforms=U;heaped.defines={CRACKED:1,HEAPED:1}
// an egg of old ground around x,y,z: r wide, deep below. room(x,y,z): how far inside the allowed space a spot is. Returns how much room was filled, or null where the ground is not loaded
function refill(x,y,z,r,deep,room){const {S,V,P,P2,PAD,N}=core,R=r+1,D=deep+1,pad=PAD*V,touched=[]
 for(let cx=Math.floor((x-R-pad)/S);cx<=Math.floor((x+R+pad)/S);cx++)for(let cy=Math.floor((y-D-pad)/S);cy<=Math.floor((y+R+pad)/S);cy++)for(let cz=Math.floor((z-R-pad)/S);cz<=Math.floor((z+R+pad)/S);cz++){const k=CK(cx,cy,cz);if(!dug.has(k))continue;const c=chunks.get(k);if(!c?.v)return null;touched.push(c)}
 let put=0;const now=U.time.value;for(const c of touched){const ox=c.x*S-pad,oy=c.y*S-pad,oz=c.z*S-pad,list=core.rooms(ox,oy,oz,ox+P*V,oy+P*V,oz+P*V,3),old=c.v.slice(),lo=(a,o,q)=>Math.max(0,Math.ceil((a-q-o)/V)),hi=(a,o,q)=>Math.min(P-1,Math.floor((a+q-o)/V)),inside=i=>i>=PAD&&i<PAD+N;let any=false
  for(let k=lo(z,oz,R);k<=hi(z,oz,R);k++)for(let i=lo(x,ox,R);i<=hi(x,ox,R);i++){const wx=ox+i*V,wz=oz+k*V,h=core.height(wx,wz);for(let j=lo(y,oy,D);j<=hi(y,oy,R);j++){const wy=oy+j*V,o=i+j*P+k*P2,dy=wy-y,egg=r-Math.hypot(wx-x,wz-z,dy<0?dy*r/deep:dy)+core.noise(wx*1.3,wy*1.3,wz*1.3)*.25;const most=c.v[o]>-35?Math.max(egg,Math.min(.3,egg+.75)):egg,may=Math.min(most,room(wx,wy,wz));if(may*100<=c.v[o])continue // thin gaps close a little further out, or a crack would stay all round
   const d=Math.max(-127,Math.min(127,Math.round(Math.min(may,core.density(wx,wy,wz,h,list))*100)))||1;if(d>c.v[o]){if(c.v[o]<0&&d>0&&inside(i)&&inside(j)&&inside(k))put++;c.v[o]=d;any=true}}}
  if(any){const m=core.mesh(c.v,c.x,c.y,c.z);setMesh(c,m);if(m){c.mesh.geometry.setAttribute('rise',new THREE.BufferAttribute(risen(m,old,c,x,z,now),4));c.mesh.material=heaped}c.rising=now+FRESH_FOR;dirty.add(c.k)}}
 return put}
const FRESH_FOR=7
// for every corner of the new surface: the way back to where the surface was, and when it sets off. The shader does the rest, so the ground swells on every frame without being built again
function risen(m,old,c,x,z,now){const {S,V,P,P2,PAD}=core,n=m.pos.length/3,out=new Float32Array(n*4),at=(X,Y,Z)=>{const i=Math.max(0,Math.min(P-2,X|0)),j=Math.max(0,Math.min(P-2,Y|0)),k=Math.max(0,Math.min(P-2,Z|0)),a=X-i,b=Y-j,w=Z-k,o=i+j*P+k*P2,l=(t,p,q)=>p+t*(q-p);return l(w,l(b,l(a,old[o],old[o+1]),l(a,old[o+P],old[o+P+1])),l(b,l(a,old[o+P2],old[o+P2+1]),l(a,old[o+P2+P],old[o+P2+P+1])))}
 for(let q=0;q<n;q++){const X=m.pos[q*3]/V+PAD,Y=m.pos[q*3+1]/V+PAD,Z=m.pos[q*3+2]/V+PAD,d=-at(X,Y,Z)/100;out[q*4+3]=now+Math.min(.12,Math.hypot(m.pos[q*3]+c.x*S-x,m.pos[q*3+2]+c.z*S-z)*.07);if(d<.03)continue
  let gx=at(X+1,Y,Z)-at(X-1,Y,Z),gy=at(X,Y+1,Z)-at(X,Y-1,Z),gz=at(X,Y,Z+1)-at(X,Y,Z-1);const l=Math.hypot(gx,gy,gz);if(l<4){gx=-m.nrm[q*3];gy=-m.nrm[q*3+1];gz=-m.nrm[q*3+2]}const k=d/(Math.hypot(gx,gy,gz)||1);out[q*4]=gx*k;out[q*4+1]=gy*k;out[q*4+2]=gz*k}
 return out}

// ---- where the next throw goes
// is there ground gone within r of a spot, where a throw could put it back? Asked on the chunks' own grid, so a cave wall is never taken for a hole
function missing(x,y,z,r=.9){const {S,V,P,P2,PAD,N}=core,list=core.rooms(x-r,y-r,z-r,x+r,y+r,z+r,3),free=aroundMe(),q=a=>[Math.ceil((a-r)/V),Math.floor((a+r)/V)],[i0,i1]=q(x),[j0,j1]=q(y),[k0,k1]=q(z);let n=0
 for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const wx=i*V,wz=k*V,h=core.height(wx,wz);for(let j=j0;j<=j1;j++){const wy=j*V;if(Math.hypot(wx-x,wy-y,wz-z)>r)continue;const cx=Math.floor(i/N),cy=Math.floor(j/N),cz=Math.floor(k/N),key=CK(cx,cy,cz),c=dug.has(key)&&chunks.get(key);if(c?.v&&c.v[i-cx*N+PAD+(j-cy*N+PAD)*P+(k-cz*N+PAD)*P2]<0&&free(wx,wy,wz)>.05&&core.density(wx,wy,wz,h,list)>.05&&++n>1)return true}}return false}
// from above, the mouth of a hole counts as ground: a shaft is closed at the top, starting from its edge, however deep it goes
function aimFill(){look();const o=camera.position,far=4.8;let t=strike(o,dir,far),deep=FILL,edge=false
 if(me.p.y>core.height(o.x,o.z)-.6)for(let s=.5;s<far&&(t<0||s<t-.3);s+=.1){const x=o.x+dir.x*s,y=o.y+dir.y*s,z=o.z+dir.z*s;if(y<core.height(x,z)-.1){if(solid(x,y,z)>-1.1){t=s;deep=LID}else edge=t<0;break}}
 if(t<0)return{why:edge?'Start at the edge of the hole.':''}
 const p=new V3().copy(o).addScaledVector(dir,t);if(props.some(q=>(q.t==='station'||q.t==='rig')&&q.g.position.distanceTo(p)<FILL+1.6))return{why:'Too close to your '+(props.find(q=>(q.t==='station'||q.t==='rig')&&q.g.position.distanceTo(p)<FILL+1.6).t==='rig'?'rig.':'station.')}
 return missing(p.x,p.y,p.z)?{ok:true,p,deep}:{p,why:'Nothing is missing here.'}}
let aimT=0
function aimSpade(){if(throwT>0||!G.stock.dirt){ghost.visible=false;if(!throwT)plan=null;return}if(performance.now()<aimT&&plan)return;aimT=performance.now()+70;plan=aimFill();ghost.visible=!!plan.ok;if(!plan.ok)return
 if(ghostOf!=='dirt'){if(ghostOf==='ladder')ghost.children[0].geometry.dispose();ghostOf='dirt';ghost.clear();ghost.add(thing('soil',ghostMaterial))}ghost.position.copy(plan.p);ghost.rotation.y=0;ghost.scale.set(7,4,5.4);U.ghost.value=1}

// ---- a throw lands
// dirt never lands on a station or a rig, and never closes round the miner: it lifts the boots a little each time (a bit more than one step of the grid, or nothing would change), as long as there is room overhead
function aroundMe(){const {x,y,z}=me.p,top=BALLS[2][0]+BALLS[2][1],up=[.2,.4,.62].every(q=>solid(x,y+top+q,z)<-.03),foot=y+(up?.47:-.05),head=y+(me.duck?2.2:3.2);const near1=props.filter(q=>(q.t==='station'||q.t==='rig')&&q.g.position.distanceTo(me.p)<14)
 return(a,b,c)=>{let m=Math.max(foot-b,b-head,Math.hypot(a-x,c-z)-.75);for(const q of near1)m=Math.min(m,Math.max(q.y-b,b-q.y-2.7,Math.hypot(a-q.x,c-q.z)-1.9));return m}}
function land(a){const {p,deep}=a,put=refill(p.x,p.y,p.z,FILL,deep,aroundMe());if(!put){sound('digsoil',.35);return false}
 G.stock.dirt--;changed(p.x,p.y,p.z,deep)
 for(const c of chunks.values())for(const o of c.things||[])if(o.mesh&&p.distanceToSquared(o.mesh.position)<12&&solid(o.x+o.n[0]*.3,o.y+o.n[1]*.3,o.z+o.n[2]*.3)>.15)hideThing(o)
 // what stood in the hole goes back into the pack once most of it is under
 for(const o of [...props]){if(o.t==='station'||o.t==='rig'||p.distanceTo(tmp.set(o.x,clamp(p.y,o.y,o.t==='ladder'?ladderTop(o):o.y),o.z))>deep+1)continue;let n=0,all=0;for(const h of o.t==='ladder'?[.3,.9,1.5,2.1,2.7]:o.t==='sign'?[.5,.9]:[-.2]){const y=o.y+h,w=o.t==='ladder'?outAt(o,y)+.06:o.t==='lantern'?.2:0;all++;if(solid(o.x+(o.nx||0)*w,y,o.z+(o.nz||0)*w)>.02)n++}if(n*2>all){unbuild(o);G.stock[o.t]++;float('+ '+STOCK[o.t].name);sound('pickup',.6)}}
 U.heap.value[heapNo++%HEAPS].set(p.x,p.y,p.z,U.time.value);for(const s of U.scar.value)if(p.distanceTo(tmp.set(s.x,s.y,s.z))<FILL+.4)s.w=-99
 p.y+=.15;sound('heap',.95,rnd(1.1,.9));burst(p,Y,6,DUST,1.1);breakOff(p,7,Y,0,.05);chips(p,12,Y,EARTH,.55);me.shake=Math.max(me.shake,.14)
 a.done=!missing(p.x,p.y-.4,p.z,2);hud();return true}
function pat(a){blow(.85,.045);sound('pat',1,rnd(1.06,.94));if(!a)return
 for(let i=0;i<14;i++){const t=i/14*6.283+rnd(.2,-.2);tmp2.set(Math.cos(t)*rnd(2.9,2.1),rnd(.5,.15),Math.sin(t)*rnd(2.9,2.1));bit(1,tmp.copy(a.p).add(new V3(Math.cos(t)*.35,.1,Math.sin(t)*.35)),tmp2,rnd(.11,.06),rnd(.42,.26),DUST,-.03,1.1)}chips(a.p,8,Y,EARTH,.7)
 if(a.done){sound('level',.8);float('Good as new');sparks(a.p,12,Y,[1,.88,.55])}}

// ---- the hands. [when, x,y,z, tilt, turn, roll, how fast it runs through (0 stops)]
// Draw back with the weight low, fling with the hips, let the blade follow through and roll over, lift it, slap the earth flat, then dip into the sack for the next load
const SPADE=[[0,.25,-.30,-.50,-1.36,.34,.04,1],[.13,.31,-.36,-.36,-1.58,.48,.18,0],[.26,.20,-.20,-.62,-.98,.16,-.20,1.15],[.35,.17,-.12,-.68,-.68,.08,-.66,.25],[.49,.19,-.03,-.58,-.80,.16,-.16,.1],[.575,.17,-.22,-.66,-1.50,.20,.0,9],[.64,.17,-.235,-.67,-1.55,.20,.0,0],[.80,.34,-.66,-.30,-2.02,.62,.34,.5],[1,.25,-.30,-.50,-1.36,.34,.04,1]],AT_RELEASE=.265,AT_PAT=.575,AT_DIP=.79
const spade6=SPADE[0].slice(1,7);let throwT=0,released=true,patted=true,dipped=true,loadK=1,aimed=null,landed=null
function track(t,o){let i=0;while(i<SPADE.length-2&&t>SPADE[i+1][0])i++;const a=SPADE[i],b=SPADE[i+1],h=b[0]-a[0],s=(t-a[0])/h,n=SPADE.length-1
 const slopeAt=(j,c,into)=>{const q=SPADE[j],k=q[7];if(k===9)return into?(q[c]-SPADE[j-1][c])/(q[0]-SPADE[j-1][0])*2:0;const e=j?SPADE[j-1]:[SPADE[n-1][0]-1,...SPADE[n-1].slice(1)],f=j<n?SPADE[j+1]:[1+SPADE[1][0],...SPADE[1].slice(1)];return(f[c]-e[c])/(f[0]-e[0])*k}
 for(let c=1;c<7;c++){const m=slopeAt(i,c,false)*h,w=slopeAt(i+1,c,true)*h,s2=s*s,s3=s2*s;o[c-1]=a[c]*(2*s3-3*s2+1)+m*(s3-2*s2+s)+b[c]*(3*s2-2*s3)+w*(s3-s2)}}
let soilMesh=null
const EARTH=[.46,.26,.17],DUST=[.54,.38,.27],FRONT=new V3(-.5,-.74,-.02)
function wieldSpade(){toolMesh=thing('shovel',handMat);soilMesh=thing('soil',handMat);soilMesh.position.set(0,.485,.012);soilMesh.rotation.x=Math.PI/2;toolMesh.add(soilMesh);grip.add(toolMesh,right,left);right.position.set(0,-.332,0);right.rotation.set(0,0,-Math.PI/2);left.position.set(0,.05,.006);left.rotation.set(0,1.15,0);throwT=0;released=patted=dipped=true;loadK=G.stock.dirt?1:0}
// held down, it goes on with every hole the eye passes over
let nagged=false
function workSpade(){if(!holding)nagged=false;if(!holding||throwT>0||raise<1)return;if(!G.stock.dirt){holding=false;sound('clang',.3);say('No dirt left. Dig some up, or buy a load at the shop.');return}
 const a=plan&&!plan.ok?plan:aimFill();if(!a.ok){if(a.why&&!nagged){nagged=true;sound('plant',.4)}return}nagged=true;aimed=a;landed=null;throwT=1e-4;released=patted=dipped=false;sound('scoop',.35,1.25)}
function moveSpade(dt){if(throwT>0&&stop<=0&&mode==='play'){throwT+=dt/THROW
  if(!released&&throwT>=AT_RELEASE){released=true;loadK=0;toss1(aimed)}
  if(!patted&&throwT>=AT_PAT){patted=true;pat(landed)}
  if(!dipped&&throwT>=AT_DIP){dipped=true;if(G.stock.dirt)sound('scoop',.6,rnd(1.1,.9))}
  if(throwT>=1)throwT=0}
 if(throwT>0)track(throwT,spade6);else for(let i=0;i<6;i++)spade6[i]+=(SPADE[0][i+1]-spade6[i])*(1-Math.exp(-dt*9))
 if(dipped&&loadK<1&&G.stock.dirt)loadK=Math.min(1,loadK+dt*6);const q=spade6,j=stop>0?rnd(.005,-.005):0;grip.position.set(q[0]+j,q[1]+j,q[2]);grip.rotation.set(q[3],q[4],q[5],'YXZ')
 // the load sits loose: it lags behind and flattens when the blade starts up
 const k=ease(loadK);soilMesh.visible=k>.02;soilMesh.scale.set(k*(1+sway.x*.8),k*(1-clamp(throwT*3*(throwT<AT_RELEASE?1:0),0,.35)*.4),k)}
// ---- dirt in the air: lumps on an arc from the blade to the hole, crumbs around them
const lumps=[];let heapNo=0
function toss1(a){const from=soilMesh.getWorldPosition(new V3);sound('toss',.7,rnd(1.1,.92));kick=.4
 for(let i=0;i<5;i++){const m=thing('soil');m.scale.setScalar(.01);scene.add(m);const to=a.p.clone().add(tmp2.set(rnd(.4,-.4),0,rnd(.4,-.4)).multiplyScalar(i?1:0));lumps.push({m,t:-i*.016,from:from.clone().add(tmp2.set(rnd(.07,-.07),rnd(.05,-.03),rnd(.07,-.07))),to,arc:rnd(.5,.3),size:i?rnd(1.1,.55):1.7,w:new V3(rnd(9,-9),rnd(9,-9),rnd(9,-9)),a:i?null:a})}
 for(let i=0;i<22;i++){const T=FLIGHT*rnd(1.25,.85),to=tmp.copy(a.p).add(tmp2.set(rnd(.6,-.6),.1,rnd(.6,-.6)));to.sub(from).divideScalar(T);to.y+=9*T/2;const k=rnd(1.2,.75);bit(0,from,to,rnd(.05,.018),T,EARTH.map(v=>v*k),9)}
 for(let i=0;i<3;i++)bit(1,from,tmp2.copy(a.p).sub(from).multiplyScalar(rnd(1.9,1)),rnd(.09,.05),rnd(.3,.18),DUST,-.05,1.2)}
function moveFill(dt){for(let i=lumps.length;i--;){const l=lumps[i];l.t+=dt;const u=l.t/FLIGHT;if(u<0)continue;if(u>=1){scene.remove(l.m);lumps.splice(i,1);if(l.a&&mode!=='faint'&&land(l.a))landed=l.a;continue}
  l.m.position.lerpVectors(l.from,l.to,u);l.m.position.y+=Math.sin(u*Math.PI)*l.arc;l.m.rotation.set(l.w.x*l.t,l.w.y*l.t,l.w.z*l.t);l.m.scale.setScalar(l.size*(.7+.6*u))}}
const clearFill=()=>{for(const l of lumps)scene.remove(l.m);lumps.length=0;throwT=0}

// ---- digging fills the sack with dirt by itself
let crumbs=0
function gotDirt(n){crumbs+=n/DIRT_OF;const k=Math.floor(crumbs);crumbs-=k;if(!k)return;G.stock.dirt=Math.min(DIRT_MOST,G.stock.dirt+k);if(G.stock.dirt>=24)tell('spade','You have dirt to spare. Press 9 for the shovel, it puts dug ground back.')}
const DIRT_OF=60
