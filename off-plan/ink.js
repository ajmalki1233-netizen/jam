'use strict'
// The poster look. Every surface has three flat inks (lamp light, shade, dark) and nothing in between: a hard lamp edge with a rim of printed dots,
// then a pass that separates shapes of the same ink with a thin line, and the paper itself on top.
const hex=h=>new THREE.Vector3((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)
const INK={black:0x14171a,coal:0x0e1113,teal:0x17474c,deep:0x0f3034,sea:0x2c7071,mustard:0xf2ae1d,amber:0xc98412,cream:0xf6deae,sand:0xd8b77a,red:0xe0401f,brick:0x9c2817,skin:0xf6ac56,tan:0xc9752f}
// kind: [lit, shade, dark]; the order is KINDS in kit.py
const INKS={black:['deep','black','coal'],teal:['teal','deep','black'],sea:['sea','teal','deep'],mustard:['mustard','amber','teal'],cream:['cream','sand','teal'],red:['red','brick','brick'],skin:['skin','tan','teal'],steel:['sea','teal','black'],gold:['mustard','amber','teal'],wood:['amber','teal','deep'],glow:['cream','cream','cream'],suit:['teal','black','coal'],shirt:['cream','sand','sea'],cloth:['sea','teal','deep'],leather:['black','coal','coal'],hair:['deep','black','coal'],marble:['mustard','teal','deep'],chrome:['cream','sea','teal'],leaf:['sea','teal','deep'],blush:['red','tan','brick'],white:['cream','cream','sand'],
 // surfaces the building draws itself
 wall:['cream','teal','deep'],dado:['teal','deep','black'],floor:['mustard','deep','black'],ceil:['deep','black','coal'],paper:['cream','cream','cream'],beam:['mustard','black','coal'],night:['black','black','coal'],route:['red','red','red'],blood:['red','brick','brick'],hole:['black','coal','coal'],spark:['mustard','mustard','mustard'],trim:['cream','sea','teal']}
const KIND=Object.fromEntries(Object.keys(INKS).map((k,i)=>[k,i])),tones=()=>Object.values(INKS).flatMap(t=>t.map(n=>hex(INK[n])))
const LAMPS=6,TILE=1024,shade=new THREE.WebGLRenderTarget(TILE*3,TILE*2,{depthTexture:new THREE.DepthTexture(TILE*3,TILE*2,THREE.UnsignedIntType),minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})
const U={ink:{value:tones()},lamp:{value:[...Array(LAMPS)].map(()=>new THREE.Vector4(0,-99,0,0))},aim:{value:[...Array(LAMPS)].map(()=>new THREE.Vector4(0,-1,0,.5))},lampMat:{value:[...Array(LAMPS)].map(()=>new THREE.Matrix4)},shade:{value:shade.depthTexture},time:{value:0},fill:{value:new THREE.Vector3(.35,.8,.45).normalize()},rim:{value:new THREE.Vector3(-.5,.45,-.7).normalize()},cell:{value:3.2}}
const glsl=`precision highp float;precision highp int;
uniform vec3 ink[${Object.keys(INKS).length*3}];uniform vec4 lamp[${LAMPS}],aim[${LAMPS}];uniform mat4 lampMat[${LAMPS}];uniform sampler2D shade;uniform float time,cell;uniform vec3 fill,rim;
float h1(float n){return fract(sin(n)*43758.547);}float h2(vec2 p){return fract(sin(dot2(p))*43758.547);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.+i.z*113.;return mix(mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y),mix(mix(h1(n+113.),h1(n+114.),f.x),mix(h1(n+170.),h1(n+171.),f.x),f.y),f.z);}
// irregular printed dots: one per cell, pushed about, as large as the ink wants
float dots(vec2 px,float amount){vec2 g=px/cell,c=floor(g);float best=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 q=c+vec2(x,y);vec2 o=vec2(h2(q),h2(q+37.))*.36+.32;float r=.9+.3*h2(q+11.);best=min(best,length(g-q-o)/r);}return step(best,amount*.95);}
float lit(vec3 p,vec3 n,out float raw){float best=0.;raw=0.;for(int i=0;i<${LAMPS};i++){if(lamp[i].w<=0.)continue;vec3 l=lamp[i].xyz-p;float d=length(l);l/=d;float c=dot(-l,aim[i].xyz),edge=aim[i].w;if(c<edge-.03||d>lamp[i].w)continue;
  float f=clamp((c-edge)*24.+.5,0.,1.)*clamp((lamp[i].w-d)*1.2,0.,1.),k=clamp(dot(n,l)*1.6+.04,0.,1.);
  vec4 q=lampMat[i]*vec4(p+n*.022,1.);vec3 s=q.xyz/q.w*.5+.5;float sum=0.;vec2 tile=vec2(mod(float(i),3.),floor(float(i)/3.));for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 u=clamp(s.xy+vec2(x,y)*.8/${TILE}.,.002,.998);sum+=step(s.z-.00035,texture(shade,(u+tile)/vec2(3.,2.)).r);}
  best=max(best,f*k*smoothstep(.15,.85,sum/9.));raw=max(raw,f*sum/9.);}return best;}
int toneOf(float light,float dark,vec2 px){float a=light;if(a>.5)return 0;if(a>.14&&dots(px,(a-.14)*1.45)>.5)return 0;return dark>.5?1:dark>.34&&dots(px,(dark-.34)*3.2)>.5?1:2;}
`.replace('sin(dot2(p))','sin(p.x*127.1+p.y*311.7)')
// kind and occlusion travel with each vertex (tint.xy); flat colour comes out with the kind as its mark for the line pass
const inkMaterial=(o={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,own:{value:o.own||0},tex:{value:o.tex||null},hits:{value:[...Array(8)].map(()=>new THREE.Vector4(0,-9,0,0))},swap:{value:o.swap||[...Array(3)].map(()=>new THREE.Vector3(-1,0,0))},cut:{value:new THREE.Vector4(0,0,0,0)}},defines:{...(o.tex?{TEX:1}:{}),...(o.hand?{HAND:1}:{}),...(o.plain?{PLAIN:1}:{}),...(o.person?{PERSON:1}:{}),...(o.relief?{RELIEF:1}:{})},side:THREE.DoubleSide,
vertexShader:`in vec2 tint;out vec3 vp,vn,vb;out float ao;out vec2 vu;flat out int vk,part;
#include <skinning_pars_vertex>
void main(){vec3 p=position,n=normal;
#ifndef PLAIN
 p/=4000.;
#endif
 vb=p;part=4;
#ifdef USE_SKINNING
 mat4 sk=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);p=(sk*vec4(p,1.)).xyz;n=mat3(sk)*n;part=0;
#endif
 mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(p,1.);vp=w.xyz;vn=mat3(m)*n;ao=tint.y/255.;vk=int(tint.x+.5);vu=uv;gl_Position=projectionMatrix*viewMatrix*w;
#ifdef HAND
 gl_Position.z=((gl_Position.z/gl_Position.w*.5+.5)*.1*2.-1.)*gl_Position.w;
#endif
}`,
fragmentShader:glsl+`in vec3 vp,vn;in float ao;in vec2 vu;flat in int vk,part;uniform sampler2D tex;uniform int own;uniform vec3 swap[3];uniform vec4 hits[8];in vec3 vb;layout(location=0) out vec4 o;layout(location=1) out vec4 o2;
void main(){vec3 n=normalize(vn),eye=normalize(cameraPosition-vp);if(!gl_FrontFacing)n=-n;int k=vk;float raw,light=lit(vp,n,raw)*smoothstep(.22,.50,ao),dark=clamp(dot(n,fill)*.5+.5,0.,1.)*(.45+.55*ao);
#ifdef PERSON
 dark=clamp(dot(n,fill)*.62+.5,0.,1.)*(.35+.65*ao);
#endif
 if(k==${KIND.skin}){dark+=.16;light=min(light,smoothstep(.60,.80,ao)*1.02);if(ao<.42)dark=0.;}float far=length(cameraPosition-vp);
 if(k==${KIND.floor}){vec2 q=vp.xz/.8;vec2 f=fract(q);bool odd=mod(floor(q.x)+floor(q.y),2.)>.5;float seam=min(min(f.x,1.-f.x),min(f.y,1.-f.y));dark=odd?.8:.2;if(odd&&light>.3)light=raw;if(!odd&&light>.62){k=${KIND.gold};float v=abs(vnoise(vec3(q*vec2(1.3,3.1)+floor(q)*9.+q.yx*1.1,1.))-.5);if(v<.013)light=0.,dark=.8;}if(seam<.012&&light>.5)light=0.,dark=.1;}
 if(k==${KIND.wood}){float g=vnoise(vec3(vp.x*3.+vp.y*30.,vp.y*3.,vp.z*30.));if(abs(g-.5)<.05)dark-=.2;}
 if(k==${KIND.beam}&&light>.5&&vp.y<.01){float g=vnoise(vec3(vp.x*2.6,1.,vp.z*92.));if(abs(g-.5)<.028&&vnoise(vec3(vp.x*5.,4.,vp.z*20.))>.42)k=${KIND.gold},light=0.,dark=.8;}
#ifdef RELIEF
 {float r=dot(n,vec3(-.62,.55,-.56));light=min(light,smoothstep(.36,.60,r+(vnoise(vp*300.)-.5)*.05));dark=r<.05||ao<.45?.1:.9;}
#endif
 // patterned paper above the rail, panels below it, and their seams
 if((k==${KIND.wall}||k==${KIND.dado})&&abs(n.y)<.5){float s=abs(n.x)>.5?vp.z:vp.x;if(k==${KIND.wall}){vec2 q=vec2(s/.42,vp.y/.42);float odd=mod(floor(q.y),2.);q.x+=odd*.5;vec2 f=fract(q)-.5;float a=abs(f.x)*1.7+abs(f.y),star=min(abs(f.x)*9.+abs(f.y),abs(f.y)*9.+abs(f.x));if(far<11.&&(abs(a-.40)<.016||star<.19)&&light>.5)light=0.,dark=.0,k=${KIND.cream}-0,dark=.5;}
  else{float f=fract(s/.62);if(abs(f-.5)>.485)light=min(light,.0),dark-=.35;else{vec2 q=vec2(abs(f-.5)*.62,abs(vp.y-.55));float e=max(q.x-.235,q.y-.31);if(abs(e)<.006)light=0.,dark=e>0.?.9:.1;}}}
 int t=k==${KIND.paper}?0:toneOf(light,dark,gl_FragCoord.xy);vec3 c=ink[k*3+t];
#ifdef TEX
 vec4 q=texture(tex,vu);if(!gl_FrontFacing)q.rgb=ink[${KIND.paper}*3];if(k==${KIND.paper}){c=q.rgb;if(light<.5&&!(light>.14&&dots(gl_FragCoord.xy,(light-.14)*1.55)>.5))c=mix(ink[${KIND.teal}*3+2],ink[${KIND.teal}*3],smoothstep(.2,.8,q.r));}
#endif
 if(swap[0].x>=0.&&k==${KIND.suit})c=swap[t];
#ifdef PERSON
 // bullet marks live on the body itself: a torn hole and a soaked stain in cloth, a wound that runs on skin
 for(int i=0;i<4;i++){
  vec4 q=hits[i+part];
  if(q.w<=0.)continue;vec3 v=vb-q.xyz;float d=length(v);if(d>.2)continue;float wob=vnoise(vb*95.)-.5,r=d*(1.+wob*.9);bool skin=k==${KIND.skin}||k==${KIND.blush};float run=step(abs(v.x+.004*sin(v.y*90.))+abs(v.z)*.35,.0042)*step(v.y,0.)*step(-v.y,q.w*(skin?2.2:1.5)*(1.+wob));
  if(skin){if(r<q.w*.42||run>.5&&t<2)c=ink[${KIND.blood}*3];if(r<.0105)c=ink[${KIND.blood}*3+1];if(r<.0062)c=ink[${KIND.hole}*3];}
  else{float s=r/q.w;if(s<.62||run>.5)c=ink[${KIND.blood}*3+(t>0?1:0)];else if(s<1.&&dots(gl_FragCoord.xy,1.2-s)>.5)c=ink[${KIND.blood}*3+1];if(d<.0135*(1.+wob*1.6))c=ink[${KIND.cream}*3+1];if(d<.0088*(1.+wob*1.2))c=ink[${KIND.hole}*3];}}
 {float f=1.-abs(dot(n,eye));if(t>0&&f>.62&&dot(n,rim)>.30&&ao>.55)c=k==${KIND.skin}?ink[k*3]:k==${KIND.leather}||k==${KIND.hair}||k==${KIND.black}?ink[${KIND.sea}*3+1]:ink[${KIND.sea}*3];}
#endif
 o=vec4(c,float(k+1)/40.);o2=vec4(n*.5+.5,1.);}`})
const depthMat=new THREE.ShaderMaterial({vertexShader:`#include <skinning_pars_vertex>
uniform float k;void main(){vec3 p=position;
#ifdef USE_SKINNING
 p/=4000.;mat4 sk=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);p=(sk*vec4(p,1.)).xyz;
#endif
 mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 gl_Position=projectionMatrix*viewMatrix*m*vec4(p,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:THREE.DoubleSide})
const depthSmall=depthMat.clone();depthSmall.vertexShader=depthMat.vertexShader.replace('vec3 p=position;','vec3 p=position;\n#ifndef USE_SKINNING\n p/=4000.;\n#endif')

const canvas=document.querySelector('#view'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false
const scene=new THREE.Scene,camera=new THREE.PerspectiveCamera(50,1,.05,120)
let sheet,lined
const full=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),flat=new THREE.Scene,flatCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);full.frustumCulled=false;flat.add(full)
const passV='out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const lineMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{pic:{value:null},nor:{value:null},deep:{value:null},px:{value:new THREE.Vector2},near:{value:.05},far:{value:120},fat:{value:1},ink:U.ink},vertexShader:passV,fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D pic,nor,deep;uniform vec2 px;uniform float near,far,fat;uniform vec3 ink[${Object.keys(INKS).length*3}];
float z(vec2 p){float d=texture(deep,p).r;if(d<.1)d*=10.;return near*far/(far-d*(far-near));}
float h2(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*43758.547);}float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){vec2 g=u/px;vec2 q=u+(vec2(soft(g*.11),soft(g*.11+91.))-.5)*px*1.05*fat; // the knife is never quite steady
 vec4 c=texture(pic,q);vec2 e=px*fat*.9;float d=z(q),i=1./d;vec3 n=texture(nor,q).xyz;vec4 A=texture(pic,q+vec2(e.x,0.)),B=texture(pic,q-vec2(e.x,0.)),C=texture(pic,q+vec2(0.,e.y)),D=texture(pic,q-vec2(0.,e.y));
 float step_=max(abs(1./z(q+vec2(e.x,0.))+1./z(q-vec2(e.x,0.))-2.*i),abs(1./z(q+vec2(0.,e.y))+1./z(q-vec2(0.,e.y))-2.*i))*d;
 float turn=max(length(texture(nor,q+vec2(e.x,0.)).xyz-texture(nor,q-vec2(e.x,0.)).xyz),length(texture(nor,q+vec2(0.,e.y)).xyz-texture(nor,q-vec2(0.,e.y)).xyz));
 float same=1.-smoothstep(.10,.22,max(max(length(A.rgb-c.rgb),length(B.rgb-c.rgb)),max(length(C.rgb-c.rgb),length(D.rgb-c.rgb))));
 float line=max(smoothstep(.02,.05,step_),smoothstep(.42,.7,turn)*(1.-smoothstep(9.,16.,d)))*same*(1.-smoothstep(24.,50.,d));
 if(abs(c.a*40.-${KIND.beam+1}.)<.5)line=0.;
 float lum=dot(c.rgb,vec3(.3,.6,.1));vec3 pen=lum>.42?ink[1*3]:lum>.17?ink[0*3+1]:lum>.10?ink[2*3]:ink[1*3+0];
 o=vec4(mix(c.rgb,pen,line*.92),1.);}`})
const printMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{pic:{value:null},px:{value:new THREE.Vector2},tick:{value:0},fat:{value:1},wash:{value:new THREE.Vector4(0,0,0,0)},iris:{value:0},centre:{value:new THREE.Vector2(.5,.5)}},vertexShader:passV,fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D pic;uniform vec2 px,centre;uniform float tick,fat,iris;uniform vec4 wash;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.13);}float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
void main(){vec3 m=texture(pic,u).rgb,nw=texture(pic,u+vec2(-px.x,px.y)).rgb,ne=texture(pic,u+px).rgb,sw=texture(pic,u-px).rgb,se=texture(pic,u+vec2(px.x,-px.y)).rgb;float a=lu(nw),b=lu(ne),c=lu(sw),d=lu(se),e=lu(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));vec3 col=m;
 if(hi-lo>.04){vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=1./(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03,.008));v=clamp(v*r,-3.,3.)*px;vec3 A=.5*(texture(pic,u+v*(-1./6.)).rgb+texture(pic,u+v*(1./6.)).rgb),B=A*.5+.25*(texture(pic,u-v*.5).rgb+texture(pic,u+v*.5).rgb);float l=lu(B);col=l<lo||l>hi?A:B;}
 vec2 g=u/px/fat;float l=lu(col),fine=h2(floor(g)+floor(tick*7.)*17.),bite=soft(g*.55+3.),patchy=soft(g*.018)*.6+soft(g*.06)*.4;
 col*=1.+(fine-.5)*.09+(soft(g*.9)-.5)*.05;                                            // paper tooth
 if(l<.35)col+=vec3(.55,.42,.22)*step(.985-.012*patchy,h2(floor(g*.8)+5.))*.42;           // where dark ink missed the paper
 else col*=1.-step(.988-.010*patchy,h2(floor(g*.8)+5.))*.30;
 col=mix(col,wash.rgb,wash.a);
 if(iris>0.){vec2 q=(u-centre)/px*px.y;float r=length(q);if(r>(1.-iris)*1.35)col=vec3(.078,.09,.10)*(1.+(fine-.5)*.2);}
 o=vec4(col,1.);}`})
let sharp=1
function fit(){const w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio,2)*sharp,W=Math.round(w*k),H=Math.round(h*k);renderer.setSize(W,H,false);camera.aspect=w/h;camera.updateProjectionMatrix();sheet?.dispose();lined?.dispose()
 sheet=new THREE.WebGLMultipleRenderTargets(W,H,2,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});sheet.texture.forEach(t=>{t.minFilter=t.magFilter=THREE.NearestFilter});lined=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false})
 const px=new THREE.Vector2(1/W,1/H),fat=Math.max(.8,H/1000);Object.assign(lineMat.uniforms,{pic:{value:sheet.texture[0]},nor:{value:sheet.texture[1]},deep:{value:sheet.depthTexture},px:{value:px},fat:{value:fat}});printMat.uniforms.pic.value=lined.texture;printMat.uniforms.px.value=px;printMat.uniforms.fat.value=fat;U.cell.value=Math.max(6.4,6.6*fat)}
addEventListener('resize',fit)
// lamps: {pos, to, angle, reach, moving}. Still lamps keep their shadow picture until something near them moves
const lamps=[],lampCam=new THREE.PerspectiveCamera(60,1,.12,30)
function drawShadows(){renderer.setRenderTarget(shade);shade.scissorTest=true;const old=scene.overrideMaterial;for(let i=0;i<LAMPS;i++){const l=lamps[i];U.lamp.value[i].w=l&&l.on!==false?l.reach:0;if(!l||l.on===false)continue;U.lamp.value[i].set(l.pos.x,l.pos.y,l.pos.z,l.reach);const d=l.dir||(l.dir=l.to.clone().sub(l.pos).normalize());U.aim.value[i].set(d.x,d.y,d.z,Math.cos(l.angle))
  if(!l.fresh||l.busy){lampCam.fov=Math.min(170,l.angle*2*57.3+4);lampCam.far=l.reach+1;lampCam.near=l.near||.12;lampCam.up.set(Math.abs(d.y)>.95?1:0,Math.abs(d.y)>.95?0:1,0);lampCam.position.copy(l.pos);lampCam.lookAt(l.pos.clone().add(d));lampCam.updateProjectionMatrix();lampCam.updateMatrixWorld();U.lampMat.value[i].multiplyMatrices(lampCam.projectionMatrix,lampCam.matrixWorldInverse)
   const x=i%3*TILE,y=(i/3|0)*TILE;shade.viewport.set(x,y,TILE,TILE);shade.scissor.set(x,y,TILE,TILE);renderer.setRenderTarget(shade);renderer.clear();const back=[];scene.traverseVisible(m=>{if(m.isMesh){back.push([m,m.material,m.visible]);if(m.userData.noShade||m===l.skip)m.visible=false;else m.material=m.material.defines?.PLAIN!==undefined?depthMat:depthSmall}});renderer.render(scene,lampCam);for(const [m,a,v] of back){m.material=a;m.visible=v}l.fresh=true}}}
function draw(){drawShadows();renderer.setRenderTarget(sheet);renderer.setClearColor(0x14171a,0);renderer.clear();renderer.render(scene,camera);full.material=lineMat;lineMat.uniforms.near.value=camera.near;lineMat.uniforms.far.value=camera.far;renderer.setRenderTarget(lined);renderer.render(flat,flatCam);full.material=printMat;renderer.setRenderTarget(null);renderer.render(flat,flatCam)}

// ---- sculpted models
const shapes={},bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
function shape(name){if(shapes[name])return shapes[name];const src=(typeof peopleData!=='undefined'&&peopleData[name])||propData[name],[v,n,c,i,b,w]=src.map(bytes),g=new THREE.BufferGeometry,p=new Int16Array(v);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(n),3,true));g.setAttribute('tint',new THREE.BufferAttribute(new Uint8Array(c),2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(i),1))
 if(b){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(b),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(w),4,true))}
 g.computeBoundingBox();g.size=g.boundingBox.getSize(new THREE.Vector3).divideScalar(4000);const m=g.boundingBox.getCenter(new THREE.Vector3).divideScalar(4000);g.boundingSphere=new THREE.Sphere(m,g.size.length()/2);return shapes[name]=g}
// plain shapes made here in metres: one kind for the whole shape
const made=(g,kind)=>{const n=g.attributes.position.count,t=new Uint8Array(n*2);for(let i=0;i<n;i++){t[i*2]=KIND[kind];t[i*2+1]=255}g.setAttribute('tint',new THREE.BufferAttribute(t,2));return g},plain=inkMaterial({plain:true}),flatThing=(g,kind,mat=plain)=>new THREE.Mesh(made(g,kind),mat)
const stuff=inkMaterial(),thing=(name,mat=stuff)=>new THREE.Mesh(shape(name),mat)
