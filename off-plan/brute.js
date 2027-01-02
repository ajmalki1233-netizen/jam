'use strict'
// The Bull's own trade beyond the charge (brawn.js). Bruiser: he roars, people go down like skittles. Hauler: a body across his shoulders, bags that floor people, paper armour, and a run nobody stops
const brute={chain:[],lift:0,shut:0}
// the end of a charge: whoever has no gun lies down, whoever has one cannot look for three seconds
function bellow(){const t=thief;gesture('shout_');sfx('roar',t.at,1);hear(t.at,20);t.shake=2;let n=0;for(const g of folks){if(!awake(g)||g.gone||g.state==='held'||far2(g.at,t.at)>9||Math.abs(g.at.y-t.at.y)>1||!clearLine(chestOf(),V(g.at.x,g.at.y+1.3,g.at.z),true))continue;n++;if(armed(g)){g.blind=Math.max(g.blind||0,3);g.b.m.sore=.6;g.v=0}else lieDown(g)}return n}
// whoever he knocks over takes the next one along
function skittle(g,n){if(perk('sk_skittles'))brute.chain.push({g,n:n.clone(),t:0})}
function chainFrame(dt){for(let i=brute.chain.length;i--;){const c=brute.chain[i];if((c.t+=dt)>(c.thrown?1.5:.9)){brute.chain.splice(i,1);continue}const X=c.g.b.limp?.X;if(!X||c.t<.06)continue;for(const o of folks){if(o===c.g||!awake(o)||o.gone||o.state==='held'||Math.abs(o.at.y-c.g.at.y)>.8)continue;if(Math.min(...[0,4,5].map(k=>Math.hypot(X[k].x-o.at.x,X[k].z-o.at.z)))<.62){floor_(o,c.n,1.1,{n:1});break}}}}
// ---- across both shoulders, the way a fireman carries somebody: one hand on a thigh, the other on an arm. The body stays a loose body, only hips and shoulders are held
const LIFTED=()=>!!thief.drag&&perk('sk_hauler')>0
function liftHands(dt){const t=thief,P=t.b.p,l=t.drag.b.limp,c=Math.cos(t.yaw),s=Math.sin(t.yaw),k=t.dragK=Math.min(1,(t.dragK||0)+dt/.95),up=ease(clamp((k-.25)/.75)),dip=Math.sin(Math.PI*clamp(k/.85)),W=(x,y,z)=>V(t.at.x+c*x+s*z,t.at.y+y,t.at.z-s*x+c*z),big=.02;l.still=0
 if(!t.dragK||!brute.from||brute.body!==t.drag){brute.body=t.drag;brute.from=[0,1,2,3].map(i=>l.X[i].clone())}
 P.hip.y-=.38*dip;P.bend+=.75*dip+.20*up;P.lookPitch-=.14*up;P.hip.z-=.10*dip;for(const q of [1,-1])P.foot[q].x+=q*.05
 const y=P.hip.y+.60,z=-.155,to=[[.27,y+big,z+.085],[.27,y+big,z-.085],[-.25,y+.01,z+.155],[-.25,y+.01,z-.155]];l.pull=to.map((p,i)=>({i,to:brute.from[i].clone().lerp(W(...p),up).add(V(0,.10*Math.sin(Math.PI*up),0))}))
 if(up>.7)l.pull.push({i:8,to:W(-.33,y-.17,.22)}) // the arm he holds on to
 const down_={at:lp=>V(lp*.20,.62,.36)};for(const q of [1,-1]){const held=q>0?V(.35,y-.03,.03):V(-.36,y-.20,.20),low=down_.at(q);P.hand[q]={at:low.lerp(held,up),way:q>0?V(-.1,.6,.35).lerp(V(-.25,.25,-.9),up):V(.15,.55+.3*up,.35-.3*up),back:q>0?V(.8,-.1,.4).lerp(V(.5,.75,.35),up):V(-.8,-.1,.4),pole:V(q*.9,-.75,.25),reach:.1,mix:ease(clamp(k*3))};P.curl[q]=[.85,.9,.4]}}
// G with somebody on his shoulders: he throws him
function throwBody(){const t=thief,g=t.drag;if(!g||!LIFTED()||t.dragK<1)return false;const l=g.b.limp,f=V(Math.sin(t.cam),0,Math.cos(t.cam));t.yaw=t.cam;letGo();gesture('toss_');for(const p of l.P){p.v.copy(f).multiplyScalar(8.2);p.v.y=3;p.w.set(rnd(-2,2),rnd(-2,2),rnd(-2,2))}l.still=0;l.t=Math.min(l.t,3);g.at.y=t.at.y;sfx('toss',t.at,1);t.shake=1;brute.chain.push({g,n:f,t:0,thrown:1});return true}
// ---- a shot from behind goes into the money: a handful of notes, and a little less in the bag
function paperStops(d){const t=thief;if(!perk('sk_paper')||!t.bags||!d||d.x*Math.sin(t.yaw)+d.z*Math.cos(t.yaw)<.35)return false;const s=t.sacks[t.sacks.length-1];s.worth=Math.round(s.worth*.97/10)*10;t.sting=.25;t.shake=1;for(let i=0;i<9;i++)throwBit(chips,chestOf().addScaledVector(d,-.35).add(V(rnd(-.2,.2),rnd(-.2,.3),rnd(-.2,.2))),V(rnd(-1.4,1.4),rnd(.6,2.4),rnd(-1.4,1.4)),rnd(.05,.09),false,.10);sfx('paper',t.at,1);if(!heist.paperT){heist.paperT=1;tell('The bag took that one',2)}hud();return true}
// ---- loaded and running: nobody stands in the way of that
function freightFrame(){const p=thief;if(!perk('sk_freight')||!p.bags||p.low||p.charge||p.aiming||heist.game||heist.away||p.dead)return;const v=Math.hypot(p.wx||0,p.wz||0);if(v<2.6)return;const n=V(p.wx/v,0,p.wz/v);for(const g of folks)if(awake(g)&&!g.gone&&g.state!=='held'&&Math.abs(g.at.y-p.at.y)<.8){const x=g.at.x-p.at.x,z=g.at.z-p.at.z;if(Math.hypot(x,z)<.74&&x*n.x+z*n.z>.25){floor_(g,n,1.15,{n:1});knack.stop=.04;p.shake=1.3}}}
function bruteFrame(dt){if(brute.chain.length)chainFrame(dt);freightFrame();if(!thief.drag)brute.body=null}
function resetBrute(){brute.chain.length=0;brute.body=null}
