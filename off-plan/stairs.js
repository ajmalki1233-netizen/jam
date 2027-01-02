'use strict'
// Stairwells. Each floor has its own copy of the well: up on the left half, down on the right, one landing between. Who crosses the middle of the landing is
// moved to the other floor's copy, where everything looks the same, so nobody sees it happen
const WELLS=[];(MAP.wells||[]).forEach(w=>w.at.forEach((p,l)=>WELLS.push({...p,l,w,dir:w.dir,up:l<w.at.length-1,down:l>0,x1:p.x+WELLW,z1:p.z+WELLD})))
const V0=1.4,V1=4.1,MIDU=WELLW/2,wellAt=(x,z)=>{for(const w of WELLS)if(x>=w.x&&x<w.x1&&z>=w.z&&z<w.z1)return w;return null},wellUV=(w,x,z)=>[x-w.x,w.dir>0?z-w.z:w.z1-z],wellXZ=(w,u,v)=>[w.x+u,w.dir>0?w.z+v:w.z1-v],wellBox=(w,u0,v0,u1,v1)=>{const [a,b]=wellXZ(w,u0,v0),[c,d]=wellXZ(w,u1,v1);return{x0:Math.min(a,c),x1:Math.max(a,c),z0:Math.min(b,d),z1:Math.max(b,d)}}
// how high the steps are under a point
const rise=(x,z)=>{if(!WELLS.length)return 0;const w=wellAt(x,z);if(!w)return 0;const [u,v]=wellUV(w,x,z);return(u<MIDU?1:-1)*STOREY/2*Math.min(1,Math.max(0,(v-V0)/(V1-V0)))}
// p has just moved from ox: over the middle of the landing means one floor up or down
function crossFloor(p,ox){if(!WELLS.length)return null;const w=wellAt(p.x,p.z);if(!w)return null;const [u,v]=wellUV(w,p.x,p.z);if(v<V1-.1||ox-w.x<MIDU===u<MIDU)return null;const t=w.w.at[w.l+(u<MIDU?-1:1)];if(!t)return null;const d={x:t.x-w.x,z:t.z-w.z,y:u<MIDU?STOREY:-STOREY};p.x+=d.x;p.z+=d.z;return d}
// what blocks the way: the wall between the two flights, the closed cupboard under the lowest one, the rail before the top one. bars are for finding the way only
const wellSolids=[],wellRails=[],wellBars=[];for(const w of WELLS){wellSolids.push(wellBox(w,MIDU-.08,V0,MIDU+.08,V1));if(!w.up)wellRails.push(wellBox(w,0,V0,MIDU,V1)),wellBars.push(wellBox(w,0,V1,MIDU,WELLD));if(!w.down)wellSolids.push(wellBox(w,MIDU,V0,WELLW,V1)),wellBars.push(wellBox(w,MIDU,V1,WELLW,WELLD));wellBars.push(wellBox(w,MIDU-.05,V1,MIDU+.05,WELLD))}
const floorOf=(x,z)=>{const A=MAP.areas;if(!A||A.length<2)return 0;for(let i=1;i<A.length;i++)if(x>A[i].x0&&x<A[i].x1&&z>A[i].z0&&z<A[i].z1)return i;return 0},leap=(a,b)=>WELLS.length>0&&floorOf(a[0],a[1])!==floorOf(b[0],b[1])
// the landings, one entry each way: from a on one floor to b on the next
const LINKS=[];for(const w of WELLS)if(w.up){const t=WELLS.find(q=>q.w===w.w&&q.l===w.l+1),a=wellXZ(w,1.05,4.8),b=wellXZ(t,2.15,4.8);LINKS.push({a,b,up:true},{a:b,b:a,up:false})}for(const l of LINKS)l.fa=floorOf(...l.a),l.fb=floorOf(...l.b)
// how far it is to a place, walls not counted but floors are
function guess(tx,tz){if(!WELLS.length)return(x,z)=>Math.hypot(x-tx,z-tz);const ft=floorOf(tx,tz),D=LINKS.map(l=>l.fb===ft?Math.hypot(l.b[0]-tx,l.b[1]-tz)+6:1e9);for(let k=0;k<4;k++)LINKS.forEach((l,i)=>LINKS.forEach((m,j)=>{if(m.fa===l.fb)D[i]=Math.min(D[i],Math.hypot(l.b[0]-m.a[0],l.b[1]-m.a[1])+6+D[j])}));return(x,z)=>{const f=floorOf(x,z);if(f===ft)return Math.hypot(x-tx,z-tz);let m=1e9;LINKS.forEach((l,i)=>{if(l.fa===f)m=Math.min(m,Math.hypot(l.a[0]-x,l.a[1]-z)+D[i])});return m}}
const farTo=(a,b)=>WELLS.length&&floorOf(a.x,a.z)!==floorOf(b.x,b.z)?guess(b.x,b.z)(a.x,a.z):Math.hypot(a.x-b.x,a.z-b.z)
// a step of a route that lies on the next floor, as it looks from this one
const hereOf=(q,x,z)=>{if(!WELLS.length||!leap([x,z],q))return q;const w=wellAt(x,z),t=w&&wellAt(q[0],q[1]);return t&&t.w===w.w?[q[0]-t.x+w.x,q[1]-t.z+w.z]:q}
// after a body has moved: over to the other floor if it has to, and up to the height of the step it is on
const settle=(p,ox)=>{if(!WELLS.length)return null;const d=crossFloor(p,ox);p.y=rise(p.x,p.z);return d}
// the stairs themselves; add takes the two lamps
function raiseWells(add){for(const w of WELLS){const f=new Faces,I=(x,z)=>{const o=roomAt(x,z);return!o||isOut(o)?.3:.15},cx=w.x+MIDU,cz=(w.z+w.z1)/2,L=I(w.x-.4,cz),R=WELLW-I(w.x1+.4,cz),B=WELLD-I(cx,w.dir>0?w.z1+.4:w.z-.4),A=I(cx,w.dir>0?w.z-.4:w.z1+.4),D_=w.dir
  const P=(u,y,v)=>{const [x,z]=wellXZ(w,u,v);return[x,y,z]},box=(k,u0,y0,v0,u1,y1,v1)=>{const b=wellBox(w,u0,v0,u1,v1);f.box(k,b.x0,y0,b.z0,b.x1,y1,b.z1)},quad=(k,a,b,c,d,n)=>f.quad(k,P(...a),P(...b),P(...c),P(...d),[n[0],n[1],n[2]*D_])
  // a flight from y at V0 to y+h at V1, u0 to u1
  const flight=(u0,u1,y,h)=>{const n=10,t=(V1-V0)/n;for(let i=0;i<n;i++){const up=h>0,v=V0+i*t,top=up?y+(i+1)*h/n:y+i*h/n;box('stone',u0,top-.045,v-(up?.02:0),u1,top,v+t+(up?0:.02));box('trim',u0,top-Math.abs(h)/n-.01,up?v:v+t-.03,u1,top-.045,up?v+.03:v+t)}const e=.24;quad('plaster',[u0,y-e,V0],[u1,y-e,V0],[u1,y+h-e,V1],[u0,y+h-e,V1],[0,-1,0]);for(const [u,s] of [[Math.abs(u0-MIDU)<.2?u0:u1,Math.abs(u0-MIDU)<.2?1:-1]]){const a=u+s*.05,b=u+s*.10,r=y+.92;for(const [k,o] of [['wood',0]]){quad(k,[a,r+.05,V0],[b,r+.05,V0],[b,r+.05+h,V1],[a,r+.05+h,V1],[0,1,0]);quad(k,[b,r,V0],[b,r+.05,V0],[b,r+.05+h,V1],[b,r+h,V1],[s,0,0]);quad(k,[a,r,V0],[b,r,V0],[b,r+h,V1],[a,r+h,V1],[0,-1,0])}}}
  const land=y=>{box('stone',L,y-.18,V1,R,y,B)},strip=y=>{quad('stone',[L,y,A],[R,y,A],[R,y,V0],[L,y,V0],[0,1,0]);if(y>1)quad('ceil',[L,y-.22,A],[R,y-.22,A],[R,y-.22,V0],[L,y-.22,V0],[0,-1,0]),quad('trim',[L,y-.22,V0],[MIDU,y-.22,V0],[MIDU,y,V0],[L,y,V0],[0,0,1])},S=STOREY,h=S/2,m0=MIDU-.08,m1=MIDU+.08,lo=w.down?-S:0,hi=w.up?S+3.5:3.5
  strip(0);if(w.up){flight(L,m0,0,h);land(h);flight(m1,R,S,-h);strip(S)}if(w.down){flight(m1,R,0,-h);land(-h);flight(L,m0,-S,h);strip(-S+.004)} // just over what else lies at that depth
  box('plaster',m0,lo,V0,m1,hi,V1);box('dado',m0-.004,0,V0-.004,m1+.004,1.1,V0+.02)
  if(!w.down)quad('plaster',[m1,0,V0+.02],[R,0,V0+.02],[R,S-.2,V0+.02],[m1,S-.2,V0+.02],[0,0,-1])
  if(!w.up){box('wood',L,1.0,V0+.02,m0,1.06,V0+.09);for(let u=L+.08;u<m0-.03;u+=.13)box('gold',u,0,V0+.04,u+.022,1.0,V0+.062)}
  // panelling that climbs with the steps: skirting, panel, rail
  const e=.006,climb=(u,n,v0,y0,v1,y1)=>{const x=u+n*e;for(const [k,a,b,o] of [['black',0,.14,.012],['dado',.14,.98,0],['gold',.98,1.05,.02]]){const X=x+n*o;quad(k,[X,y0+a,v0],[X,y1+a,v1],[X,y1+b,v1],[X,y0+b,v0],[n,0,0]);if(o)quad(k,[x,y0+b,v0],[x,y1+b,v1],[X,y1+b,v1],[X,y0+b,v0],[0,1,0])}},back=(u0,u1,y)=>{for(const [k,a,b,o] of [['black',0,.14,.012],['dado',.14,.98,0],['gold',.98,1.05,.02]])quad(k,[u0,y+a,B-e-o],[u1,y+a,B-e-o],[u1,y+b,B-e-o],[u0,y+b,B-e-o],[0,0,-1])}
  const run=(y,up)=>{const k=up?h:-h,u=up?L:R,n=up?1:-1;climb(u,n,V0,y,V1,y+k);climb(up?m0:m1,-n,V0,y,V1,y+k)}
  climb(L,1,A,0,V0,0);climb(R,-1,A,0,V0,0);if(w.up){run(0,true);climb(L,1,V1,h,B,h);climb(R,-1,V1,h,B,h);back(L,R,h);climb(m1,1,V0,S,V1,h);climb(R,-1,V0,S,V1,h)}if(w.down){run(0,false);climb(L,1,V1,-h,B,-h);climb(R,-1,V1,-h,B,-h);back(L,R,-h);climb(m0,-1,V0,-S,V1,-h);climb(L,1,V0,-S,V1,-h)}
  quad('ceil',[L,hi,A],[R,hi,A],[R,hi,B],[L,hi,B],[0,-1,0])
  for(const [y0,y1] of [[lo,0],[TOPS,hi]])if(y1>y0+.01){quad('plaster',[L,y0,A],[L,y0,B],[L,y1,B],[L,y1,A],[1,0,0]);quad('plaster',[R,y0,A],[R,y0,B],[R,y1,B],[R,y1,A],[-1,0,0]);quad('plaster',[L,y0,B],[R,y0,B],[R,y1,B],[L,y1,B],[0,0,-1]);quad('plaster',[L,y0,A],[R,y0,A],[R,y1,A],[L,y1,A],[0,0,1])}
  ROOM[w.id].add(f.mesh());const lamp=(u,v,y,room)=>{const [x,z]=wellXZ(w,u,v),m=stand('lampshade',x,z,0,1.2,y);layer(m,2);add({pos:V(x,y,z),dir:V(0,-1,0),angle:1.25,reach:8,near:.2,night:true,room:w.id,m,drop:3.1})};lamp(MIDU,.8,2.75);if(w.up)lamp(.95,4.75,h+3.15);if(w.down)lamp(2.25,4.75,-h+3.15)}}
