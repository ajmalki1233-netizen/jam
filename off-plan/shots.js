'use strict'
// What a bullet meets. Bodies and eyes are stopped by plain boxes (bank.js, cast), and there is a lot of air in the box of a stool or a plant. A shot asks the thing itself, triangle by triangle. Loaded after bank.js
const shotM=new THREE.Matrix4,shotRay=new THREE.Ray,shotA=V(),shotB=V(),shotC=V(),shotP=V()
// the nearest triangle of a shape that stands at m: how far along the line, and the way it faces
function meshHit(g,m,o,d,best){const P=g.attributes.position,k=P.array instanceof Int16Array?1/4000:1,ix=g.index?.array,n=ix?ix.length:P.count;shotM.copy(m).invert();shotRay.origin.copy(o).applyMatrix4(shotM);shotRay.direction.copy(d).transformDirection(shotM);if(g.boundingSphere&&shotRay.distanceSqToPoint(g.boundingSphere.center)>(g.boundingSphere.radius*(1+.02)+.02)**2)return null;let hit=null
 const at=(v,i)=>v.set(P.array[i*3]*k,P.array[i*3+1]*k,P.array[i*3+2]*k);for(let i=0;i<n;i+=3){at(shotA,ix?ix[i]:i);at(shotB,ix?ix[i+1]:i+1);at(shotC,ix?ix[i+2]:i+2);if(!shotRay.intersectTriangle(shotA,shotB,shotC,false,shotP))continue;const t=shotP.applyMatrix4(m).sub(o).dot(d);if(t<best&&t>0){best=t;const w=shotB.sub(shotA).cross(shotC.sub(shotA)).transformDirection(m);if(w.dot(d)>0)w.negate();hit={d:t,n:w.clone()}}}return hit}
function groupHit(o3,o,d,best){let hit=null;o3.updateWorldMatrix(true,true);o3.traverseVisible(m=>{if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh)return;const h=meshHit(m.geometry,m.matrixWorld,o,d,hit?hit.d:best);if(h)hit=h});return hit}
// a window in a wall: the box of the wall knows nothing of it
const inPane=p=>PLAN.windows.find(w=>p.y>w.y0+.03&&p.y<w.y1-.03&&(w.flat?Math.abs(p.z-w.z)<.45&&Math.abs(p.x-w.x)<w.w/2-.03:Math.abs(p.x-w.x)<.45&&Math.abs(p.z-w.z)<w.w/2-.03))
// one line of fire. Glass does not stop it, nor do railings. panes: a list that gets the places where it went through a window
function shotCast(o,d,max,panes){const skip=new Set;let best=null,far=max;for(let n=0;n<40;n++){const c=cast(o,d,far,false,true,skip),w=c.what;if(!c.n)return best||c;if(w&&w.wall){shotP.copy(o).addScaledVector(d,c.d);if(!inPane(shotP))return c;panes?.push([shotP.clone(),c.n]);skip.add(w);continue}if(!w||!(w.thing||w.rail||w.solid))return c
  skip.add(w);if(w.rail)continue;const t=w.thing,h=t?meshHit(shape(t.n),t.M,o,d,far):groupHit(w.solid,o,d,far);if(h){best={d:h.d,n:h.n,what:w};far=h.d}}return best||cast(o,d,far,false,true)}
