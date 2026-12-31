'use strict'
// Between jobs: the back of a tailor's shop. Money, what it buys, what the crew knows, and what the drawn line is worth
const SAVEKEY='offPlan',blank=()=>({v:1,money:0,own:{},intel:{},gear:[],crew:false,look:{suit:'teal',hat:null,hair:'hair_part',tone:null,dye:null,head:null},jobs:0,best:0})
const save=blank();try{const s=JSON.parse(localStorage[SAVEKEY]);if(s&&s.v===1){if(Number.isFinite(s.money))save.money=Math.max(0,Math.round(s.money));for(const k of ['own','intel','look'])if(s[k]&&typeof s[k]==='object')Object.assign(save[k],s[k]);if(Array.isArray(s.gear))save.gear=s.gear.filter(g=>typeof g==='string');save.crew=s.crew===true;save.jobs=+s.jobs||0;save.best=+s.best||0}}catch{}
const persist=()=>{try{localStorage[SAVEKEY]=JSON.stringify(save)}catch{}},cashText=n=>'$'+Math.round(n).toLocaleString('en-US')
const UPGRADES=[
 {id:'bag',name:'A bigger bag',steps:[[6000,'A sixth row in every bag'],[14000,'A seventh row']]},
 {id:'strong',name:'Carrying straps',steps:[[5000,'A full bag slows you less'],[12000,'Carry two bags at once']]},
 {id:'soft',name:'Crepe soles',steps:[[4000,'Your steps carry half as far']]},
 {id:'mags',name:'Sewn-in pockets',steps:[[3000,'Five spare magazines, not three']]},
 {id:'ear',name:'A better listening box',steps:[[5000,'The vault needle jumps sooner']]},
 {id:'slots',name:'A deeper coat',steps:[[6000,'Take three tools along, not two']]},
 {id:'vest',name:'A lined waistcoat',steps:[[9000,'It stops one more bullet']]}]
const FACTS=[
 {id:'cams',name:'Where the cameras look',cost:2500,line:'Draws every camera on the plan'},
 {id:'rounds',name:'The guards and their rounds',cost:3000,line:'Draws who walks where, night and day'},
 {id:'keys',name:'Keys and telephones',cost:1500,line:'Who holds the steel key, where the box keys lie'},
 {id:'side',name:'The cleaner’s habit',cost:5000,line:'Alley gate and side door unlocked. Start there'},
 {id:'back',name:'The Thursday delivery',cost:15000,line:'Loading door left open, truck in the yard'}]
const TOOLS=[
 {id:'coins',name:'Five coins',cost:200,line:'T throws one. Guards go and look'},
 {id:'crow',name:'Crowbar',cost:400,line:'X forces a wooden door in a second. Loud'},
 {id:'tin',name:'First aid tin',cost:600,line:'H patches you up, twice'},
 {id:'quiet',name:'Silencer',cost:1200,line:'Shots carry seven metres, not thirty'}]
const CREW={cost:2500,name:'Ines, on the lines',line:'Two marks on your route. The cameras near one go dark for 25 seconds when you reach it. The police are called later too'}
for(const k of Object.keys(save.own)){const u=UPGRADES.find(u=>u.id===k),n=save.own[k];if(!u||!Number.isInteger(n)||n<0)delete save.own[k];else save.own[k]=Math.min(n,u.steps.length)}save.gear=TOOLS.map(g=>g.id).filter(g=>save.gear.includes(g))
const LOOKS={suit:['teal','charcoal','cream','mustard','red','sea'],hat:[null,'fedora'],head:[null,'young','boxer','gaunt','model','lady'],hair:['hair_part','hair_slick','hair_crop','hair_bob','hair_bun','hair_curl',null],dye:[null,'brown','blond','ginger','grey','white'],tone:[null,'olive','brown','dark']}
save.look=Object.fromEntries(Object.entries(LOOKS).map(([k,l])=>[k,l.includes(save.look[k])?save.look[k]:l[0]]))
const slots=()=>2+(save.own.slots||0)
function fitKit(){const o=save.own;Object.assign(kit,{cols:5+(o.bag||0),hands:(o.strong||0)>1?2:1,strong:Math.min(1,o.strong||0),soft:!!o.soft,ear:o.ear?1:0,vest:o.vest?1:0,mags:o.mags?5:3})}
// ---- ways in. The front is always open to everybody
const ENTRY={front:{name:'Front doors',start:PLAN.start.slice()},side:{name:'Alley',start:[-3.2,22]},back:{name:'Back yard',start:[20.6,-3.4]}};plan.entry='front';plan.hack=[]
const mayEnter=e=>e==='front'||!!save.intel[e]
function setEntry(e){if(!mayEnter(e))return false;plan.entry=e;PLAN.start=ENTRY[e].start;parkTruck(e==='back');ringMark.position.copy(onPaper(...PLAN.start,.002));plan.hack.length=0;startRoute();dressSheet();return true}
function openWays(){for(const d of DOORS)if(plan.entry==='back'&&d.k==='roller')unlock(d),setDoor(d,d.want=1);else if(plan.entry==='side'&&(d.k==='gate'||d.k==='steel'&&d.lock==='staff'))unlock(d)}
// ---- the shop itself
const BASE={at:[25.7,-16.7]},moneyPile=new THREE.Group;layer(moneyPile,0);ROOM.base.add(moneyPile)
{const hang=(n,x,y,z,q,s)=>stand(n,x,z,q*Q,s||1,y,ROOM.base);hang('corkboard',25.5,1.72,-23.19,0,1.12);hang('pegboard',20.32,1.72,-19.5,1,1);hang('casing',25.5,0,-14.80,0);const d=hang('door',25.03,.006,-14.83,0);d.scale.x=1;hang('clock',29.4,2.55,-23.19,0);hang('painting',23.0,1.9,-14.81,2);hang('coats',30.4,0,-15.1,0)}
const onBoard={};{const at=(id,n,x,y,z,ry,rx=0,rz=0)=>{const m=thing(n);m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');ROOM.base.add(m);(onBoard[id]||(onBoard[id]=[])).push(m)}
 at('crow','crowbar',20.385,1.80,-20.22,Q,0,.0);at('quiet','silencer',20.37,1.985,-19.80,Q,-Q);at('tin','tin',20.42,1.312,-20.28,Q);for(let i=0;i<5;i++)at('coins','coin',20.41+.02*(i%2),1.313+.0032*i,-19.80+.004*i,i)}
const tableSheet=(()=>{const g=new THREE.PlaneGeometry(1.75,1.75*SHEET.H/SHEET.W);g.rotateX(-Q);const m=flatThing(g,'paper',paperMat(sheetTex));m.position.set(25.5,.864,-19.2);m.layers.set(2);ROOM.base.add(m);return m})()
{const g=thing('pistol');const s=thing('slide');g.add(s);g.position.set(26.42,.878,-18.95);g.rotation.set(0,2.2,Q,'YXZ');ROOM.base.add(g);const k=stand('mug',24.62,-18.75,.6,1,.86,ROOM.base)}
function countMoney(){moneyPile.clear();const n=Math.min(36,Math.ceil(save.money/2500));for(let i=0;i<n;i++){const m=thing('wad'),a=i%9;m.position.set(28.25+(a%3)*.118+.006*Math.sin(i*5),.765+.0495*(i/9|0),-22.78+(a/3|0)*.118);m.rotation.y=.09*Math.sin(i*7);moneyPile.add(m)}moneyPile.traverse(o=>o.layers.set(0));for(const l of fixed)if(l.rooms.has('base'))l.fresh=false}
const STATIONS=[
 {id:'plan',say:'Plan the job',x:25.5,z:-19.2,r:2.4},
 {id:'intel',say:'Look at the wall of facts',x:25.5,z:-23.1,r:2.1,eye:[25.95,1.72,-20.9],to:[26.1,1.68,-23.2],fov:50,stand:[24.3,-21.6,Math.PI-.5]},
 {id:'crew',say:'Pick up the telephone',x:29.3,z:-22.6,r:1.5,eye:[29.0,1.55,-19.9],to:[29.75,1.15,-22.6],fov:46,stand:[28.75,-21.75,Math.PI-.15]},
 {id:'gear',say:'Take tools from the wall',x:20.7,z:-19.5,r:1.8,eye:[23.0,1.65,-19.75],to:[20.3,1.60,-20.35],fov:46,stand:[21.7,-18.55,-Q-.25]},
 {id:'upgrades',say:'Talk to the tailor',x:21.4,z:-16.4,r:1.8,eye:[24.2,1.55,-17.9],to:[21.0,1.12,-17.2],fov:46,stand:[22.4,-17.2,-Q+.5]},
 {id:'look',say:'Change clothes',x:30.2,z:-17.4,r:1.7,eye:[26.0,1.30,-17.5],to:[29.4,1.0,-16.55],fov:40,stand:[29.0,-17.35,-Q-.15]}]
const BASEFOLK=[['civ',{name:'the tailor',who:'tailor',path:Object.assign([[21.95,-15.9,-Q]],{staff:1})}]];CAST.tailor=['elder','bald',{suit:'charcoal',dye:'white',extra:'glasses'}]
function enterBase(){if(plan.sealed||heist.line)clearPlan();mode='base';modeT=0;document.body.dataset.mode='base';delete document.body.dataset.over;TOP.visible=false;BANK.visible=HEIST.visible=true;fitKit();bankLamps();U.fill.value.set(-.4,.75,.5).normalize();setTime(true);resetJob(true);countMoney();for(const id in onBoard)for(const m of onBoard[id])m.visible=!save.gear.includes(id);camera.near=.05;printMat.uniforms.iris.value=0;printMat.uniforms.wash.value.w=0;eyeFrame(.016,true)}
function clearPlan(){plan.sealed=false;sealMesh.visible=false;stampIt.position.set(.565,0,0);if(heist.line){HEIST.remove(heist.line);heist.line.geometry.dispose()}heist.line=null}
function baseReach(){const t=thief;let b=null,bd=9;for(const s of STATIONS){const d=Math.hypot(s.x-t.at.x,s.z-t.at.z);if(d<s.r&&d<bd&&facingMe(s.x,s.z,1.2)){b=s;bd=d}}return b&&{say:b.say,do:()=>b.id==='plan'?setMode('table'):openShop(b)}}
// ---- the paper with the prices
const shop={on:null}
function openShop(s){shop.on=s.id;document.exitPointerLock?.();const G=heist.game={kind:'shop',say:()=>'',frame(dt){stepTo(s.stand[0],s.stand[1],s.stand[2],dt)},pose(b){if(s.id==='crew'){const P=b.p;P.hand[-1]={at:V(-.105,P.hip.y+.70,.10),way:V(.25,.9,-.1),back:V(-1,.15,.2),pole:V(-.7,-1,.1),reach:.2};P.curl[-1]=[1,1.1,.5]}},eye(E){E.p.set(...s.eye);E.q.copy(lookFrom(E.p,V(...s.to)));E.fov=s.fov},low:0,end(){shop.on=null;$('#shop').classList.remove('on')},leave(){endGame();sfx('paper');lock()},auto(){G.leave()}};fillShop();$('#shop').classList.add('on');$('#shop button')?.focus();sfx('paper')}
const spend=n=>{if(save.money<n)return false;save.money-=n;return true}
function rowsOf(id){const m=save.money
 if(id==='upgrades')return UPGRADES.map(u=>{const n=save.own[u.id]||0,s=u.steps[n];return s?{t:u.name,d:s[1],p:cashText(s[0]),off:m<s[0],act(){if(spend(s[0])){save.own[u.id]=n+1;fitKit();return'cash'}}}:{t:u.name,d:u.steps[u.steps.length-1][1],p:'Yours',done:true}})
 if(id==='intel')return FACTS.map(f=>save.intel[f.id]?{t:f.name,d:f.line,p:'Known',done:true}:{t:f.name,d:f.line,p:cashText(f.cost),off:m<f.cost,act(){if(spend(f.cost)){save.intel[f.id]=1;dressSheet();return'cash'}}})
 if(id==='gear')return TOOLS.map(g=>{const has=save.gear.includes(g.id),full=save.gear.length>=slots();return{t:g.name,d:g.line,p:has?'Packed':cashText(g.cost),on:has,off:!has&&(full||m<g.cost),act(){if(has){save.gear=save.gear.filter(x=>x!==g.id);save.money+=g.cost}else if(!full&&spend(g.cost))save.gear.push(g.id);else return;for(const o of onBoard[g.id])o.visible=has;for(const l of fixed)if(l.rooms.has('base'))l.fresh=false;return has?'keys':'bag'}}})
 if(id==='crew')return[{t:CREW.name,d:CREW.line,p:save.crew?'Hired':cashText(CREW.cost),on:save.crew,off:!save.crew&&m<CREW.cost,act(){if(save.crew){save.crew=false;plan.hack.length=0;save.money+=CREW.cost}else if(spend(CREW.cost))save.crew=true;else return;return'dial'}}]
 const next=(l,v)=>l[(l.indexOf(v)+1)%l.length],L=save.look,pick=(t,k,names,l=LOOKS[k])=>({t,d:names[Math.max(0,l.indexOf(L[k]??null))],p:'Next',act(){L[k]=next(l,L[k]??null);wear();return'paper'}})
 return[pick('Suit','suit',['Dark green','Charcoal','Cream','Mustard','Red','Sea green']),pick('Hat','hat',['None','Fedora']),pick('Face','head',['Square','Young','Boxer','Lean','Sharp','Soft']),pick('Hair','hair',['Parted','Slicked back','Cropped','Bob','Bun','Curls','Shaved']),pick('Hair colour','dye',['Black','Brown','Blond','Ginger','Grey','White']),pick('Skin','tone',['Light','Olive','Brown','Dark'])]}
const TITLES={upgrades:'The tailor',intel:'The facts',gear:'Tools',crew:'The crew',look:'Clothes'}
function wear(){Object.assign(thief.look,save.look,{mask:false});const m=thief.b.m;dress();thief.b.m=m;thief.b.m.hold=null}
function fillShop(){const id=shop.on,L=$('#list');$('#shop h2').textContent=TITLES[id];$('#purse').textContent=cashText(save.money)+(id==='gear'?`. ${save.gear.length} of ${slots()} packed, for one job`:id==='crew'?'. Paid for one job':id==='look'?'':' in the drawer');L.replaceChildren(...rowsOf(id).map((r,i)=>{const b=document.createElement('button');b.className='row'+(r.done?' done':'')+(r.on?' in':'');b.disabled=!!(r.done||r.off);const a=document.createElement('b'),s=document.createElement('span'),p=document.createElement('i');a.textContent=r.t;s.textContent=r.d;p.textContent=r.p;b.append(a,p,s);b.onclick=()=>{const n=r.act();if(!n){sfx('empty');return}sfx(n);persist();countMoney();fillShop();($('#list').children[i].disabled?$('#leave'):$('#list').children[i]).focus()};return b}))}
// ---- what is known is drawn on the sheet, the rest carries a question mark
const bareSheet=(()=>{const c=document.createElement('canvas');c.width=SHEET.W;c.height=SHEET.H;c.getContext('2d').drawImage(sheetTex.image,0,0);return c})(),walks={}
const crewOf=()=>plan.night===false?DAY:NIGHT,walkOf=o=>{const k=(plan.night===false)+o.name;return walks[k]||(walks[k]=o.path.length<2?[o.path[0]]:o.path.flatMap((p,i)=>neat(wayTo(p,o.path[(i+1)%o.path.length])||[p])))}
function dressSheet(){const c=sheetTex.image,g=c.getContext('2d'),k=SHEET.per,col=n=>'#'+INK[n].toString(16).padStart(6,'0'),P=toSheet;g.drawImage(bareSheet,0,0);const X=drawPlan.more;g.fillStyle=g.strokeStyle=col('teal');X.van(plan.entry==='back');const word=(t,x,z,s=1.6,ink='teal')=>{const [a,b]=P(x,z);g.font=`900 ${s*k}px Cut,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=.42*k;g.lineJoin='round';g.strokeStyle=col('cream');g.strokeText(t,a,b);g.fillStyle=col(ink);g.fillText(t,a,b);g.fillStyle=g.strokeStyle=col('teal')}
 if(save.intel.cams)X.cams();else for(const [x,z] of [[16.7,13.6],[46,13],[28,22]])word('?',x,z,3.4)
 if(save.intel.rounds)for(const [kind,o] of crewOf())if(kind==='guard'){const w=walkOf(o),[a,b]=P(...o.path[0]);g.strokeStyle=col('brick');g.lineWidth=.2*k;g.setLineDash([.5*k,.42*k]);g.beginPath();w.forEach((q,i)=>g[i?'lineTo':'moveTo'](...P(...q)));g.stroke();g.setLineDash([]);g.fillStyle=col('cream');g.beginPath();g.arc(a,b,.72*k,0,7);g.fill();g.fillStyle=col('brick');g.beginPath();g.arc(a,b,.55*k,0,7);g.fill();word(o.name,o.path[0][0],o.path[0][1]-1.6,1.5,'brick')}
 if(save.intel.keys){word('steel key: Otis, Hank',46,18.2,1.35);word('box keys',47.6,22.6,1.35);word('phones',29.3,14.2,1.35);word('screens',16.7,14.2,1.35)}
 for(const [x,z] of plan.hack){const [a,b]=P(x,z);g.strokeStyle=col('red');g.lineWidth=.24*k;for(const r of [.7,1.25]){g.beginPath();g.arc(a,b,r*k,0,7);g.stroke()}}
 sheetTex.needsUpdate=true}
function hackMark(){if(!save.crew||plan.line.length<2)return false;const q=fromPaper(plan.pen);let b=null,d=9;for(const p of plan.line){const e=Math.hypot(p[0]-q[0],p[1]-q[1]);if(e<d){d=e;b=p}}if(d>4)return false;const i=plan.hack.findIndex(h=>Math.hypot(h[0]-b[0],h[1]-b[1])<2);if(i>=0)plan.hack.splice(i,1);else{if(plan.hack.length>1)plan.hack.shift();plan.hack.push(b.slice())}dressSheet();return true}
// ---- what the line is worth: doors on it, seconds, eyes that cross it
function doorsOn(line){const l=[];for(const p of line)for(const d of DOORS){if(d.k==='vault'||d.k==='flap')continue;const a=d.flat?Math.abs(p[0]-d.x)<d.w/2+.1&&Math.abs(p[1]-d.z)<.5:Math.abs(p[1]-d.z)<d.w/2+.1&&Math.abs(p[0]-d.x)<.5;if(a&&!l.includes(d))l.push(d)}return l}
const freeWay=d=>!d.lock||plan.entry==='back'&&d.k==='roller'||plan.entry==='side'&&(d.k==='gate'||d.k==='steel'&&d.lock==='staff')
function judge(){const L=plan.line,dense=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.3));for(let j=0;j<n;j++)dense.push([lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)])}const doors=doorsOn(dense),shut=doors.filter(d=>!freeWay(d)),steel=shut.filter(d=>d.lock==='steel').length,picks=shut.length-steel
 const dark=(x,z)=>plan.hack.some(h=>Math.hypot(h[0]-x,h[1]-z)<14),cams=PLAN.cameras.filter(([x,z,q])=>!dark(x,z)&&dense.some(p=>{const r=Math.hypot(p[0]-x,p[1]-z);if(r>6.4||r<.6||Math.abs(angleTo(Math.atan2(p[1]-z,p[0]-x),q*Q))>.62)return false;for(let s=.5;s<r;s+=.25)if(blocked(x+(p[0]-x)*s/r,z+(p[1]-z)*s/r,0,true))return false;return true})).length
 const guards=crewOf().filter(([k,o])=>k==='guard'&&walkOf(o).some(w=>dense.some(p=>Math.hypot(w[0]-p[0],w[1]-p[1])<2))).length
 return{doors,picks,steel,cams,guards,secs:Math.round(plan.metres/1.9+picks*5)}}
function tally(){if(!plan.changed&&tally.was===plan.night+plan.entry+plan.hack.length+save.crew)return;plan.changed=false;tally.was=plan.night+plan.entry+plan.hack.length+save.crew;const j=plan.line.length>2?judge():null,rows=[[(plan.night===false?'By day':'By night'),'T']];const ways=Object.keys(ENTRY).filter(mayEnter);rows.push([ENTRY[plan.entry].name,ways.length>1?'1 to '+ways.length:'']);if(save.crew)rows.push([`Ines: ${plan.hack.length} of 2 marks`,'H']);if(j){rows.push([`${Math.floor(j.secs/60)}:${String(j.secs%60).padStart(2,'0')} to walk`,''],[j.picks+(j.picks===1?' lock':' locks')+' to pick','']);if(j.steel)rows.push([j.steel+(j.steel===1?' steel door':' steel doors')+', needs a key','']);rows.push(['Cameras on the way: '+(save.intel.cams?j.cams:'?'),''],['Guards on the way: '+(save.intel.rounds?j.guards:'?'),'']);if(plan.done)rows.push([`On plan it pays ${cashText((j.doors.length+1)*MARKPAY)} more`,''])}
 $('#tally').replaceChildren(...rows.map(([t,k])=>{const p=document.createElement('p');p.textContent=t;if(k){const b=document.createElement('kbd');b.textContent=k;p.append(b)}return p}))}
// ---- in the bank: marks on the route, Ines, the tools in the pocket
const MARKPAY=250;function packJob(){heist.gear=new Set(save.gear);heist.crew=save.crew;save.gear=[];save.crew=false;persist()}
function startMarks(){const l=plan.line.length>1?judge().doors.map(d=>[d.x,d.z]):[];if(l.length)l.push(PLAN.goal);Object.assign(heist,{marks:l,markI:0,onPlan:0,hacks:heist.crew?plan.hack.map(h=>[...h]):[],coins:heist.gear?.has('coins')?5:0,tins:heist.gear?.has('tin')?2:0,coin:null})}
function planFrame(dt){const t=thief,D=q=>Math.hypot(q[0]-t.at.x,q[1]-t.at.z);for(let i=heist.markI;i<heist.marks.length;i++)if(D(heist.marks[i])<1.25){heist.markI=i+1;heist.onPlan++;sfx('pen');if(!heist.noteT&&!heist.called)tell(`On plan: ${heist.onPlan} of ${heist.marks.length}`,1.6);break}
 for(let i=0;i<heist.hacks.length;i++)if(D(heist.hacks[i])<1.8){const [x,z]=heist.hacks.splice(i,1)[0];for(const c of CAMS)if(Math.hypot(c.x-x,c.z-z)<14)c.dark=heist.t+25;tell('Ines: cameras near you are dark for 25 seconds',4);sfx('beep');break}
 const c=heist.coin;if(c&&(c.t-=dt)<0){heist.coin=null;hear(c.m.position.clone(),10)}}
function throwCoin(){const t=thief;if(!heist.coins||t.dead||heist.game||t.grab)return;heist.coins--;t.b.g.updateMatrixWorld(true);const m=layer(thing('coin'),1),d=V(0,0,-1).applyQuaternion(camera.quaternion);m.position.setFromMatrixPosition(t.b.hold[1].matrix).applyMatrix4(t.b.g.matrixWorld);m.scale.setScalar(1.6);HEIST.add(m);d.y+=.22;toss(m,d.normalize().multiplyScalar(9.5));heist.coin={m,t:1.0};tell(heist.coins+(heist.coins===1?' coin':' coins')+' left',1.5)}
function useTin(){const t=thief,full=5+kit.vest;if(!heist.tins||t.dead||heist.game||t.grab||t.hp>=full)return;heist.tins--;t.hp=Math.min(full,t.hp+2);if(t.b.m)t.b.m.lame=0;sfx('bag');tell(heist.tins?'Patched up. Enough left for once more':'Patched up. The tin is empty',2);hud()}
function force(){const n=heist.near;if(heist.gear?.has('crow')&&n&&n.force&&!heist.game)n.force()}
fitKit();Object.assign(thief.look,save.look)
