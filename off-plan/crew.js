'use strict'
// Partners with their eyes open: the best loot first, small things after it, another look whenever a door opens, and on a quiet job nobody gets to see them. Loaded after helpers.js
const sneaks=a=>!heist.loud&&!heist.base&&(a.order==='loot'||a.order==='truck'||a.order==='take')
const lootRank=(a,p,at)=>(p.m?p.sack.worth:WORTH[p.n])*(p.m?1.2:1)-farTo(a.at,at)*260
// a lock gave way or the vault stands open: whatever he had given up on may be in reach now, and something better too
function newDoors(a){const k=DOORS.reduce((n,d)=>n+(d.key?1:0),0)*2+(vault.open>.5?1:0);if(a.doors===k)return;const first=a.doors===undefined;a.doors=k;if(first)return;a.skip.clear();if(!a.packing&&!a.bags){a.goalOf=null;a.small=null}}
// ---- registers, open safes, luggage and chips: nothing that has to be cracked
function smallLoot(){const l=[];for(const r of TILLS)if(r.left)l.push({of:r,x:r.at.x+r.n.x*.62,z:r.at.z+r.n.z*.62,look:r.at,y:1.02,worth:()=>r.left,take(){r.shut.visible=false;r.open.visible=true;for(const q of r.items||[])HEIST.remove(q.g);r.items=[];r.left=0;refresh(r.room)}})
 for(const s of SAFES)if(s.done&&s.loot.length)l.push({of:s,x:s.in.x+s.n.x*.75,z:s.in.z+s.n.z*.75,look:s.in,y:.62,worth:()=>s.loot.reduce((a,q)=>a+q.worth,0),take(){for(const q of s.loot)HEIST.remove(q.g);s.loot=[];s.item=null}})
 for(const c of TRAYS)if(c.items?.length)l.push({of:c,x:c.t.x,z:c.t.z,look:V(c.t.x,.8,c.t.z),y:.8,worth:()=>c.items.reduce((a,q)=>a+q.worth,0),take(){for(const q of c.items)HEIST.remove(q.g);c.items=[]}});return l}
function nextSmall(a){if(roomLeft()<100)return null;const busy=mates.find(m=>m!==a&&m.small)?.small.of,l=smallLoot().filter(q=>!a.skip.has(q.of)&&q.of!==busy&&!(heist.game&&far2(q.look,thief.at)<1.6));l.sort((p,q)=>q.worth()-farTo(a.at,q)*30-(p.worth()-farTo(a.at,p)*30));const q=l[0];if(q){a.route=null;a.noWay=0;a.smallT=0}return q||null}
function smallWork(a,dt){const q=a.small,s=standAt(q.x,q.z),w=q.worth(),drop=skip=>{if(skip)a.skip.add(q.of);a.small=null;a.bend_=0;a.route=null};if(!w||!s||w>roomLeft()){drop(true);return}
 if(Math.hypot(s[0]-a.at.x,s[1]-a.at.z)>.45&&!(far2(q.look,a.at)<1.1&&a.stuck>.4)){go_(a,s,heist.loud?3.2:1.9,dt);if(a.noWay>0)drop(true);return}
 still_(a,dt);face(a,q.look,9,dt);a.bend_=.34;const n=a.smallT;if((a.smallT+=dt)<2.4){if(Math.floor(n/.6)!==Math.floor(a.smallT/.6))sfx('cash',a.at,.5);return}
 q.take();const k=a.sacks[0];if(k?.small){k.worth+=w;k.weight+=1;k.full=Math.min(.6,k.full+.08);k.small++}else a.sacks.push({worth:w,marked:0,weight:2,full:.18,small:1});a.bags=a.sacks.length;sfx('bag',a.at,.7);pop('+'+money(w),V(q.look.x,1.5,q.look.z));crewCards();drop()}
// ---- on a quiet job. What every guard sees is drawn on the map twice a second; the way round it is chosen in way() (folks.js)
let seenT=0;function watchMap(dt){if((seenT-=dt)>0)return;seenT=.2;if(heist.base||heist.loud||!mates.some(a=>able(a)&&sneaks(a)))return;nav.seen.fill(0);const d=V(),e=V();for(const g of folks){if(!armed(g)||!awake(g)||g.gone)continue;e.set(g.at.x,g.at.y+1.5,g.at.z);for(let i=-9;i<=9;i++){const a=g.yaw+i*.092;d.set(Math.sin(a),0,Math.cos(a));const far=Math.min(13,cast(e,d,13,true,true).d);for(let r=.5;r<far;r+=.24){const x=e.x+d.x*r,z=e.z+d.z*r;if(x>GX&&z>GZ&&x<GX+GW*CELL&&z<GZ+GH*CELL)nav.seen[cellOf(x,z)]=1}}}
 // the one on his way looks again when somebody has turned towards it
 for(const a of mates)if(sneaks(a)&&a.route&&!a.packing&&a.route.slice(a.step,a.step+4).some(p=>nav.seen[cellOf(...p)])&&!nav.seen[cellOf(a.at.x,a.at.z)])a.route=null}
// somebody is close: behind him he is put to sleep, in front of him our man ducks away and waits. True while that goes on
// the nearest ground nobody looks at
function outOfView(a){let b=null,bd=1e9;const c=cellOf(a.at.x,a.at.z);for(let j=-16;j<=16;j++)for(let i=-16;i<=16;i++){const n=c+j*GW+i;if(n<0||n>=GW*GH||!cost[n]||nav.seen[n]||nav.lock[n]>mateKey())continue;const p=spot(n),d=Math.hypot(p[0]-a.at.x,p[1]-a.at.z)*cost[n];if(d<bd&&clearLine(V(a.at.x,a.at.y+.9,a.at.z),V(p[0],a.at.y+.9,p[1]),true)){bd=d;b=p}}return b}
function hushed(a,dt){if(heist.loud||a.packing||a.toss||a.grab)return false;
 // in somebody's view: out of it, at once and low
 if(a.hide||nav.seen[cellOf(a.at.x,a.at.z)]){if(!a.hide){a.hide=outOfView(a);a.hideT=0;a.route=null}a.hideT+=dt;const h=a.hide;if(h&&a.hideT<2.5&&Math.hypot(h[0]-a.at.x,h[1]-a.at.z)>.3&&!folks.some(q=>prey(q)&&far2(q.at,a.at)<1.35)){a.lowGoal=1;go_(a,h,3.4,dt);return true}a.hide=null}
 let g=null,d=6.5;for(const q of folks){if(!prey(q)||Math.abs(q.at.y-a.at.y)>1)continue;const r=far2(q.at,a.at);if(r<d&&clearLine(V(a.at.x,a.at.y+1.2,a.at.z),V(q.at.x,q.at.y+1.4,q.at.z),true)){d=r;g=q}}if(!g){a.hushT=Math.max(0,(a.hushT||0)-dt);return false}
 const front=Math.abs(angleTo(yawOf(a.at.x-g.at.x,a.at.z-g.at.z),g.yaw)),near_=g.state==='seek'||g.see>.3;a.lowGoal=1;if(d<1.35&&(front>1.2||near_)){a.b.m.low=near(a.b.m.low,0,6,dt);if(a.bags<2){grab(g,a);return true}}
 if(a.bags<2&&(front>1.25||near_&&d<3)){go_(a,[g.at.x-Math.sin(g.yaw)*(near_?0:.7),g.at.z-Math.cos(g.yaw)*(near_?0:.7)],d<2.5?2.4:1.9,dt);return true}
 if(!nav.seen[cellOf(a.at.x,a.at.z)]&&d>3){/* safe here: wait until the way is clear, then on */if((a.hushT=(a.hushT||0)+dt)>12)return false;still_(a,dt);return true}if((a.hushT=(a.hushT||0)+dt)>12)return false;still_(a,dt);face(a,g.at,5,dt);if(d<4.5){const x=a.at.x,z=a.at.z;a.at.x-=Math.sin(a.yaw)*1.1*dt;a.at.z-=Math.cos(a.yaw)*1.1*dt;push(a.at,.26);if(Math.hypot(a.at.x-x,a.at.z-z)>.9*dt)a.v=1.1}return true}
