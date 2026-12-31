// The settings shelf: a jar you fill with jam. Under the jam the picture is sharp, above it stays coarse, so the level is the graphics setting.
const settings = (() => {
  const words = { volume: 'Volume', music: 'Music', mouse: 'Mouse speed', shake: 'Screen shake', invert: 'Invert up and down' }
  const usual = { graphics: 1, volume: .8, music: .7, mouse: 1, shake: 1, invert: false }
  const stops = [['Low', 'Fastest. For older laptops.'], ['Medium', 'A bit softer, runs easier.'], ['High', 'The full picture.']], LOW = .77, HIGH = .28, N = 48
  let who = null, pot, cv, c, echo, berry, lid, on = false, live = false, last = 0, held = false, crossed = 2, shown = 0, fade = 1, bits = 0, x, level, hop, tilt
  const up = new Float32Array(N), fast = new Float32Array(N), bubbles = []
  const big = document.createElement('canvas'), old = document.createElement('canvas'), small = document.createElement('canvas'), pics = {}
  const game = () => games.find(g => g.id === who), saved = () => { const s = jamSettings.read(); return { ...usual, ...game()?.sets, ...s.all, ...s.games[who] } }
  const near = v => clamp(Math.round(v * 2), 0, 2)

  function build() {
    x = spring(70, 13, -W * .4); level = spring(120, 10); hop = spring(210, 13); tilt = spring(60, 2.6)
    pot = document.createElement('div'); pot.id = 'pot'; pot.tabIndex = 0
    for (const [k, v] of Object.entries({ role: 'slider', 'aria-label': 'Graphics', 'aria-orientation': 'vertical', 'aria-valuemin': 0, 'aria-valuemax': 2 })) pot.setAttribute(k, v)
    const inside = '<div class="fill"><canvas></canvas><div class="shade"></div></div><img src="glass.webp" alt="" draggable="false">'
    pot.innerHTML = `<div class="mirror">${inside}</div><div class="under"></div>${inside}<img class="lid" src="lid.webp" alt="" draggable="false">${stops.map(([n], i) => `<span style="top:${(LOW + (HIGH - LOW) * i / 2) * 100}%">${n}</span>`).join('')}<i></i>`
    $('#jars').append(pot); [echo, cv] = pot.querySelectorAll('canvas'); c = cv.getContext('2d'); echo = echo.getContext('2d'); lid = pot.querySelector('.lid'); berry = pot.lastChild
    for (const g of games) { const p = pics[g.id] = new Image; p.src = g.cover; p.decode().then(() => { p.ready = true; if (g.id === picture().id) paint() }, () => {}) }
    const at = e => clamp(((e.clientY - H * .915) / J + .97 - LOW) / (HIGH - LOW), -.05, 1.05), col = e => clamp(Math.floor((e.clientX - x.x) / J / .8 * N + N / 2), 0, N - 1)
    const stir = (e, f) => { const m = col(e); for (let i = -3; i <= 3; i++) if (m + i >= 0 && m + i < N) fast[m + i] += f * (1 - Math.abs(i) / 4) }
    pot.onpointerdown = e => { if (e.button) return; held = true; pot.setPointerCapture(e.pointerId); pot.classList.add('held'); level.to = at(e); stir(e, 500); cross() }
    pot.onpointermove = e => { if (held) { level.to = at(e); stir(e, e.movementY * -9); cross() } else if (Math.abs(at(e) - level.x) < .1) stir(e, clamp(e.movementX, -20, 20) * 5) }
    pot.onpointerup = pot.onpointercancel = () => { if (held) { held = false; pot.classList.remove('held'); pick(near(level.to)) } }
    pot.onkeydown = e => { const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key], v = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : s && clamp(near(level.to) + s, 0, 2); if (v === undefined) return; e.preventDefault(); pick(v) }
  }
  // passing a mark knocks the glass
  function cross() { const n = near(level.to); if (n === crossed) return; crossed = n; sound.clink(.3 + n * .15); tell(n) }
  function pick(n) {
    crossed = n; level.to = n / 2; jamSettings.set(who, 'graphics', n / 2); cloud.settings(); tell(n); follows()
    sound.squish(); if (n === 2) { hop.v += 7; sound.pop() }
    for (let i = 0; i < 14; i++) bubble(.2 + Math.random() * .6)
  }
  function tell(n) { pot.setAttribute('aria-valuenow', n); pot.setAttribute('aria-valuetext', stops[n][0]); [...pot.querySelectorAll('span')].forEach((s, i) => s.classList.toggle('on', i === n)); const e = $('#gfx'); if (e) { e.firstChild.textContent = stops[n][0]; e.lastChild.textContent = stops[n][1] } }

  // ---- the jar
  const picture = () => game() || games[shown % games.length]
  function lay(g, on) {
    const w = on.canvas.width, h = on.canvas.height, p = pics[g.id]; on.fillStyle = g.glow; on.fillRect(0, 0, w, h); if (!p.ready) return
    const ih = h * .87, iw = ih * p.naturalWidth / p.naturalHeight; on.imageSmoothingEnabled = !g.pixel; on.drawImage(p, w / 2 - iw / 2 - (g.shift || 0) * iw, h * .155, iw, ih)
  }
  // a new picture fades in over the old one
  function paint() { old.width = big.width; old.height = big.height; if (big.width) old.getContext('2d').drawImage(big, 0, 0); fade = calm ? 1 : 0; bits = 0; if (calm && big.width) lay(picture(), big.getContext('2d')) }
  const bubble = (px = Math.random()) => { if (!calm && bubbles.length < 40) bubbles.push({ x: .12 + px * .76, y: .97, r: .003 + Math.random() * .009, v: .07 + Math.random() * .16, a: Math.random() * 6 }) }
  function size() {
    if (!pot) return
    const h = Math.round(J), w = Math.round(J * .8); if (cv.width !== w || cv.height !== h) { for (const k of [cv, echo.canvas, big]) { k.width = w; k.height = h } lay(picture(), big.getContext('2d')); fade = 1; bits = 0 }
    x.to = on ? W * .285 : -W * .4; x.x = x.to; x.v = 0; go()
  }
  const go = () => { if (!live) { live = true; last = performance.now(); requestAnimationFrame(frame) } }
  function frame(now) {
    const t = Math.min(.05, (now - last) / 1000); last = now
    if (!on && x.x < -W * .3) { pot.style.visibility = 'hidden'; live = false; return }
    for (let n = Math.max(1, Math.ceil(t / .006)), dt = t / n; n--;) {
      const v = x.v; move(x, dt); move(level, dt); move(hop, dt); tilt.v -= (x.v - v) * .5 / W; move(tilt, dt)
      if (!calm) for (let i = 0; i < N; i++) { const l = up[i ? i - 1 : 0], r = up[i < N - 1 ? i + 1 : N - 1]; fast[i] += (-up[i] * 45 + (l + r - 2 * up[i]) * 900 - fast[i] * 2.4) * dt }
      if (!calm) for (let i = 0; i < N; i++) up[i] = clamp(up[i] + fast[i] * dt, -60, 60)
    }
    // for every game the jar shows them all, one after another
    if (!who && !calm && now - (frame.at ||= now) > 5000) { frame.at = now; shown++; paint() }
    if (fade < 1) { fade = Math.min(1, fade + t * 1.6); const b = big.getContext('2d'); lay(picture(), b); b.globalAlpha = 1 - fade; if (old.width) b.drawImage(old, 0, 0, big.width, big.height); b.globalAlpha = 1; bits = 0 }
    if (Math.random() < t * 1.5) bubble()
    draw(t)
    const w = J * .8, line = LOW + (HIGH - LOW) * level.x
    pot.style.visibility = ''; pot.style.transform = `translate3d(${x.x - w / 2}px,${H * .915 - J * .97}px,0) scale(.985)`
    lid.style.transform = `translate3d(0,${-Math.max(0, hop.x) * J * .07}px,0) rotate(${hop.x * 7}deg)`
    berry.style.transform = `translate3d(0,${line * J + up[N - 3]}px,0) scale(${1 + clamp(level.v * .06, -.2, .2)},${1 - clamp(level.v * .06, -.2, .2)})`
    requestAnimationFrame(frame)
  }
  function draw(t) {
    const w = cv.width, h = cv.height, y = (LOW + (HIGH - LOW) * level.x) * h, want = 18 + Math.round(clamp(level.x, 0, 1) * 8) * 3
    if (bits !== want) { bits = want; small.width = bits; small.height = Math.round(bits * h / w); small.getContext('2d').drawImage(big, 0, 0, small.width, small.height) }
    c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, w, h); c.fillStyle = '#1a061073'; c.fillRect(0, 0, w, h); c.imageSmoothingEnabled = true
    const top = new Path2D, at = i => y + up[i] + (i / (N - 1) - .5) * clamp(tilt.x, -.5, .5) * h * .5
    top.moveTo(0, at(0)); for (let i = 1; i < N; i++) { const a = (i - .5) / (N - 1) * w; top.quadraticCurveTo((i - 1) / (N - 1) * w, at(i - 1), a, (at(i - 1) + at(i)) / 2) } top.lineTo(w, at(N - 1))
    const body = new Path2D(top); body.lineTo(w, h); body.lineTo(0, h)
    c.save(); c.clip(body); c.drawImage(big, 0, 0)
    const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, '#ef3a6273'); g.addColorStop(.12, '#d81f4a3d'); g.addColorStop(.6, '#c9173f2e'); g.addColorStop(1, '#6d0620b0'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    for (let i = bubbles.length; i--;) { const b = bubbles[i]; b.y -= b.v * t; b.a += t * 3; const r = b.r * h, bx = b.x * w + Math.sin(b.a) * r, by = b.y * h; if (by < y + r) { fast[clamp(Math.floor(b.x * N), 0, N - 1)] -= r * 9; bubbles.splice(i, 1); continue } c.beginPath(); c.arc(bx, by, r, 0, 7); c.fillStyle = '#ffb5c52b'; c.fill(); c.strokeStyle = '#ffd3dc8c'; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.arc(bx - r * .35, by - r * .35, r * .22, 0, 7); c.fillStyle = '#fff'; c.fill() }
    c.restore()
    c.lineWidth = h * .016; c.strokeStyle = '#e02a55'; c.stroke(top); c.save(); c.translate(0, -h * .006); c.lineWidth = h * .0035; c.strokeStyle = '#ffc9d5'; c.stroke(top); c.restore()
    echo.clearRect(0, 0, w, h); echo.drawImage(cv, 0, 0)
  }

  // ---- the list beside it
  const own = () => who && Object.keys(jamSettings.read().games[who] || {}).length > 0
  function follows() { const b = $('#same'); if (b) { b.hidden = !own(); $('#whose').textContent = !who ? 'These count for every game.' : own() ? `${game().title} has its own settings.` : `${game().title} uses the settings for every game.` } document.querySelectorAll('#who button').forEach(e => e.classList.toggle('own', Object.keys(jamSettings.read().games[e.dataset.id] || {}).length > 0)) }
  function list() {
    const v = saved(), keys = Object.keys(words).filter(k => k in (game()?.sets || usual))
    $('#rows').innerHTML = keys.map(k => `<label>${words[k]}${typeof usual[k] === 'boolean' || k === 'shake' ? `<input type="checkbox" role="switch" data-k="${k}">` : `<input type="range" data-k="${k}" min="${k === 'mouse' ? .3 : 0}" max="${k === 'mouse' ? 2.5 : 1}" step=".05"><output></output>`}</label>`).join('')
    for (const e of $('#rows').querySelectorAll('input')) {
      const k = e.dataset.k, range = e.type === 'range'; if (range) e.value = v[k]; else e.checked = !!v[k]
      const fill = () => { if (range) { e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min)); e.nextSibling.textContent = Math.round(e.value * 100) + '%' } }; fill()
      e.oninput = () => { fill(); const n = range ? +e.value : k === 'shake' ? +e.checked : e.checked; jamSettings.set(who, k, n); if (k === 'volume' && !who) sound.level = n; cloud.settings(); follows(); if (!range) sound.tap() }
      if (range) e.onchange = () => sound.clink(.6)
    }
    level.to = Math.min(1, v.graphics); crossed = near(level.to); tell(crossed); follows()
    document.querySelectorAll('#who button').forEach(e => e.setAttribute('aria-pressed', (e.dataset.id || null) === who))
  }
  function choose(id) { if (id === who) return; who = id; frame.at = 0; paint(); list(); aim(); go() }

  // the jar is made when the mouse comes near a way in, so opening it does not stutter
  const warm = e => { if (!pot && e.target.closest?.('[href^="#settings"]')) { build(); size(); pot.style.visibility = 'hidden' } }
  addEventListener('pointerover', warm); addEventListener('focusin', warm)

  return {
    get who() { return on ? who : null },
    open(id) {
      if (!pot) build()
      who = games.some(g => g.id === id) ? id : null; frame.at = 0
      $('#info').innerHTML = `<h1>Settings</h1><div id="who" role="group" aria-label="Which game">${[{ id: '', title: 'Every game' }, ...games].map(g => `<button data-id="${g.id}" title="${esc(g.title)}" aria-label="${esc(g.title)}"><div class="fill">${g.cover ? `<img src="${g.cover}" alt="" class="${g.pixel ? 'crisp' : ''}" style="transform:translateX(${-50 - (g.shift || 0) * 100}%)">` : ''}<div class="shade"></div></div><img src="glass.webp" alt=""><img src="lid.webp" alt=""></button>`).join('')}</div><p id="own"><span id="whose" role="status"></span><button class="quiet" id="same">Use the same as every game</button></p><p id="gfxRow">Graphics<span id="gfx" aria-live="polite"><b></b><span></span></span></p><div id="rows"></div>`
      ;[...$('#info').children].forEach((e, i) => e.style.setProperty('--i', i))
      $('#who').onclick = e => { const b = e.target.closest('button'); if (b) { sound.clink(.5); choose(b.dataset.id || null) } }
      $('#same').onclick = () => { jamSettings.follow(who); cloud.settings(); sound.squish(); list(); $('#pot').focus({ preventScroll: true }) }
      const from = on ? x.x : -W * .4; on = true; size(); x.x = calm ? x.to : from; list(); if (!calm) level.x = 0; paint(); go()
    },
    close() { if (!on) return; on = held = false; x.to = -W * .4; go() },
    refresh() { sound.level = jamSettings.read().all.volume ?? usual.volume; if (on && !held) list() },
    size
  }
})()
