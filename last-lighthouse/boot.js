'use strict'
// unpacks models.pack.js into what world.js reads, then runs the game's scripts in their order
MeshoptDecoder.ready.then(()=>{
 const raw=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0))
 const open=([nv,ni,W,ev,ei])=>{const S=Math.ceil(W.reduce((a,x)=>a+x)/4)*4,v=new Uint8Array(nv*S),i=new Uint8Array(ni*2)
  MeshoptDecoder.decodeVertexBuffer(v,nv,S,raw(ev));MeshoptDecoder.decodeIndexBuffer(i,ni,2,raw(ei));let at=0
  return[...W.map(w=>{const b=new Uint8Array(nv*w);for(let k=0;k<nv;k++)b.set(v.subarray(k*S+at,k*S+at+w),k*w);at+=w;return b}),i]}
 for(const k in PACK.props)propParts[k]=PACK.props[k].map(([kind,...m])=>[kind,...open(m)])
 for(const {packed,...rest} of PACK.beasts){const [pos,nor,col,limbs,own,index]=open(packed);creatureParts.push({...rest,first:0,pos,nor,col,limbs,own,index})}
 PACK.props=PACK.beasts=null
 for(const t of document.querySelectorAll('script[type="text/boot"]')){const s=document.createElement('script');s.src=t.getAttribute('src');s.async=false;document.body.appendChild(s)}
})
