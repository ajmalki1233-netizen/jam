'use strict'
// Living ink: what a shot leaves. Every stain and every drop in the air is one square in a single batch; the card draws its shape from when it was born,
// so ink flies, spreads, drips and creeps without any work per picture. The processor only places things, once. Loaded after fx.js
const GBIG=120,GSMALL=230,GFLY=130,GALL=GBIG+GSMALL+GFLY,SPLAT_=0,POOL_=1,DROP_=2,SOLE_=3,SMEAR_=4,FLY_=9,goreNow={value:0}
// A: born, seconds to spread, sort, seed. B: way the ink went (angle), how much it was thrown that way, amount, size in metres. C: how far the surface goes to -x +x -y +y. A flying drop has its speed and its life in B, its size in C
const goreMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{...U,now:goreNow},vertexShader:`uniform float now;in vec4 A,B,C;out vec3 vp;out vec2 q;flat out vec3 vn;flat out vec4 a,b,c;
void main(){a=A;b=B;c=C;float t=now-A.x;mat4 m=modelMatrix*instanceMatrix;float H=length(m[0].xyz);q=clamp(position.xy*H,-C.xz,C.yw);vn=normalize(m[2].xyz);vec4 w=m*vec4(q/H,0.,1.);
 if(A.z>8.5){vec3 p=m[3].xyz+B.xyz*t;p.y-=4.9*t*t;vec3 v=B.xyz;v.y-=9.8*t;vec3 e=normalize(cameraPosition-p),l=normalize(v),s=normalize(cross(l,e)+1e-5);float k=C.x*(1.-.35*t/B.w);q=position.xy;vn=e;w=vec4(p+s*position.x*k+l*position.y*(k+length(v)*.016),1.);if(t>=B.w)w.w=0.;}
 if(t<0.||A.y<=0.)w=vec4(0.);vp=w.xyz;gl_Position=w.w==0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*w;}`,fragmentShader:glsl+`in vec3 vp;in vec2 q;flat in vec3 vn;flat in vec4 a,b,c;uniform float now;
// how deep in the ink this spot lies, in metres; below 0 it is dry
float run(float x,float top,float len,float w){float y=clamp(q.y,top-len,top),d=length(vec2(q.x-x,q.y-y)),h=w*mix(1.,.62,(top-y)/max(len,.01));return max(h-d,w*1.35-length(vec2(q.x-x,(q.y-top+len)*.8)));}
// coarse printed dots that belong to the surface, so they never swim
float spots(vec2 p,float k,float cell_){if(k<.2)return -1.;p=mat2(.8,.6,-.6,.8)*p/cell_;vec2 i=floor(p);return (k*(.55+.55*h2(i+a.w))*.62-length(fract(p)-.5))*cell_;}
void main(){float t=now-a.x,g=clamp(t/a.y,0.,1.),S=a.w,R=b.w,f=-1.,rim=0.,gloss=0.;int kind=int(a.z+.5);vec3 n=normalize(vn);
 if(kind==${FLY_}){if(length(vec2(q.x*(1.15+.55*q.y),q.y))>.95)discard;}
 else{float r=length(q);bool wall=abs(n.y)<.5,under=wall&&q.y<0.&&abs(q.x)<R*.36;if(r>R*1.04&&!under&&kind<2)discard;float an=atan(q.y,q.x);float foot_=max(fwidth(q.x),fwidth(q.y));
  if(kind==${SPLAT_}){float o=1.-pow(1.-g,3.);vec2 u=vec2(cos(an),sin(an));
   f=R*(.25+.10*b.z+.13*(vnoise(vec3(u*2.3+S,S))-.4)+.06*(vnoise(vec3(u*7.+S,S+3.))-.5))*o-length(q-vec2(cos(b.x),sin(b.x))*R*.16*b.y*o);
   if(r<R*1.04&&f<.006)for(int k=0;k<2;k++){float N=k==0?17.:29.,s=(an/6.28318+.5)*N,i=floor(s),L=h1(i+S*17.+float(k)*51.),way=max(0.,cos(an-b.x)),reach=R*(k==0?.26+.74*L*L:.20+.52*L*L)*mix(1.,.16+.95*way*way,b.y)*o*(.55+.45*b.z),arc=abs(fract(s)-.5-(h1(i+S+9.)-.5)*.4)/N*6.28318*r,w=R*(k==0?.034:.019)*(.5+L)*(.45+.55*clamp(1.-r/max(reach,.01),0.,1.));
    f=max(f,min(w-arc,reach-r));f=max(f,R*(k==0?.040:.024)*(.5+L)*o-length(vec2(arc,r-reach)));}
   float k=(1.-smoothstep(.20,.58,r/(R*o+.001)))*mix(1.,.25+.9*max(0.,cos(an-b.x)),b.y);if(f<0.&&k>.17&&foot_<.006)f=max(f,spots(q,k*1.15*smoothstep(0.,.5,g+.2),.040));
   if(under&&f<.006)for(int i=0;i<5;i++){float h=h1(float(i)*7.+S*3.),h_=h1(float(i)*13.+S),go_=clamp((t-.12-h*.7)/(1.6+3.2*h_),0.,1.);go_=1.-(1.-go_)*(1.-go_);if(go_>0.)f=max(f,run((h-.5)*R*.62,-R*.06,R*(.25+1.25*h_*h_)*b.z*go_,.0045+.0065*h_*b.z));}
   rim=f<.005&&b.z>.75?1.:0.;}
  else if(kind==${POOL_}){float o=1.-(1.-g)*(1.-g);vec2 u=vec2(cos(an),sin(an));float e=R*o*(.70+.42*(vnoise(vec3(u*1.25+S,S))-.25)+.10*(vnoise(vec3(u*4.2+S,S+5.))-.5));f=e-r;
   if(f<0.&&foot_<.006)f=max(f,spots(q,(1.-smoothstep(0.,.075,-f))*.8*(1.-g*.55),.022));else{rim=f<.010?1.:0.;float k=r/max(e,.01),z=abs(an-2.25);if(k>.70&&k<.70+.085*(1.-z/.62)&&z<.62)gloss=1.;if(k>.72&&k<.79&&abs(an-1.35)<.10)gloss=1.;}}
  else if(kind==${DROP_}){vec2 d=vec2(cos(b.x),sin(b.x));float l=dot(q,d),s=dot(q,vec2(-d.y,d.x)),w=R*(1.-.35*b.y);f=w*(.82+.3*vnoise(vec3(vec2(l,s)/R*1.7+S,S)))-length(vec2(s*(1.+b.y*clamp(l/R,0.,1.)*.8),l/(1.+b.y*1.3)));f=max(f,R*.26-length(vec2(s,l-R*(1.5+1.5*b.y))));
   if(wall&&b.z>.5){float h_=h1(S*5.),go_=clamp((t-.1)/(1.2+2.*h_),0.,1.);f=max(f,run(0.,0.,R*(1.5+5.*h_)*go_*(2.-go_),R*.30));}}
  else if(kind==${SOLE_}){vec2 p=vec2(q.x*b.y,q.y);float s=min(.043-.010*smoothstep(.06,-.03,p.y),.2)-length(vec2(p.x+.006*smoothstep(0.,.1,p.y),max(0.,abs(p.y-.043)-.045))),h=.033-length(vec2(p.x,max(0.,abs(p.y+.088)-.012)));f=max(s,h);
   if(f>0.){if(foot_<.004&&abs(fract(p.y/.019)-.5)<.15&&f>.007)f=-1.;else if(b.z<.97)f=min(f,spots(q,.45+b.z*1.05,.016));}}
  else{float l=b.y,y=abs(q.y)-l,v=vnoise(vec3((q.x+S)*52.,(q.y+S*3.)*3.,S)),e=1.-abs(q.x)/R;f=min(e*R,.02-y);if(v>b.z*(.45+.75*e)+.12*(1.-abs(q.y)/max(l,.01)))f=-1.;if(f<0.&&e>0.&&y<.02&&foot_<.006)f=max(f,spots(q,b.z*e*.75,.018));}
  f+=min(foot_*.35,.004);if(f<=0.)discard;}
 if(dot(n,cameraPosition-vp)<0.)n=-n;float raw,warm,light=lit(vp,n,false,raw,warm);vec3 col=ink[${KIND.blood}*3+(light>.34?0:1)];if(rim>0.&&light>.34)col=ink[${KIND.blood}*3+1];if(gloss>0.&&light>.34)col=ink[${KIND.cream}*3];else if(gloss>0.)col=ink[${KIND.blood}*3];
 o=vec4(col,float(${KIND.blood+1})/64.);o2=vec4(n*.5+.5,0.);put();}`})
const gore=(()=>{const g=new THREE.PlaneGeometry(2,2),at=()=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(GALL*4),4);a.setUsage(THREE.DynamicDrawUsage);return a},A=at(),B=at(),C=at();g.setAttribute('A',A);g.setAttribute('B',B);g.setAttribute('C',C);const m=new THREE.InstancedMesh(g,goreMat,GALL);m.frustumCulled=false;m.layers.set(2);m.renderOrder=-1;/* before the floor: what lies under ink is then not painted at all */HEIST.add(m);return{m,A,B,C,big:0,small:0,fly:0,pools:[],doors:[]}})()
const goreM=new THREE.Matrix4,goreX=V(),goreY=V(),goreZ=V(),goreP=V(),goreS=V(),goreQ=V(),DOWN=V(0,-1,0)
function goreSet(i,a,b,c){gore.A.array.set(a,i*4);gore.B.array.set(b,i*4);gore.C.array.set(c,i*4);gore.A.needsUpdate=gore.B.needsUpdate=gore.C.needsUpdate=gore.m.instanceMatrix.needsUpdate=true}
// how far the surface runs each way from p: a stain ends where its wall ends
function goreEdge(d,n,R){for(let i=1;i<=6;i++){const s=R*i/6;goreQ.copy(goreP).addScaledVector(n,.07).addScaledVector(d,s);const h=cast(goreQ,goreS.copy(n).negate(),.16);if(!h.n||h.n.dot(n)<.9)return R*(i-1)/6+.002}return R}
// one stain at p on a surface that faces n. way: where the ink was going, size R in metres
function stain(kind,p,n,way,R,o={}){const big=kind===SPLAT_||kind===POOL_,i=big?gore.big++%GBIG:GBIG+gore.small++%GSMALL,floor=Math.abs(n.y)>.5,H=kind===SPLAT_&&!floor?R*1.75:kind===DROP_?R*(floor?4.5:7.5):kind===SMEAR_?Math.max(R,o.long+.03):kind===SOLE_?.14:R*1.15
 goreZ.copy(n);goreP.copy(p);if(floor)goreY.copy(kind===SOLE_||kind===SMEAR_?way:V(0,0,1));else goreY.set(0,1,0);goreY.addScaledVector(n,-goreY.dot(n)).normalize();goreX.crossVectors(goreY,goreZ);const a=way?Math.atan2(way.dot(goreY),way.dot(goreX)):0,thrown=o.thrown??(way?Math.hypot(way.dot(goreY),way.dot(goreX)):0)
 const e=[H,H,H,H];if(big&&R>.09)[[goreX,-1],[goreX,1],[goreY,-1],[goreY,1]].forEach(([d,s],k)=>{const q=d.clone().multiplyScalar(s);if(floor){const c=cast(goreQ.copy(goreP).addScaledVector(n,.03),q,H);e[k]=c.n?c.d+.03:H}else e[k]=goreEdge(q,n,H)});if(kind===SPLAT_&&!floor){e[0]=Math.min(e[0],R*1.04);e[1]=Math.min(e[1],R*1.04);e[3]=Math.min(e[3],R*1.04)}if(!floor)e[2]=Math.min(e[2],Math.max(0,p.y-rise(p.x,p.z)-.004))
 goreM.makeBasis(goreX,goreY,goreZ).scale(goreS.set(H,H,1)).setPosition(goreP.addScaledVector(n,(floor?kind===POOL_?.008:.0095:.0065)+rnd(.002)));gore.m.setMatrixAt(i,goreM);goreSet(i,[goreNow.value+(o.late||0),o.time||.22,kind,rnd(40)],[a,Math.min(1,kind===SMEAR_?o.long:kind===SOLE_?o.side:thrown),o.amount??1,R],e)
 gore.doors=gore.doors.filter(q=>q.i!==i);gore.pools=gore.pools.filter(q=>q.i!==i);if(o.door)for(const l of o.door.leaves||[]){const m=l.m;m.updateWorldMatrix(true,false);const W=m.scale.x*(m.geometry.boundingBox?.max.x||0)/4000;goreQ.copy(p).sub(goreS.setFromMatrixPosition(m.matrixWorld)).applyQuaternion(goreR.copy(m.quaternion).invert());if(goreQ.x<-.02||goreQ.x>W+.02)continue;gore.doors.push({i,d:o.door,m,open:-1,M:m.matrixWorld.clone().invert().multiply(goreM)});break}
 return i}
const goreR=new THREE.Quaternion
// a drop on its way: where it will land is worked out now, and the spot it makes there only shows once it has arrived
function fling(at,v,size,mark){const F=rise(at.x,at.z),h=Math.max(.02,at.y-F);let t=Math.min(2,(v.y+Math.sqrt(v.y*v.y+19.6*h))/9.8);goreQ.set(v.x*t,-h,v.z*t);const l=goreQ.length(),c=cast(at,goreQ.divideScalar(l),l);let n=UP,door=null;const end=V(at.x+v.x*t,F,at.z+v.z*t);if(c.n&&Math.abs(c.n.y)<.5){const k=c.n.x?(at.x+goreQ.x*c.d-at.x)/v.x:goreQ.z*c.d/v.z;if(k>0&&k<t){t=k;end.copy(at).addScaledVector(v,t);end.y-=4.9*t*t;n=c.n;door=c.what?.door}}else if(c.n&&c.d<l-.05){t*=c.d/l;mark=false}
 const i=GBIG+GSMALL+gore.fly++%GFLY;goreM.makeTranslation(at.x,at.y,at.z);gore.m.setMatrixAt(i,goreM);goreSet(i,[goreNow.value,1,FLY_,0],[v.x,v.y,v.z,t],[size,0,0,0]);if(mark&&end.y>=F-.01&&!(c.what&&c.what.rail)&&Math.abs(rise(end.x,end.z)-F)<.03)stain(DROP_,end,n,v.clone().setY(v.y-9.8*t).normalize(),size*rnd(1,1.9),{late:t,time:.1,door,amount:size>.016?1:0})}
// a hit. Every kind of wound has its own hand: a limb spits a thin line, the chest throws a fan, the head a wide cloud, and each pellet of a shotgun its share of a wall of ink
const LIMB=h=>h.part!=='head'&&(h.on.y<.90||Math.abs(h.on.x)>.20&&h.on.y>.95)
function spray(h,dir,long){const at=h.at,head=h.part==='head'||h.on.y>1.52,limb=LIMB(h),[n,wide,fast,R]=long?[7,1.5,4.6,.27]:head?[26,1.9,3.6,.62]:limb?[11,.6,3.0,.26]:[18,1.05,3.4,.48]
 for(let i=0;i<n;i++){const back=i%5===4,v=back?h.n.clone().multiplyScalar(rnd(.5,1.5)):dir.clone().multiplyScalar(fast*rnd(.25,1));v.x+=rnd(-wide,wide);v.y+=rnd(-.3,1.7)+(head?.5:0);v.z+=rnd(-wide,wide);fling(at,v,rnd(.008,.020)*(rnd()<.2?1.6:1),i%4<3)}
 const w=shotCast(goreQ.copy(at).addScaledVector(dir,.05).clone(),dir,long?4.5:3.6);if(!w.n)return;const thing_=w.what&&(w.what.thing||w.what.solid),k=clamp(1.15-w.d/5,.35,1)*(thing_?.45:1),p=at.clone().addScaledVector(dir,w.d+.05),door=w.what?.door;if(w.n.y>.5&&!thing_&&Math.abs(p.y-rise(p.x,p.z))>.03)return
 stain(SPLAT_,p,w.n,dir,R*k*rnd(.85,1.15),{late:w.d/9,time:.16,amount:limb?.45:long?.7:1,door})}
// bleeding out: a pool from under the wound. It stops where it is when somebody pulls him away
function bleedOut(b,p,R){const q=V(p.x,rise(p.x,p.z),p.z),i=stain(POOL_,q,UP,null,R,{time:11+R*9});b.pool=i;gore.pools.push({i,b,x:q.x,y:q.y,z:q.z,R,born:goreNow.value,T:11+R*9});return i}
const poolNow=o=>{const g=clamp((goreNow.value-o.born)/o.T);return o.R*(1-(1-g)*(1-g))}
function poolStop(b){const o=gore.pools.find(q=>q.b===b);if(!o||o.done)return;o.done=true;const g=clamp((goreNow.value-o.born)/o.T);if(g>=1)return;o.R=gore.B.array[o.i*4+3]=Math.max(.05,poolNow(o));o.born=-99;o.T=1;gore.A.array[o.i*4]=-99;gore.A.array[o.i*4+1]=1;gore.A.needsUpdate=gore.B.needsUpdate=true}
const woundsOf=b=>b.mat.uniforms.hits.value.reduce((n,h)=>n+(h.w>0),0)
// the tin: every wound gets its square of gauze, and nothing drips any more
const dressWounds=b=>{for(const h of b.mat.uniforms.hits.value)if(h.w>0)h.w=-1;b.ooze=0;b.wet=null}
// soles that have been in it print it on, drops fall from whoever is hurt and walks. f: the foot, down: how flat it stands
const soleWay=V(),soleAt=V()
// a foot prints where it stands still: the lift of a walk is too small to go by
function bloodyStep(b,s,x,z,yaw,down){const w=b.sole||(b.sole={k:0,1:{x,z,px:x,pz:z},'-1':{x,z,px:x,pz:z}}),q=w[s],still=down>.5&&Math.hypot(x-q.x,z-q.z)<.016;q.x=x;q.z=z;if(!still||!gore.pools.length)return;const y=rise(x,z);for(const o of gore.pools)if(Math.abs(o.x-x)<1&&Math.hypot(o.x-x,o.z-z)<poolNow(o)*.80&&Math.abs(o.y-y)<.1){w.k=1;q.px=x;q.pz=z;return}if(w.k<.08||Math.hypot(x-q.px,z-q.pz)<.30)return;q.px=x;q.pz=z;stain(SOLE_,soleAt.set(x,y,z),UP,soleWay.set(Math.sin(yaw),0,Math.cos(yaw)),.05,{amount:w.k,side:s,time:.05});w.k*=.84}
function dripFrom(b,at){if(!(b.ooze>0))return;const o=b.dripAt||(b.dripAt=at.clone());if(Math.hypot(o.x-at.x,o.z-at.z)<.62)return;o.copy(at);b.ooze--;fling(soleAt.set(at.x+rnd(-.12,.12),at.y+rnd(.7,1.05),at.z+rnd(-.12,.12)).clone(),V(rnd(-.2,.2),0,rnd(-.2,.2)),rnd(.007,.012),true)}
function goreFrame(dt){goreNow.value+=dt
 for(const q of gore.doors)if(!q.m.visible){if(!q.off){q.off=true;gore.A.array[q.i*4+1]=0;gore.A.needsUpdate=true}}/* the door was broken down */else if(q.d.open!==q.open){q.open=q.d.open;q.m.updateWorldMatrix(true,false);gore.m.setMatrixAt(q.i,goreM.multiplyMatrices(q.m.matrixWorld,q.M));gore.m.instanceMatrix.needsUpdate=true}
 for(const a of [thief,...mates]){const b=a.b,lies=a===thief?a.dead:a.state==='hurt';if(!lies){b.lain=0;b.pooled=false}else if(!b.pooled&&(b.lain=(b.lain||0)+dt)>1.2&&woundsOf(b)){b.pooled=true;const X=b.limp?.X;bleedOut(b,X?goreQ.copy(X[0]).lerp(X[2],.6):a.at,.5)}}
 const g=thief.drag;if(!g||g.quiet||!g.b.limp||!woundsOf(g.b))return;const X=g.b.limp.X,x=(X[0].x+X[1].x)/2,z=(X[0].z+X[1].z)/2,y=rise(x,z),o=g.trail||(g.trail={x,z,k:1});poolStop(g.b);const d=Math.hypot(x-o.x,z-o.z);if(d<.17)return;if(d<.7&&o.k>.1&&Math.min(X[0].y,X[1].y)-y<.45){stain(SMEAR_,soleAt.set((x+o.x)/2,y,(z+o.z)/2),UP,soleWay.set((x-o.x)/d,0,(z-o.z)/d),.10+.05*o.k,{long:d/2,amount:o.k,time:.05});o.k*=.955}o.x=x;o.z=z}
function goreReset(){gore.A.array.fill(0);gore.A.needsUpdate=true;gore.big=gore.small=gore.fly=0;gore.pools.length=gore.doors.length=0;goreNow.value=0;for(const a of [thief,...mates])if(a?.b){a.b.pooled=false;a.b.ooze=0;a.b.sole=null}}
// asked for with the others at the start, or the first shot would stutter
{const w=new THREE.Scene;w.add(new THREE.InstancedMesh(gore.m.geometry,goreMat,1));renderer.compile(w,camera)}
