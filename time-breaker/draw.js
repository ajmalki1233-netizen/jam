'use strict'
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const ice='#56f8e5',gold='#ffd581',red='#ff5944',dark='#070b19',white='#fff9df'
const cast=new Image();cast.src='actors.png'
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 /:.'
const glyphs='ehhhvhh uhhuhhu ehggghe uhhhhhu vgguggv vgguggg ehgnhhe hhhvhhh e44444e 71111he hikokih ggggggv hrlhhhh hpljhhh ehhhhhe uhhuggg ehhhlif uhhukih fgge11u v444444 hhhhhhe hhhhha4 hhhllla hha4ahh hha4444 v1248gv ehjlphe 4c4444e eh1248v u11e11u 26aiv22 vggu11u egguhhe v124888 ehhehhe ehhf11e 0000000 112448g 0400040 0000044'.split(' ')
function letters(ctx,str,x,y,scale,color){
  ctx.fillStyle=color
  for(const ch of str.toUpperCase()){
    const rows=glyphs[alphabet.indexOf(ch)]||glyphs[36]
    for(let j=0;j<7;j++)for(let i=0;i<5;i++)
      if(parseInt(rows[j],32)&(16>>i))ctx.fillRect(x+i*scale,y+j*scale,scale,scale)
    x+=6*scale
  }
}
function heading(el){
  const logo=el.tagName==='H1',s=el.textContent.toUpperCase(),b=document.createElement('canvas')
  el.setAttribute('aria-label',s);el.replaceChildren(b)
  b.width=logo?172:s.length*6-1;b.height=logo?68:8
  const g=b.getContext('2d')
  function word(str,x,y,k,shade,bright){
    letters(g,str,x,y+Math.ceil(k*.8),k,shade)
    const grad=g.createLinearGradient(0,y,0,y+k*7)
    grad.addColorStop(0,white);grad.addColorStop(.49,white);grad.addColorStop(.5,bright);grad.addColorStop(1,bright)
    letters(g,str,x,y,k,grad)
  }
  if(logo){
    word('TIME',40,0,4,'#277291','#82f8ef')
    word('BREAKER',4,35,4,'#a25130',gold)
    for(const x of [19,152]){
      g.fillStyle=gold;g.fillRect(x-13,14,27,1);g.fillRect(x,6,1,17);g.fillRect(x-2,12,5,5)
    }
  }else word(s,0,0,1,'#966049',gold)
}
function line(x,y,X,Y,col,w=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function circle(x,y,r,col,w=0,part=1){
  c.beginPath();c.arc(x,y,r,-Math.PI/2,TAU*part-Math.PI/2)
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  else{c.fillStyle=col;c.fill()}
}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function at(o,a=0){c.save();c.translate(o.x,o.y);c.rotate(a)}
function star(x,y,r,col){
  box(x-r,y-1,r*2,3,col);box(x-1,y-r,3,r*2,col);box(x-2,y-2,5,5,white)
}
// Cache the bright center and soft outer halo once per emission color.
const lights=new Map()
function glow(x,y,r,col,power=1){
  if(!prefs.bloom||prefs.low)return
  if(!lights.has(col)){
    const b=document.createElement('canvas');b.width=b.height=96
    const g=b.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48)
    for(const [t,a] of [[0,'ff'],[.13,'ab'],[.36,'48'],[.65,'15'],[1,'00']])grad.addColorStop(t,col+a)
    g.fillStyle=grad;g.fillRect(0,0,96,96);lights.set(col,b)
  }
  c.save();c.globalAlpha*=power*(prefs.dim?.55:1);c.globalCompositeOperation='lighter'
  c.imageSmoothingEnabled=true;c.drawImage(lights.get(col),x-r,y-r,r*2,r*2);c.restore()
}
function sprite(row,frame,scale,flip=1){
  if(!cast.naturalWidth)return
  c.save();c.scale(flip,1)
  c.drawImage(cast,(frame&7)*48,row*40,48,40,-(row<2?26:24)*scale,-20*scale,48*scale,40*scale)
  c.restore()
}
function shadow(r){
  c.fillStyle='#020417bd';c.beginPath();c.ellipse(0,r*.79,r*.95,r*.26,0,0,TAU);c.fill()
}
function runner(){
  at(p);shadow(29)
  const run=hypot(p.vx,p.vy)/p.pace,active=p.gun>0
  const t=active?1-p.gun/p.cycle:1,k=sin(t*Math.PI),swing=p.swing||1
  const a=active?p.angle:input.a,side=cos(a)<0?-1:1,local=atan2(sin(a),Math.abs(cos(a)))
  const w=active?p.attack:p.weapon,col=weapons[w].color
  if(p.immune||p.shield)circle(0,0,37,p.shield?gold:ice,2)
  if(!p.hp){c.rotate(1.6*min(1,fallen*3));c.globalAlpha=max(0,1-fallen*2)}
  c.scale(side,1)
  const drive=active?sin(t*TAU-1.1)*(1-t):0
  c.translate(drive*(w===2?10:6),0)
  c.rotate(p.hit*.7*side+p.vx*.0005*side+sin(p.roll*19)*.32+drive*.2)
  c.scale(1+k*.035,1-k*.045-p.roll*1.3)
  sprite(active?8:run>.15||p.roll?1:0,Math.floor(active?t*8:run>.15?p.step*1.45:elapsed*6),2.48)
  glow(10,-14,27,ice,.58)
  if(p.hp&&!p.roll){
    // Shoulder, bent elbow and fist share the same rotating grip.
    c.translate(9,1)
    const arc=active?swing*(1.35-2.55*min(1,t*1.7)):0
    const angle=active?local+(w===0?arc:drive*.19):.95
    c.rotate(angle)
    const reach=active?12+10*k:10
    line(0,0,5,5,dark,12);line(5,5,reach,0,dark,11)
    line(0,0,5,5,'#abbacd',7);line(5,5,reach,0,'#55698a',6)
    c.translate(reach,0)
    if(w===0){
      box(-6,-3,16,6,dark);box(4,-9,5,18,gold)
      box(9,-4,25,8,dark);box(9,-3,24,6,col);box(11,-2,25,2,white)
      if(active&&t<.65){
        c.beginPath();c.arc(-reach,0,reach+32,0,swing*k*1.18,swing<0)
        c.strokeStyle='#63ffeb8c';c.lineWidth=6;c.stroke()
      }
    }else if(w===1){
      for(let i=-1;i<=1;i++){
        c.save();c.rotate(i*.4);box(2,-4,20,8,dark);box(4,-2,17,4,col);box(17,-3,4,6,white);c.restore()
      }
    }else{
      box(-9,-5,44,10,dark);box(-6,-3,42,6,'#7a619e')
      box(4,-2,35,4,col);box(11,-7,7,14,gold);box(20,-1,20,2,white)
    }
    box(-4,-5,9,10,dark);box(-3,-3,7,6,'#afc5cf');box(-3,-3,6,2,white)
    if(active){glow(24,0,33,col,k*.74);if(t<.34)star(w===1?22:35,0,9,col)}
  }
  c.restore()
}
function tell(o){
  if(o.state!=='tell')return
  if(o.type===3||o.type===5){
    for(const z of o.zones){
      circle(z.x,z.y,76,'#ff453033');circle(z.x,z.y,76,red,3)
      circle(z.x,z.y,76*max(0,o.t/o.wind),gold,3);star(z.x,z.y,7,red)
    }
    return
  }
  at(o,o.a)
  if(o.type===4){
    line(0,0,800,0,'#fd564875',9);line(0,0,800,0,gold,2)
    c.restore();return
  }
  const sniper=o.type===1,l=sniper?800:o.type===2?388:202,w=o.r,k=1-o.t/o.wind
  if(sniper){
    c.setLineDash([14,9]);c.lineDashOffset=-k*46
    for(let i=-2;i<=2;i++)line(0,0,l,l*Math.tan(.21*i),'#ff997b',2.6)
  }else{
    c.globalAlpha=.17+.22*k;box(0,-w,l,w*2,red);c.globalAlpha=.9
    for(let s of [-1,1]){
      line(0,w*s,l,w*s,'#ff8660',2)
      for(let x=45+(k*50)%50;x<l;x+=50)line(x-11,s*w*.53,x,0,gold,3)
    }
  }
  c.restore()
}
function construct(o){
  const {r,type,state}=o,boss=isBoss(o),wind=state==='tell'?1-o.t/o.wind:0
  at(o)
  if(state==='spawn'){
    const u=1-o.t/1.25
    glow(0,0,r*3,red,u);circle(0,0,r+o.t*18,red,3);circle(0,0,r+6,gold,4,u)
    for(let i=0;i<6;i++){const a=u*3+i*TAU/6;star(cos(a)*r,sin(a)*r,4,gold)}
    c.globalAlpha=u*u;sprite(type+2,0,boss?3.5:2);c.restore();return
  }
  shadow(r+7)
  if(type===2&&state==='rest'&&!o.pulse)circle(0,0,67,red,4,(2.7-o.t)/1.2)
  if(wind)circle(0,0,r+14,gold,4,wind)
  const side=cos(o.a)>0?-1:1,walk=state==='walk',rush=state==='rush'
  const recoil=sin(o.hit*Math.PI/.13),step=walk?sin(o.step):0
  c.translate(cos(o.impact||0)*recoil*8+side*wind*8,sin(o.impact||0)*recoil*8+wind*5-Math.abs(step)*3)
  if(type===1||type===4)c.translate(0,4*sin(clock*4+o.side))
  c.rotate(side*(recoil*.16-step*.06-(rush?.18:0)))
  c.scale(1+wind*.12+(rush?.18:0),1-wind*.19-recoil*.12)
  sprite(type+2,Math.floor(clock*(type===1?13:walk?10:5)+o.side),boss?3.42:type===1?2.46:2.12,side)
  const x=type===0?-20*side:0,y=boss?-7:0
  glow(x,y,32+wind*41,red,.55+wind*.4)
  if(wind>.6)star(x,y,wind*12,gold)
  if(o.hit){glow(0,0,62,gold,recoil);star(0,0,recoil*17,white)}
  c.restore()
  const y0=o.y-(boss?63:39)
  box(o.x-r-2,y0-2,r*2+4,8,dark);box(o.x-r,y0,2*r*o.hp/o.maxHp,4,red)
  const s=o.marks?'X'+o.marks:boss?(state==='rest'?'EXPOSED X2':type===5?'SCORPION':'BREAKER'):''
  if(s){box(o.x-s.length*9-4,y0-27,s.length*18+8,25,dark);letters(c,s,o.x-s.length*9,y0-25,3,o.marks?ice:gold)}
}
function hud(){
  function panel(x,y,h){
    box(x-4,y-4,326,h+8,dark);box(x,y,318,h,'#10172de8')
    box(x,y,318,3,'#526993')
  }
  function bar(y,s,v,f,col){
    letters(c,s,-775,y,3,col);letters(c,v,-497-v.length*18,y,3,white)
    box(-775,y+34,276,14,'#344161');box(-775,y+34,276*f,14,col)
    box(-775,y+34,276*f,4,'#ffffff66')
  }
  panel(-796,-400,251)
  bar(-373,'HEALTH',p.hp+'/'+p.maxHp,p.hp/p.maxHp,'#ff7959')
  for(let i=1;i<10;i++)box(-775+27.6*i,-339,3,14,dark)
  bar(-298,p.ice?'FROZEN':'FREEZE',p.ice?p.ice.toFixed(1)+'S':p.energy?Math.ceil(p.energy)+'S':'READY',p.ice?p.ice/p.duration:1-p.energy/p.recharge,ice)
  bar(-223,'DASH',p.cd?p.cd.toFixed(1)+'S':'READY',1-p.cd/p.dash,white)
  panel(-796,-124,66)
  letters(c,weapons[p.weapon].name,-773,-106,4,weapons[p.weapon].color)
  if(p.shield)letters(c,'WARD '+p.shield,-612,-102,3,ice)
  panel(478,-400,215)
  letters(c,'WAVE '+waveNumber()+'/'+waves.length,504,-372,4.5,gold)
  letters(c,(waves[level].length-next+foes.length)+' REMAINING',504,-319,3,white)
  const n=queue.length+chain.length
  letters(c,'QUEUED  '+n+'/8',504,-262,3,ice)
  for(let i=0;i<8;i++){
    box(504+i*34,-225,27,16,i<n?ice:'#374963')
    if(i<n)glow(517+i*34,-217,28,ice,.5)
  }
}
function effects(){
  for(const f of fx){
    const k=f.life/f.max
    c.globalAlpha=k
    if(f.slash){
      at(f,f.a)
      const r=75*(1-k*k)
      line(-r,-9,r,8,'#44ecff99',13*k);line(-r,-9,r,8,white,5*k)
      line(-r*.6,8,r*.6,-8,gold,3*k)
      c.restore()
    }else if(f.kind!==undefined){
      at(f,f.kind<0?0:1-k)
      c.globalAlpha=k*.58
      sprite(f.kind+2,2,f.kind<0?2.5:(f.kind===2||f.kind===5?3.4:2.3)*k,(cos(f.a)>0?1:-1)*(f.kind<0?1:-1))
      glow(0,0,52,f.kind<0?ice:red);c.restore()
    }else if(f.ring){
      const r=f.ring*(1-k*k)
      circle(f.x,f.y,r,f.color,1+4*k)
      if(!prefs.low){
        circle(f.x,f.y,r*.9,f.color,1)
        glow(f.x,f.y,min(122,f.ring),f.color,.76)
        for(let i=0;i<10;i++){
          const a=i*2.4
          star(f.x+cos(a)*r,f.y+sin(a)*r,k*6,f.color)
        }
      }
    }else if(f.to){
      line(f.x,f.y,f.to.x,f.to.y,'#37ffdb77',14*k)
      line(f.x,f.y,f.to.x,f.to.y,white,4*k)
      glow(f.to.x,f.to.y,70,ice)
    }else{
      const d=f.v*f.max*(1-k*k),x=f.x+d*cos(f.a),y=f.y+d*sin(f.a)
      line(x,y,x+16*k*cos(f.a),y+16*k*sin(f.a),f.color,3*k)
      box(x-2,y-2,4,4,white)
    }
  }
  c.globalAlpha=1
}
// The title has a clock of its own on the moon. Every few seconds time stops, everything hangs in the air, and then it snaps loose.
const titleTime={at:0,last:0,rate:1,cold:0,wave:9,hold:0,back:0,next:5,
  stop(){this.hold=9;this.wave=0},rewind(){this.back=1;this.wave=0;this.hold=0;this.next=6},
  step(t){
    const dt=min(.05,max(0,t-this.last));this.last=t;this.wave+=dt
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){this.at+=dt;return}
    if(this.back>0){this.back-=dt;this.rate=-16*min(1,this.back*2)}
    else if(this.hold>0){this.hold-=dt;this.rate=0;if(this.hold<=0){this.rate=11;this.wave=0;this.next=7}}
    else{this.rate+=(1-this.rate)*(1-Math.exp(-5*dt));if((this.next-=dt)<=0){this.hold=1.7;this.wave=0}}
    this.cold+=((this.hold>0?1:0)-this.cold)*(1-Math.exp(-14*dt));this.at+=dt*this.rate
  }}
// Four chords of [bass, arpeggio], and the lead as [sixteenth, note, sixteenths] over eight bars
const chip={out:null,low:null,step:0,at:0,
  chords:[[33,[57,60,64]],[29,[57,60,65]],[36,[55,60,64]],[31,[55,59,62]]],
  lead:[[[0,76,3],[3,74,1],[4,72,2],[6,69,4],[12,72,2],[14,74,2]],[[0,77,6],[6,76,2],[8,72,6]],[[0,79,3],[3,77,1],[4,76,2],[6,72,4],[12,74,2],[14,76,2]],[[0,74,10],[12,71,2],[14,74,2]],[[0,76,3],[3,79,1],[4,81,4],[8,79,2],[10,76,4]],[[0,77,3],[3,81,1],[4,84,4],[8,81,4],[12,77,4]],[[0,79,2],[2,76,2],[4,72,2],[6,76,2],[8,79,6]],[[0,83,6],[6,81,2],[8,79,4],[12,74,4]]],
  note(type,n,t,len,v){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v*.7,t+len*.4);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g).connect(this.low);o.start(t);o.stop(t+len+.01)},
  hat(t,v){this.noise??=(()=>{const b=ctx.createBuffer(1,2205,44100),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;return b})();const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=this.noise;g.gain.value=v;s.connect(g).connect(this.low);s.start(t)},
  run(on){
    if(ctx?.state!=='running')return
    const t=ctx.currentTime
    if(!this.out){this.out=ctx.createGain();this.out.gain.value=0;this.low=ctx.createBiquadFilter();this.low.type='lowpass';this.low.frequency.value=6000;this.low.connect(this.out).connect(ctx.destination)}
    this.out.gain.setTargetAtTime(on?prefs.master*.0055:0,t,on?.15:.08)
    this.low.frequency.setTargetAtTime(titleTime.hold>0?240:6000,t,titleTime.hold>0?.05:.12)
    if(!on){this.at=0;this.step=0;return}
    if(titleTime.hold>0||titleTime.back>0){this.at=t+.02;return}
    if(this.at<t-.2)this.at=t+.05
    while(this.at<t+.12){
      const s=this.step++,q=s%16,bar=(s>>4)%8,[root,arp]=this.chords[bar%4],T=this.at,d=60/132/4
      if(q%4===0||q%8===6)this.note('triangle',root+(q%8===6?12:0),T,d*2.6,.5)
      this.note('square',arp[s%3]+(s%6>2?12:0),T,d*.8,.055)
      if(s>=64)for(const [a,n,l] of this.lead[bar])if(a===q)this.note('square',n,T,l*d*.95,.12)
      if(q%4===2)this.hat(T,.14);if(q===4||q===12)this.hat(T,.32)
      this.at+=d
    }
  }}
function moonClock(t){
  const x=1306,y=281,r=176,a=.22+.78*titleTime.cold,face=titleTime.cold>.5?ice:gold
  for(let i=0;i<12;i++){const q=i*TAU/12,k=i%3?6:12;box(Math.round((x+cos(q)*r)/4)*4-k/2,Math.round((y+sin(q)*r)/4)*4-k/2,k,k,face)}
  // Hands in steps of a pixel, the long one ticking like a real clock
  const hand=(q,l,k)=>{for(let d=0;d<l;d+=k)box(Math.round((x+sin(q)*d)/4)*4-k/2,Math.round((y-cos(q)*d)/4)*4-k/2,k,k,d>l-k*3?white:face)}
  const s=Math.floor(t)+min(1,(t%1+1)%1*7);hand(s*TAU/60+t*.9,140,8);hand(t*.075+4.1,88,12);box(x-10,y-10,20,20,white)
  glow(x,y,250,titleTime.cold>.5?ice:'#72ceff',.25+.4*a)
}
function draw(t){
  c.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0)
  c.imageSmoothingEnabled=false;c.clearRect(0,0,1672,941)
  const titleView=!cover.hidden
  if(titleView)titleTime.step(t)
  chip.run(titleView&&mode!=='leave')
  const time=titleView?titleTime.at+40:clock
  if(titleView){
    moonClock(time);c.save();c.translate(1254,496)
    c.fillStyle='#070a1b';c.beginPath();c.ellipse(0,87,99,9,0,0,TAU);c.fill()
    sprite(0,Math.floor(time*6),8,-1)
    glow(-38,-49,92,ice,.46);c.restore()
  }else{
    box(0,0,1672,941,'#04081a35')
    glow(1360,189,178,'#72ceff',.35)
  }
  for(let i=0;i<12+prefs.graphics*.52;i++){
    const x=(i*173+sin(time*.55+i)*20+26)%1672,y=940-(i*137+time*(6+i%14))%940
    if(!titleView&&hypot(x-835,y-441)<405)continue
    c.globalAlpha=.48+.33*sin(i+time*2)
    if(i%5===0)star(x,y,5,i%2?gold:ice)
    else box(x,y,4,4,i%2?ice:gold)
  }
  c.globalAlpha=1
  if(titleView){
    if(titleTime.cold>.02&&!prefs.dim){c.globalAlpha=titleTime.cold*.2;box(0,0,1672,941,'#1c8fb4');c.globalAlpha=1}
    // the wave that leaves the runner when time stops, and again when it breaks loose
    if(titleTime.wave<.7){const k=titleTime.wave/.7;c.globalAlpha=(1-k)*(prefs.dim?.4:1);for(const [q,w] of [[1,10],[.93,4]])circle(1254,470,40+1500*k*q,titleTime.hold>0?ice:white,w);c.globalAlpha=1}
    return
  }
  c.translate(835,441);c.save()
  if(!prefs.low){
    const a=clock*.26
    for(let j=0;j<2;j++){
      const r=j?290:177,b=j?a:a/12+2.4
      line(0,0,cos(b)*r,sin(b)*r,'#dbaa6333',j?3:6)
      star(cos(b)*r,sin(b)*r,4,gold)
    }
  }
  if(!prefs.steady)c.translate(shake*sin(t*112),shake*cos(t*83))
  if(p.ice){
    circle(0,0,R,'#14689d4a')
    circle(0,0,R,ice,5,p.ice/p.duration)
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      const x=355*cos(a),y=355*sin(a)
      glow(x,y,104,ice,.4);star(x,y,9,ice)
      if(!prefs.low){
        at({x,y},a)
        line(0,0,-25,16,'#90fcee99',2);line(-25,16,-70,3,'#90fcee99',2);line(-25,16,-34,39,'#90fcee99',2)
        c.restore()
      }
    }
  }
  c.save();c.beginPath();c.arc(0,0,R,0,TAU);c.clip()
  foes.forEach(tell);c.restore()
  effects();foes.forEach(construct);runner()
  if(mode==='play'&&mouse&&!usingTouch){
    const x=input.mx,y=input.my
    if(hypot(x,y)<R+26){
      circle(x,y,12,dark,4);circle(x,y,12,white,2)
      for(let i of [-1,1]){line(x+8*i,y,x+19*i,y,ice,3);line(x,y+8*i,x,y+19*i,ice,3)}
    }
  }
  for(const s of shots){
    at(s,s.a)
    if(s.friendly){
      glow(-5,0,54,s.color,.82)
      line(-48,0,7,0,s.color+'66',6);line(-25,0,7,0,s.color,8);line(-16,0,10,0,white,3)
      star(6,0,9,s.color)
    }else{
      glow(0,0,56,red,.92)
      line(-24,0,0,0,'#ff3f3088',7)
      box(-10,-7,20,14,red);box(-7,-10,14,20,red);box(-6,-6,12,12,gold);box(-3,-3,6,6,white)
    }
    c.restore()
  }
  c.restore()
  if(flash&&!prefs.dim)circle(0,0,R,'rgba(255,70,36,'+flash*.65+')',18)
  hud()
}
