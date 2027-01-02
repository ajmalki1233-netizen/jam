'use strict'
// The poster look. Every surface has three flat inks (lamp light, shade, dark) and nothing in between: a hard lamp edge with a rim of printed dots,
// then a pass that separates shapes of the same ink with a thin line, and the paper itself on top.
const hex=h=>new THREE.Vector3((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)
const INK={black:0x14171a,coal:0x0e1113,teal:0x17474c,deep:0x0f3034,sea:0x2c7071,mustard:0xf2ae1d,amber:0xc98412,cream:0xf6deae,sand:0xd8b77a,red:0xe0401f,brick:0x9c2817,skin:0xf6ac56,tan:0xc9752f,umber:0x96552c,cocoa:0x5c3019,navy:0x0e1b24}
// what a lit ink becomes in the warm pool right under a lamp, and on the crest of a body
const HOTINK={black:0x243035,coal:0x1a2226,teal:0x2b6157,deep:0x1d4a47,sea:0x458a78,mustard:0xffca4e,amber:0xe2a02c,cream:0xfff0c8,sand:0xeccf92,red:0xf05a30,brick:0xb83c22,skin:0xffc67c,tan:0xe08c40,umber:0xb06c3e,cocoa:0x7a4526,navy:0x1c2c36}
// kind: [lit, shade, dark]; the order is KINDS in kit.py
const INKS={black:['deep','black','coal'],teal:['teal','deep','black'],sea:['sea','teal','deep'],mustard:['mustard','amber','teal'],cream:['cream','sand','teal'],red:['red','brick','brick'],skin:['skin','tan','teal'],steel:['sea','teal','black'],gold:['mustard','amber','teal'],wood:['amber','teal','deep'],glow:['cream','cream','cream'],suit:['teal','black','coal'],shirt:['cream','sand','sea'],cloth:['sea','teal','deep'],leather:['black','coal','coal'],hair:['deep','black','coal'],marble:['mustard','teal','deep'],chrome:['cream','sea','teal'],leaf:['sea','teal','deep'],blush:['red','tan','brick'],white:['cream','cream','sand'],
 // surfaces the building draws itself
 wall:['cream','teal','deep'],dado:['teal','deep','navy'],floor:['mustard','deep','navy'],ceil:['teal','deep','deep'],paper:['cream','cream','cream'],beam:['mustard','black','coal'],night:['black','black','coal'],route:['red','red','red'],blood:['red','brick','brick'],hole:['black','coal','coal'],spark:['mustard','mustard','mustard'],trim:['cream','sea','teal'],plaster:['sand','teal','deep'],tile:['cream','sea','teal'],brick:['brick','cocoa','black'],plate:['sea','deep','navy'],stone:['sand','teal','deep'],boards:['amber','deep','navy'],concrete:['sand','deep','navy'],lino:['sea','deep','navy'],carpet:['red','deep','navy'],asphalt:['teal','deep','navy'],paving:['sand','teal','deep'],city:['teal','deep','black'],glass:['sea','deep','black'],iron:['black','black','coal'],under:['navy','navy','navy']}
const KIND=Object.fromEntries(Object.keys(INKS).map((k,i)=>[k,i])),hots=()=>Object.values(INKS).map(t=>hex(HOTINK[t[0]])),tones=()=>Object.values(INKS).flatMap(t=>t.map(n=>hex(INK[n])))
// two sorts of light. Lamps that move (torches, shots, the table) have a slot each and are drawn again every picture. Lamps that hang still are drawn once,
// their people are laid over them every picture, and a map of half metre cells says which of them reach a spot
const LAMPS=4,TILE=1024,WELLAMPS=(MAP.wells||[]).reduce((n,w)=>n+w.at.length*3,0),FIX=Math.max(64,MAP.plan.lamps.length+MAP.plan.posts.length+WELLAMPS+8),FT=512,TILES=MAP.plan.lamps.length+MAP.plan.posts.length+WELLAMPS+24+(MAP.sunDeck?16:0),FW=TILES>240?16:8,FH=Math.max(12,Math.ceil(TILES/FW)),PEOPLE=8,atlas=(w,h)=>{const d=new THREE.DepthTexture(w,h,THREE.UnsignedShortType);d.compareFunction=THREE.LessEqualCompare;d.minFilter=d.magFilter=THREE.LinearFilter;return new THREE.WebGLRenderTarget(w,h,{depthTexture:d,format:THREE.RedFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})}
const shade=atlas(TILE*2,TILE*2),still3=atlas(FT*FW,FT*FH),folk=atlas(TILE*4,TILE*2)
const fixData=new Float32Array(FIX*8*4),fixTex=new THREE.DataTexture(fixData,8,FIX,THREE.RGBAFormat,THREE.FloatType),cellTex=new THREE.DataTexture(new Uint8Array(4),1,1)
const inks=`const vec3 ink[${tones().length}]=vec3[${tones().length}](${tones().map(c=>`vec3(${c.toArray().map(v=>v.toFixed(9))})`)});const vec3 hot[${hots().length}]=vec3[${hots().length}](${hots().map(c=>`vec3(${c.toArray().map(v=>v.toFixed(9))})`)});` // part of the shader: as a uniform it was sent again for every drawing
const U={lamp:{value:[...Array(LAMPS)].map(()=>new THREE.Vector4(0,-99,0,0))},aim:{value:[...Array(LAMPS)].map(()=>new THREE.Vector4(0,-1,0,.5))},lampMat:{value:[...Array(LAMPS)].map(()=>new THREE.Matrix4)},shade:{value:shade.depthTexture},still3:{value:still3.depthTexture},folk:{value:folk.depthTexture},fixTex:{value:fixTex},cells:{value:cellTex},ground:{value:cellTex},groundAt:{value:new THREE.Vector4(0,0,0,0)},cellAt:{value:new THREE.Vector4(0,0,0,0)},time:{value:0},moon:{value:0},fill:{value:new THREE.Vector3(.35,.8,.45).normalize()},rim:{value:new THREE.Vector3(-.5,.45,-.7).normalize()},cell:{value:3.2}}
const glsl=`precision highp float;precision highp int;
${inks}uniform vec4 lamp[${LAMPS}],aim[${LAMPS}];uniform mat4 lampMat[${LAMPS}];uniform highp sampler2DShadow shade,still3,folk;uniform sampler2D fixTex,cells,ground;uniform vec4 cellAt,groundAt;uniform float time,cell,moon;uniform vec3 fill,rim;
float h1(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}float h2(vec2 p){return fract(sin(dot2(p))*43758.547);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.+i.z*113.;return mix(mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y),mix(mix(h1(n+113.),h1(n+114.),f.x),mix(h1(n+170.),h1(n+171.),f.x),f.y),f.z);}
// irregular printed dots: one per cell, pushed about, as large as the ink wants
// a cell whose dot cannot reach this far, wherever it was pushed, is not worked out
float dots(vec2 px,float amount){vec2 g=px/cell,c=floor(g);amount*=.95;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 q=c+vec2(x,y),m=max(abs(g-q-.5)-.181,0.);if(dot(m,m)>amount*amount*1.45)continue;vec2 o=vec2(h2(q),h2(q+37.))*.36+.32;float r=.9+.3*h2(q+11.);if(length(g-q-o)/r<=amount)return 1.;}return 0.;}
// printed dots that lie on the surface instead of on the glass, so they never crawl when the camera moves: two grids, the finer one fades in as you come closer.
// seen too flat for a dot to be drawn whole, the edge is simply hard
// a joint of a tiled surface: e = metres to the nearest joint each way, w = metres one pixel covers each way. Never thinner than a pixel, gone before the joints run together
bool joint(vec2 e,vec2 w,float half_,vec2 size){vec2 h=max(vec2(half_),.55*w);return e.x<h.x&&w.x<size.x*.16||e.y<h.y&&w.y<size.y*.16;}
// roofs of a street as steps, some with a chimney
float roofs(float x){float i=floor(x/4.3),f=fract(x/4.3),h=1.5+2.3*h1(i+31.),c=.15+.55*h1(i+7.);return h+(f>c&&f<c+.10?.75:0.)+(h1(i+50.)>.6?.9*max(0.,1.-abs(f-.5)*2.):0.);}
vec2 pq,pX,pY;void prime(vec2 q,vec2 X,vec2 Y){pq=q;pX=X;pY=Y;}
float print(float a){if(a<=.02)return 0.;if(a>=.98)return 1.;vec2 X=pX,Y=pY;float s=sqrt(abs(X.x*Y.y-X.y*Y.x))+1e-7,m=max(length(X),length(Y)),l;if(s*cell<2.9*m)return step(.5,a);l=log2(s*cell*1.15);float e=fract(l),R=a*.74;vec2 p=mat2(.7071,.7071,-.7071,.7071)*pq/exp2(floor(l));return length(p-floor(p+.5))<R*(1.-e)||2.*length(p*.5-floor(p*.5+.5))<R*(1.+e)?1.:0.;}
const vec2 tap[4]=vec2[4](vec2(-.75,-.35),vec2(.35,-.75),vec2(.75,.35),vec2(-.35,.75));
// on a body the crest is where it faces the lamp, on everything else the middle of the lamp's cone
#ifdef PERSON
#define CREST(x) smoothstep(.80,.84,D)
#else
#define CREST(x) clamp(x,0.,1.)
#endif
float lit(vec3 p,vec3 n,bool tiles,out float raw,out float warm){float best=0.;raw=warm=0.;for(int i=0;i<${LAMPS};i++){if(lamp[i].w<=0.)continue;vec3 l=lamp[i].xyz-p;float d=length(l);l/=d;float c=dot(-l,aim[i].xyz),edge=aim[i].w;if(c<edge-.03||d>lamp[i].w)continue;
  float f=clamp((c-edge)*24.+.5,0.,1.)*clamp((lamp[i].w-d)*1.2,0.,1.),D=dot(n,l),k=clamp(D*1.6+.04,0.,1.),h=CREST((c-mix(edge,1.,.5))*90.+.5);if(f*k<=best&&h*k<=max(warm+.06,.12)&&(!tiles||raw>=f))continue;
  vec4 q=lampMat[i]*vec4(p+n*(.012+.004*d),1.);vec3 s=q.xyz/q.w*.5+.5;s.z-=.0004;float sum=0.;vec2 tile=vec2(mod(float(i),2.),floor(float(i)/2.));for(int j=0;j<4;j++){vec2 u=clamp(s.xy+tap[j]/${TILE}.,.002,.998);sum+=textureLod(shade,vec3((u+tile)*.5,s.z),0.);}
  {float s2=smoothstep(.15,.85,sum*.25);best=max(best,f*k*s2);warm=max(warm,h*k*s2);}raw=max(raw,f*sum*.25);}
 if(cellAt.z>0.){vec2 c=(p.xz+n.xz*.12-cellAt.xy)*2.;if(c.x>=0.&&c.y>=0.&&c.x<cellAt.z&&c.y<cellAt.w){ivec4 who=ivec4(texelFetch(cells,ivec2(c),0)*255.+.5);for(int j=0;j<4;j++){int i=who[j]-1;if(i<0)break;vec4 A=texelFetch(fixTex,ivec2(0,i),0);if(A.w<=0.)continue;vec4 B=texelFetch(fixTex,ivec2(1,i),0);vec3 l=A.xyz-p;float d=length(l);l/=d;float c2=dot(-l,B.xyz);if(c2<B.w-.03||d>A.w)continue;
  float f=clamp((c2-B.w)*(B.w>.9?300.:24.)+.5,0.,1.)*clamp((A.w-d)*1.2,0.,1.),D=dot(n,l),k=clamp(D*1.6+.04,0.,1.),h=B.w>.9?0.:CREST((c2-.76)*26.+.5);if(f*k<=best&&h*k<=max(warm+.06,.12)&&(!tiles||raw>=f))continue;
  mat4 M=mat4(texelFetch(fixTex,ivec2(2,i),0),texelFetch(fixTex,ivec2(3,i),0),texelFetch(fixTex,ivec2(4,i),0),texelFetch(fixTex,ivec2(5,i),0));vec4 T=texelFetch(fixTex,ivec2(6,i),0),q=M*vec4(p+n*(B.w>.9?.05:.014+.008*d),1.);vec3 s=q.xyz/q.w*.5+.5;s.z-=.0003;float sum=0.;vec2 px=1./vec2(textureSize(still3,0));
  for(int e=0;e<4;e++){vec2 u=(clamp(s.xy,.003,.997)*T.z+T.xy)*vec2(${FT}.)*px+tap[e]*px;sum+=textureLod(still3,vec3(u,s.z),0.);}sum*=.25;
  if(T.w>=0.&&sum>0.){float g=0.;vec2 tile=vec2(mod(T.w,4.),floor(T.w/4.));for(int e=0;e<4;e++)g+=textureLod(folk,vec3((clamp(s.xy+tap[e]*1.2/${TILE}.,.002,.998)+tile)/vec2(4.,2.),s.z),0.);sum=min(sum,g*.25);}
  {float s2=smoothstep(.15,.85,sum);best=max(best,f*k*s2);warm=max(warm,h*k*s2);}raw=max(raw,f*sum);}}}return best;}
#ifdef PERSON
int toneOf(float light,float dark){return light>.40?0:dark>.44?1:2;} // people are cut from flat paper: large bands, hard edges, no dots
#endif
// ink and mark in the first 32 bits, the way the surface looks in the rest. One output on purpose: for two the card has to build every program a second time when it first draws with it
layout(location=0) out vec4 O;vec4 o,o2;void put(){vec4 a=floor(o*255.+.5),b=floor(o2*255.+.5);O=vec4(a.r+a.g*256.,a.b+a.a*256.,b.r+b.g*256.,b.b+b.a*256.)/65535.;}
`.replace('sin(dot2(p))','sin(p.x*127.1+p.y*311.7)')
// kind and occlusion travel with each vertex (tint.xy); flat colour comes out with the kind as its mark for the line pass
const inkMaterial=(o={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,fade:{value:0},plainTex:{value:o.far||null},own:{value:o.own||0},tex:{value:o.tex||null},hits:{value:[...Array(8)].map(()=>new THREE.Vector4(0,-9,0,0))},swell:{value:o.person?[...Array(4)].map(()=>new THREE.Vector4(0,-9,0,0)):null},swap:{value:o.swap||[...Array(9)].map(()=>new THREE.Vector3(-1,0,0))},cut:{value:new THREE.Vector4(0,0,0,0)}},defines:{...(o.tex?{TEX:1}:{}),...(o.far?{FAR:1}:{}),...(o.lit?{LIT:1}:{}),...(o.hand?{HAND:1}:{}),...(o.plain?{PLAIN:1}:{}),...(o.person?{PERSON:1}:{}),...(o.relief?{RELIEF:1}:{})},side:THREE.DoubleSide,
vertexShader:`
#ifdef PERSON
uniform vec4 swell[4];
#endif
in vec2 tint;out vec3 vp,vn,vb;out float ao;out vec2 vu;flat out int vk,part;
#include <skinning_pars_vertex>
void main(){vec3 p=position,n=normal;
#ifndef PLAIN
 p/=4000.;
#endif
 vb=p;part=4;
#ifdef PERSON
 for(int i=0;i<4;i++){if(swell[i].w<=.001)continue;vec3 d=p-swell[i].xyz;d.y*=.85;float h=swell[i].w*exp(-dot(d,d)*230.);p+=n*h;n=normalize(n+460.*h*(d-n*dot(d,n)));} // a full pocket
#endif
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
fragmentShader:glsl+`in vec3 vp,vn;in float ao;in vec2 vu;flat in int vk,part;uniform sampler2D tex,plainTex;uniform int own;uniform float fade;uniform vec3 swap[9];uniform vec4 hits[8];in vec3 vb;
// lines cut into a surface: near ones only, or they would swarm
void main(){
#ifdef PERSON
 if(fade>0.&&dots(gl_FragCoord.xy,fade)>.5)discard; // only people fade: a shader that can throw dots away hides nothing early
#endif
 vec3 n=normalize(vn),eye=normalize(cameraPosition-vp);if(!gl_FrontFacing)n=-n;int k=vk;float raw=0.,light=0.,warm=0.,dark=clamp(dot(n,fill)*.5+.5,0.,1.)*(.45+.55*ao);

#ifndef PERSON
 {vec3 X=dFdx(vp),Y=dFdy(vp),m=abs(n);if(m.y>m.x&&m.y>m.z)prime(vp.xz,X.xz,Y.xz);else if(m.x>m.z)prime(vp.zy,X.zy,Y.zy);else prime(vp.xy,X.xy,Y.xy);}
#endif
 if(k==${KIND.floor}||ao>.22&&!(own==2&&k==${KIND.city}))light=lit(vp,n,k==${KIND.floor},raw,warm)*smoothstep(.22,.50,ao); // deep corners are dark anyway, and houses by day bring their own light
#ifdef PERSON
 dark=clamp(dot(n,fill)*.62+.5,0.,1.)*(.35+.65*ao);
#else
 // where things stand on the floor, lean on a wall or two walls meet, no lamp gets in
 if(groundAt.z>0.)if(!(light<.01&&dark<.3)){float c=0.;if(n.y>.7&&abs(vp.y)<.02)c=smoothstep(.08,.36,textureLod(ground,(vp.xz-groundAt.xy)*groundAt.zw,0.).r);else if((k>=${KIND.wall}&&k<=${KIND.ceil}||k>=${KIND.plaster}&&k<=${KIND.stone})&&(abs(n.y)<.3||n.y<-.7))c=smoothstep(.15,.42,textureLod(ground,(vp.xz+n.xz*.26-groundAt.xy)*groundAt.zw,0.).g);if(c>0.){light=min(light,1.-c);raw=min(raw,1.-c);warm*=1.-c;dark*=1.-.75*c;}}
#endif
 if(k==${KIND.skin}){dark+=.16;light=min(light,smoothstep(.50,.66,ao)*1.02);if(ao<.42)dark=0.;}float far=length(cameraPosition-vp);vec2 foot=abs(pX)+abs(pY);
 if(k==${KIND.floor}){vec2 q=vp.xz/.8;vec2 f=fract(q);bool odd=mod(floor(q.x)+floor(q.y),2.)>.5;dark=odd?.8:.2;if(odd&&light>.3)light=raw;if(!odd&&light>.62){k=${KIND.gold};if(h2(floor(q))>.72){float v=abs(vnoise(vec3(q*vec2(1.3,3.1)+floor(q)*9.+q.yx*1.1,1.))-.5);if(v<.013)light=0.,dark=.8;}}if(joint(min(f,1.-f)*.8,foot,.006,vec2(.8))&&light>.5)light=0.,dark=.1;}
 if(k==${KIND.wood}){vec3 w=abs(n.x)>abs(n.z)?vp.zyx:vp;float g=vnoise(vec3(w.x*3.+w.y*30.,w.y*3.,w.z*30.)); // the grain runs along the face: on a side face it broke into blotches
 if(far<7.&&abs(g-.5)<.020+.004*min(far,4.))dark-=.2;}
 if(k==${KIND.beam}&&light>.5&&vp.y<.01){float g=vnoise(vec3(vp.x*2.6,1.,vp.z*92.));if(abs(g-.5)<.028&&vnoise(vec3(vp.x*5.,4.,vp.z*20.))>.42)k=${KIND.gold},light=0.,dark=.8;}
 if(own==1&&k==${KIND.glow})k=${KIND.trim};
 if(k>=${KIND.plaster}&&k<=${KIND.city}){bool flat_=abs(n.y)>.5;vec2 q=flat_?vp.xz:vec2(abs(n.x)>.5?vp.z:vp.x,vp.y);float cutL=0.,lineW=.006+.0011*far;
  if(k==${KIND.tile}){vec2 g=q/(flat_?.2:.15);vec2 f=abs(fract(g)-.5);if(flat_&&mod(floor(g.x)+floor(g.y),2.)>.5){k=${KIND.lino};}if(far<8.&&max(f.x,f.y)>.5-lineW/(flat_?.4:.3))cutL=1.;}
  else if(k==${KIND.brick}){float r=floor(q.y/.1);vec2 g=vec2(q.x/.3+mod(r,2.)*.5,q.y/.1),f=fract(g);float id=h2(floor(g)+3.);if(far<24.){float w=min(far,11.);if(min(f.y,1.-f.y)<.07+.012*w||min(f.x,1.-f.x)<.025+.004*w)cutL=1.;else if(id>.86)dark=.2,light=min(light,.42);}}
  else if(k==${KIND.plate}){vec2 g=q/vec2(1.24,flat_?1.24:.9),f=fract(g)-.5,e=(.5-abs(f))*vec2(1.24,flat_?1.24:.9);if(min(e.x,e.y)<lineW*1.3)cutL=1.;else if(far<9.){vec2 v=(fract(q/.155)-.5)*.155;if(min(e.x,e.y)<.09&&min(e.x,e.y)>.03&&length(vec2(e.x<e.y?e.x-.06:v.x,e.x<e.y?v.y:e.y-.06))<.013)cutL=.6;if(flat_&&abs(fract((q.x+q.y)*7.)-.5)>.42&&fract(q.x*3.)>.5&&min(e.x,e.y)>.12)cutL=.6;}}
  else if(k==${KIND.stone}){float r=floor(q.y/.55);vec2 g=vec2(q.x/1.1+mod(r,2.)*.5,q.y/.55),f=fract(g);vec2 e=min(f,1.-f)*vec2(1.1,.55);if(min(e.x,e.y)<.012+lineW)cutL=1.;else if(vnoise(vec3(q*5.,2.))>.91)light=min(light,.44);if(moon>.5&&light<.28&&n.z>.7&&abs(vp.z-${MAP.h.toFixed(1)})<1.){float x=vp.x-vp.y*.55;if(vp.y>roofs(x)){k=${KIND.sea};light=1.;dark=.8;}}}
  else if(k==${KIND.boards}){float r=floor(q.x/.17);float z=q.y/2.1+h1(r+4.);vec2 f=vec2(fract(q.x/.17),fract(z));float id=h2(vec2(r,floor(z)));if(joint(min(f,1.-f)*vec2(.17,2.1),foot,.004,vec2(.17,2.1)))cutL=1.;else{if(id>.72)light=min(light,.62);float g=vnoise(vec3(q.x*26.,q.y*1.7,id*30.));if(far<7.&&id>.45&&abs(g-.5)<.028)cutL=.5;}if(id<.16&&light>.6)k=${KIND.gold},light=light;}
  else if(k==${KIND.concrete}||k==${KIND.asphalt}){vec2 f=abs(fract(q/2.4)-.5);if(own==2&&flat_)light=1.; // the town's ground has the day, like its houses
  if(k==${KIND.concrete}&&max(f.x,f.y)>.496)cutL=1.;float g=vnoise(vec3(q*9.,1.));if(far<9.&&vnoise(vec3(q*31.,5.))>.955)cutL=.6;if(g>.88)light=min(light,.40);}
  else if(k==${KIND.lino}){vec2 g=q/.6,f=abs(fract(g)-.5);if(mod(floor(g.x)+floor(g.y),2.)>.5)k=${KIND.trim};if(far<14.&&max(f.x,f.y)>.5-lineW*.8)cutL=1.;}
  else if(k==${KIND.carpet}){vec2 g=q/vec2(1.)+vec2(0.,mod(floor(q.x),2.)*.5),f=abs(fract(g)-.5);float a=f.x+f.y,w=max(foot.x,foot.y);if(w<.035&&(abs(a-.34)<max(.016,w*.6)||a<.06))light=0.,dark=.0,k=${KIND.gold},light=light;}
  else if(k==${KIND.paving}){vec2 g=vec2(q.x/.9+mod(floor(q.y/.8),2.)*.5,q.y/.8),f=fract(g);vec2 e=min(f,1.-f)*vec2(.9,.8);if(joint(e,foot,.008,vec2(.9,.8)))cutL=1.;else if(h2(floor(g))>.8)light=min(light,.5);}
  else if(k==${KIND.city}){if(own==2){k=${KIND.sea};light=n.x>.5||n.z>.5?0.:1.;dark=.9;}vec2 g=q/vec2(1.9,2.9),f=fract(g)-.5;vec2 e=vec2(abs(f.x)*1.9,abs(f.y)*2.9);if(q.y>.6&&e.x<.5&&e.y<.85){bool on=own<2&&h2(floor(g)+7.)>.80;if(e.x>.44||e.y>.79||e.x<.025||abs(f.y*2.9-.1)<.025)cutL=1.;else k=on?${KIND.beam}:own==2?(f.y>.02&&h2(floor(g)+3.)>.35?${KIND.cream}:${KIND.teal}):${KIND.night},light=1.,dark=1.;}else if(abs(f.y*2.9+1.0)<.05&&e.x<.62)light=1.;}
  if(cutL>0.){dark=light<.3&&dark>.5?.1:.8;light=0.;}}
#ifdef RELIEF
 {float r=dot(n,vec3(-.62,.55,-.56));light=min(light,smoothstep(.36,.60,r+(vnoise(vp*300.)-.5)*.05));dark=r<.05||ao<.45?.1:.9;}
#endif
 // patterned paper above the rail, panels below it, and their seams
 if((k==${KIND.wall}||k==${KIND.dado})&&abs(n.y)<.5){float s=abs(n.x)>.5?vp.z:vp.x;if(k==${KIND.wall}){vec2 q=vec2(s/.42,vp.y/.42);float odd=mod(floor(q.y),2.);q.x+=odd*.5;vec2 f=fract(q)-.5;float a=abs(f.x)*1.7+abs(f.y),star=min(abs(f.x)*9.+abs(f.y),abs(f.y)*9.+abs(f.x));if(far<11.&&(abs(a-.40)<.016||star<.19)&&light>.5)light=0.,dark=.0,k=${KIND.cream}-0,dark=.5;}
  else{float f=fract(s/.62);if(abs(f-.5)>.485)light=min(light,.0),dark-=.35;else{vec2 q=vec2(abs(f-.5)*.62,abs(vp.y-.55));float e=max(q.x-.235,q.y-.31);if(abs(e)<.006)light=0.,dark=e>0.?.9:.1;}}}
 
#ifdef PERSON
 int t=k==${KIND.paper}?0:toneOf(light,dark);vec3 c=ink[k*3+t];bool crest=t==0&&warm>.5,form=t==1&&dark>.86;
#else
 // the dots are looked up once per pixel, for the one edge that matters there
 bool up=light>.5,mid=!up&&light>.284,hit=print(up?(warm-.3)/.4:mid?(light-.36)/.14:(dark-.40)*10.)>.5;
 int t=k==${KIND.paper}||up||mid&&hit?0:mid?(dark>.45?1:2):hit?1:2;vec3 c=up&&hit&&k!=${KIND.paper}?hot[k]:ink[k*3+t];
#endif
#ifdef LIT
 c=texture(tex,vu).rgb; // a sign with its own lamp behind it
#elif defined(TEX)
 vec4 q=texture(tex,vu);
#ifdef FAR
 // the plain drawing for the whole sheet; its dots give way to the full one. Blown up, ink keeps a hard edge
 if(fade>=1.||fade>0.&&dots(gl_FragCoord.xy,fade)>.5)q=texture(plainTex,vu);else{vec2 s=fwidth(vu)*vec2(textureSize(tex,0));float m=max(s.x,s.y),a=clamp((.925-dot(q.rgb,vec3(.3,.6,.1))*1.06)/.62,0.,1.);if(m<1.&&a>0.)q.rgb=clamp(ink[${KIND.paper}*3]+(q.rgb-ink[${KIND.paper}*3])*min(1.35,clamp((a-.5)/max(m,.25)+.5,0.,1.)/a),0.,1.);}
#endif
if(q.a<.5)discard; // no define of its own: a new kind of shader means a hitch of 0.7 s when it is first seen
 if(!gl_FrontFacing)q.rgb=ink[${KIND.paper}*3];if(k==${KIND.paper}){c=q.rgb;if(light<.5&&!(light>.14&&dots(gl_FragCoord.xy,(light-.14)*1.55)>.5))c=mix(ink[${KIND.teal}*3+2],ink[${KIND.teal}*3],smoothstep(.3,.8,q.g));}
#endif
 {int w=k==${KIND.suit}?0:k==${KIND.skin}?3:k==${KIND.hair}?6:-1;if(w>=0&&swap[w].x>=0.)c=swap[w+t];}
#ifdef PERSON
 if(crest)c=min(c*1.12+.035,1.);else if(form)c=min(c*1.16+.022,1.);
#endif // own suit, skin and hair colours
#ifdef PERSON
 // bullet marks live on the body itself: a torn hole and a soaked stain in cloth, a wound that runs on skin
 for(int i=0;i<4;i++){
  vec4 q=hits[i+part];
  if(q.w==0.)continue;vec3 v=vb-q.xyz;float d=length(v);if(d>.36)continue;vec2 O_=normalize(q.xz+vec2(0.,1e-4));float u=dot(v.xz,vec2(-O_.y,O_.x)),deep_=dot(v.xz,O_);bool skin=k==${KIND.skin}||k==${KIND.blush};
  // dressed: a square of gauze with the ink just coming through
  if(q.w<0.){if(d<.075&&max(abs(u),abs(v.y))<.034){c=ink[${KIND.cream}*3+(t>0?1:0)];if(max(abs(u),abs(v.y))>.031||abs(fract(u/.011)-.5)>.46&&abs(v.y)>.016)c=ink[${KIND.cream}*3+1];if(length(vec2(u,v.y))<.011+.004*vnoise(vb*190.))c=ink[${KIND.blood}*3];}continue;}
  float wob=vnoise(vb*95.)-.5,r=d*(1.+wob*.9),run=0.;
  if(v.y<0.&&abs(deep_)<.11)for(int j=0;j<3;j++){float h=h1(float(j)*7.+q.x*91.+q.y*37.),h_=h1(float(j)*13.+q.z*71.),len=q.w*(1.1+3.2*h_*h_)*(skin?1.25:1.),x=(h-.5)*q.w*1.15+.0035*sin(v.y*70.+h*9.),w=.0028+.0042*h_;if(v.y>-len&&abs(u-x)<w||length(vec2(u-x,v.y+len))<w*1.45)run=1.;}
  if(skin){if(r<q.w*.40||run>.5)c=ink[${KIND.blood}*3+(t>1?1:0)];if(r<.0105)c=ink[${KIND.blood}*3+1];if(r<.0062)c=ink[${KIND.hole}*3];}
  else{float s=r/q.w;vec3 g=mat3(.8,.6,0.,-.48,.64,.6,.36,-.48,.8)*vb/.0135;if(s<.60||run>.5)c=ink[${KIND.blood}*3+(t>0?1:0)];else if(s<1.35&&far<9.&&length(fract(g)-.5)<(1.42-s)*.74)c=ink[${KIND.blood}*3+(t>0?1:0)];if(d<.0135*(1.+wob*1.6))c=ink[${KIND.cream}*3+1];if(d<.0088*(1.+wob*1.2))c=ink[${KIND.hole}*3];}}
#endif
 o=vec4(c,float(k+1)/64.);
#ifdef PERSON
 o2=vec4(n*.5+.5,1./255.);if(swap[0].x<-1.5){o=vec4(.05,.06,.07,o.a);o2.xyz=vec3(.5,.5,1.);}
#else
 o2=vec4(n*.5+.5,0.);
#endif
 put();}`})
const depthMat=new THREE.ShaderMaterial({vertexShader:`#include <skinning_pars_vertex>
uniform float size;void main(){vec3 p=position*size;
#ifdef USE_SKINNING
 mat4 sk=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);p=(sk*vec4(p,1.)).xyz;
#endif
 mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 gl_Position=projectionMatrix*viewMatrix*m*vec4(p,1.);}`,uniforms:{size:{value:1}},fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:THREE.DoubleSide,colorWrite:false});depthMat.onBeforeRender=(r,s,c,g)=>{depthMat.uniforms.size.value=g.attributes.position.array instanceof Int16Array?1/4000:1;depthMat.uniformsNeedUpdate=true}

// the same, with how far away it is as a colour: for a look ahead (games.js)
const farMat=depthMat.clone();farMat.colorWrite=true;farMat.uniforms={size:{value:1},range:{value:1}};farMat.fragmentShader='uniform float range;void main(){float v=clamp(1./gl_FragCoord.w/range,0.,1.)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}';farMat.onBeforeRender=(r,s,c,g)=>{farMat.uniforms.size.value=g.attributes.position.array instanceof Int16Array?1/4000:1;farMat.uniforms.range.value=c.far;farMat.uniformsNeedUpdate=true}
const canvas=document.querySelector('#view'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false
// batches and people get a copy of a shadow material of their own: three.js looks a program up again whenever one material goes from one sort of mesh to another
{const own=new Map,draw_=renderer.renderBufferDirect;for(const m of [depthMat,farMat]){const twin=()=>{const t=m.clone();t.uniforms=m.uniforms;return t};own.set(m,[twin(),twin()])}
 renderer.renderBufferDirect=function(c,s,g,m,o,q){const t=own.get(m);if(t&&(o.isInstancedMesh||o.isSkinnedMesh)){m=t[o.isInstancedMesh?0:1];m.uniformsNeedUpdate=true}draw_.call(this,c,s,g,m,o,q)}}
for(const t of [shade,still3,folk]){renderer.setRenderTarget(t);renderer.clear()}renderer.setRenderTarget(null) // a shadow picture must exist before the first drawing reads it
const scene=new THREE.Scene,camera=new THREE.PerspectiveCamera(50,1,.05,120)
let sheet,lined
// 16 bits a channel hold the two 8 bit numbers that put() packs; a card without them gets whole floats
const FINE=!!renderer.getContext().getExtension('EXT_texture_norm16');renderer.getContext().RGBA16=0x805B
const full=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),flat=new THREE.Scene,flatCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);full.frustumCulled=false;flat.add(full)
const passV='out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const lineMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{pic:{value:null},deep:{value:null},px:{value:new THREE.Vector2},near:{value:.05},far:{value:120},fat:{value:1},waver:{value:null},night:{value:0},gaze:{value:new THREE.Matrix3}},vertexShader:passV,fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform highp sampler2D pic;uniform sampler2D deep,waver;uniform vec2 px;uniform float near,far,fat,night;uniform mat3 gaze;${inks}
float h2(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*43758.547);}
// strips of cloud with round ends, one row of them every step of height
float cloud(vec2 p){float r=0.;for(int k=0;k<3;k++){float y=.20+float(k)*.085,x=p.x/.9+float(k)*.37,i=floor(x),w=.16+.2*h2(vec2(i,float(k)+3.)),c=.5+(h2(vec2(i,float(k)+9.))-.5)*.3;if(h2(vec2(i,float(k)+20.))<.45)continue;for(int s=0;s<2;s++){vec2 q=vec2((x-i-c)*.9-(s==0?0.:.07),p.y-y-(s==0?0.:.021)),h=vec2(w*(s==0?.9:.5),.0);q.x=max(abs(q.x)-h.x,0.);if(length(q)<.0125)r=1.;}}return r;}
vec3 skyAt(vec2 u){vec3 v=normalize(gaze*vec3(u*2.-1.,1.)),m=normalize(vec3(.36,.30,-.94));vec3 c=ink[${KIND.night}*3+2];if(v.y<.02)return c;vec2 p=vec2(atan(v.x,-v.z),asin(v.y));
 float a=acos(clamp(dot(v,m),-1.,1.));bool on=cloud(p)>.5;
 if(a<.105){c=ink[${KIND.cream}*3];if(acos(clamp(dot(v,normalize(m+vec3(-.030,.022,0.))),-1.,1.))>.105)c=ink[${KIND.cream}*3+1];if(on)c=ink[${KIND.teal}*3+1];return c;}
 if(on)return ink[${KIND.teal}*3+1];
 vec2 g=p*vec2(13.*cos(p.y),13.),i=floor(g);if(h2(i+5.)>.80&&length(g-i-.25-.5*vec2(h2(i),h2(i+40.)))<.022+.03*h2(i+70.))c=ink[${KIND.cream}*3+1];return c;}
vec4 inkAt(vec2 p){uvec4 q=uvec4(texture(pic,p)*65535.+.5);return vec4(q.r&255u,q.r>>8,q.g&255u,q.g>>8)/255.;}vec3 wayAt(vec2 p){uvec4 q=uvec4(texture(pic,p)*65535.+.5);return vec3(q.b&255u,q.b>>8,q.a&255u)/255.;}bool body(vec2 p){return uint(texture(pic,p).a*65535.+.5)>255u;}float lum(vec3 c){return dot(c,vec3(.3,.6,.1));}
float z(vec2 p){float d=texture(deep,p).r;if(d<.1)d*=10.;return near*far/(far-d*(far-near));}
void main(){vec2 q=u+(texelFetch(waver,ivec2(gl_FragCoord.xy),0).rg-.5)*px*.6*fat; // the knife is never quite steady
 uvec4 Q_=uvec4(texture(pic,q)*65535.+.5);vec4 c=vec4(Q_.r&255u,Q_.r>>8,Q_.g&255u,Q_.g>>8)/255.;vec2 e=px*fat*.9;float d=z(q),i=1./d;bool who=Q_.a>255u;o=vec4(c.rgb,who?0.:1.);if(night>.5&&d>=50.&&texture(deep,q).r>=1.){o.rgb=skyAt(q);return;}
 // a narrow edge of light on the lamp's side of people, and a dark one on the other, only where they would melt into what is behind them
 if(who&&d<30.){float w=fat*clamp(7./d,1.1,2.6),l=lum(c.rgb);for(int s=0;s<2;s++){vec2 b=q+(s==0?vec2(-.66,.75):vec2(.9,.1))*w*px;if(z(b)<d+.25)continue;float m=lum(inkAt(b).rgb);if(abs(m-l)>.26)continue;if(s==0&&m<.42){o.rgb=l>.30?ink[${KIND.cream}*3]:hot[${KIND.sea}];return;}if(m>=.42){o.rgb=ink[${KIND.teal}*3+1];return;}}}
 if(d>=50.||abs(c.a*64.-${KIND.beam+1}.)<.5)return;
 float step_=max(abs(1./z(q+vec2(e.x,0.))+1./z(q-vec2(e.x,0.))-2.*i),abs(1./z(q+vec2(0.,e.y))+1./z(q-vec2(0.,e.y))-2.*i))*d;
 float turn=0.;if(d<16.&&step_<.05)turn=max(length(wayAt(q+vec2(e.x,0.))-wayAt(q-vec2(e.x,0.))),length(wayAt(q+vec2(0.,e.y))-wayAt(q-vec2(0.,e.y))));
 float line=max(smoothstep(.02,.05,step_),smoothstep(.50,.78,turn)*(1.-smoothstep(8.,14.,d)));if(line<=0.)return;
 vec4 A=inkAt(q+vec2(e.x,0.)),B=inkAt(q-vec2(e.x,0.)),C=inkAt(q+vec2(0.,e.y)),D=inkAt(q-vec2(0.,e.y));float same=1.-smoothstep(.10,.22,max(max(length(A.rgb-c.rgb),length(B.rgb-c.rgb)),max(length(C.rgb-c.rgb),length(D.rgb-c.rgb))));
 line*=same*(1.-smoothstep(24.,50.,d));
 float lum=dot(c.rgb,vec3(.3,.6,.1));vec3 pen=lum>.42?ink[1*3]:lum>.17?ink[0*3+1]:lum>.10?ink[2*3]:ink[1*3+0];
 o.rgb=mix(c.rgb,pen,line*.92);}`})
const printMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{pic:{value:null},grain:{value:null},px:{value:new THREE.Vector2},tick:{value:0},fat:{value:1},wash:{value:new THREE.Vector4(0,0,0,0)},iris:{value:0},pain:{value:0},focus:{value:0},melt:{value:0},centre:{value:new THREE.Vector2(.5,.5)}},vertexShader:passV,fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D pic,grain;uniform vec2 px,centre;uniform float tick,fat,iris,pain,focus,melt;uniform vec4 wash;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.13);}float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float lu(vec3 c){return dot(c,vec3(.3,.6,.1));}
void main(){vec4 m4=texture(pic,u);float bare=m4.a;vec3 m=m4.rgb,nw=texture(pic,u+vec2(-px.x,px.y)).rgb,ne=texture(pic,u+px).rgb,sw=texture(pic,u-px).rgb,se=texture(pic,u+vec2(px.x,-px.y)).rgb;float a=lu(nw),b=lu(ne),c=lu(sw),d=lu(se),e=lu(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));vec3 col=m;
 if(hi-lo>.04){vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=1./(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03,.008));v=clamp(v*r,-3.,3.)*px;vec3 A=.5*(texture(pic,u+v*(-1./6.)).rgb+texture(pic,u+v*(1./6.)).rgb),B=A*.5+.25*(texture(pic,u-v*.5).rgb+texture(pic,u+v*.5).rgb);float l=lu(B);col=l<lo||l>hi?A:B;}
 vec2 g=u/px/fat;float l=lu(col),fine;vec4 G=texelFetch(grain,ivec2(gl_FragCoord.xy),0);fine=G.r;
 {float k=(.25+.75*bare)*mix(1.15,.55,smoothstep(.12,.5,l));col*=1.+((fine-.5)*.09+(G.g-.5)*.05)*k;}                                           // paper tooth
 if(l<.35)col+=vec3(.55,.42,.22)*G.b*.34*bare;           // where dark ink missed the paper
 else col*=1.-G.a*.16*bare;
 col=mix(col,wash.rgb,wash.a);
 col=mix(col,vec3(lu(col))*vec3(.48,.60,.72),focus*.82);                                  // focus: the place goes grey so the marks stand out
 // melted away: the night runs in from the rim like wet ink, and the colours go cold
 if(melt>0.){vec2 p=(u-.5)*2.,n=normalize(p+1e-5);float m=pow(pow(abs(p.x),3.4)+pow(abs(p.y),3.4),.294),e=m-1.34+melt*.36+(soft(n*3.1+vec2(tick*.16,m*1.3-tick*.30))-.5)*.34+(soft(n*11.+vec2(m*3.-tick*.55,tick*.1))-.5)*.15;vec2 c=fract(u/px/(6.*fat))-.5;col=mix(col,vec3(lu(col))*vec3(.56,.86,.90),melt*.42);if(e>0.)col=mix(vec3(.078,.09,.10),vec3(.09,.28,.30),step(e,.012))*(1.+(fine-.5)*.2);else if(length(c)<(e/.11+1.)*.46)col=vec3(.078,.09,.10);}
 // hurt: red ink creeps in from the edges, solid at the rim, dots where it thins
 if(pain>0.){vec2 p=(u-.5)*2.;float m=pow(pow(abs(p.x),5.)+pow(abs(p.y),5.),.2),beat=pow(max(0.,sin(tick*(3.+pain*3.))),6.)*.10,an=atan(p.y*.8,p.x)/6.28318+.5,cutm=2.,red2=2.;for(int k=0;k<2;k++){float N=k==0?23.:37.,s=an*N,id=floor(s),f=abs(fract(s)-.5-(h2(vec2(id,float(k)*7.+2.))-.5)*.5)*2.,L=h2(vec2(id,float(k)*3.+11.));float len_=pain*(.05+(k==0?.34:.17)*L*L)*(1.+beat*3.)*max(0.,1.-f*(1.05+.5*L));float edge=1.-pain*.035*(1.+beat)-len_;cutm=min(cutm,edge);if(k==1)red2=edge;}
  vec2 c=fract(u/px/(6.*fat))-.5;float near_=(m-cutm)/.05+1.;if(m>cutm){col=mix(vec3(.88,.25,.12),vec3(.61,.16,.09),step(red2+.012,m))*(1.+(fine-.5)*.12);if(m<cutm+.006)col=vec3(.078,.09,.10);}else if(near_>0.&&length(c)<near_*.42)col=vec3(.88,.25,.12);}
 if(iris>0.){vec2 q=(u-centre)/px*px.y;float r=length(q);if(r>(1.-iris)*1.35)col=vec3(.078,.09,.10)*(1.+(fine-.5)*.2);}
 o=vec4(col,1.);}`})
const grainMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{px:printMat.uniforms.px,fat:printMat.uniforms.fat},vertexShader:passV,fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform vec2 px;uniform float fat;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.13);}float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){vec2 g=u/px/fat;float patchy=soft(g*.018)*.6+soft(g*.06)*.4,n=h2(floor(g*.8)+5.);o=vec4(h2(floor(g)+17.),soft(g*.9),step(.9975-.003*patchy,n),step(.994-.006*patchy,n));}`})
const waverMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{px:printMat.uniforms.px},vertexShader:passV,fragmentShader:'precision highp float;in vec2 u;out vec4 o;uniform vec2 px;float h2(vec2 p){return fract(sin(p.x*127.1+p.y*311.7)*43758.547);}float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}void main(){vec2 g=u/px;o=vec4(soft(g*.11),soft(g*.11+91.),0.,1.);}'})
let paperGrain=null,waver=null;function bakeGrain(){waverMat.uniforms.px.value=grainMat.uniforms.px.value=printMat.uniforms.px.value;const t=renderer.getRenderTarget();full.material=waverMat;renderer.setRenderTarget(waver);renderer.render(flat,flatCam);lineMat.uniforms.waver.value=waver.texture;full.material=grainMat;renderer.setRenderTarget(paperGrain);renderer.render(flat,flatCam);renderer.setRenderTarget(t);printMat.uniforms.grain.value=paperGrain.texture}
let sharp=1
function fit(){const w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio,2)*sharp,W=Math.round(w*k),H=Math.round(h*k);renderer.setSize(W,H,false);camera.aspect=w/h;camera.updateProjectionMatrix();sheet?.dispose();lined?.dispose()
 sheet=new THREE.WebGLRenderTarget(W,H,{format:THREE.RGBAFormat,type:FINE?THREE.UnsignedShortType:THREE.FloatType,internalFormat:FINE?'RGBA16':'RGBA32F',minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});lined=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false})
 const px=new THREE.Vector2(1/W,1/H),fat=Math.max(.8,H/1000);Object.assign(lineMat.uniforms,{pic:{value:sheet.texture},deep:{value:sheet.depthTexture},px:{value:px},fat:{value:fat}});printMat.uniforms.pic.value=lined.texture;printMat.uniforms.px.value=px;printMat.uniforms.fat.value=fat;U.cell.value=Math.max(6.4,6.6*fat)
 waver?.dispose();waver=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});paperGrain?.dispose();paperGrain=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});bakeGrain()}
addEventListener('resize',fit)
// what is seen by whom: layer 0 stands still, 1 moves, 2 is ink on the picture and never throws a shadow, 3 only throws one (light copies of people), 4 is a person in full, seen only; 5 furniture for still lamps, 6 its light copy for torches
const lamps=[],fixed=[],lampCam=new THREE.PerspectiveCamera(60,1,.12,30);camera.layers.enable(1);camera.layers.enable(2);camera.layers.enable(4)
const layer=(o,n)=>{o.traverse(m=>m.layers.set(n));return o}
function aimLamp(l,d){lampCam.fov=Math.min(170,l.angle*2*57.3+4);lampCam.far=l.reach+1;lampCam.near=l.near||.12;lampCam.up.set(Math.abs(d.y)>.95?1:0,Math.abs(d.y)>.95?0:1,0);lampCam.position.copy(l.pos);lampCam.lookAt(l.pos.clone().add(d));lampCam.updateProjectionMatrix();lampCam.updateMatrixWorld()}
const wayOf=l=>l.dir||(l.dir=l.to.clone().sub(l.pos).normalize())
function tileOf(target,x,y,s){target.scissorTest=true;target.viewport.set(x,y,s,s);target.scissor.set(x,y,s,s);renderer.setRenderTarget(target);renderer.clear(false,true,false);renderer.render(scene,lampCam)}
let around=null // set by the building: shows only the rooms a lamp can reach
// still lamps are redrawn one per picture, the nearest and the longest waiting first; all at once only when a job starts
let stillAll=true,stillNo=0;const nextStill=()=>{const l=fixed.filter(l=>l.on!==false&&!l.fresh);if(stillAll||l.length<2){stillAll=false;return null}stillNo++;const c=camera.position,key=l=>Math.hypot(l.pos.x-c.x,l.pos.z-c.z)+(typeof visible==='undefined'||[...l.rooms||[]].some(r=>visible.has(r))?0:25)-Math.min(40,stillNo-(l.drawn||0))*1.2;return l.reduce((a,b)=>key(b)<key(a)?b:a)}
const litBall=new THREE.Sphere,camView=new THREE.Frustum;function lampSeen(l,d){const r=l.angle<.7?l.reach*.5/Math.cos(l.angle):l.reach;litBall.center.copy(l.pos);if(r<l.reach)litBall.center.addScaledVector(d,r);litBall.radius=r+.1;if(!camView.intersectsSphere(litBall))return false;const c=litBall.center;return!behindBall(c.x,c.y,c.z,litBall.radius)}
function drawShadows(people){const known=paneSame();if(known)camView.setFromProjectionMatrix(paneM);scene.overrideMaterial=depthMat
 for(let i=0;i<LAMPS;i++){const l=lamps[i];U.lamp.value[i].w=l&&l.on!==false?l.reach:0;if(!l||l.on===false)continue;U.lamp.value[i].set(l.pos.x,l.pos.y,l.pos.z,l.reach);const d=wayOf(l);U.aim.value[i].set(d.x,d.y,d.z,Math.cos(l.angle));if(known&&!lampSeen(l,d)){U.lamp.value[i].w=0;l.fresh=false;continue}
  if(!l.fresh||l.busy){aimLamp(l,d);U.lampMat.value[i].multiplyMatrices(lampCam.projectionMatrix,lampCam.matrixWorldInverse);lampCam.layers.enableAll();lampCam.layers.disable(2);lampCam.layers.disable(4);lampCam.layers.disable(5);const was=l.skip&&l.skip.visible;if(l.skip)l.skip.visible=false;const back=around&&around(l);if(known&&l.pos.y<TOPS-.2){useHorizon(1);lookHorizon(l.pos);lampOn=true}tileOf(shade,i%2*TILE,(i>>1)*TILE,TILE);lampOn=false;useHorizon(0);back&&back();if(l.skip)l.skip.visible=was;l.fresh=true}}
 if(U.cellAt.value.z>0){let dirty=false;const one=nextStill();fixed.forEach((l,i)=>{const o=i*32;if((fixData[o+3]>0)!==(l.on!==false)){fixData[o+3]=l.on===false?0:l.reach;dirty=true}if(l.on===false||l.fresh||one&&l!==one)return;l.drawn=stillNo;const d=wayOf(l),q=l.tile;aimLamp(l,d);l.mat=new THREE.Matrix4().multiplyMatrices(lampCam.projectionMatrix,lampCam.matrixWorldInverse);fixData.set([l.pos.x,l.pos.y,l.pos.z,l.reach,d.x,d.y,d.z,Math.cos(l.angle),...l.mat.elements,q[0],q[1],q[2],-1],o);dirty=true;lampCam.layers.set(0);lampCam.layers.enable(5);const back=around&&around(l);tileOf(still3,q[0]*FT,q[1]*FT,q[2]*FT);back&&back();l.fresh=true})
  // the lamps whose light falls on somebody near enough to see
  const list=people?people():[];for(let i=0;i<fixed.length;i++){const k=list.indexOf(fixed[i]),o=i*32+27;if(fixData[o]!==k){fixData[o]=k;dirty=true}}
  list.forEach((l,k)=>{aimLamp(l,wayOf(l));lampCam.layers.set(1);lampCam.layers.enable(3);tileOf(folk,k%4*TILE,(k>>2)*TILE,TILE)});if(dirty)fixTex.needsUpdate=true}
 scene.overrideMaterial=null}
// Contact shadows: once per job the edges of everything between 2 and 40 cm above the floor (red) and at 2.4 m (green) are drawn from above into one picture of the place and blurred.
// Upright faces seen from above have no width, so they are drawn leaning, once to each side
const footMat=new THREE.ShaderMaterial({vertexShader:`#include <skinning_pars_vertex>
uniform float size,lean;uniform vec2 slab;uniform vec4 groundAt;void main(){vec3 p=position*size;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(p,1.);float h=(w.y-slab.x)/(slab.y-slab.x);vec2 q=(w.xz+(h-.5)*.16*vec2(1.,lean)-groundAt.xy)*groundAt.zw;gl_Position=vec4(q*2.-1.,h*2.-1.,1.);}`,uniforms:{size:{value:1},thin:{value:1},lean:{value:1},slab:{value:new THREE.Vector2},chan:{value:new THREE.Vector3},groundAt:U.groundAt},fragmentShader:'uniform vec3 chan;uniform float thin;void main(){gl_FragColor=vec4(chan*thin,1.);}',side:THREE.DoubleSide,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});footMat.onBeforeRender=(r,s,c,g)=>{footMat.uniforms.size.value=g.attributes.position.array instanceof Int16Array?1/4000:1;footMat.uniforms.thin.value=g===shapes.rail?.7:1; // thin feet on the floor, not a hole in it
 footMat.uniformsNeedUpdate=true}
const blurMat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{pic:{value:null},px:{value:new THREE.Vector2},gain:{value:1}},vertexShader:passV,fragmentShader:'precision highp float;in vec2 u;out vec4 o;uniform sampler2D pic;uniform vec2 px;uniform float gain;void main(){vec4 s=vec4(0.);float n=0.;for(int i=-3;i<4;i++){float w=exp(-float(i*i)*.28);s+=texture(pic,u+float(i)*px)*w;n+=w;}o=min(s/n*gain,1.);}'})
const footing={old:true,gone:null,map:null,cam:new THREE.OrthographicCamera(-1e3,1e3,1e3,-1e3,0,2e3)};footing.cam.position.y=1e3;footing.cam.rotation.x=-Math.PI/2
// whatever drives off leaves no dark patch behind
function wipeGround({x,z},R=3.6){const t=footing.map,A=U.groundAt.value,w=t.width,h=t.height,p=Math.round((x-R-A.x)*A.z*w),q=Math.round((z-R-A.y)*A.w*h);t.scissorTest=true;t.scissor.set(p,q,Math.round(2*R*A.z*w),Math.round(2*R*A.w*h));renderer.setRenderTarget(t);renderer.setClearColor(0,1);renderer.clear(true,false,false);t.scissorTest=false}
canvas.addEventListener('webglcontextrestored',()=>{renderer.getContext().getExtension('EXT_texture_norm16');if(paperGrain)bakeGrain();footing.old=stillAll=true;for(const l of [...fixed,...lamps])l.fresh=false})
function drawGround(){footing.gone=null;footing.old=false;const W=WORLD.x1-WORLD.x0,H=WORLD.z1-WORLD.z0,k=Math.min(10,4096/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),opt={depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false},raw=new THREE.WebGLRenderTarget(w,h,opt),half=new THREE.WebGLRenderTarget(w,h,opt);footing.map??=new THREE.WebGLRenderTarget(w,h,opt);U.groundAt.value.set(WORLD.x0,WORLD.z0,1/W,1/H)
 const was=[];for(const o of [...Object.values(ROOM),...PAIRS,...SILLS]){was.push([o,o.visible]);o.visible=true;if(o.late){o.updateMatrixWorld();o.late=false}}scene.overrideMaterial=footMat;footing.cam.updateMatrixWorld();footing.cam.layers.set(0);footing.cam.layers.enable(5);renderer.setRenderTarget(raw);renderer.setClearColor(0,1);renderer.clear(true,false,false)
 for(const [a,b,c] of [[.02,.40,[1,0,0]],[2.4,2.5,[0,1,0]]])for(const e of [1,-1]){footMat.uniforms.slab.value.set(a,b);footMat.uniforms.chan.value.set(...c);footMat.uniforms.lean.value=e;renderer.render(scene,footing.cam)}
 scene.overrideMaterial=null;for(const [o,v] of was)o.visible=v;full.material=blurMat;const B=blurMat.uniforms;for(const [from,to,x,y,g] of [[raw,half,1/w,0,1],[half,footing.map,0,1/h,1.35]]){B.pic.value=from.texture;B.px.value.set(x,y);B.gain.value=g;renderer.setRenderTarget(to);renderer.render(flat,flatCam)}B.pic.value=null;renderer.setRenderTarget(null);raw.dispose();half.dispose();U.ground.value=footing.map.texture}
// only when the camera is still where the doorways were looked at from
const PANE_M=new THREE.Matrix4,paneSame=()=>{if(!BANK.visible||!paneM)return false;PANE_M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);if(!PANE_M.equals(paneM)||camera.position.y>TOPS-.2)return false;if(HEIST.visible)for(const g of folks)g.b.g.pane=g.b.g.visible?paneAt(g.at):null;return true}
const SKYBITS=new Float32Array(4);let folkLamps=null;const sky=new THREE.Color(INK.coal).setHex(INK.coal,THREE.LinearSRGBColorSpace)
// rooms out of sight are placed when somebody looks, or when a lamp is drawn that reaches them (around)
function placeAll(){for(const o of scene.children)if(o===HEIST){if(o.visible)for(const g of o.children)g.visible&&g.updateMatrixWorld()}else if(o!==BANK)o.updateMatrixWorld();else if(o.visible)for(const g of o.children)if(g.visible||!g.both&&!(g.name in ROOM)){g.updateMatrixWorld();g.late=false}else g.late=true}
function draw(){placeAll();scene.matrixWorldAutoUpdate=false;{const on=U.cellAt.value.z>0;if(on&&footing.old)drawGround();U.groundAt.value.w=on?1/(WORLD.z1-WORLD.z0):0;U.groundAt.value.z=on?1/(WORLD.x1-WORLD.x0):0;const o=footing.gone;if(on&&o&&Math.hypot(o.o.position.x-o.x,o.o.position.z-o.z)+o.o.position.y>.15){footing.gone=null;wipeGround(o)}}drawShadows(folkLamps);paneOn=paneSame();lod();renderer.setRenderTarget(sheet);renderer.clear(false,true,true);{const [a,b,c]=[sky.r,sky.g,sky.b].map(v=>Math.round(v*255));SKYBITS.set([(a+b*256)/65535,(c+255*256)/65535,(a+b*256)/65535,c/65535]);renderer.state.buffers.color.setMask(true);renderer.getContext().clearBufferfv(6144,0,SKYBITS)}renderer.render(scene,camera);paneOn=false;scene.matrixWorldAutoUpdate=true;full.material=lineMat;{const t=Math.tan(camera.fov*Math.PI/360)/camera.zoom,e=camera.matrixWorld.elements,a=t*camera.aspect;U.moon.value=lineMat.uniforms.night.value=BANK.visible&&BANK.night?1:0;lineMat.uniforms.gaze.value.set(e[0]*a,e[4]*t,-e[8],e[1]*a,e[5]*t,-e[9],e[2]*a,e[6]*t,-e[10])}lineMat.uniforms.near.value=camera.near;lineMat.uniforms.far.value=camera.far;renderer.setRenderTarget(lined);renderer.render(flat,flatCam);full.material=printMat;renderer.setRenderTarget(null);renderer.render(flat,flatCam);if(typeof focus!=='undefined'&&focus.k)renderer.render(focus.scene,camera);if(typeof OVER!=='undefined')for(const o of OVER)if(o.k)renderer.render(o.scene,camera)}

// ---- sculpted models
const shapes={},bytes=s=>s instanceof ArrayBuffer?s:Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
function shape(name){if(shapes[name])return shapes[name];const src=(typeof peopleData!=='undefined'&&peopleData[name])||propData[name],[v,n,c,i,b,w]=src.map(bytes),g=new THREE.BufferGeometry,p=new Int16Array(v);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(n),3,true));g.setAttribute('tint',new THREE.BufferAttribute(new Uint8Array(c),2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(i),1))
 if(b){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(b),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(w),4,true))}
 g.computeBoundingBox();g.size=g.boundingBox.getSize(new THREE.Vector3).divideScalar(4000);const m=g.boundingBox.getCenter(new THREE.Vector3).divideScalar(4000);g.boundingSphere=new THREE.Sphere(m,g.size.length()/2);return shapes[name]=g}
// plain shapes made here in metres: one kind for the whole shape
const made=(g,kind)=>{const n=g.attributes.position.count,t=new Uint8Array(n*2);for(let i=0;i<n;i++){t[i*2]=KIND[kind];t[i*2+1]=255}g.setAttribute('tint',new THREE.BufferAttribute(t,2));return g},plain=inkMaterial({plain:true}),flatThing=(g,kind,mat=plain)=>new THREE.Mesh(made(g,kind),mat)
const stuff=inkMaterial(),many=inkMaterial(),thing=(name,mat=stuff)=>new THREE.Mesh(shape(name),mat)
// ---- the start. The card needs about a second for each of these programs and used to be asked for them one after the other. Asked for all at once, it works on them side by side
// while the rest of the game loads; nothing is drawn here. One of each kind of thing that is ever drawn: single, in batches, with bones, and each again as a shadow
const warmUp=()=>{const g=new THREE.BufferGeometry;for(const [k,n] of [['position',3],['normal',3],['uv',2],['tint',2],['skinIndex',4],['skinWeight',4]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),n));const t=new THREE.DataTexture(new Uint8Array(4),1,1),w=new THREE.Scene,one=m=>new THREE.Mesh(g,m),batch=m=>new THREE.InstancedMesh(g,m,1),bones=m=>new THREE.SkinnedMesh(g,m),person=inkMaterial({person:true});
 w.add(bones(person),one(person),one(stuff),batch(many),one(plain),batch(plain),one(inkMaterial({plain:true,tex:t})),one(inkMaterial({plain:true,tex:t,lit:1})),one(inkMaterial({relief:true})),one(inkMaterial({plain:true,relief:true})),one(depthMat),batch(depthMat),one(farMat),batch(farMat),bones(depthMat),one(footMat),batch(footMat),one(blurMat),one(grainMat),one(waverMat),one(lineMat),one(printMat));renderer.compile(w,camera)}
warmUp()
