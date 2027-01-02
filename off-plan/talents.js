'use strict'
// What a class can do, what it has learned, and what a job teaches it. Pure rules: no picture, nothing saved to disk here (test: node talents.test.js)
// An effect is read in the game with perk('is_bull') for the class itself and perk('sk_fresh') for a skill
const TALENT=[
 {id:'bull',name:'The Bull',tag:'Strongman',price:0,passive:'Carries one extra bag.',ability:{name:'Through the door',line:'He charges and smashes a wooden door off its hinges. Whoever stands behind it goes down. Very loud.'},paths:[
   {name:'Bruiser',skills:[{id:'shoulder',name:'Gatecrasher',line:'The charge breaks iron gates too, and steel doors on the second try.'},
    {id:'follow',name:'Follow through',line:'The charge floors everybody behind the door, not just one.'},
    {id:'bellow',name:'Bellow',line:'After the charge he roars: people drop to the floor, guards cannot look for three seconds.'},
    {id:'skittles',name:'Skittles',line:'Whoever he knocks over takes the next one down too.'},
    {id:'rooted',name:'Rooted',line:'Bullets do not stop him or slow him, and cannot touch him while he charges.'},
    {id:'wrecking',name:'Wrecking ball',line:'Wooden doors break when he simply runs into them.'}]},
   {name:'Hauler',skills:[{id:'hauler',name:'Over the shoulder',line:'Carries a body across his shoulders at walking pace, and his bags as well.'},
    {id:'hurl',name:'Long throw',line:'G throws a full bag across a room, into the truck or to a partner, who catches it.'},
    {id:'special',name:'Special delivery',line:'A thrown bag floors whoever it hits.'},
    {id:'sender',name:'Return to sender',line:'G throws the body he carries. Whoever it hits goes down.'},
    {id:'paper',name:'Paper armour',line:'Full bags on his back stop shots from behind. Each one costs a few notes.'},
    {id:'freight',name:'Freight train',line:'Loaded, he runs as fast as ever, and whoever he runs into goes down.'}]}],v:2},
 {id:'cat',name:'The Cat',tag:'Cat burglar',price:0,passive:'Crouches at full walking pace and stays silent.',ability:{name:'Melt away',line:'For six seconds she runs without a sound, and eyes need three times as long to be sure of her.'},paths:[
   {name:'Shadow',skills:[{id:'longshadow',name:'Long shadow',line:'Melt away lasts nine seconds.'},
    {id:'lens',name:'Under the lens',line:'Cameras need twice as long to notice her.'},
    {id:'goneagain',name:'Gone again',line:'Once out of sight, a chase ends in half the time.'}]},
   {name:'Paws',skills:[{id:'lightfingers',name:'Light fingers',line:'Pockets small things without slowing down.'},
    {id:'nowhere',name:'Out of nowhere',line:'While melted, she can take a guard down from the front.'},
    {id:'counter',name:'Over the counter',line:'Space: she slides over desks and counters.'}]}],
  crown:{id:'secondskin',name:'Second skin',line:'A clean takedown refills Melt away at once.'}},
 {id:'ear',name:'The Ear',tag:'Safecracker',price:0,passive:'While his hands are in a lock or safe, a ring at the edge of the picture shows who is coming and from where.',ability:{name:'Listen',line:'For eight seconds he sees everyone near him through the walls, as they move, while still free to act.'},paths:[
   {name:'Hearing',skills:[{id:'thinwalls',name:'Thin walls',line:'Listen reaches twice as far and through floors.'},
    {id:'boss',name:'That was the boss',line:'Listening also marks who carries keys.'},
    {id:'warning',name:'Warning bell',line:'Warns him once per job, just before a guard sees him.'}]},
   {name:'Fingers',skills:[{id:'magictouch',name:'Magic touch',line:'The first lock of every job opens at a touch.'},
    {id:'steadydrill',name:'Steady drill',line:'The drill makes half the noise.'},
    {id:'secondnature',name:'Second nature',line:'A slip at a lock or safe no longer sets him back.'}]}],
  crown:{id:'byheart',name:'By heart',line:'Listen stays on for as long as he is working on a lock or safe.'}},
 {id:'face',name:'The Face',tag:'Con artist',price:0,passive:'The first time in a job that somebody doubts him, they believe his excuse. A disguise survives it too.',ability:{name:'Smooth talk',line:'He talks to one guard or staff member, points, and they walk there and stay 20 seconds. Not with a gun or mask out.'},paths:[
   {name:'Talk',skills:[{id:'longstory',name:'Long story',line:'They stay away for 35 seconds.'},
    {id:'youtwo',name:'You two',line:'Smooth talk sends off two people at once.'},
    {id:'lendme',name:'Lend me those',line:'Whoever he talks to hands over their keys.'}]},
   {name:'Charm',skills:[{id:'regular',name:'Regular customer',line:'Staff areas: guards give him an extra warning.'},
    {id:'twoexcuses',name:'Two excuses',line:'The passive works twice per job.'},
    {id:'forgetface',name:'Forget my face',line:'Once per job, a witness loses his description.'}]}],
  crown:{id:'quickchange',name:'Quick change',line:'Once per job he puts on the uniform of a guard he took down.'}},
 {id:'conjurer',name:'The Conjurer',tag:'Stage magician',price:150000,passive:'The first two bodies in every job vanish under her cape, so nobody ever finds them.',ability:{name:'The double',line:'Leaves a cut-out of herself behind. For eight seconds everybody who was after her goes for that.'},paths:[
   {name:'Stage',skills:[{id:'papercrowd',name:'Paper crowd',line:'The double lasts 14 seconds.'},
    {id:'finale',name:'Grand finale',line:'It bursts into smoke when somebody reaches it.'},
    {id:'encore',name:'Encore',line:'Two doubles before she has to recharge.'}]},
   {name:'Sleeve',skills:[{id:'emptyhouse',name:'Empty the house',line:'Four bodies vanish, not two.'},
    {id:'upsleeve',name:'Up the sleeve',line:'Everybody is slower to notice what she steals.'},
    {id:'dove',name:'Dove',line:'A dove flies out of a takedown, and heads near her turn to look at it.'}]}],
  crown:{id:'trade',name:'Trade places',line:'Press again while the double stands, and she swaps places with it.'}},
 {id:'major',name:'The Major',tag:'Old soldier',price:500000,passive:'In cover he starts to heal at once and reloads twice as fast.',ability:{name:'Steady now',line:'Time slows to a third for four seconds while he aims.'},paths:[
   {name:'Trigger',skills:[{id:'deepbreath',name:'Deep breath',line:'Steady now lasts six seconds.'},
    {id:'everyround',name:'Every round',line:'Shots in slow time go exactly where he points.'},
    {id:'onemore',name:'One more',line:'Each enemy put down gives half a second back.'}]},
   {name:'Command',skills:[{id:'handsup',name:'Hands up',line:'A lone guard surprised at gunpoint gives up.'},
    {id:'onyourfeet',name:'On your feet',line:'Hurt crew get up again by themselves, once.'},
    {id:'holdline',name:'Hold the line',line:'Dutch and Vera aim better while near him.'}]}],
  crown:{id:'nottoday',name:'Not today',line:'The first time he would die, he drops to one knee, time slows, and he fights on.'}}]
const LONGCOST=[200,400,650,900,1200,1500,1800,2100,2400],costOf=c=>c.crown?SKILLCOST:LONGCOST,FORK=3 // the new trees
const SKILLCOST=[100,150,200,250,300,400,500] // by how many the class already has
const CLASSREADY={bull:1,cat:1,ear:1,face:1,conjurer:1} // who can be picked: the four free ones ALWAYS (Abraham). The others stand in the line-up but are not in town yet
const KNACKREADY={bull:1,cat:1,ear:1,face:1,conjurer:1},HABITREADY={bull:1,cat:1,ear:1,face:1,conjurer:1} // whose ability and skills work, and whose passive
const habit=c=>HABITREADY[c.id]?c.passive:'Comes with the next update.'
const classInfo=id=>TALENT.find(c=>c.id===id)
const classMine=(save,id)=>{const c=classInfo(id);return!!c&&(!c.price||!!save.owned&&Object.hasOwn(save.owned,id)&&save.owned[id]===1)}
function buyClass(save,id){const c=classInfo(id);if(!c||!CLASSREADY[id]||classMine(save,id)||!(save.money>=c.price))return false;save.money-=c.price;save.owned={...save.owned,[id]:1};return true}
// the first class anybody picks knows what the places won so far have taught
function pickClass(save,id,places){if(!CLASSREADY[id]||!classMine(save,id))return false;if(!save.cls&&!Object.keys(save.skill||{}).length){const xp=places.reduce((a,p,i)=>a+(save.done&&Object.hasOwn(save.done,p)&&save.done[p]>0?2*(100+20*i):0),0);save.skill={[id]:{xp,own:[],v:classInfo(id).v||1}}}save.cls=id;return true}
const skillFree=(save,id)=>{const s=classInfo(id)&&save.skill?.[id];return s?Math.max(0,s.xp-costOf(classInfo(id)).slice(0,s.own.length).reduce((a,n)=>a+n,0)):0}
function skillState(save,id,skill){const c=classInfo(id),own=c&&save.skill?.[id]?.own||[];if(!c||!classMine(save,id))return'shut';if(own.includes(skill))return'own';if(!KNACKREADY[id])return'shut';const all=c.paths.flatMap(p=>p.skills.map(s=>s.id)),path=c.paths.map(p=>p.skills.map(s=>s.id)).find(p=>p.includes(skill)),need=skill===c.crown?.id?all:path?.slice(0,path.indexOf(skill));if(!need||!need.every(s=>own.includes(s)))return'shut';if(!c.crown&&path.indexOf(skill)>=FORK&&c.paths.some(p=>!p.skills.some(s=>s.id===skill)&&p.skills.slice(FORK).some(s=>own.includes(s.id))))return'closed';return skillFree(save,id)>=costOf(c)[own.length]?'open':'poor'}
function buySkill(save,id,skill){if(skillState(save,id,skill)!=='open')return false;save.skill[id].own.push(skill);return true}
// o: index (of the place), won, first, quiet, guise, blown, top, loud, hired, home
function jobXP(o){const base=100+20*(Number.isInteger(o.index)&&o.index>0?o.index:0),rows=[];if(!o.won)rows.push(['A lesson learned',Math.round(base*.2)]);else{const q=Math.round(base*.25);if(o.first)rows.push(['First time here',base]);else rows.push(['The job',Math.round(base/2)]);if(o.quiet)rows.push(['No alarm',q]);if(o.guise&&!o.blown)rows.push(['Disguise held',q]);if(o.top)rows.push(['The big prize',q]);if(o.used>1)rows.push(['Own tricks used',q]);if(o.loud&&o.hired>0&&o.home>=o.hired)rows.push(['Everybody home',q])}return{total:rows.reduce((a,r)=>a+r[1],0),rows}}
function awardJob(save,o){if(!classInfo(save.cls))return null;const r=jobXP(o),s=save.skill||(save.skill={}),c=s[save.cls]||(s[save.cls]={xp:0,own:[],v:classInfo(save.cls).v||1});c.xp=Math.min(1e6,c.xp+r.total);return r}
// whatever lies in a save, as something the rules above can trust
function cleanTalents(raw){const get=(o,k)=>{try{return o&&typeof o==='object'&&Object.hasOwn(o,k)?o[k]:undefined}catch{}},out={cls:null,skill:{},owned:{}},R=get(raw,'skill'),O=get(raw,'owned')
 for(const c of TALENT){if(c.price&&get(O,c.id)===1)out.owned[c.id]=1;const s=get(R,c.id);if(!s||typeof s!=='object')continue;const xp=get(s,'xp'),had=get(s,'own'),has=id=>{try{return Array.isArray(had)&&had.includes(id)}catch{return false}},own=[]
  if((get(s,'v')||1)!==(c.v||1)){out.skill[c.id]={xp:Number.isFinite(xp)?Math.min(1e6,Math.max(0,Math.floor(xp))):0,own,v:c.v||1};continue}
  const line=c.paths.map(p=>{const n=p.skills.findIndex(q=>!has(q.id));return p.skills.slice(0,n<0?p.skills.length:n).map(q=>q.id)});if(!c.crown&&line.every(l=>l.length>FORK))line[1].length=FORK;{const l=line.splice(0).flat();line.push(...l)}if(c.crown&&line.length===6&&has(c.crown.id))line.push(c.crown.id)
  if(line.length)for(const id of had)if(line.includes(id)&&!own.includes(id))own.push(id);out.skill[c.id]={xp:Number.isFinite(xp)?Math.min(1e6,Math.max(0,Math.floor(xp))):0,own,v:c.v||1}}
 const k=get(raw,'cls');if(typeof k==='string'&&classMine(out,k)&&CLASSREADY[k])out.cls=k;return out}
function addTalents(F,save){const c=classInfo(save.cls);if(!c)return;const add=k=>F[k]=(F[k]||0)+1;add('is_'+c.id);for(const s of save.skill?.[c.id]?.own||[])add('sk_'+s)}
if(typeof module!=='undefined')module.exports={CLASSREADY,KNACKREADY,TALENT,SKILLCOST,classInfo,classMine,buyClass,pickClass,skillFree,skillState,buySkill,jobXP,awardJob,cleanTalents,addTalents}
