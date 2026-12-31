'use strict'
// unpacks the sculpted models; every model is one mesh with one of three materials
const shapes={},bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
const roughMat=thingMaterial(1.25),oreMat=thingMaterial(2.6),handMat=thingMaterial(4.6,true),wearing=new THREE.Vector4,sleeveMat=thingMaterial(4.6,true,wearing)
// twigs and leaves: the pen goes easier on them, or they turn into one black knot (the ink pass reads how much from the alpha)
const softMat=thingMaterial(1.25);softMat.fragmentShader=softMat.fragmentShader.replace('o=vec4(col,1.);','o=vec4(col,.3);')
const handWear=i=>wearing.set(...[[0,0,0,0],[.36,.56,.60,1],[.93,.86,.68,1],[.50,.50,.56,1]][i])
function shape(name){if(shapes[name])return shapes[name];const [v,n,c,i]=modelData[name].map(bytes),g=new THREE.BufferGeometry,p=new Int16Array(v);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(n),3,true));g.setAttribute('tint',new THREE.BufferAttribute(new Uint8Array(c),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(i),1))
 let r=0;for(let k=0;k<p.length;k+=3)r=Math.max(r,Math.hypot(p[k],p[k+1],p[k+2]));g.boundingSphere=new THREE.Sphere(new THREE.Vector3,r/4000);modelData[name]=null;return shapes[name]=g}
const thing=(name,mat=roughMat)=>new THREE.Mesh(shape(name),mat)

// a trader: body, a head that turns, eyes that look, lids that blink
const NECK={splinter:[0,.53,.045],son:[0,1.53,.02],widow:[0,1.39,.018]},LIDS={splinter:-.3,son:-.62,widow:-.42}
function person(name){const g=new THREE.Group,head=new THREE.Group,eyes=[],lids=[],open=LIDS[name],body=thing(name);g.add(body,head);head.position.set(...NECK[name]);head.add(thing(name+'_head'));for(const s of [-1,1])for(const [k,l] of [['eye',eyes],['lid',lids]]){const m=thing(k);m.scale.setScalar(2.3);m.position.set(s*.034,.084,.08);if(k==='lid')m.rotation.x=open;head.add(m);l.push(m)}const arms=name==='widow'?[-1,1].map(s=>{const a=thing('widow_arm'+(s>0?'L':'R'));a.position.set(s*.222,1.018,.085);g.add(a);return a}):[];return{g,body,arms,head,eyes,lids,open,nod:0,blink:2,yaw:0,pitch:0,at:head.position.y}}
