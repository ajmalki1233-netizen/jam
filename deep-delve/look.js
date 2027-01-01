'use strict'
// One hand-drawn look for everything: painted colour, lamp light in soft steps, pen hatching in the shade, then ink lines over the whole picture.
const LIGHTS=8,ZONES=4,SCARS=8,HEAPS=6
const noiseTex=(()=>{const n=256,d=new Uint8Array(n*n*4),r=new Uint8Array(n*n);let s=77;for(let i=0;i<n*n;i++){s=Math.imul(s,1664525)+1013904223>>>0;r[i]=s>>>24}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4;d[o]=r[y*n+x];d[o+1]=r[(y+17&255)*n+(x+37&255)];d[o+2]=r[(y+91&255)*n+(x+53&255)];d[o+3]=255}
 const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t})()
const U={mood:{value:new THREE.Color(.045,.038,.055)},scar:{value:[...Array(SCARS)].map(()=>new THREE.Vector4(0,0,0,-99))},scarSize:{value:1},heap:{value:[...Array(HEAPS)].map(()=>new THREE.Vector4(0,0,0,-99))},scarN:{value:[...Array(SCARS)].map(()=>new THREE.Vector4(0,1,0,-1))},ghost:{value:1},lampOn:{value:1},time:{value:0},fine:{value:1},noiseTex:{value:noiseTex},paint:{value:null},lamp:{value:new THREE.Vector3},lampDir:{value:new THREE.Vector3(0,0,-1)},lampColor:{value:new THREE.Color(1,.92,.80)},lampReach:{value:20},
 day:{value:1},dusk:{value:1},sun:{value:new THREE.Vector3(.55,.62,.35).normalize()},skyTone:{value:new THREE.Color(.93,.80,.62)},lightPos:{value:[...Array(LIGHTS)].map(()=>new THREE.Vector4(0,0,0,0))},lightColor:{value:[...Array(LIGHTS)].map(()=>new THREE.Color)},
 zone:{value:[...Array(ZONES)].map(()=>new THREE.Vector4(0,0,0,0))},zoneKind:{value:new Float32Array(ZONES)}}
const glslShared=`
// smoothstep that runs downwards: with reversed edges the built-in one is undefined
float fade(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
precision highp float;precision highp sampler2DArray;
uniform float time,lampReach,day,lampOn,fine;uniform sampler2D noiseTex;uniform vec3 mood,lamp,lampDir,lampColor,sun,skyTone,lightColor[${LIGHTS}];uniform vec4 lightPos[${LIGHTS}],zone[${ZONES}];uniform float zoneKind[${ZONES}];
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 q=i.xy+vec2(37.,17.)*i.z+f.xy;vec2 g=textureLod(noiseTex,(q+.5)/256.,0.).rg;return mix(g.r,g.g,f.z);}
// all light in the game: colour at p facing n
vec3 lightAt(vec3 p,vec3 n,float open,float sky){
 vec3 l=lamp-p;float d=length(l);l/=max(d,.001);float cone=smoothstep(.1,.85,dot(-l,lampDir))*.85+.15,fall=max(0.,1.-d/lampReach);
 vec3 c=lampColor*(dot(n,l)*.55+.45)*cone*fall*mix(fall,1.,.35)*1.9*lampOn*mix(.5,1.,smoothstep(.3,3.2,d));
 for(int i=0;i<${LIGHTS};i++){float r=lightPos[i].w;if(r<=0.)continue;vec3 v=lightPos[i].xyz-p;float e=length(v);if(e>r)continue;float f=1.-e/r;c+=lightColor[i]*(dot(n,v/max(e,.001))*.5+.5)*f*f;}
 c+=(skyTone*(n.y*.25+.42)+vec3(1.,.86,.62)*max(0.,dot(n,sun))*.62*smoothstep(.75,1.,sky))*sky*day;
 return c*(.35+.65*open)+mood;}
// pen strokes that thicken as it gets darker; world space, so they stay put
#ifndef CORNERS
float strokes(vec3 p,vec3 n,float tone,float dist){vec3 a=abs(n);vec2 q=a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;float wob=vnoise(p*.9)*1.6;
 float s=dot(q,vec2(.8,.6))*9.+wob,w=fwidth(s),line=abs(fract(s)-.5)*2.;if(tone>=.36||dist>=16.)return 0.;float breaks=vnoise(vec3(q*3.2,floor(s)*7.));
 float thick=clamp((.36-tone)*1.5,0.,.42)*smoothstep(.42,.62,breaks);return fade(thick+w*1.5,thick-w*.5,line)*step(.001,thick)*fade(1.,.35,w)*fade(16.,7.,dist);}
#endif
vec3 stepped(vec3 c){float l=max(c.r,max(c.g,c.b));if(l<.0001)return c;float k=l*5.,f=floor(k)+smoothstep(.25,.75,fract(k));c*=mix(1.,f/5./l,.55*smoothstep(.06,.3,l));return c/max(1.,l/(.95+.25*(1.-exp(-max(0.,l-.95)*1.2))));}
#ifndef CORNERS
vec3 inkLit(vec3 albedo,vec3 p,vec3 n,float open,float sky,float dist,float hatch){vec3 L=stepped(lightAt(p,n,open,sky));float tone=max(L.r,max(L.g,L.b));vec3 c=albedo*L;
 c=mix(c,vec3(.055,.035,.045)*min(1.,tone*3.),strokes(p,n,tone,dist)*.8*hatch*smoothstep(.02,.09,tone));return mix(c,mood*1.6,(1.-exp(-dist*.045))*.7*(1.-sky));}
#endif
`
const groundMaterial=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,vertexShader:`in vec2 aux;out vec3 vp,vn;out vec2 vx;
#ifdef HEAPED
// ground that was just put back (fill.js): it swells up from where the hole was, stands a little proud, and is slapped flat .33 s after the dirt landed
in vec4 rise;uniform float time;vec3 swell(vec3 p){float l=length(rise.xyz);if(l<.001)return p;float a=time-rise.w,s=clamp(a/.3,0.,1.),e=1.-pow(1.-s,3.),b=a-.33,flat_=b<0.?0.:1.-exp(-b*13.)*cos(b*34.);return p+rise.xyz*(1.-e)+normal*e*(1.-flat_)*min(1.,l*3.)*(.1+.05*sin(p.x*9.)*sin(p.z*8.+p.y*7.));}
#else
#define swell(p) (p)
#endif
void main(){vec4 w=modelMatrix*vec4(swell(position),1.);vp=w.xyz;vn=normal;vx=aux;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:glslShared+`in vec3 vp,vn;in vec2 vx;out vec4 o;uniform sampler2DArray paint;uniform vec4 scar[${SCARS}];uniform float scarSize;
// patches turned at random, so a painted stone is never seen twice in a row
vec3 pic(vec2 q,float id,float turn){vec2 dx=dFdx(q),dy=dFdy(q);if(turn>.55){mat2 m=mat2(-.62,.785,-.785,-.62);q=m*q+.37;dx=m*dx;dy=m*dy;}else if(turn<.42){q=q.yx*vec2(-1.,1.)+.71;dx=dx.yx*vec2(-1.,1.);dy=dy.yx*vec2(-1.,1.);}return textureGrad(paint,vec3(q,id),dx,dy).rgb;}
vec3 tri(float id,vec3 p,vec3 b,float t){vec3 c=vec3(0.);if(b.x>.02)c+=pic(p.zy,id,t)*b.x;if(b.y>.02)c+=pic(p.xz,id,t)*b.y;if(b.z>.02)c+=pic(p.xy,id,t)*b.z;return c;}
#ifdef HEAPED
uniform vec4 heap[${HEAPS}];
#endif
#ifdef CRACKED
uniform vec4 scarN[${SCARS}];
// which broken face this spot belongs to: its middle, and a number for it
vec3 face(vec3 p,out vec3 mid){vec3 i=floor(p),f=p-i,id=vec3(0.);float a=99.;for(int k=0;k<27;k++){vec3 g=vec3(k%3,k/3%3,k/9)-1.,h=textureLod(noiseTex,(i.xy+g.xy+vec2(37.,17.)*(i.z+g.z)+.5)/256.,0.).rgb,r=g+h*.9-f;float d=dot(r,r);if(d<a){a=d;mid=r;id=h;}}return id;}
float h1(float x){return fract(sin(x*127.1)*43758.5);}
// one crack along +x from 0 to len: straight pieces with hard kinks, thinning to nothing. how deep inside it we are, and which side
float split(vec2 q,float len,float wide,float s,out float side){side=0.;if(q.x<0.||q.x>len)return 0.;float k=q.x/.15+s,o=mix(h1(floor(k)+s*3.),h1(floor(k)+1.+s*3.),fract(k))-.5,v=q.y-o*.13*min(1.,q.x*4.),t=1.-q.x/len,w=wide*t*(.55+.9*h1(floor(k*.5)+s));side=v/(w+.02);return clamp((w-abs(v))/(w*.6+.0015),0.,1.)*smoothstep(0.,.08,t);}
#endif
// stones bedded in the rock: round, each with its own colour, pressed into a dark rim. xyz = which way its skin faces, w = how far out it stands
vec4 stones(vec3 p,float want,out vec3 id){vec3 i=floor(p-.5),best=vec3(0.);float a=0.;id=vec3(0.);for(int k=0;k<8;k++){vec3 g=i+vec3(k&1,k>>1&1,k>>2),h=textureLod(noiseTex,(g.xy+vec2(37.,17.)*g.z+.5)/256.,0.).rgb;if(h.r>want)continue;vec3 r=(p-g-.5-(h-.5)*.55)*(1.+vec3(h.g,h.b,h.r/want)*.75);float R=.2+.27*fract(h.b*7.3),d=1.-length(r)/R;if(d>a){a=d;best=r/R;id=vec3(fract(h.g*5.1),fract(h.b*3.7),fract(h.r*9.7));}}return vec4(best,a);}
void main(){vec3 n=normalize(vn),b=pow(abs(n),vec3(8.));b/=b.x+b.y+b.z;float big=vnoise(vp*.35),mid=vnoise(vp*1.6),dist=length(cameraPosition-vp),far=dist/fine; // far: how far away the rock's small detail thinks it is
 // which rock: bands by depth, with a brushed edge; below the last one the deep paintings take turns (LAYERS and paintAt in gear.js)
 float dep=-vp.y+(big-.5)*5.+(mid-.5)*1.4,id=dep<6.?0.:dep<18.?1.:dep<40.?2.:dep<75.?3.:dep<120.?4.:dep<165.?5.:dep<215.?20.:dep<300.?19.:dep<400.?21.:22.;if(dep>460.){float k=mod(floor((dep-460.)/60.),4.);id=k<.5?20.:k<1.5?19.:k<2.5?21.:22.;}
 float hot=0.;for(int i=0;i<${ZONES};i++){float r=zone[i].w;if(r<=0.)continue;float q=length((vp-zone[i].xyz)*vec3(.8,1.3,.8))+(big-.5)*5.+(mid-.5)*2.;if(q<r*1.35+1.5){id=zoneKind[i]<3.5?5.+zoneKind[i]:14.+zoneKind[i];hot=fade(r*1.35+1.5,r*.9,q);}}
 float heart=step(21.5,id);id=min(id,21.);
 vec3 c=tri(id,vp*.42,b,vnoise(vp*.55+9.)+(mid-.5)*.12);
 if(far<14.){vec3 g=vec3(vnoise(vp*3.1+vec3(.3,0.,0.)),vnoise(vp*3.1+vec3(0.,.3,0.)),vnoise(vp*3.1+vec3(0.,0.,.3)))-vnoise(vp*3.1);n=normalize(n-g*1.1*fade(14.,4.,far));}
 // the paint has thickness: light and dark strokes catch the lamp
 if(far<11.){float H=dot(c,vec3(.35,.5,.15));vec3 sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);n=normalize(abs(det)*n-sign(det)*(clamp(dFdx(H),-.2,.2)*r1+clamp(dFdy(H),-.2,.2)*r2)*.055*fade(11.,3.,far));}
 c*=.86+.3*vnoise(vp*.13+5.);if(id==1.)c=mix(vec3(dot(c,vec3(.4,.45,.15))),c,.62)*vec3(.86,.82,.84);
 // the rock lies in beds: hard ones stand out and catch light on top, soft ones are cut back into a dark groove, some are packed with stones
 if(far<22.){float near=fade(22.,9.,far),steep=fade(.93,.6,abs(vn.y)),s=vp.y*1.5+vp.x*.24+(big-.5)*3.4+(mid-.5)*.55,k=floor(s),f=s-k,bed=fract(sin(k*91.7)*437.5),bed2=fract(sin((k+1.)*91.7)*437.5),gap=.05+.07*bed2;
  c*=mix(1.,.80+.42*bed,.8*near*steep);float worn=(vnoise(vp*vec3(5.,2.,5.))-.5)*.07,g=f+worn,groove=max(smoothstep(1.-gap*1.5,1.-gap*1.2,g)*.7,smoothstep(1.-gap*.75,1.-gap*.6,g))*steep*near,lip=fade(1.-gap*1.6,1.-gap*2.,g)*smoothstep(1.-gap*4.4,1.-gap*4.,g)*steep*near;
  n=normalize(n+vec3(0.,.95,0.)*lip*(.4+bed)-vec3(0.,.8,0.)*groove);c*=mix(1.,.33,groove*(.45+.55*step(.35,vnoise(vp*vec3(1.3,.4,1.3)+k))));
  if(far<9.&&bed>.62&&vp.y<-1.&&id!=6.&&id!=7.&&id<18.5){vec3 sid;float want=.42;vec3 wp=vp*9.+(vec3(vnoise(vp*21.),vnoise(vp*21.+9.),vnoise(vp*21.+23.))-.5)*.5;vec4 q=stones(wp,want,sid);float show=fade(9.,5.,far);if(q.w>0.){float rim=fade(.16,.05,q.w);vec3 t=mix(vec3(dot(c,vec3(.4,.45,.15))),c,.35+.5*sid.y)*mix(vec3(.80,.78,.80),vec3(1.4,1.34,1.22),sid.x);c=mix(c,mix(t*(.9+.25*vnoise(vp*17.)),c*.3,rim*.8),show);n=normalize(mix(n,normalize(q.xyz+n*.55),show*.9));}}}
 // sun-bleached sand on top, brushed over the red soil
 float top=vx.y*smoothstep(.45,.8,normalize(vn).y+(mid-.5)*.5)*smoothstep(-2.2,-.5,vp.y);if(top>0.)c=mix(c,vec3(1.05,.80,.52)*(.42+.95*dot(c,vec3(.5,.4,.1))),top*.8*smoothstep(.3,.42,vnoise(vp*.5+3.)+top*.25));
 // fresh wounds: the rock breaks into flat, tilted faces, and a few sharp cracks run out from the blow
#ifdef CRACKED
 // only near a fresh one: finding the broken face is the dearest thing in this shader
 bool fresh=false;for(int i=0;i<${SCARS};i++)if(time-scar[i].w<=14.&&length(vp-scar[i].xyz)<=scarSize*2.6)fresh=true;
 if(fresh){vec3 mid,id=face(vp*3.1,mid),at=vp+mid/3.1;float hurt=0.,cut=0.,lip=0.,chalk=0.;vec3 lean=vec3(0.);
  for(int i=0;i<${SCARS};i++){float age=time-scar[i].w;if(age>14.)continue;vec3 e=vp-scar[i].xyz;float d=length(e),R=scarSize;if(d>R*2.6)continue;
   hurt=max(hurt,step(length(at-scar[i].xyz),R*(1.02+.3*id.x))*fade(14.,10.,age));chalk=max(chalk,fade(R*.5,0.,d+(vnoise(vp*5.)-.5)*.25)*fade(5.,1.,age));
   float show=scarN[i].w>=0.?fade(6.,4.,age):0.;if(show<=0.)continue;vec3 N=scarN[i].xyz,X=normalize(cross(N,abs(N.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.))),Y=cross(N,X);vec2 q=vec2(dot(e,X),dot(e,Y));if(abs(dot(e,N))>R*1.3)continue;float s0=scarN[i].w,grow=smoothstep(0.,.11,age);
   for(int k=0;k<5;k++){float f=float(k),s=s0*7.+f*3.7,a=(f+.75*h1(s))*1.2566+s0*6.28,len=R*(.95+1.35*h1(s+1.)*h1(s+2.))*grow;vec2 u=vec2(cos(a),sin(a)),p=vec2(dot(q,u),u.x*q.y-u.y*q.x);float side,c1=split(p,len,.026,s,side);if(c1>cut)cut=c1;if(abs(side)<2.2&&abs(side)>1.&&c1<=0.){float l=fade(2.2,1.,abs(side))*(1.-p.x/len);lip=max(lip,l*step(0.,side));}
    float z=len*(.35+.25*h1(s+4.)),t=(h1(s+5.)<.5?-1.:1.)*(.55+.35*h1(s+6.));vec2 g=p-vec2(z,(0.)),v=vec2(cos(t),sin(t));if(h1(s+8.)>.4)cut=max(cut,split(vec2(dot(g,v),v.x*g.y-v.y*g.x),len*.42,.013,s+9.,side));}}
  n=normalize(mix(n,normalize(n+(id-.5)*1.5),hurt));c*=mix(1.,.84+.34*id.y,hurt);c=mix(c,c*1.2+.05,hurt*.35+chalk*.5);c=mix(c,c*1.35+.05,lip*.7);c=mix(c,c*vec3(.13,.09,.10),cut);}
#endif
#ifdef HEAPED
 // loose earth lies on it for a while, dark and crumbly, and dries back into the ground around it
 {float m=0.;for(int i=0;i<${HEAPS};i++){float age=time-heap[i].w;if(age<7.)m=max(m,fade(1.75,.9,length(vp-heap[i].xyz)+(vnoise(vp*2.3)-.5)*.9)*fade(7.,1.5,age));}
 if(m>0.){float q=vnoise(vp*8.),g=vnoise(vp*19.);vec3 w=vec3(vnoise(vp*8.+vec3(.3,0.,0.)),vnoise(vp*8.+vec3(0.,.3,0.)),vnoise(vp*8.+vec3(0.,0.,.3)))-q;n=normalize(n-w*1.7*m);vec3 e=mix(vec3(.25,.12,.08),vec3(.50,.28,.18),q*.6+g*.5);e=mix(e,vec3(.66,.52,.42),step(.86,vnoise(vp*13.+5.)));c=mix(c,e,m*.9);}}
#endif
 vec3 col=inkLit(c,vp,n,vx.x,vx.y,dist,1.);
 if(id==7.){float a=abs(vnoise(vp*.75+vec3(0.,time*.02,0.))-.5)+abs(vnoise(vp*2.1)-.5)*.22,g=fade(.075,.0,a)*hot;col+=mix(vec3(.75,.11,.02),vec3(1.,.62,.16),smoothstep(.35,.9,g))*g*(.8+.2*sin(time*1.3+big*20.));col+=c*vec3(.55,.13,.03)*hot*.5;}
 if(id==8.){float s=smoothstep(.70,.80,vnoise(vp*2.6))*hot;col+=vec3(.42,.62,.08)*s*(.55+.25*sin(time*.9+big*30.));col+=c*vec3(.16,.22,.03)*hot*.6;}
 if(heart>0.){float a=abs(vnoise(vp*.6+4.)-.5)+abs(vnoise(vp*1.9)-.5)*.2,g=fade(.05,.0,a),p=.6+.4*pow(max(0.,sin(time*2.6-length(vp)*.12)),6.);c*=vec3(1.25,.85,.95);col=col*vec3(1.2,.86,.95)+mix(vec3(.62,.07,.16),vec3(1.,.66,.36),smoothstep(.45,.95,g))*g*p;}
 if(id==18.&&hot>0.){float s=smoothstep(.76,.84,vnoise(vp*4.3))*hot;col+=vec3(.16,.62,.5)*s*(.6+.3*sin(time*.8+big*25.));col+=c*vec3(.05,.17,.15)*hot;}
 if(id==19.&&hot>0.)col+=c*vec3(.16,.06,.26)*hot*(.8+.2*sin(time*.5+big*18.));
 if(id==21.||id==19.&&hot>0.){float s=step(.955,vnoise(floor(vp*16.)*1.37));col+=s*vec3(.62,.58,.72)*max(0.,1.-dist/9.)*pow(max(0.,sin(dot(cameraPosition,vec3(3.,5.,4.))+dot(floor(vp*16.),vec3(1.7,2.3,.9)))),8.);}
 if(id==6.){col+=c*vec3(.05,.09,.13)*hot;float s=step(.93,vnoise(floor(vp*22.)*1.37));col+=s*vec3(.5,.6,.65)*max(0.,1.-dist/7.)*pow(max(0.,sin(dot(cameraPosition,vec3(3.,5.,4.))+dot(floor(vp*22.),vec3(1.7,2.3,.9)))),12.);}
 o=vec4(col,1.);}`})
// models: colour = painted material x tint. Hands keep a slice of depth for themselves, so they never sink into a wall
const thingMaterial=(grain,hand=false,wear=new THREE.Vector4(0,0,0,0))=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,grain:{value:grain},wear:{value:wear}},side:THREE.DoubleSide,vertexShader:`in vec4 tint;out vec3 vp,vn,vo,vq;out vec3 vt;flat out float vk;void main(){vec3 p=position/4000.;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(p,1.);vp=w.xyz;vn=mat3(m)*normal;vq=normal;vt=tint.rgb;float k=floor(tint.w*255.+.5),a=floor(k/16.);vk=k-a*16.;vo=a<.5?p:a<1.5?p.yxz:p.xzy;vq=a<.5?normal:a<1.5?normal.yxz:normal.xzy;gl_Position=projectionMatrix*viewMatrix*w;${hand?'gl_Position.z=((gl_Position.z/gl_Position.w*.5+.5)*.1*2.-1.)*gl_Position.w;':''}}`,
fragmentShader:glslShared+`in vec3 vp,vn,vo,vq;in vec3 vt;flat in float vk;out vec4 o;uniform sampler2DArray paint;uniform float grain;uniform vec4 wear;
void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;float dist=length(cameraPosition-vp);vec3 b=pow(abs(normalize(vq)),vec3(6.));b/=b.x+b.y+b.z;vec3 q=vo*grain;float id=vk<8.5?vk+9.:vk<10.5?3.:6.;
 vec3 c=texture(paint,vec3(q.zy,id)).rgb*b.x+texture(paint,vec3(q.xz,id)).rgb*b.y+texture(paint,vec3(q.xy,id)).rgb*b.z;
 if(vk>11.5)c=vec3(.93+.07*step(.45,vnoise(vo*grain*9.)));if(vk>9.5&&vk<11.5)c*=1.08;c*=mix(vt,wear.rgb*(.8+.2*step(.5,fract(vo.y*7.))),wear.a);
 if(vk==9.){float f=.5+.5*abs(dot(n,normalize(cameraPosition-vp)));o=vec4(vt*(.55+.6*f)*(.94+.06*sin(time*7.+vp.x*9.)),1.);return;}
 vec3 col=inkLit(c,vp,n,1.,U_SKY,dist,1.);
 if(vk==6.||vk==11.||(vk>.5&&vk<3.5)){vec3 l=normalize(lamp+vec3(.25,.45,0.)-vp),h=normalize(l+normalize(cameraPosition-vp));float s=pow(max(0.,dot(n,h)),vk>5.?26.:14.);col+=(vk==6.?mix(vt,vec3(1.),.6):vec3(1.,.93,.8))*smoothstep(.35,.5,s)*(vk>5.?.5:.22)*max(0.,1.-dist/lampReach);if(vk==6.)col+=c*vt*.16;}
 o=vec4(col,1.);}`.replace('U_SKY','smoothstep(-5.,-.2,vp.y)')})
// where a thing would go: a pen sketch, cream when it fits and red when it does not
const ghostMaterial=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position/4000.,1.);}',fragmentShader:'precision highp float;uniform float ghost;out vec4 o;void main(){if(fract((gl_FragCoord.x+gl_FragCoord.y)/7.)>.42)discard;o=vec4(ghost<1.5?vec3(.97,.89,.72):vec3(.80,.24,.16),1.);}'})
const makeInk=()=>{const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),mat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{pic:{value:null},deep:{value:null},noiseTex:U.noiseTex,px:{value:new THREE.Vector2},near:{value:.05},far:{value:400},tick:{value:0},faint:{value:0},feel:{value:new THREE.Vector4(0,0,0,0)}},
vertexShader:`out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D pic,deep,noiseTex;uniform vec2 px;uniform float near,far,tick;uniform vec4 feel;
float z(vec2 p){float d=texture(deep,p).r;if(d<.1)d*=10.;return near*far/(far-d*(far-near));} // the first tenth of the depth belongs to the hands
void main(){vec4 g=texture(noiseTex,u/px/256.*.045);vec2 q=u+(g.rg-.5)*px*2.4; // the pen is never quite steady
 float wide=.75+g.b*1.1;vec2 e=px*wide*max(1.,1./px.y/900.);float c=z(q),i=1./c;
 float a=abs(1./z(q+vec2(e.x,0.))+1./z(q-vec2(e.x,0.))-2.*i),b=abs(1./z(q+vec2(0.,e.y))+1./z(q-vec2(0.,e.y))-2.*i);
 float line=smoothstep(.016,.05,max(a,b)*c)*(1.-smoothstep(14.,45.,c));
 vec4 ink=texture(pic,u);line*=ink.a;vec3 col=ink.rgb; // smoke in front hides the lines behind it
 col=mix(col,vec3(.05,.032,.04),line*.88);
 float grain=texture(noiseTex,u/px/256.+vec2(tick*.37,tick*.61)).r-.5,paper=texture(noiseTex,u/px/256.*.33).g-.5;col*=1.+grain*.07+paper*.05;
 vec2 v=u-.5;col*=1.-dot(v,v)*.75;
 if(feel.a>.01){float rim=length(v*vec2(1.,1.12))*1.42+(texture(noiseTex,u*vec2(.09,.05)+.3).r-.5)*.28+(texture(noiseTex,u*.6).g-.5)*.07,edge=1.12-feel.a*.72;if(rim>edge)col=rim<edge+.012?mix(col,vec3(.08,.05,.06),.7):mix(col,feel.rgb*(.75+.25*step(.5,texture(noiseTex,u*1.7).b)),.3+.5*feel.a);}o=vec4(col,1.);}`})
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);quad.frustumCulled=false;const scene=new THREE.Scene;scene.add(quad);return{cam,mat,scene}}
// square paintings from the three sheets (paint.cjs already made them repeat)
async function loadPaint(...srcs){const T=512,c=document.createElement('canvas');c.width=c.height=T;const g=c.getContext('2d',{willReadFrequently:true}),sizes=[3,3,2],data=new Uint8Array(T*T*4*22)
 for(const [s,src] of srcs.entries()){const im=new Image;im.src=src;await im.decode();const n=sizes[s];for(let i=0;i<n*n;i++){g.drawImage(im,i%n*T,(i/n|0)*T,T,T,0,0,T,T);data.set(g.getImageData(0,0,T,T).data,(s*9+i)*T*T*4)}}
 const t=new THREE.DataArrayTexture(data,T,T,22);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U.paint.value=t}
