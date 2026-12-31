// Every sound is made on the spot, so there is nothing to download. Browsers stay silent until the first click or key.
const sound = (() => {
  let c, out, hiss, off = false, level = jamSettings.read().all.volume ?? .8; const gain = () => off ? 0 : level * 1.125
  try { off = localStorage.jamMute === '1' } catch {}
  const wake = () => {
    if (!c) {
      c = new AudioContext; out = c.createGain(); out.gain.value = gain(); out.connect(c.destination)
      hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    if (c.state === 'suspended') c.resume()
  }
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true)
  const tone = (from, to, long, loud, wait = 0, type = 'sine') => {
    const t = c.currentTime + wait, o = c.createOscillator(), g = c.createGain(); o.type = type
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .003); g.gain.exponentialRampToValueAtTime(1e-4, t + long)
    o.connect(g).connect(out); o.start(t); o.stop(t + long)
  }
  const air = (freqs, long, loud, q = 1, wait = 0) => {
    const t = c.currentTime + wait, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.Q.value = q
    freqs.forEach((v, i) => i ? f.frequency.exponentialRampToValueAtTime(v, t + long * i / (freqs.length - 1)) : f.frequency.setValueAtTime(v, t))
    g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(loud, t + long * .35); g.gain.exponentialRampToValueAtTime(1e-4, t + long)
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + long)
  }
  const on = f => (...a) => { if (c && c.state === 'running' && !off) f(...a) }
  return {
    clink: on((loud = 1) => { const p = .92 + Math.random() * .2; [[2350, .05, .5], [3890, .03, .32], [5710, .018, .2], [8120, .01, .1]].forEach(([f, l, d]) => tone(f * p, f * p * .998, d, l * loud)); tone(420 * p, 300, .05, .06 * loud) }),
    squish: on(() => { air([260, 1100, 340, 900, 200], .34, .5, 5); tone(210, 70, .22, .25); tone(120, 340, .12, .12, .16) }),
    pop: on(() => { air([1800, 3200, 1500], .16, .1, 3); tone(170, 620, .09, .4, .13); tone(2350, 2340, .35, .03, .15) }),
    whoosh: on(() => air([160, 420, 1900, 500], 1.15, .3, .8)),
    tap: on(() => tone(520, 760, .06, .07)),
    get off() { return off }, flip() { off = !off; try { localStorage.jamMute = off ? '1' : '0' } catch {} if (out) out.gain.setTargetAtTime(gain(), c.currentTime, .02) },
    set level(v) { level = v; if (out) out.gain.setTargetAtTime(gain(), c.currentTime, .02) }
  }
})()
