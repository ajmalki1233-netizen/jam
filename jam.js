const $ = s => document.querySelector(s), body = document.body, calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms)), clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const read = () => { try { return JSON.parse(localStorage.jamPlayed) || {} } catch { return {} } }
const isNew = g => g.updated && read()[g.id] !== g.updated
const played = g => { try { localStorage.jamPlayed = JSON.stringify({ ...read(), [g.id]: g.updated || true }) } catch {} }

// ---- springs: everything that moves is one of these, so any move can be interrupted and stays smooth
const spring = (k, d, x = 0) => ({ x, v: 0, to: x, k, d })
const move = (s, dt) => { if (calm) return void (s.x = s.to, s.v = 0); s.v += ((s.to - s.x) * s.k - s.v * s.d) * dt; s.x += s.v * dt }
const still = s => Math.abs(s.to - s.x) < .0005 && Math.abs(s.v) < .002

// ---- the logo, three letters of jam
const letters = [['j', 0, 0, 24.97, 100], ['a', 23.92, 24.09, 27.32, 55.74], ['m', 52.87, 24.09, 47.13, 56.3]].map(([k, x, y, w, h]) => {
  const el = Object.assign(new Image, { src: `logo-${k}.webp`, alt: '', draggable: false }); el.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`
  $('#logo').append(el); return { el, q: spring(420, 11) }
})
$('#logo').style.setProperty('--ratio', 2.389)
let drops = []
// one drop hides behind the logo at the start, so the first real squish does not stutter
drops.push({ el: Object.assign(document.createElement('i'), { className: 'drop' }), x: 130, y: 60, vx: 20, vy: -300, s: 6, t: .95 }); drops[0].el.style.cssText = 'width:6px;height:6px;z-index:1'; body.append(drops[0].el)
const squish = () => {
  sound.squish(); const b = $('#logo').getBoundingClientRect()
  letters.forEach((l, i) => setTimeout(() => { l.q.v += 11; run() }, i * 45))
  if (!calm) for (let i = 0; i < 16; i++) { const el = document.createElement('i'), s = 5 + Math.random() * 11; el.className = 'drop'; el.style.width = el.style.height = s + 'px'; body.append(el); drops.push({ el, x: b.left + b.width * Math.random(), y: b.top + b.height * .6, vx: (Math.random() - .5) * 520, vy: -180 - Math.random() * 380, s, t: 0 }) }
  run()
}
$('#logo').onclick = e => { e.preventDefault(); squish(); if (location.hash.length > 1) location.hash = '' }
$('#logo').onpointerenter = () => { letters.forEach((l, i) => setTimeout(() => { l.q.v += 2.6; run() }, i * 50)) }

// ---- jars
const per = 3, pages = Math.ceil(games.length / per)
let W, H, J, page = 0, open = null, inGame = false
const eye = [spring(60, 14), spring(60, 14)], floor = spring(90, 19)
const jars = games.map((g, i) => {
  const a = document.createElement('a'), p = document.createElement('p'); a.href = '#' + g.id; a.className = g.pixel ? 'pixel' : ''; a.setAttribute('aria-label', `${g.title}, ${g.genre}`)
  const inside = `<div class="fill"><img src="${g.cover}" alt="" style="transform:translateX(${-50 - (g.shift || 0) * 100}%) scale(1.06)"><div class="shade"></div></div><img src="glass.webp" alt="">`
  a.innerHTML = `<div class="mirror">${inside}</div><div class="under"></div>${inside}<img class="lid" src="lid.webp" alt="">`
  p.innerHTML = `<b></b><span></span>`; p.children[0].textContent = g.title; p.children[1].textContent = g.genre
  $('#jars').append(a, p)
  const glow = document.createElement('i'); glow.style.background = `radial-gradient(75% 85% at 32% 45%,${g.glow},#0000)`; $('#glow').append(glow)
  const j = { g, i, a, p, glow, lid: a.querySelector('.lid'), art: a.querySelector(':scope > .fill img'), x: spring(95, 15), y: spring(150, 17), s: spring(110, 17, .6), r: spring(130, 8), l: spring(210, 13), cap: spring(120, 22), clinked: true }
  a.onpointerenter = () => { if (!open) { j.over = true; aim(); sound.clink(.22) } }
  a.onpointerleave = () => { j.over = false; aim() }
  a.onclick = e => { if (dragged) e.preventDefault() }
  a.onfocus = () => { if (!open && page !== Math.floor(i / per)) turn(Math.floor(i / per)) }
  return j
})
function size() {
  W = innerWidth; H = innerHeight; J = Math.min(H * .8, W * .5)
  body.style.setProperty('--h', J + 'px'); body.style.setProperty('--w', J * .8 + 'px'); aim()
  for (const j of jars) for (const s of [j.x, j.y, j.s]) { s.x = s.to; s.v = 0 } floor.x = floor.to; settings.size()
}
// where every jar wants to be right now
function aim() {
  if (inGame) return
  const s = Math.min(H * .59, W * .335) / J, w = J * .8 * s, gap = Math.min(w * 1.22, W * .3), base = H * .77
  floor.to = open ? H * .9 : base
  for (const j of jars) {
    const pg = Math.floor(j.i / per), k = Math.min(per, games.length - pg * per), me = open === j
    j.x.to = open ? (me ? W * .285 : W * .285 + Math.sign(j.i - open.i) * W * (.9 + Math.abs(j.i - open.i) * .3)) : W / 2 + (j.i % per - (k - 1) / 2) * gap + (pg - page) * W * 1.08
    j.y.to = (open ? H * .915 : base + H * .012) - (j.over && !open ? 10 : 0)
    j.s.to = me ? .985 : s * (j.over && !open ? 1.035 : 1); j.l.to = j.over && !open ? .3 : 0
    j.cap.to = open ? 0 : 1; j.capY = base + H * .055
    const here = open ? me : pg === page; j.a.tabIndex = here && !open ? 0 : -1; j.a.style.pointerEvents = open ? 'none' : ''
    j.glow.className = me || settings.who === j.g.id ? 'on' : ''
  }
  run()
}
let steps = []
function turn(to) {
  const go = clamp(to, 0, pages - 1), way = Math.sign(to - page)
  if (go === page) { if (pages > 1 || way) for (const j of jars) { j.x.v -= way * 260; j.r.v += way * 26 } return run() }
  steps.forEach(clearTimeout); page = go; dots()
  // the jars set off one after another, like they are being pushed along the shelf
  const from = jars.map(j => j.x.to); aim()
  steps = jars.map((j, i) => { const to = j.x.to, n = way > 0 ? i % per : per - 1 - i % per; j.x.to = from[i]; j.clinked = true; return setTimeout(() => { j.x.to = to; j.clinked = false; run() }, calm ? 0 : n * 70) })
}
function dots() {
  $('#dots').innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) => `<button class="${i === page ? 'on' : ''}" aria-label="Shelf ${i + 1}"></button>`).join('')
  ;[...$('#dots').children].forEach((b, i) => b.onclick = () => turn(i)); arrows()
}
function arrows() { $('#prev').classList.toggle('on', !open && page > 0); $('#next').classList.toggle('on', !open && page < pages - 1); $('#dots').style.opacity = open ? 0 : 1; $('#dots').inert = !!open; $('#prev').inert = !!open || page === 0; $('#next').inert = !!open || page === pages - 1 }

let last = 0, live = false
const run = () => { if (!live) { live = true; last = performance.now(); requestAnimationFrame(frame) } }
function frame(now) {
  const t = Math.min(.05, (now - last) / 1000); last = now; let busy = false
  for (let n = Math.max(1, Math.ceil(t / .006)), dt = t / n; n--;) {
    move(floor, dt); eye.forEach(s => move(s, dt)); letters.forEach(l => move(l.q, dt))
    for (const j of jars) { const v = j.x.v; move(j.x, dt); j.r.v -= (j.x.v - v) * .034; for (const s of [j.y, j.s, j.r, j.l, j.cap]) move(s, dt) }
  }
  for (const j of jars) {
    // a jar arriving in its place knocks the glass
    if (!j.clinked && Math.abs(j.x.to - j.x.x) < 26) { j.clinked = true; if (j.x.to > 0 && j.x.to < W) sound.clink(.5) }
    const far = j.x.x < -W * 1.6 || j.x.x > W * 2.6; j.a.style.visibility = j.p.style.visibility = far ? 'hidden' : ''
    if (!far) {
      const w = J * .8, s = j.s.x, r = clamp(j.r.x, -11, 11)
      j.a.style.transform = `translate3d(${j.x.x - w / 2}px,${j.y.x - J * .97}px,0) rotate(${r}deg) scale(${s})`
      j.lid.style.transform = `translate3d(0,${-j.l.x * J * .07}px,0) rotate(${j.l.x * 7}deg)`
      if (j.art) j.art.style.transform = `translate3d(calc(${-50 - (j.g.shift || 0) * 100}% + ${(eye[0].x * -.018 - r * .002) * J}px),${eye[1].x * -.01 * J}px,0) scale(1.06)`
      j.p.style.transform = `translate3d(${j.x.x}px,${j.capY + (1 - j.cap.x) * 20}px,0)`; j.p.style.opacity = clamp(j.cap.x, 0, 1)
    }
    busy ||= ![j.x, j.y, j.s, j.r, j.l, j.cap].every(still)
  }
  $('#floor').style.transform = `translate3d(0,${floor.x}px,0)`
  for (const l of letters) { const q = clamp(l.q.x, -.6, .6); l.el.style.transform = `scale(${1 + q * .75},${1 - q})`; busy ||= !still(l.q) }
  drops = drops.filter(d => { d.t += t; d.vy += 1500 * t; d.x += d.vx * t; d.y += d.vy * t; const z = Math.min(1.6, 1 + Math.abs(d.vy) / 1400); d.el.style.transform = `translate(${d.x}px,${d.y}px) rotate(${Math.atan2(d.vx, -d.vy)}rad) scale(${1 / z},${z})`; d.el.style.opacity = clamp(3 - d.t * 3, 0, 1); if (d.t < 1) return true; d.el.remove() })
  if (busy || drops.length || !still(floor) || !eye.every(still)) requestAnimationFrame(frame); else live = false
}

// ---- pages
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`)
function info(g) {
  $('#info').innerHTML = `<h1>${esc(g.title)}</h1><p class="genre">${esc(g.genre)}</p>${g.text.map(t => `<p class="text">${esc(t)}</p>`).join('')}${isNew(g) && g.news ? `<p class="news"><em>Updated</em>${esc(g.news)}</p>` : ''}<p class="act"><a class="btn jamBtn" id="go" href="#${g.id}/play">Play</a><a class="btn soft" href="#settings/${g.id}">Settings</a></p><p class="keys">${g.keys.map(([k, v]) => `<span><kbd>${esc(k)}</kbd>${esc(v)}</span>`).join('')}</p>`
  ;[...$('#info').children].forEach((e, i) => e.style.setProperty('--i', i))
}
function tags() { for (const j of jars) { j.p.querySelector('em')?.remove(); if (isNew(j.g)) { const e = document.createElement('em'); e.textContent = 'Updated'; e.style.setProperty('--up', H * .055 + J * j0() * .83 + 'px'); e.style.setProperty('--side', J * j0() * .16 + 'px'); j.p.append(e) } } }
const j0 = () => Math.min(H * .59, W * .335) / J
let turnNo = 0, frameNow = null
// fetch a big game's files first, so the wait shows how far along it is; the frame then takes them from the browser's cache
const loads = {}
function fetchGame(g) {
  if (!g.size || !/^http/.test(location.protocol)) return { got: 0 }
  if (loads[g.id]) return loads[g.id]
  const l = loads[g.id] = { got: 0 }, dir = `./${g.id}/`
  l.done = fetch(dir + 'index.html').then(r => r.text()).then(page => Promise.all([...page.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="([^":]+\.(?:js|css)(?:\?[^"]*)?)"/g)].map(async m => {
    const read = (await fetch(dir + m[1])).body.getReader()
    for (let part; !(part = await read.read()).done;) { l.got += part.value.length; l.on?.() }
  }))).catch(() => { delete loads[g.id] })
  return l
}
if (/^http/.test(location.protocol)) navigator.serviceWorker?.register('sw.js').catch(() => {})
async function show() {
  const [id, play] = location.hash.slice(1).split('/'), j = jars.find(j => j.g.id === id), doc = [...document.querySelectorAll('template')].find(t => t.id === id), knobs = id === 'settings', me = ++turnNo, before = open
  steps.forEach(clearTimeout)
  document.title = j ? j.g.title + ' | Jam' : doc ? doc.content.querySelector('h1').textContent + ' | Jam' : knobs ? 'Settings | Jam' : 'Jam'
  if (inGame) leave()
  open = j || (doc || knobs ? { i: -1 } : null); if (j) { page = Math.floor(j.i / per); j.over = false }
  if (knobs) settings.open(play); else settings.close(); if (j) info(j.g); $('#info').classList.toggle('sheet', !!doc); if (doc) { const a = document.createElement('article'); a.append(doc.content.cloneNode(true)); a.tabIndex = -1; $('#info').replaceChildren(a) } $('#info').classList.remove('on'); $('#info').inert = true; tags(); aim(); dots()
  if (!open) return void before?.a?.focus({ preventScroll: true })
  if (!play || doc || knobs) { if (j) fetchGame(j.g); void $('#info').offsetWidth; $('#info').classList.add('on'); $('#info').inert = false; if (me > 1) $(knobs ? '#pot' : '#go, #info article').focus({ preventScroll: true }); return }
  inGame = true
  // into the game: the jar braces, the lid pops, and the camera goes through the glass
  const z = $('#zoom'), pic = z.firstElementChild; pic.src = j.g.cover; pic.style.imageRendering = j.g.pixel ? 'pixelated' : ''
  sound.whoosh(); j.r.v += 70; j.s.v -= .9; run(); await wait(230); if (me !== turnNo) return
  sound.pop(); j.l.k = 60; j.l.to = 9; j.l.v = 26; j.y.to = H * 1.62; j.x.to = W / 2; j.s.k = 26; j.s.d = 9; j.s.to = 3.3; j.x.k = 40; j.x.d = 12; j.y.k = 30; j.y.d = 10; run(); await wait(330); if (me !== turnNo) return
  z.style.opacity = 1; const far = { duration: calm ? 1 : 900, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'both' }
  z.animate([{ opacity: 0 }, { opacity: 1 }], { ...far, duration: calm ? 1 : 420 })
  pic.animate([{ transform: `scale(1.75) translateX(${-(j.g.shift || 0) * 60}%)` }, { transform: 'scale(1.02)' }], far); await wait(920); if (me !== turnNo) return
  const load = fetchGame(j.g), bar = $('#load'), tell = () => { const p = Math.min(99, Math.floor(load.got / j.g.size * 100)); bar.firstChild.style.transform = `scaleX(${p / 100})`; bar.lastChild.textContent = `Loading ${p}%`; bar.setAttribute('aria-valuenow', p) }
  bar.hidden = !load.done; if (load.done) { load.on = tell; tell() }
  z.classList.add('wait'); body.className = 'playing'; $('#now').textContent = j.g.title; played(j.g); tags()
  await cloud.before(j.g); if (me !== turnNo) return; cloud.start(j.g)
  await load.done; if (me !== turnNo) return
  const f = document.createElement('iframe'); f.title = j.g.title; f.allow = 'fullscreen *; autoplay *; gamepad *'; f.src = `./${j.g.id}/index.html`
  f.onload = async () => { f.onload = null; await wait(350); if (me !== turnNo) return; z.classList.remove('wait'); $('#stage').classList.add('on'); pic.animate([{ transform: 'scale(1.02)' }, { transform: 'scale(1.12)' }], { duration: 800, fill: 'forwards', easing: 'ease-in' }); f.focus(); await wait(900); if (me === turnNo) body.classList.add('in') }
  $('#stage').hidden = false; $('#stage').append(frameNow = f)
}
function leave() {
  body.className = ''; inGame = false; const s = $('#stage'), z = $('#zoom'); s.classList.remove('on'); s.hidden = true
  // leave like a normal page would, so the game still gets its chance to save
  const f = frameNow; frameNow = null; if (f) { try { f.contentWindow.location.replace('about:blank') } catch {} setTimeout(() => f.remove(), 800); cloud.after() }
  z.classList.remove('wait')
  z.getAnimations().forEach(a => a.cancel()); z.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500 }); z.style.opacity = 0
  for (const j of jars) { Object.assign(j.x, { k: 95, d: 15 }); Object.assign(j.y, { k: 150, d: 17 }); Object.assign(j.s, { k: 110, d: 17 }); j.l.k = 210 }
}

// ---- hands
let push = 0, quiet = 0, busyTurn = 0, grab = null, dragged = false
addEventListener('wheel', e => {
  if (open) return; const now = performance.now(); if (now - quiet > 160) push = 0; quiet = now; if (now < busyTurn) return
  push += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(push) > 40) { busyTurn = now + 620; turn(page + Math.sign(push)); push = 0 }
}, { passive: true })
addEventListener('keydown', e => { if (open) { if (e.key === 'Escape' && !body.className) location.hash = '' } else if (e.key === 'ArrowRight') turn(page + 1); else if (e.key === 'ArrowLeft') turn(page - 1) })
addEventListener('pointerdown', e => { grab = open ? null : e.clientX; dragged = false })
addEventListener('pointerup', e => { if (grab !== null && Math.abs(e.clientX - grab) > 60) { dragged = true; turn(page - Math.sign(e.clientX - grab)) } grab = null })
addEventListener('pointermove', e => { eye[0].to = e.clientX / W * 2 - 1; eye[1].to = e.clientY / H * 2 - 1; const b = e.target.closest?.('.btn'); if (b) b.style.setProperty('--mx', e.clientX - b.getBoundingClientRect().left + 'px'); if (!body.className) run() })
addEventListener('click', e => { if (e.target.closest('.btn,.turn,#dots')) sound.tap() })
$('#prev').onclick = () => turn(page - 1); $('#next').onclick = () => turn(page + 1)
const ear = () => { $('#mute').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="${sound.off ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9.2q2.4 2.8 0 5.6M18.3 6.8q4.4 5.2 0 10.4'}"/></svg>`; $('#mute').setAttribute('aria-pressed', sound.off) }
$('#mute').onclick = () => { sound.flip(); ear(); $('iframe')?.focus() }; ear()
$('#full').onclick = () => { $('iframe').requestFullscreen(); $('iframe').focus() }
addEventListener('resize', () => { size(); tags() }); addEventListener('hashchange', show)
size(); show(); size()
// first look: the jars slide in
if (!open) { jars.forEach(j => { j.x.x = j.x.to + W * .7; j.cap.x = 0; j.cap.k = 60; j.clinked = true }); run() }
