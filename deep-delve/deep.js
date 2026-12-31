'use strict'
// what keeps you busy down there: jobs, lost camps, strongboxes, puffballs, dynamite, rigs, steam pack and ore finder
const has=n=>G.found.includes(n),rigs=()=>G.placed.filter(o=>o.t==='rig'),clock=()=>{const m=Math.floor(G.time/60);return m<60?m+' min':Math.floor(m/60)+' h '+m%60+' min'}

const some=(n,k)=>n+' '+STOCK[k].name.toLowerCase()+(n>1&&k!=='dynamite'?'s':'')
// ---- jobs
const have=k=>k==='tool'?G.tool:k==='ft'?G.best:k==='camp'?G.found.length:k==='station'?G.stations.length:k==='rig'?rigs().length:G.count[k]||0
const tally=(k,n=1)=>{G.count[k]=(G.count[k]||0)+n}
const openJobs=()=>JOBS.map((j,i)=>i).filter(i=>!G.done.includes(i)).slice(0,3)
let jobText=''
function jobs(){let paid=null;const open=openJobs();for(const i of open){const [text,k,n,pay,gift]=JOBS[i];if(have(k)>=n){G.done.push(i);G.money+=pay;for(const g in gift)G.stock[g]+=gift[g];paid=[text,pay,gift];break}}
 // the list is done: the shop keeps asking for ore, always something you can reach
 if(!open.length){const o=G.order;if(o&&have(o.k)-o.from>=o.n){G.money+=o.pay;paid=['Bring up '+o.n+' '+ORE[o.k].name.toLowerCase(),o.pay];G.order=null}
  if(!G.order){const kinds=core.ORES.filter(([k,a])=>a*FEET<G.best&&ORE[k].need<=TOOLS[G.tool].power).slice(-6),k=kinds[Math.random()*kinds.length|0][0],n=4+Math.random()*7|0;G.order={k,n,from:have(k),pay:Math.round(n*ORE[k].worth*(1+G.best/FEET/160)*.6/10)*10}}}
 if(paid){sound('job');bump('jobs');card('Job done',paid[0]+'  +'+cashText(paid[1])+(paid[2]?' and '+Object.entries(paid[2]).map(([g,n])=>some(n,g)).join(', '):''))}
 const list=open.length?openJobs().map(i=>JOBS[i]):G.order?[['Bring up '+ORE[G.order.k].name.toLowerCase(),0,G.order.n,G.order.pay]]:[],h=list.map(([t,k,n,p])=>'<p>'+t+(n>1?' <i>'+Math.min(n,k?have(k):have(G.order.k)-G.order.from).toLocaleString('en-US')+'/'+n.toLocaleString('en-US')+'</i>':'')+' <b>'+cashText(p)+'</b></p>').join('')
 if(h!==jobText){jobText=h;$('#jobs').innerHTML=h}}
let cardT=0;const cards=[]
function card(big,small){cards.push([big,small])}
function showCard(dt){if((cardT-=dt)>0||!cards.length)return;const [a,b]=cards.shift(),e=$('#card');cardT=3.4;e.innerHTML='<b></b><span></span>';e.firstChild.textContent=a;e.lastChild.textContent=b;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}

// ---- the lost camps and the Heart
// a place for each, once per mine: never in ground that was already dug, never next to a cave that hurts
function planSites(seed,dug){const c=groundCore(seed),S=c.S;return SITES.map(([depth],n)=>{let p;for(let k=0;k<80;k++){const a=c.hash(n,k,1,5)*6.28,q=9+n*3.2+c.hash(n,k,2,5)*9,x=Math.round(Math.cos(a)*q),z=Math.round(Math.sin(a)*q),R=n>7?14:8;p=[x,-depth,z];let free=!c.rooms(x-R,-depth-R,z-R,x+R,-depth+R,z+R,3).some(r=>r.kind&&r.kind<4);
  if(free&&dug)for(let i=Math.floor((x-R)/S);free&&i<=Math.floor((x+R)/S);i++)for(let j=Math.floor((-depth-R)/S);free&&j<=Math.floor((-depth+R)/S);j++)for(let l=Math.floor((z-R)/S);l<=Math.floor((z+R)/S);l++)if(dug.has(CK(i,j,l))){free=false;break}
  if(free)break}return p})}
const sites=[]
// caves close enough to stumble into, and two that open in the desert floor. Only where nobody has dug yet, so an old mine keeps every wall it has
function planCaves(seed,dug,sites){const c=groundCore(seed,sites),S=c.S,out=[],H=(n,k,q)=>c.hash(n,k,q,21)
 const free=(x,y,z,R,q=R)=>{if(c.rooms(x-R,y-R,z-R,x+R,y+R,z+R,2).some(r=>r.site)||c.rooms(x-q,y-q,z-q,x+q,y+q,z+q,0).some(r=>r.kind))return false;if(dug)for(let i=Math.floor((x-R)/S);i<=Math.floor((x+R)/S);i++)for(let j=Math.floor((y-R)/S);j<=Math.floor((y+R)/S);j++)for(let l=Math.floor((z-R)/S);l<=Math.floor((z+R)/S);l++)if(dug.has(CK(i,j,l)))return false;return true}
 for(let m=0;m<2;m++)for(let k=0;k<60;k++){let a=H(m,k,1)*6.28,x=Math.cos(a)*(m?44+H(m,k,2)*12:19+H(m,k,2)*4),z=Math.sin(a)*(m?44+H(m,k,2)*12:19+H(m,k,2)*4),y=c.height(x,z)+.5;const way=[];let ok=true,r=2.1
  for(let i=0;i<5&&ok;i++){const L=i?7+H(m,k,i+9):10,X=x+Math.cos(a)*L,Z=z+Math.sin(a)*L,Y=y-L*(i?.44:.4);ok=free((x+X)/2,(y+Y)/2,(z+Z)/2,L/2+r+2.5);way.push([x,y,z,X,Y,Z,r]);if(i===2||i===3)way.push([X,Y+.6,Z,3.9,0]);x=X;y=Y;z=Z;r=1.9+H(m,k,i+20)*.5;a+=(H(m,k,i+30)-.5)*1.5}
  const R=8.2;x+=Math.cos(a)*R*.8;z+=Math.sin(a)*R*.8;y+=.4;if(ok&&free(x,y,z,R*1.5+2)){out.push(...way.map(q=>q.map(v=>Math.round(v*100)/100)),[Math.round(x),Math.round(y),Math.round(z),R,0]);break}}
 for(let n=0;n<260;n++){const d=15+H(n,1,2)**1.8*250,q=Math.sqrt(H(n,2,2))*(30+d*.25),a=H(n,3,2)*6.28,x=Math.round(Math.cos(a)*q),z=Math.round(Math.sin(a)*q),r=Math.round((4.6+H(n,4,2)**1.5*(d<24?2:5))*10)/10;if(free(x,-d,z,r*1.5+2,r*.6))out.push([x,-Math.round(d),z,r,d>22&&H(n,5,2)<.2?4:0])}
 return out}
function buildSites(){for(const s of sites)scene.remove(s.g);sites.length=0;G.sites.forEach(([x,y,z],n)=>{let f=y;while(f>y-9&&core.at(x,f,z)<0)f-=.1;const g=new THREE.Group,m=thing(n>7?'heart':'oldcamp');g.add(m);g.position.set(x,f,z);g.rotation.y=core.hash(n,4,4,4)*6.28;const s={n,g,m,x,y:f,z};if(n>7)m.scale.setScalar(1.25);else if(!has(n)){s.item=thing(SITES[n][1]);s.item.position.set(.8,.33,-.13);g.add(s.item)}
  const a=Math.sin(g.rotation.y),b=Math.cos(g.rotation.y);s.light=n>7?{x:x+a*2,y:f+1.8,z:z+b*2,r:15,c:0xff5048}:{x:x+b*.8+a*.4,y:f+.9,z:z-a*.8+b*.4,r:4.5,c:0xffd890};scene.add(g);sites.push(s)})}
let flash=null,beatT=0
const deepLights=()=>{const l=sites.filter(s=>s.n>7||s.item).map(s=>s.light);if(flash)l.push(flash);return l}
function moveSites(){const t=U.time.value;for(const s of sites){s.g.visible=me.p.distanceTo(s.g.position)<48;if(s.n>7){const w=(t*(has(8)?1.25:.62))%1,k=Math.exp(-w*9)+.6*Math.exp(-Math.abs(w-.22)*14);s.m.scale.set(1.25+k*.07,1.25+k*.05,1.25+k*.07);s.light.r=13+k*5}else if(s.item){s.item.rotation.y=t*.9;s.item.position.y=.36+Math.sin(t*2)*.02}}if(flash){flash.r=17*Math.max(.01,(flash.end-t)/.45)**.6;if(flash.end<t)flash=null}}
// eight things on a shelf in the camp
let shelfItems=[]
function fillShelf(){for(const m of shelfItems)scene.remove(m);shelfItems=G.found.map(n=>{const m=thing(SITES[n][1]),y=core.height(0,-5.6)-.03;m.position.set(n>7?0:-.6+n%4*.4,y+(n>7?1.73:n<4?1.143:.543),-5.56);if(n>7)m.scale.setScalar(.13);m.rotation.y=n>7?0:.15-(n%3)*.15;scene.add(m);return m})}
function openPage(n){const [,pic,name,does,text,by]=SITES[n];setMode('page');sound('page');$('#pageName').textContent=name;$('#pageText').textContent=text;$('#pageBy').textContent=by;$('#pageDoes').textContent=does+(n>7?' You took '+clock()+' to get here.':'');$('#pagePic').src=picture(pic);$('#took').textContent=n>7?'Carry on digging':'Take it along'}
function find(n){G.found.push(n);const s=sites[n];if(s.item){s.g.remove(s.item);s.item=null}fillShelf();sparks(new V3(s.x,s.y+1,s.z),20,Y);sound(n>7?'heart':'keepsake');if(n>7)G.won=G.time;openPage(n);save()}

// ---- strongboxes: worth about four pieces of whatever is found at that depth
const BOX=[18,30,70,160,600,1300,2600,6500,14000,26000]
function openBox(o){if(o.dead)return;o.dead=true;gone.add(o.chunk.k+o.id);hideThing(o);const p=new V3(o.x,o.y+.3,o.z),cash=Math.round(BOX[layerNo(o.y)]*rnd(1.25,.8)),got=[];G.money+=cash;tally('chest');const give=(k,n)=>{G.stock[k]+=n;got.push(some(n,k))};if(o.y<-18)give('dynamite',1+Math.random()*3|0);if(Math.random()<.4)give(['ladder','pipe','lantern'][Math.random()*3|0],3)
 sound('chest');chips(p,16,Y,[.72,.5,.3],1.1);sparks(p,22,Y,[1,.82,.35]);dust(p,5,-o.y);float('+ '+cashText(cash));if(got.length)say('And '+got.join(' and ')+'.')}

// ---- dynamite
const bombs=[]
function throwIt(){if(!G.stock.dynamite)return;G.stock.dynamite--;reach=1;look();const m=thing('dynamite');m.scale.setScalar(1.3);m.position.copy(camera.position).addScaledVector(dir,.45);scene.add(m);bombs.push({m,v:dir.clone().multiplyScalar(8.5).add(new V3(me.v.x*.6,2.2,me.v.z*.6)),t:2.3});sound('fuse');tally('dynamite');hud()}
function moveBombs(dt){for(let i=bombs.length-1;i>=0;i--){const b=bombs[i],p=b.m.position;b.t-=dt;b.v.y-=13*dt;p.addScaledVector(b.v,dt);if(solid(p.x,p.y,p.z)>-.09){slope(p.x,p.y,p.z,n);p.addScaledVector(n,.05);if(b.v.dot(n)<0){if(b.v.length()>2)sound('stone',.35);b.v.reflect(n).multiplyScalar(.42)}}b.m.rotation.x+=b.v.length()*dt*2;b.m.rotation.z+=dt*b.v.x
  if(Math.random()<dt*40)sparks(tmp.set(p.x,p.y+.25,p.z).clone(),1,Y);if(b.t<=0){scene.remove(b.m);bombs.splice(i,1);boom(p.clone())}}}
function boom(p){const far=p.distanceTo(me.p),need=rockAt(p.y),power=TOOLS[G.tool].power+1,near1=clamp(1-far/16,.15,1);sound('boom',near1);me.shake=Math.max(me.shake,2.2*near1);flash={x:p.x,y:p.y+.4,z:p.z,r:15,c:0xffb060,end:U.time.value+.45}
 // a ball of fire, then smoke that rolls out and climbs
 for(let i=0;i<14;i++){tmp2.set(rnd(1,-1),rnd(1,-.4),rnd(1,-1)).normalize();bit(1,tmp.copy(p).addScaledVector(tmp2,rnd(.7,.1)),tmp2.multiplyScalar(rnd(5,2)),rnd(.75,.4),rnd(.42,.2),i%3?[1.3,.62,.16]:[1.3,1.05,.5],-1,1.1)}
 for(let i=0;i<22;i++){tmp2.set(rnd(1,-1),rnd(.9,-.3),rnd(1,-1)).normalize();const g=rnd(.78,.42);bit(1,tmp.copy(p).addScaledVector(tmp2,rnd(1,.3)),tmp2.multiplyScalar(rnd(4.2,1.4)),rnd(.7,.32),rnd(2.6,1.2),[g*1.1,g,g*.96],-.7,1)}
 if(far<5){tmp.set(me.p.x-p.x,me.p.y+1-p.y,me.p.z-p.z).normalize();me.v.addScaledVector(tmp,9*(1-far/5));me.v.y+=2.5*(1-far/5);me.foot=false}
 sparks(p,40,Y);if(guarded(p.x,p.y-1.5,p.z)){tell('boomcamp','Not next to your own tent.');return}
 for(const o of [...oreList])if(ORE[o.kind].need<=power&&p.distanceTo(tmp.set(o.x,o.y,o.z))<3.1)dropOre(o)
 if(need>power){dust(p,8,-p.y);say('Not a scratch. This rock needs a better tool first.');return}
 digAt(p.x,p.y,p.z,2.5);const id=layerId(p.y,me.zone),c=layerAt(p.y,me.zone);breakOff(p,26,Y,id,.2);chips(p,24,Y,c,1.8);for(let i=0;i<9;i++){tmp2.set(rnd(1,-1),rnd(1,-.3),rnd(1,-1)).normalize();bit(1,tmp.copy(p).addScaledVector(tmp2,rnd(1.8,.3)),tmp2.multiplyScalar(rnd(2.6,.8)),rnd(.9,.45),rnd(1.5,.8),c.map(v=>v*.9+.12),-.2,.9)}}

// ---- steam pack: hold Space in the air; it fills again while you stand
function steam(dt){const full=GEAR.jet.value[G.jet];if(!full)return;me.fuel??=full;if(me.foot||me.climb){me.fuel=Math.min(full,me.fuel+dt*full/1.4);me.lift=false;return}
 if(!keys.Space||me.fuel<=0||me.v.y>3.4){me.lift=false;return}if(!me.lift){me.lift=true;me.hiss=0}me.fuel-=dt;me.v.y=Math.min(3.8,me.v.y+42*dt);if((me.hiss-=dt)<=0){me.hiss=.16;sound('steam',.6,rnd(1.1,.9));const s=Math.sin(me.yaw),c=Math.cos(me.yaw);for(const k of [-.2,.2])bit(1,tmp.set(me.p.x+c*k+s*.25,me.p.y+.6,me.p.z-s*k+c*.25),tmp2.set(rnd(.4,-.4),-2.4,rnd(.4,-.4)),.2,.6,[.92,.9,.86],0,1.4)}}

// ---- a few times a second: what is near, what the finder feels, what the rigs earn
let touch=null,feelT=0,rigT=0,rigSum=0,target=null,chirp=0
const bearing=(x,z)=>{const dx=x-me.p.x,dz=z-me.p.z,s=Math.sin(me.yaw),c=Math.cos(me.yaw);return Math.atan2(dx*c-dz*s,-dx*s-dz*c)}
function sense(dt){G.time+=dt;showCard(dt);const L=layerNo(me.p.y);if(L&&under()&&!G.told['L'+L]&&LAYERS[L][0]*FEET>=G.best-20){G.told['L'+L]=1;sound('deeper');card(LAYERS[L][1],Math.round(LAYERS[L][0]*FEET)+' ft'+(rockAt(me.p.y)>TOOLS[G.tool].power?'. Your tool is too soft for this rock.':''))}
 const h=sites[8];if(h){const w=(U.time.value*(has(8)?1.25:.62))%1,d=me.p.distanceTo(h.g.position);if(w<beatT&&d<110)sound('heartbeat',clamp(1.1-d/110,.05,1));beatT=w}
 if((rigT+=dt)>10){rigT-=10;const pay=rigs().reduce((s,o)=>s+rigPay(o.y),0)/6;G.money+=pay;rigSum+=pay;if(rigSum>pay*5.5&&pay){float('+ '+cashText(rigSum)+' from your rigs');sound('sell',.25);rigSum=0}}
 if((feelT-=dt)<0){feelT=.25;touch=null;target=null;let best=0;const range=GEAR.seek.value[G.seek],power=TOOLS[G.tool].power
  for(const s of sites)if(!has(s.n)&&me.p.distanceTo(s.g.position)<(s.n>7?4:2.7))touch={site:s.n,text:s.n>7?'wake it':'look at what they left'}
  for(const c of chunks.values())if(c.things)for(const o of c.things){if(o.dead)continue;if(o.kind==='pod'||o.box){if(!o.mesh)continue;const d=Math.hypot(o.x-me.p.x,o.y-me.p.y-.4,o.z-me.p.z);if(o.box&&d<2.3)touch={box:o,text:'open the strongbox'};else if(!o.box&&d<1.5)eatPod(o)}
   else if(range&&!o.decor&&ORE[o.kind].need<=power&&!gone.has(c.k+o.id)){const d=Math.hypot(o.x-me.p.x,o.y-me.p.y-1,o.z-me.p.z),v=ORE[o.kind].worth/(4+d);if(d<range&&v>best){best=v;target=o}}}
  if(has(3)&&!me.zone&&(chirp-=.25)<0)for(let i=0;i<ZONES;i++){const k=U.zoneKind.value[i],q=U.zone.value[i];if(k&&k<4&&k!==G.suit&&tmp.set(q.x,q.y,q.z).distanceTo(me.p)<q.w*1.4+7){chirp=1.6;sound('chirp',.8,rnd(1.1,.95));tell('bird','The canary does not like it here.');break}}
  jobs();lead();mendLadders()}
 if(G.jet)$('#jet u').style.setProperty('--h',clamp((me.fuel??1)/GEAR.jet.value[G.jet],0,1));if(target)$('#seek u').style.setProperty('--a',(bearing(target.x,target.z)*57.3+rnd(2,-2)).toFixed(0)+'deg');if(!leadTo)return;$('#lead i').style.transform='rotate('+(bearing(leadTo.x,leadTo.z)*57.3).toFixed(0)+'deg)'}
let leadTo=null
function lead(){$('#jet').classList.toggle('off',!G.jet);$('#seek').classList.toggle('off',!G.seek);if(G.seek){const d=target?target.y-me.p.y-1:0;setText($('#seek b'),!target?'nothing':d>1.5?'above':d<-1.5?'below':'level');$('#seek').classList.toggle('idle',!target)}
 leadTo=G.done.includes(3)||G.found.length?sites.find(s=>!has(s.n)):null;$('#lead').classList.toggle('off',!leadTo);if(leadTo){const f=Math.round(Math.hypot(leadTo.x-me.p.x,leadTo.z-me.p.z)*FEET),d=Math.round((me.p.y-leadTo.y)*FEET);setText($('#lead span'),(leadTo.n>7?'Something down there':'Lost camp')+': '+(f<9?'':f+' ft on, ')+(Math.abs(d)<9?'level with you':Math.abs(d)+(d>0?' ft down':' ft up')))}}
function eatPod(o){if(G.air>GEAR.tank.value[G.tank]-3)return;o.dead=true;hideThing(o);G.air=Math.min(GEAR.tank.value[G.tank],G.air+25+GEAR.tank.value[G.tank]*.15);tally('pod');sound('pop');float('+ air');const p=new V3(o.x,o.y+.3,o.z);for(let i=0;i<12;i++){tmp2.set(rnd(1,-1),rnd(1,0),rnd(1,-1));bit(1,tmp.copy(p).addScaledVector(tmp2,.2),tmp2.multiplyScalar(1.1),rnd(.3,.15),rnd(1,.5),[.72,1,.9],-.4,1)}}
function use(){const t=touch;touch=null;if(t.box)openBox(t.box);else find(t.site);hud()}
