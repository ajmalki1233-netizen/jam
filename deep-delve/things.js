'use strict'
// unpacks the sculpted models; every model is one mesh with one of three materials
const shapes={},bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const roughMat=thingMaterial(1.25),oreMat=thingMaterial(2.6),handMat=thingMaterial(4.6,true),wearing=new THREE.Vector4,sleeveMat=thingMaterial(4.6,true,wearing)
// twigs and leaves: the pen goes easier on them, or they turn into one black knot (the ink pass reads how much from the alpha)
const softMat=thingMaterial(1.25);softMat.fragmentShader=softMat.fragmentShader.replace('o=vec4(col,1.);','o=vec4(col,.3);')
const handWear=i=>wearing.set(...[[0,0,0,0],[.36,.56,.60,1],[.93,.86,.68,1],[.50,.50,.56,1]][i])
// the unpacker needs a moment at the start: shapes asked for before that are filled in as soon as it is ready
let early=[];const unpacked=f=>early?early.push(f):f(),unpackReady=MeshoptDecoder.ready.then(()=>{const l=early;early=null;l.forEach(f=>f())})
function shape(name){if(!shapes[name]){const g=shapes[name]=new THREE.BufferGeometry;unpacked(()=>unpack(g,name))}return shapes[name]}
function unpack(g,name){const [count,ni,v,t,nf=0,err,tf]=modelData[name],b=new Uint8Array(count*16),i=new Uint16Array(ni+nf),p=new Int16Array(count*3),n=new Int8Array(count*3),c=new Uint8Array(count*4);MeshoptDecoder.decodeVertexBuffer(b,count,16,bytes(v));MeshoptDecoder.decodeIndexBuffer(new Uint8Array(i.buffer,0,ni*2),ni,2,bytes(t));if(nf){MeshoptDecoder.decodeIndexBuffer(new Uint8Array(i.buffer,ni*2),nf,2,bytes(tf));g.light=[ni,nf,err]}g.setDrawRange(0,ni);{const s=new Int16Array(b.buffer);for(let k=0;k<count;k++){p.set(s.subarray(k*8,k*8+3),k*3);for(let j=0;j<3;j++)n[k*3+j]=b[k*16+6+j];for(let j=0;j<4;j++)c[k*4+j]=b[k*16+9+j]}}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3,true));g.setAttribute('tint',new THREE.BufferAttribute(c,4,true));g.setIndex(new THREE.BufferAttribute(i,1))
 let r=0;for(let k=0;k<p.length;k+=3)r=Math.max(r,Math.hypot(p[k],p[k+1],p[k+2]));g.boundingSphere=new THREE.Sphere(new THREE.Vector3,r/4000);modelData[name]=null}
const thing=(name,mat=roughMat)=>new THREE.Mesh(shape(name),mat)

// a trader: body, a head that turns, eyes that look, lids that blink
const NECK={splinter:[0,.53,.045],son:[0,1.53,.02],widow:[0,1.39,.018]},LIDS={splinter:-.3,son:-.62,widow:-.42}
function person(name){const g=new THREE.Group,head=new THREE.Group,eyes=[],lids=[],open=LIDS[name],body=thing(name);g.add(body,head);head.position.set(...NECK[name]);head.add(thing(name+'_head'));for(const s of [-1,1])for(const [k,l] of [['eye',eyes],['lid',lids]]){const m=thing(k);m.scale.setScalar(2.3);m.position.set(s*.034,.084,.08);if(k==='lid')m.rotation.x=open;head.add(m);l.push(m)}const arms=name==='widow'?[-1,1].map(s=>{const a=thing('widow_arm'+(s>0?'L':'R'));a.position.set(s*.222,1.018,.085);g.add(a);return a}):[];return{g,body,arms,head,eyes,lids,open,nod:0,blink:2,yaw:0,pitch:0,at:head.position.y}}
