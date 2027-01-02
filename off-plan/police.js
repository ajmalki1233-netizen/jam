'use strict'
// The police: what they send fits what they were told. Somebody where he should not be: one car, two officers who say stop and carry stun guns. A robbery: two cars.
// Shots or blood: wave after wave, each one bigger and better armed than the last. They come to look for somebody, and only know who when one of them has seen it
const cars=[],GATES=[[-6.4,MAP.h+8.5],[EDGE-1.6,MAP.h+8.5]],COPS=['pike','doyle','hayes','kowal','reyes','marsh'];let copN=0
function callPolice(silent,g){if(g){heist.report=(g.last||g.from||g.at).clone();if(g.saw)heist.known.add(g.saw)}if(heist.called)return;heist.called=true;heist.loud=true;heist.clock=(MAP.police||120)+((heist.phonesCut||heist.crew)&&!silent?30:0)+(heist.hire?.moe?40:0)+(typeof perk==='function'?perk('police'):0);if(!silent)sfx('bell');raise(1);tell(silent?MAP.say.alarm:heist.crime<2?'Somebody called the police: one car is on its way':'The police are on their way',5)}
// ---- who comes. stun: stun gun, cop: revolver, coat: detective with a pistol, heavy: shotgun, riot: shotgun, thick vest, does not hang back
const FORCE={stun:{body:'cop',hp:3},cop:{body:'cop',hp:4},coat:{body:'coat',hp:4},heavy:{body:'heavy',hp:5},riot:{body:'heavy',hp:8}}
const MIX=[['cop','cop','stun','coat'],['cop','heavy','coat','cop','stun'],['heavy','coat','cop','heavy'],['riot','heavy','coat','heavy'],['riot','riot','heavy','coat']]
const waveSize=n=>heist.crime<2?2:heist.crime<3?4:Math.min(16,4+2*n),aliveMost=()=>heist.crime<3?4:Math.min(slow>17?6:8,5+heist.push)
function sendWave(n){heist.push=n;heist.due=[];const m=heist.crime<2?['stun']:MIX[Math.min(n,MIX.length-1)];for(let i=0;i<waveSize(n);i++)heist.due.push(m[i%m.length]);heist.waveAs=heist.crime;heist.rest=false;heist.gap=0;heist.waveT=0;if(n){sfx('siren');tell(n<2?'More police':n<3?'Even more police, and they brought shotguns':'They are sending everybody',3.5)}}
// the stun gun: the pistol with a fat yellow nose
const stunNose=(()=>{const f=new Faces;f.box('mustard',-.021,.022,.03,.021,.078,.165);f.box('black',-.023,.040,.165,.023,.062,.172);f.box('black',-.0215,.030,.07,.0215,.036,.13);return f})()
function sendCop(x,z,type='cop'){const c0=carFree(openCell(x,z));if(c0>=0)[x,z]=spot(c0);const n=copN++,F=FORCE[type],g=addFolk('cop',{name:'an officer',who:COPS[n%6],body:F.body,path:[[x,z]]});g.hp=F.hp;g.type=type;g.riot=type==='riot';if(type==='stun'){g.arm='stun';if(g.b.gun.kind!=='pistol'){g.b.gun.removeFromParent();giveGun(g.b,'pistol')}const m=layer(stunNose.mesh(),1);g.b.gun.add(m)}
 g.state='search';g.wary=1;g.done=0;g.wait=rnd(.2,.9);g.cool=rnd(1,2);const at=heist.t-heist.contactT<12&&heist.contactAt||heist.report;g.last=at?vague(at,14):V(PLAN.start[0],0,PLAN.start[1]);if(heist.known.has(lookNow()))g.saw=lookNow()
 // in twos; the fourth of a robbery keeps the door
 const p=folks.filter(o=>o!==g&&o.kind==='cop'&&awake(o)&&!o.pal&&!o.led&&!o.post&&!o.away).pop();if(p){g.pal=p;p.led=1}if(heist.crime>1&&n%6===3&&!heist.push)g.post=[PLAN.start[0]+1.2,PLAN.start[1]+.6];return g}
function sendCar(i){const m=layer(thing('copcar'),0),to=PLAN.truck[0]+(i?14.6:-12.4);ROOM.street.add(m);m.rotation.y=i?-Q:Q;const c={m,x:i?EDGE+2:-10,z:MAP.h+7.9,to,i,v:0,block:{x0:0,x1:0,z0:MAP.h+6.9,z1:MAP.h+8.9,y0:0,y1:1.5,low:true,solid:m}};m.position.set(c.x,0,c.z);cars.push(c);sfx('siren')}
function dropCar(c){c.m.removeFromParent();nav.park(c.block,false);for(const s of HASH.values()){const i=s.indexOf(c.block);if(i>=0)s.splice(i,1)}}
function carsFrame(dt){for(const c of cars)if(!c.there){const left=c.to-c.x,s=Math.sign(left);c.v=near(c.v,Math.min(11,Math.abs(left)*1.3+.4),4,dt);c.x+=s*c.v*dt;c.m.position.x=c.x;for(const l of fixed)if(l.rooms.has('street')&&!l.sun&&l.on!==false&&Math.abs(l.pos.x-c.x)<7)l.fresh=false;if(Math.abs(left)<.12){c.there=true;heist.cameT=heist.t;/* whoever saw it and is still here tells them now */if(!c.i)for(const g of folks)if(g.saw&&awake(g)&&g.state!=='held')heist.known.add(g.saw);Object.assign(c.block,{x0:c.x-2.4,x1:c.x+2.4});inHash(c.block);solid3.pop();nav.park(c.block);for(const k of [-1,1]){const t=heist.due.shift();if(t){const g=sendCop(c.x+k,MAP.h+6.2,t);if(k<0)heist.lead=g}}
  if(!c.i)tell(heist.crime<2?'Two officers. They want a word, not a fight':heist.known.has(lookNow())||thief.mask?'The police are here':'The police are here. They are searching and do not know your face',4.5)}}}
function policeFrame(dt){if(!heist.called)return;const was=heist.clock;heist.clock-=dt;if(was>0&&heist.clock<=0){sendWave(0);sendCar(0);if(heist.crime>1)sendCar(1)}carsFrame(dt);if(heist.clock>0||!cars.some(c=>c.there))return
 if(heist.lead){bark(heist.lead,'arrive',true);heist.lead=null}
 const cops=folks.filter(g=>g.kind==='cop'&&awake(g)&&!g.away),quiet=heist.t-Math.max(heist.contactT,heist.cameT||0)
 // it turned out worse than they were told: those who can shoot are sent for
 if(heist.crime>heist.waveAs&&!(heist.gap>0)){heist.gap=heist.waveAs<2?9:14;heist.waveAs=heist.crime;if(!cars[1])sendCar(1)}
 if(heist.gap>0&&(heist.gap-=dt)<=0)sendWave(heist.push+1)
 // a wave is beaten, and who does that to officers gets no more small calls: a breath, and then a bigger one. After blood they keep sending more anyway
 else if(heist.crime>2&&!(heist.gap>0)&&(heist.waveT+=dt)>80&&heist.push<9)sendWave(heist.push+1)
 else if(!(heist.gap>0)&&!heist.due.length&&cops.length<=(heist.push>1?1:0)&&cars.every(c=>c.there)){heist.gap=Math.max(6,12-heist.push*2);heist.rest=true;raise(3);heist.waveAs=3;if(!cars[1])sendCar(1)}
 // fallen officers far off and out of sight are taken away, so new ones can always come
 if(folks.length>=30){const i=folks.findIndex(g=>g.kind==='cop'&&g.state==='down'&&g!==thief.drag&&g.at.distanceTo(thief.at)>9&&!clearLine(camera.position,V(g.at.x,g.at.y+.4,g.at.z)));if(i>=0)removeFolk(folks.splice(i,1)[0])}
 heist.spawn=(heist.spawn||0)-dt;if(heist.due.length&&cars.every(c=>c.there)&&cops.length<aliveMost()&&heist.spawn<0&&folks.length<36){heist.spawn=rnd(1.2,3)*(heist.push?1:1.6);heist.cameT=heist.t;const g=GATES.slice().sort((a,b)=>Math.hypot(b[0]-thief.at.x,b[1]-thief.at.z)-Math.hypot(a[0]-thief.at.x,a[1]-thief.at.z))[rnd()<.7?0:1];sendCop(g[0],g[1],heist.due.shift())}
 // a word to whoever still stands about
 if(!thief.mask&&(heist.wordT=(heist.wordT||0)-dt)<0){heist.wordT=2;const g=cops.find(g=>g.state==='search'&&far2(g.at,thief.at)<4.5&&!g.word&&wrong(g)<.2&&eyesOn(g));if(g){g.word=1;bark(g,'outside')}}
 // nobody was hurt and nobody is there: they go again
 if(heist.crime<2&&quiet>55&&cops.length&&cops.every(g=>g.state==='search')){bark(cops[0],'leave',true);tell('The police found nobody and are leaving',4);cops.forEach((g,i)=>{g.away=GATES[i%2].slice();g.route=null;g.last=null;g.wait=i*.5});heist.called=heist.loud=false;heist.crime=0;heist.known.clear();for(const c of cars){c.leave=1}heist.tips.length=0;for(const g of folks)if(awake(g)&&g.kind!=='cop'){g.saw=null;g.wary=0;g.callT=0;if(armed(g)&&['search','seek','hunt'].includes(g.state))calm(g)}}}
// cars of officers who left drive off by themselves once nobody is near them
function carsLeave(dt){for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(!c.leave||folks.some(g=>g.away&&!g.gone))continue;if(c.leave===1){c.leave=2;c.v=0;dropCar(c);ROOM.street.add(c.m);sfx('drive',c.m.position)}c.v=Math.min(9,c.v+4*dt);c.x+=(c.i?-1:1)*c.v*dt;c.m.position.x=c.x;if(c.x<-9||c.x>EDGE+3){c.m.removeFromParent();cars.splice(i,1)}}}
