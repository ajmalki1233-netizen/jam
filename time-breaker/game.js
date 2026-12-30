'use strict'
const TAU=Math.PI*2, {sin,cos,hypot,atan2,min,max}=Math
const R=378, stats=[
  {hp:17,r:21,speed:101,range:166,wind:.68,rest:1.15},
  {hp:21,r:23,speed:77,range:550,wind:.96,rest:1.85},
  {hp:156,r:44,speed:76,range:325,wind:1.13,rest:2.7},
  {hp:14,r:21,speed:93,range:340,wind:1.32,rest:1.56},
  {hp:10,r:17,speed:170,range:425,wind:.72,rest:1.1},
  {hp:310,r:43,speed:97,range:520,wind:1.25,rest:2.15}
]
const waves=[
  '00000','0010010','03010300','010200',
  '40401404','310430104','0413404310','33024014',
  '41034130414','304134103410','4103241034','304150413'
]
const isBoss=o=>o.type===2||o.type===5
const weapons=[
  {name:'SABER',rate:.205,dmg:1,speed:990,color:'#56f8e5',sound:'fire'},
  {name:'FAN',rate:.46,dmg:.84,speed:785,color:'#ffca61',sound:'fan'},
  {name:'LANCE',rate:.62,dmg:3.6,speed:1370,color:'#d09bff',sound:'lance'}
]
const base={duration:3,recharge:11,power:2,dash:1.55,maxHp:100,force:1,haste:1,pace:238,
  armor:0,leech:0,repair:0,blade:0,ward:0,pierce:0,shatter:0,guard:0,extend:0,echo:0,
  blast:0,execute:0,focus:0,weapon:0}
const upgrades=[
 [0,'Borrowed time','+1 second of freeze','duration',1,2],
 [1,'Overclock','2 seconds less recharge','recharge',-2,3],
 [2,'Fracture','+1 damage per queued hit','power',1,4],
 [3,'Slipstream','0.35s less dash cooldown','dash',-.35,3],
 [4,'Second wind','+35 health and max health','maxHp',35,3],
 [2,'Honed edge','+25% weapon damage','force',.25,4],
 [1,'Quickdraw','+20% attack speed','haste',.2,4],
 [3,'Lightfoot','+30 movement speed','pace',30,3],
 [4,'Iron weave','Take 2 less damage per hit','armor',2,3],
 [4,'Siphon','Heal 2 per kill','leech',2,3],
 [4,'Rebuild','Heal 18 after each wave','repair',18,2],
 [3,'Razor step','Dashing through a foe deals 5 damage','blade',5,3],
 [0,'Time shell','+0.4s protection after release','ward',.4,3],
 [2,'Skewer','Shots pierce 1 more enemy','pierce',1,2],
 [0,'Aftershock','Queued hits deal 2 damage to nearby foes','shatter',2,3],
 [4,'Aegis','Block 1 hit each wave','guard',1,3],
 [0,'Stolen time','Each kill cuts recharge by 0.6s','extend',.6,3],
 [1,'Twin spark','Every fourth attack fires 1 extra bolt','echo',1,2],
 [2,'Nova','Kills deal 4 damage in a small radius','blast',4,3],
 [2,'Finisher','+50% weapon damage below 30% enemy health','execute',.5,2],
 [1,'Still point','+40% weapon damage while standing still','focus',.4,2]
]
function takeCard(card){
  const [,,,key,amount]=card
  p[key]+=amount;p.ranks[key]=(p.ranks[key]||0)+1
  p.hp=min(p.maxHp,p.hp+p.repair+(key==='maxHp'?amount:0))
  level++;wave()
}
function switchWeapon(index=(p.weapon+1)%weapons.length){
  if(mode!=='play'||index===p.weapon)return
  p.weapon=index;sound('ui')
}
let p,level,foes,shots,fx,queue,chain,delay,stop,shake,flash,elapsed,kills,best,spawn,next,clock,mode
const input={x:0,y:0,a:0,fire:false}, dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function fresh(){
  p={...base,ranks:{},attack:0,cycle:0,count:0,x:0,y:0,vx:0,vy:0,hp:100,maxHp:100,r:11,hit:0,immune:0,cd:0,roll:0,gun:0,ice:0,energy:0,step:0}
  elapsed=kills=best=clock=level=0
  wave()
}
function wave(){
  foes=[];shots=[];fx=[];queue=[];chain=[]
  p.x=p.y=p.vx=p.vy=p.cd=p.roll=p.gun=p.energy=p.ice=p.immune=p.hit=0
  delay=stop=shake=flash=next=0
  p.shield=p.guard;p.cycle=0
  spawn=.8
}
function move(o,a,d){
  o.x+=cos(a)*d;o.y+=sin(a)*d
  const scale=(R-o.r)/hypot(o.x,o.y)
  if(scale<1){o.x*=scale;o.y*=scale}
}
function summon(){
  const type=+waves[level][next++], s=stats[type]
  const hp=Math.ceil(s.hp*(1+(type===5?0:level*.052)))
  let o={...s,type,hp,maxHp:hp,state:'spawn',t:1.25,hit:0,step:0,marks:0,side:next%2?1:-1}
  let a=next*2.4+level
  for(let i=0;i<16;i++,a+=.87){
    o.x=cos(a)*315;o.y=sin(a)*315
    if(dist(o,p)>255&&foes.every(f=>dist(f,o)>96))break
  }
  o.a=atan2(p.y-o.y,p.x-o.x)
  foes.push(o)
  spawn=isBoss(o)?10:max(2.1,3.7-level*.14)
}
function burst(o,color,n=9,ring=0){
  if(ring)fx.push({x:o.x,y:o.y,color,ring,life:.42,max:.42})
  for(let i=0;i<(prefs.low?2:n)&&fx.length<180;i++){
    const life=.14+Math.random()*.24
    fx.push({x:o.x,y:o.y,color,a:Math.random()*TAU,v:50+Math.random()*220,life,max:life})
  }
}
function hurt(d){
  if(p.immune>0||p.ice)return
  if(p.shield){p.shield--;p.immune=1;burst(p,'#7cfbff',12,70);return}
  p.hp=max(0,p.hp-max(1,d-p.armor));p.immune=1.05;p.hit=.34;flash=.35;shake=6
  burst(p,'#ff7861',18,56);sound('hurt')
}
function damage(o,d){
  if(o.hp<=0)return
  o.hp-=d*(isBoss(o)&&o.state==='rest'?2:1)
  o.impact=atan2(o.y-p.y,o.x-p.x)
  if(d>1)fx.push({x:o.x,y:o.y,slash:true,a:chain.length%2?.62:-.62,life:.22,max:.22})
  o.hit=.13;burst(o,d>1?'#ffdb81':'#97ffff',d>1?14:4,d>1?61:0)
  if(o.hp<=0){
    fx.push({x:o.x,y:o.y,kind:o.type,life:.29,max:.29,a:o.a})
    kills++;if(p.hp)p.hp=min(p.maxHp,p.hp+p.leech);p.energy=max(0,p.energy-p.extend)
    if(p.blast){burst(o,'#ffca61',5,114);splash(o,p.blast,114)}
    burst(o,'#ff9166',26,o.r*3);sound('break');shake=4
  }else sound('hit')
}
function splash(center,d,r){
  for(const f of foes)if(f!==center&&f.state!=='spawn'&&f.hp>0&&dist(center,f)<=r)damage(f,d)
}
function freeze(){
  if(mode!=='play'||p.energy||stop||chain.length)return
  if(p.ice){
    p.immune=max(p.immune,.24+p.ward);p.ice=0;p.energy=p.recharge;chain=queue;queue=[];delay=0
    stop=.065;shake=5;burst(p,'#e2faff',26,480);sound('release')
  }else{
    p.ice=p.duration;burst(p,'#77faff',22,820);sound('freeze')
  }
}
function dash(){
  if(mode!=='play'||p.cd)return
  p.cd=p.dash;p.roll=.16;p.immune=max(.31,p.immune)
  if(p.blade)for(const f of foes)f.cut=false
  p.ghost=0;p.origin={x:p.x,y:p.y};p.dir=input.x||input.y?atan2(input.y,input.x):input.a
  burst(p,'#83ffff',10,68);sound('dash')
}
function fire(){
  const a=input.a
  const w=weapons[p.weapon]
  p.attack=p.weapon;p.cycle=(p.ice?.205:w.rate)/p.haste;p.gun=p.cycle
  p.swing=-(p.swing||1);p.angle=a;sound(w.sound)
  if(!p.ice){
    const mult=p.force+(hypot(p.vx,p.vy)<12?p.focus:0)
    const bolt=angle=>shots.push({x:p.x,y:p.y,a:angle,v:w.speed,friendly:true,
      dmg:w.dmg*mult,color:w.color,left:p.pierce+(p.weapon===2?3:0),hit:[]})
    bolt(a)
    if(p.weapon===1){bolt(a-.21);bolt(a+.21)}
    if(++p.count%4===0)for(let i=0;i<p.echo;i++)bolt(a+(i?-.065:.065))
    return
  }
  let target,near=Infinity
  for(const o of foes){
    if(o.state==='spawn'||o.hp<=0)continue
    const x=o.x-p.x,y=o.y-p.y,d=x*cos(a)+y*sin(a)
    if(d>=-o.r&&d<near&&Math.abs(x*sin(a)-y*cos(a))<o.r+13){target=o;near=d}
  }
  fx.push({x:p.x,y:p.y,to:target||{x:p.x+800*cos(a),y:p.y+800*sin(a)},life:.13,max:.13})
  if(target){
    queue.push(target);target.marks++;sound('mark');best=max(best,queue.length)
    if(queue.length===8)freeze()
  }
}
function enemy(o,dt){
  const d=dist(p,o),a=atan2(p.y-o.y,p.x-o.x),boss=o.type===2,sniper=o.type===1,wasp=o.type===4,spider=o.type===3,scorpion=o.type===5
  o.t-=dt;o.hit=max(0,o.hit-dt)
  if(o.state==='spawn'||o.state==='rest'){
    if(boss&&o.state==='rest'&&o.t<=1.5&&!o.pulse){
      o.pulse=true
      for(let i=0;i<16;i++)shots.push({x:o.x,y:o.y,a:i*TAU/16+o.a+.17,v:190})
      sound('shot')
    }
    if(o.t<=0){o.state='walk';o.t=sniper?.85:.12}
    return
  }
  if(o.state==='walk'){
    o.a=a;o.step+=dt*10
    if(wasp)move(o,a+o.side*(d>350?.6:1.64),dt*o.speed)
    else move(o,sniper?a+o.side*(d<245?2.8:d<390?1.6:.35):a,dt*o.speed)
    if(d<o.range&&o.t<=0){o.state='tell';o.t=o.wind
      // Lock the projected target at the start of the warning.
      const lead=wasp?.37:sniper?.84:boss?.76:.48
      o.a=atan2(p.y-o.y+p.vy*lead,p.x-o.x+p.vx*lead)
      if(spider||scorpion){
        o.zones=[{x:p.x,y:p.y}]
        if(scorpion){
          for(let i=0;i<5;i++){
            const dir=clock+i*TAU/5
            o.zones.push({x:220*cos(dir),y:220*sin(dir)})
          }
        }
      }
      sound('warn')}
  }else if(o.state==='tell'&&o.t<=0){
    if(spider||scorpion){
      for(const z of o.zones){
        burst(z,'#ff7a48',10,86)
        if(dist(z,p)<76)hurt(scorpion?19:12)
      }
      if(scorpion){
        const count=o.hp<o.maxHp/2?18:12
        for(let j=0;j<count;j++)shots.push({x:o.x,y:o.y,a:o.a+j*TAU/count,v:j%2?166:217})
        shake=6
      }
      sound('break');o.t=o.rest;o.state='rest'
    }else if(wasp){
      shots.push({x:o.x,y:o.y,a:o.a,v:418})
      o.side*=-1;o.t=o.rest;o.state='rest';sound('shot')
    }else if(sniper){
      for(let i=-2;i<=2;i++)shots.push({x:o.x,y:o.y,a:o.a+i*.21,v:257})
      sound('shot');o.state='rest';o.t=o.rest
    }else{o.state='rush';o.t=boss?.52:.32}
  }else if(o.state==='rush'){
    move(o,o.a,dt*(boss?745:630))
    if(dist(o,p)<o.r+p.r)hurt(boss?23:12)
    if(o.t<=0){
      o.state='rest';o.t=o.rest
      if(boss){
        o.pulse=false;shake=7;burst(o,'#ff9955',25,130);sound('break')
        for(let i=0;i<12;i++)shots.push({x:o.x,y:o.y,a:i*TAU/12+o.a,v:148})
      }
    }
  }
}
function tick(dt){
  if(stop>0){stop=max(0,stop-dt);return}
  elapsed+=dt;shake=max(0,shake-dt*35);flash=max(0,flash-dt)
  for(const k of ['gun','cd','immune','hit','energy'])p[k]=max(0,p[k]-dt)
  const len=max(1,hypot(input.x,input.y)),smooth=1-Math.exp(-26*dt)
  p.vx+=(input.x/len*p.pace-p.vx)*smooth;p.vy+=(input.y/len*p.pace-p.vy)*smooth
  if(p.roll){
    move(p,p.dir,880*min(dt,p.roll));p.roll=max(0,p.roll-dt)
    if(!prefs.low&&(!p.ghost||p.roll<p.ghost)){
      fx.push({x:p.x,y:p.y,kind:-1,life:.19,max:.19,a:input.a});p.ghost=p.roll-.028
    }
    if(p.blade&&!p.ice)for(const f of foes){
      if(!f.cut&&f.state!=='spawn'&&dist(p,f)<f.r+24){f.cut=true;damage(f,p.blade)}
    }
    burst(p,'#6fffff',1)
  }else{
    const v=hypot(p.vx,p.vy)
    move(p,atan2(p.vy,p.vx),dt*v);p.step+=dt*v*.061
  }
  if(input.fire&&!p.gun)fire()
  if(p.ice){
    if(p.ice<=dt)freeze()
    else p.ice-=dt
  }else if(!stop){
    clock+=dt;spawn-=dt
    if(next<waves[level].length&&foes.length<min(5,3+Math.floor(level/4))&&(spawn<=0||(!foes.length&&next)))summon()
    if(chain.length&&(delay-=dt)<=0){
      const o=chain.shift();o.marks--
      if(o.hp>0){
        damage(o,p.power)
        if(p.shatter)splash(o,p.shatter,128)
        shake=3
      }
      delay=.078
    }
    for(const o of foes)if(o.hp>0&&p.hp){
      enemy(o,dt)
      if(o.state==='walk')for(const f of foes)if(f!==o&&dist(f,o)<o.r+f.r+6)
        move(o,atan2(o.y-f.y,o.x-f.x),dt*120)
    }
  }
  shots=shots.filter(s=>{
    if(p.ice||stop)return true
    s.x+=cos(s.a)*s.v*dt;s.y+=sin(s.a)*s.v*dt
    if(s.friendly){
      const o=foes.find(f=>f.hp>0&&f.state!=='spawn'&&!s.hit.includes(f)&&dist(f,s)<f.r+7)
      if(o){
        damage(o,s.dmg*(o.hp<o.maxHp*.3?1+p.execute:1))
        if(!s.left)return false
        s.left--;s.hit.push(o)
      }
    }else if(dist(s,p)<p.r+7){hurt(10);return false}
    return hypot(s.x,s.y)<R+6
  })
  fx=fx.filter(f=>(f.life-=dt)>0)
  foes=foes.filter(o=>o.hp>0)
  if(!p.hp){
    queue=[];chain=[];p.ice=0;burst(p,'#fff2c3',45,160);fallen=0;screen("fall")
  }else if(!foes.length&&next===waves[level].length&&!chain.length){
    if(level===waves.length-1)end(true)
    else choose()
  }
}
