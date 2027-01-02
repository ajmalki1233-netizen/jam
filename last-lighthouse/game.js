'use strict'
const menu=document.querySelector('#menu'),flare=document.querySelector('#flare'),hud=document.querySelector('#hud'),touch=document.querySelector('#touch')
const strip=document.querySelector('#strip'),scope=document.querySelector('#scope'),notice=document.querySelector('#notice'),prompt=document.querySelector('#prompt'),lookHint=document.querySelector('#look'),guide=document.querySelector('#guide')
let device=matchMedia('(pointer:coarse)').matches?'touch':'mouse'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const normal={day:300,night:180},short={day:60,night:36}
const settings={graphics:100,sens:45,invert:false,brightness:50,master:65,effects:70,steady:false,fast:false}
// The first five nights: [seconds in, kind, compass side in degrees (positive is west)]. plan() writes every night after them.
const schedules=[
 [[12,0,-24],[46,1,34],[80,0,36],[102,1,-62],[132,4,10]],
 [[8,0,36],[26,1,-72],[34,1,-40],[52,8,-20],[55,8,-8],[58,4,14],[72,0,-40],[84,2,62],[92,1,20],[116,5,-28],[124,4,50],[136,8,34],[139,8,44],[146,1,-60]],
 [[6,1,30],[12,0,-34],[24,2,-96],[32,1,-60],[44,8,70],[47,8,82],[54,5,42],[60,0,21],[68,4,70],[76,3,-20],[86,9,6],[98,1,-58],[108,2,58],[118,0,-46],[122,8,-10],[125,8,4],[130,5,8],[138,4,-80],[146,1,40]],
 [[5,1,72],[9,5,40],[16,0,0],[28,2,-108],[34,1,-70],[40,4,-40],[48,7,-28],[63,0,-22],[68,1,64],[74,5,-52],[80,4,10],[90,9,58],[98,2,76],[106,1,48],[114,0,-62],[118,8,-44],[121,8,-30],[126,5,24],[131,2,-84],[137,4,46],[145,1,-36]],
 [[4,0,-38],[8,5,60],[14,1,30],[25,2,-100],[29,10,2],[32,4,-70],[46,3,-34],[50,0,46],[55,2,80],[60,1,8],[63,7,54],[65,5,-60],[71,4,34],[86,6,-8],[92,1,64],[100,10,-26],[103,5,40],[109,0,-50],[120,2,-90],[128,1,70],[131,9,24],[133,5,-30],[138,4,0],[145,2,52],[151,1,14]]
]
const encounters=[
 {name:'Cargo ship',call:'horn',text:'Lost in the dark. Condense the light on it to guide it past the rocks.',window:33,hold:3.6,r0:107,r1:75,mid:2},
 {name:'Lurker',text:'Swims low and fast, then runs like a crocodile. The condensed light burns it.',window:26,hold:2,r0:72,r1:10,damage:22,mid:1},
 {name:'Climber',text:'Six legs, and it remembers the way up. Burn it before it lands.',window:32,hold:3,r0:78,r1:8.1,damage:30,mid:2.6},
 {name:'Mimic',call:'mimic',text:'It wears a mast and a lamp to look like a ship. It is not a ship.',window:29,hold:2.7,r0:80,r1:8.1,damage:27,mid:2},
 {name:'Drifter',text:'Drifts in on the fog. If it reaches the lamp it drinks your oil.',window:34,hold:1.5,r0:64,r1:6.3,damage:8,drink:18,mid:4},
 {name:'Skitter pack',text:'Three at once, all claws. Keep the light on them.',window:24,hold:2.3,r0:62,r1:6.4,damage:20,mid:1},
 {name:'Leviathan',text:'As old as the rock. Burn it until it lets go.',window:44,hold:7.5,r0:96,r1:46,damage:55,mid:8},
 {name:'Hammerbull',text:'Two tons of temper that hauls itself up the beach. Slow to burn.',window:40,hold:5,r0:74,r1:10.1,damage:42,mid:1.6},
 {name:'Mudleaper',text:'Small and quick, and never alone. One touch of the light turns it.',window:17,hold:1.1,r0:60,r1:6.4,damage:12,mid:.8},
 {name:'Stilt',text:'Wades where others swim, and steps over spikes and walls.',window:46,hold:4.2,r0:92,r1:9.3,damage:34,mid:1.5},
 {name:'Cloak ray',text:'Flies through the water and walks on its wrists. Burns best once it is ashore.',window:28,hold:2.6,r0:84,r1:7.1,damage:26,mid:.8}
]
// Weather by night: how thick the mist lies, how hard it rains, lightning or not.
const weather=[[.8,0,0],[1.5,0,0],[1.1,.5,0],[2,.25,0],[1.2,1,1]]
const sky=()=>weather[data.day<6?data.day-1:data.day%5?(data.seed+data.day*3)%4:4]
// Seeded dice, so a saved run keeps the nights it was dealt.
const dice=n=>()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const threat=[0,1,1.4,1.5,1.1,1.3,6,2.2,1,2,1.5]
let dealt={}
// The creatures and ships of a night. From the sixth on each is bigger than the last, with the Leviathan every fifth.
function plan(day=data.day){
 if(day<6)return schedules[day-1]
 const key=data.seed+':'+day;if(dealt.key===key)return dealt.list
 const roll=dice(data.seed+day*7919),side=k=>Math.round((roll()*2-1)*k),list=[0,1,2].map(i=>[4+i*51+Math.floor(roll()*5),0,side(60)]),kinds=[]
 let budget=Math.min(140,40+5.5*(day-5));if(day%5===0){list.push([80,6,side(30)]);if(day>14)list.push([34,6,side(60)]);budget-=6}
 while(budget>0){const kind=[1,1,2,3,4,5,5,7,8,8,9,10][Math.floor(roll()*12)];kinds.push(kind);budget-=threat[kind]}
 kinds.forEach((kind,i)=>{const at=6+146*(i+roll()*.8)/kinds.length,az=side(kind===9?70:105);list.push([at,kind,az]);if(kind===8)list.push([at+2.5,8,az+12])})
 dealt={key,list:list.sort((a,b)=>a[0]-b[0])};return dealt.list
}
const fresh=()=>({day:1,phase:'day',left:300,hp:100,tank:58,fed:75,crates:2,bench:0,loose:[],hands:[],wash:[],holes:[],
 stock:[['oilcan','demijohn'],['loaf','tin'],['scrap','gear','pipe']],fitted:[],plan:'',sites:{},seed:Math.floor(Math.random()*1e6),retried:false,saved:0,repelled:0,delivered:0,today:0,guided:[],ended:'',fast:false})
let data=fresh(),best=0,stored=false,screen='title',state='title',heading=0,pitch=0,wantHeading=0,wantPitch=0,aim=false
let squeeze=false,tight=0,beamYaw=0,beamTip=-.12
let clock=0,night=0,events=[],progress=0,keys={},carry=false,tool=false,job=null,craft=null,meal=null,sleepy=0,flash=0,damageTilt=0,noticeText='',target,startedAt=0,last=0
let x=0,z=34,height=0,visualHeight=0,vx=0,vz=0,touchMove,touchLook,dragLook=false,gamepad=[]
try{
 const saved=JSON.parse(localStorage.lastLighthouse||'null')
 if(saved?.settings)for(const k in settings)if(typeof settings[k]===typeof saved.settings[k])settings[k]=typeof settings[k]==='number'?clamp(saved.settings[k],0,100):saved.settings[k]
 if(Number.isInteger(saved?.best)&&saved.best>0)best=saved.best
 const d=saved?.data,known=(list,book)=>Array.isArray(list)&&list.every(id=>Object.hasOwn(book,id))
 if(d&&Number.isInteger(d.day)&&d.day>=1&&d.day<1e4&&(d.seed===undefined||Number.isInteger(d.seed)&&d.seed>=0)&&(!d.plan||Object.hasOwn(upgrades,d.plan))&&(!d.sites||typeof d.sites==='object'&&Object.entries(d.sites).every(([id,n])=>Object.hasOwn(upgrades,id)&&Number.isInteger(n)&&n>=0&&n<6))&&['day','night'].includes(d.phase)&&['left','hp','tank','fed','crates','bench','saved','repelled','delivered','today'].every(k=>Number.isFinite(d[k])&&d[k]>=0)
  &&Array.isArray(d.stock)&&d.stock.length===3&&d.stock.every((l,k)=>known(l,goods)&&l.every(id=>goods[id].kind===k))&&known(d.loose,goods)&&known(d.hands,goods)&&known(d.fitted,upgrades)&&(d.guided===undefined||Array.isArray(d.guided)&&d.guided.every(Number.isInteger))
  &&Array.isArray(d.wash)&&d.wash.every(w=>Array.isArray(w)&&tideline[w[0]]&&Object.hasOwn(goods,w[1]))
  &&Array.isArray(d.holes)&&d.holes.every(h=>h&&mendSpots[h.spot]&&Number.isFinite(h.harm)&&h.harm>=0)){
   data={...fresh(),...d};stored=true
   // Jobs used to have up to five parts: one that was further along than today's last part keeps just that part to do.
   for(const id in data.sites)data.sites[id]=Math.min(data.sites[id],stepsOf(id)-1)
   // Saves from before upgrades were paid for when chosen: pay for the plan now, or drop it.
   if(data.plan&&data.sites[data.plan]===undefined){const cost=upgrades[data.plan].cost;if(!data.fitted.includes(data.plan)&&data.stock[2].length>=cost){data.stock[2].splice(-cost);data.sites[data.plan]=0}else data.plan=Object.keys(data.sites)[0]||''}
 }
}catch{}
// what the player picked on the Jam site, or in here before. Mouse speed 1 there is the .0021 turn per step the other games use
if(window.jamSettings){const s=jamSettings.of('last-lighthouse');Object.assign(settings,{graphics:100,sens:45,invert:false,master:65,steady:false});if('graphics' in s)settings.graphics=Math.min(1,s.graphics)*100;if('volume' in s)settings.master=s.volume*100;if('mouse' in s)settings.sens=(.0021*s.mouse-.00075)/.000027;if('invert' in s)settings.invert=s.invert;if('shake' in s)settings.steady=!s.shake}
function share(k){
 const [name,v]={graphics:['graphics',settings.graphics/100],master:['volume',settings.master/100],sens:['mouse',(.00075+.000027*settings.sens)/.0021],invert:['invert',settings.invert],steady:['shake',settings.steady?0:1]}[k]||[]
 if(name)window.jamSettings?.set('last-lighthouse',name,v)
}
let dusk=null
// A meal or repair already paid for still counts when a save, dawn or dusk cuts it short.
function owed(d){
 if(meal)d.fed=Math.min(100,d.fed+feeds(meal)*(3-meal.bites)/3)
 if(job){const h=d.holes.find(h=>h.spot===job.hole.spot);d.hp=Math.min(hull(),d.hp+h.harm);h.harm=0}
 return d
}
function persist(){
 try{
   let record=owed({...structuredClone(data),crates:data.crates+Number(carry)})
   if(state==='night'&&dusk&&!data.ended)record=dusk
   localStorage.lastLighthouse=JSON.stringify({settings,best,data:record});stored=true
 }catch{}
}
const duration=()=>data.fast?short:normal
const has=id=>data.fitted.includes(id),total=k=>data.stock[k].reduce((n,id)=>n+goods[id].n,0)
const hull=()=>data.fitted.reduce((n,id)=>n+(upgrades[id].hp||0),100),tankSize=()=>has('tank')?120:72,room=()=>has('satchel')?6:3
const feeds=m=>goods[m.id].n*(m.hot?1.5:1)*(has('smoke')?1.25:1)
// Hungry work is slow work: 1 when fed, less when hungry, least when starving.
const vigour=()=>data.fed>20?1:data.fed>0?.8:.62
const seconds=()=>Math.max(0,Math.ceil(data.left))
function message(text,secs=3.8){noticeText=text;flash=secs}
let audio,bus,echo,grit
function unlock(){
 if(!window.AudioContext)return
 if(!audio){
   audio=new AudioContext();bus=audio.createGain();const soft=audio.createDynamicsCompressor();soft.threshold.value=-16;soft.ratio.value=5;bus.connect(soft).connect(audio.destination)
   grit=audio.createBuffer(1,audio.sampleRate*2.5,audio.sampleRate);grit.getChannelData(0).forEach((_,i,a)=>a[i]=Math.random()*2-1)
   // One generated echo of open water and stone gives every sound the same place to live in.
   const rate=audio.sampleRate,tail=audio.createBuffer(2,rate*2.4,rate);for(let c=0;c<2;c++){const d=tail.getChannelData(c);let low=0;for(let i=0;i<d.length;i++){const t=i/d.length;low+=(Math.random()*2-1-low)*(.55-.45*t);d[i]=low*(1-t)**3.2}}
   const room=audio.createConvolver();room.buffer=tail;echo=audio.createGain();echo.gain.value=.34;echo.connect(room).connect(bus);startAmbience();loadStones();loadCries()
 }
 if(audio.state==='suspended')audio.resume()
}
// cues (sounds.js): layers of [wave, from Hz, to Hz, delay, length, level, lowpass, attack]
function sound(id,wait=0,loud=1,pan=0){
 if(!audio||!settings.effects||!cues[id])return
 for(const [wave,f0,f1,delay,dur,level,low,attack] of cues[id]){
   const t=audio.currentTime+wait+delay,g=audio.createGain(),noise=wave==='n',o=noise?audio.createBufferSource():audio.createOscillator()
   let from=o,freq=o.frequency
   if(noise||low){
     const f=from=audio.createBiquadFilter();o.connect(f)
     if(noise){o.buffer=grit;o.loop=true;f.type='bandpass';f.Q.value=1.2;freq=f.frequency}else{f.type='lowpass';f.frequency.value=low}
   }
   if(!noise)o.type={s:'sine',t:'triangle',w:'sawtooth',q:'square'}[wave]
   freq.setValueAtTime(f0,t);freq.exponentialRampToValueAtTime(f1,t+dur)
   const peak=Math.max(.0002,level*settings.effects*.0052*loud)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+Math.min(attack,dur*.9));g.gain.exponentialRampToValueAtTime(.0001,t+dur)
   if(pan){const side=audio.createStereoPanner();side.pan.value=pan;from.connect(g).connect(side);side.connect(bus);side.connect(echo)}else{from.connect(g).connect(bus);g.connect(echo)}
   o.start(t,noise?Math.random()*2:undefined);o.stop(t+dur+.02)
 }
}
function lock(){
 // May be refused (embedded page, too soon after Esc); drag-look and the HUD hint cover that.
 if(device!=='touch'&&graphics)try{renderer.domElement.requestPointerLock()?.catch(()=>{})}catch{}
}
const locked=()=>graphics&&document.pointerLockElement===renderer.domElement
function show(id,title,copy=''){
 screen=id;keys={};touchMove=touchLook=null;dragLook=false
 if(id!=='play'&&document.pointerLockElement)document.exitPointerLock()
 menu.hidden=id==='play';hud.hidden=id!=='play';touch.hidden=id!=='play'||device!=='touch'
 menu.className=id==='title'?'title':''
 menu.innerHTML='<article>'+title+(copy?'<p>'+copy+'</p>':'')+'</article>'
 return menu.firstChild
}
function button(name,action,primary=false){
 const b=document.createElement('button');b.textContent=name;b.className=primary?'go':''
 b.onclick=()=>{unlock();sound('start');action()};menu.firstChild.append(b);return b
}
function title(back){
 state='title';clearMotion();for(const o of [...vessels,...beasts.flat()])o.visible=false
 const nights=n=>n+(n>1?' nights':' night'),old=stored&&!data.ended
 show('title','<h1><img src="title.webp" alt="The Last Lighthouse"></h1>','<span class="lead">'+(old?(data.phase==='night'?'Night ':'Day ')+data.day+', and the lamp is waiting.':'Keep the last light on a dark coast.')+(best?'<br>Your best: '+nights(best)+'.':'')+'</span>')
 if(back!==true)menu.classList.add('fresh')
 if(!graphics){menu.firstChild.insertAdjacentHTML('beforeend','<p>WebGL is unavailable. Enable hardware acceleration or try another browser.</p>');return}
 let first;if(old)first=button('Continue',()=>start(false),true)
 const anew=button('New watch',()=>old?confirmNew():start(true),!old);first??=anew
 button('Settings',()=>options(()=>title(true)))
 if(stored||best)button('Erase data',confirmErase)
 menu.querySelectorAll('button').forEach((b,i)=>b.style.setProperty('--n',i));first.focus({preventScroll:true})
}
function confirmErase(){
 show('confirm','<h2>Put out the light for good?</h2>',(stored&&!data.ended?'Your watch on '+(data.phase==='night'?'night ':'day ')+data.day+', everything you built':'Everything you built')+(best?' and your best of '+best+(best>1?' nights':' night'):'')+' will be erased. There is no way to get it back.')
 const keep=button('Keep everything',()=>title(true),true);button('Erase it all',eraseAll);keep.focus()
}
// An empty record is written over the old one, not just taken away: a signed-in player's account would put a missing save back.
function eraseAll(){
 try{localStorage.lastLighthouse=JSON.stringify({settings,best:0,data:null})}catch{}
 let left=null;try{left=JSON.parse(localStorage.lastLighthouse||'null')}catch{}
 if(left?.data||left?.best){show('confirm','<h2>Nothing was erased</h2>','This browser did not let the game change its save.');button('Back',()=>title(true),true);return}
 data=fresh();best=0;stored=carry=tool=false;dusk=null
 // The lamp dies, the coast goes black, and after a breath it is lit again for a new keeper.
 show('confirm','');menu.className='out';sound('unfocus');lampOut=calm()?.6:3.2
}
let lampOut=0,titleTurn=2.2
// The keeper's waltz, in D minor: a chord for every bar, and the tune as [beat, note, beats]. The concertina and the music box take turns with it.
const waltzChords={d:[38,57,62,65],b:[34,58,62,65],g:[43,58,62,67],a:[33,57,61,64],f:[41,57,60,65],c:[36,55,60,64]},waltzBars='dddbgdaadfcbgdad',waltzTune=[[[0,69,2],[2,74,1]],[[0,77,2],[2,76,1]],[[0,74,2],[2,69,1]],[[0,70,3]],[[0,67,2],[2,70,1]],[[0,69,2],[2,65,1]],[[0,64,1],[1,65,1],[2,67,1]],[[0,69,3]],[[0,69,2],[2,74,1]],[[0,77,2],[2,79,1]],[[0,76,2],[2,72,1]],[[0,74,3]],[[0,70,1],[1,74,1],[2,79,1]],[[0,77,2],[2,74,1]],[[0,76,1],[1,73,1],[2,69,1]],[[0,74,3]]]
let tuneOut=null,tuneBar=0,tuneNext=0
function waltzVoice(kind,note,at,secs,loud){
 const hz=440*2**((note-69)/12),g=audio.createGain(),box=kind==='box',parts=box?[[1,1],[3.01,.28],[6.2,.09]]:[[1,.5],[1.006,.5]];g.connect(tuneOut)
 let into=g;if(!box){into=audio.createBiquadFilter();into.type='lowpass';into.frequency.value=Math.min(2200,hz*3.2);into.connect(g)}
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(loud,at+(box?.004:.09));if(box)g.gain.exponentialRampToValueAtTime(.0002,at+secs);else{g.gain.setValueAtTime(loud,at+Math.max(.1,secs-.12));g.gain.linearRampToValueAtTime(0,at+secs+.1)}
 for(const [k,v] of parts){const o=audio.createOscillator(),q=audio.createGain();o.type=box?'sine':'sawtooth';o.frequency.value=hz*k;q.gain.value=v;o.connect(q).connect(into);o.start(at);o.stop(at+secs+.15)}
}
function titleTune(){
 if(audio?.state!=='running')return
 const t=audio.currentTime,beat=.68
 if(!tuneOut){tuneOut=audio.createGain();tuneOut.gain.value=0;tuneOut.connect(bus);const wet=audio.createGain();wet.gain.value=.9;tuneOut.connect(wet).connect(echo)}
 tuneOut.gain.setTargetAtTime(lampOut>0?0:1,t,lampOut>0?.15:.8);if(lampOut>0)return
 if(tuneNext<t){tuneNext=t+.3;tuneBar=0}
 while(tuneNext<t+.4){
  const i=tuneBar%16,box=(tuneBar>>4)%2===1,[root,...tri]=waltzChords[waltzBars[i]];tuneBar++
  waltzVoice('reed',root+12,tuneNext,beat*2.7,.05);for(const k of [1,2])tri.forEach((n,j)=>waltzVoice('box',n+12,tuneNext+beat*k+j*.02,.9,.035))
  for(const [at,n,l] of waltzTune[i])box?waltzVoice('box',n+12,tuneNext+at*beat,1.9,.16):waltzVoice('reed',n,tuneNext+at*beat,l*beat*.96,.085)
  if(!box&&i%4===3)waltzVoice('box',tri[2]+24,tuneNext+beat*2.5,1.6,.06)
  tuneNext+=beat*3
 }
}
const titleWake=()=>{if(state==='title'&&graphics&&audio?.state!=='running')unlock()};for(const e of ['pointerdown','keydown'])addEventListener(e,titleWake,true)
// The light itself, seen in the night air. Only the title shows it: in play the player stands behind it.
const shaft=graphics&&(()=>{const m=new T.Mesh(new T.CylinderGeometry(13,.75,110,48,1,true).translate(0,55,0).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{power:{value:0}},
 vertexShader:'varying vec3 n,v;varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;d=uv.y;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n,v;varying float d;uniform float power;void main(){float soft=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.82,.5)*soft*soft*pow(max(0.,1.-d),2.2)*.55*power,1.);}'}));m.frustumCulled=false;m.visible=false;beam.add(m);return m})()
// The title is a clear night. The great lamp turns, and every time it looks this way the picture and the letters catch it.
function titleStep(dt){
 night=.9;tight=0
 if(lampOut>0){lampOut-=dt;flame*=Math.exp(-7*dt);if(lampOut<=0){lampOut=0;title()}}
 else flame=mix(flame,1,1-Math.exp(-2.2*dt))
 if(!calm())titleTurn-=dt*.46;beamYaw=wrap(titleTurn);beamTip=-.045
 const here=Math.atan2(-camera.position.x,-camera.position.z),k=Math.max(0,Math.cos(wrap(beamYaw-here)))
 shaft.visible=true;shaft.material.uniforms.power.value=flame
 const on=lampHead.clone().project(camera);menu.style.setProperty('--lx',(50+50*on.x).toFixed(1)+'%');menu.style.setProperty('--ly',(50-50*on.y).toFixed(1)+'%')
 titleTune()
 menu.style.setProperty('--ray',(flame*(k**60+.18*k**6)).toFixed(3))
}
function confirmNew(){
 show('confirm','<h2>Start a new watch?</h2>','This replaces your saved run.')
 button('Start over',()=>start(true),true);button('Keep my watch',()=>title(true)).focus()
}
function start(reset){
 if(shaft)shaft.visible=false;tuneOut?.gain.setTargetAtTime(0,audio.currentTime,.25);tuneNext=0;menu.style.removeProperty('--ray');flare.className='';void flare.offsetWidth;flare.className='on';sound('ignite')
 if(carry&&!reset)data.crates++ // back to the dock, or going to the title would lose it
 carry=tool=false;if(reset){
   data=fresh();data.fast=settings.fast;data.left=duration().day;tide()
 }else if(data.phase==='night'&&dusk)data=structuredClone(dusk)
 else owed(data)
 if(data.phase==='night'){data.left=duration().night;dusk=structuredClone(data)}else dusk=null
 setupPhase();persist();resume()
}
// The night leaves things on the beach.
function tide(){
 const spots=tideline.map((_,i)=>i).sort(()=>Math.random()-.5)
 data.wash=spots.slice(0,has('rake')?9:6).map((i,n)=>[i,n<3?some(ofKind(2)):n===3?'mussels':n===4?some(ofKind(0)):some(['mussels',...ofKind(2)])])
}
function face(yaw,tip){heading=wantHeading=yaw;pitch=wantPitch=tip}
function setupPhase(){
 letGo();dread=fear=0;if(harpoonLine){scene.remove(harpoonLine.line,harpoonLine.bolt);harpoonLine=null}
 for(const o of vessels)o.scale.setScalar(shipScale)
 lookout=spin=pour=opened=tight=sleepy=0;squeeze=false;job=meal=craft=null;kindle=9;clearMotion();state=data.phase;flame=Number(state==='night');night=state==='night'?1:0;aim=false;events=[];progress=0;vx=vz=hop=hopSpeed=0
 buildRampart()
 if(state==='day'){x=0;z=data.day===1?20:15;height=visualHeight=0;face(Math.PI,-.06)}
 else{x=.79;z=-1.2;height=visualHeight=topY;face(0,-.08)}
 beamYaw=0;beamTip=-.12
 for(const o of [...vessels,...beasts.flat()])o.visible=false
}
function resume(){show('play','');lock()}
function pause(){
 if(screen!=='play')return
 show('pause','<h2>Watch paused</h2>','WASD to move · mouse to look · Shift to sprint (it makes you hungry) · Space to jump<br>E to use things · Q to eat what you are holding<br>At the light: hold the mouse button or Space to condense it · F to pour oil')
 button('Resume',resume,true);button('Settings',()=>options(pausePanel));button('Reposition',()=>{reposition();resume()});button('Title',()=>{persist();title()})
}
function pausePanel(){screen='play';pause()}
function reposition(){
 vx=vz=hop=hopSpeed=0;aim=false;craft=null;if(job)mended()
 if(state==='night'){x=.79;z=-1.23;height=visualHeight=topY}
 else {x=0;z=13.4;height=visualHeight=0}
}
function options(back){
 show('settings','<h2>Settings</h2>')
 for(const [k,label] of Object.entries({graphics:'Graphics quality',sens:'Mouse sensitivity',invert:'Invert vertical look',brightness:'Brightness',master:'Master volume',effects:'Effects volume',steady:'Reduce impact motion',fast:'Short test watch on new runs'})){
   const row=document.createElement('label'),input=document.createElement('input')
   input.type=typeof settings[k]==='boolean'?'checkbox':'range';input.checked=!!settings[k];input.value=settings[k]
   row.append(label,input);menu.firstChild.append(row)
   input.oninput=()=>{settings[k]=input.type==='checkbox'?input.checked:+input.value;if(k==='graphics'){fit=1;if(shot.samples<4){shot.samples=4;shot.dispose()}}resize();persistSettings();share(k)}
 }
 button('Back',back,true)
}
function persistSettings(){
 try{const save=JSON.parse(localStorage.lastLighthouse||'null');localStorage.lastLighthouse=JSON.stringify({data:save?.data,best,settings})}catch{}
}
// Take one thing from a list into the keeper's hands.
function pickUp(list,i,from){
 if(carry){message('Put the crate down first');return}
 if(data.hands.length>=room()){message('Hands full · '+(has('satchel')?'use something first':'take these to a shelf'));return}
 const id=list.splice(i,1)[0];data.hands.push(id);sound('lift');sound(goods[id].sound||'stock',.05);grabFrom(id,from);persist();return id
}
function store(kind){
 const mine=data.hands.filter(id=>goods[id].kind===kind).reverse();putAt(slotSpot(kind,Math.min(data.stock[kind].length,9)))
 mine.forEach((id,i)=>{
   data.hands.splice(data.hands.lastIndexOf(id),1);const slot=data.stock[kind].push(id)-1
   toss(id,()=>({...pose(right.item),s:new V3(.6,.6,.6)}),spotAt(slotSpot(kind,Math.min(slot,9)),1,slotTurn(kind,slot)),i?.34:.2,i?.16:.02,putDelay+i*.13,()=>{sound(goods[id].sound||'stock');puff(slotSpot(kind,Math.min(slot,9)),5,dust,{speed:.4,up:.3,size:.07})},slots[kind][Math.min(slot,9)])
 })
 message(mine.length>1?mine.length+' things put away':goods[mine[0]].name+' put away');persist()
}
function eat(){
 if(caught)return
 if(craft){craft=null;message('Left half built · it will wait for you');return}
 if(screen!=='play'||meal||job||sleepy>0)return
 let i=data.hands.findIndex(id=>goods[id].kind===1),id
 const at=target,where=at&&spotAt(new V3(at.x,at.y,at.z));if(i>=0)id=data.hands.splice(i,1)[0]
 else if(target?.food!==undefined)id=data.stock[1].splice(target.food,1)[0]
 else if(target?.snack)id=target.snack()
 if(id&&i<0)grabFrom(id,where)
 if(!id){message(total(1)?'Nothing to eat in your hands · the food shelf is in the cottage':'No food left · search the beach or open a crate');return}
 meal={id,t:i<0?-.5:-.34,bites:0};persist()
}
function cook(){
 if(meal||job)return
 const i=data.hands.findIndex(id=>goods[id].kind===1),id=i>=0?data.hands.splice(i,1)[0]:data.stock[1].shift()
 if(!id){message('Nothing to cook');return}
 sound('sizzle');sound('sizzle',1.35,.8);message('Cooking '+goods[id].name.toLowerCase());meal={id,t:-cookTime,bites:0,hot:true};persist()
}
function mend(hole){
 if(!tool){message('You need the toolbox from the cottage');return}
 if(!data.stock[2].length&&!data.hands.some(id=>goods[id].kind===2)){message('No scrap left to mend it with');return}
 const i=data.hands.findIndex(id=>goods[id].kind===2);if(i>=0)data.hands.splice(i,1);else data.stock[2].pop()
 job={hole,t:0,hits:0,from:{x,z,heading,pitch}};aim=false;vx=vz=0;sound('lift');sound('wood',.75);persist()
}
const inRoom=()=>z>4.1&&z<11.78&&Math.abs(x)<3&&height<1
const plain=(name,text)=>({name,text})
// Everything in view that has something to say. act is what E does.
function around(far=false){ // far: only what the lamp can pick out
 const list=[],add=(o,at,r,more)=>list.push({x:at.x,y:at.y,z:at.z,r,...o,...more}),inside=inRoom(),top=height>6
 if(!far){
 if(top){
   add(state==='day'?{name:'Lens control',text:'Turns the great lens. There is nothing to light yet.',verb:'End day early',act:useLamp}:{name:'Lens control',text:'Take the light and search the sea.',verb:'Take the light',act:useLamp},{x:.75,y:topY+.95,z:-2.45},.6)
 }else if(inside){
   if(data.loose.length)data.loose.forEach((id,i)=>add({...plain(goods[id].name,goods[id].text),id,verb:'Pick up',act:()=>pickUp(data.loose,i,spotAt(looseSpot(i))),snack:goods[id].kind===1?()=>data.loose.splice(i,1)[0]:null},looseSpot(i),.17,{lift:.1}))
   else add(carry&&!data.bench?{name:'Workbench',text:'Room for the crate.',verb:'Put the crate down',act:setCrate}:data.bench?{name:'Supply crate',text:'Nailed shut. The lid needs a good pull.',verb:'Open the crate',act:openCrate}:{name:'Workbench',text:data.plan?'Bought and waiting to be built: '+Object.keys(data.sites).map(id=>upgrades[id].name.toLowerCase()).join(', ')+'.':'Buy an upgrade, then build it by hand where it belongs.',verb:'Choose an upgrade',act:workshop},{x:-2.2,y:1.25,z:9.37},.75)
   for(let k=0;k<3;k++){
     const mine=data.hands.filter(id=>goods[id].kind===k).length,name=['Fuel shelf','Food shelf','Scrap shelf'][k]
     add({name,text:data.stock[k].length?['Oil for the lamp: '+total(0)+' measures.',data.stock[1].length+' things to eat.',data.stock[2].length+' pieces for building and mending.'][k]:['No oil left.','The pantry is empty.','No scrap left.'][k],...(mine?{verb:'Put away'+(mine>1?' '+mine+' things':''),act:()=>store(k)}:{})},{x:2.62,y:1.2,z:5.44+k*1.98},mine?1:.8)
     if(!mine)data.stock[k].slice(0,10).forEach((id,i)=>add({...plain(goods[id].name,goods[id].text),id,verb:'Take',act:()=>pickUp(data.stock[k],i,spotAt(slotSpot(k,i))),...(k===1?{food:i}:{})},slotSpot(k,i),.13,{lift:.1}))
   }
   add({name:'Keeper’s bed',text:state==='day'?'Sleep through the rest of the day.':'No sleep while the lamp is lit.',...(state==='day'?{verb:'Sleep until nightfall',act:useBed}:{})},{x:.75,y:.75,z:4.75},.85)
   const food=data.stock[1].length||data.hands.some(id=>goods[id].kind===1)
   add({name:'Iron stove',text:'A hot meal fills you half as much again.',...(food?{verb:'Cook and eat',act:cook}:{})},{x:-1.3,y:.8,z:4.86},.6)
   add({name:tool?'Toolbox place':'Toolbox',text:tool?'The toolbox lives here, by the door.':'Hammer, spanner, nails and a folding ladder. For building and mending.',verb:tool?'Put the toolbox away':'Take the toolbox',act:takeTools},{x:toolSpot.x,y:toolSpot.y+.2,z:toolSpot.z},tool?.7:.4)
 }else{
   add({name:'Supply landing',text:data.crates?data.crates+(data.crates>1?' crates':' crate')+' from the ships you guided.':'Empty until a ship gets through.',...(carry?{verb:'Put the crate back',act:useDock}:data.crates&&state==='day'?{verb:'Pick up a crate',act:useDock}:{})},{x:0,y:1.3,z:31.6},1.5,{reach:3.3})
   data.wash.forEach(([spot,id],i)=>{const at=washSpot(spot);add({...plain(goods[id].name,'Left by the tide. '+goods[id].text),id,verb:'Pick up',act:()=>{if(carry||data.hands.length>=room())return pickUp([],0);const got=[id];data.wash.splice(i,1);pickUp(got,0,spotAt(at))}},at,.5)})
 }
 if(!top&&!inside)for(const h of data.holes){const s=mendSpots[h.spot],at=mendAt(s);add(h.harm?{name:'Broken wall',text:'Something hit the tower here. Mending it gives back '+h.harm+' integrity.',verb:tool?'Mend it · 1 scrap':'Needs the toolbox',act:()=>mend(h)}:{name:'Mended wall',text:'Your work. It will hold.'},at,1.5,{reach:3.6,see:9})}
 if(state==='day'&&!carry)for(const id in data.sites){const [bx,by,bz]=buildAt[id],u=upgrades[id],n=data.sites[id];add({name:'Building site: '+u.name,text:u.text+' '+n+' of '+stepsOf(id)+' parts done.',verb:tool?(n?'Keep building':'Build it'):'Needs the toolbox',act:()=>build(id)},{x:bx,y:by,z:bz},.9,{reach:3.4,see:12})}
 for(const [name,text,sx,sy,sz,r,where] of sights)if(name!=='Iron stove'&&(where==='i')===inside&&(where==='t')===top)add({name,text},{x:sx,y:sy,z:sz},r,{see:where?3.4:6})
 }
 for(const e of events)if(!e.done&&e.seen>0)add({name:e.kind===3&&e.lit<.6?'Ship?':e.spec.name,text:e.spec.text},{x:e.model.position.x,y:e.model.position.y+e.spec.mid,z:e.model.position.z},4,{see:130})
 return list
}
function focus(){
 if(job||craft)return null
 let best=null,score=1
 const ex=aim?camera.position.x:x,ey=aim?camera.position.y:visualHeight+hop+1.67,ez=aim?camera.position.z:z
 const c=Math.cos(pitch),dx=-Math.sin(heading)*c,dy=Math.sin(pitch),dz=-Math.cos(heading)*c
 for(const o of around(aim)){
   if(aim&&!(o.see>99))continue
   const ox=o.x-ex,oy=o.y+(o.lift||0)-ey,oz=o.z-ez,d=Math.hypot(ox,oy,oz),along=ox*dx+oy*dy+oz*dz
   if(d>(o.see||4)||along<=0)continue
   // Small things win over the big thing they sit on.
   const miss=Math.hypot(ox-dx*along,oy-dy*along,oz-dz*along)/o.r;if(miss>1)continue
   const s=miss*.5+Math.min(.45,o.r*.4)+(o.act?0:.04)
   if(s<score){score=s;best=o;o.near=d<=(o.reach||2.75)}
 }
 return best
}
function interact(){
 if(caught)return
 if(craft){press();return}
 if(screen!=='play'||job||sleepy>0)return
 if(aim){aim=false;squeeze=false;sound('shutter');message('The lamp keeps burning where you left it');return}
 target=focus();if(target?.act&&target.near)target.act()
}
function useLamp(){
 if(state==='day'){
   show('confirm','<h2>Start the night?</h2>','Loose supplies go to their shelves. Sealed crates stay safe until morning.'+(data.fed<55?' <b>You are not well fed. Eat first, or you will be running down for food in the dark.</b>':''))
   button('Light the lamp',()=>{beginNight();resume()},true);button('Keep preparing',resume)
 }else{
   if(carry){message('Your hands are full');return}
   aim=true;sound('command');message('Sweep the wide light to find them. Hold to condense it.')
   // The lens swings one full turn, sweeping the whole sea, and settles where the keeper looks.
   spin=calm()?0:wrap(beamYaw-heading)+tau;beamYaw=heading;pulse=1
 }
}
function useBed(){
 show('confirm','<h2>Sleep until nightfall?</h2>','You wake at dusk and climb to the lantern. Loose supplies go to their shelves.'+(data.fed<55?' <b>You are not well fed. Eat first.</b>':''))
 button('Sleep',()=>{resume();sleepy=3.2;sound('sleep')},true);button('Stay up',resume)
}
function takeTools(){
 if(carry){message('Put the crate down first');return}
 tool=!tool;sound(tool?'lift':'metal');if(!tool)sound('wood',.08)
 message(tool?(data.plan?'Build the '+upgrades[data.plan].name.toLowerCase()+' '+buildAt[data.plan][3]:data.holes.some(h=>h.harm)?'Find the broken wall outside':'Nothing to build or mend yet · its place by the door is marked'):'Toolbox put away')
}
function useDock(){
 const top=stackSpot(Math.min(17,data.crates-Number(!carry)))
 if(carry){carry=false;data.crates++;message('Crate returned to the dock');sound('fly');sound('crate',.32);fly(courier,pose(held),spotAt(top),.4,.35,0,()=>land(top))}
 else if(data.hands.length)message('Your hands are full · put those away first')
 else{tool=false;data.crates--;carry=true;message('Take the crate to the workbench in the cottage');sound('lift');puff(top,8,dust,{speed:.9,up:.5});fly(courier,spotAt(top),()=>pose(held),.42,.3,0,()=>courier.visible=false)}
 persist()
}
function setCrate(){
 data.bench=1;carry=false;message('Crate placed');sound('fly');sound('crate',.3);fly(courier,pose(held),spotAt(benchSpot,1,Math.PI/2),.38,.4,0,()=>land(benchSpot));persist()
}
function openCrate(){
 data.bench=0;data.loose=packCrate();message('Pick things up and put them on their shelves');sound('open');opened=openTime;flights.delete(courier);courier.visible=false
 const from=benchSpot.clone();from.y+=.45
 data.loose.forEach((id,i)=>{toss(id,spotAt(from,.3),spotAt(looseSpot(i),1,i*1.7),.45,.55,.6+i*.09,()=>{puff(looseSpot(i),4,dust,{speed:.6,up:.3,size:.07});sound(goods[id].sound||'stock')},looseSlots[i])});persist()
}
function land(p){courier.visible=false;settle=.25;puff(p,14,dust,{speed:1.3,up:.4,size:.13,spread:.35})}
function workshop(){
 const pieces=total(2)
 show('work','<h2>Keeper’s workshop</h2>',pieces+' scrap on the shelf · Buy as many as you can pay for. Then take the toolbox and build each one where its hammer sign hangs, in any order.')
 const card=menu.firstChild;card.className='wide';const grid=document.createElement('div');grid.className='grid';card.append(grid)
 for(const [id,u] of Object.entries(upgrades)){
   const begun=data.sites[id],b=button('',()=>{buy(id);resume();message(u.name+': '+(tool?'build it ':'take the toolbox, then build it ')+buildAt[id][3])}),lacking=u.needs&&!has(u.needs)
   b.className='card'+(has(id)?' have':data.plan===id?' now':'');b.innerHTML='<b>'+u.name+'</b><span>'+u.text+'</span><i>'+(has(id)?'Built and working':begun!==undefined?(begun?'Half built, '+begun+' of '+stepsOf(id):'Bought · not built yet'):lacking?'Needs '+upgrades[u.needs].name.toLowerCase():u.cost+' scrap')+'</i>'
   b.disabled=has(id)||begun===undefined&&(lacking||pieces<u.cost);grid.append(b)
 }
 button('Back to work',resume,true)
}
// Buying takes the scrap at once. Everything bought keeps its own building site until it stands; plan is the one the guide talks about.
function buy(id){
 if(data.sites[id]===undefined){if(has(id)||data.stock[2].length<upgrades[id].cost)return;data.stock[2].splice(-upgrades[id].cost);data.sites[id]=0;sound('metal')}
 data.plan=id;persist()
}
function beginNight(){
 craft=null
 if(job)mended() // dusk caught the keeper on the ladder: the scrap is spent, so the wall counts
 for(const id of [...data.loose,...data.hands.filter(id=>goods[id].kind!==1)])data.stock[goods[id].kind].push(id)
 data.loose=[];data.hands=data.hands.filter(id=>goods[id].kind===1)
 if(carry){data.crates++;carry=false}
 data.phase=state='night';data.left=duration().night;data.today=0;data.guided=[];told=new Set();reload=0;events=[];progress=0;aim=false;job=null
 buildRampart();data.emergency=false;dusk=owed(structuredClone(data))
 kindle=0;message('Nightfall · climb to the light');sound('ignite');sound('horn',1.9);persist()
}
function refuel(){
 if(state!=='night'||height<6)return
 data.hands=data.hands.filter(id=>goods[id].kind||!data.stock[0].push(id)) // a can in the hand counts too
 // Pour the smallest can that fits best, so little is wasted.
 const space=tankSize()-data.tank,cans=[...data.stock[0].entries()].sort((a,b)=>goods[a[1]].n-goods[b[1]].n),pick=cans.filter(c=>goods[c[1]].n<=space).at(-1)||(space>8?cans[0]:null)
 if(pick){data.tank=Math.min(tankSize(),data.tank+goods[pick[1]].n*(has('pump')?1.25:1));data.stock[0].splice(pick[0],1);pour=.9;pulse=.6;sound('refuel');message(goods[pick[1]].name+' poured in'+(has('pump')?' · the pump saved a quarter more':''))}
 else message(cans.length?'The lamp is full':'No oil left · condense only when you must')
}
function ending(eater){
 data.ended='lost';persist();aim=false;state='defeat';const n=data.day-1
 show('end','<h2>'+(eater?'Eaten by the '+eater.spec.name.toLowerCase():'The light went out')+'</h2>',(eater?'At night, stay indoors or up at the light. ':'')+'You kept it burning for <b>'+n+(n===1?' night':' nights')+'</b> · Best '+best+(data.retried?'<br>Nights after a retry do not count toward your best.':'')+'<br>Ships guided '+data.saved+' · Creatures repelled '+data.repelled+'<br>Crates delivered '+data.delivered)
 button('New watch',confirmNew,true);button('Title',title)
 if(!eater)button('Retry night',()=>{
   // Each retry finds one more cask and a loaf, so a night begun short of supplies is never a dead end.
   if(dusk){dusk.stock[0].push('cask');dusk.stock[1].push('loaf');dusk.retried=true;data=structuredClone(dusk);setupPhase();persist();resume();return}
   start(true)
 })
}
// What the dock gets at dawn: a crate for every ship guided, one more with the harbour contract, and one out of pity for none.
const pay=()=>data.today?data.today+Number(has('harbour')):1
const crateCount=n=>n+(n===1?' crate':' crates')
function dawn(){
 const record=!data.retried&&data.day>best;if(record)best=data.day
 owed(data);dusk=null;data.day++;data.phase=state='day';data.left=duration().day;tide()
 const add=pay(),ships=data.today,bad=ships===0;data.crates+=add;data.delivered+=add
 if(bad){data.tank=Math.max(data.tank,24);data.hp=Math.max(data.hp,38)}
 const gifts=[];if(has('line')){data.stock[1].push('herring');gifts.push('a herring from the fishing line')}
 if(has('mason')&&data.holes.some(h=>h.harm)){let work=12;gifts.push('the masons mended the wall');for(const h of data.holes){const n=Math.min(work,h.harm);h.harm-=n;work-=n;data.hp=Math.min(hull(),data.hp+n)}}
 setupPhase();persist();sound('dawn');message((record&&data.day>2?'New record: '+best+' nights · ':'')+(bad?'No ship guided · one emergency crate on the dock':ships+(ships>1?' ships':' ship')+' guided'+(has('harbour')?' + harbour contract':'')+': '+crateCount(add)+' on the dock')+gifts.map(g=>' · '+g).join('')+(data.holes.some(h=>h.harm)?' · the tower needs mending':''),7)
}

let opened=0,lookout=0,spin=0,flame=0,kindle=9,pulse=0,gearAt=0,pour=0,settle=0
const openTime=1.7,still=matchMedia('(prefers-reduced-motion:reduce)')
const calm=()=>settings.steady||still.matches
const wideSpread=()=>.47*(has('wide')?1.3:1),tightSpread=()=>.085*(has('throat')?1.4:1)
const lampRay=new T.Vector3(),toward=new T.Vector3()
// Part of a creature's damage done by its first blow on the tower and by each one after.
const firstBlow=.5,nextBlow=.07
// Angle between the middle of the beam and a point in the world.
const offBeam=p=>Math.acos(clamp(toward.copy(p).sub(lampHead).normalize().dot(lampRay),-1,1))
const quarter=a=>['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(wrap(-a)/(Math.PI/4)+8)%8]
// From the middle of each creature to its nose, before scale: it stops where the nose touches, never inside the wall.
const reach=[3.9,2.7,2.8,0,2.1,0,3.7,2,4.9,2.2]
// How each fights a wall: seconds per blow, and how hard the blow lands.
const blows=[,[1.7,1],[1.9,1.2],[2.1,1.3],,[1.2,.6],[2.4,1],[2.3,3],[1,.45],[2.1,1],[1.5,.9]],landAt=.56
// The section a creature is lined up with; the broad ones need the ones beside it down too before they fit through.
const broad=[2,3,5,7,10],holding=e=>e.lane>=0?(broad.includes(e.kind)?[e.lane,e.lane-1,e.lane+1]:[e.lane]).filter(standing):[]
const nearSpot=b=>mendSpots.reduce((m,a)=>Math.abs(wrap(a-b))<Math.abs(wrap(m-b))?a:m)
// One creature at a wall: it draws back, rears and throws itself forward. True on the frame the blow lands.
function batter(e,dt){
 const s=e.siege,beat=blows[e.kind][0],was=s.t%beat/beat;s.t+=dt*(e.covered?.45:1);const p=s.t%beat/beat
 e.pull=ease(.02,.4,p)*(1-ease(.47,landAt,p));e.jar=p>=landAt?Math.exp(-(p-landAt)*9)*(1-ease(.85,1,p)):0
 return was<landAt&&(p>=landAt||p<was)
}
// The first blow breaks in; after that it keeps tearing at the hole until the light drives it off.
function strike(e){
 const first=!e.blows;e.blows=(e.blows||0)+1;e.seen=9
 const harm=Math.max(1,Math.round(e.spec.damage*(first?firstBlow:nextBlow)*(has('stakes')?.65:1)));data.hp=Math.max(0,data.hp-harm);damageTilt=.65
 const from=new V3(-Math.sin(e.bearing),0,-Math.cos(e.bearing)),drink=e.spec.drink
 let near=0;mendSpots.forEach((a,i)=>{if(Math.abs(wrap(a-e.bearing))<Math.abs(wrap(mendSpots[near]-e.bearing)))near=i})
 const old=data.holes.find(h=>h.spot===near);if(old)old.harm+=harm;else data.holes.push({spot:near,harm})
 if(drink){data.tank=Math.max(0,data.tank-drink*(first?1:.3));sound('refuel')}
 if(first)message(e.spec.name+(e.spec.drink?' drank your oil and cracked the wall':' broke into the tower')+' · −'+harm);if(first)sound('strike')
 const at=new V3(from.x*(drink?4.1:3.8),drink?topY+1.4:3.3,from.z*(drink?4.1:3.8))
 // The stones burst outward, a cloud climbs the tower, grit falls from the ceiling and the lamp gutters.
 shards(at,drink?14:first?42:12,from,{speed:drink?4:6.5,up:drink?3:6,size:drink?.11:.21,spread:.8});quakeFrom(at,first?1.1:.5);if(first){rock('break',at,1.2);rock('rubble',at,1,.2)}else rock('hit',at,1)
 puff(at,first?44:14,stone,{glow:.2,speed:3.6,up:3.4,size:.9,fall:1.8,life:1.9,spread:1.1,alpha:.6,grow:3});if(first)puff(at,18,dust,{speed:1.3,up:5.5,size:1.4,fall:.8,life:3.2,spread:1,alpha:.32,grow:2.6})
 if(height>6&&(first||e.blows%4===0)){puff({x:camera.position.x*.8,y:topY+2.5,z:camera.position.z*.8},26,dust,{speed:.5,up:-.4,size:.09,fall:3.4,life:1.3,spread:1.7,alpha:.7,grow:1});if(!calm())flame*=.35}
}
function nightStep(dt){
 const rate=data.fast?5:1,t=(duration().night-data.left)*rate,schedule=plan()
 while(progress<schedule.length&&schedule[progress][0]<=t){
   const slot=progress,[at,kind,az]=schedule[progress++]
   if(!kind&&data.guided.includes(slot))continue // already through, before this night was started again
   const spec=encounters[kind],model=freeModel(kind)
   model.visible=true;model.scale.setScalar(kind?beastScale[kind-1]:shipScale)
   const e={kind,at,slot,az:az*rad,spec,model,lit:0,age:0,bearing:az*rad,seen:0,slow:0};events.push(e)
   // Ships call for help, and so does the thing that looks like one. Nothing else announces itself.
   if(kind===0||kind===3){sound(spec.call,0,1,clamp(Math.sin(wrap(heading-e.az))*1.2,-.9,.9));message('A horn to the '+quarter(e.az))}
 }
 if(data.tank>0){
   const was=data.tank;data.tank=Math.max(0,data.tank-dt*(.26+1.35*tight)*(has('burner')?.8:1)*(has('vapour')?.75:1))
   if(was>=12&&data.tank<12)message('Lamp oil is low · F to pour in a can')
   if(!data.tank)message(data.stock[0].length?'The lamp is out · F to pour in a can':'The lamp is out')
 }else if(!data.stock[0].length&&!data.emergency){data.emergency=true;data.tank=14;message('You find a last flask of oil · make it count')}
 const burning=data.tank>0&&flame>.4,spread=mix(wideSpread(),tightSpread(),tight),power=(has('arc')?2:has('lens')?1.6:has('prism')?1.25:1)*(vigour()<1?.75:1)
 for(const e of events){
   if(e.done){leave(e,dt);continue}
   const {kind,spec,model}=e
   if(huntable(e)&&!e.hunt)spy(e,dt)
   // The light holds creatures back, and stakes slow whatever crawls ashore.
   if(kind&&e.covered)e.slow+=dt*rate*.55
   if(kind&&kind!==4&&kind!==9&&has('stakes')){
     if(e.r<42)e.slow+=dt*rate*.3
     if(e.r<26&&!e.spiked){e.spiked=true;e.wound=(e.wound||0)+spec.hold*.3;e.lit=Math.max(e.lit,e.wound);sound('hurt');puff(model.position,14,stone,{speed:2,up:2.4,size:.16,fall:6,spread:.8});message('The spikes caught the '+spec.name.toLowerCase())}
   }
   if(kind&&has('nets')&&![4,6,9].includes(kind)&&e.r<58&&e.r>49){e.slow+=dt*rate*.6;if(!e.netted){e.netted=true;splash(model.position,.6);tell('nets','The nets caught the '+(kind===3?'thing out there':spec.name.toLowerCase())+' · it lost time')}}
   if(kind&&has('fires')&&e.r<36&&kind!==6){e.seen=Math.max(e.seen,1);e.wound=(e.wound||0)+dt*rate*.09;e.lit=Math.max(e.lit,e.wound);tell('fires','The fire baskets lit up the '+spec.name.toLowerCase())}
   // While it fights a wall it gets no nearer.
   if(e.siege||e.hunt)e.slow=t-e.at-(e.siege?e.siege.age:spec.window)
   const age=t-e.at-e.slow,f=clamp(age/spec.window,0,1),r=e.hunt?e.r:mix(spec.r0,spec.r1,f)
   if(!e.hunt)e.bearing=e.az+(kind===0?.145*Math.sin(age*.0475):(.11*Math.sin(age*.21+e.at)+.04*Math.sin(age*.55))*(1-f*.6))
   if(kind&&kind!==4&&kind!==6&&!e.hunt)e.bearing+=wrap(nearSpot(e.az)+.12*Math.sin(e.at*7)-e.bearing)*ease(.62,1,f)
   const walled=kind&&kind!==4&&kind!==6&&kind!==9&&rampart.length,stop=walled?wallR+(has('ram')?1.3:.65)+reach[kind-1]*beastScale[kind-1]:0
   if(walled&&r<stop+8&&!e.hunt)e.lane??=sectionAt(e.bearing)
   if(e.lane>=0&&!e.hunt)e.bearing+=wrap(wallFrom+e.lane*wallStep-e.bearing)*(1-ease(stop,stop+8,r))*ease(13,21,r)
   const landed=e.siege?batter(e,dt*rate):false,back=(e.pull||0)*1.15*(beastScale[kind-1]||1)
   const px=-Math.sin(e.bearing)*(r+back),pz=-Math.cos(e.bearing)*(r+back)
   e.r=r;e.near=f
   if(kind===0){e.yaw=e.bearing+Math.PI+.75;sail(model,px,pz,e.yaw,clock,dt,night)}
   else if(kind===4){
     model.position.set(px,mix(sea(px,pz,clock)+9.5,topY+1,ease(.55,1,f))+Math.sin(clock*.9+e.at)*.5,pz);model.rotation.set(0,e.bearing+Math.sin(clock*.4)*.3,Math.sin(clock*.7)*.08,'YXZ')
     animateBeast(model,dt,e.covered?5:2.2,Number(!!e.covered),1)
   }else if(e.hunt){huntStep(e,dt);if(caught)return}
   else{
     const rear=e.pull||0,jar=e.jar||0,big=beastScale[kind-1];model.userData.u.gape.value=rear;const shore=tread(e,dt,px,pz,e.covered?1.6:3.4,Number(!!e.covered),kind===6?4.2*(1-ease(.05,.45,f)):0)
     model.position.y+=rear*(kind===9?.25:.42)*big;model.rotation.set(model.rotation.x-rear*(kind===9?.12:.38)+jar*(kind===9?.5:.1),e.bearing+Math.sin(clock*1.3+e.at)*.07*(1-shore),Math.sin(clock*2+e.at)*.05*(1-shore)+jar*Math.sin(clock*38)*.05,'YXZ')
     e.wake=(e.wake||0)-dt
     if((shore<.6||kind===9&&r>47)&&e.wake<0){e.wake=.36;ripple(px,pz,kind===6?12:7,2.1);puff({x:px,y:sea(px,pz,clock)+.5,z:pz},kind===6?12:7,foamy,{speed:2.2,up:2.2,size:.6,life:1,fall:6,spread:kind===6?3:1.2,alpha:.75,glow:.12})}
     else if(shore>.8&&e.wake<0&&r<44&&kind!==6){e.wake=.45;puff({x:px,y:model.position.y-gaits[kind-1][0]*beastScale[kind-1]+.1,z:pz},4,dust,{speed:1,up:.7,size:.28,life:.8,spread:.9,alpha:.4});if(kind===7||kind===9)sound('thud',0,.7*(1-r/60),clamp(Math.sin(wrap(heading-e.bearing)),-.9,.9))}
     if(!e.landed&&shore>.35&&kind!==9){e.landed=true;splash(model.position,.8);sound('splash')}
   }
   // What the wide light touches is found; only the condensed light does anything to it.
   toward.copy(model.position);toward.y+=spec.mid;const off=burning?offBeam(toward.clone()):9
   e.covered=burning&&tight>.6&&off<spread*1.12
   const touched=off<spread*1.04
   e.glow=mix(e.glow||0,touched?1:0,1-Math.exp(-7*dt));e.burn=mix(e.burn||0,Number(e.covered&&kind>0),1-Math.exp(-9*dt))
   if(model.userData.u){model.userData.u.glow.value=Math.max(e.glow,.17+.05*Math.sin(clock*2+e.at));for(const o of model.userData.face){const k=o.userData.size*(1.25+r/38);o.scale.set(k,k,1)}model.userData.u.burn.value=e.burn;model.userData.u.hurt.value=e.lit/spec.hold}
   if(touched){
     if(!e.met){e.met=true;sound(kind&&kind!==3?'found':'sail');message(kind===0||kind===3?'A ship · hold to condense the light':spec.name+' · hold to condense the light')}
     e.seen=9
   }else e.seen=Math.max(0,e.seen-dt)
   if(kind&&r<34&&e.seen){e.growl=(e.growl??0)-dt;if(e.growl<0){e.growl=4+Math.random()*3;sound('growl')}}
   if(e.covered){
     // Creatures shrug off far light, and later nights bring tougher ones.
     e.lit+=dt*rate*power*(data.fast?.5:1)*(kind?(1-.55*ease(24,62,r))*(kind===10&&!e.landed?.5:1)/(1+.13*(data.day-1)):1);e.hum=(e.hum||0)-dt
     if(e.hum<0){e.hum=.42;sound(kind?'burn':'gear')}
     if(kind&&Math.random()<.7)puff({x:model.position.x,y:model.position.y+spec.mid,z:model.position.z},2,gold,{speed:2.2,up:2.8,size:.3,glow:1,life:.9,grow:.3,fall:-.8,spread:spec.mid*.6+.6})
     if(kind&&Math.random()<.25)puff({x:model.position.x,y:model.position.y+spec.mid+.6,z:model.position.z},1,foamy,{speed:.8,up:2.4,size:1.4,life:1.5,grow:2.6,fall:-.6,alpha:.25,spread:1})
   }else if(kind)e.lit=Math.max(e.wound||0,e.lit-dt*rate*.22)
   if(e.lit>=spec.hold){
     e.done=true;e.age=0;if(e.hunt)e.turned=wrap(e.hunt.yaw-e.bearing);e.hunt=e.siege=null
     if(kind){data.repelled++;message(spec.name+(e.shot?' finished off by the harpoon':' driven off'))}else{
       data.saved++;data.today++;if(e.slot>=0)data.guided.push(e.slot);message('Ship guided safely · '+crateCount(pay())+' at dawn so far')
       // Its crate is earned for good, even if the night has to be started again.
       if(dusk){dusk.saved=data.saved;dusk.today=data.today;dusk.guided=[...data.guided];persist()}
     }
     sound('safe');pulse=.7;if(kind)sound('hurt');else{sound('toot',.7);puff({x:model.position.x,y:model.position.y+4,z:model.position.z},22,gold,{speed:3.5,up:4.5,size:.45,glow:1,life:1.6,fall:2.2,grow:.4})}
   }else if(e.hunt){}
   else if(e.siege&&!e.siege.tower){
     // At the sea wall, blow by blow, until it (or another beside it) is through.
     const [at,...beside]=holding(e);if(landed&&at>=0&&hitWall(at,blows[kind][1])){for(const i of beside)hitWall(i,99,true);message('The '+spec.name.toLowerCase()+' broke through the sea wall')}
     if(!holding(e).length&&(e.pull||0)<.02){e.siege=null;e.pull=e.jar=0;e.past=true}
   }else if(walled&&!e.siege&&!e.past&&r<stop){
     if(holding(e).length){e.siege={age,t:0};tell('wall','The sea wall is holding back the '+spec.name.toLowerCase())}else e.past=true
   }else if(f>=1&&kind&&kind!==4&&!landed){
     if(!e.siege)e.siege={age,t:0,tower:true}
   }else if(f>=1&&kind){
     // It stays and keeps at it. The Drifter has nothing to hit with, so it drinks a little at a time.
     if(kind!==4||(e.sip=(e.sip||0)-dt*rate)<0){e.sip=4;strike(e);if(!data.hp){ending();return}}
   }else if(f>=1){
     e.done=true;e.age=0;message('The ship passed without your light')
   }
 }
 if(has('gun'))gunStep(dt*rate)
 events=events.filter(e=>!e.gone)
}
// The first time each night that something built does its work, it says so.
let told=new Set()
function tell(id,text){if(!told.has(id)){told.add(id);message(text)}}
// The harpoon gun picks the nearest creature it can reach and fires by itself.
let reload=0,harpoonLine=null
function gunStep(dt){
 reload-=dt;let e;for(const o of events)if(o.kind&&!o.done&&o.r<60&&(!e||o.r<e.r))e=o;if(!e)return
 const p=e.model.position,yaw=Math.atan2(gun.position.x-p.x,gun.position.z-p.z);gun.rotation.y+=wrap(yaw-gun.rotation.y)*Math.min(1,dt*3)
 if(reload>0||Math.abs(wrap(yaw-gun.rotation.y))>.2)return
 // Its flash and the line behind the bolt can be seen from the lamp. The hit counts when the bolt lands.
 reload=6;const side=clamp(Math.sin(wrap(heading-e.bearing)),-.9,.9);sound('harpoon',0,1.3,side);if(!calm())gun.position.z=-8.25;const tip={x:gun.position.x-Math.sin(yaw)*1.2,y:gun.position.y+1.15,z:gun.position.z-Math.cos(yaw)*1.2};puff(tip,16,smoke,{speed:1.4,up:1,size:.5,life:1.4});puff(tip,18,gold,{speed:4,up:1.4,size:.22,glow:1,life:.3,fall:2})
 const line=mesh(lineGeo,lineMat);line.position.set(tip.x,tip.y,tip.z);
 const bolt=mesh(boltGeo,metal);bolt.lookAt(p.x-tip.x,p.y+e.spec.mid-tip.y,p.z-tip.z);const q=bolt.quaternion.clone(),s=new V3(1,1,1);fly(bolt,{p:new V3(tip.x,tip.y,tip.z),q,s},()=>({p:e.model.position.clone().setY(e.model.position.y+e.spec.mid),q,s}),.3,.4,0,()=>scene.remove(bolt));harpoonLine={line,bolt,e,t:.3,side}
}
function harpoonHit(e,side){
 if(e.done)return
 e.wound=(e.wound||0)+1.5;e.lit=Math.max(e.lit,e.wound);e.seen=9;e.met=true;e.shot=e.lit>=e.spec.hold;sound('hurt',0,.9,side);puff({x:e.model.position.x,y:e.model.position.y+e.spec.mid,z:e.model.position.z},26,gold,{speed:5,up:3.5,size:.34,glow:1,life:.7,fall:6,spread:.8})
 if(!e.shot)tell('gun','Harpoon hit the '+e.spec.name.toLowerCase()+' · it is reloading')
}
const boltGeo=new T.CylinderGeometry(.07,.05,2.2,6).rotateX(Math.PI/2),lineGeo=new T.CylinderGeometry(.03,.03,1,5).rotateX(Math.PI/2).translate(0,0,.5),lineMat=new T.MeshBasicMaterial({color:0xffcf86,transparent:true,opacity:.75,fog:false})

// The rope pays out behind the flying bolt.
function stepHarpoon(dt){
 gun.position.z=mix(gun.position.z,-8.4,1-Math.exp(-6*dt));const h=harpoonLine;if(!h)return
 if((h.t-=dt)<=0){scene.remove(h.line,h.bolt);harpoonLine=null;harpoonHit(h.e,h.side);return}
 h.line.lookAt(h.bolt.position);h.line.scale.z=Math.max(.01,h.line.position.distanceTo(h.bolt.position))
}
// Puts a creature on its spot: swimming in deep water, walking wherever its legs reach the ground. Returns how much it walks, 0 to 1.
function tread(e,dt,px,pz,swimPace,flinch,sunk=0){
 const {kind,model}=e,k=kind-1,s=beastScale[k],L=1.2*s
 for(const [tx,tz,tr] of trunks){const dx=px-tx,dz=pz-tz,d=Math.hypot(dx,dz)||1,R=tr+.9*s;if(d<R){px=tx+dx/d*R;pz=tz+dz/d*R}}
 const floor=(a,b)=>Math.max(kind===9?-4.2:-99,floorAt(a,b)),sx=Math.sin(e.bearing)*L,sz=Math.cos(e.bearing)*L,wet=sea(px,pz,clock)+.24-sunk
 const front=floor(px+sx,pz+sz),back=floor(px-sx,pz-sz),stand=(front+back+2*floor(px,pz))/4+gaits[k][0]*s,shore=kind===9?1:kind===6?0:ease(-.9,.5,stand-wet)
 const quick=e.y===undefined?1:1-Math.exp(-7*dt),y=mix(wet,stand,shore);e.y=mix(e.y??y,y,quick);e.tip=mix(e.tip??0,-shore*clamp(Math.atan2(front-back,2*L),-.6,.6)*(kind===9?.3:1),quick)
 const speed=dt?Math.hypot(px-(e.px??px),pz-(e.pz??pz))/dt:0;e.px=px;e.pz=pz;e.shore=shore
 model.position.set(px,e.y,pz);model.rotation.set(e.tip,e.bearing,0,'YXZ')
 animateBeast(model,dt,mix(swimPace,paceFor(k,speed),shore),flinch,1-shore,shore);return shore
}
// Finished encounters: ships turn along the coast and steam away, creatures wheel round and dive.
function leave(e,dt){
 const {kind,model}=e,p=model.position;e.age+=dt
 if(!kind){
   const speed=1+6*ease(0,4,e.age);e.yaw-=dt*.13*(1-ease(5,8,e.age))
   sail(model,p.x+Math.cos(e.yaw)*speed*dt,p.z-Math.sin(e.yaw)*speed*dt,e.yaw,clock,dt,night,1+speed*.12)
   model.scale.setScalar(shipScale*(1-ease(9,10,e.age)));if(e.age>10){model.visible=false;model.scale.setScalar(shipScale);e.gone=true}
   return
 }
 const u=model.userData.u;u.burn.value*=Math.exp(-1.6*dt);u.gape.value*=Math.exp(-4*dt)
 // One that had left its way in runs for the gap it made.
 if(e.gate>=0&&kind!==9)e.bearing+=wrap(wallFrom+e.gate*wallStep-e.bearing)*(1-Math.exp(-2.6*dt))
 if(kind===4){
   p.y+=dt*(2+e.age*5);p.x-=Math.sin(e.bearing)*dt*7;p.z-=Math.cos(e.bearing)*dt*7;animateBeast(model,dt,8,1,1)
   model.scale.setScalar(beastScale[3]*(1-ease(1.4,2.6,e.age)));if(e.age>2.6){model.visible=false;e.gone=true}
   return
 }
 const turn=ease(.25,.95,e.age),run=ease(.5,1.2,e.age)*(kind===6?9:e.shore>.5?10:17);e.r+=run*dt
 const px=-Math.sin(e.bearing)*e.r,pz=-Math.cos(e.bearing)*e.r,shore=tread(e,dt,px,pz,11,1-ease(.3,.8,e.age))
 if((shore<.05||kind===9&&e.r>52)&&e.age>.9&&!e.dive){e.dive=e.age;splash({x:px,y:sea(px,pz,clock),z:pz},kind===6?2.6:1.25);sound('splash')}
 const sink=e.dive?e.age-e.dive:0
 p.y+=(sink?1.8*Math.sin(Math.min(1,sink*2)*Math.PI)-sink*sink*(kind===6?7:5):0)
 model.rotation.set(sink?-.5+sink*1.9*(kind===6?.4:1):e.tip*Math.cos(Math.PI*turn),e.bearing+Math.PI*turn*(kind===6?.3:1)+(e.turned||0)*(1-turn),0,'YXZ')
 if(sink>1.7||e.age>9){model.visible=false;e.gone=true}
}
// Built things block the way in, never the way out: one can be finished while the keeper stands in it.
const inSolid=(px,pz,room)=>solid.some(([id,bx,bz,r])=>has(id)&&Math.hypot(px-bx,pz-bz)<r+room),barred=(nx,nz,room)=>inSolid(nx,nz,room)&&!inSolid(x,z,room)
function groundAllowed(nx,nz){
 if(Math.hypot(nx,nz*.85)>38*cove(Math.atan2(nz,nx))&&!(Math.abs(nx)<1.86&&nz>=20&&nz<34.3))return false
 if(Math.hypot(nx,nz)<3.64)return false
 if(barred(nx,nz,.2))return false
 if(trunks.some(([tx,tz,r])=>Math.hypot(nx-tx,nz-tz)<r+.2))return false
 return !walls.some(w=>Math.abs(w.x-nx)<w.w/2+.23&&Math.abs(w.z-nz)<w.d/2+.23)
}
const onStair=(nx,nz)=>Math.abs(nx-stairX)<.9&&nz>=stairEnd&&nz<=stairStart
// The height of the floor at a point, or null when it cannot be reached from here by a step of length far.
function surface(nx,nz,far=1){
 const stair=onStair(nx,nz)
 const landing=nx>-6.33&&nx<-3.9&&nz>-1.1&&nz<=stairEnd,doorway=nx<=-2.6&&nx>=-3.95&&Math.abs(nz)<1.05
 const r=Math.hypot(nx,nz),lanternRoom=r<3.2&&r>.95&&!(Math.abs(nx-.75)<.85&&Math.abs(nz+2.56)<.52)&&Math.hypot(nx-1.75,nz-2.1)>.52&&!barred(nx,nz,0)
 if(height>topY-.29&&(landing||doorway||lanternRoom))return topY
 if(stair){
   const h=topY*(stairStart-nz)/(stairStart-stairEnd)
   return Math.abs(h-height)<.32?h:null
 }
 if(!groundAllowed(nx,nz))return null
 const h=footing(nx,nz);if(height>6||onStair(x,z))return Math.abs(h-height)<.32?h:null
 // Walk up slopes to about 58 degrees; anything steeper needs a jump, with a little help over the edge.
 return h-height<=1.6*far+.0001||hop>0&&h-height<=hop+.25?h:null
}
let sx=0,sy=0,fastWalk=false,rush=0,stride=0,hop=0,hopSpeed=0,rustleAt=0
function jump(){
 if(screen!=='play'||caught||aim||job||craft||sleepy>0||hop>0)return
 hop=.001;hopSpeed=(height>6?3:carry?3.9:4.6)*(data.fed>0?1:.85);sound('lift',0,.7);sound('step')
}
// How deep in a bush the keeper stands, 0 to 1.
const thicket=()=>height+hop>footing(x,z)+.55?0:bushes.reduce((m,[bx,bz,r,k])=>Math.max(m,k*(1-ease(r*.55,r+.2,Math.hypot(bx-x,bz-z)))),0)
function movement(dt){
 const deep=height<6?thicket():0,sprint=fastWalk&&data.fed>0,pace=(sprint?6:3.28)*vigour()*(has('boots')?1.2:1)*(1-.58*deep),still=aim||job||craft||sleepy>0
 const len=Math.max(1,Math.hypot(sx,sy))
 const dx=(Math.cos(heading)*sx-Math.sin(heading)*sy)*pace/len,dz=(-Math.sin(heading)*sx-Math.cos(heading)*sy)*pace/len
 const ease=1-Math.exp(-22*dt)
 vx=mix(vx,still?0:dx,ease);vz=mix(vz,still?0:dz,ease)
 for(let i=0;i<2;i++){
   const nx=i?null:x+vx*dt,nz=i?z+vz*dt:z
   const ux=nx??x,far=Math.abs(nx===null?nz-z:ux-x),h=surface(ux,nz,far)
   if(h===null)continue
   const up=h-height;x=ux;z=nz;height=h
   // In the air, or stepping off an edge, the eyes keep their height and the fall does the rest.
   if(hop>0||up<-.05-1.6*far){hop-=up;visualHeight+=up;if(hop<=0){visualHeight+=hop;touchDown()}}
 }
 if(hop>0){hopSpeed-=14*dt;hop+=hopSpeed*dt;if(hop<=0){visualHeight+=hop;touchDown()}}
 visualHeight=mix(visualHeight,height,1-Math.exp(-15*dt));walker.value.set(x,height+hop,z)
 const speed=Math.hypot(vx,vz),running=sprint&&speed>3.6;rush=mix(rush,Number(running),1-Math.exp(-6*dt))
 if(running)data.fed=Math.max(.01,data.fed-.45*dt*(data.fast?5:1))
 if(deep>.12&&speed>.35&&(rustleAt-=dt)<0){rustleAt=.34;sound('rustle',0,.5+deep*.7);puff({x:x+vx*.12,y:height+.45,z:z+vz*.12},Math.round(5*deep),leafy,{speed:.7,up:.9,size:.05,life:.9,fall:2.4,grow:.8,spread:.3})}
 if(speed>.6&&!hop){
   const was=Math.floor(stride/Math.PI);stride+=dt*Math.PI/(running?.28:.42)
   if(Math.floor(stride/Math.PI)>was){sound(height>3||z>24.5||z<11.8&&z>4&&Math.abs(x)<3?'wood':'step')}
 }
}
function touchDown(){
 if(hopSpeed<-1){sound('thud',0,clamp(-hopSpeed/5,.4,1.3));if(height<6)puff({x,y:height+.05,z},6,dust,{speed:.9,up:.35,size:.1,spread:.2})}
 hop=hopSpeed=0
}
// Three bites, chewing between them, then a swallow. The keeper can walk while eating.
const biteAt=[.9,1.95,3],mealTime=3.95
function mealStep(dt){
 if(!meal)return
 const was=meal.t;meal.t+=dt;const food=goods[meal.id],crossed=k=>was<k&&meal.t>=k
 if(meal.hot&&meal.t<0&&Math.random()<.5)puff({x:-1.3,y:1.2,z:4.98},1,smoke,{speed:.12,up:.7,size:.16,life:1.1,fall:-.4,grow:2.2,alpha:.2})
 for(const k of biteAt)if(crossed(k)){
   meal.bites++;sound('bite');sound('chew',.2);data.fed=Math.min(100,data.fed+feeds(meal)/3)
   const c=Math.cos(pitch);puff({x:x-Math.sin(heading)*c*.5,y:visualHeight+1.5+Math.sin(pitch)*.5,z:z-Math.cos(heading)*c*.5},9,dust,{speed:.35,up:.35,size:.022,life:.55,fall:3.4,grow:.8,spread:.03})
 }
 if(crossed(3.5))sound('gulp')
 if(meal.t>=mealTime){message((meal.hot?food.hot:food.name)+(data.fed>85?' · completely full':data.fed>55?' · well fed':' · still peckish')+(has('smoke')?' · smoked, a quarter more filling':''));meal=null;persist()}
}
// Mending: the ladder swings up, the keeper climbs, nails three boards over the hole and climbs down.
const jobTime=6.2,hitAt=[1.9,2.25,2.75,3.1,3.6,3.95,4.3]
function jobStep(dt){
 if(!job)return
 const was=job.t;job.t+=dt;const at=mendAt(mendSpots[job.hole.spot])
 if(was<.7&&job.t>=.7)puff({x:at.x*1.35,y:.1,z:at.z*1.35},8,dust,{speed:.9,up:.4,size:.12})
 for(const k of [.95,1.2,1.45,5,5.25])if(was<k&&job.t>=k)sound('wood')
 for(const k of hitAt)if(was<k&&job.t>=k){
   job.hits++;sound('build1');const a=mendSpots[job.hole.spot],y=at.y+nailY(Math.min(2,Math.floor((job.hits-1)/2)))
   puff({x:-Math.sin(a)*3.72,y,z:-Math.cos(a)*3.72},7,gold,{speed:1.6,up:1.2,size:.035,glow:1,life:.35,fall:5,grow:.5,spread:.03});puff({x:-Math.sin(a)*3.72,y,z:-Math.cos(a)*3.72},4,dust,{speed:.7,up:.4,size:.09})
 }
 if(job.t>=jobTime){
   mended();sound('safe');message('Wall mended · integrity '+Math.round(data.hp));persist()
 }
}
function mended(){data.hp=Math.min(hull(),data.hp+job.hole.harm);job.hole.harm=0;job=null}
// Where the middle of the view meets land or sea, so the lamp can be turned onto exactly that point.
function aimPoint(){
 const c=Math.cos(pitch),dx=-Math.sin(heading)*c,dy=Math.sin(pitch),dz=-Math.cos(heading)*c,ox=-Math.sin(heading)*4.3,oy=visualHeight+2.15,oz=-Math.cos(heading)*4.3
 let t=95;if(dy<-.004)for(let i=0,floor=seaLevel;i<4;i++){t=Math.min(95,(oy-floor)/-dy);const px=ox+dx*t,pz=oz+dz*t;floor=Math.hypot(px,pz*.87)<38*cove(Math.atan2(pz,px))?ground(px,pz):seaLevel}
 return [ox+dx*t,oy+dy*t,oz+dz*t]
}
let fear=0,beatAt=0
function update(dt){
 if(screen!=='play')return
 if(caught){caughtStep(dt);return}
 dread=0
 lookout=clamp(lookout+(aim?dt:-dt)/(calm()?.25:1.05),0,1);spin=calm()?0:spin*Math.exp(-3.4*dt);if(spin<.004)spin=0
 clock+=dt;flash=Math.max(0,flash-dt);opened=Math.max(0,opened-dt);damageTilt=Math.max(0,damageTilt-dt);quake*=Math.exp(-2.9*dt);settle=Math.max(0,settle-dt);pulse=Math.max(0,pulse-dt*.8)
 // Nightfall kindles the wick slowly with a stutter.
 kindle+=dt
 const burn=state==='night'&&data.tank>0,full=ease(.15,2.3,kindle)
 flame=kindle<2.3?(burn?full*(calm()?1:.72+.28*Math.sin(kindle*31)*Math.sin(kindle*17)):0):mix(flame,Number(burn),1-Math.exp(-(burn?5:11)*dt))
 if(kindle<1.6&&kindle>.1&&Math.random()<.4)puff({x:0,y:11.3,z:0},1,gold,{speed:1.3,up:1.2,size:.07,glow:1,life:.9,grow:.4,spread:.3})
 if(pour>0){pour-=dt;puff({x:.75,y:topY+1.05,z:-2.3},2,gold,{speed:.25,up:1.5,size:.06,glow:1,life:.6,fall:3,grow:.6,spread:.06})}
 if(opened>0){const at=openTime-opened,was=at-dt;if(was<.4&&at>=.4){const p=benchSpot.clone();p.y+=.65;puff(p,18,dust,{speed:1.4,up:1.1,size:.13,spread:.35});puff(p,16,gold,{speed:1.1,up:1.9,size:.05,glow:1,grow:.4,fall:2.6,spread:.3})}}
 if(aim){const k=calm()?1:1-Math.exp(-17*dt);heading+=(wantHeading-heading)*k;pitch+=(wantPitch-pitch)*k}
 else{heading=wrap(heading);wantHeading=heading;wantPitch=pitch}
 movement(dt);mealStep(dt);jobStep(dt);craftStep(dt)
 const fedWas=data.fed;data.fed=Math.max(0,data.fed-(state==='night'?.4:.16)*dt*(data.fast?5:1))
 if(fedWas>=20&&data.fed<20)message(state==='night'?'You are hungry · run down for food, and back':'You are hungry · eat something')
 if(fedWas>0&&!data.fed)message('Starving · you can barely hold the light')
 if(sleepy>0){
   const was=sleepy;sleepy=Math.max(0,sleepy-dt)
   if(was>1.5&&sleepy<=1.5&&state==='day'){data.fed=Math.max(0,data.fed-Math.min(20,data.left*.06));beginNight();x=.79;z=-1.2;height=visualHeight=topY;face(0,-.08)}
 }
 data.left=Math.max(0,data.left-dt*(craft?.5:1)) // the day goes easy on careful work
 const squeezing=aim&&lookout>.6&&data.tank>0&&(squeeze||keys.Space||gamepad[7])
 if(squeezing!==update.squeezed){update.squeezed=squeezing;if(aim)sound(squeezing?'focus':'unfocus')}
 tight=mix(tight,Number(!!squeezing),1-Math.exp(-(squeezing?7.5:6)*dt));if(tight<.002)tight=0
 if(state==='day'){
   if(data.left===0)beginNight()
   else if(!flash&&data.left<18)message('Dusk is coming · climb to the lamp')
 }else if(state==='night'){
   if(aim){
     const [px,py,pz]=aimPoint(),dx=px-lampHead.x,dy=py-lampHead.y,dz=pz-lampHead.z,yaw=Math.atan2(-dx,-dz)
     gearAt+=Math.abs(wrap(yaw-beamYaw));if(gearAt>.16){gearAt=0;sound('gear')}
     beamYaw=yaw;beamTip=Math.atan2(dy,Math.hypot(dx,dz))
   }
   beam.rotation.set(beamTip,beamYaw+spin,0);lampRay.set(0,0,-1).applyEuler(beam.rotation)
   nightStep(dt);stepHarpoon(dt);fear=mix(fear,dread,1-Math.exp(-3*dt))
   if(fear>.2&&(beatAt-=dt)<0){beatAt=1.15-.6*fear;sound('heart',0,.5+fear)}
   if(state==='night'&&!data.left)dawn()
 }
 night=mix(night,state==='night'?1:state==='day'?clamp(1-data.left/(data.fast?8:32),0,.76):0,1-Math.exp(-.41*dt))
}
function bearing(a){
 const n=(Math.round(-a/rad)+360)%360
 return String(n).padStart(3,'0')+'°'
}
// Bearing tape shown while the keeper has the light: ticks, cardinal points, what is found and roughly where the rest is.
const tape=document.querySelector('#tape'),ink=tape.getContext('2d')
function compass(){
 const w=tape.width,h=tape.height,scale=w/(170*rad),place=a=>w/2-wrap(a-heading)*scale,spread=mix(wideSpread(),tightSpread(),tight)
 ink.clearRect(0,0,w,h);ink.textAlign='center';ink.font='600 25px "Palatino Linotype",Georgia,serif'
 for(const e of events)if(!e.done&&!e.seen&&!has('bells')&&(e.kind===0||e.kind===3)){
   // Not found yet: only the quarter it was heard from.
   const at=place(e.az+.12*Math.sin(e.at)),r=.42*scale,g=ink.createLinearGradient(at-r,0,at+r,0),c='255,211,138'
   g.addColorStop(0,'rgba('+c+',0)');g.addColorStop(.5,'rgba('+c+','+(.34+.16*Math.sin(clock*4))+')');g.addColorStop(1,'rgba('+c+',0)');ink.fillStyle=g;ink.fillRect(at-r,0,2*r,h)
 }
 ink.fillStyle='#e9c38540';ink.fillRect(w/2-spread*scale,0,spread*2*scale,h)
 for(let d=0;d<360;d+=10){
   const at=place(-d*rad);if(at<14||at>w-14)continue
   ink.globalAlpha=Math.min(1,Math.min(at,w-at)/90);ink.fillStyle='#f7ecd4'
   ink.fillRect(at-1,h-(d%30?10:18),2,d%30?10:18);if(d%30===0)ink.fillText({0:'N',90:'E',180:'S',270:'W'}[d]||d,at,h-25)
 }
 ink.globalAlpha=1
 for(const e of events)if(!e.done&&(e.seen||has('bells'))){
   const at=clamp(place(e.bearing),13,w-13);ink.fillStyle=e.kind===0||e.kind===3&&e.lit<.6?'#ffd38a':'#8fe9d2';ink.globalAlpha=e.seen?1:.55
   ink.beginPath();ink.moveTo(at-11,2);ink.lineTo(at+11,2);ink.lineTo(at,20);ink.fill()
 }
 ink.globalAlpha=1
}
const mark=document.querySelector('#mark'),dim=document.querySelector('#dim'),weak=document.querySelector('#weak')
const carrying=document.querySelector('#carry');let shownNotice='',shownPrompt='',shownLoad='',shownScope,shownMark
function hudUpdate(){
 const s=seconds(),time=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 const gauge=(name,v,max,low)=>'<div><span>'+name+'</span><meter min="0" max="'+max+'" low="'+low+'" optimum="'+max+'" value="'+v+'"></meter><span>'+Math.ceil(v)+'</span></div>'
 strip.innerHTML='<header><span>'+(state==='night'?'Night ':'Day ')+data.day+'</span><span>'+time+'</span></header>'+gauge('Integrity',data.hp,hull(),35)+gauge('Lamp oil',data.tank,tankSize(),12)+gauge('Hunger',data.fed,100,20)
  +'<footer><span>Fuel '+total(0)+'</span><span>Food '+data.stock[1].length+'</span><span>Scrap '+total(2)+'</span></footer>'
 const live=events.filter(e=>!e.done)
 const scoped=state==='night'?(data.today?'<div class="far">'+data.today+(data.today>1?' ships':' ship')+' guided · '+crateCount(pay())+' at dawn</div>':'')+live.map(e=>{
   const d=wrap(e.bearing-heading),where=Math.abs(d)<.14?'•':d>0?'←':'→',ship=e.kind===0||e.kind===3&&e.lit<.6
   if(!e.seen&&!has('bells'))return e.kind===0||e.kind===3?'<div class="far">A horn to the '+quarter(e.az)+'</div>':''
   return '<div>'+where+' '+(ship?'Ship':e.spec.name)+' '+bearing(e.bearing)+'<meter min="0" max="1" value="'+Math.min(1,e.lit/e.spec.hold)+'"></meter>'+(e.covered?(e.kind?'Burning':'Guiding'):'')+'</div>'
 }).join(''):'';if(scoped!==shownScope)scope.innerHTML=shownScope=scoped
 target=focus()
 touch.hidden=device!=='touch'
 lookHint.hidden=device!=='mouse'||locked()||!!craft
 const key={touch:'Tap',pad:'A',mouse:'E'}[device],press=(text,k=key)=>'<b>'+k+'</b>'+text,food=data.hands.some(id=>goods[id].kind===1),eatKey={touch:'',pad:'Y',mouse:'Q'}[device]
 document.querySelector('#cross').className=target?'on':'';document.querySelector('#cross').hidden=!!craft
 let line=''
 if(craft)line=''
 else if(job)line='Mending the wall'
 else if(aim)line=press({touch:'Hold Condense',pad:'Hold to condense',mouse:'Hold to condense'}[device],{touch:'',pad:'RT',mouse:locked()?'Mouse':'Space'}[device])+press('Pour oil',{touch:'',pad:'X',mouse:'F'}[device])+press('Leave')
 else{
   const keys=(target?.act&&target.near?press(target.verb):target?.verb&&target.near?target.verb:'')+((target?.food!==undefined||target?.snack)&&target.near||food?press(food?'Eat '+goods[data.hands.find(id=>goods[id].kind===1)].name.toLowerCase():'Eat it',eatKey):'')
   line=(target?'<strong>'+target.name+'</strong><em>'+target.text+'</em>'+(target.id?shelfTag(goods[target.id].kind):''):'')+(keys?'<span>'+keys+'</span>':'')
 }
 const load=aim?'':(tool&&!craft?'<div><span>Toolbox</span><i class="tag" style="--c:#e9c385">by the cottage door</i></div>':'')+data.hands.map(id=>'<div><span>'+goods[id].name+'</span>'+shelfTag(goods[id].kind)+'</div>').join('');if(load!==shownLoad)carrying.innerHTML=shownLoad=load
 if(line!==shownPrompt)prompt.innerHTML=shownPrompt=line
 const marked=aim&&target?'<strong>'+target.name+'</strong>'+(tight<.5?'<br>'+(target.name.startsWith('Ship')||target.name==='Cargo ship'?'Condense the light to guide it':'Condense the light to burn it'):''):'';if(marked!==shownMark)mark.innerHTML=shownMark=marked
 const words=flash?noticeText:'';if(words!==shownNotice){notice.textContent=shownNotice=words;notice.style.animation='none';notice.offsetWidth;notice.style.animation=''}
 hud.classList.toggle('aim',aim);const lit=events.find(e=>e.covered&&!e.done)||events.find(e=>!e.done&&e.lit>0&&e.glow>.5)
 document.querySelector('#ring').style.setProperty('--p',lit?Math.min(1,lit.lit/lit.spec.hold):0)
 const broken=data.holes.some(h=>h.harm),nothing=!data.loose.length&&!data.bench&&!carry&&!data.hands.length
 guide.textContent=state==='day'?(
   data.fed<30?'You are hungry. Take food from the shelf and eat it.'
   :job||craft?'':data.plan&&!carry&&!data.hands.length?(tool?'Build the '+upgrades[data.plan].name.toLowerCase()+' '+buildAt[data.plan][3]+'. Follow the hammer sign.':'Take the toolbox in the cottage to build your '+upgrades[data.plan].name.toLowerCase()+'.')
   :broken?(tool?'Find the broken wall on the outside of the tower.':'The tower is damaged. Get the toolbox in the cottage.')
   :tool&&!carry?'Done with the toolbox? Put it back on its marked place by the cottage door.'
   :data.day>1?'':carry?'Follow the stone path to the workbench.':data.bench?'Open the crate on the workbench.':data.loose.length||data.hands.length?'Match the colours: put each thing on its own shelf.':data.crates===2?'Pick up a crate at the dock.':nothing&&data.fed<80?'Eat before dark, so you last the night.':'Build upgrades at the workbench, search the beach, or sleep until night. Hold Shift to sprint.')
  :events.some(e=>e.hunt&&!e.hunt.goal)?'It is after you. Get up the lighthouse stairs.'
  :!aim&&events.some(e=>e.siege?.tower&&!e.done)?'Something is tearing at the tower. Get up there and burn it off with the light.'
  :!aim&&height<6?'Get back up to the light.':data.day===1&&!data.saved?(aim?(events.some(e=>!e.done&&e.seen)?'Hold to condense the light on it until the ring fills.':'Sweep the wide light where you heard the horn.'):'Take the light.'):''
}
let frameTime=0,ambienceAt=0
const handLightAt=new T.Vector3()
function render(){
 if(!graphics)return
 const out=ease(0,1,lookout),dt=frameTime
 dim.style.opacity=caught?caughtDark():sleepy>0?ease(0,1,Math.min(1,sleepy/1.1,(3.2-sleepy)/1.1)):0
 document.querySelector('#hurt').style.opacity=Math.max(damageTilt/.65,state==='night'?fear*(.38+.22*Math.sin(clock*(5+5*fear))):0);weak.style.opacity=screen==='play'?clamp(1-data.fed/20,0,1)*(.75+.2*Math.sin(clock*2.2)):0
 if(screen==='title'||state==='title'){
   const sway=calm()?0:Math.sin(clock*.11)
   camera.position.set(15+sway*1.6,3.4+sway*.35,24-sway*1.2);camera.lookAt(-13,6,0)
   vessels[0].visible=true;const along=(clock*1.1+42)%80;sail(vessels[0],-62+along,-70,0,clock,.016,night)
 }else{
   // Taking control glides the view round the lens and out onto the gallery.
   const r0=Math.hypot(x,z),a0=Math.atan2(-x,-z),a=a0+wrap(heading-a0)*out,r=mix(r0,4.3,out)
   camera.position.set(-Math.sin(a)*r,visualHeight+hop+1.67+.48*out,-Math.cos(a)*r)
   const jolt=calm()?0:quake,nod=meal&&!calm()?biteAt.reduce((n,k)=>n+Math.exp(-(((meal.t-k)*7)**2)),0)*.035:0
   camera.position.y+=(Math.sin(clock*47)+.6*Math.sin(clock*83+1))*jolt*.085;camera.position.x+=Math.sin(clock*61)*jolt*.05;camera.position.z+=Math.sin(clock*55+2)*jolt*.05
   camera.rotation.set(pitch-nod+(Math.sin(clock*39)+.5*Math.sin(clock*71))*jolt*.017,heading+Math.sin(clock*43+1)*jolt*.011,Math.sin(clock*28)*jolt*.032,'YXZ')
   if(job)jobView(job,camera)
   if(caught)caughtView(camera)
 }
 showPan();showSite(dt);showCraft(dt);ladder.visible=!!job;if(job)jobLadder(job)
 const fov=69-(calm()?0:out*(5+9*tight)-6*rush*(1-out));if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
 const playing=screen==='play'||screen==='pause'
 held.visible=carry&&playing&&!flights.has(courier)
 const gait=Math.min(1.5,Math.hypot(vx,vz)/3.3)*(calm()?.25:1);held.position.set(Math.sin(stride)*.012*gait,-.78-Math.abs(Math.sin(stride))*.022*gait,-.86);held.rotation.set(.1,0,Math.sin(stride)*.014*gait)
 handView(dt,playing&&out<.5&&!caught&&!craft)
 const arriving=flights.has(courier)&&!carry,toBench=arriving&&data.bench
 stack.forEach((o,i)=>{o.visible=i<Math.min(data.crates-Number(arriving&&!toBench),18);o.position.copy(stackSpot(i))})
 const at=opened?openTime-opened:0,squash=calm()?0:Math.sin(settle*40)*settle*.35
 workCrate.visible=!!data.bench&&!toBench||opened>0;workCrate.position.copy(benchSpot)
 workCrate.scale.set(1+squash*.5,1-squash,1+squash*.5).multiplyScalar(opened?1-ease(1.35,openTime,at):1)
 workCrate.rotation.y=Math.PI/2;workCrate.rotation.z=opened&&at<.4&&!calm()?Math.sin(at*55)*.035:0
 workCrate.userData.lid.rotation.x=opened?-1.9*ease(.34,.6,at)-.18*Math.sin(clamp((at-.6)*9,0,Math.PI)):0
 slots.forEach((row,k)=>row.forEach((o,i)=>showItem(o,data.stock[k][i],dt)))
 looseSlots.forEach((o,i)=>showItem(o,data.loose[i],dt))
 washSlots.forEach((o,i)=>{const w=data.wash[i];if(w){o.position.copy(washSpot(w[0]));o.quaternion.setFromAxisAngle(o.up,i*2.1).premultiply(slopeTurn(o.position.x,o.position.z))}showItem(o,w?.[1],dt)});showTags()
 toolModel.visible=!tool;breaches.forEach((o,i)=>{const h=data.holes.find(h=>h.spot===i);o.visible=!!h;torn.value.setComponent(i,h?(i%2?-1:1):0);if(h)o.userData.boards.forEach((b,n)=>b.visible=!h.harm||job?.hole===h&&job.hits>n*2)})
 fittings.forEach(([id,list])=>{if(!works.has(id))for(const o of list)o.visible=has(id)})
 lens.rotation.y=beamYaw+spin;beam.rotation.set(beamTip,beamYaw+spin,0)
 lever.rotation.x=.55-1.1*ease(0,.35,lookout)+.5*tight
 halo.material.opacity=height<6||screen==='title'?.55*flame:0;halo.scale.setScalar(7+pulse*5+tight*3)
 lamp(flame*(1+pulse*.5),tight,mix(wideSpread(),tightSpread(),tight))
 // The keeper's own lantern, for everywhere the great lamp does not reach.
 handLight.intensity=screen==='play'&&!aim?Math.max(0,night-.35)*(height>6?1.6:4.2)*(1+.05*Math.sin(clock*13)):0
 handLight.position.copy(camera.position).add(handLightAt.set(-.25,.55,.1).applyQuaternion(camera.quaternion))
 if(caught){handLight.intensity=caught.t<bites[0]?5:.35+gapeAt(caught.t);handLight.position.copy(camera.position).add(handLightAt.set(0,caught.t<bites[0]?.35:.02,caught.t<bites[0]?.2:-.25).applyQuaternion(camera.quaternion))}
 air.mist.value=mix(.32,sky()[0],night)
 chimneySmoke(clock,settings.graphics)
 drawWorld(clock,night,settings.graphics)
}
// The graphics setting starts at full. A machine that stays slow for several seconds in a row steps resolution and grass down.
let fit=1,slowTime=0,slowFrames=0,slowRuns=0
function keepUp(ms){
 if(ms>250||screen!=='play')return
 slowTime+=ms;if(++slowFrames<60)return
 slowRuns=slowTime/60>18.5?slowRuns+1:0
 if(slowRuns>2&&fit>.5){slowRuns=0;if(fit===1)fit=.84;else if(shot.samples>2){shot.samples=2;shot.dispose()}else fit=Math.max(.5,fit*.82);resize()} // .84: one picture dot per screen dot
 slowTime=slowFrames=0
}
function resize(){
 if(!graphics)return
 const sharp=fit*(.5+settings.graphics/200)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55)*1.19*sharp)
 const blades=Math.round(bladeCount*sharp*sharp);for(const o of tufts){const n=o.list.findIndex(i=>i>=blades);o.count=n<0?o.list.length:n}
 renderer.setSize(innerWidth,innerHeight,false);sizeAir(renderer.domElement.width,renderer.domElement.height)
 sun.shadow.needsUpdate=true
 renderer.toneMappingExposure=.65+settings.brightness*.009
 camera.aspect=tableCam.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();tableCam.updateProjectionMatrix();keep.setSize(Math.max(2,renderer.domElement.width>>4),Math.max(2,renderer.domElement.height>>4));blurred=false
}
function look(dx,dy){
 if(craft){reach3(dx*1.15,dy*1.15);return}
 if(caught)return
 const k=aim?.8-.25*tight:1
 wantHeading-=dx*k;wantPitch=clamp(wantPitch-dy*k*(settings.invert?-1:1),aim?-1.41:-1.43,aim?.35:1.43)
 if(!aim){heading=wrap(wantHeading);wantHeading=heading;pitch=wantPitch}
}
if(graphics){
 renderer.domElement.onclick=()=>{if(screen==='play')lock()}
 document.addEventListener('mousemove',e=>{
   if(screen==='play'&&craft&&!locked())reachTo(e.clientX,e.clientY)
   else if(screen==='play'&&(locked()||dragLook&&e.buttons&1)){
     const f=(.00075+.000027*settings.sens)*(locked()?1:2);look(e.movementX*f,e.movementY*f)
   }
 })
 document.addEventListener('pointerlockchange',()=>{if(!locked()&&screen==='play')pause()})
 addEventListener('pointerup',()=>{squeeze=false;release()})
 addEventListener('pointerdown',e=>device=e.pointerType==='touch'?'touch':'mouse',true)
 const viewport=renderer.domElement
 viewport.onpointerdown=e=>{
   if(screen!=='play')return
   if(e.pointerType!=='touch'){if(craft&&e.button===0)press();dragLook=!locked()&&e.button===0;if(locked()&&aim&&e.button===0)squeeze=true;return}
   viewport.setPointerCapture(e.pointerId)
   if(craft){reachTo(e.clientX,e.clientY);press();return}
   const p={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
   if(e.clientX<innerWidth*.49)touchMove=p;else touchLook=p
 }
 viewport.onpointermove=e=>{
   if(craft&&e.pointerType==='touch'){reachTo(e.clientX,e.clientY);return}
   if(touchMove?.id===e.pointerId){touchMove.dx=clamp((e.clientX-touchMove.x)/42,-1,1);touchMove.dy=clamp((touchMove.y-e.clientY)/42,-1,1)}
   if(touchLook?.id===e.pointerId){look((e.clientX-touchLook.x)*.007,(e.clientY-touchLook.y)*.007);touchLook.x=e.clientX;touchLook.y=e.clientY}
 }
 viewport.onpointerup=viewport.onpointercancel=e=>{if(touchMove?.id===e.pointerId)touchMove=null;if(touchLook?.id===e.pointerId)touchLook=null}
}
document.querySelector('#use').onclick=interact
document.querySelector('#break').onclick=pause
const fBtn=document.createElement('button'),lBtn=document.createElement('button')
fBtn.textContent='Oil';fBtn.onclick=refuel;lBtn.textContent='Condense';lBtn.onpointerdown=()=>squeeze=true;lBtn.onpointerup=lBtn.onpointercancel=()=>squeeze=false
touch.insertBefore(fBtn,touch.lastChild);touch.insertBefore(lBtn,touch.lastChild)
onkeydown=e=>{
 device='mouse'
 if(screen!=='play')return
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(e.code))e.preventDefault()
 keys[e.code]=true
 if(e.repeat)return
 if(e.code==='Space')craft?press():jump()
 if(e.code==='KeyE')interact()
 if(e.code==='KeyF')refuel()
 if(e.code==='KeyQ')eat()
 if(e.code==='Escape')pause()
}
onkeyup=e=>{delete keys[e.code];if(e.code==='KeyE'||e.code==='Space')release()}
onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};onresize=resize
function input(dt){
 const pad=document.hasFocus()?navigator.getGamepads?.()?.[0]:null,prev=gamepad
 gamepad=pad?pad.buttons.map(b=>b.pressed):[]
 const tap=i=>gamepad[i]&&!prev[i],axis=i=>Math.abs(pad?.axes[i])>.17?pad.axes[i]:0
 if(gamepad.some(Boolean)||[0,1,2,3].some(i=>Math.abs(axis(i))>.4))device='pad'
 if(screen==='play'){
   sx=Number(!!keys.KeyD)-Number(!!keys.KeyA)+(touchMove?.dx||0)+axis(0)
   sy=Number(!!keys.KeyW)-Number(!!keys.KeyS)+(touchMove?.dy||0)-axis(1)
   fastWalk=keys.ShiftLeft||keys.ShiftRight||gamepad[7]
   look(axis(2)*dt*2.3+(Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft))*dt*1.5,axis(3)*dt*1.55+(Number(!!keys.ArrowDown)-Number(!!keys.ArrowUp))*dt)
   if(prev[0]&&!gamepad[0]&&device==='pad')release()
   if(tap(9))pause();else if(tap(0))interact();else if(tap(2))refuel();else if(tap(3))eat()
 }else if(pad){
   const items=[...menu.querySelectorAll('button:enabled,input')],i=items.indexOf(document.activeElement),el=items[i]
   if(!el)items[0]?.focus()
   else if(tap(0))el.click()
   else if(el.type==='range'&&(tap(14)||tap(15))){el.value=+el.value+(tap(14)?-5:5);el.oninput()}
   else if([12,13,14,15].some(tap))items[(i+items.length+(tap(12)||tap(14)?-1:1))%items.length]?.focus()
   else if(screen==='pause'&&(tap(1)||tap(9)))resume()
 }
}
function frame(ms){
 keepUp(ms-last);const dt=Math.min(.05,(ms-last)/1000);last=ms
 input(dt);update(dt);frameTime=screen==='play'?dt:0
 if(state==='title'&&graphics){if(screen!=='play')clock+=dt;titleStep(dt)}
 if(screen==='play'||state==='title'){stepMotion(dt,clock,night);stepWeather(dt)}
 if(audio){bus.gain.setTargetAtTime(1.65*settings.master/100*(screen==='play'?1:state==='title'?.75:.4),audio.currentTime,.08)}
 if(audio&&ms-ambienceAt>90){ambienceAt=ms;stepAmbience()}
 if(screen==='play'&&aim)compass()
 if(screen==='play'&&ms>=startedAt){hudUpdate();startedAt=ms+70}
 render();requestAnimationFrame(frame)
}
resize();title();setTimeout(titleWake,600)
// Build every shader now, creatures and half-eaten meals included, so nothing stutters the first time it shows.
if(graphics){
 const o=new T.Group();for(const m of [...Object.values(bitten),...Object.values(hollows).map(h=>h[0].material)])o.add(new T.Mesh(m.vertexColors?geometry('cheese')[0][1]:ballGeo,m))
 scene.add(o);renderer.setRenderTarget(shot);renderer.compile(scene,camera);renderer.setRenderTarget(null);scene.remove(o)
 const tray=new T.Group();for(const m of [...Object.values(grain),toolGhostMat,smudgeMat,paintMat,threadMat,ropeMat,hintMat])tray.add(new T.Mesh(m===smudgeMat||m===paintMat?smudgeGeo:m.vertexColors?geometry('beam')[0][1]:threadGeo,m));tray.children.forEach(o=>o.castShadow=o.receiveShadow=true)
 bench3.add(tray);renderer.setRenderTarget(shot);renderer.compile(bench3,tableCam);renderer.setRenderTarget(null);bench3.remove(tray)
}
requestAnimationFrame(frame)
