// The player's own settings, shared by the Jam site and every game: localStorage.jamSettings = { at, all: {...}, games: { 'off-plan': {...} } }
// Only what the player picked is in here. A missing key means: use the game's own default.
window.jamSettings = (() => {
  // inside the Jam site a game listens to the site's sound button, and a click anywhere in it gives it the keyboard back
  if (parent !== window) {
    const ends = new Map, off = () => { try { return localStorage.jamMute === '1' } catch { return false } }, plug = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (to, ...a) {
      const c = this.context
      if (to !== c.destination || c instanceof OfflineAudioContext) return plug.call(this, to, ...a)
      if (!ends.has(c)) { const g = c.createGain(); g.gain.value = +!off(); plug.call(g, to); ends.set(c, g) }
      plug.call(this, ends.get(c), ...a); return to
    }
    addEventListener('storage', e => { if (e.key === 'jamMute') for (const [c, g] of ends) g.gain.setTargetAtTime(+!off(), c.currentTime, .02) })
    addEventListener('pointerdown', () => window.focus(), true)
  }
  const from = (a, b) => v => typeof v === 'number' && v >= a && v <= b
  // graphics: 0 low, .5 medium, 1 high (above 1 is a game's own extra). mouse: 1 is normal. shake: 0 is none.
  const kinds = { graphics: from(0, 2), volume: from(0, 1), music: from(0, 1), mouse: from(.3, 2.5), shake: from(0, 1.5), invert: v => typeof v === 'boolean' }
  const clean = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => Object.hasOwn(kinds, k) && kinds[k](v)))
  const tidy = s => ({ at: Number.isFinite(s?.at) ? s.at : 0, all: clean(s?.all), games: Object.fromEntries(Object.entries(s?.games && typeof s.games === 'object' ? s.games : {}).map(([g, o]) => [g, clean(o)])) })
  // nothing picked on Jam yet: start with what the player had already changed inside the games
  function old() {
    const get = k => { try { return JSON.parse(localStorage[k]) || {} } catch { return {} } }, games = {}, put = (g, k, v, usual) => { if (v !== usual) (games[g] ||= {})[k] = v }
    const d = get('deepDelveSettings'), l = get('lastLighthouse').settings, t = get('timeBreaker')
    put('deep-delve', 'graphics', get('deepDelveLook').v * 2, 1); put('deep-delve', 'volume', d.sound, .8); put('deep-delve', 'music', d.music, .7); put('deep-delve', 'mouse', d.mouse, 1); put('deep-delve', 'shake', d.shake, 1)
    if (l) { put('last-lighthouse', 'graphics', l.graphics / 100, 1); put('last-lighthouse', 'volume', l.master / 100, .65); if (l.sens !== 45) put('last-lighthouse', 'mouse', (.00075 + .000027 * l.sens) / .0021); put('last-lighthouse', 'invert', l.invert, false); put('last-lighthouse', 'shake', l.steady ? 0 : 1, 1) }
    put('time-breaker', 'graphics', t.graphics / 100, 1); put('time-breaker', 'volume', t.master / 100, .45); put('time-breaker', 'shake', t.steady ? 0 : 1, 1)
    return tidy({ games })
  }
  const read = () => { try { return localStorage.jamSettings === undefined ? old() : tidy(JSON.parse(localStorage.jamSettings)) } catch { return tidy() } }
  const write = s => { try { localStorage.jamSettings = JSON.stringify(s) } catch {} }
  return {
    read, write, tidy,
    // what a game should use: the settings for every game, with the game's own on top
    of: game => { const s = read(); return { ...s.all, ...s.games[game] } },
    // no game: for every game. Picking what every game already has makes the game follow along again.
    set(game, k, v) {
      const s = read(), o = game ? s.games[game] ||= {} : s.all
      if (v === undefined || game && v === s.all[k]) delete o[k]; else o[k] = v
      s.at = Math.max(Date.now(), s.at + 1); write(s)
    },
    follow(game) { const s = read(); delete s.games[game]; s.at = Math.max(Date.now(), s.at + 1); write(s) }
  }
})()
