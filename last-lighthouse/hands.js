'use strict'
// The keeper's hands: five jointed fingers each, closed round the real shape of whatever is held.
// Everything here is written for a right hand (fingers to -z, palm to -y, thumb to -x) in camera space; the left hand is its mirror image.
const boneLen=[.042,.028,.02],boneFat=[.0145,.0134,.0124],bendMax=[1.35,1.6,.95]
const digits=[[-.036,.004,-.034,.1,1],[-.012,.005,-.04,.03,1.04],[.012,.004,-.038,-.04,1],[.034,.002,-.03,-.13,.86],[-.036,-.01,.03,0,1.12]]
const turnTo=(a,b=0,c=0)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YXZ'))
// A turn whose axes are x = y × z.
const basisTurn=(y,z)=>{const Z=new V3(...z).normalize(),Y=new V3(...y).addScaledVector(Z,-new V3(...y).dot(Z)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new V3().crossVectors(Y,Z),Y,Z))}
const thumbs={wrap:basisTurn([.1,0,1],[.45,.85,-.25]),under:basisTurn([-.8,.6,0],[.75,.35,.5])}
const upright=turnTo(0,0,Math.PI/2),along=turnTo(0,0,Math.PI),flatUp=turnTo(Math.PI,0,0)
// How each thing is held: [grip, size in the hand, turn in the hand, the point of the thing that meets the fingers, how far along the palm, weight].
const grips={
 oilcan:['wrap',.52,turnTo(0,0,Math.PI/2).multiply(turnTo(0,1.2,0)),[0,.14,0],-.03,.7],demijohn:['wrap',.5,upright,[0,.12,0],-.03,.8],cask:['wrap',.52,upright,[0,.15,0],-.03,1],flask:['wrap',.58,upright,[0,.07,0],-.03,.5],
 tin:['wrap',.6,upright,[0,.07,0],-.03,.4],jar:['wrap',.62,upright,[0,.07,0],-.03,.4],tinopen:['wrap',.6,upright,[0,.07,0],-.03,.4],jaropen:['wrap',.62,upright,[0,.07,0],-.03,.4],
 loaf:['wrap',.68,along,[-.05,.058,0],-.024,.3],fish:['wrap',.95,turnTo(0),[.06,.034,0],-.03,.2],cheese:['wrap',.62,turnTo(Math.PI/2),[0,.046,0],-.02,.5],
 mussels:['under',.62,flatUp,[0,0,0],-.02,.3],bowl:['under',.72,flatUp,[0,0,0],-.02,.3],
 gear:['under',.6,flatUp,[0,0,0],-.02,.6],chain:['under',.62,flatUp,[0,0,0],-.02,.8],valve:['under',.6,flatUp,[0,0,0],-.02,.8],plate:['under',.6,flatUp,[0,0,0],-.03,.8],scrap:['under',.62,flatUp,[0,0,0],-.02,.8],
 pipe:['wrap',.8,turnTo(-Math.PI/2),[-.03,.03,.0],-.034,.6],hammer:['wrap',1,upright,[0,0,0],-.036,.3],spanner:['wrap',1,upright,[0,0,0],-.036,.3],spoon:['wrap',.95,basisTurn([-.94,0,-.34],[0,1,0]),[0,-.015,0],-.045,0],
 handlamp:['handle',.8,turnTo(0),[0,0,0],-.05,.6],toolbox:['handle',.62,turnTo(0),[0,.255,0],-.05,1]
}
for(const [hot,raw] of [['loafhot','loaf'],['fishhot','fish'],['cheesehot','cheese']])grips[hot]=grips[raw]
const inHand=id=>id==='herring'?'fish':id
// Points spread over a model's surface, in the hand's space.
function skinPoints(name,q,s){
 const out=[],a=new V3(),b=new V3(),c=new V3(),n=new V3()
 for(const [kind,g] of geometry(name)){
   if(kind==='glow'||name==='loaf'&&kind==='cloth')continue
   const P=g.attributes.position,I=g.index
   for(let i=0;i<I.count;i+=3){
     a.fromBufferAttribute(P,I.getX(i)).multiplyScalar(s).applyQuaternion(q);b.fromBufferAttribute(P,I.getX(i+1)).multiplyScalar(s).applyQuaternion(q).sub(a);c.fromBufferAttribute(P,I.getX(i+2)).multiplyScalar(s).applyQuaternion(q).sub(a)
     const count=Math.ceil(n.crossVectors(b,c).length()/4e-5)
     for(let k=0;k<count;k++){let u=(k*.754877+.31)%1,v=(k*.56984+.17)%1;if(u+v>1){u=1-u;v=1-v}out.push(a.x+b.x*u+c.x*v,a.y+b.y*u+c.y*v,a.z+b.z*u+c.z*v)}
   }
 }
 return out
}
// Slide the thing up to the palm, then close every finger joint by joint until it touches. Worked out once per thing.
const held3={}
function hold(id){
 return held3[id]??=(()=>{
   const [type,s,q,at,along,heft]=grips[id],pts=skinPoints(id,q,s),p=new V3(...at).multiplyScalar(-s).applyQuaternion(q);p.z+=along
   let top=-9;for(let i=0;i<pts.length;i+=3)if(Math.abs(pts[i]+p.x)<.042&&pts[i+2]+p.z>-.056&&pts[i+2]+p.z<.05)top=Math.max(top,pts[i+1])
   p.y=-.024-top
   const thumb=thumbs[type==='under'?'under':'wrap'],local=new V3(),bends=digits.map(([dx,dy,dz,yaw,size],n)=>{
     const back=(n===4?thumb.clone():turnTo(0,yaw)).invert(),near=[]
     for(let i=0;i<pts.length;i+=3){local.set(pts[i]+p.x-dx,pts[i+1]+p.y-dy,pts[i+2]+p.z-dz).applyQuaternion(back).divideScalar(size);if(Math.abs(local.x)<.015&&local.y*local.y+local.z*local.z<.0125)near.push(local.x,local.y,local.z)}
     const bend=n===4?[-.45,.05,.05]:[-.2,.12,.08],hits=from=>{
       let y=0,z=0,a=0
       for(let j=0;j<3;j++){
         a+=bend[j];const uy=-Math.sin(a),uz=-Math.cos(a),L=boneLen[j],R=(boneFat[j]*.93)**2
         if(j>=from)for(let i=0;i<near.length;i+=3){const py=near[i+1]-y,pz=near[i+2]-z,t=Math.max(0,Math.min(L,py*uy+pz*uz)),ey=py-uy*t,ez=pz-uz*t;if(near[i]*near[i]+ey*ey+ez*ez<R)return true}
         y+=uy*L;z+=uz*L
       }
     }
     for(let j=0;j<3;j++)while(bend[j]<bendMax[j]*(n===4&&!j?.6:1)){const was=[...bend];bend[j]+=.04;if(j===1)bend[2]=Math.max(bend[2],bend[1]*.6);if(hits(j)){bend[0]=was[0];bend[1]=was[1];bend[2]=was[2];break}}
     return bend
   })
   return {type,s,q,p,heft,thumb,bends:bends.flat()}
 })()
}
const looseBends=[.12,.3,.2,.1,.28,.2,.12,.3,.2,.16,.34,.24,-.3,.1,.1],crateBends=[.1,.16,.1,.08,.14,.1,.1,.16,.1,.14,.2,.12,.35,.3,.2]
function makeHand(mirrored){
 const side=group(0,0,0,camera);side.scale.x=mirrored?-1:1
 const root=group(0,-1,0,side),item=group(0,0,0,root),sleeve=group(0,0,.062,root);prop('palm',0,0,0,0,root);prop('sleeve',0,0,0,0,sleeve)
 const joints=digits.flatMap(([x,y,z,yaw,size],n)=>{
   const base=group(x,y,z,root);base.rotation.y=yaw;base.scale.setScalar(size);const out=[];let at=base
   for(let j=0;j<3;j++){at=group(0,0,j?-boneLen[j-1]:0,at);prop('bone'+j,0,0,0,0,at);out.push(at)}
   if(n===4)root.userData.thumb=base;return out
 })
 const h={side,root,item,sleeve,joints,bends:[...looseBends],id:undefined,low:1,p:new V3(.2,-.8,-.3),v:new V3(),q:turnTo(0),elbow:new V3(.36,-.6,.06),blend:0,p0:new V3(),q0:new T.Quaternion(),mirrored}
 root.traverse(quiet);return h
}
const quiet=o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}}
// Put a thing in a hand, held properly.
function give(h,id){
 h.item.clear();h.id=id;h.blend=0;h.food=null;if(!id||id==='crate')return
 const g=hold(inHand(id)),o=prop(inHand(id),0,0,0,0,h.item);if(id==='loaf')o.children.filter(m=>m.material===skins.cloth).forEach(m=>o.remove(m));o.traverse(quiet)
 h.item.position.copy(g.p);h.item.quaternion.copy(g.q);h.item.scale.setScalar(g.s)
}
// Where each grip rests in view: [place, turn].
const rest={
 wrap:[[.2,-.18,-.42],turnTo(.12,.32,-1.42)],under:[[.18,-.235,-.41],turnTo(.12,.5,Math.PI-.12)],handle:[[.31,-.1,-.52],turnTo(.05,.2,-.1)],
 crate:[[.365,-.395,-.68],turnTo(-.35,.06,-1.45)],meal:[[.17,-.2,-.4],basisTurn([.82,.505,-.18],[.5,-.6,.6])],tin:[[.13,-.2,-.35],turnTo(.18,.3,-1.4)],bowl:[[.09,-.235,-.35],turnTo(.1,.5,Math.PI)]
}
const reachTurn=turnTo(-.1,.22,-1.25),tmpQ=new T.Quaternion(),tmpV=new V3(),tmpW=new V3(),tmpM=new T.Matrix4()
// One frame of a hand: a sprung arm toward its goal, fingers toward their bends, the sleeve toward the elbow.
function moveHand(h,dt,p,q,bends,speed=17,grip=20){
 for(let n=dt;n>1e-5;n-=.012){const s=Math.min(n,.012);tmpV.copy(p).sub(h.p).multiplyScalar(speed*speed).addScaledVector(h.v,-2*speed);h.v.addScaledVector(tmpV,s);h.p.addScaledVector(h.v,s)}
 h.q.slerp(q,1-Math.exp(-speed*.75*dt));h.root.position.copy(h.p);h.root.quaternion.copy(h.q)
 const k=1-Math.exp(-grip*dt);h.joints.forEach((o,i)=>{h.bends[i]+=(bends[i]-h.bends[i])*k;o.rotation.x=-h.bends[i]})
 const g=h.id&&h.id!=='crate'?hold(inHand(h.id)):null;h.root.userData.thumb.quaternion.slerp(g?g.thumb:thumbs.wrap,k)
 if(g&&h.blend>0){h.blend=Math.max(0,h.blend-dt/.24);const b=ease(0,1,h.blend);h.item.position.lerpVectors(g.p,h.p0,b);h.item.quaternion.slerpQuaternions(g.q,h.q0,b)}
 h.elbow.lerp(tmpV.set(...act&&h===right?[.8,-.55,-.12]:[.36,-.6,.06]),k)
 // Forearm: from the wrist toward the elbow, never bent further than a wrist can.
 tmpV.set(0,0,.062).applyQuaternion(h.q).add(h.p).sub(h.elbow).negate().normalize().applyQuaternion(tmpQ.copy(h.q).invert())
 const bent=Math.acos(clamp(tmpV.z,-1,1));if(bent>.95)tmpV.lerp(tmpW.set(0,0,1),1-.95/bent).normalize()
 h.sleeve.quaternion.setFromUnitVectors(tmpW.set(0,0,1),tmpV)
}
const right=makeHand(false),left=makeHand(true)
// A reach in progress: take a thing from the world, or set one down there.
let act=null
const middle={},midOf=id=>middle[id]??=(()=>{const b=new T.Box3();for(const [,g] of geometry(id)){g.computeBoundingBox();b.union(g.boundingBox)}return b.getCenter(new V3())})()
const toCamera=v=>camera.worldToLocal(v)
function grabFrom(id,from){
 if(act)endAct()
 if(right.id&&right.id!=='crate'&&right.low<.5){const old=right.id;toss(inHand(old),pose(right.item),()=>pose(left.item),.2,.03)}
 give(right);const model=prop(id);model.position.copy(from.p);model.quaternion.copy(from.q);act={take:true,t:0,id,from,model}
}
function endAct(){if(act.take){scene.remove(act.model);give(right,act.id)}act=null}
function putAt(p){if(act)endAct();act={t:0,at:p.clone()}}
const putDelay=.2,armLength=.8
function stepAct(dt){
 act.t+=dt;const goal=tmpW,hand=act.take?hold(inHand(act.id)):null
 if(act.take){goal.copy(midOf(act.id)).applyQuaternion(act.from.q).add(act.from.p)}else goal.copy(act.at)
 toCamera(goal);const far=goal.length();if(far>armLength)goal.multiplyScalar(armLength/far)
 if(act.take){
   // Things out of reach slide the last bit; everything ends up hand sized.
   const near=ease(.05,.24,act.t),s=mix(1,hand.s,near),place=camera.localToWorld(goal.clone()).sub(tmpV.copy(midOf(act.id)).multiplyScalar(s).applyQuaternion(act.from.q))
   act.model.position.lerpVectors(act.from.p,place,near);act.model.scale.setScalar(s)
   if(act.t>.27){
     const id=act.id;act.model.updateMatrixWorld();right.root.updateWorldMatrix(true,false);tmpM.copy(right.root.matrixWorld).invert().multiply(act.model.matrixWorld);scene.remove(act.model);give(right,id)
     tmpM.decompose(right.p0,right.q0,tmpV);right.blend=1;right.item.position.copy(right.p0);right.item.quaternion.copy(right.q0);act=null;return null
   }
   const c=tmpV.copy(midOf(inHand(act.id))).multiplyScalar(hand.s).applyQuaternion(hand.q).add(hand.p);return goal.clone().sub(c.applyQuaternion(reachTurn))
 }
 if(act.t>.36){act=null;return null}
 if(act.t>putDelay&&right.id)give(right)
 return goal.clone().sub(tmpV.set(0,-.05,-.03).applyQuaternion(reachTurn))
}
const aimAt=new V3(),lag=new V3();let lastYaw=0,lastTip=0
function handView(dt,playing){
 const spooning=meal&&meal.t>-.35&&spoonFood(meal),biting=meal&&meal.t>-.35&&!spooning,lampLit=night>.5&&height<6
 const wantR=craft?(craft.bolt?'spanner':'hammer'):job?'hammer':carry?'crate':spooning?'spoon':biting?mealModel(meal):meal?undefined:data.hands.at(-1)
 const wantL=job||craft?undefined:carry?'crate':spooning?dish(meal):tool?'toolbox':lampLit?'handlamp':meal?undefined:data.hands.at(-2)
 // Hands trail a little behind the view and settle.
 const k=Math.exp(-10*dt);lag.x=clamp(lag.x*k+wrap(heading-lastYaw)*.5,-.12,.12);lag.y=clamp(lag.y*k+(pitch-lastTip)*.5,-.1,.1);lastYaw=heading;lastTip=pitch
 const pace=Math.min(1.5,Math.hypot(vx,vz)/3.3)*(calm()?.25:1)
 for(const [h,want] of [[right,wantR],[left,wantL]]){
   const busy=h===right&&act
   if(!busy&&(h.id!==want||!want)){h.low=Math.min(1,h.low+dt*(h.id?7.5:5));if(h.low>=1&&h.id!==want)give(h,want)}
   else h.low=Math.max(0,h.low-dt*(busy?14:5))
   h.side.visible=playing&&(h.low<1||!!busy)
   if(!h.side.visible){h.p.set(.24,-.7,-.3);h.v.set(0,0,0);if(act&&h===right)endAct();continue}
   const g=h.id&&h.id!=='crate'?hold(inHand(h.id)):null,[place,turn]=rest[h.id==='crate'?'crate':h.id==='bowl'?'bowl':h.id==='tinopen'||h.id==='jaropen'?'tin':g?.type||'wrap']
   let p=aimAt.set(...place),q=turn,bends=g?g.bends:h.id?crateBends:looseBends,speed=15,grip=20
   if(busy){const to=stepAct(dt);if(to){p=aimAt.copy(to);q=reachTurn;speed=24;grip=30;if(act.take&&act.t>.15)bends=hold(inHand(act.id)).bends;else if(!act.take&&act.t<putDelay&&g)bends=g.bends}}
   else if(h===right&&meal&&!craft&&!job&&!carry&&h.id===want&&(spooning||biting)){[p,q]=spooning?spoonPose(meal):bitePose(meal,g);speed=26}
   else if(craft&&h===right)[p,q]=craftPose(craft,g)
   else if(job)[p,q]=hammerPose(job)
   else{
     // Carrying while walking: the load dips on every step, swings side to side every second one, and heavy things do it more.
     const w=(g?.heft??.9),a=pace*(.011+.014*w),f=stride+(h.mirrored?Math.PI:0)
     p.y+=-Math.abs(Math.sin(f))*a*2+a+Math.sin(clock*1.6+(h.mirrored?2:0))*.0018-w*.012;p.x+=Math.sin(f)*a*(h.mirrored?-1:1)*1.1;p.z+=Math.cos(f*2)*a*.5
     q=tmpQ.copy(turn).multiply(turnQ.setFromEuler(turnE.set(Math.sin(f*2)*a*2.2,Math.sin(f)*a*2.4,Math.cos(f)*a*3)))
     if(h.id==='handlamp')h.item.rotation.set(Math.sin(f*2)*pace*.09+Math.sin(clock*2.3)*.03,0,Math.sin(f)*pace*.14-lag.x*2)
   }
   p.x+=lag.x*(h.mirrored?-1:1);p.y-=lag.y+clamp(hopSpeed*.008,-.05,.03);p.y-=.42*h.low*h.low
   moveHand(h,dt,p,q.clone(),bends,speed,grip)
 }
 if(meal)dressMeal(meal)
}
const turnQ=new T.Quaternion(),turnE=new T.Euler(0,0,0,'YXZ')
// Nailing: wind up, strike, bounce.
function hammerPose(j){
 let swing=0;for(const k of hitAt){const d=j.t-k;if(d>-.26&&d<.16)swing=Math.max(swing,d<0?Math.sin((d+.26)/.26*Math.PI*.5)*(d>-.07?-d/.07:1):0)}
 const ready=ease(1.45,1.8,j.t)*(1-ease(4.45,4.8,j.t)),n=Math.max(0,hitAt.findIndex(k=>j.t<k+.12)),a=mendSpots[j.hole.spot],g=hold('hammer')
 // The face of the hammer lands where the sparks fly, on the nail being driven.
 const q=biteQ.setFromAxisAngle(tmpW.set(1,0,0),-.5+swing*1.05).multiply(tmpQ.setFromAxisAngle(tmpW.set(0,0,1),.45)),head=tmpV.set(0,.215,-.072).multiplyScalar(g.s).applyQuaternion(q)
 toCamera(aimAt.set(-Math.sin(a)*3.68,mendAt(a).y+.42-Math.min(2,Math.floor(n/2))*.36,-Math.cos(a)*3.68)).multiplyScalar(.66).sub(head) // nearer along the same line of sight, within an arm's length
 aimAt.x+=.05*swing;aimAt.y+=swing*.12-(1-ready)*.9;aimAt.z+=swing*.2
 // The model is turned inside the hand, so undo that to find where the hand itself goes.
 q.multiply(tmpQ.copy(g.q).invert());aimAt.sub(tmpV.copy(g.p).applyQuaternion(q));return [aimAt,q]
}
// At a building site: the hammer waits raised and falls when the key goes down, the spanner turns with the bolt.
function craftPose(c,g){
 const lift=c.since<.07?1-c.since/.07:ease(.1,.36,c.since),head=c.bolt?tmpV.set(0,.225,0):tmpV.set(0,.215,-.072)
 const q=c.bolt?biteQ.setFromAxisAngle(tmpW.set(0,0,1),.75-c.mark*1.5).multiply(tmpQ.setFromAxisAngle(tmpW.set(1,0,0),-.35)):biteQ.setFromAxisAngle(tmpW.set(1,0,0),.5-lift*.95).multiply(tmpQ.setFromAxisAngle(tmpW.set(0,0,1),.42))
 head.multiplyScalar(g?.s||1).applyQuaternion(q);aimAt.set(.035,-.03,-.56).sub(head);if(!c.bolt){aimAt.y+=lift*.07;aimAt.z+=lift*.1}
 if(g){q.multiply(tmpQ.copy(g.q).invert());aimAt.sub(tmpV.copy(g.p).applyQuaternion(q))}return [aimAt,q]
}
// ---- Eating. Bread, fish and cheese are bitten; everything else is spooned from its tin, jar or a bowl.
// Off the stove every food stays itself: a grilled herring, a toasted loaf, a melted cheese, or its own bowl of beans, peaches or mussels.
const mealModel=m=>m.hot?{loaf:'loafhot',herring:'fishhot',cheese:'cheesehot'}[m.id]:m.id
const spoonFood=m=>!['loaf','herring','cheese'].includes(m.id),dish=m=>m.hot||m.id==='mussels'?'bowl':m.id==='jar'?'jaropen':'tinopen'
const contents=m=>m.id==='tin'?'beans':m.id==='jar'?'peaches':m.hot?'steamed':'clams'
const mouth=new V3(0,-.075,-.115)
// 1 while the food is at the mouth for a bite.
const atMouth=(t,lead=.42)=>biteAt.reduce((n,k)=>Math.max(n,ease(k-lead,k-.03,t)*(1-ease(k+.12,k+.5,t))),0)
// Where the teeth go in: item space, one place per bite, and the shape and colour of the inside.
const biteable={
 loaf:{bites:[[.142,.075,-.012],[.118,.035,.02],[.09,.08,.01]],r:.047,inside:'length((p-vec3(0.,.052,0.))/vec3(.137,.068,.081))<.985',color:0xffdf9c,tip:[.13,.06,0]},
 fish:{bites:[[-.158,.052,0],[-.135,.012,0],[-.108,.05,0]],r:.034,inside:'abs(p.x+.02)<.128&&length((p.yz-vec2(.034,0.))/vec2(.034,.018))<.93',color:0xf0a585,tip:[-.14,.034,0]},
 cheese:{bites:[[-.118,.05,.0],[-.09,.05,.052],[-.088,.05,-.05]],r:.043,inside:'length(p.xz)<.108&&p.y>.006&&p.y<.09',color:0xffcb68,tip:[-.11,.046,0]}
}
Object.assign(biteable,{loafhot:{...biteable.loaf,color:0xffe2a0},fishhot:{...biteable.fish,color:0xf6d3b0},cheesehot:{...biteable.cheese,color:0xffb83e}})
const biteU={bites:{value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]}}
// Teeth leave scallops, not a clean ball.
const biteCode='uniform vec4 bites[3];bool gone(vec3 p,float k){for(int i=0;i<3;i++){vec3 d=p-bites[i].xyz;float a=atan(d.z,d.y),r=bites[i].w*(1.+.055*abs(sin(a*4.5))+.03*sin(d.x*190.+d.y*130.));if(dot(d,d)<r*r*k)return true;}return false;}\n'
const bitten=Object.fromEntries(['paint','metal','cloth'].map(kind=>{
 const from=skins[kind],m=from.clone();m.side=T.DoubleSide;m.customProgramCacheKey=()=>'bitten'
 m.onBeforeCompile=o=>{from.onBeforeCompile(o);Object.assign(o.uniforms,biteU);o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vItem;').replace('#include <begin_vertex>','#include <begin_vertex>\nvItem=position;')
  o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vItem;'+biteCode).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(gone(vItem,1.))discard;')}
 return [kind,m]
}))
const ballGeo=new T.SphereGeometry(1,40,28)
// The hollow a bite leaves: the inner wall of the same scalloped ball, drawn only where the food is.
const hollows=Object.fromEntries(Object.entries(biteable).map(([id,f])=>[id,[0,1,2].map(i=>{
 const m=finish(new T.MeshStandardMaterial({color:f.color,roughness:.95,side:T.BackSide}),{tile:0,size:.09,mono:.9,bump:.003}),coat=m.onBeforeCompile;m.customProgramCacheKey=()=>'hollow'+id
 const at={value:new T.Vector4()};m.onBeforeCompile=o=>{coat(o);Object.assign(o.uniforms,biteU,{own:at});o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vItem;uniform vec4 own;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 d=position*own.w;float a=atan(d.z,d.y);d*=1.+.055*abs(sin(a*4.5))+.03*sin(d.x*190.+d.y*130.);vItem=own.xyz+d;transformed=vItem;}')
  o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vItem;'+biteCode+'bool inside(vec3 p){return '+f.inside+';}').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(!inside(vItem)||gone(vItem,.93))discard;')}
 const o=new T.Mesh(ballGeo,m);o.userData.own=at.value;o.visible=false;o.frustumCulled=false;camera.add(o);return o
})]))
const fillings=Object.fromEntries(['beans','peaches','clams','steamed'].map(id=>{const o=prop(id,0,0,0,0,camera),bit=prop(id,0,0,0,0,camera);for(const q of [o,bit]){q.traverse(quiet);q.visible=false}return [id,[o,bit]]}))
function dressMeal(m){
 if(m.t<=-.35)return
 if(!spoonFood(m)){
   const id=inHand(mealModel(m));if(right.id!==mealModel(m))return
   const f=biteable[id]
   if(right.food!==id){right.food=id;for(const mesh of right.item.children[0].children){const kind=Object.keys(bitten).find(k=>skins[k]===mesh.material);if(kind)mesh.material=bitten[kind]}hollows[id].forEach(o=>right.item.add(o))}
   f.bites.forEach((b,i)=>{const on=m.bites>i,o=hollows[id][i];biteU.bites.value[i].set(...b,on?f.r:0);o.userData.own.set(...b,f.r);o.visible=on});return
 }
 const [bulk,bit]=fillings[contents(m)],bowl=dish(m)==='bowl'
 if(left.id===dish(m)){
   if(bulk.parent!==left.item)left.item.add(bulk)
   const f=clamp((m.bites+ease(-.1,.12,m.t-(biteAt[m.bites]??99)+.34))/3.3,0,1),y=bowl?mix(.056,.024,f):mix(m.id==='jar'?.112:.122,.03,f);bulk.visible=true;bulk.position.y=y;bulk.scale.setScalar(bowl?mix(1.09,.68,f):1);if(!bowl)bulk.scale.y=1
 }
 if(right.id==='spoon'){
   if(bit.parent!==right.item)right.item.add(bit)
   bit.position.set(0,.126,-.004);bit.rotation.set(Math.PI/2,0,0);bit.scale.setScalar(.25);bit.visible=biteAt.some(k=>m.t>k-.36&&m.t<k)
 }
}
// Bring the bitten end up to the mouth, tear a piece off with a small twist, chew with the hand at the chest.
const biteP=new V3(),biteQ=new T.Quaternion()
function bitePose(m,g){
 const [place,turn]=rest.meal,f=biteable[inHand(mealModel(m))],up=atMouth(m.t),n=Math.min(2,m.bites-(biteAt.some(k=>m.t>=k&&m.t<k+.3)?1:0)),tear=biteAt.reduce((s,k)=>s+(m.t>k?Math.exp(-(((m.t-k-.09)*16)**2)):0),0)
 biteQ.copy(turn).multiply(turnQ.setFromEuler(turnE.set(tear*.2,0,tear*.16+(1-up)*.12)))
 const tip=tmpV.set(...f.tip).lerp(tmpW.set(...f.bites[Math.max(0,n)]),.75).multiplyScalar(g.s).applyQuaternion(g.q).add(g.p).applyQuaternion(biteQ)
 biteP.copy(mouth).sub(tip);const chew=chewing(m.t);biteP.lerp(tmpW.set(place[0],place[1]+chew*.004-(m.t>3.3?ease(3.3,3.8,m.t)*.1:0),place[2]),1-up);biteP.z-=tear*.035;biteP.y-=tear*.02
 return [biteP,biteQ]
}
const chewing=t=>biteAt.reduce((s,k)=>s+(t>k+.22&&t<k+.75?Math.sin((t-k-.22)*21)*(1-(t-k-.22)/.6):0),0)
// The spoon: hover, dip and scoop, carry level to the mouth, in, and out again empty.
const spoonDip=basisTurn([-.5,-.82,-.22],[-.35,.45,.8]),spoonLevel=basisTurn([-.86,.02,.36],[0,1,.05]),bowlEnd=new V3(0,.126,-.006)
function spoonPose(m){
 const g=hold('spoon'),k=biteAt.find(k=>m.t<k+.34)??9,t=m.t-k,down=ease(-.72,-.5,t)*(1-ease(-.42,-.3,t)),up=ease(-.34,-.05,t)*(1-ease(.08,.34,t)),level=ease(-.46,-.3,t)*(1-ease(.1,.4,t))
 biteQ.copy(spoonDip).slerp(spoonLevel,level);left.item.updateWorldMatrix(true,false)
 const from=tmpW.set(0,dish(m)==='bowl'?.045:.12-.02*m.bites,0);left.item.localToWorld(from);camera.worldToLocal(from);from.y+=.075*(1-down)-.004+.03*Math.sin(clamp((t+.5)*9,0,Math.PI))*down*.3;from.x+=.03*Math.sin(clamp((t+.62)*7,0,Math.PI))*down
 if(m.t>3.4)from.y-=ease(3.4,3.8,m.t)*.2
 biteP.copy(from).lerp(mouth,up);biteQ.multiply(tmpQ.copy(g.q).invert())
 biteP.sub(tmpV.copy(bowlEnd).multiplyScalar(g.s).applyQuaternion(g.q).add(g.p).applyQuaternion(biteQ));return [biteP,biteQ]
}
