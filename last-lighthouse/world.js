'use strict'
const T=THREE,rad=Math.PI/180,tau=Math.PI*2
const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,innerWidth/innerHeight,.065,490)
camera.rotation.order='YXZ'
let renderer
try{renderer=new T.WebGLRenderer({antialias:true})}catch{}
const graphics=!!renderer
if(graphics){
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 document.body.prepend(renderer.domElement)
}
scene.fog=new T.FogExp2(0x8ea5a4,.009)
const ambient=new T.HemisphereLight(0xbfd9ea,0x7d7358,2.0),sun=new T.DirectionalLight(0xffe2aa,2.45)
sun.position.set(-34,37,32);scene.add(ambient,sun)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-26,right:26,top:25,bottom:-25,near:1,far:125});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.045
let seed=4917
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
// materials.js holds one painted sheet: plaster, timber, stone, turf quadrants.
const tiles=[0,1,2,3].map(()=>{const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;t.mean={value:.4};return t})
const sheet=new Image()
sheet.onload=()=>tiles.forEach((t,i)=>{
 const c=document.createElement('canvas'),n=c.width=c.height=sheet.width/2,g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(sheet,-(i%2)*n,-(i>>1)*n)
 const d=g.getImageData(0,0,n,n).data;let sum=0,k=0
 for(let j=0;j<d.length;j+=404,k++)sum+=Math.pow((d[j]*.3+d[j+1]*.59+d[j+2]*.11)/255,2.2)
 t.mean.value=sum/k;t.image=c;t.needsUpdate=true
})
sheet.src=materialSheet
// Object-space triplanar mapping at true scale, soft edges on every box, and per-piece variation.
function finish(m,{tile,size=1,mono=0,bump=.0025,moss=0}={}){
 if(tile!==undefined)m.map=tiles[tile]
 m.onBeforeCompile=o=>{
  Object.assign(o.uniforms,{tileSize:{value:1/size},mono:{value:mono},bump:{value:bump*size},moss:{value:moss},mean:tile===undefined?{value:1}:tiles[tile].mean})
  o.vertexShader=o.vertexShader.replace('#include <common>',`#include <common>
   attribute vec3 inset;varying vec3 vP;varying vec3 vSeed;`)
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vec3 sc=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
   vec3 at=floor(sc*37.3+.21);
   #ifdef USE_INSTANCING
    sc*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));at=instanceMatrix[3].xyz;
   #endif
   if(dot(inset,inset)>0.)objectNormal*=sc;
   vSeed=fract(sin(vec3(dot(at,vec3(12.99,78.23,37.72)),dot(at,vec3(39.35,11.13,83.15)),dot(at,vec3(73.16,52.24,9.15))))*4375.5);`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed-=inset*min(vec3(.022)/sc,vec3(.16));
   vP=transformed*sc;
   if(dot(inset,inset)>0.){if(sc.y>sc.x&&sc.y>=sc.z)vP=vP.yxz;else if(sc.z>sc.x)vP=vP.zyx;vP+=vSeed*7.;}`)
  o.fragmentShader=o.fragmentShader.replace('#include <common>',`#include <common>
   uniform float tileSize;uniform float mono;uniform float bump;uniform float moss;uniform float mean;varying vec3 vP;varying vec3 vSeed;`)
  .replace('#include <map_fragment>',`float relief=0.;
   #ifdef USE_MAP
    vec3 q=vP*tileSize,w=abs(cross(dFdx(vP),dFdy(vP)));w=pow(w/max(length(w),1e-9),vec3(5.));w/=w.x+w.y+w.z;
    vec3 t=texture2D(map,q.zy).rgb*w.x+texture2D(map,q.xz).rgb*w.y+texture2D(map,q.xy).rgb*w.z;
    float broad=dot(texture2D(map,(q.xy+q.zx)*.137).rgb,vec3(.3,.59,.11))/mean;
    relief=dot(t,vec3(.3,.59,.11))/mean;
    diffuseColor.rgb*=mix(t,vec3(relief),mono)*mix(.75,1.2,clamp(broad*.6,0.,1.))*(.86+.26*vSeed.x);
   #endif`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   #ifdef USE_MAP
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;
    float near=1.-smoothstep(5.,16.,length(vViewPosition));
    normal=normalize(abs(det)*normal-sign(det)*bump*near*(dFdx(relief)*r1+dFdy(relief)*r2));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.145,.06)*relief,moss*smoothstep(.55,.9,(vec4(normal,0.)*viewMatrix).y));
   #endif`)
 }
 return m
}
const surface3=(color,o)=>finish(new T.MeshStandardMaterial({color,roughness:.9}),o)
const wood=surface3(0xffffff,{tile:1,size:1.5}),dark=surface3(0x4a3427,{tile:1,size:1.5,mono:1})
const cream=surface3(0xffffff,{tile:0,size:2.6}),red=surface3(0x77463c,{tile:0,size:1.7,mono:.85,bump:.0008})
const slate=surface3(0xffffff,{tile:2,size:2.4,bump:.004}),boulder=surface3(0xffffff,{tile:2,size:3.4,bump:.005,moss:.8}),grass=surface3(0xffffff,{tile:3,size:3.2,bump:0})
const brass=surface3(0xb98a4c,{tile:0,size:.8,mono:.8,bump:.0008});brass.roughness=.48
function mat(color,emissive=0){return finish(new T.MeshStandardMaterial({color,emissive,roughness:.72}))}
const metal=mat(0x29383a),glass=new T.MeshBasicMaterial({color:0x7cbdbe,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
const amber=mat(0xf4c580,0xdf8e39),monster=mat(0x224b54,0x081d26),eye=mat(0x9fefd9,0x47aeae),white=mat(0xf0f4cb,0xcac1a1)
const warm=new T.PointLight(0xffb76a,13,11,1.5);warm.position.set(0,2.72,7.9);scene.add(warm)
const lantern=new T.PointLight(0xffd68c,15,12,1.45);lantern.position.set(0,11.4,0);scene.add(lantern)
const base=new T.Vector3()
function mesh(geo,material,x=0,y=0,z=0,p=scene){
 const o=new T.Mesh(geo,material);o.position.set(x,y,z);if(p===scene)o.position.add(base);p.add(o);return o
}
// Unit box whose 24 face corners carry an inset direction; finish() turns it into a constant-width soft edge.
function softBox(){
 const pos=[],nor=[],ins=[],ix=[],at={},signs=[-1,1]
 for(let a=0;a<3;a++)for(const s of signs)for(const u of signs)for(const v of signs){
   const c=[0,0,0],n=[0,0,0],b=(a+1)%3,d=(a+2)%3;c[a]=s;c[b]=u;c[d]=v;n[a]=s
   at[a+':'+c]=pos.length/3;pos.push(...c.map(k=>k/2));nor.push(...n);ins.push(...c.map((k,i)=>i===a?0:k))
 }
 const quad=(p,q,r,t)=>ix.push(p,q,r,q,t,r)
 for(let a=0;a<3;a++)for(const s of signs){const k=at[a+':'+[0,1,2].map(i=>i===a?s:-1)];quad(k,k+1,k+2,k+3)}
 for(let a=0;a<3;a++)for(const u of signs)for(const v of signs){
   const b=(a+1)%3,d=(a+2)%3,c=s=>{const k=[0,0,0];k[a]=s;k[b]=u;k[d]=v;return k}
   quad(at[b+':'+c(-1)],at[b+':'+c(1)],at[d+':'+c(-1)],at[d+':'+c(1)])
 }
 for(const x of signs)for(const y of signs)for(const z of signs)ix.push(at['0:'+[x,y,z]],at['1:'+[x,y,z]],at['2:'+[x,y,z]])
 // Wind every triangle outward.
 for(let i=0;i<ix.length;i+=3){
   const p=ix.slice(i,i+3).map(k=>new T.Vector3(...[0,1,2].map(j=>pos[k*3+j]-ins[k*3+j]*.1)))
   if(p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(p[0].clone().add(p[1]).add(p[2]))<0)[ix[i],ix[i+1]]=[ix[i+1],ix[i]]
 }
 const g=new T.BufferGeometry()
 for(const [n,v] of [['position',pos],['normal',nor],['inset',ins]])g.setAttribute(n,new T.Float32BufferAttribute(v,3))
 g.setIndex(ix);return g
}
const cube=softBox()
function box(x,y,z,w,h,d,m,p){
 const o=mesh(cube,m,x,y,z,p);o.scale.set(w,h,d);return o
}
function cylinder(x,y,z,r,h,m,p,n=16,r2=r){return mesh(new T.CylinderGeometry(r2,r,h,n),m,x,y,z,p)}
function group(x=0,y=0,z=0,p=scene){const o=new T.Group();o.position.set(x,y,z);if(p===scene)o.position.add(base);p.add(o);return o}
function rod(a,b,r,m,p){
 const A=new T.Vector3(...a),B=new T.Vector3(...b)
 const mid=A.clone().lerp(B,.5),o=cylinder(mid.x,mid.y,mid.z,r,A.distanceTo(B),m,p,7)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
}
function between(x,z,u,v,y,h,w,m){
 const o=box((x+u)*.5,y,(z+v)*.5,Math.hypot(u-x,v-z),h,w,m);o.rotation.y=-Math.atan2(v-z,u-x);return o
}
function sign(text,x,y,z,w=2,r=0){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const g=c.getContext('2d');g.fillStyle='#253636';g.fillRect(0,0,512,128)
 g.strokeStyle='#c29664';g.lineWidth=7;g.strokeRect(9,9,494,110)
 g.fillStyle='#ffe3a7';g.font='600 46px "Palatino Linotype","Book Antiqua",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,65,462)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 mesh(new T.PlaneGeometry(w,w*.25),new T.MeshStandardMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.22,roughness:.8}),x,y,z).rotation.y=r
}
const noise=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`
const horizonDay='vec3(.52,.62,.65)',horizonNight='vec3(.022,.042,.064)' // linear, matches the fog below
// Swell: amplitude, x, z, speed.
const swell=[[.27,.11,.07,.9],[.17,-.19,.13,1.25],[.09,.31,.29,-1.7]]
const seaLevel=-2.3,sea=(x,z,t)=>seaLevel+swell.reduce((h,[a,u,v,w])=>h+a*Math.sin(x*u+z*v+t*w),0)
const swellCode=swell.map(([a,u,v,w])=>'{float q=v.x*'+u.toFixed(3)+'+v.y*'+v.toFixed(3)+'+time*'+w.toFixed(3)+';h+='+a.toFixed(3)+'*sin(q);g+='+a.toFixed(3)+'*cos(q)*vec2('+u.toFixed(3)+','+v.toFixed(3)+');}').join('')
const oceanUniform={time:{value:0},night:{value:0},ray:{value:new T.Vector3(0,-.12,-1)},sweep:{value:0}}
const water=new T.ShaderMaterial({
 uniforms:oceanUniform,
 vertexShader:`varying vec3 p;uniform float time;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;vec2 v=p.xz,g=vec2(0.);float h=0.;${swellCode}p.y+=h;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;uniform float time;uniform float night;uniform vec3 ray;uniform float sweep;
 ${noise}
 float wave(vec2 v){return fbm(v*.17+vec2(time*.07,-time*.05))*2.2+fbm(v*.62+vec2(-time*.16,time*.11))*.62;}
 void main(){float d=distance(p.xz,cameraPosition.xz),e=.12+d*.012;vec2 v=p.xz;
 float roll=0.;vec2 g=vec2(0.);{float h=0.;${swellCode}roll=h;}
 float h=wave(v)+roll*.55,fade=1./(1.+d*.012);
 float w=h-roll*.55;
 vec3 n=normalize(vec3((w-wave(v+vec2(e,0.)))/e*.75*fade-g.x*2.2,1.,(w-wave(v+vec2(0.,e)))/e*.75*fade-g.y*2.2));
 vec3 eyeDir=normalize(cameraPosition-p),r=reflect(-eyeDir,n);
 float fres=.03+.97*pow(1.-max(dot(n,eyeDir),0.),5.);
 vec3 deep=mix(vec3(.045,.135,.16),vec3(.008,.03,.045),night),lit=mix(vec3(.13,.29,.30),vec3(.02,.06,.075),night);
 vec3 sky=mix(mix(${horizonDay},vec3(.33,.49,.60),clamp(r.y*1.6,0.,1.)),mix(${horizonNight},vec3(.015,.035,.075),clamp(r.y*1.6,0.,1.)),night);
 vec3 c=mix(mix(deep,lit,smoothstep(.75,1.95,h)),sky,clamp(fres,0.,.82));
 vec3 key=normalize(mix(vec3(-.58,.6,.55),vec3(-.58,.23,-.65),night));
 c+=pow(max(dot(r,key),0.),mix(90.,50.,night))*mix(vec3(1.,.87,.62)*.8,vec3(.35,.45,.55)*.55,night);
 float cap=smoothstep(1.72,2.05,h)*smoothstep(.42,.72,vn(v*2.7+time*.3));
 float shore=length(v*vec2(1.,.86))/(1.-.53*exp(-pow((atan(v.y,v.x)-1.5708)/.38,2.))),lace=smoothstep(.36,.62,fbm(v*.85-vec2(time*.13)));
 // Breakers: bands that roll in toward the island and fade up the shore.
 float set=fract(shore*.095+time*.085+vn(v*.06)*.9),surf=(1.-smoothstep(44.,50.,shore))*lace*.7+(1.-smoothstep(52.,68.,shore))*smoothstep(.78,.97,set)*smoothstep(1.,.97,set)*(.35+.65*lace);
 c+=(cap*.55*fade+surf*.75)*mix(vec3(.68,.76,.74),vec3(.10,.15,.18),night);
 float beam=smoothstep(.9915,.9942,dot(normalize(p-vec3(0.,11.51,0.)),ray))*sweep; // cos(beamSpread) is .9932
 c+=vec3(.30,.22,.10)*beam*(.10+.30*h);
 c=mix(c,mix(${horizonDay},${horizonNight},night),smoothstep(60.,330.,d));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
})
const seaGrid=new T.PlaneGeometry(2,2,150,150);{const a=seaGrid.attributes.position.array;for(let i=0;i<a.length;i++)if(i%3<2)a[i]=Math.sign(a[i])*Math.abs(a[i])**1.7*425}
const ocean=mesh(seaGrid,water,0,seaLevel,0);ocean.frustumCulled=false;ocean.rotation.x=-Math.PI/2
const skyU={night:oceanUniform.night,time:oceanUniform.time}
mesh(new T.SphereGeometry(415,36,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float night;uniform float time;
 ${noise}
 void main(){vec3 q=normalize(d);float h=max(0.,q.y);
 vec3 day=mix(${horizonDay},vec3(.22,.40,.55),pow(h,.55)),dark=mix(${horizonNight},vec3(.004,.010,.024),pow(h,.45));
 vec2 u=q.xz/(h+.16)*1.15+vec2(time*.004,0.);
 float c=fbm(u+fbm(u*1.7)*.7),thick=smoothstep(.42,.78,c),under=smoothstep(.5,.95,fbm(u+vec2(.16,-.14)+fbm(u*1.7)*.7));
 float sunny=pow(max(0.,dot(q,normalize(vec3(-.58,.6,.55)))),6.),moon=max(0.,dot(q,normalize(vec3(-.58,.23,-.65))));
 day=mix(day,mix(vec3(.93,.90,.83),vec3(.50,.57,.61),under)+sunny*vec3(.3,.2,.05),thick*smoothstep(.0,.16,h)*.9);
 day+=sunny*vec3(.16,.11,.03)+pow(1.-h,9.)*vec3(.07,.05,.01);
 dark+=(pow(moon,31.)*vec3(.13,.16,.20)+smoothstep(.9987,.9992,moon)*vec3(.8,.84,.78))*(1.-thick*.75);
 dark+=thick*smoothstep(0.,.16,h)*mix(vec3(.022,.035,.05),vec3(.10,.13,.17),pow(moon,8.));
 gl_FragColor=vec4(mix(day,dark,night),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}))
const ease=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// A deep bay on the south shore brings the dock close to the cottage.
const cove=a=>1-.53*Math.exp(-(((a-Math.PI/2)/.38)**2))
// Island height, shared by the mesh, the props and the player's feet. Flat at the house, path and dock.
function ground(x,z){
 const away=ease(12.5,24,Math.hypot(x+1.5,z-8))*ease(2.4,8,Math.abs(x)+(z<10?9:0))*(1-ease(31,39,Math.hypot(x,z*.87)/cove(Math.atan2(z,x))))
 return away*(1.05+.75*Math.sin(x*.19+1.3)*Math.cos(z*.16)+.35*Math.sin(x*.41-z*.33))
}
function land(){
 const n=96,rings=30,verts=[0,0,0],ix=[]
 for(let k=1;k<=rings+1;k++)for(let i=0;i<n;i++){
   const a=i*tau/n,edge=(44+4*Math.sin(a*5)+2*Math.sin(a*9))*cove(a),r=edge*(k>rings?1.08:.96*k/rings)
   const x=r*Math.cos(a),z=r*Math.sin(a)*1.16
   verts.push(x,k>rings?-3.6:ground(x,z)-.18*ease(.7,1,k/rings),z)
 }
 for(let i=0;i<n;i++){
   const j=(i+1)%n;ix.push(0,j+1,i+1)
   for(let k=0;k<rings;k++){const a=1+i+k*n,b=1+j+k*n;ix.push(a,b,b+n,a,b+n,a+n)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(ix);geo.computeVertexNormals()
 mesh(geo,grass).receiveShadow=true
}
land()
// Blender props (props.py): vertex colours already hold paint and baked shade; finish() adds the surface texture.
const coat=(o,extra)=>finish(Object.assign(new T.MeshStandardMaterial({vertexColors:true,...extra}),{}),o)
const skins={
 wood:coat({tile:1,size:1.5,bump:.002},{roughness:.88}),paint:coat({tile:0,size:1.3,mono:.8,bump:.0012},{roughness:.72}),metal:coat({tile:0,size:.8,mono:.6,bump:.0008},{roughness:.42}),
 cloth:coat({tile:0,size:.5,mono:.5,bump:.001},{roughness:1,side:T.DoubleSide}),stone:coat({tile:2,size:1.8,bump:.004},{roughness:.95}),
 glow:new T.MeshBasicMaterial({vertexColors:true}),glass:new T.MeshStandardMaterial({vertexColors:true,emissive:0xdfa049,emissiveIntensity:.18,roughness:.12,transparent:true,opacity:.72})
}
const unpack=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),propGeo={}
const skins0=surface3(0xb59a68,{tile:0,size:.3,mono:.9,bump:.001})
function geometry(name){
 return propGeo[name]??=propParts[name].map(([kind,pos,nor,col,ix])=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(unpack(pos).buffer),v=>v/4000),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(unpack(nor).buffer),3,true))
   g.setAttribute('color',new T.BufferAttribute(Float32Array.from(unpack(col),v=>(v/255)**2.2),3));g.setIndex(new T.BufferAttribute(new Uint16Array(unpack(ix).buffer),1));return [kind,g]
 })
}
function prop(name,x=0,y=0,z=0,turn=0,p=scene){
 const o=group(x,y,z,p);o.rotation.y=turn
 for(const [kind,g] of geometry(name)){const m=mesh(g,skins[kind],0,0,0,o);m.castShadow=kind!=='glow'&&kind!=='glass';m.receiveShadow=true}
 return o
}
// Many copies in one draw: spots are [x,y,z,turn,sx,sy,sz].
function props(name,spots){
 return geometry(name).map(([kind,g])=>{
   const o=new T.InstancedMesh(g,skins[kind],spots.length);o.castShadow=o.receiveShadow=true
   spots.forEach(([x,y,z,turn=0,a=1,b=a,c=a],i)=>{dummy.position.set(x,y,z).add(base);dummy.rotation.set(0,turn,0);dummy.scale.set(a,b,c);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)});scene.add(o);return o
 })
}
const dummy=new T.Object3D()
const rockGeo=geometry('rock0')[0][1],rockKinds=[0,1,2].map(i=>geometry('rock'+i)[0][1])
const inWay=(x,z)=>z>0&&Math.abs(x)<5.6
boulder.vertexColors=slate.vertexColors=true
const stones=rockKinds.map(g=>{const o=new T.InstancedMesh(g,boulder,55);o.castShadow=o.receiveShadow=true;scene.add(o);return o})
for(let i=0;i<165;i++){
 const a=rand()*tau,r=33+rand()*16
 dummy.position.set(r*Math.cos(a)*cove(a),-.7+rand()*.7,r*1.12*Math.sin(a)*cove(a));dummy.rotation.set(rand(),rand()*tau,rand())
 dummy.scale.set(.8+rand()*3,.55+rand()*1.7,.8+rand()*2.5);if(inWay(dummy.position.x,dummy.position.z))dummy.position.y=-9
 dummy.updateMatrix();stones[i%3].setMatrixAt(i/3|0,dummy.matrix)
}
// Grass: curved blades, root-to-tip colour, moved by wind in the vertex shader.
const bladeCount=16000,blade=new T.BufferGeometry()
{const p=[],ix=[]
 for(let b=0;b<6;b++){
   const a=b*2.3,c=Math.cos(a),s=Math.sin(a),lean=.2+b%3*.17,h=1-b*.11,k=p.length/3,off=.04+b%2*.09
   for(const [w,t] of [[.016,0],[.012,.5],[0,1]])for(const e of w?[-1,1]:[1])p.push(c*w*e-s*lean*t*t+s*off,t*h,s*w*e+c*lean*t*t-c*off)
   ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
 }
 blade.setAttribute('position',new T.Float32BufferAttribute(p,3));blade.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));blade.setIndex(ix)}
const tuftMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide})
tuftMat.onBeforeCompile=o=>{
 o.uniforms.time=oceanUniform.time
 o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nuniform float time;varying float tip;')
 .replace('#include <begin_vertex>',`#include <begin_vertex>
  tip=position.y;vec3 at=instanceMatrix[3].xyz;transformed.xz+=tip*tip*.22*vec2(sin(time*1.7+at.x*.35+at.z*.2),cos(time*1.3+at.z*.4));`)
 o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\nvarying float tip;')
 .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.42+.85*tip;')
 .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
}
const tuft=new T.InstancedMesh(blade,tuftMat,bladeCount);tuft.receiveShadow=true;tuft.frustumCulled=false;scene.add(tuft)
{const c=new T.Color(),green=new T.Color(0x5d6b45),dry=new T.Color(0x958a5c)
 for(let i=0;i<bladeCount;i++){
  let x,z,tries=0
  do{const a=rand()*tau,r=39*Math.sqrt(rand());x=r*Math.cos(a)*cove(a);z=r*Math.sin(a)*1.12*cove(a)}
  while(++tries<9&&(Math.abs(x)<1.7+rand()*.8&&z>11.5||Math.hypot(x,z)<4.1||Math.abs(x)<3.7&&z>3&&z<13.2||Math.abs(x+5.5)<1.5&&z>-2&&z<17.4||Math.sin(x*.31+2)*Math.sin(z*.27)+rand()*.9<.05))
  const patch=ease(-.5,.9,Math.sin(x*.23)+Math.cos(z*.19+x*.07)+rand()*.7)
  dummy.position.set(x,ground(x,z)-.05,z);dummy.rotation.set(0,rand()*tau,0);dummy.scale.setScalar(.2+rand()*.24+patch*.2);dummy.scale.x=dummy.scale.z=dummy.scale.y*.9
  dummy.updateMatrix();tuft.setMatrixAt(i,dummy.matrix);tuft.setColorAt(i,c.copy(green).lerp(dry,patch*.8+rand()*.2).multiplyScalar(.85+rand()*.35))
 }}
for(let i=0;i<22;i++){
 const o=mesh(rockGeo,slate,.83*Math.sin(i*.19)+(rand()-.5)*.45,.009,12.6+i*.555)
 o.scale.set(1.27+rand()*.5,.052+rand()*.033,.61+rand()*.27)
 o.rotation.y=(rand()-.5)*.54
}
for(let i=0;i<45;i++){
 const side=i%2?1:-1,x=side*(11+rand()*19),z=-26+rand()*32
 const o=mesh(rockKinds[i%3],boulder,x,ground(x,z)-.19,z);o.castShadow=true;o.rotation.set(rand(),rand()*tau,rand())
 o.scale.set(.85+rand()*2.2,.42+rand()*1.2,.95+rand()*1.8)
}
props('deck',Array.from({length:11},(_,i)=>[0,-.05,25+i*.88,i%2*Math.PI]))
const posts=[];for(let z=25.6;z<34;z+=2.7)for(const x of [-2,2]){
 posts.push([x,0,z,z+x])
 if(z<33)mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0,.25,.5,.75,1].map(t=>new T.Vector3(x,1.06-.5*t*(1-t),z+2.7*t))),14,.026,6),skins0,0,0,0)
}
props('post',posts);prop('staging',0,0,32.2);prop('davit',1.72,0,33.7,2.62);for(const x of [-1.1,1.1])rod([x,1.1,32.42],[x,2.72,32.42],.045,dark);prop('barrel',1.62,0,30.9);prop('coil',1.5,0,27.1,1);prop('pot',-1.5,0,27.6,.5);prop('pot',-1.48,.42,27.62,.9)
prop('barrel',2.35,0,13.35);prop('barrel',2.95,0,13.1,2);prop('coil',2.36,.86,13.35)
sign('SUPPLY LANDING',0,2.42,32.37,2.55,Math.PI)
cylinder(0,4.86,0,3.57,9.68,cream,scene,64,3.02)
for(const [y,r,h,m] of [[.28,3.61,.54,slate],[1.42,3.55,.14,red]])cylinder(0,y,0,r,h,m,scene,64)
const topY0=10,lift=2.8 // the lantern head was drawn for a 7.2 m tower
base.y=lift
for(const [y,r,h,m] of [[5.95,3.12,.15,red],[6.92,4.1,.25,red],[7.12,4.18,.16,metal],[9.67,3.85,.31,red]])cylinder(0,y,0,r,h,m,scene,64)
for(let i=0;i<16;i++){
 const a=i*tau/16,b=(i+1)*tau/16,x=3.57*Math.cos(a),z=3.57*Math.sin(a),u=3.57*Math.cos(b),v=3.57*Math.sin(b)
 // Panes 7 and 8 are the open doorway onto the stair landing, so no post, sill or rail there.
 const open=i===7||i===8
 if(i!==8)cylinder(x,8.42,z,.077,2.6,metal)
 if(!open){between(x,z,u,v,8.47,2.35,.042,glass);between(x,z,u,v,7.35,.23,.15,red)}
 between(x,z,u,v,9.54,.14,.14,red)
 if(i!==8)cylinder(1.12*x,7.84,z*1.12,.042,1.27,metal)
 if(!open)for(const h of [8.47,7.95])between(x*1.12,z*1.12,u*1.12,v*1.12,h,.058,.05,metal)
}
cylinder(0,10.34,0,3.96,1.48,wood,scene,24,.45);cylinder(0,11.16,0,.19,.55,brass)
for(let i=0;i<24;i++){
 const a=i*tau/24
 rod([3.9*Math.cos(a),9.7,3.9*Math.sin(a)],[.46*Math.cos(a),11.06,.46*Math.sin(a)],.033,metal)
}
base.y=0
prop('pedestal',0,topY0,0);const lens=prop('lens',0,topY0,0);prop('ceiling',0,12.34,0)
prop('tank',1.75,topY0,2.1,.7);prop('stool',-1.5,topY0,2.1);prop('coil',.4,topY0,2.75)
base.y=lift
const beam=group(0,8.71,0);beam.rotation.order='YXZ';beam.rotation.x=-.12 // tips down to meet the sea lanes
// Half-angle of the light. game.js counts a hit with the same number, so what is lit is what counts.
const beamSpread=.117
const rays=mesh(new T.CylinderGeometry(118*Math.tan(beamSpread),.4,118,48,1,true).rotateX(-Math.PI/2).translate(0,0,-60),new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'varying vec3 n;varying vec3 v;varying float f;void main(){f=-position.z/118.;vec4 q=modelViewMatrix*vec4(position,1.);v=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
 uniforms:{power:{value:0}},fragmentShader:`uniform float power;varying vec3 n;varying vec3 v;varying float f;void main(){
  float a=pow(abs(dot(normalize(n),normalize(v))),1.6);
  gl_FragColor=vec4(1.,.82,.48,.30*power*a*smoothstep(0.,.03,f)*(1.-smoothstep(.25,1.,f))*smoothstep(f,f+.12,power*1.15));
  #include <colorspace_fragment>
 }`
}),0,0,0,beam)
const spot=new T.SpotLight(0xffdc9a,0,0,beamSpread*1.12,.35,0);spot.target.position.set(0,0,-10);beam.add(spot,spot.target)
// Only the intensity changes: adding or removing a light would recompile every material mid-game.
let lampPower=0
function lamp(power){lampPower=power;rays.visible=power>.01;rays.material.uniforms.power.value=power;spot.intensity=7*power;oceanUniform.sweep.value=power}
base.y=0
const stairX=-5.48,stairEnd=1.1,stairStart=16.6,topY=10,steps=42
for(let i=0;i<steps;i++){
 const z=stairStart-(i+.5)*(stairStart-stairEnd)/steps,y=(i+1)*topY/steps
 box(stairX,y-.06,z,2.25,.09,.46,i%5?wood:dark)
 if(i%5===0)for(const s of [-1,1])cylinder(stairX+s*1.11,y+.47,z,.05,1.1,metal)
}
for(const s of [-1,1]){
 for(const h of [1.03,.55])rod([stairX+s*1.12,h+.1,stairStart],[stairX+s*1.12,topY+h,stairEnd],h>1?.06:.035,h>1?wood:metal)
 rod([stairX+s*.84,-.3,stairStart],[stairX+s*.84,topY-.3,stairEnd],.14,dark)
 // Trestles carry the flight to the ground.
 for(const z of [11.6,6.6,1.6]){
   const h=topY*(stairStart-z)/(stairStart-stairEnd)-.35
   rod([stairX+s*1.05,-.2,z],[stairX+s*.84,h,z],.11,dark)
   if(s>0&&h>4)rod([stairX-1,h*.25,z],[stairX+.9,h*.8,z],.07,dark)
 }
}
for(let i=0;i<8;i++)box(-6.42+i*.36,topY-.06,-.12,.345,.1,2.5,i%4?wood:dark)
box(-5.2,topY-.2,-1.2,2.6,.2,.16,dark);box(-5.2,topY-.2,.95,2.6,.2,.16,dark)
for(const x of [-6.4,-4.3])rod([x,-.2,-1.2],[x,topY-.2,-1.2],.12,dark)
rod([-6.4,.6,-1.2],[-4.3,6.5,-1.2],.07,dark)
for(const h of [1.03,.55]){rod([-6.55,topY+h,1.1],[-6.55,topY+h,-1.33],.05,wood);rod([-6.55,topY+h,-1.33],[-3.95,topY+h,-1.33],.05,wood)}
for(const [x,z] of [[-6.55,-1.33],[-5.25,-1.33],[-3.95,-1.33],[-6.55,-.1]])cylinder(x,topY+.5,z,.05,1.1,metal)
for(const x of [-8.35,-7.05])cylinder(x,.8,17,.05,1.6,dark)
sign('LANTERN',-7.7,1.45,17.06,1.5)

base.z=1 // the cottage was drawn overlapping the tower; it stands clear of it now
const walls=[]
function wall(x,z,w,d,h=3.5,m=cream,y=1.75){
 box(x,y,z,w,h,d,m);walls.push({x,z:z+base.z,w,d})
}
wall(-3.15,7,.24,8);wall(3.15,7,.24,8)
wall(0,3.06,6.17,.2)
wall(-2.04,10.94,2.2,.26);wall(2.04,10.94,2.2,.26)
box(0,3.02,10.95,2,.96,.3,cream)
box(0,.042,7,6.26,.08,7.92,dark)
for(let j=0;j<27;j++)box(0,.093,3.17+j*.285,6.03,.028,.265,j%6?wood:dark)
for(const s of [-1,1]){
 const roof=box(s*1.61,3.92,7,3.8,.2,8.48,wood);roof.rotation.z=-s*.36
 for(let j=0;j<25;j++)rod([0,4.58,2.9+j*.35],[s*3.4,3.38,2.9+j*.35],.025,metal)
}
const gable=new T.Shape();gable.moveTo(-3.17,3.5);gable.lineTo(3.17,3.5);gable.lineTo(0,4.63);gable.closePath()
mesh(new T.ShapeGeometry(gable),cream,0,0,11);cream.side=T.DoubleSide
mesh(new T.ShapeGeometry(gable),cream,0,0,3.0)
for(const x of [-.95,.95])box(x,1.31,11,.14,2.6,.36,red)
for(const x of [-2,2]){
 box(x,1.88,11.09,1.3,1.14,.09,red)
 box(x,1.88,11.15,1.06,.91,.06,amber)
 box(x,1.88,11.21,.058,1.03,.06,dark)
 box(x,1.88,11.21,1.17,.058,.06,dark)
 box(x,1.32,11.24,1.45,.14,.24,wood)
}
props('truss',[0,1,2,3,4].map(i=>[0,3.2,3.35+i*1.82]))
sign('KEEPER',0,2.91,11.14,1.4)
function table(x,z,w,d,y=1){
 for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.1),y*.45,z+b*(d/2-.1),.13,y*.91,.13,dark)
 box(x,y,z,w,.14,d,wood);box(x,y-.15,z,w,.16,d*.86,dark)
}
prop('bench',-2.24,.1,8.38);prop('toolboard',-2.99,1.72,8.38,Math.PI/2)
sign('OPEN CRATES',-2.95,2.5,8.38,1.7,Math.PI/2)
for(let j=0;j<3;j++){
 const z=4.44+j*1.98
 sign(['FUEL','FOOD','SCRAP'][j],2.96,2.42,z,1.1,-Math.PI/2)
}
props('shelf',[0,1,2].map(j=>[2.6,.1,4.44+j*1.98]));for(let j=0;j<3;j++)prop('dressing',2.66,1.675,4.5+j*1.98,j===1?Math.PI:0)
const showcase=[[],[],[]]
for(let k=0;k<3;k++)for(let i=0;i<10;i++){
 const p=prop(['oilcan',i%2?'jar':'tin','scrap'][k],2.5,i<5?1.146:.616,3.92+k*1.98+i%5*.26,k===2?i*1.3:-Math.PI/2+(i%3-1)*.2)
 showcase[k].push(p)
}
prop('table',-2.5,.1,4.72);prop('stool',-1.95,.1,5.2);prop('bed',.75,.1,3.66);prop('rug',.1,.107,7.2)
prop('coat',-2.98,1.95,6.35,Math.PI/2);prop('window',2,1.9,10.79,Math.PI);prop('door',-.93,.1,10.72,Math.PI-.16);prop('lifebuoy',.0,2.93,10.76,Math.PI).scale.setScalar(.8)
// Boarded dado round the room.
props('panel',[...Array.from({length:6},(_,i)=>[-3.015,.1,3.8+i*1.25,Math.PI/2,1.04,1,1]),...Array.from({length:6},(_,i)=>[3.015,.1,3.8+i*1.25,-Math.PI/2,1.04,1,1]),...Array.from({length:5},(_,i)=>[-2.41+i*1.2,.1,3.18,0]),[-2.0,.1,10.79,Math.PI,1.68,1,1],[2.0,.1,10.79,Math.PI,1.68,1,1]])
base.z=0
const consoleModel=group(.75,topY,-2.56)
prop('console',0,0,0,0,consoleModel)
const lever=prop('lever',.42,.98,-.1,0,consoleModel);lever.rotation.x=.55
sign('LENS CONTROL',.75,topY+.6,-2.325,.52)
base.z=1
function crateModel(){
 const p=group()
 prop('crate',0,0,0,0,p);const lid=prop('lid',0,.645,-.355,0,p);p.userData.lid=lid
 return p
}
const held=crateModel();scene.add(camera);camera.add(held);held.scale.setScalar(.62)
const stack=[...Array(12)].map(crateModel)
const workCrate=crateModel(),bundleModels=[]
for(let i=0;i<3;i++){
 const p=prop(['keg','sack','parts'][i],-2.17,1.176,7.62+i*.62,Math.PI/2);bundleModels.push(p)
}
base.z=0
// Solid furniture: things the keeper cannot walk through.
for(const [x,z,w,d] of [[-2.4,9.38,1.3,2.2],[2.72,7.42,.7,5.7],[-2.5,5.72,.9,1.25],[-1.3,4.75,1,.8],[.75,4.66,2,.95],[-1.45,11.75,1,.2],[0,32.25,4.4,1.7],[1.62,30.9,.5,.5],[2.65,13.25,1.2,.6]])walls.push({x,z,w,d})
const vessel=()=>prop('ship')
function haloTexture(){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),d=g.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.09,.86],[.24,.24],[.63,.046],[1,0]])d.addColorStop(p,'rgba(255,255,255,'+a+')')
 g.fillStyle=d;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
const glowMap=haloTexture()
function beacon(p,x,y,z,color,s){
 const o=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 o.scale.set(s,s,1);o.position.set(x,y,z);p.add(o);return o
}
// Sculpted and rigged in Blender (creatures.py). Every vertex knows its limb and how far along it sits;
// the shader steps legs, beats fins, works jaws, sways the lure and sends a swimming wave down the spine.
const bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0))
function beast(type){
 const p=group(),part=creatureParts[type],geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(new Int16Array(bytes(part.pos).buffer),v=>v*creatureScale),3))
 geo.setAttribute('limb',new T.BufferAttribute(bytes(part.limbs),2))
 geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(part.index).buffer),1));geo.computeVertexNormals()
 const hide=surface3(0x2a464b,{tile:0,size:1.5,mono:.9,bump:.012}),paint=hide.onBeforeCompile;hide.roughness=.36
 const u=p.userData.u={gait:{value:0},flinch:{value:0},swim:{value:1},pivot:{value:Array.from({length:9},(_,i)=>new T.Vector4(...(part.rig[i-1]||[0,0,0,0]).slice(0,4)))},phase:{value:Array.from({length:9},(_,i)=>part.rig[i-1]?.[4]||0)}}
 hide.onBeforeCompile=o=>{paint(o);Object.assign(o.uniforms,u)
  o.vertexShader=o.vertexShader.replace('#include <common>',`#include <common>
   attribute vec2 limb;uniform float gait,flinch,swim;uniform vec4 pivot[9];uniform float phase[9];
   mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}`)
  .replace('#include <project_vertex>',`{
   int id=int(limb.x+.5);vec4 pv=pivot[id];float k=limb.y/255.,ph=gait+phase[id],z0=transformed.z,side=sign(pv.x+.001);vec3 q=transformed-pv.xyz;
   if(pv.w>3.5){q.x+=sin(gait*.8+k*2.)*.4*k*k;q.z+=(cos(gait*.6)*.25-flinch*.9)*k*k;}
   else if(pv.w>2.5){float a=(.10+.12*sin(gait*.7)+flinch*.6)*smoothstep(0.,.35,k);q.yz=turn(-a)*q.yz;}
   else if(pv.w>1.5){q.xy=turn(side*(sin(gait*1.3-k*1.5)*.5+flinch*.7)*smoothstep(0.,.25,k))*q.xy;}
   else if(pv.w>.5){q.xz=turn(side*sin(ph)*.42*smoothstep(0.,.3,k))*q.xz;q.y+=(max(0.,cos(ph))*.85+flinch*1.5*step(.2,pv.z))*k*k;}
   transformed=pv.xyz+q;
   float tail=smoothstep(1.,-4.5,z0),front=smoothstep(-1.,2.5,z0);
   transformed.x+=sin(z0*1.05+gait)*(.08+.55*tail)*swim+flinch*sin(gait*9.+z0)*.05;
   transformed.y+=sin(gait*2.)*.06+flinch*front*front*.95;transformed.z-=flinch*front*.4;
  }
  #include <project_vertex>`)}
 mesh(geo,hide,0,0,0,p).frustumCulled=false
 p.userData.face=part.eyes.map(([x,y,z,r])=>{
   const lure=type===2&&!x,o=mesh(new T.SphereGeometry(r,10,7),lure?amber:eye,x,y,z,p);o.userData={x,y,z,lure}
   beacon(o,0,0,lure?0:.06,lure?0xffa66c:0xbcf5e4,lure?3.1:r*9);return o
 })
 return p
}
// Advance one creature's rig. The eyes and lure repeat the shader's motion for their own spot.
function animateBeast(p,dt,pace,flinch,swim){
 const u=p.userData.u,ease=1-Math.exp(-7*dt);u.gait.value+=dt*pace;u.flinch.value+=(flinch-u.flinch.value)*ease;u.swim.value+=(swim-u.swim.value)*ease
 const g=u.gait.value,f=u.flinch.value
 for(const o of p.userData.face){
   const {x,y,z,lure}=o.userData,front=ease3(z)
   o.position.set(x+Math.sin(z*1.05+g)*.08*u.swim.value+f*Math.sin(g*9+z)*.05+(lure?Math.sin(g*.8+2)*.4:0),y+Math.sin(g*2)*.06+f*front*front*.95,z-f*front*.4+(lure?Math.cos(g*.6)*.25-f*.9:0))
 }
}
const ease3=z=>ease(-1,2.5,z)
const shipScale=2.7,vessels=[vessel(),vessel()];for(const o of vessels)o.scale.setScalar(shipScale)
const beasts=[beast(0),beast(1),beast(2)]
for(const o of [...vessels,...beasts])o.visible=false
const horizon=new T.SphereGeometry(.14,8,6),stars=new T.InstancedMesh(horizon,new T.MeshBasicMaterial({color:0xe6e7cf}),74)
scene.add(stars)
for(let i=0;i<74;i++){
 const a=rand()*tau,h=.15+rand()*.87
 dummy.position.set(220*Math.sin(a)*Math.sqrt(1-h*h),h*220,220*Math.cos(a)*Math.sqrt(1-h*h))
 dummy.scale.setScalar(.5+rand()*.9);dummy.updateMatrix();stars.setMatrixAt(i,dummy.matrix)
}
function drawWorld(timer,night,quality){
 if(!graphics)return
 skyU.night.value=oceanUniform.night.value=night;oceanUniform.time.value=timer
 oceanUniform.ray.value.set(0,0,-1).applyEuler(beam.rotation)
 stars.visible=night>.74
 sun.castShadow=quality>=46
 ambient.intensity=1.75-1.1*night;sun.intensity=3.5-3.1*night
 sun.color.setRGB(1,.82+night*.12,.66+night*.34)
 scene.fog.color.setRGB(.52-.498*night,.62-.578*night,.65-.586*night,T.LinearSRGBColorSpace)
 scene.fog.density=.0046+night*.0052
 lantern.intensity=5+31*lampPower;skins.glass.emissiveIntensity=.16+1.5*lampPower
 renderer.render(scene,camera)
}
base.set(0,0,0)
// Architectural detailing and layered cliff mesh.
const ashlar=[0x697174,0x767d79,0x555d60,0x636964,0x858680].map(c=>mat(c))
const mortar=mat(0x283a3d),lime=mat(0xd0c9b4),iron=mat(0x343333)
const roofStone=[0x3a4247,0x405056,0x536065,0x4a4d51].map(c=>mat(c))
function masonry(r,y0,rows,count){
 for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
   const a=(i+(j%2)*.5)*tau/count,rr=r-j*.013
   const o=box(rr*Math.sin(a),y0+j*.241,rr*Math.cos(a),tau*rr/count-.031,.225,.18,ashlar[(i*3+j*2)%ashlar.length])
   o.rotation.y=a
 }
}
masonry(3.58,.15,5,32)
cylinder(0,1.36,0,3.6,.09,lime,scene,64)
base.y=lift
for(const y of [6.75,7.23,9.73])cylinder(0,y,0,y>9.6?3.96:4.2,.075,y===7.23?wood:lime,scene,64)
for(let i=0;i<24;i++){
 const a=(i+.5)*tau/24
 atTowerBracket(a)
}
function atTowerBracket(a){
 const frame=group(3.14*Math.sin(a),6.42,3.14*Math.cos(a));frame.rotation.y=a
 rod([0,-.27,0],[0,.49,.87],.07,metal,frame)
 rod([0,.47,.03],[0,.47,.87],.054,metal,frame)
 box(0,-.24,.02,.21,.29,.09,red,frame)
 box(0,.45,.68,.28,.18,.42,red,frame)
}
for(let row=0;row<9;row++){
 const r=3.91-row*.377,y=9.72+row*.147,count=Math.max(8,24-row*2)
 for(let k=0;k<count;k++){
   const a=(k+.5*(row%2))*tau/count
   const tile=box(r*Math.sin(a),y,r*Math.cos(a),tau*r/count*.98,.065,.49,roofStone[(row*3+k)%4])
   tile.rotation.set(.36,a,0,'YXZ')
 }
}
base.y=0
prop('towerdoor',Math.sin(1.15)*3.5,0,Math.cos(1.15)*3.5,1.15)
for(let i=0;i<8;i++){
 const a=.67+(i%4)*1.52+(i>3?.76:0),y=i>3?6.3:2.7,r=3.57-.55*y/9.68
 const p=group(Math.cos(a)*r,y,Math.sin(a)*r);p.rotation.y=Math.PI/2-a
 box(0,0,0,.75,1.31,.13,red,p)
 box(0,0,.072,.54,.99,.041,metal,p)
 for(const j of [-1,1])for(const k of [-1,1])box(j*.129,k*.235,.096,.205,.397,.014,i%2?amber:glass,p)
 box(0,-.67,.128,.91,.12,.21,lime,p)
 box(0,.66,.095,.88,.12,.19,lime,p)
}
base.set(0,0,1)
for(const s of [-1,1]){
 box(s*3.36,3.28,7,.1,.24,8.6,red)
 for(const z of [2.78,11.24]){const v=box(s*1.66,4.0,z,3.66,.24,.09,red);v.rotation.z=-s*.36}
 for(let row=0;row<9;row++)for(let i=0;i<20;i++){
   const x=s*(.19+row*.38),z=2.98+i*.419+(row%2)*.095
   const tile=box(x,4.58-row*.138,z,.49,.059,.392,roofStone[(row*7+i*5)%4]);tile.rotation.z=-s*.348
 }
 for(let i=0;i<9;i++){
   const z=3+i*.97
   rod([0,4.39,z],[s*3.11,3.31,z],.045,dark)
 }
}
for(const x of [-3.21,3.21])for(const z of [3.16,10.86])for(let j=0;j<12;j++){
 box(x,j*.275+.14,z,.32,.246,j%2?.46:.29,ashlar[(j+3)%5])
}
for(const x of [-1.91,1.91]){
 box(x,1.88,11.25,1.24,1.17,.12,dark)
 for(const i of [-1,1])for(const j of [-1,1])box(x+i*.248,1.88+j*.222,11.322,.432,.375,.015,amber)
 for(const s of [-1,1]){
   const shutter=box(x+s*.84,1.87,11.27,.42,1.14,.11,red);shutter.rotation.y=-s*.21
   for(let i=0;i<5;i++)box(x+s*.83,1.48+i*.185,11.339,.365,.03,.013,metal)
 }
 box(x,1.29,11.37,1.48,.13,.34,wood)
}
for(let i=0;i<5;i++)box(0,-.06+i*.027,11.68-i*.13,2.18,.19,.39,ashlar[i])
// Galvanized chimney and keeper's stove.
for(let j=0;j<8;j++)box(-1.3,3.95+j*.16,3.72,.73,.21,.67,ashlar[j%5])
box(-1.3,5.22,3.72,.91,.16,.84,mortar);box(-1.3,5.33,3.72,.65,.12,.56,metal)
prop('stove',-1.3,.1,3.86)
box(.7,1.86,3.18,1.9,1.26,.05,dark)
{const c=document.createElement('canvas');c.width=768;c.height=512
 const g=c.getContext('2d');g.fillStyle='#d8caa2';g.fillRect(0,0,768,512);g.strokeStyle='#5c6a68';g.lineWidth=2;g.strokeRect(16,16,736,480)
 // Contours round the island, soundings, and the five lanes ships use.
 for(let k=0;k<6;k++){g.globalAlpha=.75-k*.1;g.beginPath();for(let a=0;a<=64;a++){const t=a*tau/64,r=52+k*30+(6+k*4)*Math.sin(t*3+k*.5)+5*Math.sin(t*5);g.lineTo(384+r*1.3*Math.cos(t),290+r*Math.sin(t)*.86)}g.stroke();if(!k){g.fillStyle='#a9a071';g.fill()}}
 g.globalAlpha=.8;g.setLineDash([12,9]);g.strokeStyle='#8a4d42';g.lineWidth=3
 for(const a of [-52,-24,0,24,48]){const t=(a-90)*rad;g.beginPath();g.moveTo(384+70*Math.cos(t),290+60*Math.sin(t));g.lineTo(384+330*Math.cos(t),290+250*Math.sin(t));g.stroke()}
 g.setLineDash([]);g.fillStyle='#3c4a4a';g.font='15px Palatino Linotype,Georgia,serif'
 for(let k=0;k<46;k++){const x=40+rand()*680,y=70+rand()*400;if(Math.hypot((x-384)/1.3,(y-290)/.86)>66)g.fillText(String(3+Math.floor(rand()*24)),x,y)}
 g.fillStyle='#8a4d42';g.beginPath();g.arc(384,290,8,0,tau);g.fill();g.fillStyle='#2c3a3b';g.font='italic 34px Palatino Linotype,Georgia,serif';g.fillText('North Channel',36,56)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 mesh(new T.PlaneGeometry(1.7,1.1),new T.MeshStandardMaterial({map:tex,roughness:1}),.7,1.86,3.212)}
// Hanging lamp over the room.
const pendant=prop('pendant',0,3.24,6.99)
base.z=0
for(let i=0;i<11;i++){
 const x=(i%2===0?-1:1)*(2.53+rand()*.24),z=26+i*.75
 rod([x,.01,z],[x,-1.72,z-1.41],.085,dark)
}
for(let i=0;i<4;i++){
 const p=group(-2.72,-.3,27+i*2)
 mesh(new T.TorusGeometry(.29,.081,6,15),metal,0,0,0,p).rotation.y=Math.PI/2
}
function coastCliffs(){
 const n=136,verts=[],colors=[],ix=[]
 function ring(level){
   for(let i=0;i<n;i++){
     const a=i*tau/n
     const inlet=1-0.06*Math.cos(a*3)+0.05*Math.sin(a*7)
     const jag=.92+.1*Math.sin(a*19)+.033*Math.cos(a*51)
     const dist=(level<2?37+level*5:45+level)*inlet*jag*cove(a)
     const y=[-.62,-.9,-2.1,-3.05,-5.7][level]+Math.sin(a*9+level)*.19
     verts.push(Math.cos(a)*dist,y,Math.sin(a)*dist*1.17)
     const color=new T.Color([0x68735b,0x555e55,0x3c5154,0x294350,0x183642][level])
     color.multiplyScalar(.79+.2*rand());colors.push(color.r,color.g,color.b)
   }
 }
 for(let i=0;i<5;i++)ring(i)
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){
   const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,b,b+n,a,b+n,a+n)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeVertexNormals()
 mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.99}))
}
coastCliffs()
for(let j=0;j<4;j++){
 const p=group(-115-j*9,-2,-105+j*14)
 for(let i=0;i<9;i++){
   const o=mesh(rockGeo,boulder,i*4,0,2*Math.sin(i),p)
   o.rotation.set(rand(),rand()*tau,rand());o.scale.set(5+rand()*8,2+rand()*5,5+rand()*7)
 }
}
// Batch static boards, tiles and blocks by surface material.
scene.updateMatrixWorld(true)
const batches=new Map()
for(const o of scene.children){
 if(o.geometry!==cube||!o.isMesh)continue
 const list=batches.get(o.material)||[]
 list.push(o);batches.set(o.material,list)
}
for(const [material,objects] of batches){
 if(objects.length<4)continue
 const batch=new T.InstancedMesh(cube,material,objects.length)
 objects.forEach((obj,i)=>{batch.setMatrixAt(i,obj.matrixWorld);scene.remove(obj)})
 batch.castShadow=true;batch.receiveShadow=true;scene.add(batch)
}
for(const p of vessels){
 beacon(p,1.44,2.2,0,0xffd19b,3.3);beacon(p,.32,1.38,0,0xffe5bd,1.65)
 const flag=mesh(new T.PlaneGeometry(.62,.36,8,1).translate(.31,0,0),new T.MeshStandardMaterial({color:0xb0503c,side:T.DoubleSide,emissive:0x3a130c}),-2.62,1.05,0,p);flag.name='pennant';rod([-2.62,.35,0],[-2.62,1.28,0],.016,metal,p)
}
const cottageGlow=beacon(scene,0,2.35,11.76,0xffc372,5.3);cottageGlow.material.opacity=.32
for(const o of scene.children)if(o.isMesh&&o.material.isMeshStandardMaterial){
 o.receiveShadow=true
 if(o.geometry.type==='CylinderGeometry'&&o.position.y>.1)o.castShadow=true
}
const mist=Array.from({length:11},()=>beacon(scene,0,0,0,0x9eaab0,1.2))
function chimneySmoke(t,quality){
 mist.forEach((o,i)=>{
   const f=(t*.19+i/11)%1
   o.visible=quality>34
   o.position.set(-1.3+f*5.4,5.45+f*2.4,4.72+f*Math.sin(i*6)*.57)
   o.scale.setScalar(.36+f*2.25);o.material.opacity=.21*(1-f)
   o.material.blending=T.NormalBlending
 })
}
