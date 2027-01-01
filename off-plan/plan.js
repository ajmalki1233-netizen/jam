'use strict'
// The building is one list of rooms in metres (x to the right, z down the sheet). Walls, the drawing on the table, the rooms, what blocks your way and what can be seen all come from it.
const TOPS=MAP.tops||4.8
// id: [name, style, height, ...rectangles x0 z0 x1 z1]
const ROOMS={...MAP.rooms,
 // not part of the place: the crew's room, off the sheet
 base:['Back of the shop','brick',3.5,[20,-23.5,31,-14.5]],garage:['The garage','brick',4.75,[5.5,-23.5,20,-14.5]]}
// the town on the ground ends at EDGE and EDGEZ; the other floors lie beyond it
const EDGE=MAP.w+4,EDGEZ=MAP.h+12,WORLD={x0:-8,z0:-26,x1:Math.ceil(Math.max(EDGE,...(MAP.areas||[]).map(a=>a.x1))),z1:Math.ceil(Math.max(EDGEZ,...(MAP.areas||[]).map(a=>a.z1)))},rects=[];for(const id in ROOMS)for(const r of ROOMS[id].slice(3))rects.push([id,...r])
const roomAt=(x,z)=>{for(const r of rects)if(x>=r[1]&&x<r[3]&&z>=r[2]&&z<r[4])return r[0];return null},isOut=id=>!!id&&ROOMS[id][1]==='out',TOWN=new Set(['street','alley','court','yard'])
const PLAN={...MAP.plan,w:MAP.w,h:MAP.h,lamps:[...MAP.plan.lamps,[25.5,-21.1,1],[21.5,-18.3,1],[28.9,-18.2,1],[9.3,-16.5,1],[16.9,-16.5,1],[13.4,-22.4,1]],doors:[...MAP.plan.doors,{x:20,z:-21.55,w:1.4,k:'open'}]}
// footprint of everything that stands about: width, depth, height
const FOOT={boiler:[2.0,1.5,2.5],tank:[.9,.9,1.9],shelf:[1.2,.42,2.1],crate:[.9,.7,.7],crates:[1.2,1.0,1.25],cash:[1.25,.76,1],sorter:[1.8,.42,2.0],mailsack:[.62,.56,.8],worktable:[2.0,.9,.9],counting:[2.4,1.0,.9],safe:[.72,.68,1.15],cabinet:[.48,.62,1.34],desk:[1.5,.74,.78],chair:[.5,.5,.5],stool:[.4,.4,.5],locker:[.9,.5,1.95],kitchen:[1.7,.62,1.5],fridge:[.68,.66,1.6],table:[1.6,.9,.76],sofa:[1.8,.82,.8],coffee:[1.1,.6,.4],monitors:[2.6,.95,1.6],switchboard:[2.2,.8,1.75],rack:[1.0,.4,1.8],stall:[1.15,1.6,2.0],basins:[1.7,.55,1.6],ladder:[.6,.35,3.4],counter:[2.0,.62,1.1],column:[.78,.78,TOPS],chequetable:[1.7,.8,1.1],booth:[.95,.95,2.2],bookcase:[1.4,.38,2.1],bigdesk:[2.0,.95,.78],conference:[4.2,1.3,.76],plant:[.5,.5,1.2],stanchion:[.2,.2,.98],bench:[1.6,.5,.8],cooler:[.36,.36,1.3],coats:[.4,.4,1.75],bucket:[.45,.4,.6],goldstack:[1.2,.9,1.0],boxes:[1.2,.42,2.1],truck:[2.2,5.4,2.6],car:[1.8,4.5,1.4],post:[.24,.24,4],bin:[.55,.55,1],skip:[2.0,1.1,1.25],post2:[.65,.3,TOPS],mirror:[.9,.55,1.8],dummy:[.5,.5,1.7],sewing:[1.1,.5,1.1],rail:[1.6,.5,1.65],bolts:[1.5,.42,2.1],plantable:[2.2,1.3,.86],wallpipes:[2.42,.3,2.32],radiator:[1.32,.22,.78],noticeboard:[1.58,.1,2],firepoint:[.98,.36,1.74],sideboard:[1.88,.52,1.45],grandclock:[.6,.36,2.34],floorlamp:[.52,.52,1.7],flowerstand:[.56,.56,1.6],toolchest:[1.14,.56,1.17],handtruck:[.66,.66,1.32],oilpallet:[1.5,1.2,1],towels:[.9,.44,1.62],clubset:[2.9,2.1,.86],planter:[2.3,2.3,2.5],readingtable:[2.5,2.5,1.1],washfountain:[1.56,1.56,1.3],maptable:[2.02,1.02,1.17],...MAP.foot}
// where a thing's box is
const boxOf=(n,x,z,q)=>{const [w,d,h]=FOOT[n],o=Math.round(q)%2;return{x0:x-(o?d:w)/2,x1:x+(o?d:w)/2,z0:z-(o?w:d)/2,z1:z+(o?w:d)/2,h}}
// what stands where: name, x, z, quarter turns (0 looks down the sheet, 1 to the right, 2 up, 3 to the left), height above the floor for small things
const THINGS=[]
{const T=(n,x,z,q=0,y=0,o)=>THINGS.push({n,x,z,q,y,...o}),row=(n,x,z,q,dx,dz,k)=>{for(let i=0;i<k;i++)T(n,x+dx*i,z+dz*i,q)}
 const seat=(x,z,q)=>T('chair',x,z,q),desk=(x,z,q,phone)=>{const c=[[0,.62],[.62,0],[0,-.62],[-.62,0]][q];T('desk',x,z,q);seat(x+c[0],z+c[1],q+2);const a=q*Q,s=(n,u,v,t)=>T(n,x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v,q+t,.762,{small:1});s('deskset',-.1,-.12,2);if(phone)s('phone',.5,-.05,2.2)}
 MAP.things({T,row,seat,desk,Q})
 // the shop
 T('plantable',25.5,-19.2,0);T('bolts',22.2,-22.95,0);T('table',29.0,-22.7,0);T('phone',29.45,-22.7,0,.76,{small:1});T('worktable',20.8,-19.5,1);T('sewing',21.0,-16.2,1);T('stool',21.60,-16.04,0);T('dummy',23.0,-15.4,2);T('dummy',30.3,-20.9,3);T('rail',30.5,-19.2,1);T('mirror',30.3,-17.4,3);T('sofa',28.0,-15.2,2);T('crates',30.2,-22.6,3);T('plant',20.6,-22.9,0)
 T('shelf',7.6,-23.2,0);T('worktable',11.2,-23.0,0);T('bin',12.9,-23.1,0);T('crates',19.2,-22.7,3);T('locker',18.6,-14.9,2);T('bucket',13.3,-15.1,1);T('crate',6.2,-22.6,1);T('stool',10.9,-22.0,0)
 for(const [x,z] of PLAN.posts)T('post',x,z,z>0?2:0)}
// ---- walls: wherever two rooms meet. t is half the thickness
const WALLS=[],GAPS=[]
{const xs=[...new Set(rects.flatMap(r=>[r[1],r[3]]))].sort((a,b)=>a-b),zs=[...new Set(rects.flatMap(r=>[r[2],r[4]]))].sort((a,b)=>a-b)
 const thick=(a,b)=>a===b||(!a||!b)&&(a||b).startsWith('air')?0:a==='vault'||b==='vault'?.35:!a||!b||isOut(a)!==isOut(b)?.3:isOut(a)?([a,b].includes('street')||MAP.fence&&TOWN.has(a)!==TOWN.has(b)&&!(MAP.land&&(MAP.land[a]||MAP.land[b]))?.15:0):(MAP.join||[]).some(j=>j.includes(a)&&j.includes(b))?0:.15
 const run=(flat,fix,cuts,side)=>{let from=null,was=0;for(let i=0;i<cuts.length;i++){const a=cuts[i],b=cuts[i+1],t=b===undefined?0:thick(...side(fix,(a+b)/2));if(t!==was){if(was)WALLS.push(flat?{x0:from,x1:a,z0:fix,z1:fix,t:was,flat}:{x0:fix,x1:fix,z0:from,z1:a,t:was,flat});from=a;was=t}}}
 for(const z of zs)run(true,z,xs,(f,m)=>[roomAt(m,f-.01),roomAt(m,f+.01)]);for(const x of xs)run(false,x,zs,(f,m)=>[roomAt(f-.01,m),roomAt(f+.01,m)])
 for(const w of WALLS){w.a=[w.x0,w.z0,w.x1,w.z1];w.x0-=w.t;w.x1+=w.t;w.z0-=w.t;w.z1+=w.t}
 const HEAD={door:2.14,double:2.14,steel:2.14,steel2:2.14,flap:0,open:2.6,vault:2.6,glass:2.6,roller:2.6,gate:2.6}
 for(const d of PLAN.doors){d.flat=roomAt(d.x,d.z-.6)!==roomAt(d.x,d.z+.6);d.a=d.flat?roomAt(d.x,d.z-.6):roomAt(d.x-.6,d.z);d.b=d.flat?roomAt(d.x,d.z+.6):roomAt(d.x+.6,d.z);d.head=HEAD[d.k];d.t=d.k==='flap'?.1:WALLS.find(w=>w.flat===d.flat&&d.x>=w.x0&&d.x<=w.x1&&d.z>=w.z0&&d.z<=w.z1).t;d.open=d.k==='open'?1:0;d.want=d.open;if(d.k!=='flap')GAPS.push(d.flat?{x0:d.x-d.w/2,x1:d.x+d.w/2,z0:d.z-d.t,z1:d.z+d.t,y0:0,y1:d.head}:{x0:d.x-d.t,x1:d.x+d.t,z0:d.z-d.w/2,z1:d.z+d.w/2,y0:0,y1:d.head})}
 PLAN.windows=PLAN.windows.map(([x,z,w,y0,y1,k])=>{const flat=roomAt(x,z-.6)!==roomAt(x,z+.6);const t=(flat?[roomAt(x,z-.6),roomAt(x,z+.6)]:[roomAt(x-.6,z),roomAt(x+.6,z)]).includes('vault')?.35:.3;GAPS.push(flat?{x0:x-w/2,x1:x+w/2,z0:z-t,z1:z+t,y0,y1}:{x0:x-t,x1:x+t,z0:z-w/2,z1:z+w/2,y0,y1});return{x,z,w,y0,y1,k,flat,a:flat?roomAt(x,z-.6):roomAt(x-.6,z),b:flat?roomAt(x,z+.6):roomAt(x+.6,z)}})}
const solids=[]
for(const w of WALLS){const cut=PLAN.doors.filter(d=>d.k!=='flap'&&d.flat===w.flat&&(w.flat?Math.abs(d.z-w.a[1])<.01&&d.x>w.x0&&d.x<w.x1:Math.abs(d.x-w.a[0])<.01&&d.z>w.z0&&d.z<w.z1)).sort((p,q)=>w.flat?p.x-q.x:p.z-q.z);let from=w.flat?w.x0:w.z0;for(const d of [...cut,null]){const to=d?(w.flat?d.x:d.z)-d.w/2:w.flat?w.x1:w.z1;solids.push(w.flat?{x0:from,x1:to,z0:w.z0,z1:w.z1,flat:true,t:w.t}:{x0:w.x0,x1:w.x1,z0:from,z1:to,flat:false,t:w.t});if(d)from=(w.flat?d.x:d.z)+d.w/2}}
for(const s of wellSolids)solids.push({...s,flat:false,t:.08,well:true})
// what stands too close to a wall is moved off it, so nothing is ever stuck in one
for(const t of THINGS)if(!t.small)for(let k=0;k<3;k++)for(const s of solids){const b=boxOf(t.n,t.x,t.z,t.q),m=[s.x1-b.x0,b.x1-s.x0,s.z1-b.z0,b.z1-s.z0].map(v=>v+.012);if(Math.min(...m)<=.012)continue;const i=m.indexOf(Math.min(...m));if(i===0)t.x+=m[0];if(i===1)t.x-=m[1];if(i===2)t.z+=m[2];if(i===3)t.z-=m[3]}
const STUBS=MAP.stubs||[] // the ends of a counter
// a lookup of a quarter metre: 1 wall, 2 something standing there
const CELL=.25,GX=WORLD.x0,GZ=WORLD.z0,GW=(WORLD.x1-GX)/CELL,GH=(WORLD.z1-GZ)/CELL
const blockers=[...solids.map(s=>({...s,wall:true})),...STUBS,...wellRails,...wellBars,...THINGS.filter(t=>!t.small&&t.n!=='truck').map(t=>boxOf(t.n,t.x,t.z,t.q))]
const buckets=new Map;for(const b of blockers)for(let i=Math.floor(b.x0/2);i<=Math.floor(b.x1/2);i++)for(let j=Math.floor(b.z0/2);j<=Math.floor(b.z1/2);j++){const k=i*1000+j;buckets.has(k)?buckets.get(k).push(b):buckets.set(k,[b])}
function blocked(x,z,r=0,wallsOnly){if(x<GX+.3||z<GZ+.3||x>WORLD.x1-.3||z>WORLD.z1-.3)return true;for(let i=Math.floor((x-r)/2);i<=Math.floor((x+r)/2);i++)for(let j=Math.floor((z-r)/2);j<=Math.floor((z+r)/2);j++){const l=buckets.get(i*1000+j);if(l)for(const s of l)if((!wallsOnly||s.wall)&&x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)return true}return false}

// ---- the sheet: ink on paper
// every floor has a sheet of its own. SHEETAT brings a floor back over the ground floor, stairs on stairs, so the sheets lie exactly on top of each other
const SHEETS=MAP.areas?.length||1,SHEETAT=[...Array(SHEETS)].map(()=>[0,0]);const UNDER=[...Array(SHEETS)].map((_,i)=>i?-1:0);for(let k=0;k<SHEETS;k++)for(const l of LINKS)if(UNDER[l.fb]<0&&UNDER[l.fa]>=0){UNDER[l.fb]=l.fa;SHEETAT[l.fb]=[SHEETAT[l.fa][0]+l.b[0]-l.a[0]-(l.up?1.1:-1.1),SHEETAT[l.fa][1]+l.b[1]-l.a[1]]} // UNDER: the sheet each one is laid on
const FAR=[-6,-4.4,MAP.w+6,MAP.h+4];for(let i=1;i<SHEETS;i++){const A=MAP.areas[i],[x,z]=SHEETAT[i];FAR[0]=Math.min(FAR[0],A.x0-x);FAR[1]=Math.min(FAR[1],A.z0-z-1);FAR[2]=Math.max(FAR[2],A.x1-x);FAR[3]=Math.max(FAR[3],A.z1-z)}
const SPAN=Math.max(FAR[2]-FAR[0],(FAR[3]-FAR[1])*3072/2100),SHEET={W:3072,H:2100,x0:(FAR[0]+FAR[2]-SPAN)/2,z0:(FAR[1]+FAR[3]-SPAN*2100/3072)/2,span:SPAN,per:3072/SPAN,f:0,top:0,wide:3072,high:2100} // f: the floor being drawn
// only the strip with the building on it is a picture, the rest of the paper is bare. Its pixels go to the building
SHEET.top=Math.max(SHEET.z0,FAR[1]-1.8);{const deep=Math.min(SHEET.z0+SPAN*2100/3072,FAR[3]+1.8)-SHEET.top;SHEET.wide=SPAN>60?Math.round(Math.min(4096,Math.sqrt(8.4e6*SPAN/deep))):3072;SHEET.per=SHEET.wide/SPAN;SHEET.high=Math.round(deep*SHEET.per)}
const stripUV=g=>{const u=g.attributes.uv,hp=SPAN*2100/3072;for(let i=0;i<u.count;i++)u.setY(i,1-((1-u.getY(i))*hp-(SHEET.top-SHEET.z0))*SHEET.per/SHEET.high);return g}
const toSheet=(x,z)=>[(x-SHEETAT[SHEET.f][0]-SHEET.x0)*SHEET.per,(z-SHEETAT[SHEET.f][1]-SHEET.top)*SHEET.per],onSheet=(x,z)=>floorOf(x,z)===SHEET.f
// plain: for looking at all of it at once. Walls and zones only, thick
function drawPlan(floor=0,plain){if(plain){const {per,wide,high}=SHEET;SHEET.wide=1536;SHEET.per=1536/SPAN;SHEET.high=Math.round(high*1536/wide);try{return drawFloor(floor,true)}finally{Object.assign(SHEET,{per,wide,high})}}return drawFloor(floor)}
function drawFloor(floor,plain){SHEET.f=floor;const c=document.createElement('canvas');c.width=SHEET.wide;c.height=SHEET.high;const g=c.getContext('2d',{willReadFrequently:true}),k=SHEET.per,col=n=>'#'+INK[n].toString(16).padStart(6,'0');let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,wob=a=>(rnd()-.5)*a
 g.fillStyle=col('cream');g.fillRect(0,0,c.width,c.height);const T=col('teal'),cr=col('cream');g.fillStyle=g.strokeStyle=T;g.lineCap='butt';g.lineJoin='miter'
 const P=toSheet,cutBox=(x0,z0,x1,z1,w=2.4)=>{const [a,b]=P(x0,z0),[e,d]=P(x1,z1);g.beginPath();g.moveTo(a+wob(w),b+wob(w));g.lineTo((a+e)/2,b+wob(w));g.lineTo(e+wob(w),b+wob(w));g.lineTo(e+wob(w),d+wob(w));g.lineTo((a+e)/2,d+wob(w));g.lineTo(a+wob(w),d+wob(w));g.closePath();g.fill()},line=(p,w)=>{g.lineWidth=w;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...P(...q)));g.stroke()},dot=(x,z,r)=>{const [a,b]=P(x,z);g.beginPath();g.arc(a,b,r*k,0,7);g.fill()}
 // whose ground it is: open to all stays bare, the rest is darker. Which rooms are guarded is not given away
 if(plain){const open=new Set(MAP.public);for(const [id,x0,z0,x1,z1] of rects){if(id==='base'||id==='garage'||id.startsWith('air')||open.has(id)||!onSheet((x0+x1)/2,(z0+z1)/2)||isOut(id))continue;const [a,b]=P(x0,z0),[e,d]=P(x1,z1);g.fillStyle=col('sand');g.globalAlpha=.55;g.fillRect(a,b,e-a,d-b);g.globalAlpha=1}g.fillStyle=g.strokeStyle=T}
 // kerb, road marks and the yard's hatching
 if(!floor)line([[WORLD.x0+2,MAP.h+3.2],[EDGE+2,MAP.h+3.2]],5);for(const s of solids){if(!onSheet((s.x0+s.x1)/2,(s.z0+s.z1)/2)||s.well||WELLS.length&&s.x0<EDGE+1&&(s.z1<-11.5||s.z0>EDGEZ-1||s.x1<-7.5||s.x0>EDGE-.5))continue;const o=s.t>.28,e=plain?SPAN/(o?620:1400):0,p=(o?.06:.03)+e;cutBox(s.x0-(s.flat?e:p),s.z0-(s.flat?p:e),s.x1+(s.flat?e:p),s.z1+(s.flat?p:e),plain?1:2.4)}
 for(const w of PLAN.windows){if(plain||!onSheet(w.x,w.z))continue;const L=w.w/2;g.fillStyle=cr;w.flat?cutBox(w.x-L,w.z-.42,w.x+L,w.z+.42):cutBox(w.x-.42,w.z-L,w.x+.42,w.z+L);g.fillStyle=T;for(const o of [-.26,0,.26])w.flat?line([[w.x-L,w.z+o],[w.x+L,w.z+o]],3.4):line([[w.x+o,w.z-L],[w.x+o,w.z+L]],3.4)}
 for(const d of PLAN.doors){const {x,z,w,k:kind,flat}=d,sw=d.swing||1;if(plain||kind==='open'||kind==='vault'||!onSheet(x,z))continue;if(kind==='roller'){for(let i=0;i<5;i++)line([[x-w/2,z-.24+i*.12],[x+w/2,z-.24+i*.12]],2.6);continue}
  const leaf=(hx,hz,dir,len)=>{const [a,b]=P(hx,hz),r=len*k;let a0,a1;if(flat){a0=dir>0?0:Math.PI;a1=sw>0?Q:-Q}else{a0=dir>0?Q:-Q;a1=sw>0?0:Math.PI}let e=a1-a0;while(e>Math.PI)e-=2*Math.PI;while(e<-Math.PI)e+=2*Math.PI;g.lineWidth=2.6;g.beginPath();g.arc(a,b,r,a0,a0+e,e<0);g.stroke();g.lineWidth=kind[0]==='s'?9:5.5;g.beginPath();g.moveTo(a,b);g.lineTo(a+Math.cos(a1)*r,b+Math.sin(a1)*r);g.stroke()}
  if(w>1.5)for(const s of [-1,1])flat?leaf(x+s*w/2,z,-s,w/2):leaf(x,z+s*w/2,-s,w/2);else flat?leaf(x-w/2,z,1,w):leaf(x,z-w/2,1,w)}
 for(const s of STUBS)if(!plain&&onSheet(s.x0,s.z0))cutBox(s.x0,s.z0,s.x1,s.z1)
 for(const w of WELLS)if(onSheet(w.x+1,w.z+1)){const b=(u0,v0,u1,v1)=>{const q=wellBox(w,u0,v0,u1,v1);cutBox(q.x0,q.z0,q.x1,q.z1,1)},n=9,h=(V1-V0)/n;b(MIDU-.1,V0,MIDU+.1,V1);for(const [on,a,c] of [[w.up,.3,MIDU-.1],[w.down,MIDU+.1,WELLW-.3]])if(on)for(let i=0;i<=n;i++)b(a,V0+i*h-.05,c,V0+i*h+.05);else b(a,V0,c,V1)}
 // the vault: a thick round shell with bolts and a wheel
 if(!PLAN.doors.some(d=>d.k==='vault')){const [X_,Z_]=PLAN.goal;if(onSheet(X_,Z_)){const [x,y]=P(X_,Z_);g.fillStyle=cr;g.beginPath();for(let i=0;i<20;i++){const a=i/20*6.283-Q,r=(i%2?1.05:1.9)*k;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fill();g.lineWidth=.16*k;g.stroke();g.fillStyle=T;g.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283-Q,r=(i%2?.38:.9)*k;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}}
 else if(onSheet(MAP.vault.x,MAP.vault.z-4)){const [x,y]=P(MAP.vault.cx??MAP.vault.x,MAP.vault.cz??MAP.vault.z-4),R=(MAP.vault.r||3.05)*k;g.fillStyle=cr;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.fillStyle=T;g.lineWidth=.62*k;g.beginPath();g.arc(x,y,R,0,7);g.stroke();g.fillStyle=cr;for(let i=0;i<18;i++){const a=i/18*6.283+.1;g.beginPath();g.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,.14*k,0,7);g.fill()}g.lineWidth=4;for(const r of [2.2,2.02]){g.beginPath();g.arc(x,y,r*k,0,7);g.stroke()}g.lineWidth=.2*k;g.beginPath();g.arc(x,y,.7*k,0,7);g.stroke();for(let i=0;i<8;i++){const a=i/8*6.283;g.lineWidth=.17*k;g.beginPath();g.moveTo(x+Math.cos(a)*.2*k,y+Math.sin(a)*.2*k);g.lineTo(x+Math.cos(a)*1.45*k,y+Math.sin(a)*1.45*k);g.stroke()}g.fillStyle=T;g.beginPath();g.arc(x,y,.36*k,0,7);g.fill();g.fillStyle=cr;g.beginPath();g.arc(x,y,.13*k,0,7);g.fill();g.fillStyle=T}
 // everything that stands in the rooms, each with its own sign
 const van=(x,z,flip)=>{const s=flip?-1:1,b=(a,b,c,d)=>cutBox(Math.min(x+s*a,x+s*c),z+b,Math.max(x+s*a,x+s*c),z+d);b(-2.7,-1.1,1.3,1.1);b(1.42,-.95,2.7,.95);g.fillStyle=cr;b(1.75,-.72,2.2,.72);g.fillStyle=T;for(const u of [-1.7,2.05])for(const v of [-1.2,1.2])b(u-.4,v-.12,u+.4,v+.12)}
 for(const t of THINGS){if(plain||t.small||t.y||t.n==='post'||t.z<-14||!onSheet(t.x,t.z))continue;const b=boxOf(t.n,t.x,t.z,t.q),X=t.x,Z=t.z,v=[[0,1],[1,0],[0,-1],[-1,0]][((Math.round(t.q)%4)+4)%4],u=[v[1],-v[0]],R=(a,b,c,d,w)=>{const p=[X+u[0]*a+v[0]*b,Z+u[1]*a+v[1]*b],q=[X+u[0]*c+v[0]*d,Z+u[1]*c+v[1]*d];cutBox(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),w)},[w,d]=FOOT[t.n],inn=f=>{g.fillStyle=cr;f();g.fillStyle=T}
  if(t.n==='plant'){const [a,b]=P(X,Z);g.beginPath();for(let i=0;i<14;i++){const q=i/14*6.283,r=(i%2?.18:.38)*k;g.lineTo(a+Math.cos(q)*r,b+Math.sin(q)*r)}g.fill()}
  else if(t.n==='chair'||t.n==='stool')R(-.21,-.2,.21,.2)
  else if(['column','stanchion','coats','bin','cooler','tank'].includes(t.n)){dot(X,Z,w/2);if(w>.6)inn(()=>dot(X,Z,w/2-.12))}
  else if(t.n==='car')van(X,Z,t.q===3)
  else if(t.n==='counter'){R(-1,-.12,1,.3);R(-.06,-.75,.06,.3);inn(()=>R(-.92,.02,.92,.18,1))}
  else if(t.n==='shelf'||t.n==='boxes'||t.n==='sorter'||t.n==='bookcase'||t.n==='locker'){R(-w/2,-d/2,w/2,d/2);inn(()=>{for(let i=0;i<3;i++)R(-w/2+.08+i*(w-.08)/3,-d/2+.1,-w/2+(i+1)*(w-.08)/3,d/2-.1,1)})}
  else if(t.n==='stall'){for(const a of [-w/2,w/2])R(a-.04,-d/2,a+.04,d/2);R(-.2,-d/2+.05,.2,-d/2+.25);dot(X-v[0]*.32,Z-v[1]*.32,.22);inn(()=>dot(X-v[0]*.32,Z-v[1]*.32,.12))}
  else if(t.n==='ladder'){for(let i=0;i<5;i++)R(-.3,-.8+i*.36,.3,-.68+i*.36);R(-.36,-.9,-.28,.9);R(.28,-.9,.36,.9)}
  else if(t.n==='monitors'){R(-w/2,-d/2,w/2,d/2);inn(()=>{for(let i=0;i<3;i++)R(-1.15+i*.8,-.32,-.55+i*.8,.12,1)})}
  else if(t.n==='sofa'){R(-w/2,-d/2,w/2,d/2);inn(()=>{for(const s of [0,1])R(-w/2+.16+s*(w/2-.12),-d/2+.26,-.03+s*(w/2-.13),d/2-.06,1)})}
  else if(t.n==='boiler'){dot(X-.35,Z,.72);R(0,-.4,1,.4);inn(()=>{dot(X-.35,Z,.5)});dot(X-.35,Z,.2)}
  else if(t.n==='crates'||t.n==='crate'||t.n==='mailsack'){R(-w/2,-d/2,w/2,d/2);g.strokeStyle=cr;line([[b.x0+.1,b.z0+.1],[b.x1-.1,b.z1-.1]],3.4);line([[b.x1-.1,b.z0+.1],[b.x0+.1,b.z1-.1]],3.4);g.strokeStyle=T}
  else R(-w/2,-d/2,w/2,d/2)}
 const more={van:back=>{if(SHEET.f)return;if(GETAWAY!=='truck'){rideOnSheet(g,P,k);return}if(!back){van(PLAN.truck[0],MAP.h+2.95,true);return}const [a,b]=P(...PLAN.backTruck);g.save();g.translate(a,b);g.rotate(Q);g.translate(-a,-b);van(PLAN.backTruck[0],PLAN.backTruck[1],true);g.restore()}}
 // worn ink: small bites out of every dark edge
 const d=g.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0,n=c.width*c.height/124;i<n;i++){const x=rnd()*c.width|0,y=rnd()*c.height|0,o=(y*c.width+x)*4;if(a[o]<90){const n=rnd()<.2?2:1;for(let u=0;u<n;u++)for(let v=0;v<n;v++){const w=o+(v*c.width+u)*4;a[w]=205;a[w+1]=188;a[w+2]=150}}else if(rnd()<.4){a[o]-=34;a[o+1]-=36;a[o+2]-=34}}g.putImageData(d,0,0);g.fillStyle=cr;{const e=Math.ceil(k);g.fillRect(0,0,c.width,e);g.fillRect(0,c.height-e,c.width,e)}g.fillStyle=T // the bare paper round the strip is its edge drawn out
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.more=more;return t}
