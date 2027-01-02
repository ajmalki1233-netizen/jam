'use strict'
// What the tailor and the tool wall sell besides the plain goods in rules.js and base.js. Every place adds its own and nothing ever leaves the list.
// A place's goods go on sale once that place is open. Its disguises only fool people there; its tools and upgrades work everywhere.
// A map file adds its own next to MAPS.x, outside the function:  WARES.x={guises:{},tools:[],upgrades:[]}  Ids must be new.
// guises: name, pass (the first line of a job in it, by day and by night), cost, line, body, swap (SUITS), hat, extra, near (metres at which a guard looks twice), and if wanted
//   bags:1 (a full bag looks right), busy:1 (staff do not mind you at a lock or a register), keys:1 (carries the staff keys)
// tools: id, name, cost, line, fx     upgrades: id, name, steps [[cost,line],...], fx (what each step adds)
// fx, all of them add up: police (seconds later), hush (share of the step noise gone), tubes (canvases more), mags, plates, tins, coins, lives (hits that should have killed),
//   cosh (takedowns faster), paint (cameras to paint over), boom (charges), gift (bags nobody minds by day), art, till (worth more), light (share of the load gone),
//   wind (heals sooner), calm (a theft is out of sight sooner), face (metres closer in disguise), dial (numbers fewer on a small safe), pace (runs faster), pad (wounds do not slow you)
// a tool may carry decoy:{m (model), n (how many), wait, reach, sound, rings, blind (seconds)}: N sets one down
const WARES={
 any:{guises:{},
  tools:[
   {id:'cosh',name:'A leather cosh',cost:1500,line:'Takedowns take half the time',fx:{cosh:1}},
   {id:'clock',name:'Two alarm clocks',cost:1000,line:'N sets one down. It rings six seconds later and guards go and look',decoy:{m:'alarmclock',n:2,wait:6,reach:16,sound:'bell',rings:4}},
   {id:'paint',name:'Three pots of black paint',cost:1500,line:'Look at a camera and throw from across the room. It sees nothing after that. Enough for three',fx:{paint:3}},
   {id:'belt',name:'A cartridge belt',cost:1500,line:'Two more magazines',fx:{mags:2}},
   {id:'radio',name:'A police radio',cost:6000,after:1,line:'The police come 25 seconds later',fx:{police:25}},
   {id:'gel',name:'Two blasting charges',cost:5000,after:2,line:'X blows open a steel door or a small safe. Very loud',fx:{boom:2}}],
  upgrades:[
   {id:'wind',name:'Second wind',steps:[[15000,'You start to mend after four seconds, not seven']],fx:[{wind:3}]},
   {id:'pad',name:'Horsehair padding',steps:[[30000,'Wounds no longer slow you down']],fx:[{pad:1}]},
   {id:'wave',name:'A man at the exchange',after:2,steps:[[40000,'The police always come 15 seconds later'],[120000,'Another 15 seconds']],fx:[{police:15},{police:15}]}]},
 hardware:{
  guises:{shophand:{name:'Shop hand',pass:['You are the shop hand. Registers and locks are your job','You are the shop hand, back for stock. Keep clear of the watchman'],cost:1500,line:'Staff let you work at registers and locks',body:'overall',swap:'red',near:5.5,busy:1},
   salesman:{name:'Travelling salesman',pass:['You are a travelling salesman. Nobody minds a full case','You are a salesman who stayed late. Let nobody look close'],cost:2500,line:'His cases are always full. Nobody minds a bag',body:'suit',swap:'cream',hat:'bowler',near:4.8,bags:1}},
  tools:[
   {id:'gloves',name:'Kid gloves',cost:250,line:'What you take is out of sight twice as fast',fx:{calm:1}},
   {id:'strap',name:'A piano strap',cost:300,line:'Full bags weigh a quarter less',fx:{light:.25}}],
  upgrades:[
   {id:'knees',name:'Rubber heels',steps:[[2000,'Your steps carry a fifth less far']],fx:[{hush:.2}]},
   {id:'pot',name:'A pot of paint in your coat',steps:[[3500,'Paint one camera blind on every job']],fx:[{paint:1}]}]},
 store:{
  guises:{shopman:{name:'Shop assistant',pass:['You are a shop assistant. Registers and locks are your business','You are on the night stocktake. Keep your distance from guards'],cost:5000,line:'Staff let you work at registers and locks',body:'clerk',swap:'sea',near:5,busy:1},
   carrier:{name:'Delivery man',pass:['You are the delivery man. Carry all the bags you like','You are the night delivery. Bags look right, a close look does not'],cost:8500,line:'Nobody minds the bags you carry',body:'overall',swap:'mustard',hat:'cap_flat',near:4.5,bags:1},
   shopeye:{name:'Store detective',pass:['You are the store detective. You have the staff keys','You are the detective on late watch. Guards must come very close'],cost:13000,line:'Has the staff keys. Guards must be very close to doubt you',body:'suit',swap:'charcoal',hat:'bowler',near:2.6,keys:1}},
  tools:[
   {id:'gift',name:'Wrapping paper',cost:600,line:'By day your first bag looks like shopping',fx:{gift:1}},
   {id:'harness',name:'A removal man’s harness',cost:900,line:'Full bags weigh half as much',fx:{light:.5}}],
  upgrades:[
   {id:'till',name:'A shopkeeper’s eye',steps:[[4500,'You find a quarter more in every register']],fx:[{till:.25}]},
   {id:'calm',name:'A false pocket',steps:[[6000,'What you take is out of sight twice as fast']],fx:[{calm:1}]}]},
 station:{
  guises:{porter:{name:'Station porter',pass:['You are a station porter. Bags are your whole job','You are the night porter. Trundle on, but not under a guard’s nose'],cost:6500,line:'Carrying bags is his whole job',body:'uniform',swap:'red',hat:'cap_kepi',near:5,bags:1},
   fitter:{name:'Track fitter',pass:['You are the track fitter. Doors and locks are your work','You are on night repairs. Keep a few steps off the guards'],cost:9000,line:'Staff expect him to be busy with doors and locks',body:'overall',swap:'teal',hat:'cap_flat',near:4.2,busy:1},
   inspector:{name:'Ticket inspector',pass:['You are the ticket inspector. No guard stops you','You are the inspector off the last train. Guards hardly look'],cost:16000,line:'Has the staff keys, and no guard stops him',body:'uniform',swap:'charcoal',hat:'cap_kepi',extra:'glasses',near:2.4,keys:1}},
  tools:[
   {id:'fog',name:'Two fog signals',cost:800,line:'N sets one down. The bang draws guards from far away',decoy:{m:'fogsignal',n:2,wait:4,reach:30,sound:'shot2',rings:1}},
   {id:'whistle',name:'A pocket timetable',cost:1100,line:'You know when they change shift. The police come 35 seconds later',fx:{police:35}}],
  upgrades:[
   {id:'back',name:'A porter’s back',steps:[[8000,'Every load weighs a quarter less']],fx:[{light:.25}]},
   {id:'pace',name:'Boots for a late train',steps:[[7000,'You run a tenth faster'],[15000,'Another tenth']],fx:[{pace:.1},{pace:.1}]}]},
 museum:{
  guises:{attendant:{name:'Museum attendant',pass:['You are a museum attendant. Locks and drawers are your job','You are the late attendant. Guards look twice within four metres'],cost:8000,line:'Staff let you work at locks and drawers',body:'uniform',swap:'sea',hat:'cap_kepi',near:4,busy:1},
   restorer:{name:'Picture restorer',pass:['You are the picture restorer. Bags and tools look right on you','You are restoring through the night. Keep clear of the guards'],cost:12000,line:'Bags and tools look right on him',body:'overall',swap:'charcoal',hat:'beret',near:4.2,bags:1,busy:1},
   professor:{name:'Visiting professor',pass:['You are the visiting professor. You hold the staff keys','You are the professor who lost track of time. Guards hardly dare ask'],cost:19000,line:'Has the staff keys. Guards hardly dare to ask',body:'portly',swap:'mustard',extra:'glasses',near:2.3,keys:1}},
  tools:[
   {id:'felt',name:'Felt overshoes',cost:700,line:'Your steps make almost no sound',fx:{hush:.7}},
   {id:'tubes',name:'Two canvas tubes',cost:600,line:'Carry four paintings, not two',fx:{tubes:2}}],
  upgrades:[
   {id:'art',name:'A private collector',steps:[[9000,'Paintings bring two fifths more']],fx:[{art:.4}]},
   {id:'dial',name:'A locksmith’s notebook',steps:[[12000,'Small safes need one number fewer']],fx:[{dial:1}]}]},
 studio:{
  guises:{cowboy:{name:'Film cowboy',pass:['You are one more film cowboy on the way to the set','You are a cowboy on the night shoot. Guards barely look'],cost:7000,line:'One more extra on his way to the set. Guards barely look',body:'suit',swap:'mustard',hat:'stetson',near:3.4},
   stagehand:{name:'Stagehand',pass:['You are a stagehand. Bags and tools look right on you','You are striking the set tonight. Do not brush past the guards'],cost:14000,line:'Bags and tools look right on him',body:'overall',swap:'sea',hat:'cap_flat',near:3.8,bags:1,busy:1},
   filmmaker:{name:'Film director',pass:['You are the film director. Nobody tells you where to stand','You are the director on a late take. Guards hardly question you'],cost:22000,line:'Has the staff keys. Nobody tells him where to stand',body:'rollneck',swap:'charcoal',hat:'beret',extra:'glasses',near:2.1,keys:1}},
  tools:[
   {id:'flash',name:'Two flash pans',cost:900,line:'N sets one down. Everyone who sees the flash is blind for six seconds',decoy:{m:'flashpan',n:2,wait:2.5,reach:11,sound:'dive',rings:1,blind:6}},
   {id:'squib',name:'A stuntman’s vest',cost:1500,line:'The first hit that should kill you does not',fx:{lives:1}}],
  upgrades:[
   {id:'face',name:'Greasepaint',steps:[[10000,'Every disguise holds a metre closer']],fx:[{face:1}]},
   {id:'purse',name:'A stunt bag',steps:[[8000,'One more first aid tin and five more coins when you pack them']],fx:[{tins:1,coins:5}]}]},
 casino:{
  guises:{croupier:{name:'Croupier',pass:['You are a croupier. Sweep a table or work a lock','You are the croupier counting up. Keep a table between you and guards'],cost:9500,line:'Staff let you sweep a table or work at a lock',body:'clerk',swap:'red',near:3.6,busy:1},
   musician:{name:'Band musician',pass:['You are in the band. Nobody asks what is in the case','You are the musician after the last set. Stay off the guards’ toes'],cost:15000,line:'Nobody asks what is in the case',body:'suit',swap:'cream',extra:'tache',near:3.4,bags:1},
   roller:{name:'High roller',pass:['You are the high roller. Guards call you sir','You are the last high roller in the house. Guards hardly look'],cost:26000,line:'Has the staff keys, and guards call him sir',body:'portly',swap:'charcoal',hat:'fedora',extra:'glasses',near:2,keys:1}},
  tools:[
   {id:'marbles',name:'Two bags of marbles',cost:1000,line:'N sets one down. It spills after three seconds and guards nearby go and look',decoy:{m:'marblebag',n:2,wait:3,reach:18,sound:'chink',rings:3}},
   {id:'spats',name:'Silk-soled spats',cost:1300,line:'Half the noise, and full bags weigh a quarter less',fx:{hush:.5,light:.25}}],
  upgrades:[
   {id:'sleeve',name:'A card sharp’s sleeve',steps:[[13000,'What you take is out of sight twice as fast']],fx:[{calm:1}]},
   {id:'nerve',name:'A poker face',steps:[[14000,'Every disguise holds half a metre closer'],[21000,'And another half']],fx:[{face:.5},{face:.5}]}]},
 liner:{
  guises:{steward:{name:'Cabin steward',pass:['You are a cabin steward. Luggage is your business','You are the night steward. A bag raises no eyebrow'],cost:11000,line:'Carries luggage from morning to night. Nobody minds the bags',body:'uniform',swap:'cream',near:3.4,bags:1},
   stoker:{name:'Stoker',pass:['You are a stoker. Bags and tools look right below the water','You are the stoker on night watch. Keep clear of the guards'],cost:16500,line:'Bags and tools look right on him below the water',body:'overall',swap:'charcoal',hat:'cap_flat',near:3.6,bags:1,busy:1},
   mate:{name:'Second officer',pass:['You are the second officer. Guards salute you','You are the officer of the night watch. Guards salute in the dark too'],cost:29000,line:'Has the staff keys, and guards salute',body:'uniform',swap:'sea',hat:'cap_kepi',near:1.9,keys:1}},
  tools:[
   {id:'foghorn',name:'Two foghorn cartridges',cost:1400,line:'N sets one down. Three long blasts draw guards from half the ship',decoy:{m:'foghorn',n:2,wait:5,reach:34,sound:'bell',rings:3}},
   {id:'oilskin',name:'An oilskin with a lead lining',cost:1900,line:'Two more armour plates, and wounds no longer slow you',fx:{plates:2,pad:1}}],
  upgrades:[
   {id:'legs',name:'Sea legs',steps:[[15000,'You run a tenth faster']],fx:[{pace:.1}]},
   {id:'duty',name:'A friend at the customs house',steps:[[19000,'The police always come 20 seconds later']],fx:[{police:20}]}]},
 airport:{
  guises:{loader:{name:'Baggage loader',pass:['You are a baggage loader. Every bag belongs in your hands','You are on the night baggage shift. Bags look right on you'],cost:13000,line:'Every bag in the world belongs in his hands',body:'overall',swap:'mustard',hat:'cap_flat',near:3.3,bags:1,busy:1},
   captain:{name:'Airline captain',pass:['You are an airline captain. Walk as if you are late','You are the captain off the night flight. Guards doubt you only close up'],cost:21000,line:'Nobody stops a captain who looks late',body:'uniform',swap:'charcoal',hat:'cap_kepi',near:2.2},
   customsman:{name:'Customs officer',pass:['You are the customs officer. Any case is yours to open','You are customs on night duty. With those keys nobody argues'],cost:32000,line:'Has the staff keys, and may open any case he likes',body:'uniform',swap:'sea',hat:'cap_kepi',extra:'glasses',near:1.8,keys:1,busy:1}},
  tools:[
   {id:'flare',name:'Two runway flares',cost:1700,line:'N sets one down. Everyone who looks is blind for eight seconds',decoy:{m:'runwayflare',n:2,wait:2.5,reach:14,sound:'dive',rings:1,blind:8}},
   {id:'trolley',name:'A folding trolley',cost:2100,line:'Full bags weigh three fifths less',fx:{light:.6}}],
  upgrades:[
   {id:'papers',name:'Real papers',steps:[[18000,'Every disguise holds half a metre closer']],fx:[{face:.5}]},
   {id:'timetable',name:'The tower’s timetable',steps:[[22000,'The police always come 20 seconds later']],fx:[{police:20}]}]},
 palace:{
  guises:{footman:{name:'Royal footman',pass:['You are a royal footman. Nobody minds what you carry','You are the footman on the late bell. Carry on, head down'],cost:15000,line:'Carries trays, trunks and secrets. Nobody minds his hands',body:'uniform',swap:'red',near:3.2,bags:1,busy:1},
   ambassador:{name:'Foreign ambassador',pass:['You are a foreign ambassador. Guards bow before they look','You are the ambassador who stayed after dinner. Guards bow first'],cost:24000,line:'Guards bow before they look',body:'portly',swap:'sea',extra:'tache',near:2},
   equerry:{name:'The king’s equerry',pass:['You are the king’s equerry. One look of yours opens the rest','You are the equerry on a night errand. Few dare stop you'],cost:36000,line:'Has the staff keys, and one look of his opens the rest',body:'uniform',swap:'mustard',hat:'cap_kepi',near:1.6,keys:1,busy:1}},
  tools:[
   {id:'spurs',name:'Two clockwork mice',cost:2000,line:'N sets one down. Maids scream, guards come from two rooms away',decoy:{m:'clockmouse',n:2,wait:3,reach:22,sound:'chink',rings:5}},
   {id:'velvet',name:'Velvet slippers',cost:2400,line:'Your steps make a fifth of the noise',fx:{hush:.8}}],
  upgrades:[
   {id:'collar',name:'A duke who collects',steps:[[25000,'Paintings bring a third more']],fx:[{art:.33}]},
   {id:'deep',name:'Deep coat pockets',steps:[[21000,'Every load weighs a quarter less'],[30000,'What you take is out of sight twice as fast']],fx:[{light:.25},{calm:1}]}]},
 mint:{
  guises:{printer:{name:'Printer',pass:['You are a printer. Nobody asks why you stand at a press','You are the night-shift printer. Stay an arm and a half off the guards'],cost:17000,line:'Ink to the elbows. Nobody asks why he stands at a press',body:'overall',swap:'sea',near:3,busy:1},
   cashier:{name:'Paper merchant',pass:['You are the paper merchant. Nobody weighs your rolls','You are the merchant with a late delivery. Heavy rolls look right'],cost:25000,line:'Comes and goes with heavy rolls. Nobody weighs them',body:'suit',swap:'mustard',hat:'bowler',near:2.8,bags:1},
   inspector2:{name:'Treasury inspector',pass:['You are the Treasury inspector. Everybody looks busy','You are the inspector on a night visit. Guards stand up straight'],cost:40000,line:'Has the staff keys, and everybody looks busy when he comes',body:'suit',swap:'charcoal',hat:'bowler',extra:'glasses',near:1.5,keys:1,busy:1}},
  tools:[
   {id:'buzzer',name:'Two factory bells',cost:2600,line:'N sets one down. Everybody thinks the shift is over and goes to look',decoy:{m:'factorybell',n:2,wait:5,reach:30,sound:'bell',rings:5}},
   {id:'apron',name:'A printer’s lead apron',cost:3000,line:'Three more armour plates',fx:{plates:3}}],
  upgrades:[
   {id:'union',name:'A word with the union',steps:[[28000,'The police always come 25 seconds later']],fx:[{police:25}]},
   {id:'eye',name:'A banker’s loupe',steps:[[26000,'Registers bring a quarter more, and small safes need one number fewer']],fx:[{till:.25,dial:1}]}]},
 reserve:{
  guises:{soldier:{name:'Sergeant of the guard',pass:['You are the sergeant of the guard. Use the loud voice','You are the sergeant on night rounds. Few question you'],cost:30000,line:'Boots, belt and a loud voice. Nobody asks a sergeant anything',body:'uniform',swap:'leaf',hat:'cap_kepi',near:2.2,busy:1},
   assayer:{name:'Assayer',pass:['You are the assayer. Of course you walk about with bags','You are the assayer weighing late. Bags look right on you'],cost:26000,line:'Weighs the gold, so of course he walks about with bags',body:'suit',swap:'cream',extra:'glasses',near:2.8,bags:1},
   auditor:{name:'Auditor of the treasury',pass:['You are the auditor of the treasury. Every man looks busy','You are the auditor counting after dark. Guards must be very close'],cost:48000,line:'Has the staff keys, and every man in the fort looks busy when he comes',body:'suit',swap:'charcoal',hat:'bowler',extra:'glasses',near:1.4,keys:1,busy:1}},
  tools:[
   {id:'bugle',name:'Two clocks that sound like a bugle',cost:3200,line:'N sets one down. Half the fort falls in for a parade that is not there',decoy:{m:'bugleclock',n:2,wait:6,reach:34,sound:'bell',rings:6}},
   {id:'steelvest',name:'A vest out of the armoury',cost:4200,line:'Four more armour plates',fx:{plates:4}}],
  upgrades:[
   {id:'general',name:'A general who owes you',steps:[[36000,'The police always come 30 seconds later']],fx:[{police:30}]},
   {id:'porter',name:'The back of a gold porter',steps:[[34000,'Every load weighs a quarter less']],fx:[{light:.25}]}]}}
// what a place adds costs by what the place pays: disguises and upgrades, and tools, which were cheap, three times that
const DEAR={bank:1.2,station:1.6,museum:2,studio:2.6,casino:3.5,liner:4.5,airport:6,palace:8,mint:10,reserve:12},dear=(n,at,k=1)=>{if(!DEAR[at])return n;n*=DEAR[at]*k;const s=10**Math.max(1,Math.floor(Math.log10(n))-1);return Math.round(n/s)*s}
const waresOf=k=>Object.entries(WARES).flatMap(([at,w])=>k==='guises'?Object.entries(w.guises||{}).map(([id,g])=>[id,{...g,cost:dear(g.cost,at),at}]):(w[k]||[]).map(o=>({...o,...(o.steps?{steps:o.steps.map(([c,l])=>[dear(c,at),l])}:{cost:dear(o.cost,at,3)}),at})))
// ---- on sale: the plain goods first, then the place you are planning for, then the others that are open
const placeOf=id=>PLACES.find(p=>p.id===id),onSale=at=>!at||at==='any'||!!placeOf(at)&&(at===PLACE.id||placeOpen(placeOf(at))),fits=k=>!!GUISES[k]&&(!GUISES[k].at||GUISES[k].at===PLACE.id)
const myGuises=()=>Object.keys(save.guises).filter(fits)
function shelves(rows){const at=r=>r.at&&r.at!=='any'?r.at:'',own=rows.some(r=>!r.done&&at(r)===PLACE.id),l=[PLACE.id,'',...PLACES.map(p=>p.id).filter(id=>id!==PLACE.id)];return l.flatMap(id=>{const q=rows.filter(r=>!r.done&&at(r)===id&&onSale(id));return q.length&&(id||own)?[{head:id?(id===PLACE.id?'For this job: ':'For ')+placeOf(id).name:'For every job'},...q]:q})}
// ---- what it all adds up to in a job
const perk=k=>heist.fx?.[k]||0
function fitWares(base){const F=heist.fx={},add=o=>{for(const k in o)F[k]=(F[k]||0)+o[k]};for(const u of UPGRADES)if(u.fx)for(let i=0;i<(save.own[u.id]||0);i++)add(u.fx[i]);addTalents(F,save);heist.decoys=[];if(!base)for(const t of TOOLS)if(heist.gear?.has(t.id)){if(t.fx)add(t.fx);if(t.decoy)for(let i=0;i<t.decoy.n;i++)heist.decoys.push(t.decoy)}for(const o of [...decoys,...blasts])HEIST.remove(o.m);decoys.length=blasts.length=0;heist.lives=perk('lives');heist.paint=perk('paint');heist.boom=perk('boom')}
// ---- N: a decoy at your feet
const decoys=[],blasts=[]
function setDecoy(){const t=thief;if(!heist.decoys?.length||t.dead||t.grab||heist.game||heist.over)return;const d=heist.decoys.shift();gesture('put',d.m);const m=layer(thing(d.m),1);m.position.set(t.at.x+Math.sin(t.yaw)*.4,rise(t.at.x,t.at.z),t.at.z+Math.cos(t.yaw)*.4);{const p=push(m.position.clone(),.09);m.position.x=p.x;m.position.z=p.z}m.position.y=rise(m.position.x,m.position.z);m.rotation.y=t.yaw+Math.PI;HEIST.add(m);decoys.push({...d,m,u:d.wait});sfx('chink',t.at,.6);tell(heist.decoys.length?`Set. ${heist.decoys.length} left`:'Set. That was the last one',1.8)}
function lure(at,r){for(const g of folks)if(armed(g)&&awake(g)&&!g.gone&&['walk','seek','search'].includes(g.state)&&farTo(g.at,at)<r){if(g.state!=='search')g.state='seek';g.spot=null;g.last=at.clone();g.wait=.5;g.route=null;g.seekT=0;g.see=Math.max(g.see,.35);sfx('huh',g.at)}}
function waresFrame(dt){potsFrame(dt);for(const g of folks)if(g.blind>0)g.blind-=dt
 for(let i=decoys.length-1;i>=0;i--){const o=decoys[i],at=o.m.position;o.m.visible=o.u>1e8||o.rings<(o.r0??(o.r0=o.rings))||o.wait-o.u>.34;if((o.u-=dt)>0){if(o.m0==='mouse'||(o.m0=o.m.geometry===shapes.clockmouse?'mouse':'x')==='mouse'){const a=o.a0??(o.a0=o.m.rotation.y),q=(o.wait-o.u)*2.2;o.m.rotation.y=a+Math.sin(q)*2.2;slabAt.copy(at);slabAt.x+=Math.sin(o.m.rotation.y)*dt*.55;slabAt.z+=Math.cos(o.m.rotation.y)*dt*.55;push(slabAt,.07);at.x=slabAt.x;at.z=slabAt.z;if((o.k_=(o.k_||0)-dt)<0){o.k_=.16;sfx('tick',at,.35)}continue}if(o.u<.8&&o.m.children)o.m.rotation.z=.05*Math.sin(o.u*60)*(o.blind?0:1);continue}sfx(o.sound,at);if(o.blind){printMat.uniforms.wash.value.set(1,.96,.82,.55);const p=at.clone().setY(at.y+.3);for(const g of folks)if(awake(g)&&g.at.distanceTo(at)<o.reach&&clearLine(V(g.at.x,g.at.y+1.6,g.at.z),p,true)){g.blind=o.blind;if(armed(g)&&['walk','seek'].includes(g.state)){g.state='seek';g.last=at.clone();g.wait=o.blind;g.route=null}}}else lure(at,o.reach);if(--o.rings>0)o.u=1.1;else if(o.wait>5)o.u=1/0;else{decoys.splice(i,1);HEIST.remove(o.m)}}
 for(let i=blasts.length-1;i>=0;i--){const o=blasts[i];if((o.u-=dt)>0){const k=Math.ceil(o.u*2);if(k!==o.k){o.k=k;sfx('beep',o.m.position)}continue}blasts.splice(i,1);HEIST.remove(o.m);const at=o.m.position;sfx('shot2',at);sfx('force',at);sfx('thump',at);thief.shake=Math.max(thief.shake||0,1.6*clamp(1.3-thief.at.distanceTo(at)/9));smokes.push({p:at.clone().setY(rise(at.x,at.z)),t:6});if(smokes.length>3)smokes.shift();o.open();hear(at,34);if(Math.hypot(thief.at.x-at.x,thief.at.z-at.z)<1.9){if(heist.game)endGame();hurtThief(V(thief.at.x-at.x,0,thief.at.z-at.z).normalize())}}}
// ---- X with a charge: what `at` is on goes open three seconds later
function blast(at,yaw,open){if(!(heist.boom>0)||blasts.some(b=>b.m.position.distanceTo(at)<.5))return;heist.boom--;gesture('press_');const m=layer(thing('charge'),1);m.position.copy(at);m.rotation.y=yaw;HEIST.add(m);blasts.push({m,u:3,open});sfx('bag',at);tell('Three seconds. Get back',2.4)}
const boomDoor=d=>{const s=d.flat?Math.sign(thief.at.z-d.z)||1:Math.sign(thief.at.x-d.x)||1;blast(V(d.x+(d.flat?0:s*.07),rise(d.x,d.z)+.95,d.z+(d.flat?s*.07:0)),d.flat?(s>0?0:Math.PI):s*Math.PI/2,()=>{unlock(d);d.want=1})}
function boomSafe(s){blast(s.dial.clone().addScaledVector(s.n,.03).add(V(0,-.12,0)),s.a,()=>{if(!s.done)openSafe(s,true)})}
// black paint: thrown at a camera that is looked at, from up to fourteen metres
const pots=[];function lensFor(){if(!(heist.paint>0))return null;const o=camera.position,d=V(0,0,-1).applyQuaternion(camera.quaternion),from=headOf();let best=null,bd=.11;for(const c of CAMS){if(!c.on||c.dark>1e8||c.potted)continue;const p=c.head.position,v=p.clone().sub(o),l=v.length(),far=p.distanceTo(from);if(far>14||far<.6)continue;const a=Math.acos(clamp(v.dot(d)/l,-1,1));if(a>bd||!clearLine(from,p.clone().lerp(from,.25/far),true))continue;bd=a;best=c}
 return best&&{say:`Throw paint at the camera (${heist.paint} left)`,do(){const t=thief,c=best;heist.paint--;c.potted=true;gesture('toss_');t.b.g.updateMatrixWorld(true);const a=V().setFromMatrixPosition(t.b.hold[1].matrix).applyMatrix4(t.b.g.matrixWorld),m=layer(thing('paintpot'),1);HEIST.add(m);pots.push({m,c,a,u:0,T:.16+a.distanceTo(c.head.position)/15});sfx('toss',t.at,.7)}}}
function potsFrame(dt){for(let i=pots.length-1;i>=0;i--){const o=pots[i],p=o.c.head.position,k=Math.min(1,(o.u+=dt)/o.T);o.m.position.lerpVectors(o.a,p,k);o.m.position.y+=Math.sin(k*Math.PI)*.06*o.T*12;o.m.rotation.x+=dt*11;if(k<1)continue;pots.splice(i,1);HEIST.remove(o.m);const c=o.c;c.dark=1e9;c.see=0;sfx('thud',p,.8);sfx('toss',p,.5)
  // over the lens, down the case, and a burst of drops
  const g=c.blot=new THREE.Group,to=o.a.clone().sub(p).applyQuaternion(c.head.quaternion.clone().invert()).normalize();for(const [s,x,y,z] of [[.30,0,0,.155],[.16,.07,-.10,.16],[.12,-.08,-.13,.165],[.10,.02,-.20,.17]]){const q=flatThing(ragged(21,.42,(s*999|0)+i),'black');q.scale.set(s,s*(y<-.05?1.5:1),1);q.position.set(x,y,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),to)).addScaledVector(to,z);q.quaternion.setFromUnitVectors(V(0,0,1),to);q.layers.set(2);g.add(q)}c.head.add(g);for(let n=0;n<12;n++)throwBit(specks,p,V(rnd(-1.4,1.4),rnd(-.4,1.6),rnd(-1.4,1.4)),rnd(.012,.030),false);if(!heist.over)tell('That one sees nothing any more',2)}}
