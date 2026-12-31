'use strict'
// Everything the keeper can hold, take, put down, build or mend: shelves, hands, beach finds, ladder, breaches, defences.
const mendSpots=holeSpots,nailY=n=>.56-n*.56 // where the tower can be reached with a ladder, clear of windows, door and cottage
const mendAt=a=>({x:-Math.sin(a)*3.45,y:3.1,z:-Math.cos(a)*3.45})
const slotSpot=(k,i)=>new V3(2.55,i<5?1.146:.616,4.92+k*1.98+i%5*.26),slotTurn=(k,i)=>k===2?i*1.3:-Math.PI/2+(i%3-1)*.25
const looseSpot=i=>new V3(-2.36+(i%2)*.32,1.176,8.62+(i>>1)*.42+(i%2)*.08)
const washSpot=i=>new V3(tideline[i][0],ground(...tideline[i])+.03,tideline[i][1])
const toolSpot={x:-2.4,y:.1,z:11.15}
function holder(p,turn=0){const o=group(p.x,p.y,p.z);o.rotation.y=turn;o.visible=false;return o}
// Put the right model in a holder and let it pop into place. wait hides it while the same thing is still flying there.
function showItem(o,id,dt){
 const u=o.userData
 if(u.id!==id){o.clear();u.id=id;u.grow=u.wait>0||!u.ready?1:.5;if(id)prop(id,0,0,0,0,o)}
 u.wait=Math.max(0,(u.wait||0)-dt);o.visible=!!id&&!u.wait;if(!o.visible)return
 u.grow=Math.min(1,(u.grow??1)+dt*4);o.scale.setScalar(u.grow<1?1.12*Math.sin(u.grow*2.05):1);u.ready=true
}
const slots=[0,1,2].map(k=>Array.from({length:10},(_,i)=>holder(slotSpot(k,i),slotTurn(k,i))))
const looseSlots=Array.from({length:10},(_,i)=>holder(looseSpot(i),i*1.7)),washSlots=Array.from({length:9},(_,i)=>{const o=holder(new V3(),i*2.1);beacon(o,0,.22,0,0xffd38a,.75).material.opacity=.35;return o})
// beach finds keep their glint when the model changes
for(const o of washSlots){const glint=o.children[0];o.clear=()=>{for(const c of [...o.children])if(c!==glint)o.remove(c)}}
// A coloured tag floats over everything still waiting to be put away.
function tagFor(word,tint,more){
 const c=document.createElement('canvas');c.width=256;c.height=80;const g=c.getContext('2d');g.fillStyle='#0c1c24';g.beginPath();g.roundRect(2,2,252,76,16);g.fill();g.fillStyle=tint;g.beginPath();g.roundRect(8,8,240,64,11);g.fill()
 g.fillStyle='#101c1c';g.font='700 '+(word.length>6?40:46)+'px "Palatino Linotype",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(word,128,43);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,color:0xb8b8b8,...more})
}
const tagArt=shelfWord.map((word,k)=>tagFor(word,shelfTint[k]))
const tagged=[...looseSlots,...washSlots].map(slot=>{const o=new T.Sprite(tagArt[0]);o.visible=false;o.renderOrder=2;scene.add(o);return {slot,o}})
// Lit frames round the shelves that want what is in the keeper's hands.
const shelfFrames=[0,1,2].map(k=>{
 const m=new T.MeshBasicMaterial({color:shelfTint[k],transparent:true,depthWrite:false}),o=group(2.2,1.14,5.44+k*1.98)
 for(const [y,z,h,d] of [[1.03,0,.035,1.7],[-1.03,0,.035,1.7],[0,.84,2.09,.035],[0,-.84,2.09,.035]])mesh(new T.BoxGeometry(.03,h,d),m,0,y,z,o);o.visible=false;return o
})
function showTags(){
 for(const {slot,o} of tagged){
  const d=slot.visible&&!slot.userData.wait?camera.position.distanceTo(slot.position):99;o.visible=d<8;if(!o.visible)continue
  const s=clamp(d*.075,.13,.42);o.material=tagArt[goods[slot.userData.id].kind];o.scale.set(s,s*.3125,1);o.position.copy(slot.position);o.position.y+=.27+s*.16
 }
 shelfFrames.forEach((o,k)=>{o.visible=screen==='play'&&data.hands.some(id=>goods[id].kind===k);o.children[0].material.opacity=.62+.3*Math.sin(clock*4)})
}
function toss(id,from,to,dur,arc,delay=0,land,into){
 const o=prop(id);o.visible=false;if(into)into.userData.wait=dur+delay
 fly(o,from,to,dur,arc,delay,()=>{scene.remove(o);land?.()});return o
}
// Cooking: the food lies in the pan, gets tossed, and comes down cooked.
const cookTime=2.7,cookPan=prop('pan',-1.31,.988,5.0,2.4),panFood={};cookPan.visible=false
function showPan(){
 const t=meal?.hot&&meal.t<-.35?meal.t+cookTime:-1;cookPan.visible=t>=0;if(t<0)return
 const loose=spoonFood(meal),done=t>1.45,name=loose?(meal.id==='mussels'&&!done?'clams':contents(meal)):inHand(done?mealModel(meal):meal.id)
 for(const id in panFood)panFood[id].visible=id===name
 const o=panFood[name]??=prop(name,0,0,0,0,cookPan),up=loose?0:clamp((t-1.15)/.6,0,1),shake=calm()?0:Math.sin(t*23)*.004
 o.visible=true;o.scale.setScalar(loose?1.45:.78);o.position.set(shake-(name.startsWith('fish')?.0:0),(loose?.022:.008)+.34*4*up*(1-up)*(calm()?0:1),shake);o.rotation.set(up*tau*(calm()?0:1),.4,0)
 cookPan.position.x=-1.31+shake
}
// Mending: ladder swings up from the ground, camera climbs it, hammer lands on hitAt, then back down.
const ladder=prop('ladder'),toolModel=prop('toolbox',toolSpot.x,toolSpot.y,toolSpot.z,.15);ladder.visible=false
function jobLadder(j){
 const a=mendSpots[j.hole.spot],up=ease(.05,.85,j.t)*(1-ease(5.55,6.15,j.t)),out=new V3(-Math.sin(a),0,-Math.cos(a))
 ladder.position.copy(out).multiplyScalar(4.62);ladder.position.y=0;ladder.rotation.set(0,a+Math.PI,0,'YXZ');ladder.rotation.order='YXZ'
 ladder.rotation.x=mix(1.45,-.33,up)+Math.sin(clamp((j.t-.8)*5,0,Math.PI))*.05;ladder.visible=up>.01;ladder.scale.setScalar(.78)
}
const jobEye=new V3(),jobLook=new T.Euler(0,0,0,'YXZ')
function jobView(j,cam){
 const a=mendSpots[j.hole.spot],go=ease(0,.75,j.t),climb=ease(.85,1.7,j.t)*(1-ease(4.75,5.5,j.t)),step=climb>0&&climb<1?Math.abs(Math.sin(climb*13))*.05:0,r=mix(5.3,4.62,climb)
 jobEye.set(-Math.sin(a)*r,1.67+climb*1.5-step,-Math.cos(a)*r);const back=ease(5.6,6.2,j.t)
 cam.position.lerpVectors(cam.position,jobEye,go*(1-back))
 const yaw=j.from.heading+wrap(a+Math.PI-j.from.heading)*go*(1-back),near=hitAt.reduce((n,k)=>n+Math.exp(-(((j.t-k)*14)**2)),0)
 cam.rotation.set(mix(j.from.pitch,mix(.12,-.03,climb),go*(1-back))+(calm()?0:near*.012),yaw,0,'YXZ')
}
const breaches=mendSpots.map((a,i)=>{
 const at=mendAt(a),o=prop('breach',at.x,at.y,at.z,a+Math.PI);o.visible=false;o.scale.x=i%2?-1:1
 o.userData.boards=[0,1,2].map(n=>{const b=prop('board',0,nailY(n),.05,0,o);b.rotation.z=[.07,-.09,.05][n];b.scale.set(1.36,1.5,1.2);return b});return o
})
// Upgrades you can see from outside.
const shoreAt=(d,r)=>[-Math.sin(d*rad)*r,-Math.cos(d*rad)*r]
const ringOf=(name,list,r,turn=0,y=0)=>list.map(d=>{const [px,pz]=shoreAt(d,r);return [px,ground(px,pz)+y,pz,d*rad+Math.PI+turn]})
const optics=(name,turning=true)=>[prop(name,0,turning?0:topY,0,0,turning?lens:scene)]
const round=(name,deg,r,y)=>prop(name,Math.sin(deg*rad)*r,y,Math.cos(deg*rad)*r,deg*rad)
const fittings=[
 ['burner',[round('burner',100,.98,topY)]],['vapour',[round('vapour',32,1,topY)]],['prism',optics('prismring')],['lens',optics('bullseye')],['arc',optics('arclamp',false)],['wide',optics('reflector')],['throat',optics('iris')],
 ['tank',[prop('tank',2.55,topY,.95,1.2)]],['pump',[prop('pump',1.0,topY,2.75,.35)]],
 ['granite',[231,247,263].map(d=>round('buttress',d,3.5,0))],['mason',[round('scaffold',154,3.45,0)]],
 ['nets',props('netfloat',Array.from({length:16},(_,i)=>{const d=(-105+i*14)*rad;return [-Math.sin(d)*54,seaLevel+.1,-Math.cos(d)*59,d]}))],
 ['fires',props('brazier',ringOf('brazier',[-98,-72,-46,-20,6,32,58,84],32.5))],['gun',[prop('harpoon',3.6,ground(3.6,-8.4),-8.4)]],
 ['harbour',[prop('signalmast',-2.3,0,28.3,Math.PI)]],['rake',[prop('tidenet',12.4,bed(12.4,32.4),32.4,Math.atan2(-12.4,-32.4))]],['smoke',[prop('smoker',5.4,ground(5.4,14.6)-.04,14.6,-Math.PI/2-.2)]],
 ['satchel',[prop('satchel',-2.98,1.5,6.72,Math.PI/2)]],['boots',[prop('boots',-2.72,.107,7.9,Math.PI/2)]],
 ['stakes',props('stake',ringOf('stake',[-104,-92,-80,-68,-56,-44,-32,-20,-8,4,16,28,40,52,64,76],24.5))],
 ['wall',props('seawall',ringOf('seawall',Array.from({length:26},(_,i)=>-110+i*8.9),29.5,0,-.35))],
 ['ram',props('ironwall',ringOf('ironwall',Array.from({length:26},(_,i)=>-110+i*8.9),29.5,0,-.35))],
 ['bells',[-60,-20,20,60].map(d=>{const [px,pz]=shoreAt(d,62),o=prop('buoy',px,0,pz);beacon(o,0,2.25,0,0xff8a5a,1.6);o.userData.float=d;return o})],
 ['line',[prop('rod',-1.75,.05,33.6,.2)]],
 ['brace',[2.3,4.4].map(y=>{const o=mesh(new T.TorusGeometry(3.6-.057*y,.05,8,64).rotateX(Math.PI/2),metal,0,y,0);o.castShadow=true;return o})],
 ['keel',Array.from({length:10},(_,i)=>{const a=i*tau/10+.3,o=mesh(new T.CylinderGeometry(.06,.09,6.4,8),metal,Math.cos(a)*3.5,3.4,Math.sin(a)*3.5);o.rotation.set(Math.sin(a)*-.057,0,Math.cos(a)*.057);o.castShadow=true;return o})]
]
const flames=[]
{const fires=fittings.find(f=>f[0]==='fires')[1];for(const d of [-98,-72,-46,-20,6,32,58,84]){const [px,pz]=shoreAt(d,32.5),o=beacon(scene,px,ground(px,pz)+1.35,pz,0xff8a3a,2.6);flames.push(o);fires.push(o)}}
for(const [,list] of fittings)for(const o of list)o.visible=false
const gun=fittings.find(f=>f[0]==='gun')[1][0]
// Solid upgrades, once they stand: [id, x, z, room].
const solid=[['tank',2.55,.95,.5],['pump',1,2.75,.24],...[231,247,263].map(d=>['granite',Math.sin(d*rad)*4,Math.cos(d*rad)*4,.75]),...[-1.02,1.02].map(k=>['mason',Math.sin(154*rad)*4.6+Math.cos(154*rad)*k,Math.cos(154*rad)*4.6-Math.sin(154*rad)*k,.35]),['gun',3.6,-8.4,.4],['smoke',5.4,14.6,.95],...[-98,-72,-46,-20,6,32,58,84].map(d=>['fires',...shoreAt(d,32.5),.55])]
// ---- Building by hand. Where each plan is built: [x, y, z of the work, where that is]. Things that end up at sea are put together on the dock.
const lampRoom='in the lamp room',onShore='on the shore',onTower='at the foot of the tower',spotOn=(d,r,y)=>{const [px,pz]=shoreAt(d,r);return [px,ground(px,pz)+y,pz]}
const wall3=(deg,r,y)=>[Math.sin(deg*rad)*r,y,Math.cos(deg*rad)*r]
const buildAt={
 burner:[...wall3(100,.98,topY+.7),lampRoom],vapour:[...wall3(32,1,topY+.9),lampRoom],prism:[0,topY+2,0,lampRoom],lens:[0,topY+1.5,0,lampRoom],arc:[0,topY+1.7,0,lampRoom],wide:[0,topY+1.5,0,lampRoom],throat:[0,topY+1.5,0,lampRoom],tank:[2.55,topY+.7,.95,lampRoom],pump:[1,topY+.8,2.75,lampRoom],
 bells:[1.35,.95,29.4,'on the dock'],nets:[-1.3,.6,30.2,'on the dock'],harbour:[-2.3,1.5,28.3,'on the dock'],line:[-1.6,.9,33.2,'at the end of the dock'],
 brace:[...wall3(182,3.6,2.3),onTower],keel:[...wall3(210,3.55,2),onTower],granite:[...wall3(247,3.9,1.2),onTower],mason:[...wall3(154,4.5,1.6),onTower],
 stakes:[...spotOn(-104,24.5,.8),onShore],wall:[...spotOn(-110,29.5,.9),onShore],ram:[...spotOn(-110,29.1,1),onShore],fires:[...spotOn(-98,32.5,1),onShore],gun:[3.6,ground(3.6,-8.4)+1,-8.4,'on the north lawn'],rake:[12.4,bed(12.4,32.4)+.7,32.4,'on the beach east of the dock'],
 smoke:[5.4,ground(5.4,14.6)+1.1,14.6,'beside the path'],satchel:[-2.95,1.6,6.72,'by the coat hooks'],boots:[-2.72,.3,7.9,'by the workbench']
}
const dockside={bells:prop('buoy',1.35,.1,29.4),nets:prop('netfloat',-1.3,.75,30.2,Math.PI/2)};dockside.bells.scale.setScalar(.75);dockside.nets.scale.setScalar(.5);for(const id in dockside)dockside[id].visible=false
const partsOf=id=>dockside[id]?[dockside[id]]:fittings.find(f=>f[0]===id)[1]
// A ghost shows the finished thing; the real one fills it in, piece by piece.
const ghostMat=new T.MeshBasicMaterial({color:0xffc56e,transparent:true,opacity:.13,depthWrite:false,blending:T.AdditiveBlending,fog:false})
const toolGhostMat=ghostMat.clone();toolGhostMat.opacity=.3
const works=new Map()
function dropWorks(id){
 for(const w of works.get(id).list){w.mesh.geometry=w.whole;w.mesh.visible=true;w.ghost.parent.remove(w.ghost);if(w.all)w.mesh.count=w.all}
 for(const o of partsOf(id))o.visible=false;works.delete(id)
}
function showWorks(id,done,dt){
 let site=works.get(id)
 if(!site){
   works.set(id,site={shown:-1,list:[]})
   for(const o of partsOf(id)){const meshes=[];o.traverse(m=>m.isMesh&&meshes.push(m));for(const mesh of meshes){
     const whole=mesh.geometry,ring=mesh.isInstancedMesh,g=new T.BufferGeometry();Object.assign(g.attributes,whole.attributes);g.setIndex(whole.index);g.boundingSphere=whole.boundingSphere;const ghost=ring?new T.InstancedMesh(whole,ghostMat,mesh.count):new T.Mesh(whole,ghostMat)
     if(ring){ghost.instanceMatrix=mesh.instanceMatrix;ghost.frustumCulled=false}ghost.position.copy(mesh.position);ghost.quaternion.copy(mesh.quaternion);ghost.scale.copy(mesh.scale);mesh.parent.add(ghost)
     if(!ring)mesh.geometry=g;site.list.push({mesh,whole,ghost,all:ring?mesh.count:0})}}
 }
 for(const o of partsOf(id))o.visible=!o.isSprite
 const next=site.shown<0?done:Math.min(done,site.shown+dt*1.6);if(next===site.shown)return;site.shown=next
 for(const w of site.list){if(w.all){w.mesh.count=Math.ceil(next*w.all);w.mesh.visible=next>0}else{w.mesh.geometry.setDrawRange(0,Math.floor(next*w.whole.index.count/3)*3);w.mesh.visible=next>0}}
}
// The sign that hangs over every building site, seen through walls; the one the guide talks about is bigger.
const siteSigns={},siteSign=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#e9c385';g.strokeStyle='#0c1c24';g.lineWidth=7;g.beginPath();g.moveTo(64,122);g.lineTo(40,90);g.arc(64,54,46,2.1,Math.PI*2+1.04);g.closePath();g.fill();g.stroke()
 g.translate(64,54);g.rotate(.7);g.fillStyle='#0c1c24';g.fillRect(-5,-16,10,46);g.fillRect(-22,-30,44,18);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 const o=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,color:0xd8d8d8}));o.renderOrder=5;return o})()
function showSite(dt){
 const open=state==='day'&&screen!=='title'?data.sites:{}
 for(const id of works.keys())if(open[id]===undefined)dropWorks(id)
 for(const id in siteSigns)siteSigns[id].visible=false
 for(const id in open){
  showWorks(id,open[id]/stepsOf(id),dt);if(craft)continue
  const at=buildAt[id];let sign=siteSigns[id];if(!sign){sign=siteSigns[id]=siteSign.clone();scene.add(sign)}
  const d=Math.hypot(camera.position.x-at[0],camera.position.y-at[1],camera.position.z-at[2]);sign.visible=true;sign.position.set(at[0],at[1]+.75+Math.sin(clock*2.4)*.06,at[2]);sign.scale.setScalar(clamp(d*.075,.2,3.4)*(id===data.plan?1:.7))
 }
 // Where the toolbox goes back: its own outline on the floor, with a tag that shows through walls from close by.
 toolGhost.visible=toolTag.visible=tool&&screen!=='title'&&!craft&&!job;if(!tool)return
 const d=camera.position.distanceTo(toolGhost.position),s=clamp(d*.17,.5,2.4);toolTag.visible&&=d<26;toolTag.scale.set(s,s*.3125,1);toolTag.position.set(toolSpot.x,toolSpot.y+.45+s*.2+Math.sin(clock*2.4)*.03,toolSpot.z)
}
const toolGhost=prop('toolbox',toolSpot.x,toolSpot.y,toolSpot.z,.15);toolGhost.traverse(m=>{if(m.isMesh){m.material=toolGhostMat;m.castShadow=m.receiveShadow=false}});toolGhost.visible=false
const toolTag=new T.Sprite(tagFor('TOOLBOX','#e9c385',{depthTest:false}));toolTag.visible=false;toolTag.renderOrder=5;scene.add(toolTag)
const buoys=fittings.find(f=>f[0]==='bells')[1]
function stepShore(t){flames.forEach((o,i)=>{if(o.visible){const k=2.5+Math.sin(t*9+i*2)*.25+Math.sin(t*23+i)*.15;o.scale.set(k,k*1.15,1)}})
 for(const o of buoys)if(o.visible){o.position.y=sea(o.position.x,o.position.z,t)+.15;o.rotation.set(Math.sin(t*1.1+o.userData.float)*.13,0,Math.sin(t*.9+o.userData.float*2)*.16)}}
