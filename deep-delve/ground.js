'use strict'
// The ground is a density field in metres (above 0 is solid) cut into chunks. The world is made from the seed; only chunks that were dug are saved.
// groundCore also runs inside a worker, so it may use nothing from outside.
function groundCore(seed,sites=[],caves=[]){
const N=20,V=.4,S=N*V,PAD=3,P=N+PAD*2,P2=P*P,P3=P*P*P
// noise
const perm=new Uint8Array(512);{let s=seed>>>0||1;const r=()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296),a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)perm[i]=a[i&255]}
const g3=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return((h&1)?-u:u)+((h&2)?-v:v)}
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10),a=perm[X&255]+(Y&255),b=perm[X+1&255]+(Y&255),zi=Z&255
 const aa=perm[a&255]+zi,ab=perm[a+1&255]+zi,ba=perm[b&255]+zi,bb=perm[b+1&255]+zi,l=(t,p,q)=>p+t*(q-p)
 return l(w,l(v,l(u,g3(perm[aa],x,y,z),g3(perm[ba],x-1,y,z)),l(u,g3(perm[ab],x,y-1,z),g3(perm[bb],x-1,y-1,z))),l(v,l(u,g3(perm[aa+1],x,y,z-1),g3(perm[ba+1],x-1,y,z-1)),l(u,g3(perm[ab+1],x,y-1,z-1),g3(perm[bb+1],x-1,y-1,z-1))))}
const hash=(x,y,z,k)=>{let h=seed;for(const q of [x,y,z,k]){h=Math.imul(h^q,2654435761);h^=h>>>15}h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,2246822519);return((h^h>>>15)>>>0)/4294967296}
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
// surface: a flat camp in the middle, dunes and low ridges around it
function height(x,z){const far=smooth(9,45,Math.hypot(x,z));return noise(x*.021,7.3,z*.021)*5*far+noise(x*.07,1.7,z*.07)*(.35+far*.9)}
// caverns sit on a coarse jittered grid, so two special ones never share a wall. kind: 0 plain, 1 cold, 2 hot, 3 radioactive, 4 mushrooms, 5 crystals
const GX=44,GY=30
function room(i,j,k){const depth=(j+.5)*GY;if(j>=0||hash(i,j,k,1)>.62)return null;const r=5+hash(i,j,k,2)*5.5,q=hash(i,j,k,3),kind=q<.17&&depth<-28?1:q<.32&&depth<-58?2:q<.45&&depth<-88?3:q>.84&&depth<-20?4:q>.7&&q<.84&&depth<-70?5:0
 return{id:i+','+j+','+k,x:(i+.3+hash(i,j,k,4)*.4)*GX,y:(j+.36+hash(i,j,k,5)*.28)*GY,z:(k+.3+hash(i,j,k,6)*.4)*GX,r,flat:.5+hash(i,j,k,7)*.25,turn:hash(i,j,k,8)*3.14,kind}}
// the lost camps and the Heart have rooms of their own
const own=sites.map(([x,y,z],n)=>({id:'s'+n,x,y,z,r:n>7?9:4.8,flat:n>7?.75:.62,turn:hash(n,9,9,9)*3,kind:0,site:1}))
// and so do the caves near the camp: [x,y,z,r,kind], or a sloping passage [x,y,z,x,y,z,r]
for(const [n,q] of caves.entries()){if(q.length<6)own.push({id:'e'+n,x:q[0],y:q[1],z:q[2],r:q[3],flat:.55+hash(n,8,8,8)*.2,turn:hash(n,9,9,8)*3,kind:q[4]});else{const [x,y,z,X,Y,Z,r]=q,bx=X-x,by=Y-y,bz=Z-z,ll=bx*bx+by*by+bz*bz;own.push({x:(x+X)/2,y:(y+Y)/2,z:(z+Z)/2,a:[x,y,z],b:[bx,by,bz],ll,r,R:Math.sqrt(ll)/2+r+2,kind:0})}}
function rooms(x0,y0,z0,x1,y1,z1,reach){const out=own.filter(r=>{const R=(r.R||r.r*1.5)+reach;return r.x+R>x0&&r.x-R<x1&&r.y+R>y0&&r.y-R<y1&&r.z+R>z0&&r.z-R<z1});for(let i=Math.floor((x0-20)/GX);i<=Math.floor((x1+20)/GX);i++)for(let j=Math.floor((y0-20)/GY);j<=Math.floor((y1+20)/GY);j++)for(let k=Math.floor((z0-20)/GX);k<=Math.floor((z1+20)/GX);k++){const r=room(i,j,k);if(r){const R=r.r*1.5+reach;if(r.x+R>x0&&r.x-R<x1&&r.y+R>y0&&r.y-R<y1&&r.z+R>z0&&r.z-R<z1)out.push(r)}}return out}
function density(x,y,z,h,list){let d=h-y
 if(d<-1.3)return d
 d+=noise(x*.9,y*.9,z*.9)*.16
 if(d<4){const m=noise(x*.31,y*.37,z*.31);d+=(Math.abs(m)*2-.4)*.5*smooth(1.5,4,h-y)}
 const deep=h-y;if(deep>7){
  // winding passages: where two noise fields are both near zero, and only in some regions
  const wide=noise(x*.017+9,y*.024,z*.017-4)+.06*smooth(20,120,deep)
  if(wide>.04){const a=noise(x*.043,y*.062,z*.043),b=noise(x*.043+31.4,y*.062-17.7,z*.043+5.2),w=.115*smooth(.04,.2,wide)*smooth(7,14,deep);d=Math.min(d,(Math.sqrt(a*a+b*b)-w)*13+noise(x*.45,y*.45,z*.45)*.55)}}
 for(const r of list){if(r.b){const t=Math.min(1,Math.max(0,((x-r.a[0])*r.b[0]+(y-r.a[1])*r.b[1]+(z-r.a[2])*r.b[2])/r.ll)),py=r.a[1]+r.b[1]*t,dx=x-r.a[0]-r.b[0]*t,dz=z-r.a[2]-r.b[2]*t,q=Math.sqrt(dx*dx+(y-py)*(y-py)*.8+dz*dz);if(q<r.r+2.5)d=Math.min(d,Math.max((q-r.r+noise(x*.3,y*.3,z*.3)*1.5+noise(x*.8,y*.8,z*.8)*.35)*.9,py-r.r*.62+noise(x*.3,3,z*.3)*.3-y));continue}
  const c=Math.cos(r.turn),s=Math.sin(r.turn),dx=x-r.x,dy=y-r.y,dz=z-r.z,u=(dx*c+dz*s)/1.35,w=dz*c-dx*s,q=Math.sqrt(u*u+w*w+(dy/r.flat)*(dy/r.flat))
  if(q>r.r*1.5+2)continue;const lump=noise(x*.16,y*.2,z*.16)*3.2+noise(x*.42,y*.42,z*.42)*.8
  d=Math.min(d,Math.max((q-r.r+lump)*.75,(r.y-r.r*r.flat*.55+noise(x*.2,3,z*.2)*(r.site?.3:1.6)-y)))}
 if(d<2.5&&deep>5){const s=y*1.15+x*.22+noise(x*.12,y*.1,z*.12)*3,f=s-Math.floor(s);d+=(f<.75?f/.75:(1-f)/.25)*.42-.2;d+=Math.abs(noise(x*.55+3,y*.55,z*.55))*.7-.2}// ledges and blunt broken faces
 return d}
const at=(x,y,z)=>density(x,y,z,height(x,z),rooms(x,y,z,x,y,z,3))
function fill(cx,cy,cz){const v=new Int8Array(P3),ox=cx*S-PAD*V,oy=cy*S-PAD*V,oz=cz*S-PAD*V,L=P*V,list=rooms(ox,oy,oz,ox+L,oy+L,oz+L,3);let pos=0,neg=0
 for(let k=0;k<P;k++)for(let i=0;i<P;i++){const x=ox+i*V,z=oz+k*V,h=height(x,z);for(let j=0;j<P;j++){const d=density(x,oy+j*V,z,h,list),q=Math.max(-127,Math.min(127,Math.round(d*100)))||1;v[i+j*P+k*P2]=q;q>0?pos++:neg++}}
 return{v,mixed:pos>0&&neg>0}}
// surface nets: one vertex per crossed cell, one quad per crossed edge
const corner=[];for(let c=0;c<8;c++)corner.push((c&1)+(c>>1&1)*P+(c>>2)*P2)
const cellOf=new Int32Array(P3)
function mesh(v,cx,cy,cz){const pos=[],nrm=[],aux=[],idx=[],ox=(cx*N-PAD)*V,oy=(cy*N-PAD)*V,oz=(cz*N-PAD)*V,lo=PAD-1,hi=PAD+N
 const tri=(x,y,z)=>{const i=Math.max(0,Math.min(P-2,x|0)),j=Math.max(0,Math.min(P-2,y|0)),k=Math.max(0,Math.min(P-2,z|0)),a=x-i,b=y-j,c=z-k,o=i+j*P+k*P2,l=(t,p,q)=>p+t*(q-p);return l(c,l(b,l(a,v[o],v[o+1]),l(a,v[o+P],v[o+P+1])),l(b,l(a,v[o+P2],v[o+P2+1]),l(a,v[o+P2+P],v[o+P2+P+1])))}
 for(let k=lo;k<hi;k++)for(let j=lo;j<hi;j++)for(let i=lo;i<hi;i++){const o=i+j*P+k*P2;let m=0;for(let c=0;c<8;c++)if(v[o+corner[c]]>0)m|=1<<c;if(m===0||m===255){cellOf[o]=-1;continue}
  let sx=0,sy=0,sz=0,n=0;for(let c=0;c<8;c++)for(let ax=1;ax<8;ax<<=1){if(c&ax)continue;const e=c|ax;if((m>>c&1)===(m>>e&1))continue;const a=v[o+corner[c]],b=v[o+corner[e]],t=a/(a-b);sx+=(c&1)+(ax===1?t:0);sy+=(c>>1&1)+(ax===2?t:0);sz+=(c>>2)+(ax===4?t:0);n++}
  const x=i+sx/n,y=j+sy/n,z=k+sz/n;let nx=tri(x-1,y,z)-tri(x+1,y,z),ny=tri(x,y-1,z)-tri(x,y+1,z),nz=tri(x,y,z-1)-tri(x,y,z+1);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
  const wx=ox+x*V,wy=oy+y*V,wz=oz+z*V,open=-tri(x+nx*2,y+ny*2,z+nz*2)/100 // free space 80 cm in front of the wall: corners are darker
  cellOf[o]=pos.length/3;pos.push(wx-cx*S,wy-cy*S,wz-cz*S);nrm.push(nx*127,ny*127,nz*127);aux.push(255*Math.max(0,Math.min(1,open/.8)),255*Math.exp(-Math.max(0,height(wx,wz)-wy-.4)/3.2))}
 for(let k=PAD;k<hi;k++)for(let j=PAD;j<hi;j++)for(let i=PAD;i<hi;i++){const o=i+j*P+k*P2,a=v[o]>0;for(const [s,p,q] of [[1,P,P2],[P,P2,1],[P2,1,P]]){if(a===(v[o+s]>0))continue;const A=cellOf[o],B=cellOf[o-p],C=cellOf[o-p-q],D=cellOf[o-q];a?idx.push(A,B,C,A,C,D):idx.push(A,C,B,A,D,C)}}
 return idx.length?{pos:new Float32Array(pos),nrm:new Int8Array(nrm),aux:new Uint8Array(aux),idx:pos.length/3<65536?new Uint16Array(idx):new Uint32Array(idx)}:null}
// what is hidden in a chunk: ore veins in the rock, ore and growths on cave walls. Always taken from the untouched world, so digging never moves them
// name, from, to, how common
const ORES=[['copper',-5,45,1],['amethyst',12,75,1],['silver',26,115,1],['opal',36,110,.7],['gold',50,200,.8],['emerald',78,250,.8],['sapphire',98,310,.6],['ruby',112,400,.7],['diamond',155,1e9,.5],['ammonite',165,225,.9],['starstone',222,1e9,.4],['nightglass',300,1e9,.35],['heartstone',400,1e9,.25]]
function pick(depth,h){let sum=0;const w=ORES.map(([n,a,b,w])=>{const v=depth<a?0:Math.min(1,.25+(depth-a)/30)*(depth>b?Math.max(0,1-(depth-b)/30):1)*w;sum+=v;return v});h*=sum;for(let i=0;i<w.length;i++)if((h-=w[i])<0)return ORES[i][0];return'copper'}
const zoneOf=(x,y,z,list)=>{let k=0,b=1;for(const r of list)if(r.kind){const q=Math.hypot((x-r.x)*.8,(y-r.y)*1.3,(z-r.z)*.8)/(r.r*1.35+1.5);if(q<b){b=q;k=r.kind}}return k}
const SPECIAL=[0,'frostite','emberstone','glowstone','moonpearl','roselite']
function hidden(cx,cy,cz){const out=[],ox=cx*S,oy=cy*S,oz=cz*S,list=rooms(ox,oy,oz,ox+S,oy+S,oz+S,6),H=(i,k)=>hash(cx*7+i,cy*13+k,cz*11+i*3,40+k),D=(x,y,z)=>density(x,y,z,height(x,z),list)
 const camp=cy===-1&&Math.abs(cx+.5)<2&&Math.abs(cz+.5)<2,veins=camp?6:3;let n=0
 for(let i=0;i<veins;i++){let x=ox+H(i,1)*S,y=oy+H(i,2)*S,z=oz+H(i,3)*S;const a=H(i,4)*6.28,t=(H(i,5)-.5)*1.6,dx=Math.cos(a)*Math.cos(t),dy=Math.sin(t),dz=Math.sin(a)*Math.cos(t),len=2+H(i,6)*4|0,zone=zoneOf(x,y,z,list),kind=zone&&H(i,8)<.6?SPECIAL[zone]:pick(height(x,z)-y,H(i,7))
  for(let j=0;j<len;j++){const px=x+(hash(i,j,cx,cz+50)-.5)*.5,pz=z+(hash(j,i,cz,cy+51)-.5)*.5;if(D(px,y,pz)>.25&&height(px,pz)-y>.7)out.push({id:'v'+n++,kind,x:px,y,z:pz,n:null});x+=dx*.95;y+=dy*.95;z+=dz*.95}}
 for(let i=0;i<64;i++){const x=ox+H(i,21)*S,y=oy+H(i,22)*S,z=oz+H(i,23)*S;if(height(x,z)-y<5||D(x,y,z)>-.2)continue;const way=H(i,24),dir=way<.42?[0,-1,0]:way<.72?[0,1,0]:[Math.cos(H(i,25)*6.28),0,Math.sin(H(i,25)*6.28)];let t=0;while(t<5&&D(x+dir[0]*t,y+dir[1]*t,z+dir[2]*t)<0)t+=.2;if(t>=5)continue
  const X=x+dir[0]*t,Y=y+dir[1]*t,Z=z+dir[2]*t,e=.3,g=[D(X-e,Y,Z)-D(X+e,Y,Z),D(X,Y-e,Z)-D(X,Y+e,Z),D(X,Y,Z-e)-D(X,Y,Z+e)],l=Math.hypot(...g)||1,m=g.map(v=>v/l),zone=zoneOf(X,Y,Z,list),r=H(i,26),deep=height(X,Z)-Y;let kind,grow=.7+H(i,27)*.8
  if(r<.3){out.push({id:'w'+n++,kind:zone?SPECIAL[zone]:pick(deep,H(i,28)),x:X,y:Y,z:Z,n:m});continue}
  const glass=deep>300&&deep<400,bone=deep>165&&deep<215,up=m[1]>.6;if(zone===4)kind=up?r<.45?'toadstool':r<.56?'pod':'mushrooms':m[1]>-.6&&r<.5?'mushrooms':null;else if(zone===5)kind=r<(up?.75:.5)?'spear':null;else if(m[1]<-.6)kind=zone===1?'icicle':zone?null:deep>30?'stalactite':null;else if(up)kind=zone===1?'icecluster':zone===2?(r<.6?'vent':null):zone===3?'sicklump':glass?r<.7?'shard':null:bone&&r<.6?'ribs':r<.38?'bones':r<.68?'mushrooms':deep>30?'stalagmite':null;else kind=zone===3?'sicklump':zone===1?'icecluster':glass&&r<.4?'shard':null
  if(kind)out.push({id:'d'+n++,kind,x:X,y:Y,z:Z,n:m,grow,decor:true})}
 // a strongbox stands on the floor of many a cavern
 for(const r of list)if(!r.site&&!r.b&&(!r.kind||r.kind>3)&&hash(r.x*7|0,r.y*7|0,r.z*7|0,77)<.42){const x=r.x+1.3,z=r.z-.9;if(x<ox||x>=ox+S||z<oz||z>=oz+S)continue;let y=r.y;if(D(x,y,z)>-.3)continue;while(y>oy&&D(x,y,z)<0)y-=.1;if(y>=oy&&y<oy+S)out.push({id:'c'+Math.round(r.x)+','+Math.round(r.z),kind:'chest',x,y:y+.04,z,n:[0,1,0],grow:1,decor:true,box:true})}
 // roots, vines and ferns, and the roosts of bats. Counted on their own, so the growths of an older mine keep their names
 let g=0;for(let i=0;i<48;i++){const x=ox+H(i,31)*S,y=oy+H(i,32)*S,z=oz+H(i,33)*S,h=height(x,z);if(h-y<.8||D(x,y,z)>-.2)continue;const up=H(i,34)<.7?.2:-.2;let Y=y;while(Y>=oy&&Y<oy+S&&D(x,Y,z)<0)Y+=up;if(Y<oy||Y>=oy+S)continue;Y-=up*.5;const e=.3,m=[D(x-e,Y,z)-D(x+e,Y,z),D(x,Y-e,z)-D(x,Y+e,z),D(x,Y,z-e)-D(x,Y,z+e)],l=Math.hypot(...m)||1,r=H(i,35),deep=h-Y;for(let q=0;q<3;q++)m[q]/=l;const zone=zoneOf(x,Y,z,list);if(zone&&zone!==4)continue
  let kind=null,grow=.75+H(i,36)*.6;if(m[1]<-.45){kind=deep<14&&r<.5?'roots':deep<170&&r<.88?r<.7?'vine0':'vine1':null;if(kind){let f=0;while(f<3&&D(x,Y-.3-f,z)<0)f+=.3;grow=Math.min(grow,f/2);if(grow<.35)continue}}else if(m[1]>.6&&deep<110&&r<.6)kind='fern';if(kind)out.push({id:'g'+g++,kind,x,y:Y,z,n:m,grow,decor:true})}
 for(const r of list)if(!r.site&&!r.b&&r.r>=5&&(!r.kind||r.kind===4)&&hash(r.x*7|0,r.y*7|0,r.z*7|0,78)<.75){const x=r.x+.6,z=r.z+.4;if(x<ox||x>=ox+S||z<oz||z>=oz+S)continue;let y=r.y;if(D(x,y,z)>-.3)continue;while(y<oy+S&&D(x,y,z)<0)y+=.1;if(y>=oy&&y<oy+S)out.push({id:'b',kind:'roost',x,y,z,many:4+Math.floor(hash(r.x*7|0,r.y*7|0,r.z*7|0,79)*5),decor:true})}
 // a hagstone, seldom: in plain rock, or on the wall of a cave. Last and with its own name, so older mines keep all they have
 if(oy<-5){const x=ox+H(1,51)*S,y=oy+H(2,51)*S,z=oz+H(3,51)*S;if(H(4,51)<.004&&D(x,y,z)>.5)out.push({id:'x',kind:'hagstone',x,y,z,n:null});else if(H(5,51)<.05){const w=out.find(o=>o.decor&&!o.box&&o.kind!=='roost'&&o.n[1]>-.3&&o.y>oy+.4);if(w){const [a,b,c]=w.n,l=Math.hypot(a,c)||1,p=[w.x+c/l*.6,w.y,w.z-a/l*.6];if(l===1&&!a&&!c)p[0]+=.6;for(let i=0;i<4;i++){const d=Math.max(-.4,Math.min(.4,D(...p)));p[0]+=a*d;p[1]+=b*d;p[2]+=c*d}if(Math.abs(D(...p))<.15)out.push({id:'x',kind:'hagstone',x:p[0],y:p[1],z:p[2],n:null})}}}
 return out}
return{N,V,S,PAD,P,P2,P3,noise,smooth,hash,height,rooms,room,at,density,fill,mesh,hidden,zoneOf,ORES}}

// chunk streaming on the main thread
let core,digger,chunks=new Map,dug=new Map,asked=0
const CK=(x,y,z)=>x+','+y+','+z,ground=new THREE.Group
function startGround(seed,saved,sites=[],caves=[]){core=groundCore(seed,sites,caves);dug=saved||new Map;for(const c of chunks.values()){dropMesh(c);onDrop?.(c)}chunks.clear();digger?.terminate();asked=0
 const src=`const core=(${groundCore})(${seed},${JSON.stringify(sites)},${JSON.stringify(caves)});onmessage=({data:{k,x,y,z,v}})=>{let mixed=true;if(!v)({v,mixed}=core.fill(x,y,z));const m=mixed?core.mesh(v,x,y,z):null;postMessage({k,v,m,things:core.hidden(x,y,z)},[v.buffer,...m?[m.pos.buffer,m.nrm.buffer,m.aux.buffer,m.idx.buffer]:[]])}`
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));digger=new Worker(url);digger.onmessage=({data:{k,v,m,things}})=>{URL.revokeObjectURL(url);asked--;const c=chunks.get(k);if(!c)return;c.v=v;c.things=things;setMesh(c,m);onChunk?.(c)}}
let onChunk=null,onDrop=null
function dropMesh(c){if(c.mesh){ground.remove(c.mesh);c.mesh.geometry.dispose();c.mesh=null}}
function setMesh(c,m){dropMesh(c);if(!m)return;const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(m.nrm,3,true));g.setAttribute('aux',new THREE.BufferAttribute(m.aux,2,true));g.setIndex(new THREE.BufferAttribute(m.idx,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(core.S/2,core.S/2,core.S/2),core.S*.92)
 c.mesh=new THREE.Mesh(g,groundMaterial);c.mesh.position.set(c.x*core.S,c.y*core.S,c.z*core.S);c.mesh.matrixAutoUpdate=false;c.mesh.updateMatrix();ground.add(c.mesh)}
const REACH=3.6,shell=[];for(let x=-4;x<=4;x++)for(let y=-3;y<=3;y++)for(let z=-4;z<=4;z++){const d=Math.hypot(x,y*1.25,z);if(d<=REACH)shell.push([x,y,z,d])}shell.sort((a,b)=>a[3]-b[3])
function streamGround(p){const S=core.S,cx=Math.floor(p.x/S),cy=Math.floor(p.y/S),cz=Math.floor(p.z/S)
 for(const [dx,dy,dz] of shell){if(asked>=6)break;const x=cx+dx,y=cy+dy,z=cz+dz,k=CK(x,y,z);if(y>1||chunks.has(k))continue;const v=dug.get(k);chunks.set(k,{k,x,y,z,v:null,mesh:null});asked++;digger.postMessage({k,x,y,z,v:v?v.slice():null})}
 for(const [k,c] of chunks)if(c.v&&Math.hypot(c.x-cx,(c.y-cy)*1.25,c.z-cz)>REACH+1.3){dropMesh(c);onDrop?.(c);chunks.delete(k)}}
const nearReady=p=>{const S=core.S;for(let i=0;i<8;i++){const c=chunks.get(CK(Math.floor((p.x+(i&1?2.5:-2.5))/S),Math.floor((p.y+(i&2?2.5:-2.5))/S),Math.floor((p.z+(i&4?2.5:-2.5))/S)));if(!c?.v)return false}return true}
// density at a point, trilinear
function solid(x,y,z){const {S,V,P,P2,PAD}=core,cx=Math.floor(x/S),cy=Math.floor(y/S),cz=Math.floor(z/S),c=chunks.get(CK(cx,cy,cz));if(!c?.v)return cy>1?-1:1
 const v=c.v,X=(x-cx*S)/V+PAD,Y=(y-cy*S)/V+PAD,Z=(z-cz*S)/V+PAD,i=X|0,j=Y|0,k=Z|0,a=X-i,b=Y-j,w=Z-k,o=i+j*P+k*P2,l=(t,p,q)=>p+t*(q-p)
 return l(w,l(b,l(a,v[o],v[o+1]),l(a,v[o+P],v[o+P+1])),l(b,l(a,v[o+P2],v[o+P2+1]),l(a,v[o+P2+P],v[o+P2+P+1])))/100}
const slope=(x,y,z,o)=>{const e=.25;o.set(solid(x-e,y,z)-solid(x+e,y,z),solid(x,y-e,z)-solid(x,y+e,z),solid(x,y,z-e)-solid(x,y,z+e));const l=o.length();return l>1e-4?o.multiplyScalar(1/l):o.set(0,1,0)}
function strike(from,dir,reach){let t=0;for(;t<reach;t+=.07)if(solid(from.x+dir.x*t,from.y+dir.y*t,from.z+dir.z*t)>0){let a=t-.07,b=t;for(let i=0;i<5;i++){const m=(a+b)/2;solid(from.x+dir.x*m,from.y+dir.y*m,from.z+dir.z*m)>0?b=m:a=m}return b}return -1}
// scoop a rough bowl out of the ground; rebuilt at once, so a hit is never late
function carve(x,y,z,r){const {S,V,P,P2,PAD,N}=core,R=r+.5,touched=[];
 for(let cx=Math.floor((x-R-PAD*V)/S);cx<=Math.floor((x+R+PAD*V)/S);cx++)for(let cy=Math.floor((y-R-PAD*V)/S);cy<=Math.floor((y+R+PAD*V)/S);cy++)for(let cz=Math.floor((z-R-PAD*V)/S);cz<=Math.floor((z+R+PAD*V)/S);cz++){if(cy>1)continue;const c=chunks.get(CK(cx,cy,cz));if(!c?.v)return null;touched.push(c)}
 let gone=0;for(const c of touched){const X=(x-c.x*S)/V+PAD,Y=(y-c.y*S)/V+PAD,Z=(z-c.z*S)/V+PAD,q=R/V;let any=false
  for(let k=Math.max(0,Math.ceil(Z-q));k<=Math.min(P-1,Z+q);k++)for(let j=Math.max(0,Math.ceil(Y-q));j<=Math.min(P-1,Y+q);j++)for(let i=Math.max(0,Math.ceil(X-q));i<=Math.min(P-1,X+q);i++){const wx=(c.x*N+i-PAD)*V,wy=(c.y*N+j-PAD)*V,wz=(c.z*N+k-PAD)*V,s=wy*1.15+wx*.22+core.noise(wx*.12,wy*.1,wz*.12)*3,f=s-Math.floor(s),d=Math.round((Math.hypot(wx-x,wy-y,wz-z)-r+core.noise(wx*1.7,wy*1.7,wz*1.7)*.3+Math.abs(core.noise(wx*.95+7,wy*.95,wz*.95))*.62-.15+((f<.75?f/.75:(1-f)/.25)-.5)*.26)*100)||1,o=i+j*P+k*P2;if(d<c.v[o]){if(c.v[o]>0&&d<0)gone++;c.v[o]=Math.max(-127,d);any=true}}
  if(any){dug.set(c.k,c.v);setMesh(c,core.mesh(c.v,c.x,c.y,c.z))}}
 return gone}
