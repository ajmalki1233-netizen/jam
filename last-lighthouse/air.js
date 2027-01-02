'use strict'
// Everything that happens after the scene is drawn: the light travelling through the air, drifting ground mist,
// contact shading, bloom and the final grade. One HDR picture goes in, the screen comes out.
const air={
 depth:{value:null},view:{value:new T.Matrix4()},unproj:{value:new T.Matrix4()},eye:{value:new T.Vector3()},px:{value:new T.Vector2()},
 time:oceanUniform.time,night:oceanUniform.night,ray:oceanUniform.ray,cone:oceanUniform.cone,power:oceanUniform.sweep,tight:oceanUniform.tight,mist:{value:.4},steps:{value:1},room:{value:0}
}
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),flat=new T.Camera();quad.frustumCulled=false
const quadVertex='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const pass=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader:quadVertex,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false})
const canvasFor=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o})
const shot=canvasFor({samples:4,depthBuffer:true,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),haze=canvasFor(),glow=[canvasFor(),canvasFor(),canvasFor(),canvasFor()]
// The drifting noise is read from a small picture of random numbers: one look instead of four long sums.
const mistDice=(()=>{const n=256,d=new Uint8Array(n*n),h=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};for(let y=0;y<n;y++)for(let x=0;x<n;x++)d[y*n+x]=h(x,y)*256;const t=new T.DataTexture(d,n,n,T.RedFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})()
air.dice={value:mistDice}
const airPass=pass(air,`varying vec2 u;uniform sampler2D depth;uniform mat4 view,unproj;uniform vec3 eye,ray;uniform vec2 px;uniform float time,night,power,tight,mist,steps,room;uniform vec2 cone;
 uniform sampler2D dice;float vn(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(dice,(i+f*f*(3.-2.*f)+.5)/256.).r;}
 float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
 vec3 local(vec2 q){vec4 p=unproj*vec4(q*2.-1.,texture2D(depth,q).r*2.-1.,1.);return p.xyz/p.w;}
 float bank(vec3 p){
  if(abs(p.x)<3.4&&p.z>3.9&&p.z<12.4&&p.y<5.||dot(p.xz,p.xz)<14.)return 0.;
  float n=vn(p.xz*.075+vec2(time*.05,time*.021))*.65+vn(p.xz*.21-vec2(time*.06,0.))*.35;
  return smoothstep(.34,.85,n)*smoothstep(3.,-1.6,p.y-n*1.8);}
 void main(){
  vec3 q=local(u);float len=length(q);vec3 d=mat3(view)*(q/len);
  float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  // Contact shading from the depth picture, near things only.
  float ao=1.;
  if(steps>.5&&len<30.){
   vec3 n=normalize(cross(dFdx(q),dFdy(q)));float r=.34,hit=0.;
   for(int i=0;i<8;i++){float a=(float(i)+grain)*2.39996,k=sqrt((float(i)+.5)/8.);vec2 o=vec2(cos(a),sin(a))*k*r*px/len;
    vec3 s=local(u+o)-q;float l=length(s);hit+=max(0.,dot(s,n)/max(l,.001)-.12)*smoothstep(r*2.4,r*.4,l);}
   ao=clamp(1.-hit*.24,0.,1.);ao=mix(ao,1.,smoothstep(14.,30.,len));}
  // Shadows of the clouds, sliding over the island and the sea by day.
  {vec3 p=eye+d*len;if(room<.5&&night<.95&&len<300.&&!(abs(p.x)<3.4&&p.z>3.9&&p.z<12.2&&p.y<4.6)&&!(dot(p.xz,p.xz)<14.&&p.y>9.8))ao*=1.-.36*(1.-night)*smoothstep(.40,.68,fbm(p.xz*.021+time*vec2(.03,.017)));}
  // Drifting banks of mist that lie on the ground and the water.
  float far=min(len,95.),clear=1.;vec3 glow=vec3(0.);
  vec3 lamp=vec3(0.,11.51,0.),apex=lamp-ray*.42/max(.02,tan(acos(cone.x)));
  vec3 fogTint=mix(vec3(.60,.66,.67),vec3(.012,.019,.026),night);
  if(mist>0.)for(int i=0;i<9;i++){float t=far*(float(i)+grain)/9.;t=t*t/far;float w=far*2.*sqrt(t/far)/9.;vec3 p=eye+d*t;float m=bank(p)*mist;if(m<=0.)continue;
   float inside=0.;if(power>0.)inside=smoothstep(cone.x,cone.y,dot(normalize(p-apex),ray))*power;
   float a=1.-exp(-m*w*.055);glow+=clear*a*(fogTint+vec3(1.,.80,.52)*inside*mix(.10,.26,tight));clear*=1.-a;}
  // The beam itself: only the stretch of this sight line that is inside the cone of light.
  if(power>.01){
   vec3 m=eye-apex;float c2=cone.x*cone.x,dr=dot(d,ray),mr=dot(m,ray),a=dr*dr-c2,b=dr*mr-c2*dot(d,m),c=mr*mr-c2*dot(m,m),disc=b*b-a*c,t0=0.,t1=min(len,190.);bool on=true;
   if(disc<0.)on=a>0.;
   else{float s=sqrt(disc),r0=(-b-s)/a,r1=(-b+s)/a;if(a<0.){t0=max(t0,min(r0,r1));t1=min(t1,max(r0,r1));}else if(dr>0.)t0=max(t0,max(r0,r1));else t1=min(t1,min(r0,r1));}
   if(on&&t1>t0&&mr+dr*(t0+t1)*.5>0.){
    float w=(t1-t0)/8.,sum=0.;
    for(int i=0;i<8;i++){vec3 p=eye+d*(t0+w*(float(i)+grain)),v=p-apex;float l=length(v),k=smoothstep(cone.x,mix(cone.x,1.,.75),dot(v/l,ray));
     float drift=.35+1.1*vn(p.xz*.13+vec2(time*.21,-p.y*.2+time*.05))*vn(p.xy*.31+vec2(-time*.13,p.z*.17));
     sum+=k*drift*smoothstep(3.6,7.,length(p-lamp))/(1.+l*l*.0011);}
    float phase=.16+.95*pow(.5-.5*dr,2.);
    glow+=clear*vec3(1.,.83,.55)*sum*w*power*phase*mix(.0085,.085,tight)*mix(1.,3.2,smoothstep(7.,16.,length(eye-lamp)));}
  }
  gl_FragColor=vec4(glow,clear*ao);}`)
const down=pass({src:{value:null},px:{value:new T.Vector2()},cut:{value:0}},`varying vec2 u;uniform sampler2D src;uniform vec2 px;uniform float cut;
 vec3 g(vec2 o){vec3 c=min(texture2D(src,u+o*px).rgb,vec3(24.));float l=max(c.r,max(c.g,c.b));return cut>0.?c*smoothstep(cut,cut*2.4,l):c;}
 void main(){gl_FragColor=vec4(g(vec2(0.))*.2+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.075,1.);}`)
const grade=pass({src:{value:shot.texture},haze:{value:haze.texture},g0:{value:glow[1].texture},g1:{value:glow[2].texture},g2:{value:glow[3].texture},px:{value:new T.Vector2()},time:air.time,night:air.night,hurt:{value:0}},`varying vec2 u;uniform sampler2D src,haze,g0,g1,g2;uniform vec2 px;uniform float time,night,hurt;
 void main(){vec4 h=(texture2D(haze,u+px)+texture2D(haze,u-px)+texture2D(haze,u+px*vec2(1.,-1.))+texture2D(haze,u+px*vec2(-1.,1.)))*.25;
  vec3 c=texture2D(src,u).rgb;
  // A touch of sharpening, so grain, grass and stone stay crisp.
  vec2 e=px*.5;vec3 soft=(texture2D(src,u+vec2(e.x,0.)).rgb+texture2D(src,u-vec2(e.x,0.)).rgb+texture2D(src,u+vec2(0.,e.y)).rgb+texture2D(src,u-vec2(0.,e.y)).rgb)*.25;
  c=max(c*.6,c+clamp(c-soft,-.12*(c+.02),.12*(c+.02))*1.1);c=c*h.a+h.rgb;
  c+=(texture2D(g0,u).rgb*.5+texture2D(g1,u).rgb*.6+texture2D(g2,u).rgb*.7)*.22;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  c=gl_FragColor.rgb;float l=dot(c,vec3(.3,.59,.11));
  c=mix(vec3(l),c,mix(1.0,.94,night));c*=mix(vec3(1.02,1.,.97),mix(vec3(.90,.98,1.10),vec3(1.05,1.,.92),smoothstep(0.,.35,l)),night);
  vec2 v=u-.5;c*=1.-dot(v,v)*mix(.35,.75,night);
  gl_FragColor=vec4(max(vec3(0.),c),1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;}`)
grade.toneMapped=true
function sizeAir(w,h){
 shot.setSize(w,h);haze.setSize(w>>1,h>>1);glow.forEach((t,i)=>t.setSize(Math.max(2,w>>i+2),Math.max(2,h>>i+2)))
 grade.uniforms.px.value.set(2/w,2/h)
}
function run(material,to){quad.material=material;renderer.setRenderTarget(to);renderer.render(quad,flat)}
function develop(quality){
 renderer.info.autoReset=false;renderer.info.reset()
 if(!benchFull()){renderer.setRenderTarget(shot);renderer.render(scene,camera)}
 const shadows=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false
 const bench=drawBench(),eyeCam=bench?tableCam:camera;air.room.value=Number(bench);if(bench)air.mist.value=0
 air.depth.value=shot.depthTexture;air.view.value.copy(eyeCam.matrixWorld);air.unproj.value.copy(eyeCam.projectionMatrixInverse);air.eye.value.setFromMatrixPosition(eyeCam.matrixWorld)
 // One metre at one metre away, as a share of the picture.
 air.px.value.set(eyeCam.projectionMatrix.elements[0]/2,eyeCam.projectionMatrix.elements[5]/2);air.steps.value=Number(quality>=46)
 run(airPass,haze)
 let from=shot;glow.forEach((t,i)=>{down.uniforms.src.value=from.texture;down.uniforms.px.value.set(1/from.width,1/from.height).multiplyScalar(i?1:1.5);down.uniforms.cut.value=i?0:.9;run(down,t);from=t})
 run(grade,null);renderer.shadowMap.autoUpdate=shadows
}
