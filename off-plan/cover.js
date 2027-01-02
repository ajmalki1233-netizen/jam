'use strict'
// Cover. Space: back against the nearest wall, desk or crate, or round the corner he stands at. Fire without aiming: only the gun goes over the top or round the edge, he stays safe and the shots go wide.
// Right mouse: up, or out past the edge, exposed and accurate, and back in when it is let go. The eye stays wide. Loaded after rules.js
const RAYS=[...Array(12)].map((_,i)=>V(Math.sin(i*Math.PI/6),0,Math.cos(i*Math.PI/6))),COVERGAP=.31
// the nearest thing to hide behind: where, which way it faces, and whether it is higher than he is
function findCover(t,far=1.25){let b=null,bd=far;for(const d of RAYS){const k=cast(V(t.at.x,t.at.y+.55,t.at.z),d,bd);if(k.n&&Math.abs(k.n.y)<.3&&k.d<bd){bd=k.d;b={n:k.n.clone().setY(0).normalize(),d}}}if(!b)return null
 const p=V(t.at.x,0,t.at.z).addScaledVector(b.d,bd),h=cast(V(p.x+b.n.x*.3,t.at.y+1.35,p.z+b.n.z*.3),b.n.clone().negate(),.6);return{n:b.n,p,tall:!!h.n,out:0,side:0,edge:9,t:0,pop:0,blind:0}}
// how far along the wall it ends, to the left (-1) or right (1) of the way it faces
function edgeOf(t,c,s){const y=t.at.y+(c.tall?1.25:.55);for(let k=.08;k<1.5;k+=.09){const x=t.at.x+c.n.z*s*k,z=t.at.z-c.n.x*s*k,h=cast(V(x,y,z),c.n.clone().negate(),.85);if(!h.n)return k;if(inside(x,y,z))break}return 9}
function toCover(){const t=thief,c=t.cover;if(t.dead||t.grab||t.drag||heist.game||heist.base)return
 if(c){const T=V(c.n.z*c.side,0,-c.n.x*c.side);if(c.tall&&c.edge<.7&&(t.wish?.x||0)*T.x+(t.wish?.z||0)*T.z>.4){/* round the corner */const x=t.at.x+T.x*(c.edge+COVERGAP)-c.n.x*.55,z=t.at.z+T.z*(c.edge+COVERGAP)-c.n.z*.55;if(!blocked(x,z,.24)&&cast(V(x,t.at.y+1.2,z),T.clone().negate(),.9).n){t.cover={n:T,p:V(x,0,z),tall:true,out:0,side:0,edge:9,t:0,pop:0,blind:0,go:{from:t.at.clone(),to:V(x,t.at.y,z),u:0,T:.26}};sfx('step',t.at,.7);return}}leaveCover();return}
 const q=findCover(t);if(!q){tell('Nothing to hide behind here',1.4);return}t.cover=q;t.low=!q.tall;const to=V(q.p.x+q.n.x*COVERGAP,t.at.y,q.p.z+q.n.z*COVERGAP);if(to.distanceTo(t.at)>.05)q.go={from:t.at.clone(),to,u:0,T:.15};sfx('step',t.at,.6)}
function leaveCover(){const t=thief,c=t.cover;t.cover=null;if(c&&!c.tall)t.low=false}
// keeps the wish to move on the line of the wall; pushing away from it for a moment leaves. Aiming moves him out past the edge and back
function coverMove(w,dt){const t=thief,c=t.cover;t.wish=w.clone();if(!c)return w;c.blind=Math.max(0,c.blind-dt)
 if(c.go){const g=c.go;g.u=Math.min(1,g.u+dt/g.T);t.at.x=lerp(g.from.x,g.to.x,ease(g.u));t.at.z=lerp(g.from.z,g.to.z,ease(g.u));if(g.u>=1)c.go=null;return w.set(0,0,0)}
 const aim=t.aiming||t.aimHold>0;if(!c.home&&(c.t-=dt)<0){c.t=.12;const l=edgeOf(t,c,1),r=edgeOf(t,c,-1),f=Math.sin(t.cam)*c.n.z-Math.cos(t.cam)*c.n.x,s=l>1.4&&r>1.4?0:l>1.4?-1:r>1.4?1:Math.abs(f)>.15?Math.sign(f):l<r?1:-1;c.side=s;c.edge=s?s>0?l:r:9}
 if(c.tall&&c.side){if(aim&&!c.home)c.home=t.at.clone();if(c.home){c.pop=clamp(c.pop+(aim?dt/.17:-dt/.15));const k=ease(c.pop)*(c.edge+.33);t.at.x=c.home.x+c.n.z*c.side*k;t.at.z=c.home.z-c.n.x*c.side*k;if(!aim&&!c.pop)c.home=null;return w.set(0,0,0)}}
 const out=w.x*c.n.x+w.z*c.n.z;if(out>.6){if((c.out+=dt)>.16){leaveCover();return w}}else c.out=0;w.x-=out*c.n.x;w.z-=out*c.n.z
 // he stops at the end of the wall instead of sliding out into the open
 if(c.side&&c.edge<.30){const a=(w.x*c.n.z-w.z*c.n.x)*c.side;if(a>0){w.x-=c.n.z*c.side*a;w.z+=c.n.x*c.side*a}}
 const k=cast(V(t.at.x,t.at.y+(c.tall?1.2:.55),t.at.z),c.n.clone().negate(),.85);if(!k.n){if(!aim&&Math.hypot(w.x,w.z)>.1&&(c.off=(c.off||0)+dt)>.12)leaveCover()}else{c.off=0;const pull=(k.d-COVERGAP)*7;w.x-=c.n.x*pull;w.z-=c.n.z*pull}return w}
const covered=()=>!!thief.cover&&thief.aim<.25
// a shot from the other side of what he hides behind does not reach him
const shielded=from=>{const c=thief.cover;return covered()&&!c.go&&(from.x-thief.at.x)*c.n.x+(from.z-thief.at.z)*c.n.z<.1}
// ---- blind: where the gun is, and along which line. The eye says where to, the hand says how well
const canBlind=()=>{const c=thief.cover;return!!c&&!thief.aiming&&!c.go&&!c.home&&(!c.tall||!!c.side)}
function blindFrom(){const t=thief,c=t.cover;return c.tall?V(t.at.x+c.n.z*c.side*(c.edge+.20),t.at.y+1.38,t.at.z-c.n.x*c.side*(c.edge+.20)):V(t.at.x-c.n.x*.25,t.at.y+1.22,t.at.z-c.n.z*.25)}
function blindAim(from){const o=camera.position,d=V(0,0,-1).applyQuaternion(camera.quaternion),h=cast(o.clone().addScaledVector(d,camDist+.5),d,40,false,true);return o.clone().addScaledVector(d,camDist+.5+Math.max(3,h.d)).sub(from).normalize()}
function coverPose(b,dt){const t=thief,c=t.cover,P=b.p;t.blindK=near(t.blindK||0,c&&c.blind>0?1:0,c&&c.blind>0?30:9,dt);if(t.blindK<.02||!t.blindD)return;const k=t.blindK,d=t.blindD.clone().applyAxisAngle(UP,-t.yaw),low=!c||!c.tall,s=c?.side||1,H=P.hip.y
 // over the head for a desk, round the edge for a wall; he ducks away from it
 const g=b.gun,at=low?V(-.16,H+.72,-.20).addScaledVector(d,.14):V(s>0?.34:-.46,H+.50,.02).addScaledVector(d,.20),M=mixPose(g.hold,gunAt(at,d,V(0,1,0)),k),W=M.clone().multiply(RIGHT),h={at:V(),way:V(),back:V()};h.at.setFromMatrixPosition(W);h.way.set(0,0,1).transformDirection(W);h.back.set(0,1,0).transformDirection(W);g.hold.copy(M)
 P.hand[-1]={...P.hand[-1],at:h.at,way:h.way,back:h.back,mix:Math.max(k,P.hand[-1].mix??0),pole:low?V(-.9,.1,.5):V(-.5,-.7,.4),reach:.3,in:true};if(P.hand[1].mix)P.hand[1]={...P.hand[1],mix:P.hand[1].mix*(1-k)};P.bend+=(low?.10:.05)*k;P.lookYaw-=.35*s*k;P.lookPitch+=(low?.16:.05)*k;P.side+=(low?0:-.10*s)*k}
// the eye in cover: wide, over the shoulder that points to the open side, and high enough to see over a desk
const COVEREYE={k:0,s:1};function coverEye(dt,snap){const t=thief,c=t.cover;COVEREYE.k=snap?0:near(COVEREYE.k,c?1:0,c?9:6,dt);let s=1;if(c&&c.side){const a=(c.n.z*-Math.cos(t.cam)+-c.n.x*Math.sin(t.cam))*c.side;s=a<-.15?-1:1}COVEREYE.s=snap?1:near(COVEREYE.s,s,7,dt);return COVEREYE}
