'use strict'
// Smoke, dust and steam: soft billows that roll, swell, rise and tear apart. They slide along rock instead of sinking into it.
const PUFFS=130,puffs=[],puffGeo=new THREE.InstancedBufferGeometry,puffAt=new Float32Array(PUFFS*4),puffTone=new Float32Array(PUFFS*4),puffState=new Float32Array(PUFFS*3)
puffGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));puffGeo.setIndex([0,1,2,0,2,3]);for(const [n,a,k] of [['at',puffAt,4],['tone',puffTone,4],['state',puffState,3]])puffGeo.setAttribute(n,new THREE.InstancedBufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage))
const puffMesh=new THREE.Mesh(puffGeo,new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
vertexShader:'#define CORNERS\n'+glslShared+`in vec4 at,tone;in vec3 state;out vec2 q;flat out vec3 c;flat out vec4 s;void main(){vec4 v=viewMatrix*vec4(at.xyz,1.);q=position.xy;v.xy+=q*at.w;vec3 L=lightAt(at.xyz,vec3(0.,1.,0.),1.,smoothstep(-5.,-.2,at.y));c=tone.rgb*min(vec3(1.3),stepped(L)+.05);s=vec4(tone.w,state.x,state.y,state.z*smoothstep(.25,1.1,-v.z));gl_Position=projectionMatrix*v;}`,
fragmentShader:glslShared+`in vec2 q;flat in vec3 c;flat in vec4 s;out vec4 o;
float roll(vec2 p){float z=s.x*31.+s.y*1.6;return vnoise(vec3(p*1.9+s.x*57.,z))*.62+vnoise(vec3(p*4.3-s.x*23.,z*1.7))*.38;}
void main(){float r=dot(q,q);if(r>1.)discard;float a=s.z,ca=cos(a),sa=sin(a);vec2 p=mat2(ca,sa,-sa,ca)*q;float n=roll(p),d=(1.-r)*1.15+(n-.5)*1.7-.22-s.y*s.y*1.05,alpha=smoothstep(.0,.3,d)*s.w;if(alpha<.01)discard;
 vec2 up=mat2(ca,sa,-sa,ca)*vec2(-.28,.42);float lit=(n-roll(p+up*.55))*2.6+dot(q,vec2(-.35,.6));
 float t=.78+.24*smoothstep(-.42,-.22,lit)+.22*smoothstep(.12,.34,lit);t*=mix(.7,1.,smoothstep(.04,.34,d));o=vec4(c*t,alpha);}`}))
puffMesh.frustumCulled=false;puffMesh.renderOrder=5;puffGeo.instanceCount=0;scene.add(puffMesh)
function puff(p,v,size,life,c,drop=0,grow=0){if(puffs.length>=PUFFS)puffs.splice(puffs.reduce((b,q,i)=>q.t/q.life>puffs[b].t/puffs[b].life?i:b,0),1);const k=rnd(1.07,.93);puffs.push({p:p.clone(),v:v.clone(),size:size*1.3,life:life*2.1,t:0,c:c.map(x=>x*k),rise:.16-drop*.45,grow,seed:Math.random(),rot:rnd(6.28),spin:rnd(.7,-.7),d:0})}
let fireT=0
function moveSmoke(dt){const T=U.time.value
 // the campfire keeps smoking and leans with the wind
 if(me.p.y>-3&&me.ready&&Math.hypot(me.p.x-1.2,me.p.z-3.6)<30&&(fireT-=dt)<0){fireT=.24;puff(tmp.set(1.2+rnd(.1,-.1),core.height(1.2,3.6)+.55,3.6+rnd(.1,-.1)),tmp2.set(rnd(.1,-.1),.75,rnd(.1,-.1)),.15,2.1,[.62,.57,.55],-.85,3.4)}
 for(let i=puffs.length;i--;){const b=puffs[i];b.t+=dt;if(b.t>=b.life){puffs.splice(i,1);continue}
  const {p,v}=b,f=1-Math.exp(-dt*2.4),out=p.y>-1.5?.5:0,s=b.seed*40 // drag towards slow eddies, a rise of its own and, outside, the wind
  v.x+=(Math.sin(p.y*1.9+T*.8+s)*.2+Math.sin(p.z*2.7-T*.5)*.12+out-v.x)*f;v.y+=(b.rise+Math.sin(p.x*2.3+T*.7+s)*.08-v.y)*f;v.z+=(Math.cos(p.y*1.7-T*.6+s)*.2+Math.sin(p.x*2.5+T*.4)*.12+out*.35-v.z)*f
  p.addScaledVector(v,dt);b.r=b.size*(.5+.75*(1-Math.exp(-b.t*4))+b.grow*.42*b.t/b.life);const into=solid(p.x,p.y,p.z)+Math.min(b.r*.45,.3);if(into>0){slope(p.x,p.y,p.z,n);p.addScaledVector(n,Math.min(into,dt*2.5));const q=v.dot(n);if(q<0)v.addScaledVector(n,-q)}
  b.rot+=b.spin*dt*(1-b.t/b.life*.6);b.d=p.distanceToSquared(camera.position)}
 puffs.sort((a,b)=>b.d-a.d);let i=0;for(const b of puffs){const t=b.t/b.life;const a=i*4,s=i*3;puffAt[a]=b.p.x;puffAt[a+1]=b.p.y;puffAt[a+2]=b.p.z;puffAt[a+3]=b.r;puffTone[a]=b.c[0];puffTone[a+1]=b.c[1];puffTone[a+2]=b.c[2];puffTone[a+3]=b.seed;puffState[s]=t;puffState[s+1]=b.rot;puffState[s+2]=Math.min(1,b.t*14)*.9*(1-t*t*.55);i++}
 puffGeo.instanceCount=i;if(i)for(const k of ['at','tone','state'])puffGeo.attributes[k].needsUpdate=true}
