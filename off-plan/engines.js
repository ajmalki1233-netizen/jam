'use strict'
// What the getaway sounds like. Sound design by ChatGPT (job off-plan-engines-01): [wave, startHz, endHz, delay, length, volume, lowpassHz, attack]. An engine is one firing, a rotor is one blade passing:
// each is worked out once into a short recording and then repeated, faster and higher with the throttle. Trucks use the recorded car, deeper the bigger they are
const CUES={
launch:[['t',145,78,0,0.14,0.19,650,0.006],['s',86,62,0.012,0.22,0.14,0,0.009],['n',470,190,0.005,0.09,0.09,0,0.004],['n',210,95,0.065,0.23,0.12,0,0.018]],
trawler:[['t',115,60,0,0.23,0.23,430,0.009],['s',70,60,0.018,0.34,0.16,0,0.012],['n',320,140,0.009,0.19,0.12,0,0.006],['n',1700,850,0.025,0.045,0.055,0,0.003]],
queen:[['t',190,95,0,0.09,0.19,900,0.004],['s',105,70,0.008,0.15,0.13,0,0.006],['n',580,180,0.004,0.11,0.13,0,0.004],['n',240,110,0.045,0.14,0.09,0,0.012]],
bubble:[['t',240,115,0,0.065,0.17,1100,0.003],['n',740,260,0.003,0.075,0.16,0,0.003],['n',190,100,0.018,0.09,0.11,0,0.007]],
medic:[['n',2300,2450,0,0.12,0.045,0,0.02],['n',720,850,0,0.12,0.035,0,0.025],['t',310,330,0,0.12,0.02,900,0.025]],
whale:[['t',155,70,0,0.12,0.24,700,0.005],['s',90,60,0.012,0.17,0.17,0,0.007],['n',430,160,0.004,0.13,0.18,0,0.004],['n',1100,450,0.028,0.075,0.07,0,0.004]],
bladesmall:[['n',360,110,0,0.14,0.2,0,0.018],['t',130,65,0.008,0.12,0.09,500,0.012],['n',1100,450,0.035,0.16,0.07,0,0.025]],
blademid:[['n',440,130,0,0.105,0.24,0,0.009],['t',155,70,0.006,0.13,0.14,650,0.006],['n',1500,500,0.025,0.14,0.09,0,0.015]],
bladebig:[['s',105,60,0,0.21,0.25,0,0.012],['t',180,75,0.004,0.15,0.18,650,0.006],['n',390,95,0,0.2,0.26,0,0.009],['n',1000,240,0.055,0.25,0.14,0,0.035]],
startboat:[['t',95,125,0,0.3,0.12,650,0.025],['n',800,350,0,0.28,0.09,0,0.02],['t',85,135,0.36,0.34,0.14,650,0.025],['n',850,400,0.36,0.31,0.1,0,0.02],['n',450,110,0.79,0.22,0.22,0,0.006],['t',160,75,0.81,0.25,0.23,650,0.006],['t',145,80,1.1,0.23,0.18,650,0.006],['n',230,100,1.15,0.3,0.12,0,0.018]],
startheli:[['t',110,620,0,1.9,0.08,1600,0.65],['n',650,2200,0,1.95,0.1,0,0.6],['n',350,100,0.85,0.28,0.12,0,0.03],['n',380,110,1.28,0.26,0.16,0,0.025],['n',420,120,1.63,0.25,0.19,0,0.02],['t',140,75,1.65,0.22,0.1,600,0.012]],
wash:[['n',180,400,0,1.7,0.22,0,0.18],['n',650,1400,0.08,1.5,0.17,0,0.23],['n',2100,900,0.24,1.25,0.1,0,0.15]],
liftoff:[['n',120,280,0,1.9,0.23,0,0.25],['n',450,800,0.07,1.75,0.17,0,0.32],['n',1900,650,0.22,1.5,0.12,0,0.19]],
hull:[['t',180,85,0,0.16,0.17,650,0.006],['s',95,60,0.006,0.24,0.13,0,0.008],['n',680,230,0,0.095,0.09,0,0.004],['n',210,100,0.08,0.25,0.06,0,0.02]],
splash:[['t',170,70,0,0.19,0.22,700,0.005],['n',800,240,0,0.12,0.15,0,0.004],['n',1100,330,0.055,0.3,0.18,0,0.012],['n',260,100,0.1,0.4,0.12,0,0.025]]
}
// hz: how often a beat comes at idle, v: how loud, blade: [cue, passes a second at full speed, how loud]. car: pitch of the recording
const MOTORS={launch:{hz:5,v:2.7},trawler:{hz:4,v:2.2},queen:{hz:11,v:2.2},bubble:{hz:16,v:2.3,blade:['bladesmall',12,3.0]},medic:{hz:10,v:2.8,blade:['blademid',15,3.1]},whale:{hz:12,v:1.25,blade:['bladebig',13,1.5]},bread:{car:1.28},parcel:{car:1},armoured:{car:.84},lorry:{car:.70}}
const MOTOR={buf:{},bus:null,next:0,blade:0,thr:0,hull:6,dip:0}
// one cue into a buffer of its own, off to the side so the game never waits
async function cueBuffer(name){const L=CUES[name],R=ac.sampleRate,len=Math.max(...L.map(l=>l[3]+l[4]))+.03,o=new OfflineAudioContext(1,Math.ceil(len*R),R);for(const [w,f0,f1,at,l,v,low,att] of L){const g=o.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+att);g.gain.exponentialRampToValueAtTime(.0001,at+l);let s;if(w==='n'){s=o.createBufferSource();s.buffer=noiseBuf;const f=o.createBiquadFilter();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+l);s.connect(f).connect(g);s.start(at,(f0*.0007+at)%.8)}else{s=o.createOscillator();s.type={s:'sine',t:'triangle',q:'square',w:'sawtooth'}[w];s.frequency.setValueAtTime(f0,at);s.frequency.exponentialRampToValueAtTime(f1,at+l);if(low){const f=o.createBiquadFilter();f.type='lowpass';f.frequency.value=low;s.connect(f).connect(g)}else s.connect(g);s.start(at)}s.stop(at+l+.02);g.connect(o.destination)}return o.startRendering()}
function motorReady(){const M=MOTOR;if(M.bus||!ac||!noiseBuf)return!!M.bus;M.bus=ac.createGain();M.dull=ac.createBiquadFilter();M.dull.type='lowpass';M.dull.frequency.value=12000;M.bus.connect(M.dull);M.dull.connect(bus);M.bus.gain.value=0
 const want=GETAWAY==='boat'?['launch','trawler','queen','startboat','wash','hull','splash']:GETAWAY==='heli'?['bubble','medic','whale','bladesmall','blademid','bladebig','startheli','liftoff']:[];for(const n of want)cueBuffer(n).then(b=>M.buf[n]=b).catch(()=>{});return true}
function cue(n,t,v,rate=1){const b=MOTOR.buf[n];if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(MOTOR.bus);s.start(t)}
// the truck starts as it always did; a boat coughs and throws up water, a helicopter winds itself up
function motorGo(){if(!ac||ac.state!=='running')return;const m=MOTORS[RIDE.id],t=ac.currentTime+.01;if(m.car){play('car',t,1.6,m.car,{even:1});return}if(GETAWAY==='boat')cue('wash',t+.45,2.4)}
function motorFrame(dt){if(GETAWAY==='truck'||!ac||ac.state!=='running'||!motorReady())return;const M=MOTOR,m=MOTORS[RIDE.id],t=ac.currentTime,away=heist.away>0,u=away?heist.away-HOP-(heist.wait||0):-9,d=camera.position.distanceTo(truck.position)
 if(away&&!M.was){M.was=true;M.up=false;if(GETAWAY==='heli')cue('startheli',t+.02,2.6);else cue('startboat',t+.02,1.8)}if(!away)M.was=false;if(u>1.15&&!M.up&&GETAWAY==='heli'){M.up=true;cue('liftoff',t,2.4)}
 const heli=GETAWAY==='heli',g=BUILT[RIDE.id],turn=heli?clamp((g?.w||0)/34):0;M.thr=near(M.thr,away?heli?turn:clamp((u+.2)/1.6):0,2.5,dt)
 // at rest a boat ticks over, heard from near by; a helicopter waits without a sound
 const on=heist.base?0:heli?away?1:0:1,loud=on*clamp(1.12-d/(away?60:15))*(away?.75+.5*M.thr:.26)*(heist.over&&!away?0:1);M.bus.gain.setTargetAtTime(loud,t,.08);const wall=!away&&!isOut(roomAt(camera.position.x,camera.position.z));M.dull.frequency.setTargetAtTime(wall?420:12000,t,.1)
 if(loud<.01){M.next=M.blade=0;return}if(M.next<t)M.next=t+.02;const speed=1+.6*M.thr;if(!heli||turn>.12)while(M.next<t+.14){cue(RIDE.id,M.next,m.v*(heli?clamp((turn-.1)*2):1)*(.86+.28*Math.random()),speed*(.97+.06*Math.random()));M.next+=1/(m.hz*speed)*(.96+.08*Math.random())}
 if(m.blade&&turn>.06){if(M.blade<t)M.blade=t+.02;while(M.blade<t+.14){cue(m.blade[0],M.blade,m.blade[2]*(.35+.65*turn)*(.92+.16*Math.random()),.82+.22*turn);M.blade+=1/Math.max(1.2,m.blade[1]*turn)}}
 if(!heli&&!away){if((M.hull-=dt)<0){M.hull=5+9*Math.random();cue('hull',t+.02,2.6,.9+.2*Math.random())}if(heist.dip>.9&&M.dip<.5)cue('splash',t+.01,3.2);M.dip=heist.dip||0}}
