'use strict'
// The title: a cut-paper poster with a round hole, and the shop seen through it. Going in, the hole opens until the poster is gone. This is also the only place that erases a save
const TITLE={k:0,out:0,beat:-1,seen:false},POSTER=$('#title'),RINGS=[[.31,'#f6deae'],[.345,'#17474c'],[.425,'#f2ae1d'],[.525,'#14171a'],[.63,'#e0401f']]
const hasSave=()=>{try{const s=localStorage[SAVEKEY];return!!s&&s!==JSON.stringify(blank())}catch{return false}}
// a circle the way scissors cut it: many short snips, never quite round
function snip(x,y,r,seed,turn){let d='';for(let i=0;i<72;i++){const a=i/72*Math.PI*2+turn,q=r*(1+.012*Math.sin(a*5+seed*2-turn*5)+.006*Math.sin(a*11+seed)+.0035*Math.sin(i*2.4+seed));d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'Z'}
const holeAt=()=>[innerWidth*.705,innerHeight*.47],back=k=>1+2.2*(k-1)**3+1.2*(k-1)**2
{const NS='http://www.w3.org/2000/svg',svg=$('#title svg'),add=(o={})=>{const p=document.createElementNS(NS,'path');p.setAttribute('fill-rule','evenodd');for(const k in o)p.setAttribute(k,o[k]);svg.append(p);return p}
 TITLE.line=[];TITLE.ring=[...RINGS].reverse().map(([,c])=>[add({fill:'#0b0d0e','fill-opacity':.5}),add({fill:c})])
 TITLE.line=[['#14171a',2.1,.35,.45],['#f6deae',1.5,0,0]].map(([c,w,x,y])=>[add({class:'way',stroke:c,pathLength:1}),w,x,y]);TITLE.x=add({class:'way',stroke:'#e0401f'})}
for(const s of document.querySelectorAll('#title h1 span')){const t=s.textContent;s.replaceChildren(...[...t].map((c,i)=>{const e=document.createElement('i');e.textContent=c;e.style.setProperty('--n',i+(s.previousElementSibling?3:0));return e}))}
// k: how far the rings have opened after the page came up. out: how far they have flown apart on the way in
function drawPoster(){const W=innerWidth,H=innerHeight,[x,y]=holeAt(),far=Math.hypot(W,H)*1.05,n=RINGS.length,R=RINGS.map(([r],i)=>{const k=back(clamp(TITLE.k*1.9-i*.13)),q=clamp(TITLE.out*1.5-(n-1-i)*.11);return Math.max(0,r*H*k)*(1-q*.10*(1-q)*4)+far*q*q*q}),beat=TITLE.beat
 TITLE.ring.forEach(([shade,p],j)=>{const i=n-1-j,out=i===n-1?`M-9-9H${W+9}V${H+9}H-9Z`:snip(x,y,R[i+1]*1.03,i+1,beat*.05*(i%2?1:-1)),hole=r=>snip(x,y,r,i,beat*.05*(i%2?-1:1)),d=out+hole(R[i]);p.setAttribute('d',d);shade.setAttribute('d',i===n-1?'':out+hole(R[i]*1.015));shade.setAttribute('transform',`translate(${H*.007} ${H*.010})`)})
 // the shadow each layer throws into the hole under it
 const u=Math.min(H/100,W*.0062),ax=x-H*.297,ay=y+H*.138,l=TITLE.k*1.3-.45,on=TITLE.out?0:1,Y=TITLE.base||H*.6,step=u*7,d=`M${-u*4} ${Y+u*.5}L${u*9} ${Y}L${u*66} ${Y+u*.6}L${u*69} ${Y+step}L${Math.max(u*76,x-H*.45)} ${Y+step-u*.4}L${ax} ${ay}`
 for(const [p,w,a,b] of TITLE.line){p.setAttribute('d',d);p.setAttribute('stroke-width',w*u*.62);p.setAttribute('transform',`translate(${a*u} ${b*u})`);p.setAttribute('stroke-dasharray',`${clamp(l)} 2`);p.setAttribute('opacity',l>0?on:0)}
 const a=ax,b=ay,z=u*2.3*back(clamp((l-1)*4));TITLE.x.setAttribute('d',`M${a-z} ${b-z}L${a+z} ${b+z}M${a+z} ${b-z*1.1}L${a-z} ${b+z}`);TITLE.x.setAttribute('stroke-width',u*1.3);TITLE.x.setAttribute('opacity',l>1?on:0)}
function posterFrame(now){if(!POSTER.classList.contains('on')){TITLE.run=false;return}requestAnimationFrame(posterFrame);const dt=Math.min(.05,(now-TITLE.last)/1000||0);TITLE.last=now;const beat=STILL?0:Math.floor(now/260),moving=TITLE.k<1.2||TITLE.out||beat!==TITLE.beat||TITLE.w!==innerWidth+innerHeight*9999
 if(!TITLE.wait)TITLE.k=Math.min(1.2,TITLE.k+dt/(STILL?.01:1.25));if(TITLE.out){TITLE.out+=dt/(STILL?.05:.85);if(TITLE.out>=1){POSTER.classList.remove('on','out');TITLE.out=0}}
 if(!moving)return;TITLE.beat=beat;if(TITLE.w!==innerWidth+innerHeight*9999){TITLE.w=innerWidth+innerHeight*9999;const h=$('#title h1').getBoundingClientRect();TITLE.base=h.bottom+Math.min(innerHeight/100,innerWidth*.0062)*1.6}drawPoster()}
const STILL=matchMedia('(prefers-reduced-motion:reduce)').matches,SEAT=[25.5,-17.98,Math.PI]
// the shop from the far side of the table, with the thief over the plan, right in the middle of the hole
const titleGame=()=>({kind:'title',say:()=>'',low:0,frame(dt){stepTo(...SEAT,dt)},pose(b){const P=b.p,q=Math.sin(clock*1.3)*.006;P.bend+=.40+q;P.lookPitch=-.30-.05*Math.sin(clock*.4);P.lookYaw=.16*Math.sin(clock*.27);for(const s of [-1,1]){P.hand[s]={at:V(s*.27,.90,.60),way:V(-s*.25,-.12,.95),back:V(0,1,.1),pole:V(s,.1,-.5),reach:.2};P.curl[s]=[.12,.1,.2]}},
 eye(E){const t=clock*.16,[hx,hy]=holeAt(),f=E.fov=43,k=Math.tan(f*Math.PI/360),to=V(25.5,1.13,-17.9);E.p.set(25.2+.42*Math.sin(t),1.66+.06*Math.sin(t*1.7),-20.95);const q=lookFrom(E.p,to),turn=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.atan((1-hy/innerHeight*2)*k),Math.atan((hx/innerWidth*2-1)*k*innerWidth/innerHeight),0,'YXZ'));E.q.copy(q.multiply(turn))},leave(){titleBack()},auto(){}})
function showTitle(){const old=hasSave(),w=save.wins||0;shop.on='title';heist.game=titleGame();eyeMix.k=1;eyeMix.g=null;[thief.at.x,thief.at.z]=SEAT;thief.yaw=thief.cam=Math.PI
 $('#enter').textContent=old?'Continue':'Play';$('#wipe').hidden=!old;$('#title p').textContent=old&&save.jobs?`${cashText(save.money)} in the drawer. ${w===1?'One job':w+' jobs'} pulled off.`:PLACE.title
 document.querySelectorAll('#title p,#title nav button').forEach((e,i)=>e.style.setProperty('--n',i));Object.assign(TITLE,{k:0,out:0,w:0,last:performance.now()});askWipe(false);if(!music.on)music.step=0;music.heat=.42;titleBand();POSTER.classList.remove('out');POSTER.classList.add('on','in');$('#enter').focus({preventScroll:true});if(!TITLE.run){TITLE.run=true;requestAnimationFrame(posterFrame)}}
// the tune of the title, two bars of [eighth, note, how many eighths] at a time, on the guitar. Every third round the band plays alone
const TUNE=[[[0,36,3],[3,34,1],[4,31,3],[7,27,1]],[[0,29,2],[2,27,2],[4,24,4]],[[2,31,1],[3,34,1],[4,36,2],[6,39,2]],[[0,38,6]],[[0,41,3],[3,39,1],[4,36,3],[7,34,1]],[[0,36,2],[2,33,2],[4,29,4]],[[1,31,1],[2,34,1],[3,36,1],[4,39,2],[6,36,2]],[[0,35,3],[3,32,1],[4,31,1],[5,28,3]]]
music.tune=(bar,q,t,eighth)=>{if(shop.on!=='title'||(music.step/64|0)%3===2)return;for(const [at,n,l] of TUNE[bar])if(at===q){pluck(n,t,1.1*sound.music,Math.min(1.05,l*eighth*1.1),false);if(l>2)pluck(n-12,t+.012,.6*sound.music,Math.min(1.05,l*eighth),false)}}
// a browser may keep the band quiet until the first click or key
const titleBand=()=>{if(shop.on==='title'){music.on=true;wake()}};addEventListener('pointerdown',titleBand,true)
function leaveTitle(){if(TITLE.out)return;TITLE.out=.001;POSTER.classList.remove('in');POSTER.classList.add('out');endGame();sfx('dive');walkIn()}
function toTitle(){$('#end').classList.remove('on');paused=false;$('#pause').classList.remove('on');last=performance.now();printMat.uniforms.iris.value=0;heist.overT=0;delete document.body.dataset.over;document.exitPointerLock?.();enterBase();showTitle()}
const askWipe=on=>{$('#title .sure').inert=!on;$('#title nav').inert=on;POSTER.classList.toggle('asks',on)}
function titleSettings(on){const P=$('#pause');P.classList.toggle('on',on);$('#title nav').inert=on;if(on){P.dataset.title=1;$('#pause input').focus()}else $('#tune').focus();P.querySelector('h2').textContent=on?'Settings':'Paused';$('#resume').textContent=on?'Done':'Carry on';if(!on)setTimeout(()=>delete P.dataset.title,220)}
function titleBack(){if($('#pause').classList.contains('on')){titleSettings(false);sfx('paper')}else if(!$('#title .sure').inert&&!TITLE.gone){askWipe(false);sfx('paper');$('#wipe').focus()}}
const titleButtons=()=>$('#pause').classList.contains('on')||TITLE.gone?[]:[...document.querySelectorAll(($('#title .sure').inert?'#title nav':'#title .sure')+' button:not([hidden])')]
// a fresh save is written over the old one, not just taken away: a signed-in player's account takes over what is here, and would put a missing save back
function wipeSave(){if(TITLE.gone)return;try{localStorage[SAVEKEY]=JSON.stringify(blank())}catch{}if(hasSave()){$('#title .sure p').textContent='This browser did not let the game change its save. Nothing was erased.';return}
 TITLE.gone=true;const S=$('#title .sure'),n=11;for(let i=0;i<n;i++){const c=S.cloneNode(true);c.className='sure strip';c.inert=true;c.style.cssText=`--n:${i*7%n};--x:${rnd(9,-9)}vh;--r:${rnd(26,-26)}deg;clip-path:inset(-5% ${100-(i+1)*100/n}% -5% ${i*100/n}%)!important`;POSTER.append(c)}S.remove();sfx('paper');sfx('reload',null,.4)
 setTimeout(()=>{const u=new URL(location.href);u.searchParams.delete('map');location.replace(u)},STILL?200:1250)}
$('#enter').onclick=leaveTitle;$('#tune').onclick=()=>titleSettings(true);$('#wipe').onclick=()=>{askWipe(true);sfx('paper');$('#keep').focus()};$('#keep').onclick=titleBack;$('#sure').onclick=wipeSave;$('#totitle').onclick=toTitle
if(shop.on==='title')document.fonts.load('900 20px Cut').finally(showTitle)
