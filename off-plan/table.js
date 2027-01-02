'use strict'
// The planning table: the sheet, and a head that moves with the mouse, so that things on the table shift against each other. The stamp starts the job. Intel is not on it: see focus.js. Paper metres = plan metres * PS.
const PS=.90/SHEET.span,SHX=SHEET.x0+SHEET.span/2,SHZ=SHEET.z0+SHEET.span*SHEET.H/SHEET.W/2,TOP=new THREE.Group,WALL=new THREE.Group,paperOf=(f,x,z,y=.0012)=>V((x-SHEETAT[f][0]-SHX)*PS,y+f*PILE,(z-SHEETAT[f][1]-SHZ)*PS),onPaper=(x,z,y)=>paperOf(plan.floor,x,z,y),fromPaper=v=>[v.x/PS+SHX+SHEETAT[plan.floor][0],v.z/PS+SHZ+SHEETAT[plan.floor][1]],PILE=.0035 // one sheet lies this much above the other
scene.add(TOP);WALL.position.set(0,0,-.47);WALL.rotation.x=-.52;TOP.add(WALL);TOP.visible=false
// ---- walking map: cells of a quarter metre, dearer near walls so a route keeps to the middle
const cost=new Float32Array(GW*GH)
for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX+(i+.5)*CELL,z=GZ+(j+.5)*CELL;cost[j*GW+i]=blocked(x,z,.22)?0:blocked(x,z,.45)?2.6:blocked(x,z,.75)?1.4:1}
const cellOf=(x,z)=>clamp((z-GZ)/CELL|0,0,GH-1)*GW+clamp((x-GX)/CELL|0,0,GW-1),spot=c=>[GX+(c%GW+.5)*CELL,GZ+((c/GW|0)+.5)*CELL]
function openCell(x,z){let c=cellOf(x,z);if(cost[c])return c;let b=-1,d=1e9;for(let j=-6;j<7;j++)for(let i=-6;i<7;i++){const X=x+i*CELL,Z=z+j*CELL;if(X<GX||Z<GZ||X>=GX+GW*CELL||Z>=GZ+GH*CELL)continue;const q=cellOf(X,Z);if(cost[q]&&i*i+j*j<d){d=i*i+j*j;b=q}}return b}
function wayTo(a,b){const s=openCell(...a),t=openCell(...b);if(s<0||t<0)return null;const g=new Float32Array(GW*GH).fill(1e9),from=new Int32Array(GW*GH).fill(-1),heap=[[0,s]],[tx,tz]=spot(t),G_=guess(tx,tz),h=c=>{const [x,z]=spot(c);return G_(x,z)/CELL};g[s]=0
 const push=n=>{heap.push(n);let i=heap.length-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return r}
 while(heap.length){const [,c]=pop();if(c===t)break;const x=c%GW,z=c/GW|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j||x+i<0||x+i>=GW||z+j<0||z+j>=GH)continue;const n=c+j*GW+i;if(!cost[n]||i&&j&&(!cost[c+i]||!cost[c+j*GW]))continue;const v=g[c]+Math.hypot(i,j)*cost[n];if(v<g[n]-1e-4){g[n]=v;from[n]=c;push([v+h(n),n])}}const n=LINK.get(c);if(n!==undefined&&g[c]+24<g[n]){g[n]=g[c]+24;from[n]=c;push([g[n]+h(n),n])}}
 if(from[t]<0&&s!==t)return null;const r=[];for(let c=t;c>=0;c=from[c])r.push(spot(c));return r.reverse()}
let shun=null // set while people look for a way: parked cars are in the way for them, not for the pen
const seen=(a,b,r=.3)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.12);for(let i=1;i<n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);if(blocked(x,z,r)||shun&&shun(x,z))return false}return true}
// the landings that join two floors, as cells
const LINK=new Map;for(const l of LINKS){const a=openCell(...l.a),b=openCell(...l.b);if(a>=0&&b>=0)LINK.set(a,b)}
// straight runs with rounded corners, the way a steady hand draws it
function neat(p){if(p.length<3)return p.slice();const k=[p[0]];let i=0;while(i<p.length-1){let j=Math.min(p.length-1,i+70);while(j>i+1&&!seen(p[i],p[j]))j--;k.push(p[j]);i=j}
 const out=[k[0]];for(let q=1;q<k.length-1;q++){const [a,b,c]=[k[q-1],k[q],k[q+1]];if(leap(a,b)||leap(b,c)){out.push(b);continue}const la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(.85,la*.45,lc*.45),P=[lerp(b[0],a[0],r/la),lerp(b[1],a[1],r/la)],Q=[lerp(b[0],c[0],r/lc),lerp(b[1],c[1],r/lc)];for(let t=0;t<=6;t++){const u=t/6,w=1-u;out.push([w*w*P[0]+2*w*u*b[0]+u*u*Q[0],w*w*P[1]+2*w*u*b[1]+u*u*Q[1]])}}out.push(k[k.length-1]);return out}
// ---- the things on and round the table
const set=(name,x,y,z,ry=0,s=1,rx=0)=>{const m=thing(name);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.scale.setScalar(s);TOP.add(m);return m}
const paperMat=(t,far)=>inkMaterial({plain:true,tex:t,far}),sheets=[...Array(SHEETS)].map((_,f)=>({tex:drawPlan(f),far:SHEET.span>60?drawPlan(f,true):null})),sheetTex=sheets[0].tex,plan={floor:0,want:0,flip:null,sealed:false,pen:V(.2,.03,.1)}
{const W=.90,H=W*SHEET.H/SHEET.W,g=stripUV(new THREE.PlaneGeometry(W+.0,H,90,64));g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const c=(x/W+.5)-(z/H+.5),l=clamp((-.44-x/W)/.06)*clamp((-.2-z/H)*3);let y=.0004+.0011*Math.sin(x*17+z*9)*Math.sin(z*13+1)+.0011;y+=l*l*.004;{const s=((x/W+.5)*W-(z/H+.5)*H)/1.414-.555;if(s>0){const R=.026,a=Math.min(s/R,3.7),b=R*Math.sin(a)-s+(s/R>3.7?s-3.7*R:0);y+=R*(1-Math.cos(a));x+=b*.707;z-=b*.707}}const e=Math.abs(x/W)>.496||Math.abs(z/H)>.494?1:0;p.setXYZ(i,x+e*Math.sin(z*70)*.0011,Math.max(.0006,y),z+e*Math.sin(x*63)*.0011)}g.computeVertexNormals();sheets.forEach((s,f)=>{s.m=flatThing(f?g.clone():g,'paper',paperMat(s.tex,s.far));s.m.position.y=f*PILE;s.m.visible=!f;s.rest=g.attributes.position.array.slice();s.m.frustumCulled=false;TOP.add(s.m)});plan.sheet=sheets[0].m
 const b=new THREE.ShapeGeometry(new THREE.Shape([[-.60,.472],[.60,.472],[.76,.19],[.80,.19],[1.06,-.6],[-1.06,-.6],[-.80,.19],[-.76,.19]].map(q=>new THREE.Vector2(...q))));b.rotateX(-Math.PI/2);b.translate(0,-.001,0);TOP.add(flatThing(b,'beam'))
 const w=new THREE.PlaneGeometry(6,3);w.translate(0,.2,-.012);WALL.add(flatThing(w,'night'))
 // the light on the wall behind, cut like the poster
 const s=new THREE.Shape([[-.19,.40],[.21,.40],[.44,.15],[.60,0],[-.60,0],[-.46,.14]].map(q=>new THREE.Vector2(...q))),k=new THREE.ShapeGeometry(s);{const n=k.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,Math.cos(.52),Math.sin(.52))}WALL.add(flatThing(k,'beam'))}
set('pistol',-.600,.017,-.04,0,1,0).rotation.set(0,0,0);{const m=TOP.children[TOP.children.length-1];m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,1,0),V(-.36,0,-.93).normalize(),V(.93,0,-.36).normalize()).multiply(new THREE.Matrix4().makeScale(-1,1,1)));m.scale.set(1.12,1.12,1.12);m.add(thing('slide'),thing('magazine'))}
set('roll',-.565,.001,.225,.24,1);set('cabinet',-1.04,-1.17,-.36,.35,1.05);set('cabinet',1.06,-1.17,-.34,-.35,1.05);set('mug',.555,0,-.19,.7,1)
{const t=shape('lampshade').attributes.tint;for(let i=0;i<t.count;i++)if(t.getX(i)===KIND.mustard)t.setX(i,KIND.spark);const g=shape('lampshade'),p=g.attributes.position,ix=[...g.index.array],o=[];for(let i=0;i<ix.length;i+=3)if(!ix.slice(i,i+3).every(k=>p.getY(k)<-190&&p.getY(k)>-212&&t.getX(k)!==KIND.cream))o.push(...ix.slice(i,i+3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(o),1))} // open the bottom of the shade, and let the inside glow
const lampOver=set('lampshade',.0,.592,-.33,0,.80,-1.12);lampOver.layers.set(2);const stampIt=set('stamp',.565,0,.00,0,1.15)
// ---- the wall of faces
const pic=new Image;pic.src=PORTRAITS
function faces(){const hx=n=>'#'+INK[n].toString(16).padStart(6,'0'),list=[[0,-.445,.160,.075],[5,-.165,.125,-.035],[4,.165,.125,.03],[1,.445,.160,-.07]],cw=288,ch=384
 for(const [n,x,y,tilt] of list){const c=document.createElement('canvas');c.width=320;c.height=400;const g=c.getContext('2d');g.fillStyle=hx('cream');g.fillRect(0,0,320,400);const t=document.createElement('canvas');t.width=cw;t.height=ch;const h=t.getContext('2d',{willReadFrequently:true});h.drawImage(pic,(n%4)*cw,(n/4|0)*ch,cw,ch,0,0,cw,ch);const d=h.getImageData(0,0,cw,ch),A=new THREE.Color(INK.teal),B=new THREE.Color(INK.cream);A.setHex(INK.teal,'');for(let o=0;o<d.data.length;o+=4){const k=d.data[o]/255;for(let q=0;q<3;q++){const s=16-q*8;d.data[o+q]=lerp(INK.teal>>s&255,INK.cream>>s&255,k)}}h.putImageData(d,0,0);g.drawImage(t,14,22,272,360,22,22,276,356)
  const x1=new THREE.CanvasTexture(c);x1.colorSpace=THREE.NoColorSpace;x1.anisotropy=8;const p=new THREE.PlaneGeometry(.150,.1875,8,10),a=p.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)/.15,v=a.getY(i)/.1875;a.setZ(i,.004+.012*Math.max(0,-v+.1)**2+.004*u*u*(v<0?1:.3))}p.computeVertexNormals();const m=flatThing(p,'paper',paperMat(x1));m.position.set(x,y,.006);m.scale.setScalar(1.16);m.rotation.set(0,0,tilt);WALL.add(m);const q=set('pin',x+.004,y+.094,.014,0,1.35);WALL.add(q)}
 // red thread from pin to pin, a little slack
 const th=(a,b)=>{const p=[];for(let i=0;i<=10;i++){const t=i/10;p.push(V(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-.012*4*t*(1-t),-(-.034)+.004*Math.sin(t*3.14)))}WALL.add(flatThing(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),20,.0021,6),'route'))};const pinOf=i=>[list[i][1]+.004,list[i][2]+.094];th(pinOf(0),pinOf(1));th(pinOf(1),[list[2][1]-.074,list[2][2]-.045]);th([list[1][1]+.074,list[1][2]-.01],pinOf(2));th(pinOf(2),pinOf(3));for(const l of lamps)l.fresh=false}
const sealMesh=set('seal',0,-1,0,.4,1);sealMesh.visible=false;const SEAL=V(.375,.002,.235)
const ringMark=(()=>{const g=new THREE.RingGeometry(.0085,.0112,40);g.rotateX(-Math.PI/2);const m=flatThing(g,'route');m.layers.set(2);m.position.copy(onPaper(...PLAN.start,.002));TOP.add(m);return m})()
// ---- one sheet for each floor: a hand lays the next one on top, and takes it off again
const paperHand=thing('paperhand',inkMaterial({relief:true}));paperHand.visible=false;TOP.add(paperHand)
const PW=.90,PH=PW*SHEET.H/SHEET.W,HELD=[-PW/2,.10],smooth=k=>k*k*(3-2*k)
// where a point of a sheet is while it is on its way: k 0 is out of sight on the left, 1 is flat on the table. The far edge lands first
function carried(x,y,z,k){const a=1-smooth(clamp(k/.72)),q=clamp(1.75*(1-smooth(clamp((k-.18)/.82)))-(.85*(x/PW+.5)+.15*(.5-z/PH)),0,1.3);return[x-.98*a-.05*q,y+.105*q*q+.006*q*Math.sin(x*14+k*9),z+.26*a]}
function bendSheet(s,k){const o=s.m.geometry,p=o.attributes.position,rest=s.rest;for(let i=0;i<p.count;i++){const j=i*3,v=k<1?carried(rest[j],rest[j+1],rest[j+2],k):[rest[j],rest[j+1],rest[j+2]];p.setXYZ(i,...v)}p.needsUpdate=true;o.computeVertexNormals()}
const pileOf=f=>{const l=[f];while(f)l.unshift(f=Math.max(0,UNDER[f]));return l}
function toFloor(f){plan.want=clamp(f,0,SHEETS-1);if(TOP.visible)return;endFlip();plan.floor=plan.want;const l=pileOf(plan.floor);sheets.forEach((s,i)=>{s.m.visible=l.includes(i)})}
function endFlip(){const c=plan.flip;if(!c)return;plan.flip=null;paperHand.visible=false;const s=sheets[c.f];bendSheet(s,1);s.m.visible=c.up;ringMark.position.copy(paperOf(floorOf(...PLAN.start),...PLAN.start,.002))}
const LAY=.76,LEAVE=.30,REACH=.22,PEEL=.58
function flipFrame(dt){let c=plan.flip;if(!c){if(plan.want===plan.floor)return;const l=pileOf(plan.want),up=l.includes(plan.floor);c=plan.flip={up,t:0,f:up?l[l.indexOf(plan.floor)+1]:plan.floor};const s=sheets[c.f];if(up){bendSheet(s,0);sfx('paper');plan.floor=c.f}else plan.floor=Math.max(0,UNDER[c.f]);s.m.visible=true;paperHand.visible=true}
 c.t+=dt;const s=sheets[c.f],k=c.up?clamp(c.t/LAY):1-clamp((c.t-REACH)/PEEL)**1.35;if(!c.up&&!c.on&&c.t>REACH){c.on=true;sfx('paper')}bendSheet(s,k)
 const [x,y,z]=carried(HELD[0],.002,HELD[1],k),w=c.up?smooth(clamp((c.t-LAY)/LEAVE)):1-smooth(clamp(c.t/REACH));paperHand.position.set(x-.34*w,y+c.f*PILE+.10*Math.sin(w*Math.PI/2)*(1-w*.4),z+.22*w);paperHand.rotation.set(-.10*w,.12*(1-k),.25*(1-k)+.12*w)
 if(c.t>=(c.up?LAY+LEAVE:REACH+PEEL))endFlip()}
const ray=new THREE.Raycaster,mouse=new THREE.Vector2(.3,-.1),ground=new THREE.Plane(V(0,1,0),-.002),hitAt=V()
const TABLECAM={pos:V(0,.95,.42),to:V(0,0,-.117),fov:50}
// ---- leaning in. A wide place is a lot of paper: the whole of it shows its zones and names, close to shows the furniture. The pen leans in by itself
const WIDE=SHEET.span>60,CLOSE=Math.max(1,SHEET.span/50),NEAREST=Math.max(1.8,SHEET.span/26),view={z:1,want:1,x:0,z_:0,X:0,Z:0,far:+WIDE,own:false,away:false}
const papX=x=>(x-SHX)*PS,papZ=z=>(z-SHZ)*PS,sheetOf=(f,x,z)=>[papX(x-SHEETAT[f][0]),papZ(z-SHEETAT[f][1])]
const HEAD_AT=TABLECAM.pos.clone().sub(TABLECAM.to),eyeWay=V()
// the head goes a little where the mouse goes and keeps its eyes on the plan
const sway={x:0,y:0},SWAY=[.115,.075],eyeTurn=new THREE.Quaternion,turnM=new THREE.Matrix4,swayFrom=V(),NORTH=V(0,0,-1) // the sheet stays straight, only the depth moves
function swayFrame(dt){sway.x=near(sway.x,still?0:mouse.x,5,dt);sway.y=near(sway.y,still?0:mouse.y,5,dt);turnM.lookAt(swayFrom.copy(TABLECAM.pos).add(V(sway.x*SWAY[0],0,-sway.y*SWAY[1])),TABLECAM.to,NORTH);eyeTurn.setFromRotationMatrix(turnM)}
// from the point looked at to where the mouse meets the paper, as it would be without leaning in. Everything here shrinks with 1/z
function armOf(m){eyeWay.set(m.x,m.y,.5).unproject(camera).sub(camera.position).normalize();const k=Math.min(4,HEAD_AT.y/Math.max(.05,-eyeWay.y));return[eyeWay.x*k+sway.x*SWAY[0],HEAD_AT.z+eyeWay.z*k-sway.y*SWAY[1]]}
const lookAtPlan=(x,z)=>{const s=1-1/view.z,c=TABLECAM.to;return[clamp(x,c.x+(papX(FAR[0])-c.x)*s,c.x+(papX(FAR[2])-c.x)*s),clamp(z,c.z+(papZ(FAR[1])-c.z)*s,c.z+(papZ(FAR[3])-c.z)*s)]}
const leanTo=z=>view.want=clamp(z,1,NEAREST)
function viewFrame(dt){swayFrame(dt);const v=view,c=TABLECAM,flip=plan.flip||plan.want!==plan.floor;if(flip&&!plan.sealed&&v.z>1.01)v.away=true // the head comes up while a sheet is laid, then goes back to the same spot
 const to=plan.sealed||flip?1:v.want;let z=near(v.z,to,plan.sealed||v.away?12:8,dt);if(Math.abs(z-to)<(v.away?.012:.004)*to)z=to
 const a=armOf(mouse);if(!v.away){v.X+=a[0]*(1/v.z-1/z);v.Z+=a[1]*(1/v.z-1/z)}v.z=z
 if(!flip&&!plan.sealed&&!v.away){const k=dt*.95/z,K=(...l)=>l.some(n=>keys[n])?1:0;v.X+=k*(K('KeyD','ArrowRight')-K('KeyA','ArrowLeft'));v.Z+=k*(K('KeyS','ArrowDown')-K('KeyW','ArrowUp'))}
 const [x,y]=lookAtPlan(v.X,v.Z);if(!v.away&&!flip&&z===to||plan.pan)v.X=x,v.Z=y;if(!flip&&z===to)v.away=false
 camera.position.set(x+(HEAD_AT.x+sway.x*SWAY[0])/z,c.to.y+HEAD_AT.y/z,y+(HEAD_AT.z-sway.y*SWAY[1])/z);camera.quaternion.copy(eyeTurn);v.x=x;v.z_=y
 const l=lamps[0],s=1-1/z;if(l){l.to.set(lerp(0,x,s),0,lerp(.06,y,s));l.angle=lerp(1.12,Math.atan(1.35/z),s);l.dir=null} // a narrower lamp keeps the hand's shadow sharp
 if(WIDE){const far=+(z<CLOSE*.62);v.far=v.far<far?Math.min(far,v.far+dt*4):Math.max(far,v.far-dt*4);for(const s of sheets)s.m.material.uniforms.fade.value=v.far}
 nameFrame(dt);keyFrame()}
// dragging the paper about with the other button
function panBy(from,to){const a=armOf(from),b=armOf(to);view.X+=(a[0]-b[0])/view.z;view.Z+=(a[1]-b[1])/view.z}
// ---- the names: tags of paper, always the same size to the eye. The goal and the way in come first, then the largest rooms; what does not fit waits until you lean in
const names={list:[],at:'',group:new THREE.Group};TOP.add(names.group)
const levelOf=[...Array(SHEETS)].map((_,i)=>i?null:0);for(let k=0;k<SHEETS;k++)for(const l of LINKS)if(levelOf[l.fb]===null&&levelOf[l.fa]!==null)levelOf[l.fb]=levelOf[l.fa]+(l.up?1:-1)
const turnSheet=d=>{const i=levelOf.indexOf(levelOf[plan.floor]+d);if(i>=0){toFloor(i);return true}}
function nameSheet(){const list=[],add=(t,x,z,o)=>list.push({t,x,z,f:floorOf(x,z),w0:0,h0:0,rank:0,s:0,...o});add(GOAL.replace(/^the /,'').replace(/^./,c=>c.toUpperCase()),...PLAN.goal,{rank:1e6,red:1,off:2.6})
 for(const e in ENTRY)add(ENTRY[e].name,...ENTRY[e].start,{rank:9e5,red:1,off:2,way:e});for(const w of WELLS)add(w.up&&w.down?'Stairs':w.up?'Stairs up':'Stairs down',w.x+WELLW/2,w.z+WELLD/2,{rank:5e5,far:1,off:0})
 for(const id in ROOMS){const [t,style,,...r]=ROOMS[id];if(['base','garage'].includes(id)||style==='well'||/^(well|air)/.test(id)||!r.length)continue;const b=r.map(([a,b,c,d])=>{const f=floorOf((a+c)/2,(b+d)/2),[x,z]=SHEETAT[f];return[Math.max(a,FAR[0]+x),Math.max(b,FAR[1]+z),Math.min(c,FAR[2]+x),Math.min(d,FAR[3]+z)]}).reduce((a,c)=>Math.min(c[2]-c[0],2.5*(c[3]-c[1]))>Math.min(a[2]-a[0],2.5*(a[3]-a[1]))?c:a),w=b[2]-b[0],h=b[3]-b[1];if(t&&w>1&&h>1&&t.toLowerCase()!==list[0].t.toLowerCase())add(t,(b[0]+b[2])/2,(b[1]+b[3])/2,{w0:w,h0:h,rank:w*h*(style==='out'?.3:1),need:{security:'keys',guards:'rounds'}[id]})}
 // all of them on one picture
 const S=52,LH=50,c=document.createElement('canvas'),g=c.getContext('2d'),font=`900 ${S}px Cut,sans-serif`;c.width=2048;g.font=font;let x=0,y=0,row=0;for(const l of list){const q=l.t.split(' ');l.lines=[l.t];if(q.length>1&&l.t.length>8&&l.w0&&l.w0<l.h0*2.4){let b=1;for(let i=1;i<q.length;i++)if(Math.max(q.slice(0,i).join(' ').length,q.slice(i).join(' ').length)<Math.max(q.slice(0,b).join(' ').length,q.slice(b).join(' ').length))b=i;l.lines=[q.slice(0,b).join(' '),q.slice(b).join(' ')]}l.pw=Math.ceil(Math.max(...l.lines.map(t=>g.measureText(t).width)))+26;l.ph=l.lines.length*LH+14;if(x+l.pw>2048){x=0;y+=row;row=0}l.px=x;l.py=y;x+=l.pw+4;row=Math.max(row,l.ph+4)}
 c.height=2**Math.ceil(Math.log2(y+row));g.font=font;g.textAlign='center';g.textBaseline='middle';const col=n=>'#'+INK[n].toString(16).padStart(6,'0');g.fillStyle=col('cream');g.fillRect(0,0,c.width,c.height);for(const l of list){g.fillStyle=col(l.red?'red':'teal');l.lines.forEach((t,i)=>g.fillText(t,l.px+l.pw/2,l.py+9+LH*(i+.5)))}
 names.tex?.dispose();names.tex=new THREE.CanvasTexture(c);Object.assign(names.tex,{colorSpace:THREE.NoColorSpace,anisotropy:8});names.mat||(names.mat=paperMat(names.tex));names.mat.uniforms.tex.value=names.tex
 for(const m of names.group.children)m.geometry.dispose();names.group.clear();for(const l of list){const p=new THREE.PlaneGeometry(1,1),u=p.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(l.px+u.getX(i)*l.pw)/c.width,1-(l.py+(1-u.getY(i))*l.ph)/c.height);p.rotateX(-Math.PI/2);l.m=flatThing(p,'paper',names.mat);l.m.layers.set(2);l.m.visible=false;names.group.add(l.m)}
 names.list=list.sort((a,b)=>b.rank-a.rank);names.at=''}
function nameFrame(dt){if(!names.list.length)return;const f=plan.floor,z=view.z,busy=plan.flip||plan.sealed||view.away,fs=.0265/52/z,at=[f,z.toFixed(2),plan.entry,view.far>.5].join()
 if(!busy&&at!==names.at){names.at=at;const taken=[];for(const [x,y,w,h,far] of sheets[f].words||[])if(!!far===view.far>.5){const [X,Z]=sheetOf(f,x,y);taken.push([X-w*PS/2,Z-h*PS/2,X+w*PS/2,Z+h*PS/2])}
  for(const l of names.list){l.on=false;if(l.f!==f||l.way&&l.way!==plan.entry||l.far&&view.far<.5||l.need&&!save.intel[l.need])continue;const w=l.pw*fs,h=l.ph*fs,W=l.w0*PS,H=l.h0*PS;if(l.w0&&(w>W*1.15||h>H*.95))continue;const [X,Z]=sheetOf(f,l.x,l.z),o=l.w0?(H-h)*.36:l.off*PS+h*.6;for(const [i,j] of l.w0?[[0,0],[0,-1],[0,1]]:[[0,1],[0,-1],[w*.5+.01,0],[-w*.5-.01,0]]){const x=X+i,y=Z+j*o,b=[x-w/2,y-h/2,x+w/2,y+h/2];if(b[0]<-.44||b[2]>.44||b[1]<-.3||b[3]>.3||taken.some(t=>b[0]<t[2]&&b[2]>t[0]&&b[1]<t[3]&&b[3]>t[1]))continue;taken.push(b);l.on=true;l.at=[x,y];break}}}
 for(const l of names.list){l.s=near(l.s,l.on&&!busy&&l.f===f?1:0,busy?30:16,dt);const on=l.m.visible=l.s>.03;if(on){l.m.position.set(l.at[0],.003+f*PILE,l.at[1]);l.m.scale.set(l.pw*fs*l.s,1,l.ph*fs*l.s)}}}
// ---- the floors, on a card in the corner
const keyBox=document.querySelector('#key')
{const order=[...levelOf.keys()].sort((a,b)=>levelOf[b]-levelOf[a]);if(SHEETS>1){keyBox.hidden=false;for(const i of order){const b=document.createElement('button');b.textContent=MAP.areas[i].name;b.dataset.f=i;b.classList.toggle('goal',floorOf(...PLAN.goal)===i);b.onclick=()=>{b.blur();if(!plan.flip)toFloor(i)};keyBox.append(b)}}}
function keyFrame(){if(keyBox.dataset.f!==String(plan.floor)){keyBox.dataset.f=plan.floor;for(const b of keyBox.querySelectorAll('button'))b.classList.toggle('on',+b.dataset.f===plan.floor)}}
function openTable(){TOP.visible=true;Object.assign(view,{z:1,want:1,X:TABLECAM.to.x,Z:TABLECAM.to.z,far:+WIDE,own:false,away:false});plan.pan=null;scene.children.forEach(o=>{if(o!==TOP)o.visible=false});indoors(false);lamps.length=0;lamps.push({pos:V(-.02,.66,-.20),to:V(0,0,.06),angle:1.12,reach:3.2,near:.10,busy:true},{pos:V(.10,.66,.75),to:V(0,.12,-.47),angle:.62,reach:3,near:.2});U.fill.value.set(-.3,.9,.35).normalize();camera.fov=TABLECAM.fov;camera.updateProjectionMatrix();toFloor(floorOf(...PLAN.start));ringMark.position.copy(paperOf(floorOf(...PLAN.start),...PLAN.start,.002));for(const s of sheets){renderer.initTexture(s.tex);if(s.far)renderer.initTexture(s.far)}}
function tableFrame(dt,t){const Z=view.z;flipFrame(dt);viewFrame(dt);camera.updateMatrixWorld();ground.constant=-.002-plan.floor*PILE;ray.setFromCamera(mouse,camera);const on=ray.ray.intersectPlane(ground,hitAt)
 if(on&&!plan.sealed){const g=plan.pen,tx=clamp(hitAt.x,-.62,.70),tz=clamp(hitAt.z,-.40,.42);g.x=near(g.x,tx,22,dt);g.z=near(g.z,tz,22,dt);}
 // the stamp feels the mouse: it comes up and leans over, ready
 {const s=on&&!plan.sealed&&Math.hypot(hitAt.x-.565,hitAt.z+.03)<.10;plan.stampK=near(plan.stampK||0,s?1:0,12,dt);if(s!==plan.stampOn){plan.stampOn=s;document.body.classList.toggle('onstamp',s);penShow();if(s)sfx('tick',null,.5)}}ringMark.visible=!plan.flip&&plan.floor===floorOf(...PLAN.start);ringMark.scale.setScalar((1+.16*Math.sin(t*4.5))/Z);lampOver.rotation.z=Math.sin(t*.7)*.006}
pic.onload=faces;if(pic.complete&&pic.naturalWidth){pic.onload=null;faces()}
