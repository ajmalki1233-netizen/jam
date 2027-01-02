'use strict'
// Movement that is only for show: flying crates, particles, water rings, wakes and gulls.
// Game rules never wait for any of it.
const V3=T.Vector3
const flights=new Map()
function pose(o){
 o.updateWorldMatrix(true,false);const p=new V3(),q=new T.Quaternion(),s=new V3()
 o.matrixWorld.decompose(p,q,s);return {p,q,s}
}
const spotAt=(p,s=1,turn=0)=>({p,q:new T.Quaternion().setFromAxisAngle(new V3(0,1,0),turn),s:new V3(s,s,s)})
// Carry a scene object along an arc. `to` may be a function when the goal itself moves (the player's hands).
function fly(o,from,to,dur,arc,delay=0,land){flights.set(o,{from,to,dur,arc,t:-delay,land})}
function stepFlights(dt){
 for(const [o,f] of flights){
   f.t+=dt;o.visible=f.t>=0;if(f.t<0)continue
   if(typeof f.from==='function')f.from=f.from()
   const k=Math.min(1,f.t/f.dur),e=ease(0,1,k),to=typeof f.to==='function'?f.to():f.to
   o.position.lerpVectors(f.from.p,to.p,e);o.position.y+=f.arc*4*k*(1-k)
   o.quaternion.slerpQuaternions(f.from.q,to.q,e);o.scale.lerpVectors(f.from.s,to.s,e)
   if(k>=1){flights.delete(o);f.land?.()}
 }
}
const courier=crateModel();courier.visible=false
const benchSpot=new V3(-2.19,1.09,9.37)
// Three by two on the landing, then the next layer square on top, with a gap round every crate.
const stackSpot=i=>new V3((i%3-1)*1.25,1.17+Math.floor(i/6)*.73,32.2+(i%6<3?-.42:.42))

// One pooled point cloud for dust, spray, smoke and sparks.
const dotCount=900,dots=Array.from({length:dotCount},()=>({life:0,p:new V3(),v:new V3()}))
const dotGeo=new T.BufferGeometry(),dotPos=new Float32Array(dotCount*3),dotCol=new Float32Array(dotCount*4),dotSize=new Float32Array(dotCount*2)
for(const [n,a,k] of [['position',dotPos,3],['tint',dotCol,4],['look',dotSize,2]])dotGeo.setAttribute(n,new T.BufferAttribute(a,k).setUsage(T.DynamicDrawUsage))
const dotMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 uniforms:{px:{value:600},night:oceanUniform.night},
 vertexShader:'attribute vec4 tint;attribute vec2 look;uniform float px;varying vec4 c;varying float glow;void main(){c=tint;glow=look.y;vec4 m=modelViewMatrix*vec4(position,1.);c.a*=smoothstep(.5,1.8,-m.z);gl_PointSize=min(look.x*px/max(.1,-m.z),220.);gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform float night;varying vec4 c;varying float glow;void main(){
  float a=smoothstep(.5,.08,length(gl_PointCoord-.5))*c.a;
  gl_FragColor=vec4(c.rgb*a*mix(1.-.78*night,1.,glow),a*(1.-glow));
  #include <colorspace_fragment>
 }`})
const dotCloud=new T.Points(dotGeo,dotMat);dotCloud.frustumCulled=false;dotCloud.renderOrder=3;scene.add(dotCloud)
let nextDot=0
const dust=[.62,.55,.42],foamy=[.72,.82,.82],gold=[1,.68,.24],smoke=[.30,.32,.34],stone=[.45,.43,.38],leafy=[.30,.36,.16]
// n dots from a point: colour, spread speed, upward push, size, life; `glow` adds light, `fall` is gravity, `grow` swells the dot.
function puff(p,n,color,{speed=1,up=.6,size=.12,life=.7,glow=0,fall=1.5,grow=1.6,spread=.1,alpha=.7,drift=0}={}){
 for(;n>0;n--){
   const d=dots[nextDot=(nextDot+1)%dotCount],a=Math.random()*tau,r=Math.random()
   d.p.set(p.x+(Math.random()-.5)*spread*2,p.y+(Math.random()-.5)*spread,p.z+(Math.random()-.5)*spread*2)
   d.v.set(Math.cos(a)*speed*r+drift,up*(.5+Math.random()*.8),Math.sin(a)*speed*r)
   Object.assign(d,{color,glow,fall,grow,alpha,size:size*(.6+Math.random()*.7),life:life*(.6+Math.random()*.6)});d.span=d.life
 }
}
function stepDots(dt){
 for(let i=0;i<dots.length;i++){const d=dots[i]
   if(d.life<=0){dotCol[i*4+3]=0;continue}
   d.life-=dt;d.v.y-=d.fall*dt;d.p.addScaledVector(d.v,dt)
   const k=Math.max(0,d.life/d.span)
   d.p.toArray(dotPos,i*3);dotCol.set(d.color,i*4);dotCol[i*4+3]=d.alpha*Math.min(1,k*1.7);dotSize[i*2]=d.size*(1+(d.grow-1)*(1-k));dotSize[i*2+1]=d.glow
 }
 for(const n of ['position','tint','look'])dotGeo.attributes[n].needsUpdate=true
}
// Spreading rings on the water.
const ringGeo=new T.RingGeometry(.86,1,44).rotateX(-Math.PI/2)
const rings=Array.from({length:16},()=>{
 const o=mesh(ringGeo,new T.MeshBasicMaterial({color:0xb9d0cc,transparent:true,depthWrite:false,opacity:0}));o.visible=false;o.userData.age=9;return o
})
let nextRing=0
function ripple(x,z,size=5,life=1.8){
 const o=rings[nextRing=(nextRing+1)%rings.length];o.position.set(x,0,z);Object.assign(o.userData,{age:0,size,life});o.visible=true
}
function stepRings(dt,t,night){
 for(const o of rings)if(o.visible){
   const u=o.userData,k=(u.age+=dt)/u.life;if(k>=1){o.visible=false;continue}
   o.position.y=sea(o.position.x,o.position.z,t)+.14;o.scale.setScalar(.6+u.size*Math.sqrt(k));o.material.opacity=(1-k)*(.5-.26*night)
 }
}
function splash(p,big=1){
 puff(p,Math.round(26*big),foamy,{speed:4.2*big,up:6.5*big,size:.5,life:1,fall:12,spread:.9,alpha:.75,grow:1.9})
 puff(p,Math.round(10*big),foamy,{speed:2.4,up:1.6,size:1.5,life:1.2,fall:1.5,spread:1.2,alpha:.3,grow:2.4})
 ripple(p.x,p.z,8*big);ripple(p.x,p.z,4.5*big,1.3)
}
// Foam trail behind each ship: a widening V with churn between the arms.
const wakeMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{corners,time:oceanUniform.time,night:oceanUniform.night},
 vertexShader:'varying vec2 u;void main(){u=vec2(3.-position.x,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float time;uniform float night;
 ${noise}
 void main(){float x=u.x,arm=.25+x*.2,y=abs(u.y),fadeOut=1.-smoothstep(3.,15.,x);
  float churn=fbm(vec2(x*1.4-time*2.6,u.y*2.1)),v=smoothstep(.34,.0,abs(y-arm))*smoothstep(.3,.6,churn+.16);
  float mid=smoothstep(arm,.0,y)*smoothstep(4.6,6.,x)*smoothstep(.42,.66,churn);
  gl_FragColor=vec4(mix(vec3(.74,.82,.80),vec3(.16,.22,.25),night),(v*.85+mid*.6)*fadeOut*smoothstep(0.,.5,x));
  #include <colorspace_fragment>
 }`})
for(const o of vessels){
 const w=new T.Mesh(new T.PlaneGeometry(15,7).rotateX(-Math.PI/2).translate(-4.5,0,0),wakeMat);w.position.y=-.4;w.renderOrder=1;o.add(w);o.userData.wake=w
}
const tmp=new V3(),fwd=new V3()
// Float a ship on the swell, trail smoke and throw spray from the bow.
function sail(o,x,z,yaw,t,dt,night,speed=1){
 fwd.set(Math.cos(yaw),0,-Math.sin(yaw));const h=sea(x,z,t),L=6,W=2
 o.position.set(x,h+.47*shipScale,z)
 const pitch=(sea(x+fwd.x*L,z+fwd.z*L,t)-sea(x-fwd.x*L,z-fwd.z*L,t))/(2*L),roll=(sea(x-fwd.z*W,z+fwd.x*W,t)-sea(x+fwd.z*W,z-fwd.x*W,t))/(2*W)
 o.rotation.set(roll*1.3+Math.sin(t*1.1+x)*.035,yaw,pitch*1.5+Math.sin(t*.8+z)*.02,'YXZ')
 o.getObjectByName('pennant').rotation.y=2.9+Math.sin(t*5)*.25
 const u=o.userData;u.smoke=(u.smoke||0)-dt;u.spray=(u.spray||0)-dt
 if(u.smoke<0){u.smoke=.16;puff(o.localToWorld(tmp.set(-1.05,2.35,0)),1,smoke,{speed:.25,up:1.1,size:1,life:2.6,fall:-.1,grow:3.2,alpha:.34,drift:.7})}
 if(u.spray<0){u.spray=.22/speed;puff(o.localToWorld(tmp.set(2.5,-.4,0)),2,foamy,{speed:1.5,up:1.9*speed,size:.45,life:.7,fall:5,spread:.5,alpha:.5})}
}
// Gulls live entirely in the vertex shader: circling, banking and flapping.
const gullGeo=new T.InstancedBufferGeometry(),gullCount=9
gullGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,.15, 0,0,-.1, .6,0,.2, .6,0,.2, 0,0,-.1, .6,0,.04, .6,0,.2, .6,0,.04, 1.35,0,-.12, 0,0,.15, -.6,0,.2, 0,0,-.1, -.6,0,.2, -.6,0,.04, 0,0,-.1, -.6,0,.2, -1.35,0,-.12, -.6,0,.04, .07,0,.12, -.07,0,.12, 0,0,.42, .07,0,.12, 0,0,-.5, -.07,0,.12, .1,0,-.48, 0,0,-.2, -.1,0,-.48],3))
gullGeo.setAttribute('id',new T.InstancedBufferAttribute(Float32Array.from({length:gullCount},(_,i)=>i),1));gullGeo.instanceCount=gullCount
const gulls=new T.Mesh(gullGeo,new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{time:oceanUniform.time},
 vertexShader:`attribute float id;uniform float time;varying float tip;void main(){
  float s=fract(sin(id*91.7)*431.3),w=.16+.1*s,a=id*2.4+time*w,r=20.+22.*s,glide=smoothstep(-.2,.6,sin(time*.5+id*1.9));
  vec3 q=position;tip=abs(q.x);float beat=sin(time*(7.+2.*s)+id*2.)*glide;q.y+=tip*(.16+.42*beat)-step(.9,tip)*.22*(.4+beat);
  q.xy=mat2(.92,.39,-.39,.92)*q.xy;
  vec3 f=vec3(-sin(a),0.,cos(a)),side=vec3(cos(a),0.,sin(a));
  vec3 c=vec3(cos(a)*r-6.,11.+7.*s+1.6*sin(time*.4+id),sin(a)*r+6.);
  gl_Position=projectionMatrix*viewMatrix*vec4(c+(side*q.x+vec3(0.,q.y,0.)+f*q.z)*.85,1.);}`,
 fragmentShader:`varying float tip;void main(){gl_FragColor=vec4(mix(vec3(.86,.87,.84),vec3(.12,.14,.16),smoothstep(.75,1.15,tip)),1.);
  #include <colorspace_fragment>
 }`}));gulls.frustumCulled=false;scene.add(gulls)
const halo=beacon(scene,0,11.5,0,0xffdc9a,9);halo.material.opacity=0

// Rain falls in the vertex shader inside a box that follows the camera; lightning shows the whole bay for a blink.
const rainGeo=new T.BufferGeometry();{const p=[];for(let i=0;i<2600;i++){const a=Math.random(),b=Math.random(),c=Math.random();p.push(a,b,c,a,b,c)}rainGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));rainGeo.setAttribute('end',new T.Float32BufferAttribute(p.filter((_,i)=>i%3===0).map((_,i)=>i%2),1))}
const rainU={time:oceanUniform.time,amount:{value:0},flash:{value:0}},rain=new T.LineSegments(rainGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:rainU,
 vertexShader:`attribute float end;uniform float time,amount;varying float a;void main(){vec3 q=position;float speed=17.+6.*q.x;vec3 box=vec3(26.,18.,26.),p=q*box;p.y-=time*speed;p.x+=time*3.;p=mod(p-cameraPosition,box)-box*.5+cameraPosition;p+=end*vec3(.10,-.62,0.);
  a=step(q.z,amount)*.23*(1.-end*.7);if(length(p.xz)<3.9||abs(p.x)<3.7&&p.z>3.6&&p.z<12.6&&p.y<4.6)a=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:'varying float a;uniform float flash;void main(){gl_FragColor=vec4(vec3(.42,.5,.56)*(.5+flash*3.),a);}'}));rain.frustumCulled=false;rain.renderOrder=4;scene.add(rain)
let bolt=0,nextBolt=6
function stepWeather(dt){
 const [,wet,storm]=sky(),on=state==='night'&&screen==='play'
 rainU.amount.value+=((on?wet:0)-rainU.amount.value)*(1-Math.exp(-dt));rain.visible=rainU.amount.value>.02
 bolt=Math.max(0,bolt-dt*2.6)
 if(on&&storm&&(nextBolt-=dt)<0){nextBolt=9+Math.random()*13;bolt=1;sound('thunder',.5+Math.random()*1.3,1,Math.random()*1.4-.7)}
 rainU.flash.value=calm()?0:bolt*(.6+.4*Math.sin(bolt*31))
}
function stepMotion(dt,t,night){
 stepRampart(dt);stepFlights(dt);stepDots(dt);stepRings(dt,t,night)
 gulls.visible=night<.5
 pendant.rotation.set(Math.sin(t*1.1)*.035,0,Math.sin(t*1.43)*.05);warm.intensity=13+Math.sin(t*9)*.35+Math.sin(t*23)*.25
 stepShore(t)
 if(renderer)dotMat.uniforms.px.value=renderer.domElement.height/(2*Math.tan(camera.fov*rad/2))
}
function clearMotion(){
 for(const o of flights.keys())if(o!==courier)scene.remove(o)
 flights.clear();courier.visible=false
 for(const d of dots)d.life=0;for(const s of shardList)s.life=0;quake=0;for(const o of rings)o.visible=false
}
