// Sign in with Google, and keep every game's progress in the player's own account (Firebase, free plan).
// The games know nothing about this: their saves are copied in before a game opens and out while it runs.
const cloud = (() => {
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-'
  // public by design; the rules on the server let each player open only their own saves
  const config = { apiKey: 'AIzaSyBNrcd48Zo8U3LyHcgvQBwBNjnZB6my8qU', authDomain: 'jam-games-a9566.firebaseapp.com', projectId: 'jam-games-a9566', appId: '1:371643327195:web:e3c20d843598f6f4a0e2fe' }
  const PART = 900e3, web = /^http/.test(location.protocol), kept = games.filter(g => g.saves)
  let user = null, au, fs, db, playing = null, line = Promise.resolve(), writing = null, state = 'saved', tick, round = 0, entered, letgo = () => {}, again, pause = 15
  // what this computer last agreed on with the account: { uid, on, games: { id: { at, hash } } }
  const note = () => { try { return { games: {}, ...JSON.parse(localStorage.jamCloud) } } catch { return { games: {} } } }
  const jot = v => localStorage.jamCloud = JSON.stringify({ ...note(), ...v })
  const agree = (id, at, hash) => jot({ games: { ...note().games, [id]: { at, hash } } })

  // ---- a game's save as one block of bytes, and back
  const ground = (g, mode, work) => new Promise((ok, no) => {
    const q = indexedDB.open(g.db[0], 1); q.onupgradeneeded = () => q.result.createObjectStore(g.db[1]); q.onerror = () => no(q.error)
    q.onsuccess = () => { const d = q.result, t = d.transaction(g.db[1], mode); let out; t.oncomplete = () => { d.close(); ok(out) }; t.onabort = () => { d.close(); no(t.error) }; try { work(t.objectStore(g.db[1]), v => out = v) } catch (e) { t.abort(); no(e) } }
  })
  async function pack(g) {
    const ls = {}; for (const k of g.saves) if (localStorage[k] !== undefined) ls[k] = localStorage[k]
    if (!Object.keys(ls).length) return null
    const rows = []
    if (g.db) await ground(g, 'readonly', s => s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { rows.push([c.key, c.value]); c.continue() } })
    // shortcut: only Int8Array rows, which is all Deep Delve stores; widen when a game stores something else
    if (rows.some(r => !(r[1] instanceof Int8Array))) throw Error('unknown save format')
    const head = new TextEncoder().encode(JSON.stringify({ ls, rows: rows.map(r => [r[0], r[1].length]) }))
    return new Uint8Array(await new Blob([new Uint32Array([head.length]), head, ...rows.map(r => r[1])]).arrayBuffer())
  }
  async function unpack(g, bytes) {
    const n = new DataView(bytes.buffer).getUint32(0, true), { ls, rows } = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + n))); let at = 4 + n
    const all = rows.map(([k, len]) => [k, new Int8Array(bytes.slice(at, at += len).buffer)])
    if (at !== bytes.length) throw Error('damaged save')
    if (g.db) await ground(g, 'readwrite', s => { s.clear(); for (const [k, v] of all) s.put(v, k) })
    for (const k of g.saves) if (typeof ls[k] === 'string') localStorage[k] = ls[k]; else localStorage.removeItem(k)
  }
  const empty = async g => { if (g.db) await ground(g, 'readwrite', s => s.clear()); for (const k of g.saves) localStorage.removeItem(k) }
  // a small drawer of its own: saves half way in, and the progress of whoever else plays on this computer
  const drawer = { db: ['jamKeep', 'keep'] }, look = k => ground(drawer, 'readonly', (s, out) => s.get(k).onsuccess = e => out(e.target.result)), keep = (k, v) => ground(drawer, 'readwrite', s => v ? s.put(v, k) : s.delete(k))
  const lock = (name, how, work) => navigator.locks.request('jam-' + name, how, work), soon = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('no answer')), 20000))])
  const swap = (gone, k, v, k2, v2) => ground(drawer, 'readwrite', s => { if (gone) s.delete(gone); s.put(v, k); if (k2) s.put(v2, k2) })
  // putting a save in place, or away, touches two stores; it is written down first ('in/'), so a tab closed in the middle is finished next time
  async function finish(g, held) {
    if (!await look('in/' + g.id)) return
    if (!held) return lock('play-' + g.id, { signal: AbortSignal.timeout(5000) }, () => finish(g, true))
    const r = await look('in/' + g.id); if (!r) return
    if (!r.bytes) await empty(g)
    else try { await unpack(g, r.bytes); if (r.at && note().uid === r.uid) agree(g.id, r.at, r.hash) } catch (e) {
      if (r.old) await unpack(g, r.old); else await empty(g)
      await (r.from ? swap('in/' + g.id, r.from, r) : keep('in/' + g.id)); throw e
    }
    await keep('in/' + g.id)
  }
  const squeeze = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('gzip'))).arrayBuffer())
  const sum = async b => b && [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, 0)).join('')
  const spot = (uid, id, n) => fs.doc(db, 'players', uid, 'saves', n ? `${id}-${n}` : id)

  // ---- compare this computer with the account and copy whichever way is needed
  const bad = new Set, miss = g => { bad.add(g.id); show('late') }
  async function sync(g, go = {}) {
    const uid = user?.uid; if (!uid || localStorage.jamGone === uid) return
    const same = () => user?.uid === uid
    show('saving')
    try {
      await finish(g)
      const mine = await pack(g), hash = await sum(mine), m = note().games[g.id], snap = await soon(fs.getDoc(spot(uid, g.id))), c = snap.exists() ? snap.data() : null
      if (!same()) return
      const changed = (hash || null) !== (m?.hash || null), newer = (c?.at || 0) !== (m?.at || 0)
      if (c && c.hash === hash) agree(g.id, c.at, hash)
      else if (c && (newer || !mine)) {
        if (playing === g.id || go.off) return miss(g)
        clearTimeout(go.timer)
        const take = !changed || !mine || await ask(g, c.at); if (!same()) return; go.arm?.()
        if (take) { if (!await pull(g, uid, c, go, mine, hash)) return miss(g) } else if (take === false) await push(g, uid, mine, hash, c.at); else return miss(g)
      } else if (mine) await push(g, uid, mine, hash, c?.at || 0)
      bad.delete(g.id); show(bad.size ? 'late' : 'saved'); if (!bad.size) pause = 15
    } catch (e) {
      console.warn('Jam account:', e); miss(g)
      // the server takes one save per game every 10 seconds; anything that failed is tried again, less and less often
      clearTimeout(again); again = setTimeout(() => { pause = Math.min(pause * 2, 600); if (user) kept.forEach(g => queue(g)) }, pause * 1000)
    }
  }
  async function push(g, uid, mine, hash, was) {
    const z = await squeeze(mine, CompressionStream), parts = Math.ceil(z.length / PART), at = Math.max(Date.now(), was + 1)
    if (parts > 10) throw Error('save too big') // the server's rules allow ten
    await soon(user.reload()) // fails when the account was deleted on another computer
    await soon(fs.runTransaction(db, async t => {
      const when = fs.serverTimestamp(), s = await t.get(spot(uid, g.id)); if ((s.exists() ? s.data().at : 0) !== was) throw Error('saved from another computer just now')
      for (let i = 0; i < parts; i++) { const data = fs.Bytes.fromUint8Array(z.slice(i * PART, (i + 1) * PART)); t.set(spot(uid, g.id, i), i ? { at, data, when } : { at, hash, parts, data, when }) }
    }))
    if (user?.uid === uid) agree(g.id, at, hash)
  }
  async function pull(g, uid, c, go, old, was) {
    const more = await soon(Promise.all(Array.from({ length: c.parts - 1 }, (_, i) => fs.getDoc(spot(uid, g.id, i + 1))))), all = [c, ...more.map(s => s.data())]
    if (all.some(p => p?.at !== c.at)) throw Error('save changed while loading')
    const bytes = await squeeze(new Blob(all.map(p => p.data.toUint8Array())), DecompressionStream)
    if (await sum(bytes) !== c.hash) throw Error('damaged save')
    // not while any tab has this game open, and not over progress made since we looked
    return lock('play-' + g.id, { ifAvailable: true }, async free => {
      if (!free || playing === g.id || await sum(await pack(g)) !== was || go.off || user?.uid !== uid) return false
      await (writing = keep('in/' + g.id, { bytes, old, uid, at: c.at, hash: c.hash }).then(() => finish(g, true))); return true
    })
  }
  // the player's settings follow them too: the newest ones win, so there is nothing to ask. The server takes one save every 10 seconds.
  let later; const prefs = (ms = 0) => { clearTimeout(later); if (user) later = setTimeout(() => line = line.then(() => lock('sync', {}, async () => {
    const uid = user?.uid; if (!uid || localStorage.jamGone === uid) return
    const snap = await soon(fs.getDoc(spot(uid, 'settings'))); if (user?.uid !== uid) return
    const c = snap.exists() ? snap.data() : null, mine = jamSettings.read()
    if (c && (note().set !== uid || c.at > mine.at)) { jamSettings.write(jamSettings.tidy(JSON.parse(new TextDecoder().decode(c.data.toUint8Array())))); settings.refresh() }
    // someone new on this computer starts with the usual settings, not with the last player's
    else if (!c && note().set && note().set !== uid) { jamSettings.write(jamSettings.tidy()); settings.refresh() }
    else if (mine.at > (c?.at || 0)) await soon(fs.runTransaction(db, async t => t.set(spot(uid, 'settings'), { at: mine.at, data: fs.Bytes.fromUint8Array(new TextEncoder().encode(JSON.stringify(mine))), when: fs.serverTimestamp() })))
    jot({ set: uid })
  })).catch(e => console.warn('Jam settings:', e)), ms) }
  const queue = (g, go) => line = line.then(() => lock('sync', {}, () => sync(g, go))).catch(e => console.warn('Jam account:', e))
  // true: take the account's save, false: keep this computer's, null: decide later
  const ask = (g, at) => choose(`Two saves for ${g.title}`, `Your account has one from ${new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}. This computer has a different one. The one you don't pick is replaced for good.`, 'Use my account', 'Use this computer')
  const choose = (title, text, yes, no, field) => new Promise(ok => {
    const d = document.createElement('dialog'), off = () => d.close(); d.className = 'ask'
    d.innerHTML = `<form method="dialog"><h2 id="askt"></h2><p></p>${field || ''}<div><button class="btn jamBtn" value="a"></button><button class="btn soft" value="b" formnovalidate></button></div></form>`; d.setAttribute('aria-labelledby', 'askt')
    const q = s => d.querySelector(s); q('h2').textContent = title; q('p').textContent = text; q('[value=a]').textContent = yes; q('[value=b]').textContent = no
    addEventListener('hashchange', off)
    d.onclose = () => { removeEventListener('hashchange', off); d.remove(); ok(d.returnValue === 'a' ? q('input')?.value || true : d.returnValue === 'b' ? false : null) }
    document.body.append(d); d.showModal()
  })

  // ---- signing in
  const ready = new Promise(r => entered = r)
  let kit; const load = () => kit ||= Promise.all(['app', 'auth', 'firestore-lite', 'app-check'].map(n => import(SDK + n + '.js'))).then(([a, b, c, k]) => {
    const app = a.initializeApp(config); au = { ...b, auth: b.getAuth(app) }; fs = c; db = c.getFirestore(app); let bots
    au.onAuthStateChanged(au.auth, u => {
      // Google's bot check, which the database insists on; only for players who sign in
      if (u) bots ||= k.initializeAppCheck(app, { provider: new k.ReCaptchaEnterpriseProvider('6LciGVUuAAAAAHjLb_4CIdGwgAI7AUqvJ7z4j7pQ'), isTokenAutoRefreshEnabled: false })
      if (u && playing && note().uid !== u.uid && note().uid) location.hash = playing // someone else signed in from another tab
      line = line.then(() => lock('sync', {}, () => enter(u))).catch(e => console.warn('Jam account:', e)).then(entered) }); return ready
  }).catch(e => { kit = null; throw e })
  async function enter(u) {
    if (u) {
      jot({ on: true }); const m = note()
      if (m.uid && m.uid !== u.uid) {
        // someone else signs in here: the last player's progress goes in the drawer until they are back
        for (const g of kept) { await finish(g); const bytes = await pack(g); if (bytes) { await swap(null, m.uid + '/' + g.id, { bytes, uid: m.uid, ...m.games[g.id] }, 'in/' + g.id, {}); await finish(g) } }
        jot({ games: {} })
      }
      jot({ uid: u.uid, on: true })
      for (const g of kept) { await finish(g); const k = u.uid + '/' + g.id, mine = await look(k); if (mine && !await pack(g)) { await swap(k, 'in/' + g.id, { ...mine, from: k }); await finish(g) } }
    } else jot({ on: false })
    const was = user; user = u; bad.clear(); if (u || was) draw(); if (u) { prefs(); kept.forEach(g => queue(g)) }
  }
  // sign-in keeps a name and an email, which needs a parent's permission under 13, so ask once and neutrally
  async function age() {
    if (!localStorage.jamAge) {
      const now = new Date().getFullYear(), y = await choose('What year were you born?', 'Jam asks once, before the first sign-in.', 'Continue', 'Not now', `<input type="number" inputmode="numeric" aria-labelledby="askt" required min="1900" max="${now}">`)
      if (!y) return false
      localStorage.jamAge = now - y > 13 ? 'yes' : 'no'
    }
    if (localStorage.jamAge === 'yes') return true
    draw('You can play everything on Jam without signing in. Sign-in is not available for you.'); return false
  }
  // shortcut: a deletion that stops half way leaves saving off for that account on this computer until it is deleted for real
  async function erase() {
    const u = user; if (!u || !await choose('Delete your account?', 'Your Jam account and the progress saved in it are deleted for good. Progress on this computer stays in this browser. Google will ask you to confirm it is you.', 'Delete it', 'Keep it')) return
    try {
      await au.reauthenticateWithPopup(u, new au.GoogleAuthProvider)
      await (line = line.then(() => lock('sync', {}, async () => {
        const all = await soon(fs.getDocs(fs.collection(db, 'players', u.uid, 'saves'))), b = fs.writeBatch(db); all.docs.forEach(d => b.delete(d.ref))
        localStorage.jamGone = u.uid // from here no tab saves to this account again
        await soon(b.commit()); await soon(au.deleteUser(u)); user = null
      })))
      localStorage.removeItem('jamCloud'); draw('Your account and its saves are deleted.')
    } catch (e) { line = line.catch(() => {}); console.warn('Jam account:', e); if (!/closed-by-user|cancelled/.test(e.code)) { const s = box.querySelector('.state'); if (s) s.textContent = 'Deleting did not finish. Please try again.' } }
  }
  const box = document.createElement('div'); box.id = 'me'; box.hidden = !web || !kept.length; document.querySelector('#mute').before(box)
  const words = { saving: 'Saving your progress', saved: 'Your progress is saved', late: 'Not saved to your account yet. Jam will try again.' }
  function show(s) { state = s; const e = box.querySelector('.state'); if (e) e.textContent = words[s] }
  function draw(trouble) {
    if (user) {
      const name = user.displayName || user.email || 'Player'
      box.innerHTML = '<button class="btn soft round" id="face" aria-expanded="false" aria-controls="card"></button><div id="card" hidden><b></b><p class="state" role="status"></p><button class="btn soft">Sign out</button><button class="quiet">Delete my account</button></div>'
      const [face, card] = box.children; face.textContent = [...name][0].toUpperCase(); face.setAttribute('aria-label', 'Your account'); card.children[0].textContent = name; show(state)
      face.onclick = () => { card.hidden = !card.hidden; face.setAttribute('aria-expanded', !card.hidden) }
      card.children[3].onclick = erase
      card.children[2].onclick = async () => { await Promise.race([Promise.all(kept.map(g => queue(g))), new Promise(r => setTimeout(r, 5000))]); await au.signOut(au.auth) }
    } else {
      box.innerHTML = '<button class="btn soft" title="Keep your progress on any computer">Sign in</button><p id="card" role="alert" hidden></p>'
      const [b, p] = box.children; if (trouble) { p.textContent = trouble; p.hidden = false }
      b.onpointerenter = b.onfocus = () => load().catch(() => {})
      b.onclick = async () => {
        p.hidden = true
        try { if (!await age()) return; await load(); await au.signInWithPopup(au.auth, new au.GoogleAuthProvider) } catch (e) {
          if (/closed-by-user|cancelled/.test(e.code)) return
          draw(/blocked/.test(e.code) ? 'Your browser blocked the Google window. Allow pop-ups for Jam and try again.' : 'Could not reach Google. Check your internet and try again.')
        }
      }
    }
  }
  addEventListener('pointerdown', e => { const c = box.querySelector('#card'); if (c && !c.hidden && !box.contains(e.target) && !e.target.closest('.ask')) { c.hidden = true; box.firstChild.setAttribute('aria-expanded', false) } })
  addEventListener('online', () => user && kept.forEach(g => queue(g)))
  document.addEventListener('visibilitychange', () => { const g = kept.find(g => g.id === playing); if (document.hidden && g && user) queue(g) })
  if (web && kept.length) { draw(); if (note().on) load().catch(() => {}) }

  return {
    settings: () => prefs(11000),
    // bring the newest save in before the game reads it; after 3 seconds without an answer the game starts anyway
    async before(g) {
      if (!g.saves) return
      if (web && localStorage.jamCloud) await finish(g).catch(e => console.warn('Jam account:', e))
      if (web && note().on) { const go = {}; await Promise.race([load().then(() => user && queue(g, go)).catch(() => {}), new Promise(r => (go.arm = () => go.timer = setTimeout(() => { go.off = true; r() }, 3000))())]); await writing?.catch(() => {}) }
    },
    start(g) { if (!g.saves) return; playing = g.id; round++; letgo(); if (web) lock('play-' + g.id, { mode: 'shared' }, () => new Promise(r => letgo = r)); clearInterval(tick); tick = setInterval(() => user && queue(g), 180000) },
    // the game writes its last save while it closes, so look a moment later
    after() { prefs(); clearInterval(tick); const g = kept.find(g => g.id === playing), mine = round; if (g) setTimeout(() => { if (mine === round) { playing = null; letgo() } if (user) queue(g) }, 1200) }
  }
})()
