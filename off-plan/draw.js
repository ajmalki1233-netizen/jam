'use strict'
// Gun and mask, out and away: under half a second, and he can shoot before the hand is quite home. From how it is really done: the right hand goes across under the coat (a guard's straight down to the belt),
// closes on the grip, and only then moves, straight to where the gun is held; the left has the mask out of the breast pocket and up to the eyes meanwhile
const DRAWT=.44,SHOULDER={at:[.115,.37,.135],way:[.86,-.28,.10],back:[.10,.30,.95],pole:[-1,-.55,.2],curl:[1.15,1.2,.7]},BELT={at:[-.215,.03,.02],way:[-.05,-.98,.15],back:[-1,.05,.10],pole:[-.6,.2,-1],curl:[1.15,1.2,.7]},NECKAT=[.10,.40,.17],NOSEAT=[.095,.615,.205]
const drawA=V(),drawB=V()
// a hand is led from wherever it is to somewhere else. k: how far
function leadHand(p,s,T,y,k){if(k<=.001)return;/* whoever leans forward has his chest further ahead */const h=p.hand[s],tip=Math.max(0,p.hipPitch+p.bend-.06),at=drawA.set(T.at[0],T.at[1]*Math.cos(tip)+y,T.at[2]+T.at[1]*Math.sin(tip)*.9).clone(),way=V(...T.way),back=V(...T.back);if(h.at&&(h.mix??1)>.5){at.lerpVectors(h.at,at,k);if(h.way){way.lerpVectors(h.way,way,k).normalize();back.lerpVectors(h.back,back,k).normalize()}p.hand[s]={...h,at,way,back,mix:1,pole:h.pole?h.pole.clone().lerp(drawB.set(...T.pole),k):V(...T.pole)}}else p.hand[s]={...h,at,way,back,pole:V(...T.pole),mix:k,reach:.18};for(let i=0;i<3;i++)p.curl[s][i]=lerp(p.curl[s][i],T.curl[i],k)}
// called after move(). gun, mask: what he wants out now
function drawPose(b,dt,gun,mask,belt){const was=b.out_||(b.out_={gun,mask}),p=b.p,H=p.hip.y;if(was.gun!==gun){was.gun=gun;b.gunT={u:0,on:gun}}if(was.mask!==mask){was.mask=mask;b.maskT={u:0,on:mask}}
 const G=b.gunT,M=b.maskT;if(G){G.u+=dt;const u=G.u,k=G.on?ease(clamp(u/.12))*(1-ease(clamp((u-.17)/.17))):ease(clamp(u/.17))*(1-ease(clamp((u-.24)/.20)));leadHand(p,-1,belt?BELT:SHOULDER,H,k);if(!belt){p.twist+=.16*k;p.bend+=.04*k}if(u>DRAWT)b.gunT=null}
 if(M){M.u+=dt;const u=M.u,in_=ease(clamp(u/.09)),off=1-ease(clamp((u-.27)/.15)),e=ease(clamp((u-.09)/.14)),y=M.on?e:1-e;leadHand(p,1,{at:NECKAT.map((v,i)=>lerp(v,NOSEAT[i],y)),way:[-.52,.66,-.38*y],back:[.50,.30,.80],pole:[1,-.6,.1],curl:[.85,.95,.6]},H,in_*off);p.lookPitch+=(M.on?.16:-.10)*Math.sin(clamp(u/.3)*Math.PI);b.maskUp=y;if(u>DRAWT)b.maskT=null}
 if(b.maskM)for(const m of b.maskM){m.visible=M?M.on?M.u>.17:M.u<.13:mask;m.position.y=M?-.02*(1-b.maskUp):0}}
const gunSeen=(b,out)=>b.gunT?b.gunT.on?b.gunT.u>.13:b.gunT.u<.21:out
// worn from the start, seen only when it is up: nobody is dressed anew for it, and his wounds stay
const wearMask=b=>{b.wear('mask');b.maskM=[b.head,b.lowHead].map(g=>g.children[g.children.length-1]);return b}
