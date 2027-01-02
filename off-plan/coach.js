'use strict'
// The paper slip beside every hand game: what to do, which buttons, how it is going. It only reads heist.game, and a game may offer hint() with gauges.
// A new hand game: one line in TEACH under its kind
const TEACH=(()=>{
 const H=(g,...c)=>g&&{t:g[0],g:g[1],d:g[2],c}
 return{
  vault:H(['The dial','Find each secret number by feel.','move'],['move','Move the mouse left or right: turn the dial'],['watch','Needle climbs = getting warmer'],['left','In the red? Click']),
  lock:H(['The lock','Find the angle where the lock gives.','hold'],['move','Move the mouse: lean the pick'],['hold','Hold left button: turn the lock'],['watch','Sticks? Let go, lean elsewhere, try again']),
  drill:H(['The drill','Drill three holes without burning the bit.','hold'],['hold','Hold left button: it drills by itself. Do not push'],['move','Move the mouse only to keep the dot centred'],['watch','Heat high? Let go until it cools']),
  cut:H(['The blade','Cut the picture out along the red line.','circle'],['move','Move the blade onto the red line'],['hold','Hold left button and follow the line all round']),
  glass:H(['The glass cutter','Cut a circle out of the glass.','circle'],['hold','Hold left button'],['move','Draw round the dotted ring, slowly'],['watch','Too fast squeals. Three squeals shatter it']),
  pry:H(['The crowbar','Pop all three nails.','hold'],['hold','Hold left button: lean on the bar'],['left','Let go while the white mark is in the yellow'],['watch','Too far and it slips, loudly']),
  swap:H(['The swap','Trade the crown for a bag of the same weight.','hold'],['hold','First hold left button to pour sand. Let go in the yellow'],['move','Then move the mouse right, very slowly'],['watch','Keep the needle near the middle']),
  loupe:H(['The loupe','Take the four real stones out of twelve.','click'],['move','Move the glass over a stone'],['left','Left click: breathe on it'],['right','Real: the mist clears at once. Right click takes it']),
  reels:H(['The drums','Stop all three drums on the shown marks.','click'],['left','Click: pull the arm'],['left','Click again when the named mark comes round'],['watch','A drum that is right stays put']),
  hook:H(['The boat hook','Fish five cases up through the gap.','hold'],['move','Move the hook onto a ring'],['hold','Hold left button to catch it, keep holding'],['watch','Carry it slowly to the middle, without swinging']),
  xray:H(['The scanner','Take only the cases with diamonds.','click'],['watch','Diamonds are white, cut like kites. Round is glass'],['left','Click a diamond case'],['watch','Three wrong ones ring the bell']),
  winch:H(['The rope','Go down, take three jewels, come back up.','hold'],['hold','Hold left button: slide. Let go: hang still'],['watch','Never touch a red ray'],['move','Below: move your hand over a jewel and click']),
  print:H(['The press','Line up the plate and print.','move'],['move','Move the mouse: slide the black plate'],['left','Click when the crosses sit on each other']),
  clock:H(['The three clocks','Make all three say nine at the same time.','circle'],['hold','Hold left button on a clock hand'],['move','Wind it round, not too fast'],['watch','They keep running, so hurry to the next']),
  tubes:H(['The tubes','Catch the carriers in the basket.','move'],['move','Move the mouse: slide the basket'],['watch','A rattling tube drops next'],['watch','Let the red ones fall']),
  take:H(['Your hand','Put the loot in your satchel.','hold'],['move','Move your hand over a piece'],['hold','Hold left button to grab, let go over the satchel']),
  bag:H(['The bag','Fit as much as you can in the bag.','click'],['move','Move the piece over the squares'],['left','Click to put it in'],['right','Right click turns it. Q takes another'],['watch','Not full? Open it again at any pile']),
 }})()
{
const MOUSE=(lit,extra='')=>`<svg viewBox="0 0 30 34" aria-hidden="true"><rect x="7" y="3" width="16" height="28" rx="8" fill="#f6deae" stroke="#14171a" stroke-width="2.4"/>${lit==='left'||lit==='hold'?'<path class="btn" d="M15 4C10 4 8 8 8 12v3h7z" fill="#e0401f"/>':''}${lit==='right'?'<path class="btn" d="M15 4c5 0 7 4 7 8v3h-7z" fill="#e0401f"/>':''}<path d="M15 3v12M7 15h16" stroke="#14171a" stroke-width="1.8" fill="none"/>${extra}</svg>`
const ICON={left:MOUSE('left'),right:MOUSE('right'),hold:MOUSE('hold','<path d="M3 8l-2-3M3 14H0" stroke="#e0401f" stroke-width="2"/>'),move:MOUSE('','<path d="M6 22l-5 0 3-3M1 22l3 3M24 22h5l-3-3M29 22l-3 3" stroke="#e0401f" stroke-width="2" fill="none"/>'),watch:'<svg viewBox="0 0 30 34" aria-hidden="true"><path d="M2 17Q15 3 28 17Q15 31 2 17Z" fill="#f6deae" stroke="#14171a" stroke-width="2.4"/><circle cx="15" cy="17" r="5" fill="#e0401f"/></svg>'}
const css=document.createElement('style');css.textContent=`
#coach{position:fixed;right:2.2vw;top:50%;translate:0 -50%;width:31vh;max-width:25vw;background:#f6deae;color:#14171a;padding:1.4vh 1.8vh 1.6vh;font:400 1.95vh/1.25 Cut,sans-serif;pointer-events:none;z-index:3;box-shadow:.5vh .6vh 0 #0b0d0eb8;rotate:.5deg}
#coach[hidden]{display:none!important}#coach.wide{top:auto;bottom:14vh;right:auto;left:50%;translate:-50% 0;width:max-content;max-width:72vw;display:grid;grid-template-columns:auto auto auto;gap:0 2.4vh;align-items:center}#coach.wide>div:first-child,#coach.wide .h{display:none}#coach.wide h4,#coach.wide .g{grid-column:1}#coach.wide .g{grid-row:2;margin:0;max-width:24vh}#coach.wide ul{grid-column:2;grid-row:1/3;max-width:44vh}#coach.wide .v{grid-column:3;grid-row:1/3;margin:0}#coach h4{margin:0;font:900 3.2vh/1 Cut,sans-serif;text-transform:uppercase;color:#e0401f}#coach .g{margin:.5vh 0 1vh;font-weight:900;font-size:2.15vh}
#coach li{list-style:none;display:grid;grid-template-columns:3.4vh 1fr;gap:1vh;align-items:center;margin:.6vh 0}#coach ul{margin:0;padding:0}#coach li svg{width:3.4vh}
#coach .demo{display:none;height:11vh;margin:0 0 1vh;background:#17474c;position:relative;overflow:hidden}#coach.first .demo{display:block}
#coach .demo svg{position:absolute;left:50%;top:50%;width:7vh;margin:-4vh 0 0 -3.5vh}#coach .demo.move svg{animation:cm 1.6s ease-in-out infinite alternate}#coach .demo.circle svg{animation:cc 2.4s linear infinite}
#coach .demo.hold .btn{animation:ch 2s infinite}#coach .demo.click .btn{animation:ch .7s infinite}
@keyframes cm{from{translate:-8vh 0}to{translate:8vh 0}}@keyframes cc{0%{translate:0 -2.4vh}25%{translate:6vh 0}50%{translate:0 2.4vh}75%{translate:-6vh 0}100%{translate:0 -2.4vh}}@keyframes ch{0%,20%{opacity:.15}35%,80%{opacity:1}100%{opacity:.15}}
#coach .m{margin:.9vh 0 0}#coach .m span{display:flex;justify-content:space-between;font-weight:900}#coach .m i{display:block;height:1.5vh;margin-top:.3vh;background:linear-gradient(90deg,var(--c) calc(var(--v)*100%),#0f3034 0)}
#coach .aim{width:13vh;height:13vh;margin:1vh auto 0;border-radius:50%;background:radial-gradient(circle,#f2ae1d 0 34%,#17474c 35% 100%);position:relative}#coach .aim b{position:absolute;width:2.2vh;height:2.2vh;margin:-1.1vh;border-radius:50%;background:#f6deae;box-shadow:0 0 0 .4vh #14171a}
#coach .v{margin:1vh 0 0;padding:.5vh 1vh;font-weight:900;text-align:center;background:#17474c;color:#f6deae}#coach .v:empty{display:none}#coach .v.bad{background:#e0401f;animation:cs .35s}#coach .v.good{background:#f2ae1d;color:#14171a}
@keyframes cs{25%{translate:-.8vh 0}75%{translate:.8vh 0}}@media (prefers-reduced-motion:reduce){#coach *{animation:none!important}}`
document.head.append(css)
const box=document.createElement('aside');box.id='coach';box.hidden=true;box.setAttribute('aria-live','polite');document.body.append(box)
let G=null,seen={},t0=0,parts=null
try{seen=JSON.parse(localStorage.offPlanCoach)||{}}catch{}
const open=(g,T)=>{G=g;t0=performance.now();box.innerHTML=`<div class="demo ${T.d}">${ICON[T.d==='hold'?'hold':T.d==='click'?'left':'move']}</div><h4></h4><p class="g"></p><ul>${T.c.map(([i])=>`<li>${ICON[i]}<span></span></li>`).join('')}</ul><div class="h"></div><p class="v"></p>`
 box.querySelector('h4').textContent=T.t;box.querySelector('.g').textContent=T.g;box.querySelectorAll('li span').forEach((s,i)=>s.textContent=T.c[i][1]);box.classList.toggle('first',!seen[g.kind]);box.classList.toggle('wide',g.kind==='clock'||g.kind==='print') // their work fills the whole width
 parts={h:box.querySelector('.h'),v:box.querySelector('.v'),key:''}}
const gauges=h=>{const m=h.meters||[],key=m.map(x=>x[0]).join()+!!h.aim;if(key!==parts.key){parts.key=key;parts.h.innerHTML=(h.aim?'<div class="aim"><b></b></div>':'')+m.map(()=>'<div class="m"><span></span><i></i></div>').join('')}
 parts.h.querySelectorAll('.m').forEach((e,i)=>{const [name,v,c]=m[i];e.firstChild.textContent=name;e.lastChild.style.setProperty('--v',Math.max(0,Math.min(1,v)));e.lastChild.style.setProperty('--c',c||'#f2ae1d')})
 if(h.aim){const b=parts.h.querySelector('b');b.style.left=50+h.aim[0]*46+'%';b.style.top=50-h.aim[1]*46+'%'}}
const tick=()=>{requestAnimationFrame(tick);const g=typeof heist==='undefined'?null:heist.game,T=g&&TEACH[g.kind],show=T&&!paused&&!document.body.dataset.over
 box.hidden=!show;if(!show){if(!g)G=null;return}if(g!==G)open(g,T)
 // the big demo stays until the player has had time to see it, then this kind is remembered
 if(box.classList.contains('first')&&(performance.now()-t0>9000||g.bar>.2)){box.classList.remove('first');seen[g.kind]=1;try{localStorage.offPlanCoach=JSON.stringify(seen)}catch{}}
 const h=g.hint?.()||{};gauges(h);const said=g.say(),[text,tone]=h.note||(/^(Too |That was|Missed|Not |It swung|You touched|Socks|Let it)|snapped|slipped|squeal|Put the blade/.test(said)?[said.split(/(?<=[.!]) /)[0],'bad']:['','']);if(parts.v.textContent!==text)parts.v.textContent=text;const cls='v '+tone;if(parts.v.className!==cls)parts.v.className=cls}
requestAnimationFrame(tick)
}
