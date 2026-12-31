'use strict'
const menu=document.querySelector('section'),cover=document.querySelector('#cover'),touch=document.querySelector('#touch')
const prefs={master:45,effects:65,steady:false,dim:false,graphics:100,crt:true,bloom:true}
try{const old=JSON.parse(localStorage.timeBreaker);Object.assign(prefs,old);if(old.low&&old.graphics===undefined)prefs.graphics=20}catch{}
// what the player picked on the Jam site, or in here before
if(window.jamSettings){const s=jamSettings.of('time-breaker');Object.assign(prefs,{graphics:100,master:45,steady:false});if('graphics' in s)prefs.graphics=min(1,s.graphics)*100;if('volume' in s)prefs.master=s.volume*100;if('shake' in s)prefs.steady=!s.shake}
prefs.low=prefs.graphics<30
let fallen=0,ctx,back,usingTouch=matchMedia("(pointer:coarse)").matches,mouse,keys={},pointer={},pad=[],old=[],last=0
const sounds={fan:[340,68,.19],lance:[975,41,.33],fire:[710,145,.09],hit:[180,55,.08],hurt:[160,30,.35],dash:[480,52,.19],warn:[235,485,.26],shot:[370,70,.24],freeze:[170,1250,.55],release:[1400,35,.48],mark:[770,1050,.13],break:[119,24,.42],ui:[510,790,.11],win:[330,990,.85],lose:[285,44,.95]}
function sound(id){
  if(!ctx)return
  const [a,b,d]=sounds[id],now=ctx.currentTime
  for(const ratio of [1,1.5]){
    const o=ctx.createOscillator(),g=ctx.createGain()
    o.type=ratio===1?'triangle':'sine'
    o.frequency.value=a*ratio;o.frequency.exponentialRampToValueAtTime(b*ratio,now+d)
    g.gain.value=0;g.gain.linearRampToValueAtTime(prefs.master*prefs.effects*.000018/ratio,now+.006)
    g.gain.exponentialRampToValueAtTime(.00001,now+d)
    o.connect(g).connect(ctx.destination);o.start();o.stop(now+d)
  }
}
function unlock(){
  if(!window.AudioContext)return
  ctx??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume()
}
function screen(id,html=''){
  mode=id;keys={};pointer={};input.fire=false;input.x=input.y=0
  menu.innerHTML=html;menu.className=id==='title'?'title':['intro','pause','settings','result','erase'].includes(id)?'panel':''
  menu.querySelectorAll('h1,h2').forEach(heading)
  canvas.parentElement.classList.toggle('crt',prefs.crt)
  menu.hidden=id==='play';touch.hidden=!menu.hidden||!usingTouch
  cover.hidden=!['title','erase'].includes(id)&&!(id==='settings'&&back!==pauseMenu)
  canvas.style.cursor='default'
}
function button(name,fn,primary=false,parent=menu){
  const b=document.createElement('button')
  b.innerHTML=name;b.className=primary?'primary':''
  b.onclick=()=>{unlock();sound('ui');fn()}
  parent.append(b);return b
}
const clockText=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const keep=()=>{try{localStorage.timeBreaker=JSON.stringify(prefs);return true}catch{return false}}
function title(again){
  const b=prefs.best
  screen('title','<h1>Time Breaker</h1>'+(b?'<small>'+(b.won?'Clock restored in '+clockText(b.time):'Best: wave '+b.wave+' of '+waves.length)+'</small>':''))
  if(!again)menu.classList.add('fresh')
  const play=button('Play',leaveTitle,true);button('Settings',()=>settings(()=>title(true)))
  if(b)button('Erase data',confirmErase)
  ;[...menu.children].forEach((e,i)=>e.style.setProperty('--n',i));play.focus({preventScroll:true})
}
// Play stops the clock on the moon first, then the menu shatters.
function leaveTitle(){
  mode='leave';menu.className='title gone';sound('freeze');titleTime.stop(performance.now()/1000)
  setTimeout(()=>{if(mode==='leave')intro()},prefs.dim?120:460)
}
function confirmErase(){
  const b=prefs.best
  screen('erase','<small>No way back</small><h2>Erase data</h2><div>Your record, '+(b.won?'the clock restored in '+clockText(b.time):'wave '+b.wave+' of '+waves.length)+', is erased for good.<br>Your settings stay as they are.</div>')
  const row=document.createElement('div');row.className='actions';menu.append(row)
  button('Keep it',()=>title(true),true,row).focus()
  button('Erase it',()=>{delete prefs.best;if(!keep()){prefs.best=b;menu.querySelector('div').textContent='This browser does not let the game change its save. Nothing was erased.';return}sound('release');titleTime.rewind(performance.now()/1000);title(true)},false,row)
}
function controls(){
  const names=usingTouch?['Drag left half','Drag right half','Dash','Freeze • tap again','Swap','Pause']:pad.length?['Left stick','Right stick','A','X','RB','Start']:['W A S D','Mouse + left click','Space','Right click • again to release','Q or 1 / 2 / 3','Esc']
  return ['Move','Aim & fire','Dash through danger','Freeze → release','Switch weapon','Pause'].map((s,i)=>'<p>'+s+'<b>'+names[i]+'</b></p>').join('')
}
function intro(){
  screen('intro','<small>01 &nbsp; / &nbsp; The shattered observatory</small><h2>Break time</h2>'+controls()+'<div>Saber fires fast. Fan spreads three shots. Lance pierces.<br>Time resumes after 8 queued hits or 3 seconds.</div>')
  button('Begin',restart,true)
}
function resume(){screen('play')}
function restart(){fresh();resume()}
function pause(){
  if(mode!=='play')return
  screen('pause','<h2>Paused</h2>'+controls())
  const actions=document.createElement('div');actions.className='actions';menu.append(actions)
  button('Resume',resume,true,actions);button('Settings',()=>settings(pauseMenu),false,actions)
  button('Restart',restart,false,actions);button('Title',title,false,actions)
}
function pauseMenu(){resume();pause()}
function settings(from){
  back=from;screen('settings','<h2>Settings</h2>')
  for(const [k,name] of Object.entries({master:'Master volume',effects:'Effects volume',graphics:'Graphics',steady:'Reduce shake',dim:'Reduce flashes',crt:'CRT scanlines',bloom:'Light bloom'})){
    const row=document.createElement('label'),slider=typeof prefs[k]==='number'
    row.innerHTML=name+'<input type="'+(slider?'range':'checkbox')+'">'
    const el=row.lastChild
    el.checked=!!prefs[k];el.value=prefs[k]
    const fill=()=>el.style.setProperty('--v',el.value+'%');fill()
    el.oninput=()=>{
      prefs[k]=slider?+el.value:el.checked
      fill();if(k==='graphics'){prefs.low=prefs.graphics<30;resize()}
      canvas.parentElement.classList.toggle('crt',prefs.crt)
      keep()
      const [name,v]={graphics:['graphics',prefs.graphics/100],master:['volume',prefs.master/100],steady:['shake',prefs.steady?0:1]}[k]||[]
      if(name)window.jamSettings?.set('time-breaker',name,v)
    }
    el.onchange=()=>sound('ui');menu.append(row)
  }
  button('Back',back,true)
}
function waveNumber(){return String(level+1).padStart(2,'0')}
function choose(){
  screen('upgrade','<small>Wave '+waveNumber()+' cleared</small><h2>Choose a gift</h2><div class="row"></div>')
  const pool=upgrades.filter(card=>(p.ranks[card[3]]||0)<card[5])
  for(let i=0;i<3;i++){
    const card=pool[Math.floor(Math.random()*pool.length)]
    // Offer three different upgrade families whenever possible.
    for(let j=pool.length-1;j>=0;j--)if(pool[j][0]===card[0])pool.splice(j,1)
    const [icon,name,desc,key,,limit]=card
    button('<i style="background-position-x:'+icon*25+'%"></i>'+name+'<span>'+desc+'</span><small>Rank '+((p.ranks[key]||0)+1)+' / '+limit+'</small>',()=>{
      takeCard(card);resume()
    },false,menu.lastChild).className='card'
  }
  sound('win')
}
function end(won){
  const b=prefs.best,worth=o=>o?o.won?1e6-o.time:o.wave:0,run={won,wave:level+1,time:elapsed}
  if(worth(run)>worth(b)){prefs.best=run;keep()}
  sound(won?'win':'lose')
  screen('result','<small>Wave '+waveNumber()+' / '+waves.length+'</small><h2>'+(won?'Time restored':'Time fractured')+'</h2><p>Active time<b>'+clockText(elapsed)+'</b></p><p>Constructs defeated<b>'+kills+'</b></p><p>Best queue<b>'+best+' / 8</b></p>')
  button('Retry',restart,true);button('Title',title)
}
function escape(){
  if(mode==='play')pause()
  else if(mode==='pause')resume()
  else if(mode==='settings')back()
  else if(mode==='erase')title(true)
  else if(mode==='intro')title()
}
onkeydown=e=>{
  if(e.repeat)return
  if(e.code==='Escape')escape()
  else if(mode==='play'){
    keys[e.code]=true
    if(e.code==='KeyQ')switchWeapon()
    if(/^Digit[123]$/.test(e.code))switchWeapon(Number(e.code.at(-1))-1)
    if(e.code==='Space'){e.preventDefault();poll();dash()}
  }
}
onkeyup=e=>delete keys[e.code]
onblur=()=>{old=pad;pause()};document.onvisibilitychange=()=>{if(document.hidden)pause()}
document.oncontextmenu=e=>e.preventDefault()
// Pointer events alone skip the second button of a mouse chord.
canvas.onmousedown=e=>{
  if(mode!=='play')return
  aim(e)
  if(e.button===2)freeze()
  if(e.button===0){input.fire=true;if(!p.gun)fire()}
}
onmouseup=e=>{if(e.button===0)input.fire=false}
addEventListener('keydown',unlock,true);addEventListener('pointerdown',unlock,true)
document.addEventListener('pointerdown',e=>{
  usingTouch=e.pointerType==='touch'
  touch.hidden=mode!=='play'||!usingTouch
  if(usingTouch)mouse=null
},true)
function aim(e){
  if(e.pointerType!=='touch')mouse=e
  const r=canvas.getBoundingClientRect()
  input.mx=(e.clientX-r.left)*1672/r.width-835;input.my=(e.clientY-r.top)*941/r.height-441
  canvas.style.cursor=hypot(input.mx,input.my)<R+26?'none':'default'
  input.a=atan2(input.my-p.y,input.mx-p.x)
}
canvas.onpointerdown=e=>{
  if(mode!=='play')return
  canvas.setPointerCapture(e.pointerId)
  if(e.pointerType==='touch'){
    touch.hidden=false;usingTouch=true
    const left=e.clientX<innerWidth/2
    pointer[e.pointerId]={left,x:e.clientX,y:e.clientY}
    if(!left){aim(e);input.fire=true;if(!p.gun)fire()}
  }
}
canvas.onpointermove=e=>{
  if(mode!=='play')return
  const z=pointer[e.pointerId]
  if(!z){if(e.pointerType!=='touch')aim(e);return}
  const x=e.clientX-z.x,y=e.clientY-z.y
  if(z.left){z.dx=x/27;z.dy=y/27}
  else if(hypot(x,y)>5)input.a=atan2(y,x)
}
canvas.onpointerup=canvas.onpointercancel=e=>{
  if(!pointer[e.pointerId]?.left&&!(e.buttons&1))input.fire=false
  delete pointer[e.pointerId]
}
;[freeze,dash,()=>switchWeapon(),pause].forEach((fn,i)=>touch.children[i].onpointerdown=fn)
function poll(){
  const g=document.hasFocus()?navigator.getGamepads?.()?.[0]:null
  pad=g?g.buttons.map(b=>b.pressed):[]
  if(!g&&old.length)input.fire=false
  const pressed=i=>pad[i]&&!old[i]
  if(mode==='play'){
    if(mouse)input.a=atan2(input.my-p.y,input.mx-p.x)
    const z=Object.values(pointer).find(o=>o.left)
    const axis=i=>Math.abs(g?.axes[i])>.2?g.axes[i]:0
    input.x=(z?.dx||0)+axis(0)+Number(!!keys.KeyD)-Number(!!keys.KeyA)
    input.y=(z?.dy||0)+axis(1)+Number(!!keys.KeyS)-Number(!!keys.KeyW)
    if(g && (axis(2)||axis(3)||pad[7]||old[7]||!mouse)){
      mouse=null
      input.fire=!!(axis(2)||axis(3)||pad[7])
      if(axis(2)||axis(3))input.a=atan2(axis(3),axis(2))
    }
    if(g){
      if(pressed(0))dash()
      if(pressed(2))freeze()
      if(pressed(5))switchWeapon()
      if(pressed(9))pause()
    }
  }else if(g){
    const list=[...menu.querySelectorAll('button,input')],i=list.indexOf(document.activeElement),el=list[i]
    const slider=el?.type==='range'
    if(i<0)list[0]?.focus()
    if(pressed(12)||pressed(13)||(!slider&&(pressed(14)||pressed(15)))){
      const step=mode==='pause'&&(pressed(12)||pressed(13))?2:1
      list[(i+(pressed(12)||pressed(14)?-step:step)+list.length)%list.length]?.focus()
    }
    if(slider&&(pressed(14)||pressed(15))){el.value=+el.value+(pressed(14)?-5:5);el.oninput()}
    if(pressed(0))(el||list[0])?.click()
    if(pressed(1)||pressed(9))escape()
  }
  old=pad
}
function resize(){
  const scale=min(1.4,canvas.clientWidth/1672*devicePixelRatio)*(.4+.006*prefs.graphics)
  canvas.width=Math.round(1672*scale);canvas.height=Math.round(941*scale)
  if(mouse)aim(mouse)
}
function frame(ms){
  let dt=min(.05,(ms-last)/1000);last=ms;poll()
  while(dt>0&&mode==='play'){tick(min(dt,1/100));dt-=.01}
  if(mode==='fall'){
    fallen+=dt
    fx=fx.filter(f=>(f.life-=dt)>0)
    if(fallen>.55)end(false)
  }
  draw(ms/1000);requestAnimationFrame(frame)
}
onresize=resize;resize();fresh();title();unlock();requestAnimationFrame(frame)
