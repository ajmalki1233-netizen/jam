'use strict'
// ladders that bend along the wall, and climbing on them
// a ladder is an upright line (x, z, facing nx, nz) plus o.path: how far the rungs stand out from that line, every STEP metres from o.y up
const STEP=.15,LEAN=.9*STEP,FULL=3
// the wall behind the line at one height: how far out it reaches. null = open, NaN = no room for a climber
function wallAt(o,y,near){let top=null;for(const side of [0,-.33,.33]){const x=o.x+o.nz*side,z=o.z-o.nx*side,at=t=>solid(x+o.nx*t,y,z+o.nz*t);let t=null;for(const out of [.75,.55,.35])if(at(near+out)<0){t=near+out;break}
  if(t===null){if(!side)return NaN;continue}const end=near-1.3;while(t>end&&at(t)<0)t-=.05;if(t<=end)continue;let a=t,b=t+.05;for(let i=0;i<4;i++){const m=(a+b)/2;at(m)<0?b=m:a=m}top=Math.max(top??-9,b)}return top}
// from height y0, where the wall stands out by near, feel the wall up and down; then lay the straightest line that clears every bump
function fitLadder(o,y0,near,up,down){const feel=(dir,n)=>{const out=[];let last=near;for(let k=dir;Math.abs(k)<=n+8;k+=dir){const w=wallAt(o,y0+k*STEP,last);if(Number.isNaN(w))break;out.push(w);if(w!==null)last=w}return out}
 const U0=Math.round(up/STEP),D0=Math.round(down/STEP),above=feel(1,U0),below=feel(-1,D0),raw=[...below.slice().reverse(),wallAt(o,y0,near)||near,...above],zero=below.length
 for(let k=zero+1;k<raw.length;k++)raw[k]??=raw[k-1];for(let k=zero-1;k>=0;k--)raw[k]??=raw[k+1]
 let c=raw.map((_,k)=>{let m=-9;for(let j=Math.max(0,k-12);j<Math.min(raw.length,k+13);j++)m=Math.max(m,raw[j]-LEAN*Math.abs(j-k));return m})
 for(let r=0;r<3;r++)c=c.map((v,k)=>Math.max(v,(c[k-1]??v)*.25+v*.5+(c[k+1]??v)*.25))
 const lo=Math.max(0,zero-D0),hi=Math.min(raw.length-1,zero+U0);o.y=y0+(lo-zero)*STEP;o.path=c.slice(lo,hi+1).map(v=>+(v+.02).toFixed(3));return o}
const ladderTop=o=>o.y+(o.path?(o.path.length-1)*STEP:FULL)
const outAt=(o,y)=>{if(!o.path)return 0;const t=clamp((y-o.y)/STEP,0,o.path.length-1),i=Math.min(o.path.length-2,t|0);return lerp(o.path[i],o.path[i+1],t-i)}
const ladders=()=>props.filter(o=>o.t==='ladder')
const joined=(o,q)=>q.t==='ladder'&&Math.hypot(q.x-o.x,q.z-o.z)<.05
const aboveOf=o=>props.find(q=>q!==o&&joined(o,q)&&Math.abs(q.y-ladderTop(o))<.25),belowOf=o=>props.find(q=>q!==o&&joined(o,q)&&Math.abs(ladderTop(q)-o.y)<.25)
// where a new one goes: against the wall you look at, or on the end of the ladder you look at
function planLadder(o,p){let near=null,bd=1.3;for(const q of ladders()){const y=clamp(p.y,q.y,ladderTop(q)),c=outAt(q,y),d=Math.hypot(q.x+q.nx*c-p.x,q.z+q.nz*c-p.z)+Math.max(0,Math.abs(y-p.y)-1.6);if(d<bd){bd=d;near=q}}
 if(near){let up=p.y>(near.y+ladderTop(near))/2,end=near,q;for(let i=0;i<99&&(q=up?aboveOf(end):belowOf(end));i++)end=q;const y=up?ladderTop(end):end.y;Object.assign(o,{x:end.x,z:end.z,nx:end.nx,nz:end.nz,turn:end.turn});fitLadder(o,y,outAt(end,y),up?FULL:0,up?0:FULL);const k=up?0:o.path.length-1,gap=outAt(end,y)-o.path[k];for(let i=0;i<8;i++){const j=up?i:k-i;if(o.path[j]!==undefined)o.path[j]=+(o.path[j]+Math.max(0,gap)*(1-i/8)).toFixed(3)}
  return o.path.length<5?'No room for more ladder there.':p.distanceTo(tmp.set(o.x+o.nx*o.path[k],y,o.z+o.nz*o.path[k]))>4.5?'Too far away.':''}
 if(Math.abs(n.y)>.75)return 'A ladder needs a wall.'
 // turn it square to the wall as a whole, not to one little bump
 let turn=0,m=0;for(let k=-3;k<=5;k++){const y=p.y+k*.25,s=[-.45,.45].map(e=>{for(let t=.7;t>-.8;t-=.06)if(solid(p.x+o.nz*e+o.nx*t,y,p.z-o.nx*e+o.nz*t)>0)return t;return null});if(s[0]!==null&&s[1]!==null&&s[0]<.65&&s[1]<.65){turn+=Math.atan2(s[1]-s[0],.9);m++}}
 if(m){const a=o.turn-clamp(turn/m,-.7,.7);o.turn=a;o.nx=Math.sin(a);o.nz=Math.cos(a)}
 let floor=0;while(floor<FULL&&!Number.isNaN(wallAt(o,p.y-floor,0)))floor+=STEP;const down=floor<2.6?floor:1.5;fitLadder(o,p.y,0,FULL-down,down);return o.path.length<8?'No room for a ladder here.':''}
// the model, bent along its path and cut to length
function bendLadder(o,g){const s=shape('ladder'),P=s.attributes.position,N=s.attributes.normal;if(!g){g=new THREE.BufferGeometry;g.setAttribute('position',P.clone());g.setAttribute('normal',N.clone());g.setAttribute('tint',s.attributes.tint);g.boundingSphere=new THREE.Sphere(new V3,6)}
 const a=g.attributes.position,b=g.attributes.normal,top=ladderTop(o)-o.y,ix=[];for(let i=0;i<P.count;i++){const y=P.getY(i)/4000,c=outAt(o,o.y+y),k=(outAt(o,o.y+y+.08)-outAt(o,o.y+y-.08))/.16,ny=N.array[i*3+1]-k*N.array[i*3+2],nz=N.array[i*3+2],l=127/Math.hypot(N.array[i*3],ny,nz);a.array[i*3+2]=P.array[i*3+2]+c*4000;b.array[i*3]=N.array[i*3]*l;b.array[i*3+1]=ny*l;b.array[i*3+2]=nz*l}
 const I=s.index.array,Q=P.array;for(let i=0,n=s.light?s.light[0]:I.length;i<n;i+=3)if(Math.max(Q[I[i]*3+1],Q[I[i+1]*3+1],Q[I[i+2]*3+1])<=top*4000+240)ix.push(I[i],I[i+1],I[i+2]);g.setIndex(ix);a.needsUpdate=b.needsUpdate=true;return g}
// ladders from older saves are straight: fit them to their wall the first time you come near
function mendLadders(){for(const o of ladders())if(!o.path&&Math.hypot(o.x-me.p.x,o.y-me.p.y,o.z-me.p.z)<10&&nearReady(tmp.set(o.x,o.y+1.5,o.z))){const y=o.y+1.5;fitLadder(o,y,0,1.5,1.5);if(o.path.length<8){o.y=y-1.5;o.path=Array(21).fill(.02)}o.g.children[0].geometry=bendLadder(o);o.g.position.y=o.y;o.src.y=o.y;o.src.path=o.path}}

// ---- climbing: you slide along the ladder's own line, so bumps in the wall cannot shake you
let letGo=0,rise=0,over=null
const BODY=.47,bodyOut=(o,y)=>{let m=-9,up;const top=ladderTop(o);for(let h=.1;h<=1.6;h+=.3){const q=y+h>top?up||(up=aboveOf(o)||o):o;m=Math.max(m,outAt(q,y+h))}return m+BODY}
const fits=(x,y,z)=>BALLS.every(([h,r])=>solid(x,y+h,z)+r*.8<.02)
function ladderHere(){let best=null,bd=.62;for(const o of props)if(o.t==='ladder'&&me.p.y>o.y-.7&&me.p.y<ladderTop(o)+.1){const c=bodyOut(o,me.p.y),d=Math.hypot(o.x+o.nx*c-me.p.x,o.z+o.nz*c-me.p.z);if(d<bd){bd=d;best=o}}return best}
// a ledge to stand on next to the ladder: straight over the top first, then the sides, then behind you
function ledge(o,sides){const c=bodyOut(o,me.p.y),X=o.x+o.nx*c,Z=o.z+o.nz*c;for(const [a,b] of sides?[[-1,0],[0,1],[0,-1],[1,0]]:[[-1,0]])for(const far of [.95,1.25])for(const up of sides?[0,.25,.5,.75,.95]:[0,.2]){const x=X+(o.nx*a+o.nz*b)*far,z=Z+(o.nz*a-o.nx*b)*far,y=me.p.y+up;if(!fits(x,y,z)||solid(x,y-.45,z)<0||!fits(X+(x-X)*.5,y+.05,Z+(z-Z)*.5))continue;let f=y;while(solid(x,f,z)<0&&f>y-.5)f-=.04;return new V3(x,f+.03,z)}return null}
// true while the ladder moves you and walking has nothing to do
function climb(dt,f,s){letGo-=dt
 if(over){over.t=Math.min(1,over.t+dt/over.long);const t=over.t,e=t*t*(3-2*t),u=Math.min(1,t*1.5),h=u*u*(3-2*u);me.p.set(lerp(over.a.x,over.b.x,e),lerp(over.a.y,over.b.y,h),lerp(over.a.z,over.b.z,e));me.v.set(0,0,0);me.foot=true;if(t===1)over=null;return true}
 const held0=me.climb;let o=letGo>0?null:held0&&props.includes(held0)?held0:null;if(!o&&letGo<=0){const q=ladderHere();if(q&&(!me.foot&&!keys.Space&&me.v.y<2.5||f>0&&-Math.sin(me.yaw)*-q.nx+-Math.cos(me.yaw)*-q.nz>.35)){o=q;rise=me.foot?0:clamp(me.v.y,-3,3);if(me.v.y<-5)sound('land',.4)}}
 me.climb=null;if(!o)return false
 if(keys.Space&&!me.held){me.held=true;letGo=.45;me.v.set(-Math.sin(me.yaw)*2.6,3.6,-Math.cos(me.yaw)*2.6);const into=me.v.x*o.nx+me.v.z*o.nz;if(into<1){me.v.x+=o.nx*(1-into);me.v.z+=o.nz*(1-into)}me.foot=false;sound('stepsoft',.6);return false}me.held=keys.Space
 const look1=(Math.sin(me.yaw)*o.nx+Math.cos(me.yaw)*o.nz),pace=GEAR.boots.value[G.boots],go=f
 // looking away from the ladder into a side tunnel and walking: step off into it
 if(f>0&&look1<.35&&me.pitch>-.75){const x=me.p.x-Math.sin(me.yaw)*.75,z=me.p.z-Math.cos(me.yaw)*.75;if(fits(x,me.p.y+.05,z)&&(solid(x,me.p.y-.35,z)>0||solid(x,me.p.y-.9,z)>0)){letGo=.5;me.v.set(-Math.sin(me.yaw)*pace,.6,-Math.cos(me.yaw)*pace);return false}}
 const want1=go*(me.pitch<-.75&&go>0?-1:1)*pace*(keys.ShiftLeft?1.05:.8);rise+=(want1-rise)*(1-Math.exp(-dt*13));if(!want1&&Math.abs(rise)<.05)rise=0;let y=me.p.y+rise*dt
 const top=ladderTop(o);if(y>top-.02&&aboveOf(o))o=aboveOf(o);else if(y<o.y&&belowOf(o))o=belowOf(o);const last=ladderTop(o),end=!aboveOf(o)
 if(want1>0&&end&&last-y<3){const q=ledge(o,y>=last-.05);if(q){over={a:me.p.clone(),b:q,t:0,long:.3+me.p.distanceTo(q)*.12};sound('stepsoft',.6);rise=0;me.climb=null;return true}}
 if(y>last-.05&&end&&rise>0){y=Math.max(me.p.y,last-.05);rise=0}
 const c=bodyOut(o,y),x=o.x+o.nx*c,z=o.z+o.nz*c;if(rise>0&&solid(x,y+TALL+.18,z)>0){y=me.p.y;rise=0}
 if(rise<0&&want1>=0&&solid(x,y+.03,z)>0){rise=0;y=me.p.y}
 if(want1<0){if(solid(x,y+.03,z)>0||!belowOf(o)&&y<o.y-.6){letGo=.3;me.v.set(0,0,0);rise=0;return false}}
 const k=1-Math.exp(-dt*14);me.p.set(me.p.x+(x-me.p.x)*k,y,me.p.z+(z-me.p.z)*k);me.v.set(0,rise,0);me.climb=o;me.foot=false;return true}
