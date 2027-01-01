'use strict'
// Hagstones, Widow Wick's table and what an enchanted pick does. A stone is lost if you faint with it, and yours for good once it has seen the sun.
// say: what level I and level II do. odds: how often a blow sets it off. a, b: its two colours
const CHARMS={blast:{name:'Short Fuse',odds:[.2,.3],a:[1,.36,.06],b:[1,.88,.4],say:['One blow in five goes off with a bang.','Three blows in ten go off with a bang.']},
 loot:{name:'Sticky Fingers',a:[.13,.58,.2],b:[.7,1,.42],say:['Every block of ore gives one more piece.','Every block of ore gives two more pieces.']},
 storm:{name:'Storm in a Bottle',odds:[.25,.34],a:[.2,.42,1],b:[.88,.97,1],say:['One blow in four throws lightning into the ore around you.','One blow in three throws lightning, and it reaches further.']},
 frost:{name:'Cold Snap',a:[.42,.78,.95],b:[.95,1,1],say:['Rock freezes and comes off in much bigger bites.','Rock freezes and comes off in huge bites.']},
 air:{name:'Second Wind',a:[.4,.86,.72],b:[.95,1,.94],say:['Every blow gives you back half the air it took.','Every blow gives you back all the air it took.']},
 sense:{name:'Dowser\u2019s Ear',odds:[.25,.34],a:[.5,.26,.95],b:[.9,.78,1],say:['One blow in four shows you the ore hidden in the rock.','One blow in three shows you hidden ore, from further away.']},
 midas:{name:'Midas Itch',odds:[.33,.5],a:[.93,.6,.1],b:[1,.93,.5],say:['One blow in three knocks coins out of plain rock.','Every other blow knocks coins out of plain rock.']},
 haste:{name:'Hot Hands',a:[.95,.16,.08],b:[1,.72,.2],say:['Dig without a rest and you get faster and faster.','Dig without a rest and you get faster still.']},
 comet:{name:'Long Shot',odds:[.2,.3],a:[.96,.26,.62],b:[1,.86,.92],say:['One blow in five shoots a star that drills on ahead.','Three blows in ten shoot a star, and it drills further.']},
 moon:{name:'Light as a Feather',a:[.62,.66,.95],b:[1,.98,.88],say:['You weigh half as much while you hold it.','You weigh a third as much while you hold it.']}},CHARM=Object.keys(CHARMS)
const hexOf=c=>new THREE.Color(...c).getHex(),grab=(a,i=0)=>a[Math.min(a.length-1,i)]
// the level of an enchantment that is on the tool in your hands, 0 if it is not
const spell=k=>G.magic.on===k&&BELT[held]==='tool'?G.magic.have[k]:0
// one blow of a pick is several ticks of a drill, so a drill rolls that much less often
const lucky=k=>{const l=spell(k);return l>0&&Math.random()<CHARMS[k].odds[l-1]*Math.min(1,TOOLS[G.tool].rate/.6)}
const lightness=()=>[1,.5,.34][spell('moon')],bigger=()=>[1,1.24,1.4][spell('frost')],extraOre=()=>spell('loot')
let heat=0,heatT=0
const haste=()=>1+heat*[0,.5,.8][spell('haste')]

// ---------------------------------------------------------------- the glow on the tool: every enchantment paints its own pattern over the metal
const AU={charm:{value:-1},power:{value:0},ca:{value:new THREE.Color},cb:{value:new THREE.Color},heat:{value:0}}
function auraMat(base,low){const m=base.clone();m.uniforms={...base.uniforms,...AU,low:{value:low}};m.vertexShader=base.vertexShader.replace('out vec3 vt;','out vec3 vt,vl;').replace('mat4 m=modelMatrix;','vl=p;mat4 m=modelMatrix;')
 m.fragmentShader=base.fragmentShader.replace('in vec3 vt;','in vec3 vt,vl;uniform float charm,power,low,heat;uniform vec3 ca,cb;').replace(/o=vec4\(col,1\.\);}$/,`
 if(charm>-.5&&power>0.){float up=smoothstep(low,low+.2,vl.y)*power,t=time,f=0.,rim=pow(1.-abs(dot(n,normalize(cameraPosition-vp))),2.5),lit=max(col.r,max(col.g,col.b));vec3 a=ca;
  if(charm<.5){float e=abs(vnoise(vl*34.+vec3(0.,-t*.35,0.))-.5);f=fade(.11,.02,e)*(.65+.35*sin(t*4.+vl.y*40.));col*=1.-.35*up;}
  else if(charm<1.5){float s=fract(vl.y*9.-t*.5+atan(vl.x,vl.z)*.32+vnoise(vl*20.)*.4);f=smoothstep(.55,.62,s)*fade(1.,.9,s)*.8;}
  else if(charm<2.5){float k=floor(t*13.),e=abs(vnoise(vl*vec3(38.,16.,38.)+k*7.3)-.5);f=fade(.05,.012,e)*step(.3,fract(sin(k*91.7)*437.5));}
  else if(charm<3.5){float s=fade(.62,.5,1.-(vnoise(vl*46.)*.75+vnoise(vl*17.)*.35));col=mix(col,vec3(.62,.84,.98)*(.5+lit*.8),s*.9*up);f=step(.93,vnoise(floor(vl*90.)*1.37))*(.5+.5*sin(t*3.+vl.y*70.));}
  else if(charm<4.5)f=fade(.2,.06,abs(fract(vl.y*5.+vnoise(vl*13.+t*.2)*1.3-t*.8)-.5))*.75;
  else if(charm<5.5)f=fade(.12,.05,abs(fract(vl.y*6.-t*.9)-.5));
  else if(charm<6.5){vec3 g=mix(vec3(.48,.24,.04),vec3(1.,.82,.3),smoothstep(.05,.75,lit));col=mix(col,g*(.55+lit*.9),up*.95);f=smoothstep(.93,1.,sin(vl.y*16.+vl.z*9.-t*1.8))*.9;}
  else if(charm<7.5){float h=heat*(.75+.35*vnoise(vl*24.+vec3(0.,-t*2.,0.)));a=mix(vec3(.62,.05,.02),ca,h);f=smoothstep(.35,.95,h);up*=.35+.65*heat;col=mix(col,a*(.35+h),up*(.25+.5*h));}
  else if(charm<8.5){vec3 q=vl*52.,i=floor(q),r=abs(fract(q)-.5);float s=step(.84,vnoise(i*1.37+.5));f=s*fade(.34,.12,r.x+r.y+r.z-.18)*(.5+.5*sin(t*5.+i.y*2.3));col=mix(col,vec3(.36,.08,.28)*(.5+lit),up*.6);}
  else{col=mix(col,vec3(.66,.70,.95)*(.35+lit),up*.65);f=fade(.35,.1,length(fract(vl.zy*11.)-.5))*.35*step(.5,vnoise(floor(vl*11.)));}
  col=mix(col,mix(a,cb,f),f*up);col+=a*rim*.55*up;}
 o=vec4(col,1.);}`);return m}
const auraHand=auraMat(handMat,.18),auraBit=auraMat(handMat,-.2),auraRough=auraMat(roughMat,.18),auraRoughBit=auraMat(roughMat,-.2)
function dress(){const k=CHARM.indexOf(G.magic.on),c=!spade()&&CHARMS[G.magic.on];AU.charm.value=k;AU.power.value=c?1:0;if(c){AU.ca.value.setRGB(...c.a);AU.cb.value.setRGB(...c.b)}if(toolMesh)toolMesh.material=c?auraHand:handMat;if(bitMesh)bitMesh.material=c?auraBit:handMat;heat=0}
// the stone's cracks run through all the colours
const hexMat=oreMat.clone();hexMat.uniforms=oreMat.uniforms;hexMat.fragmentShader=oreMat.fragmentShader.replace('o=vec4(vt*(.55+.6*f)','o=vec4((.62+.42*cos(time*1.3+vp.y*11.+vp.x*7.+vec3(0.,2.1,4.2)))*(.7+.55*f)')
const oreSkin=k=>k==='hagstone'?hexMat:oreMat,rainbow=()=>new THREE.Color().setHSL(U.time.value*.13%1,.75,.66)

// ---------------------------------------------------------------- effects: flat bright shapes with a hot middle and a ragged edge. They are solid, so the ink pass outlines them like everything else
const fxs=[],glows=[],todo=[],later=(t,f)=>todo.push({t,f})
const fxMat=(a,b)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{noiseTex:U.noiseTex,ca:{value:new THREE.Color(...a)},cb:{value:new THREE.Color(...b)},age:{value:0},seed:{value:Math.random()}},vertexShader:'out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'precision highp float;in vec2 u;out vec4 o;uniform sampler2D noiseTex;uniform vec3 ca,cb;uniform float age,seed;void main(){float n=texture(noiseTex,u*vec2(.05,.012)+seed).r*.6+texture(noiseTex,u*vec2(.13,.03)+seed*3.).g*.4,e=1.-abs(u.y),w=age*age*1.25;if(n*.85+.1<w||e<w*n*1.4)discard;o=vec4(mix(ca,cb,smoothstep(.34,.46,e+(n-.5)*.35)),1.);}'})
function fx(m,life,step,own=true){m.frustumCulled=false;scene.add(m);const q={m,life,t:0,step,own};fxs.push(q);step?.(0,0);return q}
function drop1(q){scene.remove(q.m);if(q.own)q.m.geometry.dispose();if(q.m.material.uniforms.age)q.m.material.dispose()}
// a band through a list of points that always turns its flat side to you
function strip(n,a,b){const g=new THREE.BufferGeometry,uv=[],ix=[];for(let i=0;i<n;i++){uv.push(i/(n-1)*6,-1,i/(n-1)*6,1);if(i<n-1)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return new THREE.Mesh(g,fxMat(a,b))}
const bandA=new V3,bandB=new V3
function lay(m,pts,wide){const p=m.geometry.attributes.position,n=pts.length;for(let i=0;i<n;i++){bandA.copy(pts[Math.min(n-1,i+1)]).sub(pts[Math.max(0,i-1)]).cross(bandB.copy(camera.position).sub(pts[i])).normalize().multiplyScalar(wide(i/(n-1)));p.setXYZ(i*2,pts[i].x-bandA.x,pts[i].y-bandA.y,pts[i].z-bandA.z);p.setXYZ(i*2+1,pts[i].x+bandA.x,pts[i].y+bandA.y,pts[i].z+bandA.z)}p.needsUpdate=true}
const ringGeo=[.12,.3].map(w=>{const g=new THREE.RingGeometry(1-w,1,64,1),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,Math.atan2(p.getY(i),p.getX(i))*3,Math.hypot(p.getX(i),p.getY(i))>1-w/2?1:-1);return g})
function ring(p,out,r,life,a,b,fat=0){const m=new THREE.Mesh(ringGeo[fat],fxMat(a,b));m.position.copy(p).addScaledVector(out,.08);if(out===camera)m.position.copy(p);else m.quaternion.setFromUnitVectors(Z1,out);return fx(m,life,u=>{if(out===camera)m.quaternion.copy(camera.quaternion);m.scale.setScalar(r*(.12+.88*(1-(1-u)**3)))},false)}
function star(p,size,life,a,b,points=9){const v=[0,0,0],uv=[0,0],ix=[],n=points*2;for(let i=0;i<n;i++){const t=(i+rnd(.25,-.25))/n*6.283,r=i%2?rnd(.5,.38):rnd(1,.72);v.push(Math.cos(t)*r,Math.sin(t)*r,0);uv.push(t*2,1);ix.push(0,i+1,(i+1)%n+1)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new THREE.Mesh(g,fxMat(a,b));m.position.copy(p);const spin=rnd(.5,-.5);return fx(m,life,u=>{m.quaternion.copy(camera.quaternion);m.rotateZ(spin*u);m.scale.setScalar(size*(u<.18?.3+u*4.4:1.09-.12*u))})}
function bolt(from,to,wide,life,a,b){const n=11,m=strip(n,a,b),side=new V3,up=new V3,pts=Array.from({length:n},()=>new V3);let next=0;return fx(m,life,(u,dt)=>{if((next-=dt)<=0){next=.045;const d=side.copy(to).sub(from),L=d.length();up.set(d.y,d.z,-d.x).cross(d).normalize();side.normalize().cross(up);pts.forEach((p,i)=>{const t=i/(n-1),k=i&&i<n-1?L*.09:0;p.lerpVectors(from,to,t).addScaledVector(up,rnd(k,-k)).addScaledVector(side,rnd(k,-k))})}lay(m,pts,t=>wide*(1-.55*t)*(.4+rnd(.8,.5)))})}
// a curl of wind, or a green strand, from the rock to your hands
function curl(from,turns,wide,life,a,b,fat=.22){const n=22,m=strip(n,a,b),pts=Array.from({length:n},()=>new V3),s=rnd(6.28),x=new V3,y=new V3,d=new V3,end=new V3;return fx(m,life,u=>{end.set(.12,-.32,-.45).applyQuaternion(camera.quaternion).add(camera.position);d.copy(end).sub(from);x.set(d.y,d.z,-d.x).cross(d).normalize();y.copy(d).normalize().cross(x);const head=Math.min(1,u*1.9),tail=clamp(u*1.9-.75,0,1);pts.forEach((p,i)=>{const t=lerp(tail,head,i/(n-1)),r=fat*Math.sin(t*Math.PI)**.7*(1-.4*t);p.copy(from).addScaledVector(d,t).addScaledVector(x,Math.cos(t*turns*6.28+s)*r).addScaledVector(y,Math.sin(t*turns*6.28+s)*r)});lay(m,pts,t=>wide*Math.sin(clamp(t,.02,.98)*Math.PI))})}
function glow(p,r,c,life){glows.push({x:p.x,y:p.y,z:p.z,r,R:r,c:hexOf(c),end:U.time.value+life,life})}
function motes(p,n,c,speed,size,life,out=Y,drop=-.3,kind=3){for(let i=0;i<n;i++){tmp2.set(rnd(1,-1),rnd(1,-1),rnd(1,-1)).addScaledVector(out,.6).multiplyScalar(rnd(speed,speed*.3));bit(kind,p,tmp2,rnd(size,size*.4),rnd(life,life*.5),c,drop)}}

// ---------------------------------------------------------------- what a blow sets off
const ghosts=[]
const xray=c=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{c:{value:new THREE.Color(c)},k:{value:0},time:U.time},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
 // drawn just behind the hands and in front of all rock
 vertexShader:'out vec3 n,v;out float y;void main(){vec4 w=modelMatrix*vec4(position/4000.,1.);n=mat3(modelMatrix)*normal;v=cameraPosition-w.xyz;y=w.y;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=((gl_Position.z/gl_Position.w*.5+.5)*.05+.102)*2.*gl_Position.w-gl_Position.w;}',
 fragmentShader:'precision highp float;in vec3 n,v;in float y;out vec4 o;uniform vec3 c;uniform float k,time;void main(){float f=1.-abs(dot(normalize(n),normalize(v))),a=(.34+.75*smoothstep(.35,.75,f)+.3*step(.8,fract(y*7.-time*1.2)))*k;if(a<.02)discard;o=vec4(mix(c,vec3(1.),smoothstep(.6,.95,f)*.6),min(1.,a));}'})
function clearGhosts(){for(const q of ghosts){scene.remove(q.m);q.m.material.dispose()}ghosts.length=0}
function hiddenOre(p,R){const l=[];for(const c of chunks.values())if(c.things)for(const o of c.things)if(!o.decor&&!o.dead&&!gone.has(c.k+o.id)){const d=Math.hypot(o.x-p.x,o.y-p.y,o.z-p.z);if(d<R)l.push([d,o])}return l.sort((a,b)=>a[0]-b[0]).slice(0,26)}
const headAt=v=>(bitMesh||toolMesh).localToWorld(v.set(0,bitMesh?.2:.42,0))
// p: where it landed, out: away from the rock, plain: it was rock, not ore. Runs after the ordinary blow
function charmHit(p,out,plain){const k=G.magic.on,L=spell(k);if(!L)return;const {a,b}=CHARMS[k],T=TOOLS[G.tool],drill=!!T.bit,few=drill?.35:1
 if(k==='blast'&&lucky(k))bang(p,out,a,b)
 else if(k==='storm'){motes(p,4*few,b,2.4,.06,.3,out,2,2);if(lucky(k))storm(p,out,L,a,b)}
 else if(k==='frost'){motes(p,9*few,[.86,.96,1],1.6,.07,.8,out,2,2);if(!drill||Math.random()<.22)freeze(p,out,a,b)}
 else if(k==='air'){G.air=Math.min(GEAR.tank.value[G.tank],G.air+T.rate*L*.5);if(!drill||Math.random()<.2){curl(p,1.6,.05,.75,a,b);curl(p,1.1,.03,.9,b,b,.34);sound('breeze',.5,rnd(1.15,.9))}}
 else if(k==='sense'&&lucky(k)){const R=L>1?14:9;sound('sonar',.8);for(let i=0;i<3;i++)later(i*.13,()=>ring(p,i%2?Y:out,R*(.35+i*.2),.9,a,b));clearGhosts();for(const [d,o] of hiddenOre(p,R)){const m=thing(o.kind,xray(ORE[o.kind].light));m.position.set(o.x,o.y,o.z);m.scale.setScalar(1.35);m.rotation.y=(o.x*7.3+o.z*3.1)%6.28;m.renderOrder=8;scene.add(m);ghosts.push({m,t:-d*.05,o})}}
 else if(k==='midas'&&plain&&lucky(k))coins(p,out,a,b)
 else if(k==='haste'){heat=Math.min(1,heat+T.rate*.16);heatT=1.1;motes(p,(3+9*heat)*few,heat>.6?b:a,2.8,.09,.5,out,1,3);if(heat>.55&&!drill)star(tmp.copy(p).addScaledVector(out,.1).clone(),.2+.28*heat,.2,a,b,7)}
 else if(k==='comet'&&lucky(k))shoot(p,L,a,b)
 else if(k==='moon'&&(!drill||Math.random()<.25)){ring(p,out,.75,.6,a,b);for(let i=0;i<7;i++)bit(0,tmp.copy(p).addScaledVector(out,.15),tmp2.set(rnd(.5,-.5),rnd(.9,.3),rnd(.5,-.5)).addScaledVector(out,.4),rnd(.07,.025),rnd(2.2,1.2),layerAt(p.y,me.zone),-.25);motes(p,6,b,.7,.06,1.8,Y,-.2,2);sound('hover',.35,rnd(1.2,.9))}}
function bang(p,out,a,b){const T=TOOLS[G.tool];let r=clamp(T.r*1.5,1.6,2.4),c=layerAt(p.y,me.zone),id=layerId(p.y,me.zone),q=p.clone().addScaledVector(dir,.35);sound('boom',.55,1.4);sound('zing',.5);me.shake=Math.max(me.shake,1);nodV-=1.1*settings.shake;glow(p,9,[1,.6,.25],.4);const at=p.clone().addScaledVector(out,.35)
 star(at,1.5,.34,a,b,11);later(.05,()=>star(at,.95,.3,[1,.72,.2],[1,1,.86],8));ring(p,out,2.3,.42,a,b,1)
 for(let i=0;i<14;i++){tmp2.set(rnd(1,-1),rnd(1,-.5),rnd(1,-1)).addScaledVector(out,.7).normalize();const hot=i<6,g=rnd(.7,.4);bit(1,tmp.copy(at).addScaledVector(tmp2,.25),tmp2.multiplyScalar(rnd(4.4,1.8)),rnd(.5,.24),hot?rnd(.35,.2):rnd(1.5,.7),hot?[1.3,.7,.2]:[g*1.1,g,g*.95],-.7,1)}
 sparks(p,26,out,[1,.8,.35]);
 // no way for a weak pick into harder rock or under the camp
 const shut=()=>rockAt(q.y)>T.power||rockAt(q.y-r)>T.power||[[r,0],[-r,0],[0,r],[0,-r],[0,0]].some(([x,z])=>guarded(q.x+x,q.y+r,q.z+z));while(r>.7&&shut())r-=.2;if(shut())return
 for(const o of [...oreList])if(ORE[o.kind].need<=T.power&&p.distanceTo(tmp.set(o.x,o.y,o.z))<r+.5)dropOre(o);digAt(q.x,q.y,q.z,r);breakOff(p,14,out,id,.17);chips(p,16,out,c,1.6)}
function storm(p,out,L,a,b){const T=TOOLS[G.tool],R=L>1?8:5.5,hits=[...oreList].filter(o=>ORE[o.kind].need<=T.power&&p.distanceTo(tmp.set(o.x,o.y,o.z))<R).sort((x,y)=>p.distanceToSquared(tmp.set(x.x,x.y,x.z))-p.distanceToSquared(tmp2.set(y.x,y.y,y.z))).slice(0,L>1?5:3);sound('zap',.8,rnd(1.1,.9));glow(p,7,a,.35);star(p.clone().addScaledVector(out,.12),.5,.2,a,b,8)
 let from=p.clone().addScaledVector(out,.1);hits.forEach((o,i)=>{const f=from,to=new V3(o.x+o.n[0]*.12,o.y+o.n[1]*.12,o.z+o.n[2]*.12);from=to;later(i*.09,()=>{bolt(f,to,.075,.34,a,b);bolt(f,to,.035,.26,b,b);if(o.dead||!o.mesh)return;sound('zap',.5,1.2+i*.12);glow(to,5,a,.3);star(to,.55,.22,a,b,7);sparks(to,12,Y,[.7,.9,1]);sound('orebreak',.6,1.1);dropOre(o)})})
 // no ore about: it runs into the walls and leaves a mark
 if(!hits.length)for(let i=0;i<3;i++){const d=new V3(rnd(1,-1),rnd(1,-.6),rnd(1,-1)).addScaledVector(out,.8).normalize(),s=p.clone().addScaledVector(out,.3),t=strike(s,d,4);if(t<.4)continue;const to=s.clone().addScaledVector(d,t);later(i*.05,()=>{bolt(s,to,.05,.28,a,b);sparks(to,7,Y,[.7,.9,1]);chips(to,4,d.clone().negate(),layerAt(to.y,me.zone))})}}
function freeze(p,out,a,b){sound('icecrack',.7,rnd(1.2,.9));ring(p,out,.95,.5,a,b);const s=new V3(out.y,out.z,-out.x).cross(out).normalize(),w=s.clone().cross(out);for(let i=0;i<6;i++){const t=i*1.05+rnd(.5),d=new V3().addScaledVector(s,Math.cos(t)).addScaledVector(w,Math.sin(t)).addScaledVector(out,-.35).normalize(),o=p.clone().addScaledVector(out,.15),l=strike(o,d,1.9);if(l<.05)continue;const at=o.clone().addScaledVector(d,l+.02),m=thing('icecluster'),k=rnd(.95,.55);slope(at.x,at.y,at.z,n);m.position.copy(at);m.quaternion.setFromUnitVectors(Y,tmp.copy(n).lerp(out,.35).normalize());m.rotateY(rnd(6));const life=rnd(1.3,.8)
  let gone1=false;fx(m,life,u=>{m.scale.setScalar(k*Math.min(1,u*life/.09)*(u<.15?1.12:1));if(u>.93&&!gone1){gone1=true;chips(at,7,out,[.8,.94,1],.7);motes(at,4,[.9,1,1],1,.06,.6,out,3,2);if(i<2)sound('icecrack',.3,1.7)}},false)}}
function coins(p,out,a,b){const pay=Math.max(1,Math.round(BOX[layerNo(p.y)]*rnd(.032,.018)*(1+depthOf(p.y)/400))),count=3+Math.random()*3|0;G.money+=pay;tally('midas',pay);sound('sell',.3,1.3);sparks(p,14,out,[1,.86,.35]);star(p.clone().addScaledVector(out,.1),.42,.24,a,b,10);glow(p,4,a,.3)
 for(let i=0;i<count;i++){const m=thing('luckycoin',oreMat),v=new V3(rnd(1.4,-1.4),rnd(3.2,1.8),rnd(1.4,-1.4)).addScaledVector(out,1.5),at=p.clone().addScaledVector(out,.2);m.position.copy(at);m.rotation.set(rnd(6),rnd(6),0);let from=null;fx(m,.95+i*.07,(u,dt)=>{m.rotation.x+=dt*15;m.rotation.y+=dt*4;m.scale.setScalar(.62);if(u<.5){v.y-=11*dt;m.position.addScaledVector(v,dt);if(solid(m.position.x,m.position.y,m.position.z)>0){m.position.addScaledVector(v,-dt);v.multiplyScalar(-.45)}}else{from??=m.position.clone();const t=(u-.5)*2;m.position.copy(from).lerp(tmp.set(.1,-.35,-.4).applyQuaternion(camera.quaternion).add(camera.position),t*t);if(u>.96&&!i&&!m.paid){m.paid=true;float('+ '+cashText(pay));sound('sell',.25,1.6);bump('purse')}}},false)}}
function shoot(p,L,a,b){const T=TOOLS[G.tool],far=L>1?7:4.6,d=dir.clone(),at=p.clone().addScaledVector(d,-.1),trail=Array.from({length:14},()=>at.clone()),tail=strip(14,a,b);let went=0,dug=-.4,stopped=false;sound('comet',.8,rnd(1.1,.95));ring(p,d.clone().negate(),.8,.35,a,b,1);nodV+=.5*settings.shake
 const end=()=>{stopped=true;star(at.clone(),1.05,.32,a,b,10);ring(at.clone(),camera,1.2,.4,a,b);sound('zing',.5,.8);glow(at,6,a,.35);motes(at,16,b,3,.1,.6,Y,2,2)}
 fx(tail,far/9+.35,(u,dt)=>{if(!stopped){const s=Math.min(9*dt,far-went);went+=s;at.addScaledVector(d,s);const need=rockAt(at.y);if(went>=far||need>T.power||guarded(at.x,at.y,at.z))end();else if(went-dug>.95){dug=went;for(const o of [...oreList])if(ORE[o.kind].need<=T.power&&at.distanceTo(tmp.set(o.x,o.y,o.z))<1.25)dropOre(o);digAt(at.x,at.y,at.z,.92);dust(at,2,-at.y,null,me.zone);breakOff(at,3,tmp2.copy(d).negate().clone(),layerId(at.y,me.zone),.1);glow(at,4.5,a,.3)}motes(at,1,b,.7,.09,.5,Y,.5,2)}for(let i=trail.length-1;i;i--)trail[i].lerp(trail[i-1],Math.min(1,dt*34));trail[0].copy(at);lay(tail,trail,t=>.17*(1-t))})
 const nose=star(at,.36,far/9,a,b,5),step=nose.step;nose.step=(u,dt)=>{step(.3,dt);nose.m.rotateZ(u*14);nose.m.position.copy(at);if(stopped)nose.t=nose.life};nose.calm=true}

// ---------------------------------------------------------------- the stone in the world
let stoneT=0,humT=0,stoneBy=null
function gotStone(o){G.hex++;gone.add(o.id);delete G.part[o.id];const p=o.m.position.clone();sound('stoneget');for(let i=0;i<3;i++){const c=new THREE.Color().setHSL(i/3,.8,.6).toArray();later(i*.1,()=>ring(p,camera,.9+i*.3,.6,c,[1,1,1]))}card('Hagstone','Get it up to the camp and it is yours for good. Faint, and it is gone.');bump('hex');save()}
function bank(){const n=G.hex;G.hex=0;G.stones+=n;sound('keepsake',.9);card('Safe for good',n>1?n+' hagstones. Widow Wick has a table for those.':G.stones>1||Object.keys(G.magic.have).length?'That hagstone is yours now.':'Take it to Widow Wick, at the table with the candles.');const p=tmp.copy(camera.position).addScaledVector(dir,1.2).clone();motes(p,24,[1,.92,.7],1.6,.1,1.3,Y,-.4,2);save()}
function moveStone(dt){if((stoneT-=dt)<0){stoneT=.35;stoneBy=null;let best=12;for(const c of chunks.values())if(c.things)for(const o of c.things)if(o.kind==='hagstone'&&!o.dead&&!gone.has(c.k+o.id)){const d=Math.hypot(o.x-me.p.x,o.y-me.p.y-1,o.z-me.p.z);if(d<best){best=d;stoneBy=o}}}
 const o=stoneBy;if(!o||o.dead||mode!=='play')return;const d=tmp.set(o.x,o.y+.1,o.z).sub(camera.position),L=d.length(),c=rainbow();if(o.light)o.light.c=c.getHex()
 if((humT-=dt)<0){humT=1.9;const s=Math.sin(me.yaw),k=Math.cos(me.yaw);sound('hum',clamp(1.1-L/12,.12,1),1,clamp((d.x*k-d.z*s)/L,-.8,.8));tell('hum','Something hums in the rock. Follow the lights.')}
 if(Math.random()<dt*(o.mesh?16:9)){const far=o.mesh?L:Math.min(L-.3,rnd(3.4,.9));d.multiplyScalar(far/L).add(camera.position).add(tmp2.set(rnd(.45,-.45),rnd(.4,-.4),rnd(.45,-.45)));if(solid(d.x,d.y,d.z)<-.05)bit(Math.random()<.4?2:3,d,tmp2.set(o.x,o.y+.1,o.z).sub(d).setLength(o.mesh?.15:.7),rnd(.055,.025),1.3,c.toArray())}}

// ---------------------------------------------------------------- Widow Wick's table in the camp
const wickSpots=[[5.2,2.6],[2.3,-10.6],[-6.6,-9.4],[9.2,8]],wick={n:0}
let near3=false
function buildWick(put){const [x,z]=wickSpots[wick.n],turn=Math.atan2(-x,-z),C=Math.cos(turn),S=Math.sin(turn),m=put('altar',x,z,turn),r1=thing('altar_ring'),r2=thing('altar_ring2'),her=person('widow');r1.position.y=r2.position.y=.84;her.g.position.set(0,.03,-.75);m.add(r1,r2,thing('altar_back'),her.g);addBoard(m,'ENCHANTER',.74,2.2,-1.1,.72);campSpots[6]=[x,z,2];for(const [a,b,r] of [[0,0,.6],[0,-.8,.3],[-1.1,-1.2,.15],[1.1,-1.2,.15]])boxes.push({x:x+a*C+b*S,z:z-a*S+b*C,r,y:m.position.y,h:2})
 Object.assign(wick,{x,z,turn,m,r1,r2,her,light:{x:x+S*.25,y:m.position.y+1.35,z:z+C*.25,r:4.2,c:0xffb060,fire:1}});folk[2]=her}
const wickNear=()=>onTop()&&Math.hypot(me.p.x-wick.x-Math.sin(wick.turn)*.9,me.p.z-wick.z-Math.cos(wick.turn)*.9)<1.45
// the ground under her was dug away: she sets up somewhere else
const undermined=(x,z,turn,pts)=>{const C=Math.cos(turn),S=Math.sin(turn);return pts.some(([a,b])=>{const X=x+a*C+b*S,Z=z-a*S+b*C;return solid(X,core.height(X,Z)-.35,Z)<0})}

// her sheet
const known=()=>Object.keys(G.magic.have).length,pool=()=>known()<CHARM.length?CHARM.filter(k=>!G.magic.have[k]):CHARM.filter(k=>G.magic.have[k]<2)
const sigil=(k,more='')=>'<i class="sigil '+more+'" style="--i:'+CHARM.indexOf(k)+'"></i>'
function openMagic(){if(!near3)return;setMode('magic');sound('page',.8);drawMagic();save()}
let shown=''
function drawMagic(k=G.magic.on){shown=k;const left=pool(),n=G.stones;$('#wickSays').textContent=!left.length?'You have it all, dear. There is nothing left to teach that pick.':n?'Put the stone in my claw and we will see what wakes up.':known()?'Another stone, another charm. You know what they sound like.':'Bring me a stone with a hole in it. They hum. Look in caves and tunnels.'
 $('#stone img').src=picture('hagstone');$('#stone b').textContent=n;$('#stone span').textContent=n===1?'hagstone, yours for good':'hagstones, yours for good';$('#stone').classList.toggle('none',!n);$('#enchant').disabled=!n||!left.length;$('#enchant').textContent=n?'Enchant the '+(TOOLS[G.tool].bit?'drill':'pick'):'No hagstone yet'
 $('#charms').innerHTML=CHARM.map(c=>{const l=G.magic.have[c];return'<button data-charm="'+c+'" class="'+(l?'':'dark ')+(G.magic.on===c?'on ':'')+(shown===c?'seen':'')+'" aria-label="'+(l?CHARMS[c].name:'Unknown charm')+'">'+sigil(c)+(l>1?'<b>2</b>':'')+'</button>'}).join('')
 const c=CHARMS[k],l=G.magic.have[k];$('#charm').innerHTML=c?'<strong></strong><span></span><em></em>':'<span></span>';if(c){$('#charm strong').textContent=l?c.name+(l>1?' II':''):'Still asleep';$('#charm span').textContent=l?grab(c.say,l-1):'One of the charms a hagstone can wake.';$('#charm em').textContent=l?G.magic.on===k?'On your '+(TOOLS[G.tool].bit?'drill':'pick')+' now':'Click to put it on':'1 chance in '+left.length+' with your next stone'}else $('#charm span').textContent='Every charm you wake stays yours. One at a time goes on the pick, and you can swap them here.'}
function wearCharm(k){if(!G.magic.have[k])return;G.magic.on=G.magic.on===k?null:k;sound('charm',.7);dress();save()}

// ---------------------------------------------------------------- the enchanting: about eight seconds, and a click hurries it along
const RITE={fly:1.2,rise:2.1,spin:3.1,stop:6,burst:6.55};let rite=null,sigilTex=null
const riteAt=(x,y,z,v)=>wick.m.localToWorld(v.set(x,y,z))
function sigilMat(i){const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{map:{value:sigilTex},cell:{value:new THREE.Vector2(i%5,1-(i/5|0))},lit:{value:1}},vertexShader:'out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;in vec2 u;out vec4 o;uniform sampler2D map;uniform vec2 cell;uniform float lit;void main(){vec4 c=texture(map,(u+cell)/vec2(5.,2.));if(c.a<.8)discard;o=vec4(c.rgb*lit,1.);}'});return m}
function pickCharm(){const l=pool();return l[Math.random()*l.length|0]}
function enchant(){if(!G.stones||!pool().length||!near3)return;const k=pickCharm();G.stones--;G.magic.have[k]=(G.magic.have[k]||0)+1;G.magic.on=k;tally('charm');save() // kept before the show starts, so closing the page takes nothing away
 const T=TOOLS[G.tool],pick=new THREE.Group,tool=new THREE.Group,mesh=thing(T.model,auraRough);tool.add(mesh);if(T.bit){const b=thing(T.bit,auraRoughBit);b.position.y=bitMesh.position.y;tool.add(b)}tool.rotation.set(0,Math.PI/2,-Math.PI/2,'ZYX');tool.position.x=-.1;pick.add(tool)
 const stone=thing('hagstone',hexMat);scene.add(pick,stone);if(!sigilTex){const im=new Image;sigilTex=new THREE.Texture(im);sigilTex.colorSpace=THREE.NoColorSpace;sigilTex.anisotropy=4;im.onload=()=>sigilTex.needsUpdate=true;im.src=art.sigils}
 const geo=new THREE.PlaneGeometry(1,1),wheel=CHARM.map((c,i)=>{const m=new THREE.Mesh(geo,sigilMat(i));m.visible=false;scene.add(m);return m});AU.power.value=0
 rite={k,t:0,pick,tool,stone,wheel,geo,at:-1,from:camera.position.clone(),turn:camera.quaternion.clone(),spin:0,shake:0,done:false,out:0,light:{x:0,y:0,z:0,r:3,c:0xffffff},pull:0};setMode('spell');$('#spell').className='';sound('charm',.8);sound('riser',.9);wick.her.nod=.6}
const step=2*Math.PI/10
// where the wheel stands: many turns, slower and slower, a long wait between two signs, and then it tips over
function wheelAt(t,i){const u=clamp((t-RITE.rise)/(RITE.stop-RITE.rise),0,1),end=-i*step+Math.PI*2*5,rest=end-step*.46;return u<.88?rest*(1-(1-u/.88)**2.6):rest+step*.46*ease(Math.min(1,(u-.88)/.09))}
const q1=new THREE.Quaternion,m1=new THREE.Matrix4,v1=new V3,v2=new V3,v3=new V3
function moveRite(dt){const r=rite;if(!r)return;const old=r.t;r.t+=dt;const t=r.t,past=s=>old<s&&t>=s,W=wick,C=CHARMS[r.k],i=CHARM.indexOf(r.k),after=t-RITE.burst,T=U.time.value,grow=clamp((t-.9)/4.6,0,1)
 if(r.out>0){r.out+=dt;if(r.out>.75){endRite();resume();return}}
 const calm=after<0?1-.86*ease(clamp((t-.3)/1.6,0,1)):lerp(.14,1,ease(clamp((after-1.2)/2.2,0,1)));U.day.value=U.dusk.value=r.out?Math.max(calm,ease(Math.min(1,r.out/.6))):calm
 // the rings lift off the slate and run against each other
 const lift=ease(clamp((t-RITE.fly)/1.4,0,1))*(after>0?Math.exp(-after*2.2):1),fast=t<RITE.stop?.4+grow*7:Math.max(.2,7-(t-RITE.stop)*5);r.spin+=dt*fast*(after<0?1:.3);W.r1.position.y=.84+lift*(.13+.02*Math.sin(T*3));W.r2.position.y=.84+lift*(.24+.02*Math.sin(T*3+1));W.r1.rotation.set(Math.sin(r.spin*.6)*.13*lift,r.spin,Math.cos(r.spin*.6)*.13*lift);W.r2.rotation.set(-Math.sin(r.spin*.8)*.2*lift,-r.spin*1.4,Math.cos(r.spin*.8)*.2*lift)
 // her hands go up as if she lifted it all by herself
 const up=ease(clamp((t-1)/1.2,0,1))*(after>.5?Math.max(0,1-(after-.5)*1.4):1),push1=after>-.25&&after<.5?Math.sin(clamp((after+.25)/.75,0,1)*Math.PI):0;W.her.arms.forEach((a,s)=>{const k=s?1:-1;a.rotation.set(-.95*up-.45*push1+Math.sin(T*(2.4+grow*5)+s*2)*.05*up,k*(.25*up-.2*push1)+Math.sin(T*2+s)*.03,k*.12*up)})
 // the stone flies into the claw, hums and shakes
 {const s=r.stone,u=ease(clamp(t/1.05,0,1));riteAt(0,1.395,0,v1);v2.set(-.25,-.3,-.6).applyQuaternion(r.turn).add(r.from);s.position.lerpVectors(v2,v1,u);s.position.y+=Math.sin(u*Math.PI)*.45;const j=t>RITE.rise?.004+.017*grow*grow:0;s.position.x+=rnd(j,-j);s.position.y+=rnd(j,-j);s.rotation.set(0,W.turn+u*6.28+(t>1?Math.sin(T*2)*.25:0),(1-u)*2);s.scale.setScalar(.5*(1+.07*grow*Math.sin(T*(8+grow*22))));s.visible=after<0;if(past(1.02)){sound('plant',.8,1.4);motes(v1,14,[1,1,1],1.6,.08,.6,Y,2,2)}}
 const heart=riteAt(0,1.44,0,v3).clone(),body=riteAt(0,1.13+lift*.02,0,new V3)
 // the tool lies down on the forks, rises, and drinks what comes out of the stone
 {const p=r.pick,u=ease(clamp((t-.15)/1.05,0,1)),lie=t<RITE.fly?0:ease(clamp((t-RITE.fly-.1)/.9,0,1)),y=.955+lie*.2+(lie?Math.sin(T*2.1)*.012:0);v2.set(.28,-.34,-.6).applyQuaternion(r.turn).add(r.from);riteAt(0,y,0,v1);if(r.out){const b=ease(Math.min(1,r.out/.55));v2.set(.28,-.4,-.5).applyQuaternion(camera.quaternion).add(camera.position);p.position.lerpVectors(v1,v2,b)}else{p.position.lerpVectors(v2,v1,u);p.position.y+=Math.sin(u*Math.PI)*.3}
  const j=after<0&&t>RITE.rise?.006*grow:0;p.position.x+=rnd(j,-j);p.position.y+=rnd(j,-j)+(after>0&&after<1?Math.sin(Math.min(1,after*2)*Math.PI)*.16:0);p.rotation.set(0,W.turn+(1-u)*2.4+(after>0?(1-Math.exp(-after*2.4))*6.283+Math.sin(Math.max(0,after-1.4)*.9)*.4:Math.sin(T*1.3)*.08*lie),0);if(past(RITE.fly))sound('clang',.35,1.5);body.copy(p.position)}
 // light runs down from the stone in threads
 if(t>RITE.fly+.3&&after<-.45){if((r.pull-=dt)<0){r.pull=lerp(.3,.07,grow);const c=new THREE.Color().setHSL(Math.random(),.85,.6).toArray(),n=12,m=strip(n,c,[1,1,1]),pts=Array.from({length:n},()=>new V3),a=rnd(6.28),w=rnd(.34,.15),X=rnd(.32,-.32);fx(m,.6,u=>{const hd=Math.min(1,u*1.7),tl=clamp(u*1.7-.7,0,1);pts.forEach((p,i)=>{const s=lerp(tl,hd,i/(n-1)),R=w*Math.sin(s*Math.PI);p.lerpVectors(heart,body,s).add(tmp.set(Math.cos(a+s*5)*R+X*s*Math.cos(W.turn),0,Math.sin(a+s*5)*R-X*s*Math.sin(W.turn)))});lay(m,pts,s=>.014*Math.sin(clamp(s,.03,.97)*Math.PI))})}if(Math.random()<dt*30*grow){tmp2.set(rnd(1,-1),rnd(1,-1),rnd(1,-1)).normalize();bit(2,tmp.copy(heart).addScaledVector(tmp2,.55),tmp2.multiplyScalar(-1.1),.05,.45,new THREE.Color().setHSL(Math.random(),.8,.65).toArray())}}
 // the wheel of signs. Whichever stands in front when it stops is yours
 const ang=wheelAt(t,i),open=ease(clamp((t-RITE.rise)/.8,0,1)),front=((Math.round(-ang/step)%10)+10)%10;if(t>RITE.rise&&t<RITE.burst){if(front!==r.at){if(r.at>=0)sound('tick',.7,lerp(1.5,.85,clamp((t-RITE.rise)/(RITE.stop-RITE.rise),0,1)));r.at=front}}
 r.wheel.forEach((m,j)=>{const a=ang+j*step,near=Math.cos(a)*.5+.5,win=j===i,gone1=clamp((t-RITE.stop+.05)/.3,0,1);let R=.66*open,k=(.1+.12*near**3)*open;m.visible=t>RITE.rise&&after<0;if(!m.visible)return;riteAt(Math.sin(a)*R,1.06+.16*(1-near),Math.cos(a)*R,m.position);if(t>RITE.stop-.05){if(win){k*=1+gone1*.55;const u=ease(clamp((t-RITE.stop-.22)/.32,0,1));m.position.lerp(body,u);k*=1-u*.75}else{k*=1-gone1;m.position.y-=gone1*gone1*.4}}m.quaternion.copy(camera.quaternion);m.scale.setScalar(k);m.material.uniforms.lit.value=j===front?1.08:.3+.42*near})
 if(past(RITE.stop)){sound('hush',.8);W.her.nod=.35}
 // and it wakes
 if(past(RITE.burst)){AU.power.value=0;dress();AU.power.value=0;AU.heat.value=heat=r.k==='haste'?1:0;r.shake=1;stop=0;sound('reveal');sound('boom',.35,1.7);glow(heart,11,C.b,.8);star(heart,.85,.42,C.a,C.b,13);later(.07,()=>star(body,.7,.38,C.b,[1,1,1],10));ring(body,Y,1.35,.75,C.a,C.b,1);ring(body,camera,.95,.55,C.a,C.b);later(.16,()=>ring(body,Y,1.1,.7,C.b,[1,1,1]));sparks(heart,40,Y,C.b);motes(body,40,C.b,3.2,.12,1.4,Y,.6,2);motes(body,26,C.a,2,.1,2,Y,-.3,3)
  for(let j=0;j<9;j++){const m=thing('hagshard',hexMat),v=new V3(rnd(1,-1),rnd(1.2,.1),rnd(1,-1)).normalize().multiplyScalar(rnd(3.8,1.8)),k=rnd(1.5,.8);m.position.copy(heart);fx(m,1.6,(u,dt)=>{v.y-=9*dt;m.position.addScaledVector(v,dt);if(solid(m.position.x,m.position.y,m.position.z)>0){m.position.y+=.02;v.y*=-.4;v.x*=.6;v.z*=.6}m.rotation.x+=dt*9;m.rotation.z+=dt*7;m.scale.setScalar(k*Math.min(1,(1-u)*4))},false)}
  const l=G.magic.have[r.k];$('#spell').innerHTML=sigil(r.k)+'<h1></h1><p></p><small>Click to take it back</small>';$('#spell h1').textContent=C.name+(l>1?' II':'');$('#spell p').textContent=grab(C.say,l-1);$('#spell').style.setProperty('--glow','rgb('+C.b.map(v=>v*255|0)+')');$('#spell').className='on';later(.35,()=>wick.her.nod=1)}
 if(after>0){AU.power.value=Math.min(1,after*2.2);if(Math.random()<dt*22)auraBit1(r.k,tmp.copy(body).add(tmp2.set(rnd(.35,-.35),rnd(.18,-.12),rnd(.35,-.35))).clone(),1.7)}
 const glowNow=after<0?rainbow():RGB.setRGB(...C.b);Object.assign(r.light,{x:after<0?heart.x:body.x,y:(after<0?heart.y:body.y)+.1,z:after<0?heart.z:body.z,r:t<1?1.5:after<0?2.5+grow*3.5+Math.sin(T*(6+grow*18))*.5:5+3*Math.exp(-after*2),c:glowNow.getHex()})
 // the camera leans in, holds its breath and is thrown back
 {const u=ease(clamp(t/1.3,0,1)),back=r.out?ease(Math.min(1,r.out/.7)):0,lean=ease(clamp((t-1.3)/5,0,1))-(after>0?1-Math.exp(-after*5):0);r.shake*=Math.exp(-dt*5);riteAt(.14+Math.sin(t*.4)*.07,1.62-lean*.08,2.0-lean*.42+(after>0?.12:0),v1);riteAt(0,1.2-(after>0?.12*(1-Math.exp(-after*4)):0),0,v2);m1.lookAt(v1,v2,Y);q1.setFromRotationMatrix(m1);const k=u*(1-back);camera.position.lerpVectors(r.from,v1,k);camera.quaternion.copy(r.turn).slerp(q1,k);camera.fov=lerp(75,46-lean*5+r.shake*7,k);camera.updateProjectionMatrix();const s=(r.shake*.05+(after<0&&t>4?.004*grow:0))*settings.shake;camera.position.x+=rnd(s,-s);camera.position.y+=rnd(s,-s)}}
function endRite(){const r=rite;if(!r)return;scene.remove(r.pick,r.stone,...r.wheel);for(const m of r.wheel)m.material.dispose();r.geo.dispose();rite=null;camera.fov=75;camera.updateProjectionMatrix();$('#spell').className='';U.day.value=U.dusk.value=1;for(const q of [wick.r1,wick.r2]){q.position.y=.84;q.rotation.set(0,0,0)}wick.her.arms.forEach(a=>a.rotation.set(0,0,0));dress();heat=0;raise=0}
// a click, E, Space or Escape: first jump to the end of the wheel, then take the tool back
function hurry(){const r=rite;if(!r||r.out)return;if(r.t<RITE.stop-.35){r.t=RITE.stop-.35;r.at=-1}else if(r.t>RITE.burst+.7){r.out=.001;$('#spell').className='';sound('whoosh',.5)}}

// ---------------------------------------------------------------- every frame
// what drifts off an enchanted tool: embers, drips, sparks, snow, wisps, motes, glitter, flames, little stars, moon dust
function auraBit1(k,p,big=1){const {a,b}=CHARMS[k],c=Math.random()<.5?a:b,v=tmp2,s=big;if(k==='blast'||k==='haste')bit(3,p,v.set(rnd(.15,-.15),rnd(.7,.3),rnd(.15,-.15)),rnd(.03,.014)*s,.6,c);else if(k==='loot')bit(4,p,v.set(0,-.1,0),rnd(.05,.03)*s,.5,c,3);else if(k==='storm')bit(2,p,v.set(rnd(1,-1),rnd(1,-1),rnd(1,-1)),rnd(.06,.03)*s,.14,b);else if(k==='frost')bit(Math.random()<.4?2:3,p,v.set(rnd(.1,-.1),-.22,rnd(.1,-.1)),rnd(.03,.014)*s,.9,b);else if(k==='air')bit(3,p,v.set(rnd(.4,-.4),.12,rnd(.4,-.4)),rnd(.024,.012)*s,.8,b);else if(k==='midas')bit(2,p,v.set(0,-.12,0),rnd(.07,.03)*s,.45,b);else bit(2,p,v.set(rnd(.1,-.1),k==='moon'?.2:rnd(.1,-.1),rnd(.1,-.1)),rnd(.06,.025)*s,rnd(1,.5),c)}
let auraT=0;const auraLight={x:0,y:0,z:0,r:2.6,c:0xffffff}
const magicLights=()=>{const l=glows.slice();if(wick.light)l.push(wick.light);if(rite)l.push(rite.light);else if(mode==='play'&&spell(G.magic.on))l.push(auraLight);return l}
function moveMagic(dt){for(let i=todo.length;i--;)if((todo[i].t-=dt)<=0)todo.splice(i,1)[0].f()
 for(let i=fxs.length;i--;){const q=fxs[i];q.t+=dt;const u=q.t/q.life;if(u>=1){fxs.splice(i,1);drop1(q);continue}const w=q.m.material.uniforms.age;if(w&&!q.calm)w.value=u;q.step?.(u,dt)}
 for(let i=glows.length;i--;){const l=glows[i],k=(l.end-U.time.value)/l.life;if(k<=0)glows.splice(i,1);else l.r=l.R*Math.sqrt(k)}
 for(let i=ghosts.length;i--;){const q=ghosts[i];q.t+=dt;q.m.material.uniforms.k.value=q.t<0?0:Math.min(1,q.t*5)*clamp((4-q.t)*1.4,0,1)*(.85+.15*Math.sin(q.t*6));if(q.t>4||q.o.dead){scene.remove(q.m);q.m.material.dispose();ghosts.splice(i,1)}}
 if((heatT-=dt)<0)heat=Math.max(0,heat-dt*1.6);AU.heat.value=heat;moveRite(dt);moveStone(dt)
 const k=G.magic.on;if(mode==='play'&&spell(k)&&grip.visible){const c=CHARMS[k];auraLight.c=hexOf(c.a.map((v,i)=>(v+c.b[i])*.32*(k==='haste'?.35+heat*1.2:1)));headAt(tmp);auraLight.x=tmp.x;auraLight.y=tmp.y;auraLight.z=tmp.z;if((auraT-=dt)<0){auraT=k==='haste'?lerp(.3,.035,heat):k==='storm'?rnd(.3,.05):.11;auraBit1(k,tmp.add(tmp2.set(rnd(.1,-.1),rnd(.06,-.06),rnd(.1,-.1))).clone())}}
 if(wick.her&&!rite)wick.her.arms.forEach((a,s)=>a.rotation.set(Math.sin(U.time.value*1.1+s*1.7)*.05-.04,Math.sin(U.time.value*.7+s)*.05,0))}
function clearMagic(){if(rite)endRite();for(const q of fxs)drop1(q);fxs.length=glows.length=todo.length=0;clearGhosts();stoneBy=null;heat=0}
$('#charms').addEventListener('click',e=>{const b=e.target.closest('[data-charm]');if(!b)return;const k=b.dataset.charm;if(G.magic.have[k])wearCharm(k);else sound('click');drawMagic(k);$('[data-charm="'+k+'"]').focus({preventScroll:true})})
$('#charms').addEventListener('pointerover',e=>{const b=e.target.closest('[data-charm]');if(b&&b.dataset.charm!==shown)drawMagic(b.dataset.charm)})
$('#enchant').onclick=enchant;$('#magic').addEventListener('click',e=>{if(e.target.id==='magic')resume()});addEventListener('pointerdown',()=>{if(mode==='spell')hurry()})
