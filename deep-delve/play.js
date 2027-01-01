'use strict'
// what the player sees and presses: gauges, belt, catalogue, menus, keys. Then the start.
document.documentElement.style.setProperty('--icons','url('+art.icons+')');document.documentElement.style.setProperty('--needle','url('+art.needle+')');document.documentElement.style.setProperty('--paper','url('+art.paper+')');document.documentElement.style.setProperty('--mark','url('+art.mark+')');document.documentElement.style.setProperty('--glove','url('+art.glove+') 11 3, pointer');document.documentElement.style.setProperty('--bag','url('+art.bag+')');document.documentElement.style.setProperty('--note','url('+art.note+')');document.documentElement.style.setProperty('--arrow','url('+art.arrow+')');document.documentElement.style.setProperty('--sigils','url('+art.sigils+')');$('#logo').src=art.title
const setText=(e,t)=>{if(e.textContent!==t)e.textContent=t},cashText=n=>'$'+Math.round(n).toLocaleString('en-US')
function setMode(m){mode=m;for(const k of ['title','play','pause','shop','sell','sign','bag','page','magic','spell'])document.body.classList.toggle(k,k===m);if(m!=='play'){holding=false;for(const k in keys)keys[k]=false;if(document.pointerLockElement)document.exitPointerLock()}}
let sayT=0
function say(t){setText($('#say'),t);$('#say').classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>$('#say').classList.remove('on'),2200+t.length*45)}
function tell(id,t){if(G.told[id])return;G.told[id]=1;say(t)}
function float(t){const s=document.createElement('span');s.textContent=t;$('#floats').append(s);setTimeout(()=>s.remove(),1100);return s}
// the mark in the middle: opens on a blow, turns gold on ore and into a red cross on rock that is too hard
function reticle(k){const e=$('#dot');if(k==='kick'){e.classList.remove('kick');void e.offsetWidth;e.classList.add('kick')}else if(e.dataset.k!==k)e.dataset.k=k}
// every click cracks: short ink strokes and stone chips fly off the finger or the mark, and the glove presses down
{const c=document.createElement('canvas'),g=c.getContext('2d'),N=160;c.width=N*5;c.height=N*3;g.lineJoin='round';const j=(i,k)=>Math.abs(Math.sin(i*12.9898+k*78.233)*43758.5453)%1
 for(let row=0;row<3;row++)for(let f=0;f<5;f++){g.save();g.translate(N*(f+.5),N*(row+.5));g.fillStyle=['#fff0cb','#ffc23d','#e2492f'][row];g.strokeStyle='#241511';const go=[.4,.85,1,1,1][f],tail=[0,.05,.35,.66,.88][f],thick=[8,8,7,5,2.5][f]
  for(let i=0;i<9;i++){const a=i/9*6.283+j(i,1)*.34,far=(i%2?48:68)+j(i,2)*8,r1=lerp(16,far,go),r0=lerp(13,far-3,tail),w=thick*(.75+j(i,3)*.5),x=Math.cos(a),y=Math.sin(a),m=lerp(r0,r1,.7),b=(j(i,4)-.5)*5;g.beginPath();g.moveTo(x*r0,y*r0);g.quadraticCurveTo(x*m-y*(w+b),y*m+x*(w+b),x*r1,y*r1);g.quadraticCurveTo(x*m+y*(w-b),y*m-x*(w-b),x*r0,y*r0);g.lineWidth=5;g.stroke();g.fill()}
  if(f)for(let i=0;i<4;i++){const a=i*1.6+.5+j(i,5),r=22+go*(26+j(i,6)*18),s=(6-f)*(.9+j(i,7)*.5);g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r+f*f*1.3);g.rotate(f*.9+i);g.beginPath();g.moveTo(-s,-s*.5);g.lineTo(s*.3,-s);g.lineTo(s,s*.3);g.lineTo(-s*.4,s*.8);g.closePath();g.lineWidth=4;g.stroke();g.fill();g.restore()}
  g.restore()}
 document.documentElement.style.setProperty('--pop','url('+c.toDataURL()+')')}
function pop(x,y,row=0,k=1){const e=document.createElement('i');e.className='pop';e.style.cssText='left:'+x+'px;top:'+y+'px;--row:'+row+';scale:'+k+';rotate:'+rnd(360)+'deg';document.body.append(e);setTimeout(()=>e.remove(),270)}
// tapping fast stays quiet: only the first click after a pause gets the full crack
{const img=new Image,root=document.documentElement.style;let down='',tapped=-1e4;img.onload=()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=46;g.translate(11,3);g.rotate(-.24);g.scale(.94,.8);g.drawImage(img,-11,-3);down='url('+c.toDataURL()+') 11 3, pointer'};img.src=art.glove;const up='url('+art.glove+') 11 3, pointer'
 addEventListener('pointerdown',e=>{const calm=e.timeStamp-tapped>900;tapped=e.timeStamp;if(mode==='play'){const k=$('#dot').dataset.k;$('#dot').classList.add('held');if(calm)pop(innerWidth/2,innerHeight/2,k==='ore'?1:k==='no'?2:0,.55);return}if(down)root.setProperty('--glove',down);const b=e.target.closest('button,input');pop(e.clientX,e.clientY,b&&!b.matches('.poor,.done')?1:0,calm?b?.9:.6:.4)},true)
 for(const t of ['pointerup','pointercancel','blur'])addEventListener(t,()=>{$('#dot').classList.remove('held');setTimeout(()=>root.setProperty('--glove',up),70)})}
let rayKick=0
function bump(id){if(id==='ray'){rayKick=1;return}const e=$('#'+id);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
// small pictures of the real models, inked like the icons
const pics={}
function picture(name){if(pics[name])return pics[name];const N=160,rt=new THREE.WebGLRenderTarget(N,N),s=new THREE.Scene,m=thing(name,ORE[name]?oreSkin(name):roughMat),box=new THREE.Box3,T=TOOLS.find(t=>t.model===name);s.add(m);if(T?.bit){const b=thing(T.bit);b.position.y={bit5:.3,bit6:.33,bore:.27,cone:.265}[T.bit];s.add(b)}
 for(const q of s.children){const p=q.geometry.attributes.position;for(let i=0;i<p.count;i+=3)box.expandByPoint(tmp.set(p.getX(i),p.getY(i),p.getZ(i)).multiplyScalar(1/4000).add(q.position))}
 const c=box.getCenter(new V3),R=box.getSize(tmp).length()*.52;s.position.set(0,-200,0);const cam=new THREE.OrthographicCamera(-R,R,R,-R,.01,20);cam.position.set(R*2,R*1.2-200,R*2.4);if(T)cam.up.set(-.6,1,.3);cam.lookAt(0,-200,0);for(const q of s.children)q.position.sub(c);s.updateMatrixWorld()
 const keep=[U.lamp.value.clone(),U.lampDir.value.clone(),U.lampReach.value,U.lampOn.value];U.lamp.value.copy(cam.position).add(tmp.set(-1,1.5,0));U.lampDir.value.set(0,-200,0).sub(U.lamp.value).normalize();U.lampReach.value=22;U.lampOn.value=1.15
 renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(s,cam);const px=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(rt,0,0,N,N,px);renderer.setRenderTarget(null);renderer.setClearColor(0x07050a,1);rt.dispose();U.lamp.value.copy(keep[0]);U.lampDir.value.copy(keep[1]);U.lampReach.value=keep[2];U.lampOn.value=keep[3]
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c},a=mk(),im=new ImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);a.getContext('2d').putImageData(im,0,0);const k=mk(),g=k.getContext('2d');for(let i=0;i<14;i++)g.drawImage(a,Math.cos(i*.45)*3.2,Math.sin(i*.45)*3.2);g.globalCompositeOperation='source-in';g.fillStyle='#1c100e';g.fillRect(0,0,N,N);g.globalCompositeOperation='source-over';g.drawImage(a,0,0);return pics[name]=k.toDataURL()}

// ---- gauges
let beltKey='',promptT=''
function hud(){const o=BELT[held]==='tool'&&aimOre(3),T=TOOLS[G.tool];if(BELT[held]==='tool'){const t=strike(camera.position,dir,3),y=camera.position.y+dir.y*t;reticle(o&&(t<0||o[1]<t+.35)?ORE[o[0].kind].need>T.power?'no':'ore':t>0&&T.power<rockAt(y)?'no':t>0?'near':'')}else reticle(spade()&&plan?.ok?'near':'');setText($('#money'),cashText(G.money-(sale?.due||0)));setText($('#load'),G.load.length+'/'+GEAR.sack.value[G.sack]);marks();setText($('#feet'),Math.round(depthOf(me.p.y)*FEET)+' FT')
 const a=G.air/GEAR.tank.value[G.tank];$('#air').style.setProperty('--a',(-104+208*a+(a<.22?rnd(3,-3):0)).toFixed(1)+'deg');$('#air').classList.toggle('low',a<.22)
 rayKick*=.86;const nearRay=U.zoneKind.value.some((k,i)=>k===3&&tmp.set(U.zone.value[i].x,U.zone.value[i].y,U.zone.value[i].z).distanceTo(me.p)<U.zone.value[i].w*2.6);$('#ray').classList.toggle('off',!nearRay);if(nearRay)$('#ray').style.setProperty('--a',(-78+rayKick*(me.zone===3?130:45)+rnd(4,-4)).toFixed(1)+'deg')
 const h=me.zone===1?.06:me.zone===2?.97:.38;$('#heat').classList.toggle('off',me.zone!==1&&me.zone!==2);$('#heat').style.setProperty('--h',h)
 $('#wear').classList.toggle('off',!G.suit);if(G.suit)$('#wear i').style.setProperty('--i',SUITS[G.suit].icon)
 $('#hex').classList.toggle('off',!G.hex);if(G.hex){setText($('#hex b'),G.hex>1?G.hex:'');const i=$('#hex img');if(!i.src)i.src=picture('hagstone')};const key=held+'|'+G.tool+G.magic.on+JSON.stringify(G.stock);if(key!==beltKey){beltKey=key;$('#belt').innerHTML=BELT.map((t,i)=>'<div class="'+(i===held?'on ':'')+(i&&!G.stock[t]?'none':'')+'">'+(i?'<i class="pic" style="--i:'+STOCK[t].icon+'"></i><b>'+(G.stock[t]||'')+'</b>':'<img src="'+picture(TOOLS[G.tool].model)+'">'+(G.magic.on?sigil(G.magic.on):''))+'<small>'+(i+1)+'</small></div>').join('')}
 const p=sale?'':near2?'E  sell ore':near?near.camp?'E  shop':'E  shop and sell':touch?'E  '+touch.text:near3?'E  Widow Wick’s table':plan&&!plan.ok?plan.why:'';if(p!==promptT){promptT=p;$('#prompt').textContent=p}}

// ---- the pack: everything you carry, laid out
function openBag(){setMode('bag');sound('plant',.5,1.4);const n=G.load.length,all=G.load.reduce((s,o)=>s+o.w,0),kinds=Object.keys(ORE).map(k=>[k,G.load.filter(o=>o.k===k)]).filter(([,l])=>l.length).sort((a,b)=>b[1].length*ORE[b[0]].worth-a[1].length*ORE[a[0]].worth),T=TOOLS[G.tool]
 $('#haul').innerHTML=(G.hex?'<div><img src="'+picture('hagstone')+'"><b>'+G.hex+'</b><span>Hagstone<em>take it up</em></span></div>':'')+kinds.map(([k,l])=>'<div><img src="'+picture(k)+'"><b>'+l.length+'</b><span>'+ORE[k].name+'<em>'+cashText(l.reduce((s,o)=>s+o.w,0))+'</em></span></div>').join('')||(G.hex?'':'<p>Nothing in here yet but crumbs.</p>')
 $('#count').textContent=n+' of '+GEAR.sack.value[G.sack]+' pieces';$('#worth').textContent=n?'Worth '+cashText(all):''
 const it=(p,a,b)=>'<div>'+p+'<span>'+a+'<em>'+b+'</em></span></div>',lv=k=>GEAR[k].name+(G[k]?' '+(G[k]+1):'')
 $('#gear').innerHTML=it('<img src="'+picture(T.model)+'">',T.name,G.magic.on?CHARMS[G.magic.on].name+(G.magic.have[G.magic.on]>1?' II':''):'cuts rock '+(G.tool+1)+' of 8')+it(icon(7),lv('tank'),Math.ceil(G.air)+' of '+GEAR.tank.value[G.tank]+' seconds')+it(icon(13),lv('lamp'),GEAR.lamp.value[G.lamp]+' m of light')+it(icon(12),lv('boots'),GEAR.boots.value[G.boots]+' m a second')+(G.jet?it(icon(16),lv('jet').replace(/ \d$/,m=>G.jet>1?' '+G.jet:''),GEAR.jet.value[G.jet]+' s of lift'):'')+(G.seek?it(icon(17),lv('seek').replace(/ \d$/,m=>G.seek>1?' '+G.seek:''),'feels ore '+GEAR.seek.value[G.seek]+' m away'):'')
 $('#stuff').innerHTML=Object.entries(STOCK).map(([k,s])=>it(icon(s.icon),s.name,G.stock[k]||'none').replace('<div>','<div'+(G.stock[k]?'':' class="none"')+'>')).join('')
 $('#suits').innerHTML=SUITS.map((s,i)=>s&&G.suits[i]?'<button data-suit="'+i+'" class="'+(G.suit===i?'on':'')+'">'+icon(s.icon)+'<em>'+(G.suit===i?'Wearing it':'Put it on')+'</em></button>':'').join('')||'<p>No suits yet.</p>'}
$('#bag').addEventListener('click',e=>{const b=e.target.closest('[data-suit]');if(b){const i=+b.dataset.suit;wear(G.suit===i?0:i);openBag()}else if(e.target.id==='bag')resume()});$('#close').onclick=()=>resume();$('#took').onclick=()=>resume()

// ---- the catalogue
function openShop(){if(!near)return;setMode('shop');sound('click');drawShop();save()}
// ---- the chute: drop in what you want to sell, then pull the lever. Until then it is still yours
const paid=l=>Math.round(l.reduce((s,o)=>s+o.w,0)*(1+(has(1)?.08:0)+(has(8)?.25:0))),inChute=new Set
function openChute(){if(!near2)return;inChute.clear();setMode('sell');sound('click');drawChute()}
function pieces(list,none){return Object.keys(ORE).map(k=>[k,list.filter(o=>o.k===k)]).filter(([,l])=>l.length).sort((a,b)=>paid(b[1])-paid(a[1])).map(([k,l])=>'<button data-ore="'+k+'"><img src="'+picture(k)+'" alt=""><b>'+l.length+'</b>'+ORE[k].name+'<em>'+cashText(paid(l))+'</em></button>').join('')||'<p>'+none+'</p>'}
function drawChute(){const inn=[...inChute],out=G.load.filter(o=>!inChute.has(o));$('#ore').innerHTML=pieces(out,G.load.length?'All of it is in the chute.':'Your sack is empty.');$('#bin').innerHTML=pieces(inn,'Nothing in it yet.');$('#all').hidden=!out.length;$('#pull').hidden=!inn.length;$('#pull').textContent='Sell for '+cashText(paid(inn))}
function drop(k,back,one){const l=G.load.filter(o=>(!k||o.k===k)&&inChute.has(o)===back);for(const o of one?l.slice(0,1):l)back?inChute.delete(o):inChute.add(o);sound(back?'pickup':'rubble',.6,rnd(1.1,.9));drawChute()}
function sell(){const list=[...inChute],got=paid(list),n=list.length;if(!n)return;G.money+=got;tally('sold',got);G.load=G.load.filter(o=>!inChute.has(o));inChute.clear();save();pour(list,got,near2);resume()}
// ---- the sale: the ores fly out of the sack, circle down the hopper into each other and pay out in coins. The money is already saved; only the counter waits
let sale=null
function endSale(){for(const q of sale?.bits||[])scene.remove(q.m);sale=null}
function pour(list,got,at){endSale();const camp=at.camp,x=camp?chute.x:at.x,z=camp?chute.z:at.z,turn=camp?chute.turn:at.turn,y=camp?core.height(x,z)-.03:at.y,n=Math.min(16,list.length),bits=[]
 for(let i=0;i<n;i++){const o=list[i*list.length/n|0],m=thing(o.k,oreMat);m.visible=false;scene.add(m);bits.push({m,t:-i*Math.min(.1,1.2/n),a:rnd(6.28),spin:rnd(9,4),size:rnd(.62,.48),end:[rnd(.2,-.2),rnd(.42,.36),-1.16+rnd(.2,-.2)]})}
 sale={camp,x,y,z,C:Math.cos(turn),S:Math.sin(turn),bits,n,got,due:got,t:0,shake:0,paid:false,hopper:camp?chute.m:null}
 // look into the hopper, unless the player moves the mouse
 const to=saleSpot(camp?0:.55,camp?.9:1,.1,tmp),d=Math.hypot(to.x-camera.position.x,to.z-camera.position.z);sale.yaw=Math.atan2(camera.position.x-to.x,camera.position.z-to.z);sale.pitch=Math.atan2(to.y-camera.position.y,d);sound('plant',.7,.8);sound('rubble',.6,.8)}
const saleSpot=(a,h,b,v)=>v.set(sale.x+a*sale.C+b*sale.S,sale.y+h,sale.z-a*sale.S+b*sale.C)
const FLY=.5,WHIRL=.8,SLIDE=.42
function moveSale(dt){const s=sale;if(!s)return;s.t+=dt;if(s.t<.45&&mode==='play'&&!turned.x&&!turned.y){const k=1-Math.exp(-dt*11);me.yaw+=wrap(s.yaw-me.yaw)*k;me.pitch+=(s.pitch-me.pitch)*k}
 for(const q of s.bits){q.t+=dt;if(q.t<0||q.done)continue;const m=q.m,p=m.position;m.visible=true;let k=q.size;m.rotation.x+=dt*q.spin;m.rotation.z+=dt*q.spin*.7
  if(q.coin){const u=q.t/.55;if(u>=1){q.done=true;scene.remove(m);sound('sell',.22,1+q.i*.06);if(!q.i)bump('purse');continue}saleSpot(q.from[0],q.from[1],q.from[2],p).lerp(tmp2.set(0,-.35,-.35).applyQuaternion(camera.quaternion).add(camera.position),u*u);p.y+=Math.sin(u*Math.PI)*.55;m.scale.setScalar(.75);continue}
  const ell=(r,u,v)=>{const X=Math.cos(q.a+u*11)*r,Z=Math.sin(q.a+u*11)*r;return s.camp?saleSpot(X*.34,1.1-.5*(1-r)-Z*.24*.353,.06-.17*(1-r)+Z*.24,v):saleSpot(.55+X*.3,1.06-.3*(1-r),.15+Z*.05,v)}
  if(q.t<FLY){const u=q.t/FLY;if(!q.from)q.from=tmp2.set(.28,-.42,-.55).applyQuaternion(camera.quaternion).add(camera.position).clone();ell(1,0,p).lerp(q.from,1-u);p.y+=Math.sin(u*Math.PI)*.42;k*=.5+.5*u}
  else if(q.t<FLY+WHIRL){if(!q.in){q.in=true;s.shake=.012;sound('stephard',.35,rnd(1.7,1.3))}const u=(q.t-FLY)/WHIRL,w=u**1.5;ell(1-w*.86,w,p);p.y+=Math.abs(Math.sin(u*10))*.05*(1-u);k*=1-.22*u}
  else{if(!q.fed){q.fed=true;const i=s.fed=(s.fed||0)+1;s.due=Math.max(0,s.got*(1-i/s.n));s.shake=.03;sound('pickup',.55,.8+i/s.n*.9);sparks(p,5,Y,[1,.8,.35]);bump('money')
    if(i===s.n){sound('sell');float('+ '+cashText(s.got));if(s.camp)folk[1].nod=1;for(let c=0;c<Math.min(9,3+s.n);c++){const c1=thing('luckycoin',oreMat);c1.visible=false;scene.add(c1);s.bits.push({m:c1,t:-.1-c*.07,i:c,coin:true,spin:rnd(12,6),from:s.camp?[rnd(.12,-.12),.95,.05]:[.55+rnd(.2,-.2),1,.15]})}}}
   if(!s.camp){q.done=true;scene.remove(m);continue}
   const u=(q.t-FLY-WHIRL)/SLIDE;k*=.78;if(u<1){const w=u*u;saleSpot(0,.62-.22*w-.1*w*w,-.12-.82*w,p)}else{const v=Math.min(1,(u-1)*2.4);saleSpot(q.end[0]*v,lerp(.34,q.end[1],v)+Math.sin(v*Math.PI)*.1,lerp(-.94,q.end[2],v),p);if(u>1.45)m.rotation.x-=dt*q.spin,m.rotation.z-=dt*q.spin*.7;k*=clamp(3.4-u,0,1);if(u>3.4){q.done=true;scene.remove(m);continue}}}
  m.scale.setScalar(k)}
 s.shake*=Math.exp(-dt*9);if(s.hopper){const w=s.shake*Math.sin(s.t*70);s.hopper.rotation.z=w;s.hopper.rotation.x=w*.6}
 if(s.bits.every(q=>q.done)){if(s.hopper)s.hopper.rotation.x=s.hopper.rotation.z=0;sale=null}}
function row(id,pic,name,text,cost,state=''){const poor=cost>G.money&&!state;return'<button class="row '+(state||(poor?'poor':''))+'" data-buy="'+id+'">'+pic+'<span><strong>'+name+'</strong>'+text+'<em>'+(state==='done'?'Yours':state==='on'?'Wearing it':state==='own'?'Put it on':cashText(cost))+'</em></span></button>'}
const icon=i=>'<i class="pic" style="--i:'+i+'"></i>'
const cost=k=>priceOf(k,k==='station'?G.stations.length+G.stock.station:k==='rig'?rigs().length+G.stock.rig:0)
function drawShop(){$('#cash').textContent=cashText(G.money)+' in hand';{const b=$('#sellHere');b.hidden=!!near.camp;b.disabled=!G.load.length;b.textContent=G.load.length?'Sell your ore, '+cashText(paid(G.load)):'No ore to sell'}const t=TOOLS[G.tool+1]||TOOLS[G.tool];let h=row('tool','<img src="'+picture(t.model)+'">',t.name,t.say,t.cost,TOOLS[G.tool+1]?'':'done')
 for(const [k,g] of Object.entries(GEAR)){const n=G[k]+1,top=n>=g.cost.length,new1=g.say&&n===1;h+=row(k,icon(g.icon),g.name+(top||new1?'':' '+(g.say?n:n+1)),new1?g.say:top?g.value.at(-1)+g.unit:g.value[n-1]+' to '+g.value[n]+g.unit,g.cost[n],top?'done':'')}
 SUITS.forEach((s,i)=>{if(s)h+=row('suit'+i,icon(s.icon),s.name,s.say,s.cost,G.suits[i]?G.suit===i?'on':'own':'')});$('#kit').innerHTML=h
 $('#goods').innerHTML=Object.entries(STOCK).map(([k,s])=>row('+'+k,icon(s.icon),s.name+(G.stock[k]?' ('+G.stock[k]+')':''),s.say,cost(k))).join('')
 const stops=[['Camp',null],...G.stations.map(s=>[Math.round(depthOf(s[1])*FEET)+' ft',s])].filter(([,s])=>near.camp?s:!s||tmp.set(...s).distanceTo(me.p)>4);$('#rideHead').hidden=!G.stations.length;$('#ride').innerHTML='';if(G.stations.length)for(const [n,s] of stops){const b=document.createElement('button');b.textContent=n;b.onclick=()=>ride(s);$('#ride').append(b)}}
function buy(id){const pay=c=>{if(G.money<c){sound('nomoney');return false}G.money-=c;sound('buy');return true}
 if(id==='tool'){const t=TOOLS[G.tool+1];if(!t||!pay(t.cost))return;G.tool++;held=0;wield()}
 else if(id[0]==='+'){const k=id.slice(1);if(k==='dirt'&&G.stock[k]>=DIRT_MOST||!pay(cost(k)))return;G.stock[k]=k==='dirt'?Math.min(DIRT_MOST,G.stock[k]+STOCK[k].many):G.stock[k]+1}
 else if(id.startsWith('suit')){const i=+id.at(-1);if(!G.suits[i]){if(!pay(SUITS[i].cost))return;G.suits[i]=true}else sound('click');wear(G.suit===i?0:i)}
 else{const g=GEAR[id],c=g.cost[G[id]+1];if(c===undefined||!pay(c))return;G[id]++;if(id==='tank')G.air=g.value[G.tank]}
 if(near?.camp)folk[0].nod=1;drawShop();save()}
$('#all').onclick=()=>drop('',false);$('#pull').onclick=sell;for(const [id,back] of [['#ore',false],['#bin',true]])for(const t of ['click','contextmenu'])$(id).addEventListener(t,e=>{const b=e.target.closest('[data-ore]');if(b)drop(b.dataset.ore,back,t==='contextmenu')})
$('#sellHere').onclick=()=>{near2=near;openChute()}
$('#sell').addEventListener('click',e=>{if(e.target.id==='sell')resume()})
$('#shop').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(b){const id=b.dataset.buy;buy(id);document.querySelector('[data-buy="'+id+'"]')?.focus({preventScroll:true})}else if(e.target.id==='shop')resume()});for(const b of document.querySelectorAll('.shut'))b.onclick=()=>resume()
function wear(i){G.suit=i;handWear(i)}
function nextSuit(){let i=G.suit;do i=(i+1)%4;while(!G.suits[i]);if(i===G.suit){tell('suits','You own no suit yet.');return}wear(i);sound('plant',.6);say(i?SUITS[i].name+' on.':'Suit off.');raise=0}
function ride(s){sound('airflow');document.body.classList.add('closed');setMode('ride');setTimeout(()=>{s?goTo(...s):goTo(0,null,1);const t=setInterval(()=>{if(!me.ready)return;clearInterval(t);document.body.classList.remove('closed');sound('plant');resume()},60)},750)}

// ---- signs
let pending=null
function openSign(o){pending=o;setMode('sign');$('#words').value='';setTimeout(()=>$('#words').focus(),30)}
$('#writing').onsubmit=e=>{e.preventDefault();const t=$('#words').value.trim();if(t&&pending){pending.text=t;keep(build(pending));tally('sign');sound('plant');pending=null}else dropSign();resume()}
function dropSign(){if(pending){G.stock.sign++;pending=null}}

// every sign flies a little flag you can see through the rock; off screen it waits on a ring round the middle, on the side to turn to
// it fades away from FLAG_FADE metres off and is gone at FLAG_GONE
const FLAG_FADE=25,FLAG_GONE=40
function marks(){const box=$('#marks'),w=innerWidth/2,h=innerHeight/2,put=[];camera.updateMatrixWorld()
 const list=props.filter(o=>o.t==='sign').map(o=>({o,far:Math.hypot(o.x-me.p.x,o.y-me.p.y,o.z-me.p.z)})).filter(s=>s.far>3.5&&s.far<FLAG_GONE).sort((a,b)=>a.far-b.far)
 while(box.children.length<list.length)box.insertAdjacentHTML('beforeend','<div><svg viewBox="0 0 20 24"><path d="M4 23V2"/><path d="M4 3h14l-5 5 5 5H4z"/></svg><b></b></div>')
 ;[...box.children].forEach((e,i)=>{const s=list[i];e.hidden=!s;if(!s)return;const v=tmp.set(s.o.x,s.o.y+1.2,s.o.z).applyMatrix4(camera.matrixWorldInverse),m=camera.projectionMatrix.elements
  let x=v.z<0?v.x/-v.z*m[0]*w:1e9,y=v.z<0?-v.y/-v.z*m[5]*h:0;if(Math.abs(x)>w*.66||y>h*.42||y<-h*.6){const dx=v.x,dy=Math.abs(v.x)+Math.abs(v.y)<.01?-1:v.y,k=1/Math.hypot(dx/(w*.66),dy/(h*(dy<0?.42:.6)));x=dx*k;y=-dy*k}
  while(put.some(q=>Math.abs(q[0]-x)<h*.3&&Math.abs(q[1]-y)<h*.13))y-=h*.15
  put.push([x,y]);e.style.transform='translate('+(w+x|0)+'px,'+(h+y|0)+'px)';e.style.opacity=(Math.hypot(x,y)<h*.14?.35:1)*Math.min(1,(FLAG_GONE-s.far)/(FLAG_GONE-FLAG_FADE));setText(e.lastChild,s.o.text+' '+Math.round(s.far*FEET)+' FT')})}

// ---- keys and mouse
function lock(){const r=renderer.domElement.requestPointerLock?.();r?.catch?.(()=>{})}
function resume(){unlock();setMode('play');lock();document.activeElement?.blur?.();hud()}
function pause(){if(mode!=='play')return;setMode('pause');$('#go').textContent='Back to work';$('#note').textContent='Your mine is saved. Deepest: '+G.best+' ft. '+clock()+' played.';save()}
addEventListener('keydown',e=>{if(mode==='sign'){if(e.code==='Escape'){dropSign();resume()}return}if(mode==='spell'){if(/^(Escape|KeyE|Space|Enter)$/.test(e.code)&&!e.repeat){e.preventDefault();hurry()}return}if(e.code==='Escape'){if(/^(shop|sell|bag|page|magic)$/.test(mode))resume();return}
 if(mode==='bag'){if(/^(Tab|KeyB)$/.test(e.code)){e.preventDefault();if(!e.repeat)resume()}return}
 if(/^(shop|sell|page|magic)$/.test(mode)){if(e.code==='KeyE'&&!e.repeat)resume();return}if(mode!=='play')return;if(/^(Arrow|Space|Digit|Tab)/.test(e.code)||e.ctrlKey)e.preventDefault();keys[e.code]=true;if(e.repeat)return
 if(/^Digit[1-9]$/.test(e.code))hold(+e.code[5]-1);else if(e.code==='KeyE')near2?openChute():near?openShop():touch?use():near3&&openMagic();else if(e.code==='Tab'||e.code==='KeyB')openBag();else if(e.code==='KeyQ')nextSuit();else if(e.code==='KeyR')takeBack();else if(e.code==='KeyP')pause()})
addEventListener('keyup',e=>keys[e.code]=false);
// crouching with Ctrl while walking forward is Ctrl+W: the browser would close the tab without asking
addEventListener('beforeunload',e=>{if(keys.ControlLeft||keys.ControlRight){save();e.preventDefault();e.returnValue=''}});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;holding=false;if(mode==='play')pause()})
function hold(i){i=(i+BELT.length)%BELT.length;if(i===held)return;const was=spade();held=i;raise=0;swingT=0;if(was!==spade())wield();sound('click',.5);const t=BELT[i];if(t==='dirt')tell('fill',G.stock.dirt?'Aim into a hole and hold the mouse button. The ground comes back as it was.':'No dirt yet. Dig some up, or buy a load at the shop.');else if(i&&!G.stock[t])tell('none'+t,'No '+STOCK[t].name.toLowerCase()+' left. The shop sells them.');hud()}
addEventListener('wheel',e=>{if(mode==='play')hold(held+Math.sign(e.deltaY))},{passive:true})
renderer.domElement.addEventListener('mousedown',e=>{if(mode!=='play')return;if(!document.pointerLockElement)lock();if(e.button===0){holding=true;if(BELT[held]!=='tool'&&!spade())G.stock[BELT[held]]?placeIt():hold(0)}})
addEventListener('mouseup',e=>{if(e.button===0)holding=false});addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('mousemove',e=>{if(mode!=='play'||!document.pointerLockElement)return;const k=.0021*settings.mouse,x=clamp(e.movementX,-300,300),y=clamp(e.movementY,-300,300);me.yaw-=x*k;me.pitch=clamp(me.pitch-y*k*(shared.invert?-1:1),-1.54,1.54);turned.x+=x;turned.y+=y})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}});addEventListener('pagehide',()=>save())
function showLook(){$('#sharp').value=pretty;fill($('#sharp'))}
$('#sharp').oninput=e=>{pretty=chosen=+e.target.value;fill(e.target);window.jamSettings?.set('deep-delve','graphics',pretty*2);resize()}
const fill=e=>e.style.setProperty('--v',(e.value-e.min)/(e.max-e.min));for(const e of document.querySelectorAll('#set input'))e.addEventListener('input',()=>fill(e))
for(const [id,k] of [['vol','sound'],['tune','music'],['aim','mouse'],['jolt','shake']]){$('#'+id).value=settings[k];$('#'+id).oninput=e=>{settings[k]=+e.target.value;window.jamSettings?.set('deep-delve',k==='sound'?'volume':k,settings[k]);if(k==='sound'){unlock();sound('pickup')}}}
showLook();document.querySelectorAll('#set input').forEach(fill)

// browsers allow sound only after the first click or key: the music starts with it, on the title already
for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{if(audio?.state!=='running')unlock()},true)
// ---- start
// anything in a save that cannot be right goes back to its fresh value
function mend(o){const f=FRESH(),num=a=>Array.isArray(a)&&a.length>2&&a.every(Number.isFinite);for(const k in f)if(o[k]!=null&&(f[k]===null||typeof o[k]===typeof f[k]&&Array.isArray(o[k])===Array.isArray(f[k])))f[k]=o[k]
 const step=(v,n)=>clamp(Math.floor(v),0,n-1);f.tool=step(f.tool,TOOLS.length);for(const k in GEAR)f[k]=step(f[k],GEAR[k].value.length);f.suits=SUITS.map((s,i)=>!i||!!f.suits[i]);f.suit=f.suits[f.suit]?f.suit:0;f.stock=Object.fromEntries(Object.keys(STOCK).map(k=>[k,Math.max(0,Math.floor(+f.stock[k]||0))]));if(o.stock?.dirt===undefined)f.stock.dirt=60 // a mine from before the shovel has holes enough
 f.load=f.load.filter(l=>l&&ORE[l.k]&&Number.isFinite(l.w));f.found=[...new Set(f.found)].filter(i=>SITES[i]);f.done=[...new Set(f.done)].filter(i=>JOBS[i]);if(!Array.isArray(f.sites)||f.sites.length!==SITES.length||!f.sites.every(num))f.sites=null;if(!Array.isArray(f.caves)||!f.caves.every(q=>num(q)&&(q.length===5||q.length===7)))f.caves=null;if(!f.order||!ORE[f.order.k]||![f.order.n,f.order.from,f.order.pay].every(Number.isFinite))f.order=null
 if(o.count)f.count=Object.fromEntries(Object.entries(f.count).filter(([,v])=>Number.isFinite(v)));else{f.count={ore:f.tool*20,sold:TOOLS.slice(0,f.tool+1).reduce((s,t)=>s+t.cost,0),pipe:f.pipe.length};for(const q of f.placed)if(q?.t)f.count[q.t]=(f.count[q.t]||0)+1}
 {const h={};for(const k of CHARM)if(f.magic.have?.[k]>=1)h[k]=Math.min(2,Math.floor(f.magic.have[k]));f.magic={have:h,on:h[f.magic.on]?f.magic.on:null};for(const k of ['hex','stones'])f[k]=Number.isFinite(f[k])?Math.max(0,Math.floor(f[k])):0}
 f.part=Object.fromEntries(Object.entries(f.part).filter(([,v])=>v>0&&v<8&&Number.isInteger(v)))
 // a save from before blocks gave several pieces: ore jobs now ask twice as many, so what was counted counts double
 if(!o.part){for(const k in ORE)if(f.count[k])f.count[k]*=2;if(f.order)f.order={...f.order,n:f.order.n*2,from:f.order.from*2}}
 f.placed=f.placed.filter(q=>q&&STOCK[q.t]&&q.t!=='pipe'&&num([q.x,q.y,q.z]));for(const q of f.placed)if(q.path&&!(Array.isArray(q.path)&&q.path.length>4&&q.path.length<22&&q.path.every(v=>Number.isFinite(v)&&Math.abs(v)<7)))delete q.path;f.pipe=f.pipe.filter(num);f.stations=f.stations.filter(num);if(!num(f.at)||f.at.length<4)f.at=null;return f}
let sure=0
function world(ground){endSale();clearMagic();clearFill();gone=new Set(G.gone);for(const o of props)toss(o.g,o.path);props.length=0;for(const o of loose)scene.remove(o.m);loose.length=0;dirty.clear();for(const b of bombs)scene.remove(b.m);bombs.length=cards.length=0;flash=null;me.fuel=null;me.climb=over=null;rise=0;rigSum=0;G.sites??=planSites(G.seed,ground);G.caves??=planCaves(G.seed,ground,G.sites);startGround(G.seed,ground,G.sites,G.caves);startWild();buildSites();chute.n=wick.n=0;buildCamp();buildFar();for(const s of G.placed)build({...s}).src=s;drawPipe();wield();handWear(G.suit);me.harm=0;me.yaw=.0;me.pitch=-.12;goTo(0,null,1);touch=null;jobs()}
$('#go').onclick=()=>{const first=mode==='title';if(first){unlock();iris();if(G.at)goTo(...G.at.slice(0,3)),me.yaw=G.at[3];else goTo(0,null,1)}sound('click');resume()
 if(first)setTimeout(()=>mode==='play'&&(G.told.hello?tell('spade','New: press 9 for the shovel. Aim into a hole and it puts the ground back.'):tell('hello','Aim at the ground and hold the mouse button. There is copper down there. Your jobs are in the top left corner.')),900)}
// ---- the title card. The film opens in a circle, on the title and again on the mine
function iris(){const c=document.body.classList;c.add('closed','cut');void $('#iris').offsetWidth;c.remove('cut');const t=setInterval(()=>{if(!me.ready&&mode!=='title')return;clearInterval(t);c.remove('closed')},120)}
function titleCard(){const old=!!G.at;ink.mat.uniforms.feel.value.w=0;setMode('title');unlock();document.body.classList.remove('opts');$('#go').textContent=old?'Back to work':'Dig in';$('#fresh').hidden=!old;$('#note').textContent=old?'Deepest: '+G.best+' ft. '+cashText(G.money)+' in the purse.':'';iris();const l=$('#logo');l.style.animation='none';void l.offsetWidth;l.style.animation=''
 setTimeout(()=>{if(mode!=='title')return;const b=l.getBoundingClientRect();for(const [x,y,k] of [[.12,.92,1.5],[.5,1,1.9],[.88,.92,1.5]])pop(b.left+b.width*x,b.top+b.height*y,1,k);if(audio.state==='running'){sound('land',.8);sound('thud',.6)}},760);$('#go').focus({preventScroll:true})}
$('#leave').onclick=()=>{save();me.climb=null;goTo(0,null,1);sound('click');titleCard()}
const opts=on=>{document.body.classList.toggle('opts',on);sound('page');$(on?'#sharp':'#opts').focus()},ask=on=>{if(blowing)return;$('#ask').inert=!on;$('#menu').inert=on;sound('page');$(on?'#keep':'#fresh').focus()}
$('#opts').onclick=()=>opts(true);$('#done').onclick=()=>opts(false);$('#fresh').onclick=()=>ask(true);$('#keep').onclick=()=>ask(false)
addEventListener('keydown',e=>{if(mode!=='title'||blowing)return;const step=e.code==='ArrowDown'||e.code==='ArrowRight'?1:e.code==='ArrowUp'||e.code==='ArrowLeft'?-1:0;if(e.code==='Escape'){if(!$('#ask').inert)ask(false);else if(document.body.classList.contains('opts'))opts(false)}else if(step&&document.activeElement.type!=='range'){const l=[...document.querySelectorAll(($('#ask').inert?'#menu':'#ask')+' button')].filter(b=>b.offsetParent),i=l.indexOf(document.activeElement);l[(i+step+l.length)%l.length]?.focus()}})
// a fresh save is written over the old one, not only taken away: a signed-in player's account would put a missing save back
let blowing=false
$('#blow').onclick=async()=>{if(blowing)return;if(!stash('deepDelve',recall('deepDelve'))){$('#ask p').textContent='This browser does not let the game change its save. Nothing was erased.';return}blowing=true;const w=ms=>new Promise(r=>setTimeout(r,ms));$('#ask').classList.add('lit');sound('fuse');await w(700);$('#ask').classList.remove('lit');$('#ask').classList.add('gone');sound('boom');for(let i=0;i<9;i++)pop(innerWidth*rnd(.75,.25),innerHeight*rnd(.75,.25),i%3,rnd(4,2));await w(260);document.body.classList.add('closed');await w(720)
 await wipe();G=FRESH();stash('deepDelve',G);world();$('#ask').classList.remove('gone');$('#ask').inert=true;$('#menu').inert=false;blowing=false;titleCard()}
async function start(){await Promise.all([unpackReady,...[['Chango',art.big],['Boogaloo',art.text]].map(([n,u])=>new FontFace(n,'url('+u+')').load().then(f=>document.fonts.add(f))),loadPaint(groundPaint,stuffPaint,deepPaint)]);document.documentElement.style.setProperty('--nugget','url('+picture('gold')+')')
 const old=recall('deepDelve')
 if(old)G=mend(old)
 world(old?await loadGround():undefined);{const s=new THREE.Scene;// kept on purpose: throwing one away would throw its program away too
  for(const m of [cracked,heaped,hexMat,auraHand,auraRough,fxMat([1,1,1],[1,1,1]),xray(0)])s.add(new THREE.Mesh(new THREE.BoxGeometry,m));renderer.compile(s,camera)}renderer.setAnimationLoop(t=>frame(t));document.body.classList.remove('load');titleCard()}
start()
