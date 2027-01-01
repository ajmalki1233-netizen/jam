'use strict'
// Focus (Tab): what you can rob, where you must not be, and whatever intel you paid for, seen through the walls.
// Drawn over the finished picture in a pass of its own (draw() in ink.js), so the ink shaders and the weak card stay as they were.
const FOCUSINK={loot:'#86c46a',staff:'#a578bd',cams:'#e8502c',rounds:'#f2ae1d',keys:'#ec8fa6',ways:'#62b7bd'}
const FOCUSNAME={loot:'You can rob it',staff:'Trouble if caught',cams:'Cameras',rounds:'Guards',keys:'Keys, phones, power',ways:'Other ways in'}
const focus={on:false,k:0,floor:-1,t:0,scene:new THREE.Scene,mats:{},guards:[]},focusChip=document.querySelector('#focus')
const focusMat=(ink,a)=>focus.mats[ink+a]||(focus.mats[ink+a]=Object.assign(new THREE.MeshBasicMaterial({color:new THREE.Color().setStyle(FOCUSINK[ink],THREE.LinearSRGBColorSpace),transparent:true,opacity:0,depthTest:false,depthWrite:false,side:THREE.DoubleSide,fog:false}),{base:a}))
// ---- a thing is marked by a card of the print that always faces you: round corners, an inked edge a little uneven, dots inside. Smooth from every side
const markMat=ink=>focus.mats['mark'+ink]||(focus.mats['mark'+ink]=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{ink:{value:new THREE.Color().setStyle(FOCUSINK[ink],THREE.LinearSRGBColorSpace)},a:{value:0}},
 vertexShader:'attribute vec2 corner;attribute vec3 ext;varying vec2 v,s;void main(){vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);s=vec2(dot(abs(r),ext),dot(abs(u),ext))+.07;v=corner*s;gl_Position=projectionMatrix*viewMatrix*vec4((modelMatrix*vec4(position,1.)).xyz+r*v.x+u*v.y,1.);}',
 fragmentShader:'uniform vec3 ink;uniform float a;varying vec2 v,s;void main(){float R=min(.2,min(s.x,s.y)*.8),px=max(fwidth(v.x),fwidth(v.y));vec2 q=abs(v)-s+R;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-R+sin(v.x*11.+v.y*4.)*sin(v.y*9.-v.x*3.)*.008;float out_=1.-smoothstep(2.*px,3.*px,d),in_=1.-smoothstep(-px,0.,d),edge=in_*smoothstep(-4.5*px,-3.5*px,d);float dots=1.-smoothstep(.24,.36,length(fract(mat2(.7,-.7,.7,.7)*gl_FragCoord.xy/7.)-.5));vec3 c=mix(vec3(.078,.09,.102),ink,in_);float al=max(max(edge,(out_-in_)*.85),in_*(.07+dots*.34*(1.-smoothstep(-s.y,s.y*.7,v.y))));if(al*a<.01)discard;gl_FragColor=vec4(c,al*a);}'}))
function shapes_(){const bins={};const bin=(ink,a)=>bins[ink+a]||(bins[ink+a]={ink,a,v:[],ix:[]})
 const marks={}
 const tri=(b,...p)=>{const n=b.v.length/3;for(const q of p)b.v.push(...q);b.ix.push(n,n+1,n+2)}
 const line=(b,a,c,y,w)=>{const dx=c[0]-a[0],dz=c[1]-a[1],d=Math.hypot(dx,dz);if(!d)return;const u=-dz/d*w/2,v=dx/d*w/2,p=(q,s)=>[q[0]+u*s,y+rise(...q),q[1]+v*s];tri(b,p(a,1),p(a,-1),p(c,1));tri(b,p(c,1),p(a,-1),p(c,-1))}
 const box=(ink,x0,y0,z0,x1,y1,z1)=>{const b=marks[ink]||(marks[ink]={p:[],c:[],e:[],ix:[]}),n=b.p.length/3;for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){b.p.push((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.c.push(i,j);b.e.push((x1-x0)/2,(y1-y0)/2,(z1-z0)/2)}b.ix.push(n,n+1,n+2,n+2,n+1,n+3)}
 const dot=(b,x,z,y,r)=>{const h=y+rise(x,z);for(let i=0;i<10;i++){const p=a=>[x+Math.cos(a*.6283)*r,h,z+Math.sin(a*.6283)*r];tri(b,[x,h,z],p(i),p(i+1))}}
 const meshes=()=>Object.values(bins).map(b=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(b.v,3));g.setIndex(b.ix);const m=new THREE.Mesh(g,focusMat(b.ink,b.a));m.frustumCulled=false;m.renderOrder=Object.keys(FOCUSINK).indexOf(b.ink===('staff')?'loot':b.ink);if(b.ink==='staff')m.renderOrder=-1;return m}).concat(Object.entries(marks).map(([ink,b])=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('corner',new THREE.Float32BufferAttribute(b.c,2));g.setAttribute('ext',new THREE.Float32BufferAttribute(b.e,3));g.setIndex(b.ix);const m=new THREE.Mesh(g,markMat(ink));m.frustumCulled=false;m.renderOrder=9;return m}))
 return{bin,box,line,tri,dot,meshes}}
const camArea={} // what a camera can sweep never changes
function buildFocus(){focus.scene.traverse(o=>o.geometry?.dispose());focus.scene.clear();focus.guards.length=0
 const f=focus.floor=floorOf(thief.at.x,thief.at.z),here=(x,z)=>floorOf(x,z)===f,{bin,box,line,tri,dot,meshes}=shapes_(),has=save.intel
 for(const [,x0,z0,x1,z1] of troubleRects()){if(!here((x0+x1)/2,(z0+z1)/2))continue;const p=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],q=p.map(([x,z])=>[x,.03+rise(x,z),z]),b=bin('staff',.09);tri(b,q[0],q[1],q[2]);tri(b,q[0],q[2],q[3]);p.forEach((a,i)=>line(bin('staff',.45),a,p[(i+1)%4],.04,.07))}
 const loot=(b,y0,y1)=>{if(here((b.x0+b.x1)/2,(b.z0+b.z1)/2)){const y=rise((b.x0+b.x1)/2,(b.z0+b.z1)/2);box('loot',b.x0,y+y0,b.z0,b.x1,y+y1,b.z1)}},stood=t=>{const b=boxOf(t.n,t.x,t.z,t.q);loot(b,.02,Math.min(b.h,2.4))}
 for(const t of TILLS)if(t.left)loot({x0:t.at.x-.3,x1:t.at.x+.3,z0:t.at.z-.3,z1:t.at.z+.3},t.at.y,t.at.y+.35)
 for(const s of SAFES)if(!s.done||s.item)stood(s.t)
 for(const s of FRAMES)if(!s.gone){const u=Math.round(s.q)%2?[.08,.42]:[.42,.08];loot({x0:s.at.x-u[0],x1:s.at.x+u[0],z0:s.at.z-u[1],z1:s.at.z+u[1]},s.at.y-.32,s.at.y+.32)}
 for(const p of PILES)if(p.left>0&&p.mesh!==NOMESH)stood(p)
 for(const s of SCORES)stood(s.t)
 for(const c of TRAYS)if(!c.items||c.items.length)stood(c.t)
 for(const q of LIFTS)if(!q.took)loot(q.b,.02,Math.min(q.b.h,2.4))
 {const [x,z]=PLAN.goal;loot({x0:x-.09,x1:x+.09,z0:z-.09,z1:z+.09},0,3.2)}
 if(has.cams&&!heist.camsOff)PLAN.cameras.forEach(([x,z,q],i)=>{const c=CAMS[i];if(!here(x,z)||!c.on||c.dark>heist.t)return;const y=rise(c.x,c.z);box('cams',c.x-.2,y+c.y-.18,c.z-.2,c.x+.2,y+c.y+.18,c.z+.2);const a=camArea[i]||(camArea[i]=camFan([x,z,q],CAMFAR)),on=(p,h)=>[p[0],h+rise(...p),p[1]];for(let k=1;k<a.length-1;k++){tri(bin('cams',.13),on(a[0],.06),on(a[k],.06),on(a[k+1],.06));line(bin('cams',.95),a[k],a[k+1],.07,.08)}line(bin('cams',.95),a[0],a[1],.07,.08);line(bin('cams',.95),a[a.length-2],a[a.length-1],.07,.08);
  // and the sight from the lens down to the far corners
  for(const p of [a[1],a[a.length-2]])tri(bin('cams',.13),[c.x,y+c.y,c.z],on(p,.06),on(a[0],.06))})
 if(has.rounds){for(const [k,o] of roster(BANK.night))if(k==='guard'){const w=walkOf(o);for(let i=1;i<w.length;i++)if(here(...w[i])&&!leap(w[i-1],w[i])&&i%3<1)dot(bin('rounds',.75),...w[i],.09,.085)}
  for(const g of folks)if(g.kind==='guard'){const l=shapes_();l.box('rounds',-.28,0,-.28,.28,1.82,.28);const group=new THREE.Group;group.add(...l.meshes());focus.scene.add(group);focus.guards.push([g,group])}}
 if(has.keys){const at=(x,y,z,r=.22)=>{if(here(x,z))box('keys',x-r,y+rise(x,z)-r,z-r,x+r,y+rise(x,z)+r,z+r)};for(const s of FUSES)at(s.x+s.n.x*.1,1.42,s.z+s.n.z*.1,.3);for(const [,x,z] of MAP.marks.keys)at(x,1,z);if(KEYSPOT.g?.visible)at(KEYSPOT.at.x,KEYSPOT.at.y,KEYSPOT.at.z)
  for(const g of folks)if(g.keys&&!g.taken){const l=shapes_();l.box('keys',-.14,2.05,-.14,.14,2.33,.14);const group=new THREE.Group;group.add(...l.meshes());focus.scene.add(group);focus.guards.push([g,group])}}
 for(const e in ENTRY)if(e!=='front'&&mayEnter(e)){const [x,z]=ENTRY[e].start;if(here(x,z))box('ways',x-.55,.02,z-.55,x+.55,2.3,z+.55,.035)}
 focus.scene.add(...meshes());focus.made=heist.t}
function focusCard(){const live=heist.on!==false&&mode==='heist';focusChip.hidden=!live;if(!live)return
 const list=focus.on?['loot','staff',...['cams','rounds','keys'].filter(k=>save.intel[k]),...(Object.keys(ENTRY).some(e=>e!=='front'&&mayEnter(e))?['ways']:[])]:[]
 focusChip.replaceChildren(...[['Tab',focus.on?'Focus off':'Focus'],...list.map(k=>[k,FOCUSNAME[k]])].map(([k,t])=>{const p=document.createElement('p'),i=document.createElement(k==='Tab'?'kbd':'i');if(k==='Tab')i.textContent=k;else i.style.background=FOCUSINK[k];p.append(i,t);return p}))}
function focusToggle(){focus.on=!focus.on;if(focus.on)buildFocus();focusCard();sfx('paper')}
function focusFrame(dt){const live=mode==='heist'&&!heist.over&&!thief.dead
 if(focus.was!==live){focus.was=live;if(!live)focus.on=false,focus.k=0;focusCard()}
 focus.k=near(focus.k,focus.on?1:0,12,dt);if(focus.k<.02&&!focus.on)focus.k=0;printMat.uniforms.focus.value=focus.k;if(!focus.k)return
 // taken things and dead cameras drop out; a new floor has its own picture
 if(focus.on&&(floorOf(thief.at.x,thief.at.z)!==focus.floor||heist.t-focus.made>1))buildFocus()
 focus.t+=dt;const beat=.5+.5*Math.sin(focus.t*4.2);for(const m of Object.values(focus.mats))if(m.uniforms)m.uniforms.a.value=focus.k*(.84+.16*beat);else m.opacity=m.base*focus.k*(m.base>.5?.78+.22*beat:.75+.5*beat)
 for(const [g,group] of focus.guards){group.visible=!g.gone&&!g.hid&&awake(g)&&!(g.taken&&g.kind!=='guard')&&floorOf(g.at.x,g.at.z)===focus.floor;group.position.set(g.at.x,g.at.y||rise(g.at.x,g.at.z),g.at.z)}}
// the one small program the overlay needs is made now, not at the first press
{const l=shapes_();l.box('loot',0,0,0,.01,.01,.01);const m=[new THREE.Mesh(new THREE.BoxGeometry(.01,.01,.01),focusMat('loot',.95)),...l.meshes()];focus.scene.add(...m);renderer.compile(focus.scene,camera);focus.scene.remove(...m);for(const o of m)o.geometry.dispose()}
