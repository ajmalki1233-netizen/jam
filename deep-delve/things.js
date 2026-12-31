'use strict'
// unpacks the sculpted models; every model is one mesh with one of three materials
const shapes={},bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
const roughMat=thingMaterial(1.25),oreMat=thingMaterial(2.6),handMat=thingMaterial(4.6,true),wearing=new THREE.Vector4,sleeveMat=thingMaterial(4.6,true,wearing)
const handWear=i=>wearing.set(...[[0,0,0,0],[.36,.56,.60,1],[.93,.86,.68,1],[.50,.50,.56,1]][i])
function shape(name){if(shapes[name])return shapes[name];const [v,n,c,i]=modelData[name].map(bytes),g=new THREE.BufferGeometry,p=new Int16Array(v);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(n),3,true));g.setAttribute('tint',new THREE.BufferAttribute(new Uint8Array(c),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(i),1))
 let r=0;for(let k=0;k<p.length;k+=3)r=Math.max(r,Math.hypot(p[k],p[k+1],p[k+2]));g.boundingSphere=new THREE.Sphere(new THREE.Vector3,r/4000);modelData[name]=null;return shapes[name]=g}
const thing=(name,mat=roughMat)=>new THREE.Mesh(shape(name),mat)
