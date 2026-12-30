'use strict'
const menu=document.querySelector('#menu'),hud=document.querySelector('#hud'),touch=document.querySelector('#touch')
const strip=document.querySelector('#strip'),scope=document.querySelector('#scope'),notice=document.querySelector('#notice'),prompt=document.querySelector('#prompt'),lookHint=document.querySelector('#look'),guide=document.querySelector('#guide')
let device=matchMedia('(pointer:coarse)').matches?'touch':'mouse'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const normal={day:300,night:180},short={day:60,night:36}
const settings={sens:45,invert:false,brightness:50,quality:70,master:65,effects:70,steady:false,fast:false}
const schedules=[
 [[20,0,-24],[70,1,26]],
 [[16,0,36],[44,1,-24],[84,0,-52],[117,1,20]],
 [[14,0,-34],[44,2,57],[68,0,21],[109,1,-57],[138,2,14]],
 [[14,0,40],[36,3,-53],[57,1,13],[83,0,-19],[100,2,55],[141,3,18]],
 [[12,0,-38],[32,2,48],[54,0,46],[70,3,-57],[90,1,-12],[115,0,23],[123,2,-54],[142,3,31]]
]
const encounters=[
 {name:'Cargo ship',window:33,hold:4,r0:107,r1:75},
 {name:'Lurker',window:24,hold:2,r0:68,r1:5,damage:24},
 {name:'Climber',window:30,hold:3,r0:73,r1:5,damage:33},
 {name:'Mimic',window:27,hold:2.6,r0:77,r1:5,damage:29}
]
const fresh=()=>({day:1,phase:'day',left:300,hp:100,fuel:145,tank:58,food:2,scrap:3,crates:2,bench:0,boxes:[0,0,0],
 upgrades:[false,false,false],saved:0,repelled:0,delivered:0,today:0,ended:'',fast:false})
let data=fresh(),stored=false,screen='title',state='title',heading=0,pitch=0,beamAngle=0,aim=false,shutter=true
let clock=0,night=0,events=[],progress=0,keys={},carry=false,remaining=0,flash=0,damageTilt=0,noticeText='',target,startedAt=0,last=0,foodReady=true
let x=0,z=34,height=0,visualHeight=0,vx=0,vz=0,turn=0,touchMove,touchLook,dragLook=false,gamepad=[]
const display=Math.floor
try{
 const saved=JSON.parse(localStorage.lastLighthouse||'null')
 if(saved?.settings)for(const k in settings)if(typeof settings[k]===typeof saved.settings[k])settings[k]=typeof settings[k]==='number'?clamp(saved.settings[k],0,100):saved.settings[k]
 if(saved?.data&&Number.isInteger(saved.data.day)&&saved.data.day>=1&&saved.data.day<=5&&Array.isArray(saved.data.boxes)&&saved.data.boxes.length===3&&Array.isArray(saved.data.upgrades)&&saved.data.upgrades.length===3&&['day','night'].includes(saved.data.phase)&&saved.data.boxes.every(v=>Number.isFinite(v)&&v>=0)&&saved.data.upgrades.every(v=>typeof v==='boolean')&&['left','hp','fuel','tank','food','scrap','crates','bench','saved','repelled','delivered','today'].every(k=>Number.isFinite(saved.data[k])&&saved.data[k]>=0)){
   data={...fresh(),...saved.data};stored=true
 }
}catch{}
let dusk=null
function persist(){
 try{
   let record={...data,crates:data.crates+Number(carry)}
   if(state==='night'&&dusk&&!data.ended)record=dusk
   localStorage.lastLighthouse=JSON.stringify({settings,data:record});stored=true
 }catch{}
}
const duration=()=>data.fast?short:normal
const hull=()=>data.upgrades[2]?135:100
const seconds=()=>Math.max(0,Math.ceil(data.left))
function message(text){noticeText=text;flash=3.8}
let audio,bus,surf,grit
function unlock(){
 if(!window.AudioContext)return
 if(!audio){
   audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination)
   const samples=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),b=samples.getChannelData(0)
   grit=audio.createBuffer(1,audio.sampleRate*2.5,audio.sampleRate);grit.getChannelData(0).forEach((_,i,a)=>a[i]=Math.random()*2-1)
   let low=0
   for(let i=0;i<b.length;i++){low=.982*low+.018*(Math.random()*2-1);b[i]=low*3}
   const wind=audio.createBufferSource();wind.buffer=samples;wind.loop=true
   surf=audio.createGain();wind.connect(surf).connect(bus);wind.start()
 }
 if(audio.state==='suspended')audio.resume()
}
// cues (sounds.js): layers of [wave, from Hz, to Hz, delay, length, level, lowpass, attack]
function sound(id,wait=0){
 if(!audio||!settings.effects)return
 for(const [wave,f0,f1,delay,dur,level,low,attack] of cues[id]){
   const t=audio.currentTime+wait+delay,g=audio.createGain(),noise=wave==='n',o=noise?audio.createBufferSource():audio.createOscillator()
   let from=o,freq=o.frequency
   if(noise||low){
     const f=from=audio.createBiquadFilter();o.connect(f)
     if(noise){o.buffer=grit;o.loop=true;f.type='bandpass';f.Q.value=1.2;freq=f.frequency}else{f.type='lowpass';f.frequency.value=low}
   }
   if(!noise)o.type={s:'sine',t:'triangle',w:'sawtooth',q:'square'}[wave]
   freq.setValueAtTime(f0,t);freq.exponentialRampToValueAtTime(f1,t+dur)
   const peak=Math.max(.0002,level*settings.effects*.0045)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+Math.min(attack,dur*.9));g.gain.exponentialRampToValueAtTime(.0001,t+dur)
   from.connect(g).connect(bus);o.start(t,noise?Math.random()*2:undefined);o.stop(t+dur+.02)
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
function title(){
 state='title';clearMotion();for(const o of [...vessels,...beasts])o.visible=false
 show('title','<h1><img src="title.webp" alt="The Last Lighthouse"></h1>','<span class="lead">Stock the keeper’s cottage by day. Guide ships and guard the coast when the fog rolls in.</span>')
 if(!graphics){menu.firstChild.insertAdjacentHTML('beforeend','<p>WebGL is unavailable. Enable hardware acceleration or try another browser.</p>');return}
 if(stored&&!data.ended)button('Continue',()=>start(false),true)
 button('New watch',()=>stored?confirmNew():start(true),!stored)
 button('Settings',()=>options(title))
}
function confirmNew(){
 show('confirm','<h2>Start a new watch?</h2>','This replaces your saved run.')
 button('Start over',()=>start(true),true);button('Keep my watch',title)
}
function start(reset){
 carry=false;if(reset){
   data=fresh();data.fast=settings.fast;data.left=duration().day;dayMeal()
 }
 if(data.phase==='night'){data.left=duration().night;dusk=structuredClone(data)}else dusk=null
 setupPhase();persist();resume()
}
function setupPhase(){
 for(const o of vessels)o.scale.setScalar(shipScale)
 lookout=spin=pour=opened=0;kindle=9;clearMotion();state=data.phase;flame=Number(state==='night');night=state==='night'?1:0;aim=false;shutter=true;events=[];progress=0;vx=vz=0
 if(state==='day'){x=0;z=data.day===1?20:15;height=visualHeight=0;heading=Math.PI;pitch=-.06}
 else{x=.79;z=-1.2;height=visualHeight=topY;heading=0;pitch=-.08}
 for(const o of [...vessels,...beasts])o.visible=false
}
function resume(){show('play','');lock()}
function pause(){
 if(screen!=='play')return
 show('pause','<h2>Watch paused</h2>','WASD to move · mouse to look · Shift to hurry<br>E to interact · L to shutter the beam · F to refuel<br>Esc pauses. Touch uses left and right drag. Gamepad uses sticks, A to interact, X to refuel and Y to shutter.')
 button('Resume',resume,true);button('Settings',()=>options(pausePanel));button('Reposition',()=>{reposition();resume()});button('Title',()=>{persist();title()})
}
function pausePanel(){screen='play';pause()}
function reposition(){
 vx=vz=0;aim=false
 if(state==='night'){x=.79;z=-1.23;height=visualHeight=topY}
 else {x=0;z=13.4;height=visualHeight=0}
}
function options(back){
 show('settings','<h2>Settings</h2>')
 for(const [k,label] of Object.entries({sens:'Mouse sensitivity',invert:'Invert vertical look',brightness:'Brightness',quality:'Graphics scale',master:'Master volume',effects:'Effects volume',steady:'Reduce impact motion',fast:'Short test watch on new runs'})){
   const row=document.createElement('label'),input=document.createElement('input')
   input.type=typeof settings[k]==='boolean'?'checkbox':'range';input.checked=!!settings[k];input.value=settings[k]
   row.append(label,input);menu.firstChild.append(row)
   input.oninput=()=>{settings[k]=input.type==='checkbox'?input.checked:+input.value;resize();persistSettings()}
 }
 button('Back',back,true)
}
function persistSettings(){
 try{const save=JSON.parse(localStorage.lastLighthouse||'null');localStorage.lastLighthouse=JSON.stringify({data:save?.data,settings})}catch{}
}
function dayMeal(){foodReady=data.food>0;if(foodReady)data.food--}
const stations=[
 {id:'dock',x:0,z:31.15,y:1.3},{id:'bench',x:-2.06,z:9.37,y:1.09},
 {id:'supply0',x:2.46,z:5.44,y:1.2},{id:'supply1',x:2.46,z:7.42,y:1.2},{id:'supply2',x:2.46,z:9.4,y:1.2},
 {id:'lamp',x:.75,z:-2.45,y:topY+.95}
]
function stationPrompt(id){
 if(id==='dock')return carry?'Return crate to dock':data.crates?'Pick up supply crate':'Dock is empty'
 if(id==='bench')return carry?'Place crate on workbench':data.bench?'Open crate':data.boxes.some(Boolean)?'Stock one of the marked shelves':'Workbench · repairs and upgrades'
 if(id.startsWith('supply')){
   const i=+id.at(-1),amount=data.boxes[i],name=['Fuel','Food','Scrap'][i]
   return amount?'Store '+amount+' '+name.toLowerCase():name+' shelf · '+[data.fuel,data.food,data.scrap][i]+(i===2?' · Manage repairs':'')
 }
 return state==='day'?'End day early':'Take beam control'
}
function focus(){
 if(aim)return null
 let best=null,score=.73
 for(const o of stations){
   if(o.id==='lamp'&&height<6||o.id!=='lamp'&&height>1.7)continue
   if(o.id.startsWith('supply')||o.id==='bench'){if(z>11.78||z<4.1||Math.abs(x)>3)continue} // inside the room, so no wall can be in between
   const dx=o.x-x,dy=o.y-(visualHeight+1.67),dz=o.z-z,d=Math.hypot(dx,dy,dz)
   const reach=o.id==='dock'?3.15:2.65
   if(d>reach||d<.09)continue
   const dot=(-Math.sin(heading)*Math.cos(pitch)*dx+Math.sin(pitch)*dy-Math.cos(heading)*Math.cos(pitch)*dz)/d
   if(dot>score){score=dot;best=o}
 }
 return best
}
function interact(){
 if(screen!=='play')return
 if(aim){aim=false;sound('shutter');message('Beam holds its current bearing');return}
 target=focus()
 if(!target)return
 const id=target.id
 if(id==='lamp'){
   if(state==='day'){
     show('confirm','<h2>Start the night?</h2>','Opened supplies move onto their shelves. Sealed crates stay safe until morning.')
     button('Light the lamp',()=>{beginNight();resume()},true);button('Keep preparing',resume)
   }else{
     aim=true;shutter=true;sound('command');message('Aim at a target until its progress fills.')
     // The lens swings one full turn, sweeping the whole sea, and settles where the keeper looks.
     spin=calm()?0:wrap(beamAngle-heading)+tau;beamAngle=heading;pulse=1
   }
   return
 }
 if(id==='dock'){
   if(state!=='day')return
   const top=stackSpot(Math.min(11,data.crates-Number(!carry)))
   if(carry){carry=false;data.crates++;message('Crate returned to the dock');sound('fly');sound('crate',.32);fly(courier,pose(held),spotAt(top),.4,.35,0,()=>land(top))}
   else if(data.crates){data.crates--;carry=true;message('Take the crate to the keeper’s workbench');sound('lift');puff(top,8,dust,{speed:.9,up:.5});fly(courier,spotAt(top),()=>pose(held),.42,.3,0,()=>courier.visible=false)}
 }else if(id==='bench'){
   if(carry&&data.bench){message('A sealed crate is already on the bench');return}
   if(carry){data.bench=1;carry=false;message('Crate placed · interact again to open');sound('fly');sound('crate',.3);fly(courier,pose(held),spotAt(benchSpot,1,Math.PI/2),.38,.4,0,()=>land(benchSpot))}
   else if(data.bench){
     data.bench=0;data.boxes[0]+=60;data.boxes[1]++;data.boxes[2]+=2
     message('Stock the fuel, food and scrap shelves');sound('open');opened=openTime
     flights.delete(courier);courier.visible=false
     bundleModels.forEach((o,i)=>{const from=benchSpot.clone();from.y+=.45;fly(o,spotAt(from,.3),spotAt(bundleHome[i]),.42,.55,.62+i*.16,()=>{puff(bundleHome[i],5,dust,{speed:.7,up:.3,size:.08});sound('wood')})})
   }else if(data.boxes.some(Boolean))message('Look at a shelf to store its supplies')
   else workshop()
 }else{
   const i=+id.at(-1),key=['fuel','food','scrap'][i]
   if(data.boxes[i]){
     data[key]+=data.boxes[i];data.boxes[i]=0;message(key[0].toUpperCase()+key.slice(1)+' stored');sound('fly');sound('stock',.44)
     fly(bundleModels[i],pose(bundleModels[i]),spotAt(shelfSpot(i),.7),.46,.55,0,()=>{
       bundleModels[i].visible=false;puff(shelfSpot(i),12,gold,{speed:.9,up:1,size:.05,glow:1,fall:1.8,grow:.5,spread:.3});puff(shelfSpot(i),6,dust,{speed:.6,up:.3,size:.1})
     })
   }
   else if(i===2)workshop()
   else if(i===1&&!foodReady&&data.food){dayMeal();message('A warm meal restored your pace')}
 }
 if(state==='day')persist()
}
function land(p){courier.visible=false;settle=.25;puff(p,14,dust,{speed:1.3,up:.4,size:.13,spread:.35})}
function workshop(){
 show('work','<h2>Keeper’s workshop</h2>','Scrap '+data.scrap+' · Integrity '+data.hp+'/'+hull())
 const repair=button('Repair +30 · 2 scrap',()=>{data.scrap-=2;data.hp=Math.min(hull(),data.hp+30);sound('wood');sound('wood',.16);sound('stock',.34);persist();workshop()})
 repair.disabled=data.scrap<2||data.hp>=hull()
 const items=['Efficient burner · 25% less fuel','Focused lens · 25% faster repulsion','Storm bracing · +35 integrity']
 items.forEach((name,i)=>{
   const cost=[4,5,6][i]
   const b=button(data.upgrades[i]?name+' · fitted':name+' · '+cost+' scrap',()=>{
     data.scrap-=cost;data.upgrades[i]=true;if(i===2)data.hp+=35;persist();workshop()
   });b.disabled=data.upgrades[i]||data.scrap<cost
 })
 button('Back to watch',resume,true)
}
function beginNight(){
 for(const [i,key] of ['fuel','food','scrap'].entries()){data[key]+=data.boxes[i];data.boxes[i]=0}
 if(carry){data.crates++;carry=false}
 data.phase=state='night';data.left=duration().night;data.today=0;events=[];progress=0;aim=false;shutter=true
 data.emergency=false;dusk=structuredClone(data)
 kindle=0;message('Nightfall · the first horn gives you time to aim.');sound('ignite');sound('horn',1.9);persist()
}
function refuel(){
 if(state!=='night'||height<6)return
 const amount=Math.min(72-data.tank,data.fuel)
 if(amount>0){data.tank+=amount;data.fuel-=amount;pour=.9;pulse=.6;sound('refuel');message('Lamp refueled')}
 else message(data.fuel?'Lamp tank is full':'Fuel shelves empty · shutter the lamp between targets')
}
function ending(won){
 data.ended=won?'won':'lost';persist();aim=false;state=won?'victory':'defeat'
 show('end',won?'<h2>The coast is safe</h2>':'<h2>The light went out</h2>',
 'Nights survived '+(won?5:data.day-1)+' / 5<br>Ships guided '+data.saved+' · Creatures repelled '+data.repelled+'<br>Crates delivered '+data.delivered)
 button('New watch',confirmNew,true);button('Title',title)
 if(!won)button('Retry night',()=>{
   if(dusk){data=structuredClone(dusk);setupPhase();persist();resume();return}
   start(true)
 })
}
function dawn(){
 if(data.day===5){ending(true);return}
 dusk=null;data.day++;data.phase=state='day';data.left=duration().day
 const add=data.today||1;data.crates+=add;data.delivered+=add
 const bad=data.today===0
 if(bad){data.tank=Math.max(data.tank,24);data.hp=Math.max(data.hp,38)}
 dayMeal();setupPhase();persist();sound('dawn');message(bad?'Emergency crate delivered · check the dock':add+' supply crates delivered to the dock')
}

let opened=0,stepTimer=0,lookout=0,spin=0,flame=0,kindle=9,pulse=0,gearAt=0,pour=0,settle=0
const openTime=1.7,still=matchMedia('(prefers-reduced-motion:reduce)')
const calm=()=>settings.steady||still.matches
function nightStep(dt){
 const t=(duration().night-data.left)*(data.fast?5:1),schedule=schedules[data.day-1]
 while(progress<schedule.length&&schedule[progress][0]<=t){
   const [at,kind,az]=schedule[progress++],spec=encounters[kind]
   const model=kind===0?vessels.find(o=>!o.visible):beasts[kind-1]
   if(!model||model.visible)continue
   model.visible=true
   events.push({kind,at,az:az*rad,spec,model,lit:0,age:0,bearing:az*rad})
   sound(['horn','lurker','climb','mimic'][kind]);message(kind===3?'Double call · MIMIC approaching':spec.name+' approaching')
 }
 const active=shutter&&data.tank>0
 if(active){
   const was=data.tank
   data.tank=Math.max(0,data.tank-dt*(data.upgrades[0]?.42:.56))
   if(was>=12&&data.tank<12)message('Low fuel · F to refill at the lantern')
   if(was>0&&!data.tank)message(data.fuel?'Lamp empty · press F to refuel':'Lamp empty · emergency oil available')
 }else if(!data.tank&&!data.fuel&&!data.emergency){
   data.emergency=true;data.tank=12;message('Emergency oil · shutter the lamp between targets')
 }
 for(const e of events){
   if(e.done){leave(e,dt);continue}
   const {kind,spec,model}=e
   const age=t-e.at,f=clamp(age/spec.window,0,1),r=mix(spec.r0,spec.r1,f)
   e.bearing=e.az+(kind===0?.145*Math.sin(age*.0475):.062*Math.sin(age*.075))
   const px=-Math.sin(e.bearing)*r,pz=-Math.cos(e.bearing)*r
   e.r=r
   if(kind){
     // Creatures swim in, then haul themselves up over the shore.
     const shore=1-ease(41,51,r),wet=sea(px,pz,clock)+.24,lunge=ease(.93,1,f)
     model.position.set(px,mix(wet,ground(px,pz)+.55,shore)+lunge*1.4,pz)
     model.rotation.set(-lunge*.5,e.bearing+Math.sin(clock*1.3+e.at)*.07*(1-shore),Math.sin(clock*2+e.at)*.05,'YXZ')
     animateBeast(model,dt,(e.covered?1.6:shore>.5?6.5:3.4),Number(!!e.covered),1-shore*.75)
     e.wake=(e.wake||0)-dt
     if(shore<.6&&e.wake<0){e.wake=.55;ripple(px,pz,4.5,1.7);puff({x:px,y:wet+.3,z:pz},4,foamy,{speed:1.8,up:1.7,size:.4,life:.7,fall:6,spread:.9,alpha:.5})}
     if(!e.landed&&shore>.35){e.landed=true;splash(model.position,.8);sound('splash')}
     if(e.covered&&Math.random()<.3)puff({x:px,y:model.position.y+1,z:pz},1,gold,{speed:1.4,up:1.8,size:.16,glow:1,life:.8,grow:.4,fall:-.5,spread:1})
   }else{e.yaw=e.bearing+Math.PI+.75;sail(model,px,pz,e.yaw,clock,dt,night)}
   e.covered=active&&Math.abs(wrap(beamAngle+spin-e.bearing))<beamSpread
   if(e.covered)e.lit+=dt*(data.fast?2:1)*(kind&&data.upgrades[1]?1.25:1)
   else if(kind===1)e.lit=Math.max(0,e.lit-dt*.86)
   if(e.lit>=spec.hold){
     e.done=true;e.age=0
     if(kind){data.repelled++;message(spec.name+' repelled')}else{data.saved++;data.today++;message('Ship guided safely · crate queued for dawn')}
     sound('safe');pulse=.7;if(kind)sound('hurt');else{sound('toot',.7);puff({x:model.position.x,y:model.position.y+4,z:model.position.z},22,gold,{speed:3.5,up:4.5,size:.45,glow:1,life:1.6,fall:2.2,grow:.4})}
   }else if(f>=1){
     e.done=true;e.age=0
     if(kind){
       data.hp=Math.max(0,data.hp-spec.damage);damageTilt=.65
       message(spec.name+' struck · −'+spec.damage+' integrity');sound('strike')
       puff({x:-Math.sin(e.bearing)*3.4,y:height>6?topY+2:4,z:-Math.cos(e.bearing)*3.4},34,stone,{speed:2.6,up:2,size:.2,fall:7,life:1.2,spread:1.2})
       if(!data.hp){ending(false);return}
     }else message('Ship passed without guidance')
   }
 }
 events=events.filter(e=>!e.gone)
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
 const turn=ease(.25,.95,e.age),run=ease(.5,1.2,e.age)*17;e.r+=run*dt
 const px=-Math.sin(e.bearing)*e.r,pz=-Math.cos(e.bearing)*e.r,shore=1-ease(41,51,e.r)
 if(shore<.05&&e.age>.9&&!e.dive){e.dive=e.age;splash({x:px,y:sea(px,pz,clock),z:pz},1.25);sound('splash')}
 const sink=e.dive?e.age-e.dive:0
 p.set(px,mix(sea(px,pz,clock)+.24,ground(px,pz)+.55,shore)+(sink?1.8*Math.sin(Math.min(1,sink*2)*Math.PI)-sink*sink*5:0),pz)
 model.rotation.set(sink?-.5+sink*1.9:0,e.bearing+Math.PI*turn,0,'YXZ')
 animateBeast(model,dt,11,1-ease(.3,.8,e.age),1)
 if(sink>1.25||e.age>6){model.visible=false;e.gone=true}
}
function groundAllowed(nx,nz){
 if(Math.hypot(nx,nz*.85)>38*cove(Math.atan2(nz,nx))&&!(Math.abs(nx)<1.86&&nz>=20&&nz<34.3))return false
 if(Math.hypot(nx,nz)<3.64)return false
 return !walls.some(w=>Math.abs(w.x-nx)<w.w/2+.23&&Math.abs(w.z-nz)<w.d/2+.23)
}
function surface(nx,nz){
 const stair=Math.abs(nx-stairX)<.9&&nz>=stairEnd&&nz<=stairStart
 const landing=nx>-6.33&&nx<-3.9&&nz>-1.1&&nz<=stairEnd,doorway=nx<=-2.6&&nx>=-3.95&&Math.abs(nz)<1.05
 const r=Math.hypot(nx,nz),lanternRoom=r<3.2&&r>.95&&!(Math.abs(nx-.75)<.85&&Math.abs(nz+2.56)<.52)&&Math.hypot(nx-1.75,nz-2.1)>.52
 if(height>topY-.29&&(landing||doorway||lanternRoom))return topY
 if(stair){
   const h=topY*(stairStart-nz)/(stairStart-stairEnd)
   return Math.abs(h-height)<.32?h:null
 }
 if(!groundAllowed(nx,nz))return null
 const h=ground(nx,nz);return Math.abs(h-height)<.32?h:null
}
let sx=0,sy=0,fastWalk=false
function movement(dt){
 const stride=fastWalk?(foodReady?4.9:4):3.28
 const len=Math.max(1,Math.hypot(sx,sy))
 const dx=(Math.cos(heading)*sx-Math.sin(heading)*sy)*stride/len,dz=(-Math.sin(heading)*sx-Math.cos(heading)*sy)*stride/len
 const ease=1-Math.exp(-22*dt)
 vx=mix(vx,aim?0:dx,ease);vz=mix(vz,aim?0:dz,ease)
 for(const [nx,nz] of [[x+vx*dt,z],[null,z+vz*dt]]){
   const ux=nx??x, h=surface(ux,nz)
   if(h!==null){x=ux;z=nz;height=h}
 }
 visualHeight=mix(visualHeight,height,1-Math.exp(-15*dt))
 if(Math.hypot(vx,vz)>.6){
   stepTimer-=dt
   if(stepTimer<=0){stepTimer=fastWalk?.26:.39;sound(height>3||z>24.5||z<11.8&&z>4&&Math.abs(x)<3?'wood':'step')}
 }else stepTimer=0
}
function update(dt){
 if(screen!=='play')return
 lookout=clamp(lookout+(aim?dt:-dt)/(calm()?.25:1.05),0,1);spin=calm()?0:spin*Math.exp(-3.4*dt);if(spin<.004)spin=0
 clock+=dt;flash=Math.max(0,flash-dt);opened=Math.max(0,opened-dt);damageTilt=Math.max(0,damageTilt-dt);settle=Math.max(0,settle-dt);pulse=Math.max(0,pulse-dt*.8)
 // Nightfall kindles the wick slowly with a stutter; the shutter works fast.
 kindle+=dt
 const burn=state==='night'&&shutter&&data.tank>0,full=ease(.15,2.3,kindle)
 flame=kindle<2.3?(burn?full*(calm()?1:.72+.28*Math.sin(kindle*31)*Math.sin(kindle*17)):0):mix(flame,Number(burn),1-Math.exp(-(burn?5:11)*dt))
 if(kindle<1.6&&kindle>.1&&Math.random()<.4)puff({x:0,y:11.3,z:0},1,gold,{speed:1.3,up:1.2,size:.07,glow:1,life:.9,grow:.4,spread:.3})
 if(pour>0){pour-=dt;puff({x:.75,y:topY+1.05,z:-2.3},2,gold,{speed:.25,up:1.5,size:.06,glow:1,life:.6,fall:3,grow:.6,spread:.06})}
 if(opened>0){const at=openTime-opened,was=at-dt;if(was<.4&&at>=.4){const p=benchSpot.clone();p.y+=.65;puff(p,18,dust,{speed:1.4,up:1.1,size:.13,spread:.35});puff(p,16,gold,{speed:1.1,up:1.9,size:.05,glow:1,grow:.4,fall:2.6,spread:.3})}}
 movement(dt)
 data.left=Math.max(0,data.left-dt)
 if(state==='day'){
   if(data.left===0)beginNight()
   else if(!flash&&data.left<18)message('Dusk approaching · climb the marked stair to the lamp')
 }else if(state==='night'){
   if(aim){
     const move=wrap(heading-beamAngle)*(1-Math.exp(-14*dt));beamAngle=wrap(beamAngle+move)
     gearAt+=Math.abs(move);if(gearAt>.12){gearAt=0;sound('gear')}
   }
   nightStep(dt)
   if(state==='night'&&!data.left)dawn()
 }
 night=mix(night,state==='night'?1:state==='day'?clamp(1-data.left/(data.fast?8:32),0,.76):0,1-Math.exp(-.41*dt))
}
function bearing(a){
 const n=(Math.round(-a/rad)+360)%360
 return String(n).padStart(3,'0')+'°'
}
// Bearing tape shown while the keeper has the light: ticks, cardinal points and every target.
const tape=document.querySelector('#tape'),ink=tape.getContext('2d')
function compass(){
 const w=tape.width,h=tape.height,scale=w/(150*rad),place=a=>w/2-wrap(a-heading)*scale
 ink.clearRect(0,0,w,h);ink.textAlign='center';ink.font='600 25px "Palatino Linotype",Georgia,serif'
 ink.fillStyle='#e9c38540';ink.fillRect(w/2-beamSpread*scale,0,beamSpread*2*scale,h)
 for(let d=0;d<360;d+=10){
   const at=place(-d*rad);if(at<14||at>w-14)continue
   ink.globalAlpha=Math.min(1,Math.min(at,w-at)/90);ink.fillStyle='#f7ecd4'
   ink.fillRect(at-1,h-(d%30?10:18),2,d%30?10:18);if(d%30===0)ink.fillText({0:'N',90:'E',180:'S',270:'W'}[d]||d,at,h-25)
 }
 ink.globalAlpha=1
 for(const e of events)if(!e.done){
   const at=clamp(place(e.bearing),13,w-13);ink.fillStyle=e.kind?'#8fe9d2':'#ffd38a'
   ink.beginPath();ink.moveTo(at-11,2);ink.lineTo(at+11,2);ink.lineTo(at,20);ink.fill()
 }
}
let shownNotice=''
function hudUpdate(){
 const s=seconds(),time=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 const gauge=(name,v,max,low)=>'<div><span>'+name+'</span><meter min="0" max="'+max+'" low="'+low+'" optimum="'+max+'" value="'+v+'"></meter><span>'+Math.ceil(v)+'</span></div>'
 strip.innerHTML='<header><span>'+(state==='night'?'Night ':'Day ')+data.day+' of 5</span><span>'+time+'</span></header>'+gauge('Integrity',data.hp,hull(),35)+gauge('Lamp oil',data.tank,72,12)
  +'<footer><span>Fuel '+Math.floor(data.fuel)+'</span><span>Food '+data.food+'</span><span>Scrap '+data.scrap+'</span></footer>'
 const targets=events.filter(e=>!e.done)
 scope.innerHTML=state==='night'?(aim?'Beam '+bearing(beamAngle)+(shutter?' · lit':' · shuttered'):'')+targets.map(e=>{
   const d=wrap(e.bearing-heading),where=Math.abs(d)<.14?'•':d>0?'←':'→'
   return '<div>'+where+' '+e.spec.name+' '+bearing(e.bearing)+'<meter min="0" max="1" value="'+Math.min(1,e.lit/e.spec.hold)+'"></meter>'+(e.covered?(e.kind?'Driving off':'Guiding'):e.kind?'Creature':'Ship')+'</div>'
 }).join(''):''
 target=focus()
 touch.hidden=device!=='touch'
 lookHint.hidden=device!=='mouse'||locked()
 const key={touch:'Tap',pad:'A',mouse:'E'}[device]
 const press=text=>'<b>'+key+'</b>'+text
 document.querySelector('#cross').className=target?'on':''
 prompt.innerHTML=aim?press('Leave controls')+' · '+{touch:'Tap tools',pad:'X refuel · Y shutter',mouse:'F refuel · L shutter'}[device]:target?press(stationPrompt(target.id)):carry?'Carrying crate':''
 const words=flash?noticeText:'';if(words!==shownNotice){notice.textContent=shownNotice=words;notice.style.animation='none';notice.offsetWidth;notice.style.animation=''}
 hud.classList.toggle('aim',aim);const held=events.find(e=>e.covered&&!e.done);document.querySelector('#hurt').style.opacity=damageTilt/.65
 document.querySelector('#ring').style.setProperty('--p',held?Math.min(1,held.lit/held.spec.hold):0)
 guide.textContent=data.day===1&&state==='day'?(carry?'Follow the stone path to the workbench.':data.crates===2?'Pick up a crate at the dock.':data.bench?'Open the crate on the workbench.':data.boxes.some(Boolean)?'Stock the marked shelves.':'Climb the outdoor stair to the lantern.'):state==='night'&&!aim&&height<6?'Climb the outdoor stair to the lantern.':''
}
let frameTime=0
function render(){
 if(!graphics)return
 const out=ease(0,1,lookout)
 if(screen==='title'||state==='title'){
   const sway=calm()?0:Math.sin(clock*.11)
   camera.position.set(15+sway*1.6,3.4+sway*.35,24-sway*1.2);camera.lookAt(-13,6,0)
   vessels[0].visible=true;const along=(clock*1.1+42)%80;sail(vessels[0],-62+along,-70,0,clock,.016,night)
 }else{
   // Taking control glides the view round the lens and out onto the gallery.
   const r0=Math.hypot(x,z),a0=Math.atan2(-x,-z),a=a0+wrap(heading-a0)*out,r=mix(r0,4.04,out)
   camera.position.set(-Math.sin(a)*r,visualHeight+1.67+Math.sin(out*Math.PI)*.18,-Math.cos(a)*r)
   const shake=calm()?0:damageTilt
   camera.position.y+=Math.sin(clock*47)*shake*.09;camera.rotation.set(pitch+Math.sin(clock*39)*shake*.02,heading,Math.sin(clock*28)*shake*.035,'YXZ')
 }
 const fov=69-(calm()?0:14*out);if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
 held.visible=carry&&screen==='play'&&!flights.has(courier)
 held.position.set(.05,-.8+Math.sin(clock*9)*.012*Math.min(1,Math.hypot(vx,vz)),-.86);held.rotation.set(.1,-.08,.02)
 const arriving=flights.has(courier)&&!carry,toBench=arriving&&data.bench
 stack.forEach((o,i)=>{o.visible=i<Math.min(data.crates-Number(arriving&&!toBench),12);o.position.copy(stackSpot(i))})
 const at=opened?openTime-opened:0,squash=calm()?0:Math.sin(settle*40)*settle*.35
 workCrate.visible=!!data.bench&&!toBench||opened>0;workCrate.position.copy(benchSpot)
 workCrate.scale.set(1+squash*.5,1-squash,1+squash*.5).multiplyScalar(opened?1-ease(1.35,openTime,at):1)
 workCrate.rotation.y=Math.PI/2;workCrate.rotation.z=opened&&at<.4&&!calm()?Math.sin(at*55)*.035:0
 workCrate.userData.lid.rotation.x=opened?-1.9*ease(.34,.6,at)-.18*Math.sin(clamp((at-.6)*9,0,Math.PI)):0
 for(let i=0;i<3;i++){
   const moving=flights.has(bundleModels[i])
   if(!moving){bundleModels[i].visible=data.boxes[i]>0;bundleModels[i].position.copy(bundleHome[i]);bundleModels[i].scale.setScalar(1)}
   const full=moving&&!data.boxes[i]?-1:Math.min(10,Math.ceil([data.fuel/14,data.food,data.scrap][i]))
   showcase[i].forEach((o,j)=>{
     // Goods pop onto the shelf one after another, with a little overshoot.
     const g=o.userData;if(full>=0)g.grow=j<full?Math.min(1,(g.grow??-j*.18)+frameTime*4):Math.min(0,-j*.18)
     const k=Math.max(0,g.grow??0);o.visible=k>0;o.scale.setScalar(Math.max(.01,k<1?1.25*Math.sin(k*2.1):1))
   })
 }
 lens.rotation.y=beam.rotation.y=beamAngle+spin
 lever.rotation.x=.55-1.1*ease(0,.35,lookout)
 halo.material.opacity=height<6||screen==='title'?.75*flame:0;halo.scale.setScalar(9+pulse*6)
 // Dip onto the nearest thing in the light so it is visibly lit.
 const dip=events.filter(e=>e.covered&&!e.done).map(({model:{position:p}})=>Math.atan((10.2-p.y)/Math.hypot(p.x,p.z)))
 beam.rotation.x=mix(beam.rotation.x,-(dip.length?Math.max(...dip):.12),.12)
 lamp(flame*(1+pulse*.9))
 chimneySmoke(clock,settings.quality)
 drawWorld(clock,night,settings.quality)
}
// Slow machines: step resolution and grass down until the game runs above about 32 fps.
let fit=1,slowTime=0,slowFrames=0
function keepUp(ms){
 if(ms>250)return
 slowTime+=ms;if(++slowFrames<60)return
 if(slowTime/60>31&&fit>.5){fit=Math.max(.5,fit*.82);resize()}
 slowTime=slowFrames=0
}
function resize(){
 if(!graphics)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55)*(.54+settings.quality*.0065)*fit)
 tuft.count=Math.round(bladeCount*Math.min(1,settings.quality/70)*fit*fit)
 renderer.setSize(innerWidth,innerHeight,false)
 renderer.shadowMap.needsUpdate=true
 renderer.toneMappingExposure=.65+settings.brightness*.009
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
function look(dx,dy){heading=wrap(heading-dx);pitch=clamp(pitch-dy*(settings.invert?-1:1),-1.43,1.43)}
function shutterLamp(){if(state==='night'&&height>6){shutter=!shutter;sound('shutter');message(shutter?'Lamp lit':'Lamp shuttered')}}
if(graphics){
 renderer.domElement.onclick=()=>{if(screen==='play')lock()}
 document.addEventListener('mousemove',e=>{
   if(screen==='play'&&(locked()||dragLook&&e.buttons&1)){
     const f=(.00075+.000027*settings.sens)*(locked()?1:2);look(e.movementX*f,e.movementY*f)
   }
 })
 document.addEventListener('pointerlockchange',()=>{if(!locked()&&screen==='play')pause()})
 addEventListener('pointerdown',e=>device=e.pointerType==='touch'?'touch':'mouse',true)
 const viewport=renderer.domElement
 viewport.onpointerdown=e=>{
   if(screen!=='play')return
   if(e.pointerType!=='touch'){dragLook=!locked()&&e.button===0;return}
   viewport.setPointerCapture(e.pointerId)
   const p={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
   if(e.clientX<innerWidth*.49)touchMove=p;else touchLook=p
 }
 viewport.onpointermove=e=>{
   if(touchMove?.id===e.pointerId){touchMove.dx=clamp((e.clientX-touchMove.x)/42,-1,1);touchMove.dy=clamp((touchMove.y-e.clientY)/42,-1,1)}
   if(touchLook?.id===e.pointerId){look((e.clientX-touchLook.x)*.007,(e.clientY-touchLook.y)*.007);touchLook.x=e.clientX;touchLook.y=e.clientY}
 }
 viewport.onpointerup=viewport.onpointercancel=e=>{if(touchMove?.id===e.pointerId)touchMove=null;if(touchLook?.id===e.pointerId)touchLook=null}
}
document.querySelector('#use').onclick=interact
document.querySelector('#break').onclick=pause
const fBtn=document.createElement('button'),lBtn=document.createElement('button')
fBtn.textContent='Refuel';fBtn.onclick=refuel;lBtn.textContent='Shutter';lBtn.onclick=shutterLamp
touch.insertBefore(fBtn,touch.lastChild);touch.insertBefore(lBtn,touch.lastChild)
onkeydown=e=>{
 device='mouse'
 if(screen!=='play')return
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab'].includes(e.code))e.preventDefault()
 keys[e.code]=true
 if(e.repeat)return
 if(e.code==='KeyE')interact()
 if(e.code==='KeyF')refuel()
 if(e.code==='KeyL')shutterLamp()
 if(e.code==='Escape')pause()
}
onkeyup=e=>delete keys[e.code]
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
   if(tap(9))pause();else if(tap(0))interact();else if(tap(2))refuel();else if(tap(3))shutterLamp()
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
 if(screen==='title')clock+=dt
 if(screen==='play'||screen==='title')stepMotion(dt,clock,night)
 if(audio){bus.gain.setTargetAtTime(settings.master/100*(screen==='play'?1:.4),audio.currentTime,.08);surf.gain.setTargetAtTime((height>6||z>12?.2:.065)*settings.effects/100,audio.currentTime,.17)}
 if(screen==='play'&&aim)compass()
 if(screen==='play'&&ms>=startedAt){hudUpdate();startedAt=ms+70}
 render();requestAnimationFrame(frame)
}
resize();title();requestAnimationFrame(frame)
