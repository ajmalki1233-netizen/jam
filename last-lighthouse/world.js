'use strict'
const T=THREE,rad=Math.PI/180,tau=Math.PI*2
// A lamp that does not reach a spot, or shines on its back, is skipped there together with its soft shadow. three.js works all of them out for every pixel; the picture is the same.
const lampSkip=(k,...l)=>{for(const [a,b] of l){if(!T.ShaderChunk[k].match(a))console.error('three.js changed: '+k);T.ShaderChunk[k]=T.ShaderChunk[k].replace(a,b)}}
lampSkip('lights_fragment_begin',[/(get(?:Point|Spot|Directional)LightInfo\([^;]*;)/g,'$1 directLight.visible=directLight.visible&&dot(geometryNormal,directLight.direction)>0.;'],[/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (get\w*Shadow\(.*\)) : 1\.0;/g,'if(directLight.visible&&receiveShadow)directLight.color*=$1;'],[/(RE_Direct\( directLight,)/g,'if(directLight.visible)$1'])
lampSkip('shadowmap_pars_fragment',[/texture2D\( depths, uv \)/g,'textureLod( depths, uv, 0. )'],[/texture2D\( shadow, uv \)/g,'textureLod( shadow, uv, 0. )'])
const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,innerWidth/innerHeight,.065,490)
camera.rotation.order='YXZ'
let renderer
try{renderer=new T.WebGLRenderer({antialias:false,depth:false,stencil:false})}catch{}
const graphics=!!renderer
if(graphics){
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=true
 // Nearest first, so what stands in front hides the rest before it is painted.
 renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id)
 document.body.prepend(renderer.domElement)
}
scene.fog=new T.FogExp2(0x8ea5a4,.009)
const ambient=new T.HemisphereLight(0xbfd9ea,0x7d7358,2.0),sun=new T.DirectionalLight(0xffe2aa,2.45)
sun.position.set(-34,37,32);scene.add(ambient,sun)
 sun.castShadow=true;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-26,right:26,top:25,bottom:-25,near:1,far:125});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.045
let seed=4917
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
// The painted surfaces in materials.js: 0 plaster, 1 timber, 2 rock, 3 turf, 4 hide, 5 barnacles, 6 rusted paint, 7 sackcloth, 8 bark. Two sheets of four and one tile.
const tiles=Array.from({length:9},()=>{const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;t.mean={value:.4};return t})
;[[surfaceSheet,2,8,1,0],[hideSheet,4,5,6,7],[turfTile,3]].forEach(([src,...list])=>{
 const sheet=new Image()
 sheet.onload=()=>list.map(i=>tiles[i]).forEach((t,i)=>{
  const c=document.createElement('canvas'),n=c.width=c.height=sheet.width/(list.length>1?2:1),g=c.getContext('2d',{willReadFrequently:true})
  g.drawImage(sheet,-(i%2)*n,-(i>>1)*n)
  const d=g.getImageData(0,0,n,n).data;let sum=0,k=0
  for(let j=0;j<d.length;j+=404,k++)sum+=Math.pow((d[j]*.3+d[j+1]*.59+d[j+2]*.11)/255,2.2)
  t.mean.value=sum/k;t.image=c;t.needsUpdate=true
 })
 sheet.src=src
})
// Object-space triplanar mapping at true scale, soft edges on every box, and per-piece variation.
function finish(m,{tile,size=1,mono=0,bump=.0025,moss=0}={}){
 if(tile!==undefined)m.map=tiles[tile]
 m.onBeforeCompile=o=>{
  Object.assign(o.uniforms,{tileSize:{value:1/size},mono:{value:mono},bump:{value:bump*size},fine:{value:tile===2?.35:0},moss:{value:moss},mean:tile===undefined?{value:1}:tiles[tile].mean})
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
   uniform float tileSize;uniform float mono;uniform float bump;uniform float moss;uniform float fine;uniform float mean;varying vec3 vP;varying vec3 vSeed;`)
  .replace('#include <map_fragment>',`float relief=0.;
   #ifdef USE_MAP
    vec3 q=vP*tileSize,w=abs(cross(dFdx(vP),dFdy(vP)));w=pow(w/max(length(w),1e-9),vec3(5.));w/=w.x+w.y+w.z;
    // Most surfaces face one side of the texture box: a side that hardly counts is not looked up.
    vec3 qx=dFdx(q),qy=dFdy(q);w*=step(.02,w);w/=w.x+w.y+w.z;vec3 tx=vec3(0.),ty=tx,tz=tx;
    if(w.x>0.)tx=textureGrad(map,q.zy,qx.zy,qy.zy).rgb;if(w.y>0.)ty=textureGrad(map,q.xz,qx.xz,qy.xz).rgb;if(w.z>0.)tz=textureGrad(map,q.xy,qx.xy,qy.xy).rgb;vec3 t=tx*w.x+ty*w.y+tz*w.z;
    float broad=dot(texture2D(map,(q.xy+q.zx)*.137).rgb,vec3(.3,.59,.11))/mean;
    relief=dot(t,vec3(.3,.59,.11))/mean;
    diffuseColor.rgb*=mix(t,vec3(relief),mono)*mix(.75,1.2,clamp(broad*.6,0.,1.))*(.86+.26*vSeed.x);
   #endif`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   #ifdef USE_MAP
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;
    float near=1.-smoothstep(5.,16.,length(vViewPosition));
    if(near>0.&&bump>0.){
     // Heights a texel or a pixel apart on the side of the texture box that faces us: smooth at any distance.
     vec3 gx=dFdx(q),gy=dFdy(q);bool X=w.x>w.y&&w.x>w.z,Y=w.y>w.z;vec2 uv=X?q.zy:Y?q.xz:q.xy,ux=X?gx.zy:Y?gx.xz:gx.xy,uy=X?gy.zy:Y?gy.xz:gy.xy;
     float texel=1./float(textureSize(map,0).x),kx=max(1.,texel/max(length(ux),1e-7)),ky=max(1.,texel/max(length(uy),1e-7));const vec3 L=vec3(.3,.59,.11);
     float h=dot(X?tx:Y?ty:tz,L),hx=(dot(textureGrad(map,uv+ux*kx,ux,uy).rgb,L)-h)/kx,hy=(dot(textureGrad(map,uv+uy*ky,ux,uy).rgb,L)-h)/ky;
     if(fine>0.){vec2 v2=uv*4.3+.37,a=ux*4.3,b=uy*4.3;float kk=max(kx/4.3,1.),k2=max(ky/4.3,1.),n=dot(textureGrad(map,v2,a,b).rgb,L);diffuseColor.rgb*=mix(1.,.45+.55*n/mean,near*fine);
      hx+=.3*(dot(textureGrad(map,v2+a*kk,a,b).rgb,L)-n)/kk;hy+=.3*(dot(textureGrad(map,v2+b*k2,a,b).rgb,L)-n)/k2;}
     vec3 nn=normal-sign(det)*bump*near/mean*(hx*r1+hy*r2)/max(abs(det),1e-14);float big=dot(nn,nn);if(big>.01&&big<400.)normal=nn/sqrt(big);}
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.145,.06)*relief,moss*smoothstep(.55,.9,(vec4(normal,0.)*viewMatrix).y));
   #endif`)
 }
 return m
}
const surface3=(color,o)=>finish(new T.MeshStandardMaterial({color,roughness:.9}),o)
const wood=surface3(0xffffff,{tile:1,size:1.5}),dark=surface3(0x4a3427,{tile:1,size:1.5,mono:1})
const cream=surface3(0xffffff,{tile:0,size:2.6,bump:.0016}),red=surface3(0x77463c,{tile:0,size:1.7,mono:.85,bump:.0008})
const slate=surface3(0xffffff,{tile:2,size:1.7,bump:.0024}),boulder=surface3(0xffffff,{tile:2,size:2.1,bump:.0026,moss:.8}),grass=surface3(0xffffff,{tile:3,size:3.2,bump:0})
const brass=surface3(0xb98a4c,{tile:0,size:.8,mono:.8,bump:.0008});brass.roughness=.48
function mat(color,emissive=0){return finish(new T.MeshStandardMaterial({color,emissive,roughness:.72}))}
const metal=mat(0x29383a),glass=new T.MeshBasicMaterial({color:0x7cbdbe,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
const amber=mat(0xf4c580,0xdf8e39),monster=mat(0x224b54,0x081d26),white=mat(0xf0f4cb,0xcac1a1)
const warm=new T.PointLight(0xffcb94,12,11,1.5);warm.position.set(0,2.72,7.9);scene.add(warm)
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
// Every shelf has its colour, and everything that belongs on it wears the same one.
const shelfWord=['FUEL','FOOD','SCRAP'],shelfTint=['#f2ae4a','#93cf78','#86bdea']
function sign(text,x,y,z,w=2,r=0,tint=''){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const g=c.getContext('2d');g.fillStyle=tint||'#253636';g.fillRect(0,0,512,128)
 g.strokeStyle=tint?'#1b2a2c':'#c29664';g.lineWidth=7;g.strokeRect(9,9,494,110)
 g.fillStyle=tint?'#14201f':'#ffe3a7';g.font=(tint?'700 74px':'600 46px')+' "Palatino Linotype","Book Antiqua",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,65,462)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 mesh(new T.PlaneGeometry(w,w*.25),new T.MeshStandardMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.22,roughness:.8}),x,y,z).rotation.y=r
}
// Random numbers for the sea and the sky in a table: each entry holds the four corners of its square, so one look replaces four long sums.
const corners=(()=>{const n=256,d=new Uint16Array(n*n*4),h=(x,y)=>{const v=Math.sin((x&255)*127.1+(y&255)*311.7)*43758.5453;return T.DataUtils.toHalfFloat(v-Math.floor(v))};for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4)d.set([h(x,y),h(x+1,y),h(x,y+1),h(x+1,y+1)],k);const t=new T.DataTexture(d,n,n,T.RGBAFormat,T.HalfFloatType);t.needsUpdate=true;return{value:t}})()
const noise=`uniform sampler2D corners;
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=texelFetch(corners,ivec2(i)&255,0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`
const horizonDay='vec3(.52,.62,.65)',horizonNight='vec3(.0065,.0125,.020)' // linear, matches the fog below
// Swell: amplitude, x, z, speed.
const swell=[[.27,.11,.07,.9],[.17,-.19,.13,1.25],[.09,.31,.29,-1.7]]
const seaLevel=-2.3,sea=(x,z,t)=>seaLevel+swell.reduce((h,[a,u,v,w])=>h+a*Math.sin(x*u+z*v+t*w),0)
const swellCode=swell.map(([a,u,v,w])=>'{float q=v.x*'+u.toFixed(3)+'+v.y*'+v.toFixed(3)+'+time*'+w.toFixed(3)+';h+='+a.toFixed(3)+'*sin(q);g+='+a.toFixed(3)+'*cos(q)*vec2('+u.toFixed(3)+','+v.toFixed(3)+');}').join('')
const oceanUniform={corners,time:{value:0},night:{value:0},ray:{value:new T.Vector3(0,-.12,-1)},sweep:{value:0},cone:{value:new T.Vector2(.93,.96)},tight:{value:0}}
const water=new T.ShaderMaterial({
 uniforms:oceanUniform,
 vertexShader:`varying vec3 p;uniform float time;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;vec2 v=p.xz,g=vec2(0.);float h=0.;${swellCode}p.y+=h;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;uniform float time;uniform float night;uniform vec3 ray;uniform float sweep;uniform float tight;uniform vec2 cone;
 ${noise}
 float wave(vec2 v){return fbm(v*.17+vec2(time*.07,-time*.05))*2.2+fbm(v*.62+vec2(-time*.16,time*.11))*.62;}
 void main(){float d=distance(p.xz,cameraPosition.xz);
 if(d>=330.){gl_FragColor=vec4(mix(${horizonDay},${horizonNight},night),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 return;} // out there it is all haze
 float e=.12+d*.012;vec2 v=p.xz;
 float roll=0.;vec2 g=vec2(0.);{float h=0.;${swellCode}roll=h;}
 float h=wave(v)+roll*.55,fade=1./(1.+d*.012);
 float w=h-roll*.55;
 vec3 n=normalize(vec3((w-wave(v+vec2(e,0.)))/e*.75*fade-g.x*2.2,1.,(w-wave(v+vec2(0.,e)))/e*.75*fade-g.y*2.2));
 vec3 eyeDir=normalize(cameraPosition-p),r=reflect(-eyeDir,n);
 float fres=.03+.97*pow(1.-max(dot(n,eyeDir),0.),5.);
 vec3 deep=mix(vec3(.045,.135,.16),vec3(.0015,.006,.010),night),lit=mix(vec3(.13,.29,.30),vec3(.004,.014,.019),night);
 float gold=4.*night*(1.-night);vec3 sky=vec3(.30,.11,.02)*gold*pow(1.-max(r.y,0.),4.)+mix(mix(${horizonDay},vec3(.33,.49,.60),clamp(r.y*1.6,0.,1.)),mix(${horizonNight},vec3(.004,.010,.022),clamp(r.y*1.6,0.,1.)),night);
 vec3 c=mix(mix(deep,lit,smoothstep(.75,1.95,h)),sky,clamp(fres,0.,.82));
 vec3 key=normalize(mix(vec3(-.58,.6,.55),vec3(-.58,.23,-.65),night));
 c+=pow(max(dot(r,key),0.),mix(90.,50.,night))*mix(vec3(1.,.87,.62)*.8,vec3(.35,.45,.55)*.075,night);
 float cap=smoothstep(1.72,2.05,h)*smoothstep(.42,.72,vn(v*2.7+time*.3));
 float shore=length(v*vec2(1.,.86))/(1.-.53*exp(-pow((atan(v.y,v.x)-1.5708)/.38,2.))),surf=0.;
 // Breakers: bands that roll in toward the island and fade up the shore.
 if(shore<68.){float lace=smoothstep(.36,.62,fbm(v*.85-vec2(time*.13))),set=fract(shore*.095+time*.085+vn(v*.06)*.9);surf=(1.-smoothstep(44.,50.,shore))*lace*.7+(1.-smoothstep(52.,68.,shore))*smoothstep(.78,.97,set)*smoothstep(1.,.97,set)*(.35+.65*lace);}
 c+=(cap*.55*fade+surf*.75)*mix(vec3(.68,.76,.74),vec3(.030,.046,.056),night);
 // The lamp on the water: lit body colour, bright foam and a glitter path back toward the lens.
 vec3 ld=p-vec3(0.,11.51,0.);float ll=length(ld);ld/=ll;
 float beam=smoothstep(cone.x,cone.y,dot(ld,ray))*sweep*mix(1.25,4.2,tight)/(1.+ll*.009);
 c+=beam*(vec3(.13,.17,.13)*(.35+.42*h)+vec3(.8,.7,.5)*(cap*.5+surf*.55)+vec3(1.,.86,.6)*(pow(max(dot(r,-ld),0.),24.)*.9+pow(max(dot(n,-ld),0.),3.)*.16));
 c=mix(c,mix(${horizonDay},${horizonNight},night),smoothstep(60.,330.,d));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
})
const seaGrid=new T.PlaneGeometry(2,2,150,150);{const a=seaGrid.attributes.position.array;for(let i=0;i<a.length;i++)if(i%3<2)a[i]=Math.sign(a[i])*Math.abs(a[i])**1.7*425}
const ocean=mesh(seaGrid,water,0,seaLevel,0);ocean.frustumCulled=false;ocean.renderOrder=1; // sea, then sky, after everything solid: painted only where they show
ocean.rotation.x=-Math.PI/2
const skyU={corners,night:oceanUniform.night,time:oceanUniform.time}
mesh(new T.SphereGeometry(415,36,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float night;uniform float time;
 ${noise}
 void main(){vec3 q=normalize(d);float h=max(0.,q.y);
 vec3 day=mix(${horizonDay},vec3(.22,.40,.55),pow(h,.55)),dark=mix(${horizonNight},vec3(.0016,.0038,.0085),pow(h,.45));
 vec2 u=q.xz/(h+.16)*1.15+vec2(time*.004,0.);
 float c=fbm(u+fbm(u*1.7)*.7),thick=smoothstep(.42,.78,c),under=smoothstep(.5,.95,fbm(u+vec2(.16,-.14)+fbm(u*1.7)*.7));
 float sunny=pow(max(0.,dot(q,normalize(vec3(-.58,.6,.55)))),6.),moon=max(0.,dot(q,normalize(vec3(-.58,.23,-.65))));
 day=mix(day,mix(vec3(.93,.90,.83),vec3(.50,.57,.61),under)+sunny*vec3(.3,.2,.05),thick*smoothstep(.0,.16,h)*.9);
 day+=sunny*vec3(.16,.11,.03)+pow(1.-h,9.)*vec3(.07,.05,.01);
 dark+=(pow(moon,60.)*vec3(.022,.03,.042)+smoothstep(.9991,.9995,moon)*vec3(.34,.37,.36))*(1.-thick*.75);
 dark+=thick*smoothstep(0.,.16,h)*mix(vec3(.0045,.0075,.011),vec3(.016,.022,.031),pow(moon,12.));
 // Golden hour: the last light runs along the horizon while day turns to night.
 float low=pow(1.-h,6.),west=pow(max(0.,dot(normalize(q.xz+1e-4),vec2(-.726,.688))),2.);
 gl_FragColor=vec4(mix(day,dark,night)+4.*night*(1.-night)*low*mix(vec3(.10,.045,.03),vec3(.62,.24,.045),west)*(1.+thick*.5),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
})).renderOrder=2
const ease=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// A deep bay on the south shore brings the dock close to the cottage.
const cove=a=>1-.53*Math.exp(-(((a-Math.PI/2)/.38)**2))
// Island height, shared by the mesh, the props and the player's feet. Flat at the house, path and dock.
function ground(x,z){
 const away=ease(12.5,24,Math.hypot(x+1.5,z-8))*ease(2.4,8,Math.abs(x)+(z<10?9:0))*(1-ease(31,39,Math.hypot(x,z*.87)/cove(Math.atan2(z,x))))
 return away*(1.05+.75*Math.sin(x*.19+1.3)*Math.cos(z*.16)+.35*Math.sin(x*.41-z*.33))
}
function land(){
 // Tint over the painted turf: trodden earth on the path, sand by the water, damp and dry patches between.
 const n=96,rings=30,verts=[0,0,0],tint=[1,1,1],ix=[]
 for(let k=1;k<=rings+1;k++)for(let i=0;i<n;i++){
   const a=i*tau/n,edge=(44+4*Math.sin(a*5)+2*Math.sin(a*9))*cove(a),r=edge*(k>rings?1.08:.96*k/rings)
   const x=r*Math.cos(a),z=r*Math.sin(a)*1.16
   verts.push(x,k>rings?-3.6:ground(x,z)-.18*ease(.7,1,k/rings),z)
   const sand=ease(.8,.97,k/rings),worn=(1-ease(.7,2.6,Math.abs(x)))*ease(11,13,z),dry=.5+.5*Math.sin(x*.23+1)*Math.cos(z*.19+x*.07)
   const at=(green,dust,earth,beach)=>(green+(dust-green)*dry)*(1-Math.max(sand,worn))+(sand>worn?beach*sand:earth*worn);tint.push(at(.78,1.12,1.2,1.75),at(.98,1.04,1,1.55),at(.72,.8,.82,1.3))
 }
 for(let i=0;i<n;i++){
   const j=(i+1)%n;ix.push(0,j+1,i+1)
   for(let k=0;k<rings;k++){const a=1+i+k*n,b=1+j+k*n;ix.push(a,b,b+n,a,b+n,a+n)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(ix);geo.computeVertexNormals();grass.vertexColors=true
 mesh(geo,grass).receiveShadow=true
}
land()
// Blender props (props.py): vertex colours already hold paint and baked shade; finish() adds the surface texture.
const coat=(o,extra)=>finish(Object.assign(new T.MeshStandardMaterial({vertexColors:true,...extra}),{}),o)
const skins={
 wood:coat({tile:1,size:1.5,bump:.002},{roughness:.88}),paint:coat({tile:0,size:1.3,mono:.8,bump:.0012},{roughness:.72}),metal:coat({tile:0,size:.8,mono:.6,bump:.0008},{roughness:.42}),
 cloth:coat({tile:7,size:.13,mono:.9,bump:.0012},{roughness:1,side:T.DoubleSide}),stone:coat({tile:2,size:1.4,bump:.0024},{roughness:.95}),flesh:coat({tile:4,size:.42,mono:1,bump:.0016},{roughness:.26,side:T.DoubleSide}),ashlar:coat({tile:2,size:1.1,mono:1,bump:.0026},{roughness:.95}),bark:coat({tile:8,size:.8,mono:.5,bump:.005},{roughness:1,color:new T.Color(1.45,1.38,1.3)}),
 leaf:new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}),glow:new T.MeshBasicMaterial({vertexColors:true}),glass:new T.MeshStandardMaterial({vertexColors:true,emissive:0xdfa049,emissiveIntensity:.18,roughness:.12,transparent:true,opacity:.72})
}
const unpack=t=>typeof t==='string'?Uint8Array.from(atob(t),c=>c.charCodeAt(0)):t // the published build hands over bytes (work/lh-pack.cjs)
const propGeo={}
skins.leaf.onBeforeCompile=o=>{
 o.uniforms.time=oceanUniform.time;parts(o)
 o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nuniform float time;')
 .replace('#include <begin_vertex>',`#include <begin_vertex>
  transformed.xz+=max(0.,position.y)*.022*vec2(sin(time*1.6+position.x*3.+modelMatrix[3].x),cos(time*1.25+position.z*3.+modelMatrix[3].z));`)
 o.fragmentShader=o.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
}
// Leafy twigs on cards, one picture per kind of tree: pine, oak, hawthorn, rowan. Colour and shape come as two sheets.
const sprays=Array.from({length:4},()=>{const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})
{const load=src=>new Promise(done=>{const i=new Image();i.onload=()=>done(i);i.src=src})
 Promise.all([load(foliageSheet),load(foliageShape)]).then(([paint,shape])=>sprays.forEach((t,i)=>{
  const n=paint.width/2,read=o=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.translate(0,n);g.scale(1,-1);g.drawImage(o,-(i%2)*n,-(i>>1)*n);return g.getImageData(0,0,n,n)}
  const out=read(paint),cut=read(shape).data;for(let k=0;k<cut.length;k+=4)out.data[k+3]=cut[k]
  t.isDataTexture=true;t.image={data:new Uint8Array(out.data.buffer),width:n,height:n};t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true
 })).then(()=>{sun.shadow.needsUpdate=true})} // the sun's shadow map is drawn once, so again when the leaves have their shape
sprays.forEach((map,i)=>{
 const m=skins['spray'+i]=new T.MeshStandardMaterial({vertexColors:true,map,alphaTest:.42,roughness:.9,side:T.DoubleSide})
 m.onBeforeCompile=o=>{
  o.uniforms.time=oceanUniform.time
  o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nuniform float time;').replace('#include <begin_vertex>',`#include <begin_vertex>
   float gust=.6+.4*sin(time*.5+modelMatrix[3].x);transformed+=gust*vec3(.05*sin(time*1.3+position.x*1.1+position.z),.03*sin(time*1.9+position.x*2.3),.05*cos(time*1.1+position.z*1.3))+uv.y*.035*vec3(sin(time*4.1+position.x*7.),cos(time*3.7+position.z*9.),sin(time*3.3+position.y*8.));`)
  // Small far leaves would thin out with the mip levels, so the cut loosens with distance. Leaves glow a little against the light.
  o.fragmentShader=o.fragmentShader.replace('#include <alphatest_fragment>',`vec2 td=vMapUv*512.;diffuseColor.a*=1.+.3*max(0.,.5*log2(max(dot(dFdx(td),dFdx(td)),dot(dFdy(td),dFdy(td)))));
   #include <alphatest_fragment>`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*reflectedLight.indirectDiffuse*.45;\n#include <opaque_fragment>')
 }
})
const skins0=surface3(0xb59a68,{tile:0,size:.3,mono:.9,bump:.001})
function geometry(name){
 return propGeo[name]??=propParts[name].map(([kind,pos,nor,col,ix])=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(unpack(pos).buffer),v=>v/4000),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(unpack(nor).buffer),3,true))
   g.setAttribute('color',new T.BufferAttribute(Float32Array.from(unpack(col),v=>(v/255)**2.2),3));g.setIndex(new T.BufferAttribute(new Uint16Array(unpack(ix).buffer),1))
   // A leaf card is six corners from stalk to tip, in this order.
   if(kind.startsWith('spray')){const card=[0,0,1,0,1,.5,0,.5,1,1,0,1],n=g.attributes.position.count;g.setAttribute('uv',new T.BufferAttribute(Float32Array.from({length:n*2},(_,i)=>card[i%12]),2))}
   return [kind,g]
 })
}
// The turn that lays something flat on the ground at a point; much 1 follows the slope fully.
const slopeTurn=(x,z,much=1)=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3((ground(x-.3,z)-ground(x+.3,z))*much,.6,(ground(x,z-.3)-ground(x,z+.3))*much).normalize())
function prop(name,x=0,y=0,z=0,turn=0,p=scene){
 const o=group(x,y,z,p);o.rotation.y=turn
 for(const [kind,g] of geometry(name)){const m=mesh(g,skins[kind],0,0,0,o);m.castShadow=kind!=='glow'&&kind!=='glass';m.receiveShadow=true}
 return o
}
// Many copies in one draw: spots are [x,y,z,turn,sx,sy,sz].
// The same copies, shared out over squares of land, so those behind you or outside the beam are not drawn.
function squares(o){
 const lists=new Map(),m=new T.Matrix4(),c=new T.Color()
 for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const k=Math.floor(m.elements[12]/20)+':'+Math.floor(m.elements[14]/20);if(!lists.has(k))lists.set(k,[]);lists.get(k).push(i)}
 scene.remove(o)
 return [...lists.values()].map(list=>{
   const p=new T.InstancedMesh(o.geometry,o.material,list.length);p.castShadow=o.castShadow;p.receiveShadow=o.receiveShadow;p.list=list
   list.forEach((i,k)=>{o.getMatrixAt(i,m);p.setMatrixAt(k,m);if(o.instanceColor){o.getColorAt(i,c);p.setColorAt(k,c)}})
   p.computeBoundingSphere();p.boundingSphere.radius+=.6;scene.add(p);return p // room to sway
 })
}
function props(name,spots){
 return geometry(name).map(([kind,g])=>{
   const o=new T.InstancedMesh(g,skins[kind],spots.length);o.castShadow=o.receiveShadow=true
   spots.forEach(([x,y,z,turn=0,a=1,b=a,c=a,lie=0],i)=>{dummy.position.set(x,y,z).add(base);dummy.rotation.set(0,turn,0);if(lie)dummy.quaternion.premultiply(slopeTurn(x,z,lie));dummy.scale.set(a,b,c);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)});scene.add(o);return o
 })
}
const dummy=new T.Object3D()
const rockGeo=geometry('rock0')[0][1],rockKinds=[0,1,2].map(i=>geometry('rock'+i)[0][1])
const inWay=(x,z)=>z>0&&Math.abs(x)<5.6
boulder.vertexColors=slate.vertexColors=true
const stones=rockKinds.map(g=>{const o=new T.InstancedMesh(g,boulder,72);o.castShadow=o.receiveShadow=true;o.count=0;scene.add(o);return o})
// Where the tide leaves things, as [x, z].
const finds=[[-9,20],[-14.75,16.5],[9,21],[14,16],[19,9],[23,1],[18,-7.5],[-12,9],[-20,8],[-24.5,-1.75],[-22,-12],[12,-16],[-10,-19],[3,-22],[7,14],[-9.5,2]]
// Land, beach and the shelf that drops away under the sea.
function bed(x,z){
 const a=Math.atan2(z/1.16,x),k=Math.hypot(x,z/1.16)/((44+4*Math.sin(a*5)+2*Math.sin(a*9))*cove(a))
 return k<.96?ground(x,z)-.18*ease(.7,1,k):mix3(-.18,-3.6,Math.min(1,(k-.96)/.12))-Math.max(0,k-1.08)*14
}
const mix3=(a,b,t)=>a+(b-a)*t
// Trees, driftwood and beach finds have their own ground; no stone may take it. [x, z, room]
const trees=[['pinebent',13.5,1.5,.3,1.2],['oak',-13,-6,-.4,1.05],['oldthorn',-17,3.5,.2,1.1],['pine',8,-15,.5,1],['rowan',17,13,-.2,.95],['hawthorn',-9.5,-15,.1,1.15]],drift=[[12,19.5,.4,1],[-12.5,18.6,2.2,1.2],[24,5,1.2,1.1],[-24,5,.2,1.3],[-15,-20,1,1.2],[6,-23.5,2.8,1]]
const kept=[...trees.map(p=>[p[1],p[2],1.5]),...drift.map(p=>[p[0],p[1],1.7]),...finds.map(p=>[...p,.75]),[25,-12,4],[5.6,22.4,2.2],[9.4,10.9,2.9]]
// Seat one stone: broad side down, its middle at the lowest ground around it, so half of it is always buried and nothing hangs in the air.
let stoneCount=0
function seat(x,z,w,d,show,turn,lean=.1){
 if(inWay(x,z)||kept.some(([a,b,r])=>Math.hypot(a-x,b-z)<r+Math.max(w,d)*.9))return
 let low=9;for(let k=0;k<8;k++){const a=k*tau/8;low=Math.min(low,bed(x+w*.7*Math.cos(a),z+d*.7*Math.sin(a)))}
 low=Math.max(low,seaLevel-1);const top=Math.max(bed(x,z),seaLevel)+show,y=low-.05,o=stones[stoneCount%3]
 dummy.position.set(x,y,z);dummy.rotation.set((rand()-.5)*2*lean,turn+(rand()-.5)*.5,(rand()-.5)*2*lean,'YXZ');dummy.scale.set(w,(top-y)/.86,d);dummy.updateMatrix()
 if(o.count<72){o.setMatrixAt(o.count++,dummy.matrix);stoneCount++}
}
// An outcrop: one mother stone, slabs broken off against it, rubble at its feet, all bedded in the same direction.
function outcrop(x,z,s,turn,slabs=3,rubble=7){
 seat(x,z,s,s*.72,s*.62,turn,.08)
 for(let i=0;i<slabs;i++){const a=turn+.5+i*tau/slabs+rand()*.5,r=s*(.8+rand()*.25);seat(x+r*Math.cos(a),z+r*.85*Math.sin(a),s*(.5+rand()*.16),s*(.36+rand()*.12),s*(.24+rand()*.16),turn,.13)}
 for(let i=0;i<rubble;i++){const a=i*2.4+turn,r=s*(1.25+rand()*.65);seat(x+r*Math.cos(a),z+r*Math.sin(a),s*(.13+rand()*.12),s*(.12+rand()*.1),s*(.07+rand()*.07),turn+rand()*3,.2)}
}
// Headlands along the shore with open beach between them, then a few outcrops inland.
for(const [deg,s,out=.95] of [[-172,2.9],[-153,3.6,.99],[-134,2.1,.93],[-118,3.3],[-97,2.5,1],[-80,3.7],[-58,2.2,.93],[-41,3.4,.98],[-22,2.6],[-3,3.5,.97],[15,2.3],[33,3.1,.96],[52,2.4],[128,2.6],[146,3.4,.97],[165,2.4,.94]]){
 const a=deg*Math.PI/180,r=(44+4*Math.sin(a*5)+2*Math.sin(a*9))*cove(a)*out;outcrop(r*Math.cos(a),r*Math.sin(a)*1.16,s,-a+.5)
}
for(const [px,pz,s,t] of [[12.6,-6,2.3,.4],[-18.6,-9.2,2.5,1.1],[1.8,-18.4,2.2,.2],[19.4,4.4,1.7,1.9],[-7.6,-10.2,1.5,.8],[16.6,-14.2,2.4,.5],[-20.4,12.8,2,2.4],[14,7.6,1.4,1.2]])outcrop(px,pz,s,t,2,3)
// Plants lean away from the keeper's legs: xyz is where the feet are.
const walker={value:new T.Vector3(0,-99,0)}
function parts(o){
 o.uniforms.walker=walker
 o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 walker;').replace('#include <project_vertex>',`
 #ifdef USE_INSTANCING
  vec4 wp=modelMatrix*instanceMatrix*vec4(transformed,1.);float up=max(0.,wp.y-instanceMatrix[3].y);vec2 off=wp.xz-walker.xz;
  float push=(1.-smoothstep(.2,1.05,length(off)))*step(abs(wp.y-up-walker.y),.9)*min(up,.8);
  wp.xz+=off/max(length(off),.05)*push*.75;wp.y-=push*.3;
  vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
 #else
  #include <project_vertex>
 #endif`)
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
 o.uniforms.time=oceanUniform.time;parts(o)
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
  while(++tries<9&&(Math.abs(x)<1.7+rand()*.8&&z>11.5||Math.hypot(x,z)<4.1||Math.abs(x)<3.7&&z>3&&z<13.2||Math.abs(x+5.5)<1.5&&z>-2&&z<17.4||Math.abs(x-9.4)<1.6&&Math.abs(z-10.9)<2.2||Math.sin(x*.31+2)*Math.sin(z*.27)+rand()*.9<.05))
  const patch=ease(-.5,.9,Math.sin(x*.23)+Math.cos(z*.19+x*.07)+rand()*.7)
  dummy.position.set(x,ground(x,z)-.05,z);dummy.rotation.set(0,rand()*tau,0);dummy.scale.setScalar(.2+rand()*.24+patch*.2);dummy.scale.x=dummy.scale.z=dummy.scale.y*.9
  dummy.updateMatrix();tuft.setMatrixAt(i,dummy.matrix);tuft.setColorAt(i,c.copy(green).lerp(dry,patch*.8+rand()*.2).multiplyScalar(.85+rand()*.35))
 }}
const tufts=squares(tuft)
for(let i=0;i<22;i++){
 const o=mesh(rockGeo,slate,.83*Math.sin(i*.19)+(rand()-.5)*.45,.009,12.6+i*.555)
 o.scale.set(1.27+rand()*.5,.052+rand()*.033,.61+rand()*.27)
 o.rotation.y=(rand()-.5)*.54
}
props('deck',Array.from({length:11},(_,i)=>[0,-.05,25+i*.88,i%2*Math.PI]))
const posts=[];for(let z=25.6;z<34;z+=2.7)for(const x of [-2,2]){
 posts.push([x,0,z,z+x])
 if(z<33)mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0,.25,.5,.75,1].map(t=>new T.Vector3(x,1.06-.5*t*(1-t),z+2.7*t))),14,.026,6),skins0,0,0,0)
}
props('post',posts);prop('staging',0,0,32.2);prop('davit',1.72,0,33.7,2.62);for(const x of [-1.1,1.1])rod([x,1.1,33.05],[x,4.02,33.05],.045,dark);prop('barrel',1.62,0,30.9);prop('coil',1.5,0,27.1,1);prop('pot',-1.5,0,27.6,.5);prop('pot',-1.48,.42,27.62,.9)
prop('barrel',2.35,0,13.35);prop('barrel',2.95,0,13.1,2);prop('coil',2.36,.86,13.35)
sign('SUPPLY LANDING',0,3.72,33,2.55,Math.PI)
// The tower's plaster. Where something broke in, it is torn away along the edge breach.py was cut to, and cracks run out from there.
const holeSpots=[-82,-54,2,30].map(d=>d*rad),torn={value:new T.Vector4()},plaster=surface3(0xffffff,{tile:0,size:2.6,bump:.0016}),paintTower=plaster.onBeforeCompile
plaster.onBeforeCompile=o=>{
 paintTower(o);o.uniforms.torn=torn
 o.fragmentShader=o.fragmentShader.replace('#include <common>',`#include <common>
  uniform vec4 torn;float tri(float x){return abs(fract(x)-.5)*4.-1.;}`).replace('#include <color_fragment>',`#include <color_fragment>
  if(dot(torn,torn)>0.&&vP.y<1.6){
   float round_=atan(-vP.x,-vP.z);
   for(int i=0;i<4;i++){
    if(torn[i]==0.)continue;
    float at=i==0?${(-82*rad).toFixed(5)}:i==1?${(-54*rad).toFixed(5)}:i==2?${(2*rad).toFixed(5)}:${(30*rad).toFixed(5)},u=round_-at;u=(u-6.283185*floor(u/6.283185+.5))*3.395*torn[i];
    vec2 h=vec2(u,(vP.y+1.76)*.78);float p=length(h);if(p>2.)continue;
    float a=atan(h.y,h.x),t=a/6.283185,rim=.7+.06*sin(2.*a+2.2)+.09*tri(t*3.+.1)+.05*tri(t*8.+.2*sin(a*2.)+.6)+.032*tri(t*17.+.5*sin(a*3.+1.)+.1);
    if(p<rim)discard;
    // Cracks: nine crooked rays that thin out, each with a branch.
    float n=floor(t*9.),far=p-rim,k=fract(sin(n*91.7+float(i)*7.)*437.5),mid=(n+.3+.4*k)/9.,bend=.035*tri(far*3.1+k)+.018*tri(far*8.3+k*5.),reach=.35+.95*k;
    float off=abs(t-mid-bend*far)*6.283*p,fork=abs(t-mid-bend*far-(k-.5)*.16*max(0.,far-reach*.35))*6.283*p,wide=.013*(1.-far/reach);
    float crack=far<reach?1.-smoothstep(wide*.5,wide+fwidth(p)*.7,min(off,far>reach*.35?fork+.003:9.)):0.;
    // Bruised, dusty plaster close by, a pale chipped line on the very edge.
    diffuseColor.rgb*=mix(1.,.72+.22*relief,exp(-far*5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.04,.035),crack*.9);
   }
  }`)
}
cylinder(0,4.86,0,3.57,9.68,plaster,scene,64,3.02)
// The door stands at doorAt; everything that runs round the foot of the tower stops at its frame.
const doorAt=1.15,doorHalf=.215
const footBand=(y,r,h,m)=>mesh(new T.CylinderGeometry(r,r,h,60,1,true,doorAt+doorHalf,tau-2*doorHalf),m,0,y,0)
for(const [y,r,h,m] of [[.28,3.61,.54,slate],[1.42,3.55,.14,red]])footBand(y,r,h,m)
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
const beam=group(0,8.71,0);beam.rotation.order='YXZ';beam.rotation.x=-.12
const lampHead=new T.Vector3(0,8.71+lift,0)
// Half-angle of the light, wide for searching and tight for working. game.js counts a hit with the same number, so what is lit is what counts.
let beamSpread=.47
const cookie=(()=>{ // lens rings and glazing bars, projected with the light
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createRadialGradient(128,128,0,128,128,128)
 for(let i=0;i<=40;i++){const k=i/40,v=Math.round(255*(k>.97?0:(.965+.035*Math.cos(k*44))*(1-.5*k*k)*(k<.86?1:Math.max(0,1-(k-.86)/.11))));d.addColorStop(k,'rgb('+v+','+Math.round(v*.985)+','+Math.round(v*.95)+')')}
 g.fillStyle=d;g.fillRect(0,0,256,256);g.globalAlpha=.07;g.strokeStyle='#000';g.lineWidth=5;for(let i=0;i<6;i++){const a=i*Math.PI/3+.26;g.beginPath();g.moveTo(128+26*Math.cos(a),128+26*Math.sin(a));g.lineTo(128+128*Math.cos(a),128+128*Math.sin(a));g.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
const spot=new T.SpotLight(0xffdfa6,0,0,beamSpread,.32,.5);spot.target.position.set(0,0,-10);beam.add(spot,spot.target)
spot.map=cookie;spot.castShadow=true;spot.shadow.mapSize.set(1536,1536);spot.shadow.camera.near=5.4;spot.shadow.camera.far=170;spot.shadow.bias=-.0006;spot.shadow.normalBias=.03
// The keeper's hand lantern, so the walk and the stair can be found in the dark.
const handLight=new T.PointLight(0xffbe78,0,17,.9);scene.add(handLight)
// Only numbers change here: adding or removing a light would recompile every material mid-game.
let lampPower=0
function lamp(power,tight=0,spread=beamSpread){
 lampPower=power;beamSpread=spread;spot.angle=Math.min(1.2,spread*1.06);spot.intensity=power*(34+300*tight)
 oceanUniform.sweep.value=power;oceanUniform.tight.value=tight;oceanUniform.cone.value.set(Math.cos(spread*1.04),Math.cos(spread*.72))
}
base.y=0
const beforeStair=scene.children.length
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
// The stair hangs right under the lamp: it keeps its sun shadow, but the lamp must not throw it over half the island.
const noLampShadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});noLampShadow.onBeforeCompile=o=>{o.vertexShader=o.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nif(projectionMatrix[2][3]<-.5)gl_Position=vec4(9.,9.,9.,1.);')}
const stair=new Set(scene.children.slice(beforeStair));for(const o of stair)o.customDepthMaterial=noLampShadow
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
 sign(shelfWord[j],2.86,2.56,z,1.3,-Math.PI/2,shelfTint[j])
}
props('shelf',[0,1,2].map(j=>[2.6,.1,4.44+j*1.98]));for(let j=0;j<3;j++)prop('dressing',2.66,1.675,4.5+j*1.98,j===1?Math.PI:0)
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
const stack=[...Array(18)].map(crateModel)
const workCrate=crateModel()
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
const bytes=t=>typeof t==='string'?Uint8Array.from(atob(t),c=>c.charCodeAt(0)):t // the published build hands over bytes (work/lh-pack.cjs)
// Kinds in order: Lurker, Climber, Mimic, Drifter, Skitter pack, Leviathan, Hammerbull, Mudleaper, Stilt, Cloak ray.
const beastScale=[1.6,1.6,1.55,1.5,1.25,4.2,1.7,1.3,1.12,1.5]
// How each walks: [height of the body over its feet, stride, side bend, chest heave, belly wave, leap]. Studied from the crocodile's high walk,
// a beetle's tripods, a turtle hauling out, crabs going sideways, seals, mudskippers, spider crabs and vampire bats.
const gaits=[[1.56,.5,.16,0,0,0],[1.1,.55,.03,.05,0,0],[.86,.6,.02,.34,0,0],[0,0,0,0,0,0],[.6,.42,0,0,0,0],[0,0,0,0,0,0],[.52,.5,0,.22,.3,0],[.42,.55,.04,.1,0,.8],[5,1.05,.02,.1,0,0],[1.02,.5,.04,.12,0,0]]
const beastGeo=[]
// What each one's eyes are like, after a real animal: [pupil shape, inner iris, outer iris, white of the eye, how it shines back at a light].
// Crocodile, jumping spider, frogfish, box jellyfish, crab, cuttlefish, hammerhead shark, mudskipper, heron, skate.
const eyeKinds=[[0,0xd9c23a,0x5d7a1e,0x3a3a22,0xff8a3c],[1,0x7a3a12,0x120a08,0x0b0808,0xff5a36],[2,0xe8a04a,0x7a3218,0x5a3a2a,0xffb45a],[3,0xff9ab0,0x8a3a66,0xd8c6d8,0xa8e4ff],[4,0xb5502a,0x2a0f0a,0x1a0a08,0xffa070],
 [5,0xf2b632,0x8a3a10,0x2c2620,0xffc24a],[0,0xd9dccb,0x6f7a78,0xb9a9a0,0xd8f4ff],[6,0xf0c850,0x9a5a1a,0x2a4a46,0xb8ff9a],[2,0xffd21e,0xe07a08,0x4a1c18,0xfff07a],[7,0xc9b2f0,0x4c3a8a,0x2a2440,0xb79aff]]
function beast(type){
 const p=group(),part=creatureParts[type],n=part.rig.length+1,geo=beastGeo[type]??=(()=>{
   const g=new T.BufferGeometry(),paint=bytes(part.col),col=new Float32Array(paint.length)
   for(let i=0;i<col.length;i++)col[i]=i%4===3?paint[i]/255:(paint[i]/255)**2.2
   g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(new Int16Array(bytes(part.pos).buffer),v=>v*creatureScale),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes(part.nor).buffer),3,true))
   {const tail=new Int8Array(bytes(part.own).buffer);const all=new Int8Array(g.attributes.position.count*4);all.set(tail,part.first*4);g.setAttribute('own',new T.BufferAttribute(all,4,true))}
   g.setAttribute('paint',new T.BufferAttribute(col,4));g.setAttribute('limb',new T.BufferAttribute(bytes(part.limbs),2));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(part.index).buffer),1));return g
 })()
 const hide=finish(new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide}),{tile:4,size:1.7,mono:.35,bump:.011}),coat=hide.onBeforeCompile;hide.roughness=.38;hide.defines={LIMBS:n};hide.customProgramCacheKey=()=>'beast'+n
 const u=p.userData.u={gait:{value:0},shore:{value:0},walk:{value:new T.Vector4(...gaits[type].slice(1,5))},leap:{value:gaits[type][5]},flinch:{value:0},gape:{value:0},swim:{value:part.swim},pivot:{value:Array.from({length:n},(_,i)=>new T.Vector4(...(part.rig[i-1]||[0,0,0,0]).slice(0,4)))},phase:{value:Array.from({length:n},(_,i)=>part.rig[i-1]?.[4]||0)},glow:{value:0},burn:{value:0},hurt:{value:0},crust:{value:part.crust},shell:{value:tiles[5]},lure:{value:type===3?.6:.1},pupil:{value:eyeKinds[type][0]},iris:{value:eyeKinds[type].slice(1).map(c=>new T.Color(c))},gaze:{value:new T.Vector3()}}
 p.userData.part=part;p.userData.type=type
 hide.onBeforeCompile=o=>{coat(o);Object.assign(o.uniforms,u)
  // Wide light picks out the outline and wakes the light spots; the condensed light sets the edges burning and spreads embers with the harm done.
  o.fragmentShader=o.fragmentShader.replace('#include <common>',`#include <common>\nuniform float glow,burn,hurt,crust,lure;uniform sampler2D shell;varying vec4 vPaint;varying vec4 vOwn;uniform float pupil;uniform vec3 iris[4];uniform vec3 gaze;
   // 0 slit, 1 all black, 2 round, 3 wide round, 4 facets, 5 the cuttlefish's W, 6 a bar, 7 the skate's fringed crescent. Below 0 is inside the pupil.
   float hole(vec2 p){float r=length(p);
    if(pupil<.5)return abs(p.x)-.15*(1.-.95*p.y*p.y);if(pupil<1.5)return r-.78;if(pupil<2.5)return r-.36;if(pupil<3.5)return r-.6;
    if(pupil<5.5)return max(abs(p.y-.26*cos(p.x*7.)+.05)-.13*(1.-.7*p.x*p.x),abs(p.x)-.78);if(pupil<6.5)return length(p*vec2(.62,1.5))-.4;
    return max(r-.66,p.y-(.46*p.x*p.x-.02+.13*abs(sin(p.x*13.))));}
   vec3 eyeShine=vec3(0.),mirror=vec3(0.);
   vec3 eyeball(vec3 d,float ao){d=normalize(d);d.xy-=gaze.xy*.42*max(d.z,0.);vec2 p=d.xy/.70;float r=d.z>0.?length(p):2.,a=atan(p.y,p.x);vec3 c;
    if(pupil>3.5&&pupil<4.5){ // a crab: facets, with the dark spot that always looks at you
     vec2 h=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)))*9.;h.x+=.5*mod(floor(h.y*1.155),2.);vec2 f=fract(vec2(h.x,h.y*1.155))-.5;float dome=1.-smoothstep(.30,.52,length(f));
     float spot=1.-smoothstep(.16,.42,length(d.xy*vec2(1.6,.75)));c=mix(iris[1],iris[0],dome*.75)*(1.-.92*spot);eyeShine=iris[3]*dome*(1.-spot)*.5;}
    else{
     float fib=.5+.5*sin(a*46.+7.*sin(a*5.)+r*5.),fleck=smoothstep(.55,.95,sin(a*9.+3.*sin(r*9.))*sin(r*17.+a*4.)),in_=1.-smoothstep(.86,.97,r),h=hole(p),dark=smoothstep(-.015,.03,h);
     c=mix(iris[0],iris[1],smoothstep(.3,.98,r+.16*(fib-.5)));c*=(.62+.6*fib)*(1.-.55*fleck);c*=.35+.65*smoothstep(.0,.16,h);c*=1.-.75*smoothstep(.74,.95,r);c*=dark;
     float vein=smoothstep(.90,1.,sin(a*13.+4.*sin(r*7.)));vec3 w=mix(iris[2],vec3(.42,.07,.05),.6*vein)*.8;c=mix(w,c,in_);
     // Behind the pupil a mirror throws the light back, like a crocodile's or a shark's at night.
     eyeShine=in_*c*.6;mirror=in_*iris[3]*(1.-dark)*(1.25-1.1*r)*(.8+.4*fib);}
    float shut=smoothstep(gaze.z-.03,gaze.z+.03,abs(d.y)+.12*d.x*d.x);eyeShine*=1.-shut;mirror*=1.-shut;return mix(c,vPaint.rgb*vec3(.23,.17,.15),shut)*mix(.35,1.,ao);}
   float hot(vec3 n,vec3 v,vec3 l,float k){return pow(max(dot(n,normalize(v+l)),0.),k);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 g=vP*.9;float patchy=sin(g.x*2.3+sin(g.z*1.7))*sin(g.z*1.9+sin(g.y*2.9))+.35*sin(g.y*5.+g.x*3.);
    float on=crust*smoothstep(.30,.52,patchy+.25*relief-.25)*smoothstep(.15,.5,dot(vPaint.rgb,vec3(.4)));
    vec3 s=texture2D(shell,q.zy).rgb*w.x+texture2D(shell,q.xz).rgb*w.y+texture2D(shell,q.xy).rgb*w.z;
    if(vOwn.w>.25){diffuseColor.rgb=vOwn.w>.8?vec3(.9,.62,.32):eyeball(vOwn.xyz,vPaint.r);}else{
    diffuseColor.rgb=mix(diffuseColor.rgb*1.55,s*.8,on)*vPaint.rgb;relief=mix(relief,dot(s,vec3(1.3)),on);}}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vOwn.w>.25)roughnessFactor=.12;')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {
    if(vOwn.w>.8){ // the lure: a skin of light with veins wandering through it
     vec3 l=normalize(vOwn.xyz);float web_=abs(sin(l.x*5.+3.*sin(l.y*4.+gaze.x*2.))*sin(l.y*6.+2.*sin(l.z*5.)));totalEmissiveRadiance+=iris[3]*(.35+1.5*smoothstep(.05,.5,web_))*mix(.7,1.25,dot(normalize(vNormal),normalize(vViewPosition)));}
    else if(vOwn.w>.25){normal=normalize(vNormal)*faceDirection;vec3 v=normalize(vViewPosition);
     totalEmissiveRadiance+=eyeShine*(.16+glow*.95+burn*.7)+mirror*(glow*glow*1.5+burn*.6)+(glow+.22)*vec3(.95,1.,.96)*(hot(normal,v,normalize(vec3(-.35,.8,.45)),420.)*1.6+hot(normal,v,normalize(vec3(.5,-.25,.7)),160.)*.16);}
    else{float rim=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),2.2),cell=sin(vP.x*5.1+sin(vP.y*3.7))*sin(vP.y*4.3+sin(vP.z*4.1))*sin(vP.z*3.3+vP.x);
     totalEmissiveRadiance+=vPaint.rgb*vPaint.a*(lure+glow*2.2)+glow*vec3(.20,.50,.46)*rim*.8+burn*vec3(1.,.42,.10)*(rim*1.7+.04)+(.35+burn)*hurt*vec3(1.,.26,.04)*1.3*smoothstep(.62-hurt*.75,.9-hurt*.6,cell+.35*relief);}}`)
  o.vertexShader=o.vertexShader.replace('#include <common>',`#include <common>
   attribute vec2 limb;attribute vec4 paint;attribute vec4 own;varying vec4 vOwn;varying vec4 vPaint;uniform float gait,flinch,swim,shore,leap,gape;uniform vec4 walk;uniform vec4 pivot[LIMBS];uniform float phase[LIMBS];
   mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
   // One step: for the first 62% the foot stands still on the ground while the body passes over it, then it lifts and swings forward. x is where the foot is, y how high.
   vec2 tread(float ph){float s=fract(ph/6.28318);return s<.62?vec2(1.-2.*s/.62,0.):vec2(-1.+2.*smoothstep(.62,1.,s),sin(3.14159*(s-.62)/.38));}`)
  .replace('#include <project_vertex>',`{
   vPaint=paint;vOwn=own;int id=int(limb.x+.5);vec4 pv=pivot[id];float k=limb.y/255.,ph=gait+phase[id],z0=transformed.z,side=sign(pv.x+.001);vec3 q=transformed-pv.xyz;vec2 st=tread(ph);float body=1.,fore=smoothstep(-1.5,1.5,z0);
   if(pv.w>6.5){
    // A wing: beats in the water; ashore the wrist comes down as a foot and the outer half folds up and back.
    float ax=abs(q.x),in_=min(ax,1.2)/1.2,out_=max(0.,ax-1.2);q.xy=turn(side*sin(gait*.8-ax*.55)*.42*(1.-shore)*smoothstep(0.,1.2,ax))*q.xy;
    q.x-=side*shore*(out_*.72+.35*in_);q.y+=shore*(-1.42*in_*in_+out_*.62);q.z+=shore*(st.x*walk.x*in_-out_*.55);q.y+=shore*st.y*.45*in_;body=1.-in_*shore;}
   else if(pv.w>5.5){float b=sin(gait*1.5);q.xz*=1.+.16*b*smoothstep(1.2,-.6,q.y);q.y*=1.-.10*b;}
   else if(pv.w>4.5){float b=sin(gait*1.5);q.x+=(sin(gait*.9-k*4.+phase[id])*.55+flinch*sin(gait*4.+k*7.)*.3)*k;q.z+=(cos(gait*.75-k*3.5+phase[id]*1.7)*.55)*k;q.y+=.35*b*k;}
   else if(pv.w>3.5){q.x+=sin(gait*.8+k*2.)*.4*k*k;q.z+=(cos(gait*.6)*.25-flinch*.9)*k*k;}
   else if(pv.w>2.5){float a=(.10+.12*sin(gait*.7)*(1.-gape)+flinch*.6+gape*.75)*smoothstep(0.,.35,k);q.yz=turn(-a)*q.yz;}
   else if(pv.w>1.5){q.xy=turn(side*(sin(gait*1.3-k*1.5)*.5*(1.-shore)+flinch*.5)*smoothstep(0.,.25,k))*q.xy;q.z+=shore*st.x*walk.x*k;q.y+=shore*st.y*.4*k;body=1.-k*shore;}
   else if(pv.w>.5){
    // Legs trail and paddle at sea and take planted steps ashore; the knee lifts first.
    q.yz=turn((1.15+sin(ph)*.25)*(1.-shore)*smoothstep(0.,.3,k))*q.yz;q.z+=shore*st.x*walk.x*k;q.y+=(shore*st.y*(.55*k*k+.35*k)+flinch*1.1*step(.2,pv.z)*k*k)*min(1.,abs(pv.y-q.y)+.4);body=1.-k*shore;}
   transformed=pv.xyz+q;
   float tail=smoothstep(1.,-4.5,z0),front=smoothstep(-1.,2.5,z0);
   transformed.x+=sin(z0*1.05+gait)*(.08+.55*tail)*swim+flinch*sin(gait*9.+z0)*.05;
   transformed.y+=sin(gait*2.)*.06*body+flinch*front*front*.95;transformed.z-=flinch*front*.4;
   // Ashore: the spine bends side to side with the steps, the chest heaves over the forelimbs, or a wave rolls along a legless body.
   vec2 lead=tread(gait);float s0=fract(gait/6.28318),heave=s0<.62?sin(3.14159*s0/.62):0.;
   transformed.x+=shore*walk.y*sin(z0*.75)*cos(gait)*body;
   transformed.y+=shore*body*(walk.z*heave*(.35+.65*fore)+walk.w*max(0.,sin(gait-z0*1.15+1.2)))+shore*leap*lead.y;
  }
  #include <project_vertex>`)}
 const body=mesh(geo,hide,0,0,0,p);body.frustumCulled=false;body.castShadow=true
 // Far off an eye is only a glint in the dark; close up the glint fades and the eye itself is there.
 p.userData.face=part.eyes.map(([x,y,z,r,kind,id,k])=>{
   const lure=kind===2,o=beacon(p,x,y,z,lure?(type===3?0x9fe8ff:0xffa66c):eyeKinds[type][4],lure?(type===3?5:3.4):Math.max(.3,r*4.2));o.userData={x,y,z,lure,id,k,size:o.scale.x};return o
 })
 p.userData.look={x:0,y:0,to:[0,0],wait:Math.random()*2,blink:2+Math.random()*4}
 return p
}
// Advance one creature's rig. The eyes and lure repeat the shader's motion for their own spot.
// shore: 0 swimming, 1 walking. pace: how fast the gait turns; paceFor() matches it to real speed so feet do not slide.
const paceFor=(type,speed)=>gaits[type][1]?Math.min(15,Math.PI*speed*.62/(gaits[type][1]*beastScale[type])):6
function animateBeast(p,dt,pace,flinch,swim,shore=0){
 const {u,part}=p.userData,quick=1-Math.exp(-7*dt);u.gait.value+=dt*pace;u.flinch.value+=(flinch-u.flinch.value)*quick;u.swim.value+=(swim*part.swim-u.swim.value)*quick;u.shore.value=shore
 // The eyes jump from one thing to the next, blink, and screw up in the burning light.
 const l=p.userData.look;if((l.wait-=dt)<0){l.wait=.5+Math.random()*2.2;l.to=Math.random()<.55?[0,0]:[Math.random()*1.2-.6,Math.random()*.7-.4]}if((l.blink-=dt)<0)l.blink=2.5+Math.random()*4.5
 const snap=1-Math.exp(-22*dt);l.x+=(l.to[0]-l.x)*snap;l.y+=(l.to[1]-l.y)*snap;u.gaze.value.set(l.x,l.y,Math.min(1.25-.85*u.flinch.value,l.blink<.16?Math.abs(l.blink-.08)*12:2))
 const g=u.gait.value,f=u.flinch.value
 const [,,bend,heave,wave,leap]=gaits[p.userData.type],s0=g/tau%1,push=s0<.62?Math.sin(Math.PI*s0/.62):0,lead=s0<.62?0:Math.sin(Math.PI*(s0-.62)/.38)
 const far=ease(9,40,p.position.distanceTo(camera.position))
 for(const o of p.userData.face){
   if(!o.userData.lure)o.material.opacity=.9*far
   const {x,y,z,lure,id,k}=o.userData,front=ease3(z),stalk=lure&&part.rig[id-1]?.[3]===4
   o.position.set(x+shore*bend*Math.sin(z*.75)*Math.cos(g)+Math.sin(z*1.05+g)*.08*u.swim.value+f*Math.sin(g*9+z)*.05+(stalk?Math.sin(g*.8+k*2)*.4*k*k:0),y+Math.sin(g*2)*.06+f*front*front*.95+shore*(heave*push*(.35+.65*ease(-1.5,1.5,z))+wave*Math.max(0,Math.sin(g-z*1.15+1.2))+leap*lead),z-f*front*.4+(stalk?(Math.cos(g*.6)*.25-f*.9)*k*k:0))
 }
}
const ease3=z=>ease(-1,2.5,z)
const shipScale=2.7,vessels=[vessel(),vessel()];for(const o of vessels)o.scale.setScalar(shipScale)
// Pools per kind, in the order of the encounters list.
const beasts=[4,3,2,3,3,1,1,2,1,2].map((n,type)=>Array.from({length:n},()=>beast(type)))
// A free model of that kind; the pool grows if a night ever needs more at once.
function freeModel(kind){const pool=kind?beasts[kind-1]:vessels;let o=pool.find(o=>!o.visible);if(!o)pool.push(o=kind?beast(kind-1):vessel());return o}
for(const o of [...vessels,...beasts.flat()])o.visible=false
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
 const strike=rainU.flash.value
 sun.castShadow=quality>=46
 ambient.intensity=1.75-1.60*night+strike*1.6;sun.intensity=3.5-3.38*night
 const gold=4*night*(1-night)
 sun.color.setRGB(1,.82+night*.12-.24*gold,.66+night*.34-.42*gold)
 scene.fog.color.setRGB(.52-.5135*night+.13*gold,.62-.6075*night+.03*gold,.65-.63*night,T.LinearSRGBColorSpace)
 scene.fog.density=.0046+night*.0016
 lantern.intensity=5-4*night+22*lampPower;skins.glass.emissiveIntensity=.16+1.5*lampPower
 spot.castShadow=quality>=46;spot.shadow.autoUpdate=lampPower>.02&&night>.3
 develop(quality)
}
base.set(0,0,0)
// Architectural detailing and layered cliff mesh.
const ashlar=[0x697174,0x767d79,0x555d60,0x636964,0x858680].map(c=>mat(c))
const mortar=mat(0x283a3d),lime=mat(0xd0c9b4),iron=mat(0x343333)
const roofStone=[0x3a4247,0x405056,0x536065,0x4a4d51].map(c=>mat(c))
function masonry(r,y0,rows,count){
 for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
   const rr=r-j*.013,at=(i+(j%2)*.5)*tau/count;let from=at-Math.PI/count,to=at+Math.PI/count
   // Cut the stones that meet the door frame.
   if(from<doorAt+doorHalf&&to>doorAt-doorHalf){if(from<doorAt-doorHalf)to=doorAt-doorHalf;else if(to>doorAt+doorHalf)from=doorAt+doorHalf;else continue;if(to-from<.03)continue}
   const a=(from+to)/2,o=box(rr*Math.sin(a),y0+j*.241,rr*Math.cos(a),(to-from)*rr-.031,.225,.18,ashlar[(i*3+j*2)%ashlar.length])
   o.rotation.y=a
 }
}
masonry(3.58,.15,5,32)
footBand(1.36,3.6,.09,lime)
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
prop('towerdoor',Math.sin(doorAt)*3.565,0,Math.cos(doorAt)*3.565,doorAt)
for(let i=0;i<8;i++){
 const a=i?.67+(i%4)*1.52+(i>3?.76:0):1.02,y=i>3?6.3:2.7,r=3.57-.55*y/9.68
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
// Things to climb, as a height map: the highest stone over each quarter metre.
const cragCell=.25,cragW=384,cragD=448,crag=new Float32Array(cragW*cragD).fill(-9)
function addCrag(geo,matrix){
 const P=geo.attributes.position,I=geo.index,v=[0,1,2].map(()=>new T.Vector3())
 for(let i=0;i<I.count;i+=3){
  v.forEach((p,k)=>{p.fromBufferAttribute(P,I.getX(i+k)).applyMatrix4(matrix);p.x=p.x/cragCell+cragW/2;p.z=p.z/cragCell+cragD/2})
  const [a,b,c]=v,area=(b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z);if(Math.abs(area)<1e-6)continue
  for(let w=Math.max(0,Math.ceil(Math.min(a.z,b.z,c.z)));w<=Math.min(cragD-1,Math.max(a.z,b.z,c.z));w++)for(let u=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)));u<=Math.min(cragW-1,Math.max(a.x,b.x,c.x));u++){
   const s=((u-a.x)*(c.z-a.z)-(c.x-a.x)*(w-a.z))/area,t=((b.x-a.x)*(w-a.z)-(u-a.x)*(b.z-a.z))/area
   if(s>=0&&t>=0&&s+t<=1)crag[w*cragW+u]=Math.max(crag[w*cragW+u],a.y+s*(b.y-a.y)+t*(c.y-a.y))
  }
 }
}
// Where the feet rest at a point: the ground, or the stone on top of it.
// What a walking creature stands on: the island, its stones, the beach and the sea bed.
const floorAt=(x,z)=>{const f=footing(x,z);return f>ground(x,z)+.02?f:bed(x,z)}
function footing(x,z){
 const g=ground(x,z),u=x/cragCell+cragW/2,w=z/cragCell+cragD/2,i=Math.floor(u),j=Math.floor(w);if(i<0||j<0||i>cragW-2||j>cragD-2)return g
 const s=u-i,t=w-j,k=j*cragW+i
 return (Math.max(g,crag[k])*(1-s)+Math.max(g,crag[k+1])*s)*(1-t)+(Math.max(g,crag[k+cragW])*(1-s)+Math.max(g,crag[k+cragW+1])*s)*t
}
// Ground kept clear for what the keeper may build: [x, z, room]
const plots=[[5.4,14.6,1.5],[3.6,-8.4,1.1],[12.4,32.4,2.6]]
// Bushes slow the keeper down: [x, z, radius, how much]. Trunks stop them: [x, z, radius].
const bushes=[],trunks=[]
// The rest of the island: a life lived here, and what the sea has left behind.
{const climb=o=>{o.updateMatrixWorld(true);o.traverse(m=>m.isMesh&&m.material!==skins.cloth&&addCrag(m.geometry,m.matrixWorld))}
 const spot=(name,x,z,turn=0,s=1,sink=0)=>{const o=prop(name,x,ground(x,z)-sink,z,turn);o.scale.setScalar(s);return o}
 {const o=spot('rowboat',5.6,22.4,-.7);o.rotation.z=.12;o.quaternion.premultiply(slopeTurn(5.6,22.4))}climb(spot('wreck',25,-12,.7,1.15,.35));spot('woodpile',4.35,7.2,Math.PI/2);spot('garden',9.4,9.6,.12);spot('garden',9.4,12.2,.12,.94);spot('anchor',-3.1,21.6,.5)
 for(const [name,x,z,t,s] of trees){spot(name,x,z,t,s,.12);trunks.push([x,z,(name==='oak'?.36:name==='rowan'?.24:.29)*s])}
 for(const [x,z,t,s] of drift){const o=spot('driftwood',x,z,t,s,.05);o.quaternion.premultiply(slopeTurn(x,z));climb(o)}
 stones.forEach(o=>{for(let i=0;i<o.count;i++){o.getMatrixAt(i,dummy.matrix);addCrag(o.geometry,dummy.matrix)}squares(o)})
 // Keep the eyes out of the stone: widen everything by one cell.
 {const c=crag.slice();for(let j=1;j<cragD-1;j++)for(let i=1;i<cragW-1;i++){const k=j*cragW+i;crag[k]=Math.max(c[k-cragW-1],c[k-cragW],c[k-cragW+1],c[k-1],c[k],c[k+1],c[k+cragW-1],c[k+cragW],c[k+cragW+1])}}
 // Room for a plant: bare, walkable earth with no stone, trunk, path, find or other bush inside its reach.
 const roomFor=(x,z,r)=>plots.every(p=>Math.hypot(p[0]-x,p[1]-z)>p[2]+r)&&!(Math.abs(x)<2+r&&z>2||Math.abs(x+5.5)<1.7+r&&z>-3&&z<18.5||Math.hypot(x,z)<5.4+r||Math.abs(x)<3.9+r&&z>2&&z<13.4)&&Math.hypot(x,z*.86)<34*cove(Math.atan2(z,x))
  &&[0,1,2,3,4,5,6].every(k=>{const a=k*tau/6,q=k<6?r:0,u=x+q*Math.cos(a),w=z+q*Math.sin(a);return footing(u,w)-ground(u,w)<.03})&&trunks.every(t=>Math.hypot(t[0]-x,t[1]-z)>t[2]+r+.25)&&finds.every(f=>Math.hypot(f[0]-x,f[1]-z)>r+.45)&&!(Math.abs(x-9.4)<1.6+r&&Math.abs(z-10.9)<2.2+r)&&Math.hypot(x-4.35,z-7.2)>1.3+r&&Math.hypot(x-5.6,z-22.4)>2+r&&Math.hypot(x+3.1,z-21.6)>1+r
 // Gorse grows in drifts: the big ones in the lee of an outcrop, smaller ones trailing away downwind.
 const gorse=[];for(const [cx,cz,n] of [[12.6,-6,6],[-18.6,-9.2,6],[1.8,-18.4,5],[19.4,4.4,5],[-7.6,-10.2,4],[16.6,-14.2,5],[-20.4,12.8,5],[14,7.6,4],[-11,12,5],[7.5,17,4],[-14,-1,4]])
  for(let i=0,tries=0;i<n&&tries<90;tries++){const a=.4+rand()*2.2+(rand()<.2?3:0),r=1+i*.55+tries*.04+rand()*.8,s=Math.max(.7,1.7-i*.2+rand()*.25),x=cx+r*Math.cos(a),z=cz+r*Math.sin(a);if(!roomFor(x,z,.42*s)||gorse.some(g=>Math.hypot(g[0]-x,g[2]-z)<.4*(g[4]+s)))continue;gorse.push([x,ground(x,z)-.05*s,z,rand()*tau,s,s,s,1]);bushes.push([x,z,.55*s,1]);i++}
 props('gorse',gorse).forEach(squares)
 // Ferns in the shade of the trees, sea thrift in clumps toward the shore.
 {const list=[];for(let i=0;i<260&&list.length<72;i++){const [px,pz]=trunks[i%6],a=rand()*tau,r=.8+rand()*2.6,x=px+r*Math.cos(a),z=pz+r*Math.sin(a),s=1.1+rand()*1.1;if(!roomFor(x,z,.2)||bushes.some(b=>Math.hypot(b[0]-x,b[1]-z)<(b[3]<1?.5:.8)*b[2]+.2*s))continue;bushes.push([x,z,.42*s,.4]);list.push([x,ground(x,z)-.03,z,rand()*tau,s,s,s,1])}props('fern',list).forEach(squares)}
 {const list=[];for(let k=0;k<26;k++){const a=rand()*tau,r=22+rand()*13,cx=r*Math.cos(a)*cove(a),cz=r*1.1*Math.sin(a)*cove(a);for(let i=0;i<7;i++){const x=cx+(rand()-.5)*2.4,z=cz+(rand()-.5)*2.4;{const s=.8+rand()*.9;if(roomFor(x,z,.16)&&bushes.every(b=>Math.hypot(b[0]-x,b[1]-z)>b[2]*.8))list.push([x,ground(x,z)-.012,z,rand()*tau,s,s,s,1])}}};props('thrift',list).forEach(squares)}
 for(const [x,z,w,d] of [[5.6,22.4,2.6,1.8],[4.35,7.2,.9,2.1],[9.4,9.6,2.6,1.4],[9.4,12.2,2.5,1.3],[-3.1,21.6,.8,1.1]])walls.push({x,z,w,d})}
// Batch static boards, tiles and blocks by surface material.
scene.updateMatrixWorld(true)
const batches=new Map()
for(const o of scene.children){
 if(o.geometry!==cube||!o.isMesh)continue
 const key=o.material.uuid+stair.has(o),list=batches.get(key)||[]
 list.push(o);batches.set(key,list)
}
for(const objects of batches.values()){
 if(objects.length<4)continue
 const batch=new T.InstancedMesh(cube,objects[0].material,objects.length);batch.customDepthMaterial=objects[0].customDepthMaterial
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
