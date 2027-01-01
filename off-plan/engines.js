'use strict'
// What the getaway sounds like. Sound design by ChatGPT (job off-plan-engines-01): [wave, startHz, endHz, delay, length, volume, lowpassHz, attack]. An engine is one firing, a rotor is one blade passing:
// each is worked out once into a short recording and then repeated, faster and higher with the throttle. Trucks use the recorded car, deeper the bigger they are
const CUES={
startboat:[['t',95,125,0,0.3,0.12,650,0.025],['n',800,350,0,0.28,0.09,0,0.02],['t',85,135,0.36,0.34,0.14,650,0.025],['n',850,400,0.36,0.31,0.1,0,0.02],['n',450,110,0.79,0.22,0.22,0,0.006],['t',160,75,0.81,0.25,0.23,650,0.006],['t',145,80,1.1,0.23,0.18,650,0.006],['n',230,100,1.15,0.3,0.12,0,0.018]],
startheli:[['t',110,620,0,1.9,0.08,1600,0.65],['n',650,2200,0,1.95,0.1,0,0.6],['n',350,100,0.85,0.28,0.12,0,0.03],['n',380,110,1.28,0.26,0.16,0,0.025],['n',420,120,1.63,0.25,0.19,0,0.02],['t',140,75,1.65,0.22,0.1,600,0.012]],
wash:[['n',180,400,0,1.7,0.22,0,0.18],['n',650,1400,0.08,1.5,0.17,0,0.23],['n',2100,900,0.24,1.25,0.1,0,0.15]],
liftoff:[['n',120,280,0,1.9,0.23,0,0.25],['n',450,800,0.07,1.75,0.17,0,0.32],['n',1900,650,0.22,1.5,0.12,0,0.19]]
}
// hz: how often a beat comes at idle, v: how loud, blade: [cue, passes a second at full speed, how loud]. car: pitch of the recording
// trucks: pitch of the recorded car
const MOTORS={bread:{car:1.28},parcel:{car:1},armoured:{car:.84},lorry:{car:.70}}
const MOTOR={buf:{},bus:null,thr:0,hull:6,dip:0}
// one cue into a buffer of its own, off to the side so the game never waits
async function cueBuffer(name){const L=CUES[name],R=ac.sampleRate,len=Math.max(...L.map(l=>l[3]+l[4]))+.03,o=new OfflineAudioContext(1,Math.ceil(len*R),R);for(const [w,f0,f1,at,l,v,low,att] of L){const g=o.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+att);g.gain.exponentialRampToValueAtTime(.0001,at+l);let s;if(w==='n'){s=o.createBufferSource();s.buffer=noiseBuf;const f=o.createBiquadFilter();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+l);s.connect(f).connect(g);s.start(at,(f0*.0007+at)%.8)}else{s=o.createOscillator();s.type={s:'sine',t:'triangle',q:'square',w:'sawtooth'}[w];s.frequency.setValueAtTime(f0,at);s.frequency.exponentialRampToValueAtTime(f1,at+l);if(low){const f=o.createBiquadFilter();f.type='lowpass';f.frequency.value=low;s.connect(f).connect(g)}else s.connect(g);s.start(at)}s.stop(at+l+.02);g.connect(o.destination)}return o.startRendering()}
// [recording, speed at rest, how much faster at full throttle, how loud]
const RUNS={launch:['runlaunch',1.02,.34,.6],trawler:['runtrawler',.92,.26,.6],queen:['runqueen',.74,.36,.56],bubble:['runbubble',.5,.55,.7],medic:['runmedic',.5,.55,.7],whale:['runbubble',.36,.40,.85]}
function motorRun(t,thr,lift){const M=MOTOR,[clip,idle,more,v]=RUNS[RIDE.id];if(!tape)return;if(M.of!==RIDE.id)motorStop();if(!M.run){const [a,len]=CLIPS[clip][0],s=ac.createBufferSource(),g=ac.createGain();s.buffer=tape;s.loop=true;s.loopStart=a+lead;s.loopEnd=a+lead+len;g.gain.value=0;s.connect(g).connect(M.bus);s.start(t,a+lead);M.run={s,g};M.of=RIDE.id}M.run.s.playbackRate.setTargetAtTime(idle+more*thr,t,.15);M.run.g.gain.setTargetAtTime(v*lift,t,.12)}
function motorStop(){const r=MOTOR.run;if(r){r.s.stop();r.g.disconnect();MOTOR.run=null}}
function motorReady(){const M=MOTOR;if(M.bus||!ac||!noiseBuf)return!!M.bus;M.bus=ac.createGain();M.dull=ac.createBiquadFilter();M.dull.type='lowpass';M.dull.frequency.value=12000;M.bus.connect(M.dull);M.dull.connect(bus);M.bus.gain.value=0
 const want=GETAWAY==='boat'?['startboat','wash']:GETAWAY==='heli'?['startheli','liftoff']:[];for(const n of want)cueBuffer(n).then(b=>M.buf[n]=b).catch(()=>{});return true}
function cue(n,t,v,rate=1){const b=MOTOR.buf[n];if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(MOTOR.bus);s.start(t)}
// the truck starts as it always did; a boat coughs and throws up water, a helicopter winds itself up
function motorGo(){if(!ac||ac.state!=='running')return;const m=MOTORS[RIDE.id],t=ac.currentTime+.01;if(m?.car){play('car',t,1.6,m.car,{even:1});return}if(GETAWAY==='boat')cue('wash',t+.45,2.4)}
function motorFrame(dt){if(GETAWAY==='truck'||!ac||ac.state!=='running'||!motorReady())return;const M=MOTOR,t=ac.currentTime,away=heist.away>0,u=away?heist.away-HOP-(heist.wait||0):-9,d=camera.position.distanceTo(truck.position)
 if(away&&!M.was){M.was=true;M.up=false;if(GETAWAY==='heli')cue('startheli',t+.02,2.6);else cue('startboat',t+.02,1.8)}if(!away)M.was=false;if(u>1.15&&!M.up&&GETAWAY==='heli'){M.up=true;cue('liftoff',t,2.4)}
 const heli=GETAWAY==='heli',g=BUILT[RIDE.id],turn=heli?clamp((g?.w||0)/34):0;M.thr=near(M.thr,away?heli?turn:clamp((u+.2)/1.6):0,2.5,dt)
 // at rest a boat ticks over, heard from near by; a helicopter waits without a sound
 const on=heist.base?0:heli?away?1:0:1,loud=on*clamp(1.12-d/(away?60:15))*(away?.75+.5*M.thr:.26)*(heist.over&&!away?0:1);M.bus.gain.cancelScheduledValues(t);M.bus.gain.setTargetAtTime(loud,t,.08);M.bus.gain.setTargetAtTime(0,t+.35,.08);const wall=!away&&!isOut(roomAt(camera.position.x,camera.position.z));M.dull.frequency.setTargetAtTime(wall?420:12000,t,.1)
 if(loud<.01){if(M.run&&M.bus.gain.value<.01)motorStop();return}motorRun(t,heli?turn:M.thr,heli?clamp(turn*1.5):1)
 if(!heli&&!away){if((M.hull-=dt)<0){M.hull=5+9*Math.random();aside=M.bus;play('drop',t+.02,1.6,.6,{low:900});aside=null}if(heist.dip>.9&&M.dip<.5){aside=M.bus;play('plunge',t+.01,2.4,.8);aside=null};M.dip=heist.dip||0}}
