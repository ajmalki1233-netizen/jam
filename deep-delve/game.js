'use strict'
const $=s=>document.querySelector(s),V3=THREE.Vector3,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b=0)=>b+Math.random()*(a-b)
THREE.ColorManagement.enabled=false
// a browser may refuse storage, and a save may be damaged: then the game simply starts fresh
const recall=k=>{try{const v=JSON.parse(localStorage[k]||'null');return v&&typeof v==='object'?v:null}catch{return null}}
const renderer=new THREE.WebGLRenderer({antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});document.body.prepend(renderer.domElement)
// far models are drawn from the light list behind the full one (things.js), as soon as the difference is smaller than .7 of a dot on the screen
{const draw_=renderer.renderBufferDirect;renderer.renderBufferDirect=function(c,s,g,m,o,q){const l=g.light;if(l&&!o.isInstancedMesh){const e=o.modelViewMatrix.elements,k=Math.hypot(e[0],e[1],e[2])||1,d=Math.hypot(e[12],e[13],e[14])-g.boundingSphere.radius*k,far=d>0&&l[2]*k*c.projectionMatrix.elements[5]*renderer.domElement.height*.5<.7*d;g.drawRange.start=far?l[0]:0;g.drawRange.count=far?l[1]:l[0]}draw_.call(this,c,s,g,m,o,q)}}
// nearest first, so what stands in front hides the rest before it is painted
renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id)
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false
const scene=new THREE.Scene,camera=new THREE.PerspectiveCamera(75,1,.05,900),ink=makeInk();scene.add(ground,camera);ink.mat.uniforms.far.value=900
// the graphics slider, 0 to 1: .5 is one drawn pixel for each on the screen, 1 is half as many again each way
// what the player picked on the Jam site, or in here before; graphics 1 there is .5 here
const shared=window.jamSettings?.of('deep-delve')||{}
let sheet,chosen=shared.graphics/2,pretty=Number.isFinite(chosen)?clamp(chosen,0,1):.5
function resize(){const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,1.5)*(.5+pretty);U.fine.value=.3+1.4*pretty;renderer.setPixelRatio(r);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();sheet?.dispose();sheet?.depthTexture.dispose();const W=Math.round(w*r),H=Math.round(h*r);sheet=new THREE.WebGLRenderTarget(W,H,{depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});ink.mat.uniforms.pic.value=sheet.texture;ink.mat.uniforms.deep.value=sheet.depthTexture;ink.mat.uniforms.px.value.set(1/W,1/H)}
addEventListener('resize',resize);resize()

// ---------------------------------------------------------------- what is saved
const FRESH=()=>({seed:Math.random()*1e9|0,money:0,tool:0,tank:0,sack:0,lamp:0,boots:0,suits:[true,false,false,false],suit:0,load:[],stock:{ladder:3,lantern:1,sign:1,pipe:0,station:0,dynamite:0,rig:0,dirt:10},placed:[],pipe:[],stations:[],gone:[],part:{},air:80,best:0,at:null,told:{},won:0,jet:0,seek:0,sites:null,caves:null,found:[],count:{},done:[],order:null,time:0,hex:0,stones:0,magic:{have:{},on:null}})
const stash=(k,v)=>{try{localStorage[k]=JSON.stringify(v);return true}catch{return false}}
let G=FRESH(),gone=new Set,mode='title',settings={sound:.8,music:.7,mouse:1,shake:1}
for(const [k,s] of [['sound','volume'],['music','music'],['mouse','mouse'],['shake','shake']])if(s in shared)settings[k]=shared[s]
const store=new Promise(ok=>{const q=indexedDB.open('deepDelve',1);q.onupgradeneeded=()=>q.result.createObjectStore('ground');q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}).catch(()=>null)
const dirty=new Set;let warned=false
function lost(){if(!warned&&mode==='play'){warned=true;say('This browser will not save your mine.')}}
async function save(){if(mode==='title'||!me.ready)return;G.gone=[...gone];G.at=[me.p.x,me.p.y,me.p.z,me.yaw];if(!stash('deepDelve',G))lost()
 if(dirty.size){const db=await store;if(!db)return lost();const from=dug,keys=[...dirty],again=()=>{if(from===dug)for(const k of keys)dirty.add(k);lost()};dirty.clear();try{const t=db.transaction('ground','readwrite'),s=t.objectStore('ground');t.onabort=again;for(const k of keys)s.put(from.get(k),k)}catch{again()}}}
async function loadGround(){const db=await store,out=new Map;if(!db)return out;return new Promise(ok=>{const q=db.transaction('ground').objectStore('ground').openCursor();q.onsuccess=()=>{const c=q.result;if(c){out.set(c.key,c.value);c.continue()}else ok(out)};q.onerror=()=>ok(out)})}
async function wipe(){try{localStorage.removeItem('deepDelve')}catch{}dirty.clear();const db=await store;if(db)await new Promise(ok=>{const t=db.transaction('ground','readwrite');t.objectStore('ground').clear();t.oncomplete=t.onerror=ok})}

// ---------------------------------------------------------------- sound
let audio,grit,room0,out0
function unlock(){if(audio)return audio.resume();audio=new AudioContext;const n=audio.sampleRate*2;grit=audio.createBuffer(1,n,audio.sampleRate);const d=grit.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1
 const lim=audio.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;out0=audio.createGain();out0.connect(lim);lim.connect(audio.destination)
 const ir=audio.createBuffer(2,audio.sampleRate*1.6,audio.sampleRate);for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*(1-i/b.length)**3.2}const cv=audio.createConvolver();cv.buffer=ir;room0=audio.createGain();room0.gain.value=0;room0.connect(cv);cv.connect(out0)
 hum=audio.createBufferSource();hum.buffer=grit;hum.loop=true;const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=260;humGain=audio.createGain();humGain.gain.value=0;humTone=f;hum.connect(f);f.connect(humGain);humGain.connect(out0);hum.start()}
let hum,humGain,humTone
function sound(id,loud=1,pitch=1,pan=0){if(!audio||!settings.sound||!cues[id])return;const now=audio.currentTime
 for(const [wave,f0,f1,delay,dur,level,low,attack] of cues[id]){const t=now+delay,g=audio.createGain(),noise=wave==='n',o=noise?audio.createBufferSource():audio.createOscillator();let from=o,freq=o.frequency
  if(noise||low){const f=from=audio.createBiquadFilter();o.connect(f);if(noise){o.buffer=grit;o.loop=true;f.type='bandpass';f.Q.value=1.2;freq=f.frequency}else{f.type='lowpass';f.frequency.value=low}}
  if(!noise)o.type={s:'sine',t:'triangle',w:'sawtooth',q:'square'}[wave]
  freq.setValueAtTime(Math.max(20,f0*pitch),t);freq.exponentialRampToValueAtTime(Math.max(20,f1*pitch),t+dur);const peak=Math.max(.0002,level*settings.sound*loud*.9);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+Math.min(attack,dur*.9));g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  from.connect(g);let end=g;if(pan){end=audio.createStereoPanner();end.pan.value=clamp(pan,-1,1);g.connect(end)}end.connect(out0);end.connect(room0);noise?o.start(t,Math.random()*1.5):o.start(t);o.stop(t+dur+.03)}}

// ---------------------------------------------------------------- the miner: three balls pushed out of the ground
const me={p:new V3(0,2,0),v:new V3,yaw:0,pitch:0,foot:false,ready:false,harm:0,climb:null,step:0,bob:0,dip:0,zone:0,zoneSeen:'',shake:0,duck:false,low:0,lowV:0},TALL=1.62,keys={},n=new V3,dir=new V3,tmp=new V3,tmp2=new V3
// the body as balls [height, radius]: standing, and crouched to fit a gap one metre high
const BODY_UP=[[.34,.34],[.9,.36],[1.42,.3]],BODY_LOW=[[.34,.34],[.5,.34],[.62,.3]],LOW_EYE=.8
let BALLS=BODY_UP
const headroom=()=>BODY_UP.slice(1).every(([h,r])=>solid(me.p.x,me.p.y+h,me.p.z)+r<.08)
function crouch(dt){const want=!me.climb&&(keys.ControlLeft||keys.ControlRight||keys.KeyC),duck=!!(want||me.duck&&!headroom()) // no standing up into rock
 if(duck!==me.duck){me.duck=duck;BALLS=duck?BODY_LOW:BODY_UP;nodV+=duck?-.3:.18;sound('stepsoft',.22,duck?.8:1.15)}
 me.lowV+=(((duck?1:0)-me.low)*190-me.lowV*22)*dt;me.low+=me.lowV*dt}
const boxes=[] // camp furniture: x,z,radius,height
// how deep a spot is inside the furniture or a trader; 0 is clear of all of them
const inBox=(x,y,z)=>{let most=0;for(const b of boxes)if(y<=b.y+b.h&&y>=b.y-2)most=Math.max(most,b.r+.32-Math.hypot(x-b.x,z-b.z));return most}
function push(){me.foot=false;for(let i=0;i<4;i++){let hit=false;for(const [h,r] of BALLS){const s=solid(me.p.x,me.p.y+h,me.p.z)+r;if(s>.004){slope(me.p.x,me.p.y+h,me.p.z,n);const by=Math.min(s,.3);hit=true;if(n.y>.42&&h<.5){me.foot=true;me.p.y+=Math.min(by/n.y,.3);if(me.v.y<0)me.v.y=0;continue}me.p.addScaledVector(n,by);const into=me.v.dot(n);if(into<0)me.v.addScaledVector(n,-into)}}if(!hit)break}
 for(const b of boxes){if(me.p.y>b.y+b.h||me.p.y<b.y-2)continue;const dx=me.p.x-b.x,dz=me.p.z-b.z,l=Math.hypot(dx,dz)||1,R=b.r+.32;if(l<R){const X=dx/l,Z=dz/l,into=me.v.x*X+me.v.z*Z;me.p.x=b.x+X*R;me.p.z=b.z+Z*R;if(into<0){me.v.x-=into*X;me.v.z-=into*Z}}}}
// walking down a slope or over a bump the boots stay on the ground instead of skipping through the air
function settle(){const [h,r]=BALLS[0],y=me.p.y;for(let d=.04;d<=.36;d+=.04)if(solid(me.p.x,y+h-d,me.p.z)+r>0){slope(me.p.x,y+h-d,me.p.z,n);if(n.y<=.32)return;me.p.y=y-d+.02;me.foot=true;me.v.y=0;return}}
// a ledge up to knee height is a step, not a wall
function stepUp(x,y,z,vx,vz){const l=Math.hypot(vx,vz);if(l<.5)return false;for(const up of [.2,.35,.5,.65]){const a=x+vx/l*.14,b=z+vz/l*.14;if(inBox(a,y+up,b)<=inBox(x,y,z)&&BALLS.every(([h,r])=>solid(a,y+up+h,b)+r<.05)){me.p.set(a,y+up,b);me.v.set(vx,0,vz);for(let i=0;i<2&&!me.foot;i++)settle();me.foot=true;return true}}return false}
let grace=0,want=0,eye=0,stride=0
function walk(dt){crouch(dt);const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),l=Math.hypot(f,s)||1,pace=GEAR.boots.value[G.boots],run=(me.duck?.5:keys.ShiftLeft?1.45:1)*pace,sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),wx=(-sy*f+cy*s)/l*run,wz=(-cy*f-sy*s)/l*run,was=me.foot,fall=me.v.y,moving=f||s,ax=wx-me.v.x,az=wz-me.v.z,al=Math.hypot(ax,az),most=(was?moving?46:70:moving?26:24)*dt,X0=me.p.x,Z0=me.p.z // full speed in about a tenth of a second and a dead stop just as fast, in the air too
 if(al>0){const k=Math.min(1,most/al);me.v.x+=ax*k;me.v.z+=az*k}
 const up1=climb(dt,f,s);if(!up1){ want=keys.Space&&!me.held?.12:want-dt;me.held=keys.Space;grace=was?.1:grace-dt;let up=false;if(want>0&&grace>0){me.v.y=has(4)?7.3:6.1;me.foot=false;want=grace=0;up=true;sound('stepsoft',.7)}
 steam(dt);const steps=Math.max(1,Math.ceil(dt/.012));let foot=false;for(let i=0;i<steps;i++){const h=dt/steps;me.v.y=Math.max(-24,me.v.y-19*h*lightness());const stood=me.foot,{x,y,z}=me.p,vx=me.v.x,vz=me.v.z;me.p.addScaledVector(me.v,h);push();if(inBox(me.p.x,me.p.y,me.p.z)>inBox(x,y,z)+.002){me.p.x=x;me.p.z=z;me.v.x=me.v.z=0} // wedged between two of them
  if((stood||grace>0)&&moving&&!up&&(me.p.x-x)*vx+(me.p.z-z)*vz<(vx*vx+vz*vz)*h*.5){const q=[me.p.x,me.p.y,me.p.z],vy=me.v.y;if(!stepUp(x,y,z,wx,wz)){me.p.set(...q);me.v.y=vy}}if(stood&&!me.foot&&!up&&me.v.y<=.01)settle();if((stood||grace>0)&&me.foot)eye+=me.p.y-y;foot=me.foot}me.foot=foot;if(was&&foot&&!moving&&Math.hypot(me.v.x,me.v.z)<.6&&BALLS.every(([h,r])=>solid(X0,me.p.y+h,Z0)+r<.12)){me.p.x=X0;me.p.z=Z0;me.v.x=me.v.z=0} // standing still means standing still
 if(foot&&!was&&fall<-4){sound('land',clamp(-fall/12,.3,1));me.dip=clamp(-fall/40,.05,.3);dust(me.p,8,-me.p.y)}}
 const foot=me.foot; eye=clamp(eye,-.45,.45)*Math.exp(-dt*13)
 const go=me.climb?Math.abs(me.v.y):Math.hypot(me.v.x,me.v.z);if(foot||me.climb){me.step+=go*dt;me.bob+=go*dt;const long=me.climb?.62:1.75;if(me.step>long){me.step-=long;sound(me.climb?'pipe':rockAt(me.p.y)<1.5?'stepsoft':'stephard',me.climb?.12:me.duck?.22:.5,rnd(1.12,.9));if(!me.climb&&!me.duck&&keys.ShiftLeft)dust(me.p,3,-me.p.y)}}me.dip*=Math.exp(-dt*7);stride+=((foot?clamp(go/5,0,1):0)-stride)*(1-Math.exp(-dt*10))}

// ---------------------------------------------------------------- flying bits: chips, puffs, sparks, drops, flakes, embers, motes
const BITS=500,bits=Array.from({length:BITS},()=>({on:0,p:new V3,v:new V3})),bg=new THREE.BufferGeometry,bp=new Float32Array(BITS*3),bc=new Float32Array(BITS*3),bk=new Float32Array(BITS*3);let nextBit=0
bg.setAttribute('position',new THREE.BufferAttribute(bp,3));bg.setAttribute('color',new THREE.BufferAttribute(bc,3));bg.setAttribute('kind',new THREE.BufferAttribute(bk,3))
const bitMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,tall:{value:800}},vertexShader:`in vec3 color,kind;out vec3 vc,vp;flat out vec3 vk;uniform float tall;void main(){vc=color;vk=kind;vp=position;vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(kind.y*tall/max(.2,-q.z),tall*(kind.x>.5&&kind.x<1.5?.5:.2))*(kind.x>2.5&&kind.x<3.5?smoothstep(.5,1.5,-q.z):1.);}`,
fragmentShader:glslShared+`in vec3 vc,vp;flat in vec3 vk;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float a=vk.z*3.,r=length(q),t=atan(q.y,q.x),e;vec3 c=vc;float lit=1.;
 if(vk.x<.5){q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;float s=vk.z>0.?floor(vc.r*97.+vc.b*41.):0.;t=atan(q.y,q.x);e=r*(1.15+.32*abs(sin(t*1.5+s))+.14*sin(t*4.+s*2.));lit=0.;} // chip
 else if(vk.x<1.5){// billows: a few round lobes, each with its own lit top and dark belly
  float s=fract(vc.r*311.+vc.g*173.+vc.b*97.)*40.;vec2 w=q+(vec2(vnoise(vec3(q*2.2+s,1.)),vnoise(vec3(q*2.2+s,9.)))-.5)*.34;e=9.;vec2 lobe=vec2(0.);for(int i=0;i<6;i++){float f=float(i),h=fract(sin(f*12.9+s)*437.5),g=f*1.05+s;vec2 at=i<1?vec2(0.):vec2(cos(g),sin(g)*.8)*(.34+.2*h);float z=i<1?.5:.27+.17*h,d=length(w-at)/z;if(d<e){e=d;lobe=(w-at)/z;}}
  float up=lobe.y*-.75-lobe.x*.4+(vnoise(vec3(q*5.+s,3.))-.5)*.7;c*=up>.32?1.2:up>-.28?1.:.76;lit=0.;e+=1.7*vk.z*vk.z*vnoise(vec3(q*3.1+s,4.));} // puff that tears apart as it thins
 else if(vk.x<2.5){q=abs(q);e=(q.x+q.y)*.9+min(q.x,q.y)*3.2;} // spark
 else if(vk.x<3.5){e=r*1.3;} // flake, ember, mote
 else{e=length(vec2(q.x*2.6,q.y))*1.05;lit=0.;} // drop
 if(e>1.)discard;float line=clamp(fwidth(e)*2.6,.04,.3);if(vk.x<1.5&&e>1.-line*(vk.x<.5?1.:.55))c=vec3(.06,.04,.05);else if(lit<.5)c*=min(vec3(1.3),stepped(lightAt(vp,vec3(0.,1.,0.),1.,smoothstep(-5.,-.2,vp.y)))+.05);o=vec4(c,1.);}`})
const bitCloud=new THREE.Points(bg,bitMat);bitCloud.frustumCulled=false;scene.add(bitCloud)
const LAYER=[[.42,.22,.18],[.62,.41,.27],[.40,.50,.54],[.78,.70,.56],[.68,.46,.44],[.34,.26,.34],[.72,.82,.90],[.32,.16,.15],[.55,.56,.36]];LAYER[18]=[.33,.40,.36];LAYER[19]=[.86,.56,.55];LAYER[20]=[.56,.46,.38];LAYER[21]=[.29,.25,.40];LAYER[22]=[.42,.25,.34]
const layerAt=(y,zone)=>LAYER[paintAt(y,zone)]
function bit(kind,p,v,size,life,c,drop=0,grow=0){if(kind===1)return puff(p,v,size,life,c,drop,grow);const b=bits[nextBit++%BITS];b.on=b.life=life;b.p.copy(p);b.v.copy(v);b.kind=kind;b.size=size;b.c=kind===1?c.map(v=>v*rnd(1.07,.93)):c;b.drop=drop;b.grow=grow;b.spin=Math.random()}
function dust(p,count,depth,out=null,zone=0){const c=layerAt(-depth,zone).map(v=>Math.min(1,v*1.15+.08));for(let i=0;i<count;i++){tmp2.set(rnd(1,-1),rnd(.9,.1),rnd(1,-1));if(out)tmp2.addScaledVector(out,1.2);bit(1,tmp.copy(p).addScaledVector(tmp2,.12),tmp2.multiplyScalar(rnd(.9,.35)),rnd(.34,.16),rnd(.75,.4),c,-.15,.7)}}
// real stones that break off, tumble, bounce and settle
const STONES=150,stones=Array.from({length:STONES},(_,i)=>({kind:i%3,on:0,p:new V3,v:new V3,q:new THREE.Quaternion,w:new V3,s:new V3})),stoneMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,vertexShader:'out vec3 vp,vn,vo,vq;flat out vec2 vk;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vp=w.xyz;vn=mat3(m)*normal;vo=position;vq=normal;vk=instanceColor.rg;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:glslShared+'in vec3 vp,vn,vo,vq;flat in vec2 vk;out vec4 o;uniform sampler2DArray paint;void main(){vec3 b=pow(abs(vq),vec3(6.));b/=b.x+b.y+b.z;vec3 q=vo*.3+vk.g*3.;float id=min(21.,floor(vk.r+.5));vec3 c=texture(paint,vec3(q.zy,id)).rgb*b.x+texture(paint,vec3(q.xz,id)).rgb*b.y+texture(paint,vec3(q.xy,id)).rgb*b.z;if(id==1.)c=mix(vec3(dot(c,vec3(.4,.45,.15))),c,.62)*vec3(.86,.82,.84);c*=1.05+.3*vk.g;float rim=length(vo);c=mix(c,c*1.35+.05,smoothstep(.80,.93,rim));o=vec4(inkLit(c,vp,normalize(vn),1.,smoothstep(-5.,-.2,vp.y),length(cameraPosition-vp),1.),1.);}'})
const stoneShape=(s,detail)=>{const g=new THREE.IcosahedronGeometry(1,detail),p=g.attributes.position,cut=[...Array(9)].map((_,i)=>[new V3(Math.sin(i*2.4+s*2)*Math.cos(i*1.3+s),Math.sin(i*1.9+1+s*3),Math.cos(i*2.4+s*2)).normalize(),.42+.34*((i*.618+s*.37)%1)]),v=new V3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);for(const [k,d] of cut){const e=v.dot(k);if(e>d)v.addScaledVector(k,d-e)}p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g},stoneMeshes=[0,1,2].map(s=>{const m=new THREE.InstancedMesh(stoneShape(s,2),stoneMat,STONES/3);m.setColorAt(0,new THREE.Color);m.frustumCulled=false;m.count=0;scene.add(m);return m})
const layerId=paintAt;let nextStone=0
function breakOff(p,count,out,id,size){for(let i=0;i<count;i++){const b=stones[nextStone++%STONES],k=size*rnd(1,.35)**1.4;b.on=rnd(11,6);b.id=id;b.shade=Math.random();b.r=k*.7;b.s.set(k*rnd(1.3,.8),k*(Math.random()<.35?rnd(.5,.35):rnd(1,.7)),k*rnd(1.2,.75));b.p.copy(p).addScaledVector(out,b.r+.05).add(tmp2.set(rnd(.3,-.3),rnd(.3,-.15),rnd(.3,-.3)));b.v.set(rnd(1,-1),rnd(1.6,.2),rnd(1,-1)).addScaledVector(out,rnd(1.5,.4));b.w.set(rnd(9,-9),rnd(9,-9),rnd(9,-9));b.q.setFromAxisAngle(tmp2.set(rnd(1,-1),1,rnd(1,-1)).normalize(),rnd(6,0));b.hits=0}}
// dust that runs along the wall away from the blow and hangs there, and a trickle of grit after it
function burst(p,out,count,c,r){const a=new V3(out.y,out.z,-out.x).cross(out).normalize(),b=a.clone().cross(out),pale=c.map(v=>Math.min(1,v*1.12+.1));for(let i=0;i<count;i++){const t=rnd(6.28),k=rnd(1,.3);tmp2.copy(a).multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t));tmp.copy(p).addScaledVector(tmp2,r*.35*k).addScaledVector(out,.12);if(i%3){tmp2.multiplyScalar(rnd(2.4,1)).addScaledVector(out,rnd(.8,.2));bit(1,tmp,tmp2,rnd(.26,.1),rnd(1.1,.5),pale,-.1,1.1)}else{tmp2.set(rnd(.15,-.15),rnd(-.1,-.6),rnd(.15,-.15));bit(0,tmp,tmp2,rnd(.022,.01),rnd(1.6,.9),c,5)}}}
const spinQ=new THREE.Quaternion,stoneM=new THREE.Matrix4,stoneN=new V3,stoneC=new THREE.Color,stoneS=new V3
function moveStones(dt){const c=[0,0,0],heavy=spell('moon')?2.2:12;for(const b of stones){if(b.on<=0)continue;b.on-=dt;b.v.y-=heavy*dt;b.p.addScaledVector(b.v,dt);const h=solid(b.p.x,b.p.y,b.p.z)+b.r*.75;if(h>0){slope(b.p.x,b.p.y,b.p.z,stoneN);b.p.addScaledVector(stoneN,Math.min(h,.12));const n=b.v.dot(stoneN);if(n<0){if(n<-1.6&&b.hits++<2)sound('stone',Math.min(.5,-n*.08)*Math.min(1,b.r*9),rnd(1.3,.8)-b.r*1.5);b.v.addScaledVector(stoneN,-n*1.32).multiplyScalar(.62);b.w.multiplyScalar(.55)}}
 const w=b.w.length();if(w>.05)b.q.premultiply(spinQ.setFromAxisAngle(stoneS.copy(b.w).divideScalar(w),w*dt));stoneM.compose(b.p,b.q,stoneS.copy(b.s).multiplyScalar(Math.min(1,b.on*2.5)*clamp(b.p.distanceTo(camera.position)*1.6-.6,.01,1)));const m=stoneMeshes[b.kind];m.setMatrixAt(c[b.kind],stoneM);m.setColorAt(c[b.kind]++,stoneC.setRGB(b.id,b.shade,0))}
 stoneMeshes.forEach((m,i)=>{m.count=c[i];if(c[i])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true})}
let nextScar=0
// only the ground right around a fresh wound pays for the crack shader
const cracked=groundMaterial.clone();cracked.uniforms=U;cracked.defines={CRACKED:1};let scarT=0
function moveScars(dt){if((scarT-=dt)>0)return;scarT=.25;const S=core.S,q=U.scarSize.value*1.75+.7;for(const c of chunks.values())if(c.mesh)c.mesh.material=c.rising>U.time.value?heaped:U.scar.value.some(s=>s.w>U.time.value-14&&s.x>c.x*S-q&&s.x<c.x*S+S+q&&s.y>c.y*S-q&&s.y<c.y*S+S+q&&s.z>c.z*S-q&&s.z<c.z*S+S+q)?cracked:groundMaterial}
let burstT=0
function scar(p,r,out){scarT=0;const now=U.time.value,i=nextScar%SCARS,fresh=now-burstT>.45||p.distanceTo(tmp.copy(U.scar.value[(i+SCARS-1)%SCARS]))>.8;
 // only the newest blow shows its cracks, so they never pile up
 if(fresh){burstT=now;for(const q of U.scarN.value)q.w=-1}U.scarN.value[i].set(out.x,out.y,out.z,fresh?Math.random():-1);U.scar.value[nextScar++%SCARS].set(p.x,p.y,p.z,U.time.value);U.scarSize.value=r}
function chips(p,count,out,c,fast=1){for(let i=0;i<count;i++){tmp2.set(rnd(1,-1),rnd(1.2,-.1),rnd(1,-1)).addScaledVector(out,1.4).multiplyScalar(rnd(2.6,.9)*fast);const k=rnd(1.15,.75);bit(0,p,tmp2,rnd(.085,.03),rnd(1.1,.5),c.map(v=>v*k),9)}}
function sparks(p,count,out,c=[1,.86,.5]){for(let i=0;i<count;i++){tmp2.set(rnd(1,-1),rnd(1,-1),rnd(1,-1)).addScaledVector(out,1).multiplyScalar(rnd(3.4,1));bit(2,p,tmp2,rnd(.16,.05),rnd(.34,.14),c,3)}}
function moveBits(dt){for(let i=0;i<BITS;i++){const b=bits[i];if(b.on<=0){bk[i*3+1]=0;continue}b.on-=dt;const t=1-b.on/b.life;b.v.y-=b.drop*dt;if(b.kind===1)b.v.multiplyScalar(Math.exp(-dt*2.6));b.p.addScaledVector(b.v,dt);if(b.kind===0&&solid(b.p.x,b.p.y,b.p.z)>0){b.p.addScaledVector(b.v,-dt);b.v.multiplyScalar(-.3);b.v.y=Math.abs(b.v.y)}if(b.kind===4&&solid(b.p.x,b.p.y,b.p.z)>0){b.on=0;sound('drip',.16*Math.max(0,1-b.p.distanceTo(me.p)/12))}
  const j=i*3;bp[j]=b.p.x;bp[j+1]=b.p.y;bp[j+2]=b.p.z;bc.set(b.c,j);bk[j]=b.kind;bk[j+1]=b.size*(b.grow?1+t*b.grow:b.kind>1&&b.kind<4?Math.min(1,b.on/b.life*3):1);bk[j+2]=b.kind===1?t:(b.spin+(b.kind===0?t*2:0))%1}
 for(const k of ['position','color','kind'])bg.attributes[k].needsUpdate=true}

// ---------------------------------------------------------------- ore and growths, shown only where the rock is open
const Y=new V3(0,1,0),HANG=new Set(['stalactite','icicle','vine0','vine1','roots']),ALONG=new Set(['icecluster','sicklump','spear','shard']),oreList=new Set
function showThing(o,c){if(o.mesh||o.dead)return;if(!o.n){slope(o.x,o.y,o.z,n);o.n=[n.x,n.y,n.z];const s=clamp(solid(o.x,o.y,o.z),0,.5);o.x+=n.x*s;o.y+=n.y*s;o.z+=n.z*s}
 const m=thing(o.kind,o.decor?o.id[0]==='g'?softMat:roughMat:oreSkin(o.kind)),h=(o.x*7.3+o.z*3.1)%6.28;n.set(...o.n);if(o.decor&&HANG.has(o.kind))m.rotation.y=h;else{m.quaternion.setFromUnitVectors(Y,o.decor&&!ALONG.has(o.kind)?tmp.copy(n).lerp(Y,.7).normalize():n);m.rotateY(h)}
 m.position.set(o.x,o.y,o.z);
 // in a wall the hagstone stands up and shows you its hole
 if(o.kind==='hagstone'&&Math.abs(n.y)<.75){m.rotation.set(0,Math.atan2(n.x,n.z),0);m.position.addScaledVector(n,.13);m.position.y-=.23}
 m.scale.setScalar(o.decor?o.grow:o.kind==='hagstone'?2:1.15+(Math.abs(h*13)%1)*.35);m.updateMatrix();m.matrixAutoUpdate=false;o.mesh=m;o.chunk=c;scene.add(m);if(o.kind==='roots'||o.kind==='vine0'||o.kind==='vine1')hanging.add(o);if(!o.decor){o.hp=ORE[o.kind].hard;oreList.add(o)}}
function hideThing(o){if(o.mesh){scene.remove(o.mesh);o.mesh=null}oreList.delete(o);hanging.delete(o)}
function checkThings(c,fresh){for(const o of c.things){if(o.dead||o.kind==='roost')continue;
  // an old tunnel already ran through this spot: there was never a stone here
  if(fresh&&o.kind==='hagstone'&&!o.n&&dug.has(c.k)&&!G.part[c.k+o.id]&&solid(o.x,o.y,o.z)<-.3){o.dead=true;continue}if((!o.decor||o.box)&&(gone.has(c.k+o.id)||loose.some(l=>l.id===c.k+o.id))){o.dead=true;continue}
  // a box over a hollow sinks to the floor, and one with no floor left (a passage runs under it) is not there; else it would open by itself
  if(o.box&&!o.mesh){for(let i=0;i<60&&solid(o.x,o.y-.22,o.z)<0;i++)o.y-=.05;if(solid(o.x,o.y-.22,o.z)<0){o.dead=true;continue}}
  if(o.mesh||fresh&&o.n){const root=solid(o.x-o.n[0]*.22,o.y-o.n[1]*.22,o.z-o.n[2]*.22);if(root<-.04){if(o.box){o.chunk=c;openBox(o)}else if(o.mesh){if(o.decor){chips(o.mesh.position,8,Y,layerAt(o.y,0));sound('digrock',.4,1.3)}else dropOre(o)}else if(!o.decor){o.chunk=c;dropOre(o)}hideThing(o);o.dead=true;continue}}
  if(!o.mesh&&solid(o.x,o.y,o.z)<.3){showThing(o,c);if(fresh&&!o.decor&&solid(o.x-o.n[0]*.22,o.y-o.n[1]*.22,o.z-o.n[2]*.22)<-.04)dropOre(o)}}}
onChunk=c=>checkThings(c,true);onDrop=c=>{for(const o of c.things||[])hideThing(o)}
// loose ore: flies to you if there is room, otherwise it lies where it fell
const loose=[]
// a block holds 1 to 4 pieces: ten equal draws, so four is one in ten
// G.part remembers what is left of a broken block, so a reload never gives picked pieces back
const HAUL=[1,1,1,1,2,2,2,3,3,4]
function dropOre(o){if(o.dead)return;o.dead=true;hideThing(o);const id=o.chunk.k+o.id,stone=o.kind==='hagstone',count=G.part[id]=stone?1:G.part[id]??HAUL[Math.random()*HAUL.length|0]+extraOre(),haul={got:0,el:null}
 for(let i=0;i<count;i++){const m=thing(o.kind,oreSkin(o.kind));m.scale.setScalar(stone?.8:.55);m.position.set(o.x+o.n[0]*.15,o.y+o.n[1]*.15,o.z+o.n[2]*.15);scene.add(m);loose.push({id,kind:o.kind,worth:worthOf(o.kind,o.y),haul,m,v:new V3(o.n[0]*1.6+rnd(.9,-.9),2.2+rnd(.8,0),o.n[2]*1.6+rnd(.9,-.9)),age:-i*.09})} // they arrive one after another
 if(!stone&&extraOre()){const p=new V3(o.x,o.y,o.z),{a,b}=CHARMS.loot;for(let i=0;i<5;i++)curl(p,.5+i*.2,.035,.6+i*.07,a,b,.16+i*.05);ring(p,camera,.8,.4,a,b,1);motes(p,14,b,1.8,.08,.8,Y,3,4);sound('sticky',.7,rnd(1.1,.9))}
 if(count>3){sparks(new V3(o.x+o.n[0]*.2,o.y+o.n[1]*.2,o.z+o.n[2]*.2),22,Y,[1,.82,.35]);sound('discover',.35,1.6)}}
// one popup a block that counts up as its pieces land
function picked(o){const h=o.haul;h.el?.remove();h.el=float('+ '+ ++h.got+' '+ORE[o.kind].name);sound('pickup',.8,.95+h.got*.12);if(h.got>3){h.el.className='four';sound('sell',.3,1.5);bump('sack')}}
const room=()=>GEAR.sack.value[G.sack]-G.load.length
function moveLoose(dt){for(let i=loose.length-1;i>=0;i--){const o=loose[i];o.age+=dt;const p=o.m.position,d=tmp.set(me.p.x,me.p.y+1,me.p.z).sub(p),l=d.length()
  if(o.age>.4&&l<(has(5)?7:3.4)&&(room()>0||o.kind==='hagstone')){o.v.lerp(d.multiplyScalar(1/l*11),1-Math.exp(-dt*9));if(l<.6){scene.remove(o.m);loose.splice(i,1);if(o.kind==='hagstone'){gotStone(o);continue}if(!--G.part[o.id]){delete G.part[o.id];gone.add(o.id)}G.load.push({k:o.kind,w:o.worth});tally('ore');tally(o.kind);picked(o);bump('sack');if(!room()){sound('full',.7);say('The sack is full. Take it up to the chute and sell it.')}continue}}
  else{o.v.y-=11*dt;if(solid(p.x,p.y-.08,p.z)>0){slope(p.x,p.y,p.z,n);if(o.v.dot(n)<0){o.v.reflect(n).multiplyScalar(.32);if(solid(p.x,p.y,p.z)>0)p.addScaledVector(n,.05)}}}
  p.addScaledVector(o.v,dt);o.m.rotation.x+=o.v.length()*dt*1.2;o.m.rotation.y+=dt;if(l>45){scene.remove(o.m);loose.splice(i,1)}}}
function aimOre(reach){let best=null,bt=reach;for(const o of oreList){tmp.set(o.x+o.n[0]*.1,o.y+o.n[1]*.1,o.z+o.n[2]*.1).sub(camera.position);const t=tmp.dot(dir);if(t<0||t>bt)continue;const off=tmp.addScaledVector(dir,-t).length();if(off<.36){best=o;bt=t}}return best&&[best,bt]}

// ---------------------------------------------------------------- things you place: ladders, lanterns, signs, pipe, stations
const props=[],pipeMeshes=[],pumpEnd=new V3(-4.45,.4,-3.6)
// letters cut into the wood: red is the letter, green the same letter blurred, which gives the slope of the cut
function signFace(text){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),w=text.toUpperCase().split(/\s+/),lines=['',''];let i=0;for(const x of w){if(i===0&&(lines[0]+' '+x).trim().length>Math.max(9,text.length/2+1)&&lines[0])i=1;lines[i]=(lines[i]+' '+x).trim()}
 if(!lines[1]&&lines[0].length<8)lines[1]='';g.fillRect(0,0,512,256);g.globalCompositeOperation='lighter';g.textAlign='center';g.textBaseline='middle';lines.forEach((t,k)=>{let s=100;g.letterSpacing='7px';do g.font=s+'px Boogaloo, sans-serif';while(g.measureText(t).width>470&&(s-=4)>20);for(const off of [0,2000]){g.save();g.translate(256-off,k?190:66);g.rotate(k?-.035:.03);g.fillStyle=g.strokeStyle='#f00';g.lineWidth=2.5;g.letterSpacing='7px';g.lineJoin='round';if(off){g.shadowColor='#0f0';g.shadowBlur=9;g.shadowOffsetX=off}g.fillText(t,0,0);g.strokeText(t,0,0);g.restore()}});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;return t}
const signMat=map=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,map:{value:map}},vertexShader:'out vec2 u;out vec3 vp,vn;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);vp=w.xyz;vn=mat3(modelMatrix)*vec3(0.,0.,1.);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:glslShared+'in vec2 u;in vec3 vp,vn;out vec4 o;uniform sampler2D map;void main(){const vec2 px=vec2(1./512.,1./256.),L=vec2(-.5,.86);vec2 t=texture(map,u).rg;vec3 c;if(t.r>.5){vec2 g=vec2(texture(map,u+vec2(px.x*2.,0.)).g-texture(map,u-vec2(px.x*2.,0.)).g,texture(map,u+vec2(0.,px.y*2.)).g-texture(map,u-vec2(0.,px.y*2.)).g);float s=dot(g,L)*2.6,shade=1.-texture(map,u+L*px*4.5).r;c=mix(vec3(.27,.11,.055),vec3(1.1,.74,.4),smoothstep(.2,.38,s));c=mix(c,vec3(.045,.022,.022),max(smoothstep(.1,.35,-s),shade));}else if(t.g>.42)c=vec3(.09,.045,.04);else discard;o=vec4(c*stepped(lightAt(vp,vn,1.,smoothstep(-5.,-.2,vp.y))),1.);}'})
function build(o){const g=new THREE.Group;g.add(thing(o.t==='station'?'base':o.t));if(o.path)g.children[0].geometry=bendLadder(o);g.position.set(o.x,o.y,o.z);g.rotation.y=o.turn;if(o.t==='sign'){const f=new THREE.Mesh(new THREE.PlaneGeometry(.74,.4),signMat(signFace(o.text||'')));f.position.set(.01,.89,.0715);g.add(f)}if(o.t==='lantern')o.light={x:o.x+o.nx*.25,y:o.y-.2,z:o.z+o.nz*.25,r:9.5,c:0xffc070};if(o.t==='rig')o.light={x:o.x+Math.cos(o.turn)*.72+Math.sin(o.turn)*.6,y:o.y+.6,z:o.z-Math.sin(o.turn)*.72+Math.cos(o.turn)*.6,r:6,c:0xff9848};if(o.t==='station'){addBoard(g,'SHOP',-.62,.6,.31,.58);addBoard(g,'SELL ORE',.55,.83,.19,.8);const s=Math.sin(o.turn),c=Math.cos(o.turn);o.light={x:o.x+c*.98+s*.5,y:o.y+1.6,z:o.z-s*.98+c*.5,r:11,c:0xffc880}}o.g=g;scene.add(g);props.push(o);return o}
// off the scene, and off the graphics card: bent ladders and sign lettering belong to one thing only, all else is shared
function toss(g,own){if(own)g.children[0].geometry.dispose();g.traverse(m=>{const map=m.material?.uniforms?.map;if(map&&m.geometry.type==='PlaneGeometry'){map.value.dispose();m.material.dispose();m.geometry.dispose()}});scene.remove(g)}
function unbuild(o){toss(o.g,o.path);props.splice(props.indexOf(o),1);G.placed.splice(G.placed.findIndex(p=>p===o.src),1)}
const keep=o=>{const s={t:o.t,x:o.x,y:o.y,z:o.z,nx:o.nx,nz:o.nz,turn:o.turn,text:o.text,path:o.path};G.placed.push(s);o.src=s;return o}
function run(a,b,parent=scene){const m=thing('pipe'),d=tmp.copy(b).sub(a),l=d.length();m.position.copy(a);m.quaternion.setFromUnitVectors(Y,d.normalize());m.scale.set(1,l,1);parent.add(m);return m}
function drawPipe(){for(const m of pipeMeshes)scene.remove(m);pipeMeshes.length=0;let a=pumpEnd;for(const q of G.pipe){const b=new V3(...q);pipeMeshes.push(run(a,b));const c=thing('collar');c.position.copy(b);c.quaternion.copy(pipeMeshes.at(-1).quaternion);scene.add(c);pipeMeshes.push(c);a=b}
 for(const o of props)if(o.t==='station'||o.t==='rig'){let best=pumpEnd,bd=1e9;for(const q of G.pipe){const v=new V3(...q),d=v.distanceTo(o.g.position);if(d<bd){bd=d;best=v}}const top=o.g.localToWorld(new V3(0,o.t==='rig'?2.45:2.3,o.t==='rig'?0:-.33));pipeMeshes.push(run(best,top))}}
const pipeTip=()=>G.pipe.length?new V3(...G.pipe.at(-1)):pumpEnd.clone()
const clear=(a,b)=>{for(let t=.12;t<.9;t+=.06){tmp.lerpVectors(a,b,t);if(solid(tmp.x,tmp.y,tmp.z)>.18)return false}return true}
let held=0;const BELT=['tool','ladder','lantern','sign','pipe','station','dynamite','rig','dirt'],ghost=new THREE.Group;scene.add(ghost);let ghostOf='',plan=null
function aimPlace(){const t=BELT[held];if(t==='dirt')return aimSpade();plan=null;if(t==='tool'||t==='dynamite'||!G.stock[t]){ghost.visible=false;return}
 const d=strike(camera.position,dir,t==='pipe'?5:3.8);if(ghostOf!==t){if(ghostOf==='ladder')ghost.children[0].geometry.dispose();ghostOf=t;ghost.clear();ghost.add(thing(t==='station'?'base':t==='pipe'?'collar':t,ghostMaterial));if(t==='ladder')ghost.children[0].geometry=bendLadder({y:0})}
 if(d<0){ghost.visible=false;return}const p=new V3().copy(camera.position).addScaledVector(dir,d);slope(p.x,p.y,p.z,n);const flat=Math.hypot(n.x,n.z)||1,nx=n.x/flat,nz=n.z/flat;let ok=true,why='';const o={t,x:p.x,y:p.y,z:p.z,nx,nz,turn:Math.atan2(nx,nz)}
 if(t==='ladder'){why=planLadder(o,p);ok=!why;if(o.path)bendLadder(o,ghost.children[0].geometry)}
 if(t==='lantern'){if(Math.abs(n.y)>.8){ok=false;why='Hang it on a wall.'}o.x+=nx*.02;o.z+=nz*.02}
 if(t==='sign'){if(n.y<.55){ok=false;why='A sign stands on the ground.'}o.turn=me.yaw}
 if(t==='pipe'){const a=pipeTip(),b=new V3(p.x+n.x*.16,p.y+n.y*.16,p.z+n.z*.16);o.x=b.x;o.y=b.y;o.z=b.z;o.turn=0;const l=a.distanceTo(b);if(l>4.2){ok=false;const up=a.y-me.p.y;why='The pipe ends '+Math.round(a.distanceTo(me.p)*FEET)+' ft away'+(up>3?', above you.':up<-3?', below you.':'.')}else if(l<.6){ok=false;why='Aim further along.'}else if(!clear(a,b)){ok=false;why='Rock is in the way.'}}
 if(t==='station'||t==='rig'){o.turn=me.yaw;const top=new V3(p.x,p.y+1.6,p.z);let bd=1e9;for(const q of G.pipe)bd=Math.min(bd,top.distanceTo(tmp.set(...q)));if(n.y<.4){ok=false;why='It needs a level floor.'}else if(bd>5){ok=false;why=G.pipe.length?'Too far from your pipe.':'It needs a pipe. Run one down from the pump.'}else if(p.y>-4){ok=false;why='Go a bit deeper first.'}}
 ghost.visible=true;ghost.position.set(o.x,o.y,o.z);ghost.rotation.y=o.turn;ghost.scale.setScalar(ok?1:.92);U.ghost.value=ok?1:2;plan={o,ok,why}}
function placeIt(){if(BELT[held]==='dynamite')return throwIt();if(!plan)return;const {o,ok,why}=plan;if(!ok){sound('clang',.4);say(why);return}G.stock[o.t]--;reach=1
 if(o.t==='pipe'){G.pipe.push([o.x,o.y,o.z]);tally('pipe');sound('pipe');sparks(new V3(o.x,o.y,o.z),5,Y);drawPipe();tell('pipe','Keep the pipe going down. A station can stand anywhere along it.')}
 else{if(o.t==='station'||o.t==='rig'){for(const [a,h,r] of [[-.7,1.3,1.1],[.7,1.3,1.1],[0,1.7,1]])digAt(o.x+Math.cos(o.turn)*a,o.y+h,o.z-Math.sin(o.turn)*a,r)}
  if(o.t==='sign'){openSign(o);return}keep(build(o));tally(o.t);sound(o.t==='station'||o.t==='rig'?'base':'plant');if(o.t==='rig'){drawPipe();say('It earns '+cashText(rigPay(o.y))+' a minute down here. Deeper is better.')}dust(new V3(o.x,o.y,o.z),5,-o.y);if(o.t==='station'){G.stations.push([o.x+Math.sin(o.turn)*1.5,o.y+.5,o.z+Math.cos(o.turn)*1.5]);drawPipe();say('Your own station. Air, a shop, a chute for your ore and a ride on the pipe.')}}
 hud()}
function takeBack(){look();let best=null,bd=.75;for(const o of props){if(o.t==='station')continue;const ly=o.t==='ladder'?clamp(me.p.y+1.2,o.y,ladderTop(o)):0,lo=.1+(o.t==='ladder'?outAt(o,ly):0);tmp.set(o.x+(o.nx||0)*lo,o.t==='ladder'?ly:o.t==='sign'?o.y+.8:o.t==='rig'?clamp(me.p.y+1,o.y,o.y+2):o.y-.2,o.z+(o.nz||0)*lo).sub(camera.position);const t=tmp.dot(dir);if(t<0||t>4)continue;const off=tmp.addScaledVector(dir,-t).length();if(off<bd){bd=off;best=o}}
 if(best){unbuild(best);if(best.t==='rig')drawPipe();G.stock[best.t]++;sound('pickup');hud();return}const tip=pipeTip();if(G.pipe.length&&tip.distanceTo(camera.position)<4&&tmp.copy(tip).sub(camera.position).normalize().dot(dir)>.93){if(props.some(o=>(o.t==='station'||o.t==='rig')&&o.g.position.distanceTo(tip)<6)){say('Something still hangs on that pipe.');return}G.pipe.pop();G.stock.pipe++;drawPipe();sound('pipe');hud()}}

// ---------------------------------------------------------------- hands. One pose for every tool, everything else is a spring on top
const hands=new THREE.Group,grip=new THREE.Group,itemHand=new THREE.Group;camera.add(hands);hands.add(grip,itemHand)
// the forearm always runs from the wrist to an elbow just off the bottom of the screen, whatever the tool does
const ELBOW=[new V3(.42,-.66,-.1),new V3(-.02,-.74,-.1),new V3(-.34,-.66,-.1)],tmpE=new V3,Z1=new V3(0,0,1),aimQ=new THREE.Quaternion
function forearm(h,elbow){h.updateWorldMatrix(true,true);const s=h.sleeve,v=tmp.copy(tmpE.copy(elbow).setY(elbow.y+Math.max(0,grip.position.y+.3)*(grip.visible?.75:0))).applyMatrix4(hands.matrixWorld);s.parent.worldToLocal(v).sub(s.position).normalize();s.quaternion.setFromUnitVectors(Z1,v)}
const arm=(flip)=>{const g=new THREE.Group,a=new THREE.Group;a.add(thing('glove',handMat));const s=thing('sleeve',sleeveMat);s.position.set(.05,-.011,.08);a.add(s);a.scale.x=flip?-1:1;g.add(a);g.sleeve=s;return g}
const right=arm(false),left=arm(true),itemArm=arm(false);let toolMesh=null,bitMesh=null
function wield(){swingT=0;struck=true;const T=TOOLS[G.tool];if(toolMesh)grip.remove(toolMesh);if(bitMesh)grip.remove(bitMesh);bitMesh=null;if(spade())return wieldSpade();toolMesh=thing(T.model,handMat);grip.add(toolMesh,right,left)
 if(T.bit){bitMesh=thing(T.bit,handMat);bitMesh.position.y={bit5:.3,bit6:.33,bore:.27,cone:.265}[T.bit];grip.add(bitMesh);right.position.set(0,-.12-.015*(G.tool-4),0);right.rotation.set(0,0,-Math.PI/2);left.position.set(-.052,.13,-.01);left.rotation.set(0,.2,.25)}else{right.position.set(0,.1,0);right.rotation.set(0,0,0);left.position.set(0,-.12,0);left.rotation.set(0,-.15,0)}dress()}
itemHand.add(itemArm);let itemMesh=null,itemShown=''
function showItem(){const t=BELT[held];if(t===itemShown)return;itemShown=t;if(itemMesh)itemHand.remove(itemMesh);itemMesh=null;if(t!=='tool'&&t!=='dirt'){itemMesh=thing({pipe:'pipe',station:'crate',rig:'crate'}[t]||t,handMat);const k={ladder:.2,lantern:.62,sign:.3,pipe:.42,station:.26,dynamite:.8,rig:.26}[t];itemMesh.scale.setScalar(k);itemMesh.position.set(0,{ladder:-.2,lantern:-.04,sign:-.06,pipe:-.2,station:.05,dynamite:.03,rig:.05}[t],t==='lantern'?-.09:0);itemHand.add(itemMesh)}raise=0}
// Key poses of a two-handed blow: [x,y,z of the grip, tilt, turn, roll, right hand and left hand along the handle, view tilt, view roll].
// The right hand climbs towards the head to lift it over the shoulder and slides down to meet the left as the weight falls.
const POSE={rest:[.23,-.29,-.46,-.3,.16,.2,.1,-.12,0,0],pull:[.19,-.25,-.4,-.35,.2,.06,.12,-.13,-.004,-.004],up:[.2,-.03,-.4,.62,.3,-.34,.24,-.13,.03,-.022],hang:[.19,-.01,-.38,.8,.32,-.38,.23,-.13,.034,-.024],mid:[.17,-.06,-.48,-.1,.34,-.1,.1,-.14,-.004,0],hit:[.13,-.17,-.5,-.86,.42,.14,-.02,-.15,-.042,.012],stuck:[.12,-.2,-.54,-1.0,.4,.17,-.02,-.15,-.05,.014]}
const now9=POSE.rest.slice(),from9=POSE.rest.slice(),off9=[0,0,0];let chain=false
const mix9=(a,b,t)=>{for(let i=0;i<10;i++)now9[i]=a[i]+(b[i]-a[i])*t}
function swingPose(t){ // t runs 0 to 1 over one blow
 const e=ease;if(t<.2)mix9(from9,POSE.pull,e(t/.2));else if(t<.46)mix9(POSE.pull,POSE.up,1-(1-(t-.2)/.26)**2.2);else if(t<.54)mix9(POSE.up,POSE.hang,(t-.46)/.08);else if(t<.60)mix9(POSE.hang,POSE.mid,((t-.54)/.06)**1.7);else if(t<.64)mix9(POSE.mid,POSE.hit,(t-.6)/.04);else if(t<.72)mix9(POSE.hit,POSE.stuck,1-(1-(t-.64)/.08)**3);else mix9(POSE.stuck,holding?POSE.pull:POSE.rest,e((t-.72)/.28)*(holding?.55:1))
 const w=t>.2&&t<.72?Math.sin((t-.2)/.52*Math.PI):0;now9[0]+=off9[0]*w;now9[4]+=off9[1]*w;now9[5]+=off9[2]*w}
let raise=1,swing=0,swingT=0,struck=true,holding=false,reach=0,kick=0,stop=0,nod=0,nodV=0,roll=0,sway=new THREE.Vector2,spin=0
const ease=t=>t*t*(3-2*t)
function moveHands(dt){const T=TOOLS[G.tool],shovel=spade(),drill=!!T.bit&&!shovel,tool=BELT[held]==='tool';raise=Math.min(1,raise+dt*4.5);reach=Math.max(0,reach-dt*3);kick*=Math.exp(-dt*14);grip.visible=tool||shovel;itemHand.visible=!tool&&!shovel&&!!G.stock[BELT[held]]
 // the blow lands before the hands are drawn, so the freeze shows the point in the rock
 if(!tool){swingT=0;struck=true}if(swingT>0&&stop<=0&&mode==='play'){const was=1-swingT;swingT=Math.max(0,swingT-dt/T.rate/(has(2)?.9:1)*haste());if(was<.64&&1-swingT>=.64&&!struck){struck=true;swingT=.36;hit()}if(was<.53&&1-swingT>=.53)sound('whoosh',.35,rnd(1.1,.9))}
 const b=me.bob*1.795,go=stride,idle=Math.sin(U.time.value*1.7)*.004,down=(1-ease(raise))*.4+me.dip*.5;sway.x+=(clamp(turned.x*.0016,-.06,.06)-sway.x)*(1-Math.exp(-dt*10));sway.y+=(clamp(turned.y*.0016,-.06,.06)-sway.y)*(1-Math.exp(-dt*10));turned.set(0,0)
 hands.position.set(Math.cos(b)*.014*go-sway.x*.6,Math.abs(Math.sin(b))*-.018*go+idle-down+sway.y*.5-(me.climb?.1:0),0);hands.rotation.set(sway.y*.8,sway.x*1.1,Math.cos(b)*.012*go)
 if(shovel)moveSpade(dt)
 else if(drill){const on=holding&&tool&&mode==='play';spin+=dt*(on?26:0);if(bitMesh)bitMesh.rotation.y=spin;const j=on?.004:0;grip.position.set(.17+rnd(j,-j),-.2+rnd(j,-j),-.44+kick*.05-(on?.05:0));grip.rotation.set(-1.3+rnd(j,-j)*2,.13,.0,'YXZ')}
 else{if(swingT>0)swingPose(1-swingT);else mix9(now9,POSE.rest,1-Math.exp(-dt*9));const q=now9,j=stop>0?rnd(.006,-.006):0;grip.position.set(q[0]+j,q[1]+j,q[2]);grip.rotation.set(q[3]+j*2,q[4],q[5],'YXZ');right.position.set(0,q[6],0);left.position.set(0,q[7],0)}
 const r=Math.sin(ease(reach)*Math.PI);itemHand.position.set(.27-r*.12,-.25+r*.06,-.5-r*.2);itemHand.rotation.set(-.12-r*.5,.25,0)
 if(tool||shovel){forearm(right,ELBOW[0]);forearm(left,shovel?FRONT:ELBOW[drill?2:1])}else forearm(itemArm,ELBOW[0])
 if(stop>0)stop-=dt}
const turned=new THREE.Vector2,drillNow=()=>!!TOOLS[G.tool].bit||BELT[held]!=='tool'

// ---------------------------------------------------------------- digging
const look=()=>dir.set(-Math.sin(me.yaw)*Math.cos(me.pitch),Math.sin(me.pitch),-Math.cos(me.yaw)*Math.cos(me.pitch))
function digAt(x,y,z,r){const got=carve(x,y,z,r);if(got===null)return 0;changed(x,y,z,r);return got}
function changed(x,y,z,r){const S=core.S;for(let a=Math.floor((x-r-1.8)/S);a<=Math.floor((x+r+1.8)/S);a++)for(let b=Math.floor((y-r-1.8)/S);b<=Math.floor((y+r+1.8)/S);b++)for(let c=Math.floor((z-r-1.8)/S);c<=Math.floor((z+r+1.8)/S);c++){const k=CK(a,b,c),q=chunks.get(k);if(q?.v){if(dug.has(k))dirty.add(k);checkThings(q)}}}
const guarded=(x,y,z)=>y>-2.4&&campSpots.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)
// a blow lands: everything holds still for a blink, the view is knocked down and springs back, and a low thud sits under the sound of the rock
function blow(force,still){nodV-=force*settings.shake;roll+=rnd(.012,-.012)*force*settings.shake;stop=still;sound('thud',Math.min(1,force*.7),rnd(1.08,.92))}
function hit(){look();const T=TOOLS[G.tool],o=aimOre(3),t=strike(camera.position,dir,3);const drill=!!T.bit
 reticle('kick');if(o&&(t<0||o[1]<t+.35)){const [q,d]=o,p=tmp.copy(camera.position).addScaledVector(dir,d).clone(),I=ORE[q.kind],c=new THREE.Color(I.light);kick=1;tmp2.set(...q.n);const out=tmp2.clone()
  if(T.power<I.need){sound('clang',.8,rnd(1.05,.95));sparks(p,9,out);if(!drill)blow(.8,.05);tell('weak'+I.need,I.name+' is too tough for this '+T.name.toLowerCase()+'.');return}
  q.hp-=1+(T.power-I.need)*.8;sound('orehit',.8,rnd(1.12,.92)+(1-Math.max(0,q.hp)/I.hard)*.25);chips(p,7,out,[c.r,c.g,c.b]);sparks(p,5,out,[c.r*.5+.5,c.g*.5+.5,c.b*.5+.5]);q.mesh.position.set(q.x+rnd(.03,-.03),q.y+rnd(.03,-.03),q.z+rnd(.03,-.03));q.mesh.updateMatrix();if(!drill)blow(1,.065)
  if(q.hp<=0){blow(1.5,drill?0:.11);sound('rubble');sparks(p,8,out,[c.r*.5+.5,c.g*.5+.5,c.b*.5+.5]);sound('orebreak',.9,rnd(1.06,.96));dust(p,6,-q.y,out);breakOff(p,6,out,layerId(q.y,me.zone),.08);chips(p,12,out,[c.r,c.g,c.b],1.3);dropOre(q)}charmHit(p,out,false);return}
 if(t<0)return;const over=T.power-rockAt(camera.position.y+dir.y*t),k=(over<.6?.82:over<1.2?.92:1)*bigger(),r=T.r*k,in0=t+T.bite*k-r,steep=clamp(-dir.y*2-1.1,0,.75),x=lerp(camera.position.x+dir.x*in0,me.p.x,steep),y=camera.position.y+dir.y*in0,z=lerp(camera.position.z+dir.z*in0,me.p.z,steep),p=new V3(camera.position.x+dir.x*t,camera.position.y+dir.y*t,camera.position.z+dir.z*t),out=slope(p.x,p.y,p.z,new V3),need=rockAt(p.y);kick=1
 if(guarded(x,y,z)){sound('clang',.4);tell('camp','Not under the camp. Dig a few steps away.');return}
 if(T.power<need){sound('clang',.9,rnd(1.05,.95));sparks(p,9,out);me.shake=.4;if(!drill)blow(.9,.06);say('This rock is too hard for the '+T.name.toLowerCase()+'.');return}
 const c=layerAt(p.y,me.zone);gotDirt(digAt(x,y,z,r));const id=layerId(p.y,me.zone);scar(p,r,out);breakOff(p,drill?1:3,out,id,(need<1?.15:.2)*(drill?.7:1));breakOff(p,drill?3:9,out,id,need<1?.06:.085);chips(p,drill?6:16,out,c,.8);dust(p,drill?2:6,-p.y,out,me.zone);burst(p,out,drill?3:12,c,r);if(need>=1.5)sparks(p,drill?3:7,out);for(let i=0;i<(drill?2:7);i++){tmp2.set(rnd(1,-1),rnd(1,.2),rnd(1,-1)).normalize().multiplyScalar(r*.95);bit(0,tmp.set(x,y,z).add(tmp2),tmp2.set(rnd(.2,-.2),0,rnd(.2,-.2)),rnd(.05,.02),rnd(1.3,.6),c,8)}me.shake=Math.max(me.shake,.16);if(!drill){blow(.55+Math.min(need,4)*.12,.04+Math.min(need,4)*.006);sound('rubble',.5+need*.12,rnd(1.15,.85))}sound(need<1?'digsoil':need<1.5?'digclay':need<4?'digrock':'digdeep',drill?.45:.9,rnd(1.12,.9));if(!drill||nextScar%4===0)sound('break',(drill?.4:.62)+Math.min(need,5)*.06,rnd(1.12,.86)*(need<1?.8:1));charmHit(p,out,true)}
let drillTone=0
function work(dt){const T=TOOLS[G.tool];if(spade())return workSpade();if(BELT[held]!=='tool'){return}if(!holding)drillTone=-10
 if(T.bit){if(holding){const first=drillTone<-9;drillTone-=dt;if(drillTone<=0){sound(first?'drillstart':'drillloop',.5,1.06-G.tool*.04);drillTone=.33}swing-=dt;if(swing<=0){swing=T.rate*(has(2)?.9:1)/haste();hit()}}else swing=0}
 else if(holding&&swingT<=0&&raise>=1){from9.splice(0,10,...now9);off9[0]=rnd(.03,-.03);off9[1]=rnd(.12,-.12);off9[2]=rnd(.12,-.12);swingT=1;struck=false}}

// ---------------------------------------------------------------- camp, lights, far land and sky
const campSpots=[[0,-5.6,1.5],[4.6,-3.4,2.3],[-5,-3.8,1.6],[-4.6,3.4,2.4],[1.2,3.6,1],[-2.5,-5.4,1.7]],camp=[]
// the chute stands on the first of these spots you have not dug away
const chuteSpots=[[-2.5,-5,.4],[2.2,-6.4,-.2],[-7.4,.6,1.4],[8.6,-8.2,-.85],[-1.5,7.5,2.9]],chute={n:0},folk=[]
function addBoard(g,text,x,y,z,k){const b=thing('board'),f=new THREE.Mesh(new THREE.PlaneGeometry(.8,.42),signMat(signFace(text)));f.position.set(0,-.282,.027);b.add(f);b.position.set(x,y,z);b.scale.setScalar(k);g.add(b)}
function buildCamp(){const put=(name,x,z,turn=0,k=1,r=0,h=2)=>{const m=thing(name);m.position.set(x,core.height(x,z)-.03,z);m.rotation.y=turn;m.scale.setScalar(k);scene.add(m);camp.push(m);if(r)boxes.push({x,z,r,y:m.position.y,h});return m}
 for(const m of camp)toss(m);camp.length=boxes.length=0
 const wagon=put('shop',4.6,-3.4,-.75,1,0),old=person('splinter'),lad=person('son'),[cx,cz,ct]=chuteSpots[chute.n],C=Math.cos(ct),S=Math.sin(ct),hopper=put('chute',cx,cz,ct);folk.splice(0,2,old,lad);old.g.scale.setScalar(1.1);old.g.position.set(-.12,.985,.09);wagon.add(old.g);addBoard(wagon,'SHOP',.78,2.16,1.0,.8);lad.g.position.set(.885,.03,0);hopper.add(lad.g);addBoard(hopper,'SELL ORE',0,2.0,-.2,.86);Object.assign(chute,{x:cx,z:cz,turn:ct,m:hopper});campSpots[5]=[cx,cz-.4,1.7];for(const [a,b,r] of [[-.25,0,.4],[.25,0,.4],[0,-1.15,.42],[.9,0,.27]])boxes.push({x:cx+a*C+b*S,z:cz-a*S+b*C,r,y:0,h:2})
 for(const a of [-1,-.35,.35,1])boxes.push({x:4.6+a*Math.cos(-.75),z:-3.4-a*Math.sin(-.75),r:.62,y:0,h:2.4});put('shelf',0,-5.6,0,1);for(const a of [-.6,0,.6])boxes.push({x:a,z:-5.6,r:.3,y:0,h:1.8});fillShelf();buildWick(put);put('pump',-5,-3.8,.0,1,.6);put('tent',-4.6,3.4,2.1,1,1.25);put('campfire',1.2,3.6,.3,1,.45,.6);put('crate',7.2,-1.7,.4,1,.5,.6);put('crate',7.35,-1.6,1.2,.8);camp.at(-1).position.y+=.6;put('barrel',6.6,-.6,0,1,.3,.8);put('barrel',-6.6,-3,1,.95,.3,.8);put('barrel',-2.4,5,2,1,.3,.8);put('cactus',9.5,4.5,.4,1.1,.25);put('cactus',-11,-5,2,.9,.25);put('deadtree',-9.5,7.5,0,1.5,.3);put('boulder0',3.5,8.5,1,1.3,.8,1);put('boulder1',-3.5,-9,2,1.6,1,1.2)
 put('skull',6.4,-8.6,.5,1);put('wheel',8.6,-4.6,-.5,1,.35,1);put('fence',-9.4,-1.5,1.35,1);for(const t of [-.8,0,.8])boxes.push({x:-9.4+t*Math.cos(1.35),z:-1.5-t*Math.sin(1.35),r:.2,y:0,h:1.1});put('fence',-9.2,1.1,1.75,.95);put('pricklypear',-7.4,-6.6,.7,1.1,.4,.6);put('pricklypear',10.4,1.2,2.2,.9,.35,.6);put('agave',5.8,5.9,0,.9);put('agave',-6.3,6.6,1,1.1);put('agave',1.8,-9.6,2,.8)
 // the open caves: rocks around the mouth and a board that says so
 for(const q of G.caves.filter((q,i,l)=>q.length===7&&q[1]>core.height(q[0],q[2]))){const a=Math.atan2(q[5]-q[2],q[3]-q[0]),C=Math.cos(a),S=Math.sin(a),at=(f,s)=>[q[0]+C*f-S*s,q[2]+S*f+C*s];for(const [f,s,k] of [[7.4,-3,1.9],[8.8,-1.2,2.3],[9.1,1.1,2],[7.2,3,1.7],[3.6,-3.3,1],[2.2,3.4,1.2]])put('boulder'+(s>0?1:0),...at(f,s),s*3,k);put('agave',...at(5,3.6),1,1);put('fern',...at(4.6,-3.1),1,1.2);put('skull',...at(-1.6,2.7),Math.PI/2-a+2.6,.9);const [x,z]=at(-1.2,-2.7),g=put('sign',x,z,-Math.PI/2-a,1.35,.2,1.2),f=new THREE.Mesh(new THREE.PlaneGeometry(.74,.4),signMat(signFace('CAVE')));f.position.set(.01,.89,.0715);g.add(f)}
 for(let i=0;i<34;i++){const a=i*2.4+1,r=13+i*1.5+core.hash(i,1,2,1)*5,q=core.hash(i,2,3,2);put(q<.4?'pricklypear':q<.8?'agave':q<.9?'fence':'skull',Math.cos(a)*r,Math.sin(a)*r,a*3,.75+q*.6)}
 for(let i=0;i<70;i++){const a=i*2.4,r=9+i*.75+core.hash(i,1,1,1)*5,x=Math.cos(a)*r,z=Math.sin(a)*r,q=core.hash(i,2,2,2);put(q<.62?'tuft':q<.75?'cactus':q<.9?'boulder'+(i&1):'deadtree',x,z,a*3,q<.62?1+q:.7+q*.6+(q>.75&&q<.9?core.hash(i,3,3,3)*2:0),0)}}
// seen from under the ground, a cave that runs on past the loaded rock must end in the dark and not show the desert or the sky. top: height of the surface overhead, far below everything when you are outside
U.top={value:-1e4};const buried='uniform float top;bool buried(vec3 v){return cameraPosition.y+26.*v.y/max(length(v.xz),.001)<top-1.;}'
const farLand=(()=>{const m=groundMaterial.clone();m.uniforms=U;m.vertexShader='in vec2 aux;out vec3 vp,vn;out vec2 vx;out float sunk;void main(){vec4 w=modelMatrix*vec4(position,1.);float d=distance(w.xz,cameraPosition.xz);sunk=1.-smoothstep(17.,27.,d);w.y-=sunk*40.+.12;vp=w.xyz;vn=normal;vx=aux;gl_Position=projectionMatrix*viewMatrix*w;}';m.fragmentShader=m.fragmentShader.replace('void main(){vec3 n=','in float sunk;'+buried+'void main(){if(sunk>.05||buried(vp-cameraPosition))discard;vec3 n=');return m})();let farMesh=null
function buildFar(){if(farMesh){scene.remove(farMesh);farMesh.geometry.dispose()}const R=64,A=128,p=[],nn=[],a=[],ix=[],g=new THREE.BufferGeometry;for(let i=0;i<=R;i++)for(let j=0;j<A;j++){const r=2+(i/R)**2.1*420,t=j/A*Math.PI*2,x=Math.cos(t)*r,z=Math.sin(t)*r,h=core.height(x,z),e=.6+r*.02;p.push(x,h,z);tmp.set(core.height(x-e,z)-core.height(x+e,z),2*e,core.height(x,z-e)-core.height(x,z+e)).normalize();nn.push(tmp.x,tmp.y,tmp.z);a.push(1,1);if(i<R){const o=i*A+j,q=i*A+(j+1)%A;ix.push(o,q,o+A,q,q+A,o+A)}}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('aux',new THREE.Float32BufferAttribute(a,2));g.setIndex(ix);farMesh=new THREE.Mesh(g,farLand);farMesh.frustumCulled=false;scene.add(farMesh)}
const sky=new THREE.Mesh(new THREE.SphereGeometry(800,32,20),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'out vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:glslShared+buried+`in vec3 d;out vec4 o;uniform float dusk;
void main(){vec3 v=normalize(d);if(buried(v)){o=vec4(mood*.35,1.);return;}float h=v.y+(vnoise(v*vec3(9.,30.,9.))-.5)*.05;vec3 c=h<.06?vec3(.93,.66,.40):h<.16?vec3(.90,.58,.40):h<.30?vec3(.80,.50,.42):h<.5?vec3(.62,.44,.45):vec3(.44,.38,.46);c*=.96+.08*step(.5,vnoise(v*vec3(20.,90.,20.)));
 float s=distance(v,normalize(vec3(sun.x,.17,sun.z)));if(s<.095)c=s>.088?vec3(.35,.16,.12):vec3(.99,.88,.60);
 vec2 w=normalize(v.xz);if(v.y>.09){float cl=vnoise(vec3(w.x*2.4+9.,v.y*16.,w.y*2.4+9.))*.7+vnoise(vec3(w.x*7.+20.,v.y*34.,w.y*7.+20.))*.3;float cc=cl-.18*abs(v.y-.24)*8.;if(cc>.56)c=cc<.575?vec3(.30,.18,.18):mix(vec3(.97,.84,.66),vec3(.86,.62,.52),step(vnoise(vec3(w.x*7.+20.,v.y*34.+1.2,w.y*7.+20.)),.45));}
 for(int i=0;i<2;i++){float k=float(i),m=vnoise(vec3(w.x*(3.+k*2.)+k*20.+9.,3.,w.y*(3.+k*2.)+9.)),e=.012+(1.-k)*.03+smoothstep(.5,.56,m)*(.075-k*.03)+vnoise(vec3(w.x*30.+40.,7.,w.y*30.+40.))*.008;if(v.y<e)c=v.y>e-.0022?vec3(.16,.09,.10):(k<.5?vec3(.60,.38,.36):vec3(.50,.28,.24))*(.9+.2*step(.5,vnoise(vec3(w.x*60.+70.,v.y*40.,w.y*60.+70.))));}
 o=vec4(c*mix(vec3(.30,.24,.52),vec3(1.),dusk)*mix(.35,1.,dusk),1.);}`}));sky.renderOrder=1; /* last of the solid things, so it is painted only where it shows */sky.frustumCulled=false;scene.add(sky)
const campLights=[{x:1.2,y:.5,z:3.6,r:8,c:0xff9040,fire:1},{x:4.6,y:1.8,z:-2.6,r:6,c:0xffc880}]
// the colour of the dark in every layer, then in every kind of cave
const MOOD=[[.045,.038,.055],[.06,.04,.035],[.025,.05,.07],[.06,.052,.045],[.062,.04,.05],[.04,.03,.06],[.07,.05,.032],[.085,.04,.05],[.038,.03,.09],[.085,.022,.04],0,[.05,.085,.12],[.12,.04,.015],[.05,.075,.02],[.025,.085,.08],[.09,.05,.12]]
const RGB=new THREE.Color,GLOW={vent:[0xff7028,5.5],sicklump:[0xa8d838,5.5],mushrooms:[0x58b0a0,2.6],toadstool:[0x68d8bc,5.5],pod:[0x90ffe0,4]}
function lights(){const all=[];for(const l of campLights)all.push(l);for(const o of props)if(o.light)all.push(o.light);for(const o of oreList)if(ORE[o.kind].glow)all.push(o.light||(o.light={x:o.x+o.n[0]*.4,y:o.y+o.n[1]*.4,z:o.z+o.n[2]*.4,r:3.6,c:ORE[o.kind].light}))
 for(const c of chunks.values())if(c.things)for(const o of c.things)if(o.mesh&&GLOW[o.kind])all.push(o.light||(o.light={x:o.x+o.n[0]*.6,y:o.y+o.n[1]*(o.kind==='toadstool'?2.4*o.grow:.6),z:o.z+o.n[2]*.6,r:GLOW[o.kind][1],c:GLOW[o.kind][0]}));all.push(...deepLights(),...magicLights())
 for(const l of all)l.d=(l.x-me.p.x)**2+(l.y-me.p.y)**2+(l.z-me.p.z)**2-l.r*l.r;all.sort((a,b)=>a.d-b.d);for(let i=0;i<LIGHTS;i++){const l=all[i],on=l&&l.d<900;U.lightPos.value[i].set(l?.x||0,l?.y||0,l?.z||0,on?l.r:0);if(on){RGB.set(l.c);const f=l.fire?.9+.12*Math.sin(U.time.value*9)*Math.sin(U.time.value*5.3):1;U.lightColor.value[i].setRGB(RGB.r*f,RGB.g*f,RGB.b*f)}}}

// ---------------------------------------------------------------- air, heat, cold and rays
const feel=[[0,0,0],[.62,.84,.98],[1,.42,.10],[.55,.80,.16],[0,0,0],[0,0,0]];let beat=0,click=0,ambient=0,discover=0
// air only runs down where none comes in: in natural caves, and deeper than 40 ft with no pipe or station close by
const THIN=12
let thinT=0,thinAir=false,airSaid=0,tick10=0
function airThin(){const {x,y,z}=me.p,deep=core.height(x,z)-y;for(const q of G.pipe)if(Math.hypot(q[0]-x,q[1]-y-1,q[2]-z)<7)return false;return deep>THIN||deep>3&&core.at(x,y+1,z)<-.1}
function alarm(t,hard){const e=$('#alarm');e.className='';void e.offsetWidth;e.innerHTML='<i class="pic" style="--i:0"></i><span></span>';e.lastChild.textContent=t;e.className=hard?'on hard':'on'}
const under=()=>me.p.y<core.height(me.p.x,me.p.z)-1.2
// standing on the camp's own ground, not in a tunnel under it
const onTop=()=>me.p.y>core.height(me.p.x,me.p.z)-1
function stationNear(){if(onTop()&&Math.hypot(me.p.x-4.6+1.0,me.p.z+3.4-1.1)<2.9)return{camp:true};for(const o of props)if(o.t==='station'&&o.g.position.distanceTo(me.p)<3)return o;return null}
function live(dt){const full=GEAR.tank.value[G.tank],st=stationNear(),down=under();near=st&&(st.camp||Math.abs(st.g.position.y-me.p.y)<1.5&&clear(camera.position,new V3(st.x,st.y+1.2,st.z)))?st:null;near2=chuteNear();near3=!near&&!near2&&wickNear();if(G.hex&&onTop())bank()
 if((thinT-=dt)<0){thinT=.4;const was=thinAir;thinAir=down&&!st&&airThin();if(thinAir&&!was)tell('thin','No fresh air reaches this far. Your tank is running now. Pipes and stations bring air.')}
 const thin=thinAir&&down&&!st,use=(keys.ShiftLeft&&me.v.lengthSq()>4?1.35:1)*(has(0)?.88:1);if(thin)G.air-=dt*use;else{if(G.air<full-1&&(st&&down||down&&airSaid))if((ambient-=dt)<0){ambient=.7;sound('refill',.4)}G.air=Math.min(full,G.air+dt*full/(!down||st?3:9))}
 $('#air').classList.toggle('idle',!thin);{const left=Math.ceil(G.air/use);if(G.air>full*.55)airSaid=0;if(thin&&airSaid<1&&G.air<full*.5){airSaid=1;if(left>14){alarm('Half your air is gone');sound('airhalf')}}if(thin&&left<=10&&left>0){airSaid=2;if(tick10!==left){tick10=left;alarm(left===1?'1 second of air':left+' seconds of air',true);sound('airten',1,1+(10-left)*.045)}}else{if(tick10)$('#alarm').className='';tick10=0}}
 const list=core.rooms(me.p.x,me.p.y,me.p.z,me.p.x,me.p.y,me.p.z,30),spot=list.filter(r=>r.kind).sort((a,b)=>me.p.distanceToSquared(a)-me.p.distanceToSquared(b));for(let i=0;i<ZONES;i++){const r=spot[i];U.zone.value[i].set(r?.x||0,r?.y||0,r?.z||0,r?.r||0);U.zoneKind.value[i]=r?.kind||0}
 const z=me.zone=core.zoneOf(me.p.x,me.p.y+1,me.p.z,list),bad=z>0&&z<4,safe=!bad||G.suit===z;me.harm=clamp(me.harm+(safe?-dt/3:dt/(has(6)?14:7)),0,1);if(bad)me.feelKind=z
 if(z){const id=spot[0]?.id;if(me.zoneSeen!==id){me.zoneSeen=id;sound('discover',.8);if(!gone.has('z'+id)){gone.add('z'+id);tally('cave')}}}
 const col=feel[me.feelKind||0];ink.mat.uniforms.feel.value.set(col[0],col[1],col[2],Math.max(me.harm,bad?.16:0))
 if((beat-=dt)<0&&(thin&&G.air<full*.22||me.harm>.35)&&down){beat=lerp(1.5,.55,Math.max(me.harm,1-G.air/(full*.22)));sound('airlow',.8)}
 if(z===3||spot.some(r=>r.kind===3&&Math.hypot(r.x-me.p.x,r.y-me.p.y,r.z-me.p.z)<r.r*2.6)){if((click-=dt)<0){click=Math.random()**2*(z===3?.16:.9);sound('geiger',.5,rnd(1.1,.9));bump('ray')}}
 if(z===1&&!safe&&Math.random()<dt*.6)sound('freeze',.6);if(z===2&&!safe&&Math.random()<dt*.6)sound('burn',.6)
 if(me.harm>=1)faint(['','You froze stiff.','You were cooked.','You started to glow.'][me.feelKind]);else if(G.air<=0)faint('You ran out of air.')
 // what floats about
 const p=tmp.set(me.p.x+rnd(7,-7),me.p.y+rnd(5,-1),me.p.z+rnd(7,-7));if(solid(p.x,p.y,p.z)<-.2){if(z===1&&Math.random()<.5)bit(3,p,tmp2.set(rnd(.2,-.2),-.35,rnd(.2,-.2)),rnd(.05,.02),4,[.86,.95,1]);else if(z===2&&Math.random()<.5)bit(3,p,tmp2.set(rnd(.3,-.3),rnd(1,.3),rnd(.3,-.3)),rnd(.05,.02),2.2,[1,rnd(.7,.35),.12]);else if(z===4&&Math.random()<.5)bit(3,p,tmp2.set(rnd(.1,-.1),rnd(.22,.04),rnd(.1,-.1)),rnd(.05,.02),4.5,[.55,1,.86]);else if(z===5&&Math.random()<.2)bit(2,p,tmp2.set(0,0,0),rnd(.07,.03),.7,[1,.86,1]);else if(z===3&&Math.random()<.4)bit(3,p,tmp2.set(rnd(.15,-.15),rnd(.15,-.15),rnd(.15,-.15)),rnd(.045,.02),3.5,[.75,.98,.3]);else if(down&&!z&&me.p.y<-18&&Math.random()<dt*.9){let y=p.y;while(y<p.y+5&&solid(p.x,y,p.z)<0)y+=.25;if(y<p.y+5)bit(4,tmp.set(p.x,y-.15,p.z),tmp2.set(0,0,0),.07,3,[.55,.75,.82],9)}else if(down&&Math.random()<.06)bit(3,p,tmp2.set(rnd(.08,-.08),-.05,rnd(.08,-.08)),.016,4,[.8,.7,.55])}
 if(z===1&&Math.random()<dt*1.2){look();bit(1,tmp.copy(camera.position).addScaledVector(dir,.5).add(tmp2.set(0,-.16,0)),tmp2.copy(dir).multiplyScalar(.5),.13,.8,[.85,.93,.97],-.1,1.6)}
 if(Math.random()<dt*.012&&down)sound('rumble',.4)
 const ft=Math.round(depthOf(me.p.y)*FEET);if(ft>G.best)G.best=ft
 if(audio){const t=audio.currentTime;room0.gain.setTargetAtTime(down?clamp(-solid(me.p.x,me.p.y+1.4,me.p.z)/1.2,.12,.5):0,t,.4);humGain.gain.setTargetAtTime((down?.05:.03)*settings.sound*(z===2?2.2:1),t,.6);humTone.frequency.setTargetAtTime(z===2?420:z===1?900:down?170:420,t,.8)}}
let near=null,near2=null
// the chute: walk up to it at camp. At a station the right half is the chute and the left half the shop, whichever you look at
function chuteNear(){if(onTop()&&Math.hypot(me.p.x-chute.x-Math.sin(chute.turn)*.95,me.p.z-chute.z-Math.cos(chute.turn)*.95)<1.7)return{camp:true};if(!near||near.camp)return null;const c=Math.cos(near.turn),s=Math.sin(near.turn),at=a=>tmp.set(near.x+c*a,near.y+1,near.z-s*a).sub(camera.position).normalize().dot(dir);return at(.55)>at(-.62)?near:null}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
// breathe, blink, follow you with the eyes first and the head after, nod when you buy or sell
function moveFolk(dt){if(me.ready&&mode==='play'&&me.p.y>-3&&[[0,.3],[-.4,.25],[.4,.25],[.85,0],[0,-1.1]].some(([a,b])=>{const C=Math.cos(chute.turn),S=Math.sin(chute.turn),x=chute.x+a*C+b*S,z=chute.z-a*S+b*C;return solid(x,core.height(x,z)-.35,z)<0})&&chute.n<chuteSpots.length-1){chute.n++;buildCamp()}
 if(me.ready&&mode==='play'&&me.p.y>-3&&wick.n<wickSpots.length-1&&undermined(wick.x,wick.z,wick.turn,[[0,.45],[-.4,-.2],[.4,-.2],[0,-.75]])){wick.n++;buildCamp()}
 const t=U.time.value;for(const [i,f] of folk.entries()){const p=f.head.getWorldPosition(tmp),dx=camera.position.x-p.x,dy=camera.position.y-p.y,dz=camera.position.z-p.z,h=Math.hypot(dx,dz);if(h>16)continue;const home=[-.75,chute.turn,wick.turn][i],a=wrap(Math.atan2(dx,dz)-home),see=h<8&&Math.abs(a)<1.9,yaw=see?clamp(a,-1.05,1.05):Math.sin(t*.31+i*2)*.5,pitch=see?clamp(-Math.atan2(dy,h),-.35,.4):.08
  f.yaw+=(yaw-f.yaw)*(1-Math.exp(-dt*4));f.pitch+=(pitch-f.pitch)*(1-Math.exp(-dt*4));f.nod=Math.max(0,f.nod-dt*.9);const breath=Math.sin(t*1.7+i*2);f.head.rotation.set(f.pitch+Math.sin(f.nod*19)*.2*f.nod+breath*.012,f.yaw,Math.sin(t*.5+i)*.035,'YXZ');f.body.scale.set(1+breath*.004,1+breath*.005,1+breath*.012);f.head.position.y=f.at*(1+breath*.005)
  for(const e of f.eyes)e.rotation.set(clamp(pitch-f.pitch,-.3,.3),clamp((see?a:yaw)-f.yaw,-.5,.5),0);if((f.blink-=dt)<0)f.blink=rnd(5,1.6);const shut=f.blink<.16?Math.sin(f.blink/.16*Math.PI):0;for(const l of f.lids)l.rotation.x=lerp(f.open-(f.nod>.1?.2:0),.95,shut)}}
function faint(why){if(mode!=='play')return;mode='faint';holding=false;sound('faint');const lost=has(7)?0:Math.ceil(G.load.length/2);let sx=0,sz=1,sy=null,bd=1e9;for(const [x,y,z] of G.stations){const d=me.p.distanceTo(tmp.set(x,y,z));if(d<bd){bd=d;[sx,sy,sz]=[x,y,z]}}
 $('#why').textContent=why;$('#lost').textContent=lost?'Half the ore stayed behind ('+lost+(lost>1?' pieces':' piece')+').':G.load.length?'The watch kept your pockets shut. Nothing is lost.':'At least the sack was empty.';if(G.hex&&!has(7))$('#lost').textContent+=' The hagstone rolled away in the dark.';document.body.classList.add('fainted')
 setTimeout(()=>{G.load.sort((a,b)=>a.w-b.w);G.load.splice(0,lost);if(!has(7))G.hex=0;me.harm=0;G.air=GEAR.tank.value[G.tank];goTo(sx,sy,sz)},1700);setTimeout(()=>{document.body.classList.remove('fainted');sound('wake');mode='play';hud();save()},3600)}
function goTo(x,y,z){me.p.set(x,y??0,z);me.v.set(0,0,0);me.ready=false;me.deep=y!=null}

// ---------------------------------------------------------------- frame
// the eye never gets closer to rock than the corners of the picture, or you would look out through the back of it
function clearEye(){const c=camera.position;for(let i=0;i<6;i++){const s=solid(c.x,c.y,c.z)+.18;if(s<=.004)break;slope(c.x,c.y,c.z,n);c.addScaledVector(n,Math.min(s,.25)*.8)}}
let last=0,ticks=0,tide=0,slow=0
function frame(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(mode!=='pause')U.time.value+=dt;streamGround(me.p)
 if(!me.ready&&nearReady(me.p)){if(!me.deep)me.p.y=core.height(me.p.x,me.p.z)+.1;for(let i=0;i<40&&solid(me.p.x,me.p.y+.5,me.p.z)>-.3;i++)me.p.y+=.1;if(!headroom()){me.duck=true;BALLS=BODY_LOW;me.low=1}me.ready=true}
 if(me.ready&&mode==='play'){walk(dt);work(dt);live(dt);sense(dt);aimPlace();moveLoose(dt);tide+=dt;if(tide>5){tide=0;save()}hud()}else if(mode==='shop'||mode==='sell'||mode==='sign'||mode==='bag'||mode==='page'||mode==='magic'||mode==='spell')moveLoose(dt);else ghost.visible=false
 playMusic(dt);moveScars(dt);if(mode!=='pause'){moveBits(dt);moveSmoke(dt);moveStones(dt);moveBombs(dt);moveSites();moveSale(dt);moveFill(dt);moveWild(dt);if(camera.position.y>-14)moveFolk(dt);moveMagic(dt)}
 if(mode==='title'){const a=now*.00004+2.5;camera.position.set(Math.cos(a)*7.5,core.height(Math.cos(a)*7.5,Math.sin(a)*7.5)+1.7,Math.sin(a)*7.5);camera.lookAt(0,1.2,0);camera.getWorldDirection(dir);hands.visible=false}
 else if(mode==='spell'){camera.getWorldDirection(dir);hands.visible=false}
 else{me.shake*=Math.exp(-dt*9);nodV+=(-nod*260-nodV*22)*dt;nod+=nodV*dt;roll*=Math.exp(-dt*12);const s=me.shake*.03*settings.shake,b=me.bob*1.795,go=stride;camera.position.set(me.p.x,me.p.y+lerp(TALL,LOW_EYE,me.low)-me.dip-eye+Math.abs(Math.sin(b))*.045*go,me.p.z);clearEye();camera.rotation.set(me.pitch+nod+rnd(s,-s)+(drillNow()?0:now9[8]*settings.shake),me.yaw+rnd(s,-s),Math.cos(b)*.006*go+roll+(drillNow()?0:now9[9]*settings.shake),'YXZ');look();hands.visible=mode!=='faint';showItem();moveHands(dt)}
 {const m=MOOD[me.zone?10+me.zone:-camera.position.y>460?[6,7,8,9][Math.floor((-camera.position.y-460)/60)%4]:layerNo(camera.position.y)];U.mood.value.lerp(RGB.setRGB(...m),1-Math.exp(-dt*1.5))}
 camera.updateMatrixWorld();U.lamp.value.copy(camera.position).add(tmp.set(0,.16,0));U.lampDir.value.copy(dir);const reachL=GEAR.lamp.value[G.lamp],low=G.air<GEAR.tank.value[G.tank]*.1?.82+.18*Math.sin(now*.02):1;U.lampReach.value=reachL*low;U.lampOn.value=mode==='title'?0:lerp(1,.25,clamp(me.p.y/2+1.2,0,1));lights()
 const deep=camera.position.y<-14,over=core.height(camera.position.x,camera.position.z);U.top.value=camera.position.y<over-2?over:-1e4;sky.visible=!deep;if(farMesh)farMesh.visible=!deep;for(const m of camp)m.visible=!deep;bitMat.uniforms.tall.value=sheet.height/(2*Math.tan(camera.fov*Math.PI/360))
 renderer.setClearColor(0x07050a);renderer.setRenderTarget(sheet);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);ink.mat.uniforms.tick.value=ticks++>>2&63;renderer.render(ink.scene,ink.cam)
 // a weak laptop gets a lower slider by itself, until the player sets it
 if(document.hasFocus()&&dt>.024)slow++;else slow=Math.max(0,slow-.5);if(slow>90&&pretty>.1&&mode==='play'&&!Number.isFinite(chosen)){pretty=Math.max(.1,pretty-.12);slow=0;resize();showLook()}}
