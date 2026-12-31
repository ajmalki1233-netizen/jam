'use strict'
// Building by hand. The keeper bends over a workbench with the real parts on it: drag them into place, saw, hammer, turn nuts, pour, stitch, polish.
// It is its own small scene, drawn over the blurred island. The cursor is the hand: click a tool to pick it up, hold the button to use it.
const bench3=new T.Scene(),tableCam=new T.PerspectiveCamera(39,1,.05,9),work=new T.Group(),bits=new T.Group()
const cur={x:0,y:0,down:false,hit:false,let:false},ray=new T.Raycaster(),cursorBox=document.querySelector('#grip')
const grain={
 wood:coat({tile:1,size:.8,bump:.0005},{roughness:.78}),paint:coat({tile:0,size:.5,mono:.8,bump:.0006},{roughness:.6}),metal:coat({tile:0,size:.34,mono:.65,bump:.0004},{roughness:.36,metalness:.72}),
 cloth:coat({tile:7,size:.1,mono:.85,bump:.0009},{roughness:.95,side:T.DoubleSide}),stone:coat({tile:2,size:.55,bump:.0013},{roughness:.95,color:new T.Color(1.7,1.66,1.6)}),
 glass:new T.MeshStandardMaterial({vertexColors:true,color:0x5f8f86,roughness:.42,metalness:0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,envMapIntensity:1.5}),glow:new T.MeshBasicMaterial({vertexColors:true})
}
bench3.add(work,bits)
// What one bench makes for itself is given back to the graphics card when it is cleared.
const owned=[],own=o=>(owned.push(o),o),clearWork=()=>{work.clear();for(const o of owned.splice(0))o.dispose()}
{
 bench3.add(new T.HemisphereLight(0xcfdfe6,0x6b5138,1.15))
 const key=new T.DirectionalLight(0xffdfb0,3.1),fill=new T.DirectionalLight(0x9fc4d8,.55);key.position.set(-1.1,1.9,.55);fill.position.set(1.4,.8,.5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.004;key.shadow.radius=3
 Object.assign(key.shadow.camera,{left:-.95,right:.95,top:.75,bottom:-.75,near:.5,far:4});bench3.add(key,fill)
}
// One light for every flame on the bench. It is always there, dark or not, so no shader has to be rebuilt when something is lit.
const lamp3=new T.PointLight(0xffd890,0,.9,1.5);bench3.add(lamp3)
// A thing from the props, on the bench.
function thing(name,x=0,y=0,z=0,turn=0,p=work,size=1){
 const o=new T.Group();o.scale.setScalar(size);o.rotation.order='YXZ';o.position.set(x,y,z);o.rotation.y=turn;p.add(o)
 for(const [kind,g] of geometry(name)){const m=new T.Mesh(g,grain[kind]);m.castShadow=kind!=='glow';m.receiveShadow=true;o.add(m)}
 return o
}
const top3=thing('benchtop',0,0,0,0,bench3),drape=thing('drop',.5,0,-.05,.04,bench3),box3=thing('toolbox',.24,.002,-.43,.35,bench3);box3.scale.setScalar(.72)
// The upgrade's own drawing: its real edges in ink on a sheet at the back of the bench.
const sheetPic=graphics?new T.WebGLRenderTarget(768,560,{samples:4}):null,sheetGeo=new T.PlaneGeometry(.36,.262,14,10).rotateX(-Math.PI/2)
{const p=sheetGeo.attributes.position;for(let i=0;i<p.count;i++){const a=Math.abs(p.getX(i))/.18,b=Math.abs(p.getZ(i))/.131;p.setY(i,.0025+.022*Math.max(0,a*b-.5)**1.6)}sheetGeo.computeVertexNormals()}
const planSheet=new T.Mesh(sheetGeo,new T.MeshStandardMaterial({map:sheetPic?.texture,roughness:.95,side:T.DoubleSide}));planSheet.position.set(-.42,0,-.36);planSheet.rotation.y=.16;planSheet.castShadow=planSheet.receiveShadow=true;bench3.add(planSheet)
function drawSheet(id){
 const s=new T.Scene(),o=new T.Group(),inkMat=new T.LineBasicMaterial({color:0x27424f}),shapes=new Set(works.get(id)?.list.map(w=>w.whole)||[]);s.background=new T.Color(0xcdb98a);s.add(o)
 for(const g of shapes)o.add(new T.LineSegments(new T.EdgesGeometry(g,24),inkMat))
 const box=new T.Box3().setFromObject(o),c=box.getCenter(new V3()),size=box.getSize(new V3()),view=new V3(.8,.55,1).normalize(),far=size.length()*2||1
 // As large as the sheet allows, seen from this corner.
 const wide=(size.x*view.z+size.z*view.x)/Math.hypot(view.x,view.z),high=size.y*.85+(size.x*view.x+size.z*view.z)*view.y*.75,r=Math.max(wide*.62/1.3,high*.62,.01),cam=new T.OrthographicCamera(-r*1.42,r*1.42,r*1.035,-r*1.035,.001,far*3)
 const frame=[];for(const k of [1.36,1.33]){const w=r*k,h=r*(k-.36);for(const [a,b,e,f] of [[-w,-h,w,-h],[w,-h,w,h],[w,h,-w,h],[-w,h,-w,-h]])frame.push(a,b,-far*.02,e,f,-far*.02)}
 const rim=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(frame,3)),inkMat);cam.add(rim);s.add(cam)
 cam.position.copy(c).addScaledVector(view,far);cam.lookAt(c);renderer.setRenderTarget(sheetPic);renderer.render(s,cam);renderer.setRenderTarget(null);for(const l of [...o.children,rim])l.geometry.dispose();inkMat.dispose()
}
// Sawdust, sparks, crumbs: little chips that fly, fall and lie on the bench.
const chipCount=140,chips=new T.InstancedMesh(new T.TetrahedronGeometry(1),new T.MeshStandardMaterial({roughness:.8}),chipCount),chipList=Array.from({length:chipCount},()=>({life:0,p:new V3(),v:new V3(),s:0}));let nextChip=0
chips.instanceMatrix.setUsage(T.DynamicDrawUsage);chips.frustumCulled=false;for(let i=0;i<chipCount;i++)chips.setColorAt(i,new T.Color(1,1,1));bench3.add(chips)
const chipTint=new T.Color(),sawdust=0xd9b27c,sparkle=0xffc65e,crumb=0x9a958a
function spray3(p,n,color,speed=.5,size=.0022,life=1.4){
 for(;n>0;n--){const i=nextChip=(nextChip+1)%chipCount,c=chipList[i],a=Math.random()*tau;c.p.copy(p);c.v.set(Math.cos(a)*speed*Math.random(),speed*(.4+Math.random()),Math.sin(a)*speed*Math.random());c.s=size*(.6+Math.random());c.life=life*(.7+Math.random()*.6);chips.setColorAt(i,chipTint.set(color))}
 chips.instanceColor.needsUpdate=true
}
function stepChips(dt){
 chipList.forEach((c,i)=>{if(c.life>0){c.life-=dt;c.v.y-=3.2*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<.002){c.p.y=.002;c.v.set(0,0,0)}}
  dummy.position.copy(c.p);dummy.rotation.set(i,i*2.1,0);dummy.scale.setScalar(c.life>0?c.s*Math.min(1,c.life*4):0);dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix)});chips.instanceMatrix.needsUpdate=true
}
// ---- What the hand can do. Every step has begin(), tick() that returns true once it is finished, and done() that puts everything in its final place.
const placeP=new V3(),placeQ=new T.Quaternion(),placeE=new T.Euler(0,0,0,'YXZ')
const glide=(o,p,q,dt,speed=16)=>{const k=1-Math.exp(-speed*dt);o.position.lerp(p,k);if(q)o.quaternion.slerp(q,k)}
const poseAt=([px,py,pz,turn=0,flip=0,roll=0])=>({p:new V3(px,py,pz),q:new T.Quaternion().setFromEuler(placeE.set(flip,turn,roll))})
// A resting place on the bench by where it is on screen (-1 to 1), so loose parts and tools are in view from every camera.
const spotV=new T.Vector2(),side=(sx,sy,y=.01,turn=0,flip=0,roll=0)=>{ray.setFromCamera(spotV.set(sx,sy),tableCam);const {origin:o,direction:d}=ray.ray,k=-o.y/Math.min(-.05,d.y);return [clamp(o.x+d.x*k,-.72,.72),y,clamp(o.z+d.z*k,-.42,.3),turn,flip,roll]}
// Where the hand is on a level plane y above the bench.
function handOn(y){ray.setFromCamera(cur,tableCam);const {origin:o,direction:d}=ray.ray;placeP.copy(d).multiplyScalar((y-o.y)/Math.min(-.05,d.y)).add(o);placeP.x=clamp(placeP.x,-.78,.78);placeP.z=clamp(placeP.z,-.5,.32);return placeP}
const flatFar=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// A soft gold ring that shows where the next stroke goes.
const hintGeo=new T.TorusGeometry(1,.075,8,36).rotateX(Math.PI/2),hintMat=new T.MeshBasicMaterial({color:0xffc65e,transparent:true,opacity:.85,depthTest:false,depthWrite:false})
const hints=Array.from({length:12},()=>{const o=new T.Mesh(hintGeo,hintMat);o.visible=false;o.renderOrder=4;bench3.add(o);return o})
function hint(i,p,size=.02){const o=hints[i];o.visible=true;o.position.copy(p);o.scale.setScalar(size*(1+.1*Math.sin(clock*5)))}
// Tools rest on the left of the bench until they are picked up.
const layFlat=-Math.PI/2
function takeTool(s,name,lie=[.022,.5,layFlat],size=1){const rest=poseAt(side(-.6,-.42,...lie));s.tool=thing(name,0,0,0,0,work,size);s.toolName=name;s.rest=rest;s.tool.position.copy(rest.p).add(new V3(-.5,.1,.1));s.tool.quaternion.copy(rest.q);s.held=false}
// True while the tool is in the hand; before that it waits to be clicked.
function inTheHand(s,dt){
 if(s.held)return true
 glide(s.tool,s.rest.p,s.rest.q,dt,11);ray.setFromCamera(cur,tableCam);const over=ray.intersectObject(s.tool).length>0||flatFar(handOn(s.rest.p.y),s.tool.position)<.09;craft.hot=over
 hint(0,placeP.copy(s.rest.p).setY(.004),.075);if(over&&cur.hit){s.held=true;cur.down=false;sound('lift');sound('metal',.06,.35)}return false
}
const stepKinds={
 // Drag loose parts to where they belong; they drop into place when let go near it.
 fitUp:(tip,list,ordered=false)=>({tip,list,
  begin(){for(const q of list){q.a=poseAt(q.from);q.b=poseAt(q.to);q.o=thing(q.name,0,0,0,0,work,q.size);if(q.mid)for(const m of q.o.children)m.position.set(-q.mid[0],-q.mid[1],-q.mid[2]);if(q.unlit)dark3(q.o);q.o.position.copy(q.a.p);q.o.quaternion.copy(q.a.q);q.set=false;q.ghost=q.o.clone();q.ghost.traverse(m=>{if(m.isMesh){m.material=toolGhostMat;m.castShadow=false}});q.ghost.position.copy(q.b.p);q.ghost.quaternion.copy(q.b.q);q.ghost.visible=false;work.add(q.ghost)}},
  tick(dt){
   const free=list.filter(q=>!q.set),can=ordered?free.slice(0,1):free
   if(!this.held){
    let best=.1;this.over=null;ray.setFromCamera(cur,tableCam);const seen=ray.intersectObjects(can.map(q=>q.o))[0];if(seen)this.over=can.find(q=>q.o===seen.object.parent)
    else for(const q of can){const d=flatFar(handOn(q.o.position.y+.03),q.o.position);if(d<best){best=d;this.over=q}}
    if(this.over&&cur.hit){this.held=this.over;this.since=0;this.stick=false;sound('lift',0,.8)}
   }else this.since+=dt
   const h=this.held;craft.hot=!!(h||this.over);for(const q of list)q.ghost.visible=q===h
   if(h){
    const p=handOn(h.b.p.y+.05),near=flatFar(p,h.b.p);if(near<.07)p.lerp(h.b.p,.55).setY(h.b.p.y+.035);glide(h.o,p,h.b.q,dt,18)
    const drop=this.stick?cur.hit:cur.let
    if(drop){if(near<.07){h.set=true;h.land=0;this.held=null}else if(!this.stick&&this.since<.25)this.stick=true;else{h.a.p.set(clamp(p.x,-.6,.62),h.a.p.y,clamp(p.z,-.3,.2));this.held=null;sound('knock',0,.4)}}
   }else can.forEach((q,i)=>i<4&&hint(i,placeP.copy(q.o.position).setY(q.o.position.y+.002),q.ring||.05))
   for(const q of list){
    if(q.set){glide(q.o,q.b.p,q.b.q,dt,24);if(q.land===0&&q.o.position.distanceTo(q.b.p)<.004){q.land=1;sound(q.sound||'crate',0,.6);spray3(q.b.p,8,q.dust||sawdust,.35);nudge(.5);q.after?.()}}
    else if(q!==h)glide(q.o,q.a.p,q.a.q,dt,12)
   }
   return list.every(q=>q.land)
  },
  done(){for(const q of list){q.o.position.copy(q.b.p);q.o.quaternion.copy(q.b.q);q.ghost.visible=false;q.set=true;q.land=1;q.after?.()}}}),
 // Hold to raise the hammer, let go to strike. show(i,k) puts nail i a share k of the way in.
 nail:(tip,spots,{by='hammer',piece='nail',proud=.044,show,dust=sawdust,noise='build1',upright=false}={})=>({tip,deep:spots.map(()=>0),
  begin(){this.pins=piece?spots.map(([px,py,pz])=>thing(piece,px,py+proud,pz)):[];this.lift=.25;takeTool(this,by,upright?[0]:undefined);this.put()},
  put(){spots.forEach((s,i)=>{if(piece)this.pins[i].position.y=s[1]+proud*(1-this.deep[i]);else show(i,this.deep[i])})},
  tick(dt){
   const left=spots.map((_,i)=>i).filter(i=>this.deep[i]<1);if(!left.length){this.lift=Math.min(.5,this.lift+dt*4);return (this.tail=(this.tail||0)+dt)>.25}
   if(!inTheHand(this,dt))return
   const high=i=>spots[i][1]+(piece?proud*(1-this.deep[i]):.0),p=handOn(high(left[0])).clone(),at=left.reduce((m,i)=>Math.hypot(p.x-spots[i][0],p.z-spots[i][2])<Math.hypot(p.x-spots[m][0],p.z-spots[m][2])?i:m,left[0]),near=Math.hypot(p.x-spots[at][0],p.z-spots[at][2])<(this.falling?.09:.06)
   craft.hot=near;left.forEach((i,n)=>n<8&&hint(n,placeP.set(spots[i][0],high(i)+.002,spots[i][2]),i===at&&near?.017:.013))
   if(this.falling){
    this.lift-=dt*15
    if(this.lift<=0){this.lift=0;this.falling=false
     if(near){this.deep[at]=Math.min(1,this.deep[at]+.2+.42*this.power);if(this.deep[at]>.93)this.deep[at]=1;sound(noise,0,.6+.5*this.power);spray3(placeP.set(spots[at][0],high(at),spots[at][2]),4+6*this.power,dust,.45);if(this.power>.6)spray3(placeP,3,sparkle,.7,.0014,.35);nudge(.4+this.power);this.put();if(this.deep[at]===1)sound('metal',.04,.5)}
     else{sound('knock',0,.6);nudge(.4)}}
   }else if(cur.down)this.lift=Math.min(1,this.lift+dt*3.4);else if(cur.let&&this.lift>.3){this.power=clamp((this.lift-.25)/.7,0,1);this.falling=true}else this.lift=mix(this.lift,.25,1-Math.exp(-9*dt))
   if(near)p.set(spots[at][0],high(at),spots[at][2]);else p.y=spots[at][1]+.01
   // The face of the head comes down layFlat on the nail, handle toward the keeper's right hand.
   if(upright){p.y+=this.lift*.09-.02*Number(!this.falling&&!near);glide(this.tool,p,placeQ.identity(),dt,this.falling?60:26);return}
   const q=placeQ.setFromEuler(placeE.set(-Math.PI/2+this.lift*.95,.55,0)),head=new V3(0,.215,by==='mallet'?-.066:-.072).applyQuaternion(q);p.y+=this.lift*.1;glide(this.tool,p.sub(head),q,dt,this.falling?60:26)
  },
  done(){this.deep.fill(1);this.put()}}),
 // Put the spanner on a nut and circle clockwise.
 boltUp:(tip,spots,{piece='nut',down=.018,studs=true,turns=1.15}={})=>({tip,deep:spots.map(()=>0),on:-1,yaw:.5,
  begin(){this.nuts=spots.map(([px,py,pz],i)=>{if(studs)thing('stud',px,py-.02,pz,i);const o=thing(piece,px,py+down,pz,i*.7);return o});this.bring?.();takeTool(this,'spanner')},
  put(){spots.forEach((s,i)=>{this.nuts[i].position.y=s[1]+down*(1-this.deep[i])})},
  tick(dt){
   const left=spots.map((_,i)=>i).filter(i=>this.deep[i]<1);if(!left.length)return (this.tail=(this.tail||0)+dt)>.25
   if(!inTheHand(this,dt))return
   const p=handOn(spots[0][1]+.02).clone(),far=i=>Math.hypot(p.x-spots[i][0],p.z-spots[i][2]),at=left.reduce((m,i)=>far(i)<far(m)?i:m,left[0])
   if(!cur.down||this.deep[this.on]>=1)this.on=-1;if(cur.hit&&far(at)<.08){this.on=at;this.was=null;sound('gear')}
   const i=this.on>=0?this.on:far(at)<.08?at:-1;craft.hot=i>=0;left.forEach((k,n)=>hint(n,placeP.set(spots[k][0],spots[k][1]+down*(1-this.deep[k])+.022,spots[k][2]),k===i?.034:.027))
   if(this.on>=0&&far(i)>.022){
    const a=Math.atan2(p.x-spots[i][0],p.z-spots[i][2]),turn=this.was===null?0:wrap(a-this.was);this.was=a;this.yaw=a
    if(turn<0){this.deep[i]=Math.min(1,this.deep[i]-turn/(tau*turns));this.nuts[i].rotation.y+=turn;this.click=(this.click||0)-turn;if(this.click>.42){this.click=0;sound('gear',0,1.6);nudge(.12)}this.put()
     if(this.deep[i]>=1){sound('metal',0,.9);spray3(placeP.copy(this.nuts[i].position).setY(spots[i][1]+.03),6,sparkle,.5,.0014,.4);nudge(.7)}}
   }
   // The jaw sits on the nut and the handle follows the hand.
   const q=placeQ.setFromEuler(placeE.set(-Math.PI/2,this.yaw,0)),jaw=new V3(0,.224,0).applyQuaternion(q);if(i>=0)p.set(spots[i][0],spots[i][1]+down*(1-this.deep[i])+.013,spots[i][2]);else p.y+=.02;glide(this.tool,p.sub(jaw),q,dt,30)
  },
  done(){this.deep.fill(1);this.put()}}),
 // Set the saw on the line and drag it back and forth.
 saw:(tip,[lx,ly,lz],high=.07,end='offcut')=>({tip,cut:0,
  begin(){this.off=thing(end,lx,ly,lz);takeTool(this,'saw',[.012,1.25]);this.tool.rotation.z=1.5;this.rest.q.copy(this.tool.quaternion)},
  tick(dt){
   if(this.cut>=1){
    // The end drops off and rolls aside.
    const t=this.tail=(this.tail||0)+dt,o=this.off;o.position.set(lx+.05*ease(0,.45,t),Math.max(0,ly-2.4*t*t),lz+.02*t);o.rotation.set(0,-.25*ease(0,.5,t),-.5*Math.sin(Math.PI*clamp(t/.35,0,1)));if(ly-2.4*t*t<=0&&!this.hit){this.hit=true;sound('wood',0,1);nudge(.6);spray3(o.position,10,sawdust,.3)}
    glide(this.tool,this.rest.p,this.rest.q,dt,8);return t>.75}
   if(!inTheHand(this,dt))return
   const p=handOn(ly+high).clone(),near=Math.abs(p.x-lx)<.09,edge=ly+high*(1-this.cut);craft.hot=near;hint(0,placeP.set(lx,ly+high+.004,lz),.03)
   const z1=clamp(p.z,lz-.14,lz+.14),moved=Math.abs(z1-(this.z??z1));this.z=z1
   if(near&&cur.down&&moved){this.cut=Math.min(1,this.cut+moved*.62);this.run=(this.run||0)+moved;if(this.run>.085){this.run=0;sound('saw',0,.8+.3*Math.random());spray3(placeP.set(lx,edge,lz+.043),4,sawdust,.22,.0024,2.2)}}
   if(near)p.set(lx,edge+(cur.down?0:.022),z1+.02);else p.y+=.06;glide(this.tool,p,placeQ.setFromEuler(placeE.set(.06,0,0)),dt,28)
  },
  done(){this.off.position.set(lx+.05,0,lz);this.off.rotation.y=-.25}}),
 // Hold to tip the vessel over each spot until it is full.
 pourUp:(tip,spots,{by,fill,size=1,tall=1,lip,lie=[0,0],time=.62,color,scale=1,way=1})=>({tip,full:spots.map(()=>0),tip2:0,
  begin(){this.pools=spots.map(([px,py,pz],i)=>thing(fill,px,py,pz,i*2.1));takeTool(this,by,lie,scale);this.stream=new T.Mesh(pourGeo,own(new T.MeshStandardMaterial({color,roughness:.55,emissive:fill==='lead'?0xff7a20:0,emissiveIntensity:1.4})));this.stream.visible=false;work.add(this.stream);this.put()},
  put(){this.pools.forEach((o,i)=>{const k=this.full[i];o.visible=k>0;o.scale.set(size*Math.sqrt(k)||1e-3,size*tall*k||1e-3,size*Math.sqrt(k)||1e-3)})},
  tick(dt){
   const left=spots.map((_,i)=>i).filter(i=>this.full[i]<1);this.stream.visible=false;if(!left.length){glide(this.tool,this.rest.p,this.rest.q,dt,7);return (this.tail=(this.tail||0)+dt)>.5}
   if(!inTheHand(this,dt))return
   const p=handOn(spots[0][1]).clone(),far=i=>Math.hypot(p.x-spots[i][0],p.z-spots[i][2]),at=left.reduce((m,i)=>far(i)<far(m)?i:m,left[0]),near=far(at)<.06;craft.hot=near
   left.forEach((i,n)=>hint(n,placeP.set(spots[i][0],spots[i][1]+.003,spots[i][2]),.03*Math.max(.6,size)));if(near)p.lerp(placeP.set(spots[at][0],p.y,spots[at][2]),.7)
   this.tip2=mix(this.tip2,Number(cur.down),1-Math.exp(-9*dt))
   const q=placeQ.setFromEuler(placeE.set(0,0,this.tip2*1.05*way)),mouth=new V3(...lip).multiplyScalar(scale).applyQuaternion(q),ground=p.y;p.y+=.1;glide(this.tool,placeP.copy(p).sub(mouth),q,dt,22)
   if(this.tip2>.6){
    mouth.add(this.tool.position);const tall2=Math.max(.01,mouth.y-ground);this.stream.visible=true;this.stream.position.set(mouth.x-.004,ground+tall2/2,mouth.z);this.stream.scale.set(.7+.25*Math.sin(clock*23),tall2,.7+.2*Math.cos(clock*19))
    if((this.glug=(this.glug||0)-dt)<0){this.glug=.55;sound('refuel',0,.7)}
    if(near){this.full[at]=Math.min(1,this.full[at]+dt/time);this.put();if(this.full[at]===1)sound('chew',0,1.2)}else if(Math.random()<.4)spray3(placeP.set(mouth.x,ground+.01,mouth.z),1,color,.2,.003)
   }
  },
  done(){this.full.fill(1);this.put()}}),
 // Rub the dirt off, or with a color: brush paint on.
 wipe:(tip,spots,color)=>({tip,left:spots.map(()=>1),
  begin(){this.marks=spots.map(([px,py,pz,s=.05,turnBy],i)=>{const o=new T.Mesh(smudgeGeo,own((color?paintMat:smudgeMat).clone()));if(color){o.material.color.set(color);o.material.opacity=0;}o.position.set(px,py+.0025+i*.0002,pz);if(turnBy)o.quaternion.copy(turnBy);else o.rotation.y=color?i*.5:i*1.7;o.scale.setScalar(s*2);work.add(o);return o});if(!color){const [tx,,tz]=side(-.8,-.05);thing('tinpolish',tx,0,tz,.6)}takeTool(this,color?'brush':'rag',color?[.014,.5,layFlat]:[0,.4])},
  tick(dt){
   const p=handOn(spots[0][1]).clone();if(!this.left.some(k=>k>0)){glide(this.tool,this.rest.p,this.rest.q,dt,9);return (this.tail=(this.tail||0)+dt)>.45}
   if(!inTheHand(this,dt))return
   let y=0,best=.09;spots.forEach(([px,py,pz],i)=>{const d=Math.hypot(p.x-px,p.z-pz);if(d<best){best=d;y=py}});craft.hot=best<.07;const moved=this.was?flatFar(p,this.was):0;(this.was??=new V3()).copy(p)
   if(cur.down&&moved){spots.forEach(([px,,pz,s=.05],i)=>{if(this.left[i]<=0||Math.hypot(p.x-px,p.z-pz)>s+.035)return;this.left[i]=Math.max(0,this.left[i]-moved*4.2);this.marks[i].material.opacity=color?1-this.left[i]:this.left[i]*.9;if(!this.left[i]){this.marks[i].visible=!!color;if(!color)sound('start',0,1.3);spray3(this.marks[i].position,7,sparkle,.4,.0013,.5)}})
    this.run=(this.run||0)+moved;if(this.run>.13){this.run=0;sound('rub',0,.8+.4*Math.random())}}
   let n=0;spots.forEach(([px,py,pz,s=.05],i)=>{if(this.left[i]>0&&n<hints.length)hint(n++,placeP.set(px,py+.004,pz),s*.8)})
   p.y=y+(cur.down?.001:.03);if(color){glide(this.tool,p,placeQ.setFromEuler(placeE.set(.55,-.5+Math.sin(p.x*20)*.2,0)),dt,26);return}glide(this.tool,p,placeQ.setFromEuler(placeE.set(0,.3+Math.sin(p.x*20+p.z*17)*.25,0)),dt,26)
  },
  done(){this.marks.forEach(o=>{o.visible=!!color;o.material.opacity=1})}}),
 // Needle from hole to hole.
 stitch:(tip,spots,{by='needle',mat=threadMat,wide=1,eye:[ex,ey]=[0,.08]}={})=>({tip,n:0,
  begin(){this.threads=spots.slice(1).map((b,i)=>{const a=spots[i],o=new T.Mesh(threadGeo,mat);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2+.0032,(a[2]+b[2])/2);o.scale.set(wide,by==='pen'?.3:wide,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));o.lookAt(b[0]*2-a[0]-(b[0]-a[0]),b[1]+.0032,b[2]);o.castShadow=true;o.visible=false;work.add(o);return o});this.line=new T.Mesh(threadGeo,mat);this.line.visible=false;work.add(this.line);takeTool(this,by,[.006,.9,Math.PI/2])},
  tick(dt){
   if(this.n>=spots.length){this.line.visible=false;glide(this.tool,this.rest.p,this.rest.q,dt,8);return (this.tail=(this.tail||0)+dt)>.35}
   if(!inTheHand(this,dt))return
   const s=spots[this.n],p=handOn(s[1]).clone(),far=Math.hypot(p.x-s[0],p.z-s[2]);craft.hot=far<.035;hint(0,placeP.set(s[0],s[1]+.002,s[2]),.0135);this.dip=Math.max(0,(this.dip||0)-dt*5)
   if(far<.035&&(cur.hit||cur.down&&!this.dip)){if(this.n)this.threads[this.n-1].visible=true;this.n++;this.dip=1;sound('stitch');sound('rustle',.05,.25);nudge(.15)}
   if(craft.hot)p.set(s[0],s[1],s[2]);p.y+=.012-.018*Math.sin(this.dip*Math.PI);glide(this.tool,p,placeQ.setFromEuler(placeE.set(.5,-.5,0)),dt,30)
   // The loose thread runs from the last hole to the eye of the needle.
   const a=spots[this.n-1];if(this.line.visible=!!a&&by!=='pen'){const eye=new V3(ex,ey,0).applyQuaternion(this.tool.quaternion).add(this.tool.position),from=placeP.set(...a);this.line.position.copy(from).lerp(eye,.5);this.line.scale.set(.7*wide,.7*wide,from.distanceTo(eye));this.line.lookAt(eye)}
  },
  done(){this.threads.forEach(o=>o.visible=true)}}),
 // Hold on the ring and go round and round: winds rope, reels line, opens valves. show(k,turned) moves the thing itself.
 crank:(tip,[cx,cy,cz],{turns=2.5,show,noise='gear',rope,r=.05}={})=>({tip,wound:0,sum:0,
  begin(){if(rope){this.line=new T.Mesh(threadGeo,ropeMat);this.line.visible=false;work.add(this.line)}show(0,0)},
  tick(dt){
   if(this.line)this.line.visible=false;if(this.wound>=1)return (this.tail=(this.tail||0)+dt)>.35
   const p=handOn(cy),far=Math.hypot(p.x-cx,p.z-cz);if(cur.hit&&far<r*2.2){this.going=true;this.was=null;sound('lift',0,.6)}if(!cur.down)this.going=false;craft.hot=this.going||far<r*2.2
   if(this.going&&far>.008){const a=Math.atan2(p.x-cx,p.z-cz),turn=this.was===null?0:wrap(a-this.was);this.was=a;this.sum+=turn;const k=Math.min(1,Math.max(this.wound,Math.abs(this.sum)/(tau*turns)));this.click=(this.click||0)+Math.abs(turn);if(this.click>1.1){this.click=0;sound(noise,0,.9);nudge(.1)}this.wound=k;show(k,this.sum);if(k===1){sound('metal',0,.7);nudge(.6)}}
   if(this.line&&this.going){const e=new V3(p.x,p.y,p.z),f=new V3(cx,cy,cz);this.line.visible=true;this.line.position.copy(e).lerp(f,.5);this.line.scale.set(2.2,2.2,e.distanceTo(f));this.line.lookAt(e)}
   hint(0,placeP.set(cx,cy,cz),r);if(!this.going){const a=clock*3;hint(1,placeP.set(cx+Math.sin(a)*r,cy,cz-Math.cos(a)*r),.011)}
  },
  done(){this.wound=1;if(this.line)this.line.visible=false;show(1,this.sum)}})
}
const pourGeo=new T.CylinderGeometry(.0048,.0034,1,10),threadGeo=new T.CylinderGeometry(.0017,.0017,1,6).rotateX(Math.PI/2),threadMat=new T.MeshStandardMaterial({color:0xe6d6ac,roughness:.9}),smudgeGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const smudgeMat=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),roll=Math.random;for(let i=0;i<150;i++){const a=roll()*tau,r=roll()**.7*44,s=3+roll()*13*(1-r/60),px=64+Math.cos(a)*r,py=64+Math.sin(a)*r*.8,f=g.createRadialGradient(px,py,0,px,py,s);f.addColorStop(0,'rgba(24,18,12,.62)');f.addColorStop(1,'rgba(38,30,22,0)');g.fillStyle=f;g.fillRect(px-s,py-s,s*2,s*2)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,transparent:true,opacity:.95,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2})})()
const paintMat=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.lineCap='round';g.strokeStyle='#fff';for(let i=0;i<34;i++){const py=20+i*2.7,w=Math.sqrt(1-((py-64)/52)**2)*52;g.lineWidth=3+Math.random()*3;g.globalAlpha=.75+Math.random()*.25;g.beginPath();g.moveTo(64-w*(.86+Math.random()*.2),py);g.quadraticCurveTo(64,py+Math.random()*4-2,64+w*(.86+Math.random()*.2),py+Math.random()*3);g.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.42,polygonOffset:true,polygonOffsetFactor:-3})})()
const ropeMat=new T.MeshStandardMaterial({color:0xb89a62,roughness:1}),inkMat3=new T.MeshStandardMaterial({color:0x14202c,roughness:.7}),copperMat=new T.MeshStandardMaterial({color:0xc8743a,roughness:.3,metalness:.8}),lineMat3=new T.MeshStandardMaterial({color:0xe9e2cc,roughness:.6})
let jolt3=0;const nudge=k=>{if(!calm())jolt3=Math.max(jolt3,k)}
// ---- One little job for every upgrade: where the keeper stands [eye x, y, z, looking at x, y, z] and what lies on the bench.
const zed=-.09,round3=(a,r,y)=>[Math.cos(a)*r,y,zed+Math.sin(a)*r],ringOfUp=(n,r,y,a0=0)=>Array.from({length:n},(_,i)=>round3(i*tau/n+a0,r,y))
const {fitUp,nail,boltUp,saw,pourUp,wipe,stitch,crank}=stepKinds
// Turns of rope round a joint; the k'th share of them is there.
function lash(joints,r=.03){const g=own(new T.TorusGeometry(r,.0036,6,18)),all=joints.flatMap(([px,py,pz])=>Array.from({length:8},(_,i)=>{const o=new T.Mesh(g,ropeMat);o.position.set(px,py,pz);o.rotation.set(0,(i%2?1:-1)*.78+(i>>1)*.07-.1,(i%3-1)*.06);o.scale.set(1.25,1.18+.02*i,1);o.castShadow=true;work.add(o);return o}));return k=>all.forEach((o,i)=>o.visible=i%8<k*8)}
// A small flame; set its size from 0 to 1.
function flame3(px,py,pz,size=.03,color=0xffa53a){const o=new T.Group();for(const [s,c] of [[1,color],[.55,0xfff0c0]]){const m=new T.Mesh(flameGeo,own(new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false})));m.scale.set(size*s,size*2.1*s,size*s);o.add(m)}o.position.set(px,py,pz);work.add(o);o.children[0].onBeforeRender=()=>{const w=1+.09*Math.sin(clock*21)+.06*Math.sin(clock*33);o.children[0].scale.y=size*2.1*w};return k=>{o.visible=k>0;o.scale.setScalar(k||1e-3);lamp3.color.set(color);lamp3.position.set(px,py+size*1.6,pz);lamp3.intensity=k*.5}}
const flameGeo=new T.LatheGeometry([[0,0],[.35,.1],[.5,.3],[.42,.55],[.2,.82],[0,1]].map(([a,b])=>new T.Vector2(a,b)),14)
const dark3=o=>{o.traverse(m=>{if(m.material===grain.glow)m.visible=false});return o},lit3=o=>o.traverse(m=>{m.visible=true})
const putty={by:'puttypail',fill:'putty',size:.5,tall:.4,lip:[-.085,.106,0],color:0xc8552a,time:.42},oil={by:'oilcan',fill:'oilpool',lip:[.12,.335,0],color:0x8a5a18,scale:.5,way:-1,time:1.1},mortar3={by:'mortarpail',fill:'mortar',size:1.15,tall:.42,lip:[-.085,.106,0],color:0xa9a292}
const pot=name=>{const [a,,b]=side(-.8,.02);thing(name,a,0,b,.4,work,.75)}
// A paper with real writing on it for the harbour master.
const contract=(()=>{const c=document.createElement('canvas');c.width=768;c.height=560;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return {draw(){g.fillStyle='#d9c69a';g.fillRect(0,0,768,560);for(let i=0;i<500;i++){g.fillStyle='rgba(110,80,40,'+Math.random()*.07+')';g.fillRect(Math.random()*768,Math.random()*560,2+Math.random()*22,1.5)}
  g.strokeStyle=g.fillStyle='#2a3a44';g.lineWidth=2;g.strokeRect(26,26,716,508);g.lineWidth=1;g.strokeRect(34,34,700,492);const font=getComputedStyle(document.body).fontFamily;g.textAlign='center';g.font='600 44px '+font;g.fillText('North Channel Harbour',384,98);g.font='25px '+font;['For every night the light is kept,','the first ship guided safely in','shall land one crate more than its due.'].forEach((s,i)=>g.fillText(s,384,160+i*38));g.textAlign='left';g.font='22px '+font;g.fillText('Keeper',70,440);g.beginPath();g.moveTo(70,410);g.lineTo(470,410);g.stroke();t.needsUpdate=true
  const o=new T.Mesh(sheetGeo,this.mat??=new T.MeshStandardMaterial({map:t,roughness:.95,side:T.DoubleSide}));o.castShadow=o.receiveShadow=true;return o}}})()
const stonesUp=()=>{
 const X=.121,lay=fitUp('Lay the stones',[0,1].map(i=>({name:'ashblock'+i,from:side(i?.72:-.72,-.12,.012,i?.1:-.1),to:[i?X:-X,.082,zed],dust:crumb,sound:'thud',ring:.15})))
 return {lay,mortar:()=>pourUp('Pour the mortar',[[-.19,-.07],[-.08,.06],[.08,-.06],[.19,.07]].map(([a,b])=>[a,.062,zed+b]),mortar3),
  level:nail('Tap them level with the mallet',[[-X-.03,.196,zed+.03],[X+.03,.196,zed+.03]],{by:'mallet',piece:'',dust:crumb,noise:'thud',show:(i,k)=>{const o=lay.list[i].o;o.position.y=.082-.012*k;o.rotation.z=(i?-1:1)*.035*(1-k);o.rotation.x=.025*(1-k)}})}
}
const plans3={
 burner:[[.16,.44,.62,0,.13,zed],()=>{
  thing('seat',0,0,zed);const burn=flame3(0,.325,zed,.032);burn(0);const last=pourUp('Fill the cup with oil',[[.155,.046,zed+.114]],{...oil,size:.42,tall:.3});last.end=()=>burn(1)
  return [fitUp('Stand the new burner on the lamp',[{name:'burner',size:.3,from:side(.62,-.1,.002),to:[0,.046,zed],sound:'metal',ring:.07,dust:crumb}]),boltUp('Bolt it down',ringOfUp(3,.088,.046,.5)),last]}],
 vapour:[[-.36,.38,.52,0,.12,zed],()=>{
  thing('seat',0,0,zed);const burn=flame3(0,.31,zed,.026,0x6fb4ff),knob=thing('brassnut',-.15,.13,zed+.1,0,work,1.7);knob.visible=false;burn(0)
  return [fitUp('Set the coil and its copper pipe',[{name:'vapour',size:.15,from:side(.62,.1,0,1),to:[0,.046,zed,.4],sound:'metal',ring:.06,dust:crumb},{name:'pipe',size:.8,from:side(.5,-.5,0,.4),to:[-.255,.0,zed+.1],sound:'metal',ring:.09,after:()=>knob.visible=true}],true),boltUp('Tighten the lamp foot',ringOfUp(3,.088,.046,2.2)),
   crank('Open the valve slowly',[-.15,.15,zed+.1],{turns:2,r:.04,show:(k,a)=>{knob.rotation.y=a;burn(k)}})]}],
 prism:[[0,.8,.3,0,.03,zed],()=>{thing('cradle',0,0,zed)
  return [pourUp('Lay putty round the ring',ringOfUp(6,.187,.036),putty),fitUp('Lower the prisms into it',[{name:'prismring',size:.235,mid:[0,1.849,0],from:side(.72,-.1,.0),to:[0,.0425,zed],sound:'stock',ring:.16,dust:sparkle}]),wipe('Polish the glass',ringOfUp(5,.168,.127,.4).map(p=>[...p,.036]))]}],
 lens:[[.34,.52,.58,0,.035,zed],()=>{
  const rows=[-.107,0,.107];thing('lensframe',0,0,zed);const bars=boltUp('Screw down the brass bars',[-1,1].flatMap(s=>[-1,1].map(k=>[s*.25,.059,zed+k*.172])),{piece:'brassnut',turns:.8});bars.bring=()=>{thing('clip',.25,.052,zed);thing('clip',-.25,.052,zed,Math.PI)}
  return [pourUp('Lay the putty bed',rows.flatMap(z=>[-.1,.1].map(k=>[k,.034,zed+z])),putty),fitUp('Set the prisms in their frame',rows.map((z,i)=>({name:'prism'+i,from:side(.74,.35-i*.42,.014,.06*(i-1)),to:[0,.036,zed+z],sound:'stock',ring:.06,dust:sparkle}))),bars,
   wipe('Polish the glass',[[-.13,.082,zed-.107,.045],[.1,.082,zed-.1,.045],[-.05,.083,zed,.045],[.15,.083,zed+.005,.04],[-.14,.082,zed+.107,.045],[.06,.082,zed+.11,.045]])]}],
 arc:[[-.2,.62,.44,0,.05,zed],()=>{
  thing('cradle',0,0,zed);const spark=flame3(0,.15,zed,.024,0xa8ccff),rods=[-1,1].map(s=>({name:'carbon',from:side(.62,-.05-.3*s,.008,.5,layFlat),to:[s*.014,.15,zed,0,0,-s*.75],sound:'stock',ring:.05,dust:crumb}));spark(0)
  return [fitUp('Lower the lamp into its ring',[{name:'arclamp',size:.58,mid:[0,2.2,0],unlit:true,from:side(.68,.1,.002),to:[0,.036,zed],sound:'metal',ring:.16,dust:crumb}]),stitch('Run the copper wire',[1,2,3,4,5,6].map(i=>round3(i*tau/5,.122,.122)),{by:'pliers',mat:copperMat,wide:1.3,eye:[0,.01]}),fitUp('Set the two carbons',rods),
   crank('Close the gap until it sparks',[0,.16,zed],{turns:2,r:.045,show:(k,a)=>{for(const [i,q] of rods.entries())if(q.o)q.o.position.x=q.b.p.x*(1-.35*k);spark(k>.9?1:0);if(k>.5&&craft?.step)spray3(placeP.set(0,.15,zed),2,0xcfe4ff,.6,.0014,.3)}})]}],
 wide:[[0,.68,.46,0,.03,zed],()=>{
  thing('cradle',0,0,zed);const bowl=(a,b)=>[a,.194-Math.sqrt(.185**2-a*a-b*b),zed+b],tilt=p=>new T.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(-p[0],.194-p[1],zed-p[2]).normalize()),spots=[[-.07,.02],[.05,-.05],[.085,.045],[-.02,.07]].map(p=>bowl(...p)),marks=spots.map((p,i)=>{const o=new T.Mesh(smudgeGeo,own(smudgeMat.clone()));o.position.set(...p);o.position.y+=.003;o.quaternion.copy(tilt(p));o.visible=false;work.add(o);return o})
  const beat=nail('Beat out the dents',spots,{by:'mallet',piece:'',dust:sparkle,noise:'metal',show:(i,k)=>{marks[i].visible=k<1;marks[i].scale.setScalar(.075*(1-k*.6))}})
  return [fitUp('Lay the reflector in its ring',[{name:'reflector',size:.24,mid:[0,1.51,0],from:side(.7,.05,.192,0,Math.PI/2),to:[0,.192,zed,0,Math.PI/2],sound:'metal',ring:.14,dust:crumb}]),beat,wipe('Polish it like a mirror',[[-.09,-.04],[0,.01],[.09,0],[0,.085],[.02,-.085]].map(p=>bowl(...p)).map(p=>[...p,.036,tilt(p)]))]}],
 throat:[[.1,.6,.4,0,.05,zed],()=>{
  thing('seat',0,0,zed);const beam=new T.Mesh(own(new T.CircleGeometry(.05,32).rotateX(layFlat)),own(new T.MeshBasicMaterial({color:0xffe9b0})));beam.position.set(0,.112,zed);work.add(beam);lamp3.color.set(0xffd890);lamp3.position.set(0,.2,zed)
  const show=(k,a)=>{beam.visible=k>0;beam.scale.setScalar(.15+.85*k);beam.rotation.y=a||0;lamp3.intensity=k*.7};show(0)
  return [fitUp('Set the condenser on the lamp',[{name:'condenser',from:side(.68,.0,.004,.4),to:[0,.046,zed],sound:'metal',ring:.12,dust:crumb}]),boltUp('Bolt it down',ringOfUp(4,.1,.056,.78)),crank('Open the shutter',[0,.17,zed],{turns:2,r:.075,show})]}],
 tank:[[.2,.42,.62,0,.12,zed],()=>{thing('sheetiron',0,0,zed)
  return [fitUp('Stand the tank on its plate',[{name:'tank',size:.24,from:side(.66,-.02,.002,.3),to:[0,.013,zed],sound:'metal',ring:.09,dust:crumb}]),boltUp('Bolt the plate down',[[-.2,.013,zed+.09],[.2,.013,zed+.09],[-.2,.013,zed-.09],[.2,.013,zed-.09]],{turns:.8}),pourUp('Fill it to the top',[[0,.272,zed]],{...oil,size:.5,tall:.3,time:1.6})]}],
 pump:[[.34,.4,.54,.03,.11,zed],()=>{
  thing('signboard',0,0,zed);const pool=thing('oilpool',.15,.026,zed,0);pool.visible=false;let body
  return [fitUp('Stand the pump on the boards',[{name:'pump',size:.24,from:side(.62,-.2,.002,.4),to:[-.02,.024,zed],sound:'metal',ring:.07,dust:crumb,after(){body=this.o}}]),nail('Nail its foot down',[[-.075,.024,zed],[-.02,.024,zed+.065],[.035,.024,zed-.045]]),
   crank('Pump until the oil runs',[-.02,.3,zed],{turns:3,r:.05,noise:'refuel',show:(k,a)=>{if(body)body.rotation.z=.03*Math.sin(a*2)*(k<1?1:0);pool.visible=k>.3;const s=Math.max(.01,(k-.3)*1.5);pool.scale.set(s,.3*s,s)}})]}],
 bells:[[-.2,.4,.62,0,.12,zed],()=>{
  const buoy=thing('buoy',0,.09,zed,.4,work,.12);dark3(buoy);const ring=nail('Try the bell',[[0,.285,zed]],{by:'mallet',piece:'',dust:sparkle,noise:'bell',show:(i,k)=>{buoy.rotation.z=.05*Math.sin(k*9)*(1-k)}});ring.end=()=>lit3(buoy);pot('whitepot')
  return [wipe('Paint the deck white',ringOfUp(6,.088,.122,.2).map(p=>[...p,.05]),0xe6e0cc),fitUp('Hook on the chain',[{name:'chain',from:side(.6,-.2,.008,.4),to:[.17,.008,zed+.07],sound:'metal',ring:.1,dust:crumb}]),ring]}],
 brace:[[0,.63,.71,0,.035,-.055],()=>{
  const X=-.1,Y=.05,H=.12;thing('chock',X-.21,0,zed);thing('chock',X+.19,0,zed);thing('beam',X,Y,zed)
  return [saw('Saw off the end',[X+.31,Y,zed]),fitUp('Lay the crosspiece in its notch',[{name:'crossbeam',from:side(.72,-.1,.012,1.45),to:[X,H,zed,Math.PI/2,Math.PI],ring:.09}]),nail('Nail the joint',[[-1,-1],[1,1],[1,-1],[-1,1]].map(([a,b])=>[X+a*.023,H,zed+b*.022]))]}],
 keel:[[.4,.46,.52,0,.03,zed],()=>{thing('sheetiron',0,0,zed);pot('paintpot')
  return [fitUp('Lay the rib on its plate',[{name:'rib',from:side(.7,-.35,.004,.5),to:[0,.0085,zed],sound:'metal',ring:.12,dust:crumb}]),nail('Hammer in the rivets',[[-.1,.0165,zed+.031],[.1,.0165,zed+.031],[-.1,.0165,zed-.031],[.1,.0165,zed-.031]],{piece:'hobnail',proud:.02,dust:sparkle,noise:'metal'}),boltUp('Bolt the ends',[[-.21,.0085,zed+.075],[.21,.0085,zed+.075]]),wipe('Paint it with red lead',[[-.12,.0125,zed+.09,.055],[-.03,.0125,zed+.09,.055],[.06,.0125,zed+.09,.055],[.15,.0125,zed+.09,.055]],0x9c3a2a)]}],
 granite:[[-.24,.6,.62,0,.07,zed],()=>{
  thing('bedstone',0,0,zed);const {lay,level}=stonesUp()
  return [lay,level,fitUp('Drop in the iron cramp',[{name:'cramp',from:side(.6,-.5,.044,.3),to:[0,.195,zed],sound:'metal',dust:sparkle,ring:.07}]),pourUp('Seal it with molten lead',[[-.063,.195,zed],[.063,.195,zed]],{by:'ladle',fill:'lead',size:.42,tall:.5,lip:[-.058,.04,0],lie:[.004,.4],time:.9,color:0xffa04a})]}],
 mason:[[.26,.66,.56,.02,.03,zed],()=>{
  const at=[-.17,.17],rows=[-.12,.12];thing('pole',0,0,zed-.12);thing('pole',0,0,zed+.12);thing('poleend',.307,0,zed-.12);const wrapUp=lash(at.flatMap(a=>rows.map(b=>[a,.05,zed+b])),.036);wrapUp(0)
  return [saw('Saw the pole to length',[.31,0,zed+.12],.05,'poleend'),fitUp('Lay the crosspoles',at.map((a,i)=>({name:'crosspole',from:side(.72,.1-.4*i,.0,1.3),to:[a,.049,zed,Math.PI/2],sound:'wood',ring:.1}))),crank('Lash the joints with rope',[.17,.1,zed+.12],{turns:3,rope:true,noise:'rustle',show:wrapUp})]}],
 stakes:[[-.12,.46,.62,0,.06,zed],()=>{
  thing('sandbox',0,0,zed);const xs=[-.17,0,.17],wrapUp=lash(xs.map(a=>[a,.106,zed+.022]),.032);wrapUp(0)
  return [nail('Drive the spikes into the sand',xs.map(a=>[a,.155,zed]),{by:'mallet',piece:'post',proud:.075,dust:0xd8c49a,noise:'thud'}),fitUp('Lay the rail against them',[{name:'crosspole',from:side(.62,-.45,0,.3),to:[0,.082,zed+.043],sound:'wood',ring:.1}]),crank('Lash it tight with rope',[.17,.15,zed+.02],{turns:3,rope:true,noise:'rustle',show:wrapUp})]}],
 nets:[[0,.76,.34,0,.01,zed],()=>{
  thing('oilcloth',0,0,zed);thing('netpanel',0,.004,zed);pot('tarpot');const tear=[[-.055,-.05],[-.02,.02],[.0,-.055],[.03,.02],[.055,-.045],[.05,.05],[.01,-.01],[-.02,.065],[-.055,.02]]
  return [stitch('Knot the tear shut',tear.map(([a,b])=>[a,.006,zed+.01+b]),{by:'shuttle',mat:ropeMat,wide:.9,eye:[0,.12]}),fitUp('Tie on the cork floats',[-.2,-.07,.07,.2].map((a,i)=>({name:'cork',from:side(.62+.12*(i%2),.25-.22*i,0,i),to:[a,.0,zed-.155],sound:'rustle',ring:.04}))),wipe('Tar the foot rope',[-.21,-.14,-.07,0,.07,.14,.21].map(a=>[a,.016,zed+.151,.044]),0x1c1613)]}],
 fires:[[.3,.56,.52,0,.11,zed],()=>{
  thing('sheetiron',0,0,zed);let pan;const burn=flame3(0,.2,zed,.075,0xff7a24);burn(0);const last=pourUp('Pour on oil and stand back',[[0,.24,zed]],{...oil,size:.5,tall:.2,time:1});last.end=()=>{burn(1);if(pan)lit3(pan);sound('start')}
  return [fitUp('Stand the basket on its stone',[{name:'brazier',size:.2,unlit:true,from:side(.66,-.05,.026),to:[0,.036,zed],sound:'metal',ring:.09,dust:crumb,after(){pan=this.o}}]),fitUp('Stack the logs in it',[0,1,2].map(i=>({name:'log',size:.6,from:side(.55+.12*(i%2),-.2-.24*i,0,i*.5),to:[.008*(i-1),.185+.018*i,zed,i*1.05],ring:.06}))),last]}],
 gun:[[.44,.52,.6,.0,.17,zed],()=>{
  thing('seat',0,0,zed);const [rx,,rz]=side(-.52,-.2),drum=thing('reel',rx,0,rz,.6,work,1.7),yarn=new T.Mesh(own(new T.CylinderGeometry(1,1,.03,28).rotateX(Math.PI/2)),ropeMat),line=(k,a)=>{drum.rotation.z=-(a||0);yarn.scale.set(.025+.01*k,.025+.01*k,1)}
  drum.children.forEach(m=>m.position.y=-.04);drum.position.y=.07;drum.add(yarn);yarn.scale.set(.025,.025,1);yarn.position.z=-.002
  return [fitUp('Lower the gun onto its mount',[{name:'harpoon',size:.29,from:side(.55,-.2,.002,.5),to:[0,.046,zed,-.7],sound:'metal',ring:.08,dust:crumb}]),boltUp('Bolt it down',ringOfUp(4,.09,.046,.3),{turns:.8}),crank('Wind the line onto the drum',[rx,.16,rz],{turns:3,noise:'gear',show:line}),fitUp('Lay the bolts ready',[0,1,2].map(i=>({name:'harpoonbolt',from:side(.62,.1-.3*i,.002,1.2),to:[.2+.05*i,.002,zed+.12,-.25],sound:'metal',ring:.06,dust:sparkle})))]}],
 wall:[[0,.5,.76,0,.07,zed],()=>{thing('bedstone',0,0,zed);const {lay,mortar,level}=stonesUp();return [mortar(),lay,level]}],
 ram:[[.36,.62,.52,0,.13,zed],()=>{
  thing('bedstone',0,0,zed);for(const i of [0,1])thing('ashblock'+i,i?.121:-.121,.07,zed)
  return [fitUp('Lay the iron plate on the wall',[{name:'sheetiron',size:.9,from:side(.7,-.2,.002,.4),to:[0,.194,zed],sound:'metal',ring:.14,dust:crumb}]),nail('Drive in the iron pins',[[-.19,.206,zed+.02],[.19,.206,zed+.02],[-.07,.206,zed-.03],[.07,.206,zed-.03]],{piece:'hobnail',proud:.022,dust:sparkle,noise:'metal'}),fitUp('Lay the band across it',[{name:'band',size:.84,from:side(.62,-.5,.002,.3),to:[0,.206,zed+.075],sound:'metal',ring:.12,dust:crumb}]),boltUp('Bolt the band',[[-.16,.218,zed+.075],[.16,.218,zed+.075]])]}],
 harbour:[[0,.66,.36,0,.03,zed],()=>{
  thing('signboard',0,0,zed);const paper=contract.draw();paper.position.set(0,.026,zed);paper.scale.setScalar(1.15);work.add(paper);const px=(a,b)=>[(a/768-.5)*.36*1.15,.029,zed+(b/560-.5)*.262*1.15]
  const name=[[90,404],[118,352],[140,402],[166,372],[186,402],[214,368],[236,404],[268,356],[292,402],[340,380],[430,392]].map(p=>px(...p)),spot=px(620,430),wax=pourUp('Drip on the sealing wax',[spot],{by:'ladle',fill:'wax',size:.42,tall:.3,lip:[-.058,.04,0],lie:[.004,.4],time:1.1,color:0x9c2420})
  const ring=new T.Mesh(own(new T.RingGeometry(.007,.0125,24).rotateX(layFlat)),own(new T.MeshStandardMaterial({color:0x6e1512,roughness:.4})));ring.position.set(spot[0],.0375,spot[2]);ring.visible=false;work.add(ring)
  return [stitch('Sign the contract',name,{by:'pen',mat:inkMat3,wide:.75}),wax,nail('Press in the seal',[[spot[0],.036,spot[2]]],{by:'seal',piece:'',upright:true,dust:0x9c2420,noise:'knock',show:(i,k)=>{ring.visible=k>0;const o=wax.pools?.[0];if(o&&k)o.scale.set(.42*(1+.18*k),.42*.3*(1-.35*k),.42*(1+.18*k))}}),nail('Nail it to the board',[[40,40],[728,40],[40,520],[728,520]].map(p=>[px(...p)[0],.027,px(...p)[2]]),{piece:'hobnail',proud:.02})]}],
 line:[[-.06,.5,.52,-.05,.02,zed+.02],()=>{
  let spool;thing('rodblank',0,0,zed);const rings=[-.2,-.07,.06,.18,.3].map((a,i)=>[a,.04-i*.0016,zed])
  return [fitUp('Fit the reel to the rod',[{name:'reel',from:side(.6,-.4,0,.5),to:[-.29,.034,zed+.0],sound:'metal',ring:.06,after(){spool=this.o}}]),stitch('Thread the line through the rings',[[-.262,.07,zed],...rings],{by:'pliers',mat:lineMat3,wide:.55,eye:[0,.01]}),crank('Wind it in',[-.29,.115,zed],{turns:3,show:(k,a)=>{if(spool)spool.children.forEach(m=>{m.position.set(.04*Math.sin(a||0),.04-.04*Math.cos(a||0),0);m.rotation.z=a||0})}})]}],
 rake:[[.2,.7,.46,0,.02,zed],()=>{thing('oilcloth',0,0,zed);thing('netwhole',0,.012,zed)
  return [fitUp('Lay the poles along the net',[-1,1].map(s=>({name:'pole',size:.94,from:side(.62,-.2-.3*s,0,.8),to:[0,.0,zed+s*.158],sound:'wood',ring:.1}))),stitch('Lace the net to the pole',Array.from({length:9},(_,i)=>[-.24+i*.06,i%2?.046:.017,zed+.158+(i%2?.0:-.03)]),{by:'shuttle',mat:ropeMat,wide:1.1,eye:[0,.12]}),fitUp('Weigh it down with chain',[{name:'chain',size:.75,from:side(.66,-.4,.006,.4),to:[-.18,.046,zed-.13],sound:'metal',ring:.08,dust:crumb},{name:'chain',size:.75,from:side(.7,.1,.006,2),to:[.18,.046,zed-.13,2],sound:'metal',ring:.08,dust:crumb}])]}],
 smoke:[[-.16,.5,.66,0,.13,zed],()=>{
  thing('smokerack',0,0,zed);const embers=flame3(0,.05,zed,.05,0xff6a20);embers(0);const logs=fitUp('Lay the oak logs under them',[0,1,2].map(i=>({name:'log',from:side(.62,-.05-.26*i,0,.6),to:[.0,.016+.036*(i===2),zed+(i-.5)*.048*(i<2),i===2?.5:0],ring:.07})));logs.end=()=>{embers(1);sound('start')}
  return [nail('Nail the rack to its feet',[[-.23,.024,zed+.075],[.23,.024,zed+.075],[-.23,.024,zed-.075],[.23,.024,zed-.075]]),fitUp('Hang up the herrings',[-.12,0,.12].map((a,i)=>({name:'fish',size:.62,from:side(.64,.1-.3*i,.004,.4),to:[a,.162,zed+.02,0,0,Math.PI/2],sound:'rustle',ring:.07,dust:sparkle}))),logs]}],
 satchel:[[.0,.74,.3,0,.01,-.08],()=>{const Z=-.08;thing('hide',0,0,Z)
  return [fitUp('Lay the leather pocket on the flap',[{name:'pocket',from:side(.72,-.05,.012,.4),to:[0,.012,Z],sound:'rustle',ring:.12}]),stitch('Stitch it on, hole by hole',stitchHoles.map(([a,b])=>[a,.0215,Z+b])),wipe('Wax the leather',[[-.19,.0165,Z-.08,.045],[.19,.0165,Z-.06,.045],[-.18,.0165,Z+.1,.045],[.18,.0165,Z+.1,.045],[0,.0225,Z+.05,.04]])]}],
 boots:[[-.34,.46,.52,-.02,.12,-.08],()=>{const Z=-.08;thing('lastboot',-.02,0,Z)
  return [fitUp('Set the new sole on the boot',[{name:'sole',from:side(.62,-.1,.01,1.1),to:[-.02,.158,Z],sound:'wood',ring:.12}]),nail('Hammer in the hobnails',[[-.09,.03],[-.09,-.03],[.02,.02],[.07,-.03],[.09,.035],[.13,-.005]].map(([a,b])=>[-.02+a,a<-.06?.184:.17,Z+b]),{piece:'hobnail',proud:.022}),wipe('Wax the sole',[[-.11,.186,Z,.036],[-.03,.171,Z,.034],[.05,.171,Z+.02,.038],[.1,.171,Z-.02,.038]])]}]
}
// ---- The game side: open the bench, run the steps, fold it away.
function build(id){
 if(!tool){message('Take the toolbox first · it stands by the cottage door');return}
 clearWork();lamp3.intensity=0;data.plan=id;const [eye,lay]=plans3[id];eye3.set(...eye);look3.set(...eye.slice(3));cur.x=.1;cur.y=-.1;placeCam();const steps=lay(),n=data.sites[id]
 for(const s of steps.slice(0,n)){s.begin();s.done();if(s.tool)work.remove(s.tool);if(s.stream)s.stream.visible=false}
 for(const c of chipList)c.life=0;craft={id,n,steps,t:0,rest:.35,hot:false,step:null};cur.down=cur.hit=cur.let=false;vx=vz=0;sound('lift');sound('metal',.12);drawSheet(id)
}
function press(){if(craft&&screen==='play'){cur.down=cur.hit=true}}
function release(){if(cur.down&&screen==='play')cur.let=true;cur.down=false}
// Moves the hand: by a distance in screen heights, or straight to a point of the window.
function reach3(dx,dy){cur.x=clamp(cur.x+dx/tableCam.aspect,-.97,.97);cur.y=clamp(cur.y-dy,-.95,.9)}
function reachTo(px,py){cur.x=px/innerWidth*2-1;cur.y=1-py/innerHeight*2}
function craftStep(dt){
 const c=craft;for(const h of hints)h.visible=false;jolt3*=Math.exp(-9*dt);stepChips(dt);if(!c)return
 c.t+=dt;c.hot=false;placeCam()
 // Outside, the keeper turns to face the work, so the view is right when the bench folds away.
 const [bx,by,bz]=buildAt[c.id],dx=bx-x,dz=bz-z,k=1-Math.exp(-7*dt);heading=wantHeading=wrap(heading+wrap(Math.atan2(-dx,-dz)-heading)*k);pitch=wantPitch=pitch+(clamp(Math.atan2(by-visualHeight-1.67,Math.hypot(dx,dz)),-1.1,1.1)-pitch)*k
 if(c.over){if((c.over-=dt)<=0){craft=null;message(upgrades[c.id].name+' built · '+upgrades[c.id].text,6)}}
 else if(c.rest>0){
  // Between steps the old tool slides off the bench.
  if(c.old)glide(c.old,placeP.set(-1.1,.1,.2),null,dt,7);if((c.rest-=dt)<=0){if(c.old)work.remove(c.old);c.old=null;c.step=c.steps[c.n];c.step.begin()}
 }else if(c.step.tick(dt))stepDone()
 cur.hit=cur.let=false
}
function stepDone(){
 const c=craft,id=c.id,s=c.step;s.done();if(s.stream)s.stream.visible=false;c.old=s.tool;c.step=null;c.rest=.4;c.n++;data.sites[id]++;sound('safe',0,.35);nudge(.3)
 if(data.sites[id]<stepsOf(id)){persist();return}
 delete data.sites[id];data.fitted.push(id);data.plan=Object.keys(data.sites)[0]||'';data.hp+=upgrades[id].hp||0;pulse=.6;c.over=1.5;s.end?.()
 sound('safe',.15);spray3(new V3(0,.12,-.09),40,sparkle,1.1,.002,1.1);const [bx,by,bz]=buildAt[id];puff(new V3(bx,by,bz),30,gold,{speed:2.6,up:2.6,size:.07,glow:1,life:1.1,fall:3,spread:.5});persist()
}
// How far the bench is in view, 0 to 1; it leaves by itself once craft is empty.
let benchIn=0
const eye3=new V3(),look3=new V3()
function placeCam(slide=0){const far=eye3.distanceTo(look3)/.93;tableCam.position.set(eye3.x+cur.x*.022*far,eye3.y+slide*.25,eye3.z-cur.y*.012+slide*.12);tableCam.lookAt(look3.x+cur.x*.012,look3.y,look3.z);tableCam.position.y+=Math.sin(clock*57)*jolt3*.0022;tableCam.updateMatrixWorld()}
const toolWords={hammer:['Click the hammer to pick it up','Hold to raise it, let go to strike'],mallet:['Click the mallet to pick it up','Hold to raise it, let go to strike'],spanner:['Click the spanner to pick it up','Hold on a nut and circle clockwise'],saw:['Click the saw to pick it up','Hold and drag it back and forth'],puttypail:['Click the pail to pick it up','Hold over a ring to pour'],mortarpail:['Click the pail to pick it up','Hold over a ring to pour'],ladle:['Click the ladle to pick it up','Hold over a ring to pour'],rag:['Click the rag to pick it up','Hold and rub the dirt off'],needle:['Click the needle to pick it up','Click each hole in turn'],oilcan:['Click the can to pick it up','Hold over the ring to pour'],brush:['Click the brush to pick it up','Hold and paint inside the rings'],shuttle:['Click the netting needle to pick it up','Click each knot in turn'],pliers:['Click the pliers to pick them up','Click each ring in turn'],pen:['Click the pen to pick it up','Click along the line to sign'],seal:['Click the seal to pick it up','Hold to raise it, let go to stamp']}
const craftBox=document.querySelector('#craft'),[craftName,craftPips]=craftBox.querySelectorAll('header span'),craftHelp=craftBox.querySelector('p');let craftText=''
function showCraft(dt){
 const c=craft;benchIn=calm()?Number(!!c):clamp(benchIn+(c?dt:-dt)/.38,0,1);craftBox.hidden=!c;cursorBox.hidden=!c||!!c.over;if(!c)return
 cursorBox.style.transform='translate('+(cur.x+1)*50+'vw,'+(1-cur.y)*50+'vh)';cursorBox.className=cur.down?'down':c.hot?'hot':''
 const s=c.step||c.steps[Math.min(c.n,c.steps.length-1)],name=s.toolName,text=c.id+c.n+s.held+device+!!c.over+!!c.step;if(text===craftText)return;craftText=text
 craftName.textContent=c.over?'Finished: '+upgrades[c.id].name.toLowerCase():s.tip;craftPips.innerHTML=c.steps.map((_,i)=>'<u'+(i<c.n?' class="on"':'')+'></u>').join('')
 craftHelp.innerHTML=c.over?'':(s.tool?toolWords[name][s.held?1:0]:s.list?'Drag each part into place':s.wound!==undefined?'Hold on the ring and circle round':'')+'<b>'+(device==='pad'?'Y':'Q')+'</b>Stop'
}
// ---- Drawing. The island goes soft and dark behind, then the bench is drawn over it with its own depth.
const keep=canvasFor(),veil=pass({src:{value:keep.texture},k:{value:0}},`varying vec2 u;uniform sampler2D src;uniform float k;void main(){gl_FragColor=vec4(texture2D(src,u).rgb*mix(1.,.42,k),smoothstep(0.,.8,k));}`);veil.transparent=true
let blurred=false
if(graphics){
 // Something for brass and glass to mirror: a dim room, a window and a lamp.
 const s=new T.Scene(),panel=(w,h,px,py,pz,c,k)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(px,py,pz);o.lookAt(0,0,0);s.add(o)}
 s.add(new T.Mesh(new T.SphereGeometry(8,16,10),new T.MeshBasicMaterial({color:0x4a4a44,side:T.BackSide})));panel(9,9,0,-5,0,0x5a3f28,.8);panel(3,4,-5,4,1,0xffe2b4,7);panel(4,2.4,4,3,-4,0xa8cfe0,3.2);panel(1.2,5,5,2,4,0xffd9a0,2.4)
 const gen=new T.PMREMGenerator(renderer);bench3.environment=gen.fromScene(s,.03).texture;gen.dispose()
}
// Returns true when the bench hides the island completely, so the island need not be drawn.
const benchFull=()=>benchIn>=1&&blurred
function drawBench(){
 if(benchIn<=0){if(work.children.length&&!craft)clearWork();blurred=false;return false}
 if(!blurred||benchIn<1){let from=shot;for(const t of [glow[0],glow[1],keep]){down.uniforms.src.value=from.texture;down.uniforms.px.value.set(1/from.width,1/from.height).multiplyScalar(1.6);down.uniforms.cut.value=0;run(down,t);from=t}blurred=benchIn>=1}
 const slide=1-ease(0,1,benchIn);placeCam(slide)
 top3.parent.position.y=-slide*.75
 renderer.autoClear=false;veil.uniforms.k.value=benchIn;run(veil,shot);renderer.clearDepth();const auto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=true;renderer.render(bench3,tableCam);renderer.shadowMap.autoUpdate=auto;renderer.autoClear=true;return true
}
