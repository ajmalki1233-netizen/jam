// Links end in index.html so they also work offline.
// One entry per published game. The first one gets the big tile.
const games = [
  { title: 'The Last Lighthouse', genre: 'First-person survival', text: 'Stock the lamp by day. Guide ships and hold back what comes out of the sea at night.', cover: 'lighthouse.webp', play: 'lighthouse-play.webp', url: './last-lighthouse/index.html' },
  { title: 'Deep Delve', genre: 'First-person mining', text: 'Start with a rusty pick in the middle of nowhere. Dig deep, sell what you find, and watch your air.', cover: 'deep-delve.webp', play: 'deep-delve-play.webp', url: './deep-delve/index.html' },
  { title: 'Time Breaker', genre: 'Pixel action', text: 'Freeze time, stack your attacks, and break twelve waves of clockwork beasts.', cover: 'time-breaker.png', play: 'time-breaker-play.jpg', url: './time-breaker/index.html', pixel: true }
]
const make = (tag, name, text = '') => Object.assign(document.createElement(tag), { className: name, textContent: text })
const picture = (src, name) => Object.assign(make('img', name), { src, alt: '', loading: 'lazy' })
document.querySelector('#wall').append(...games.map(game => {
  const tile = Object.assign(make('a', game.pixel ? 'pixel' : ''), { href: game.url })
  const label = make('div', 'label')
  label.append(make('h2', '', game.title), make('p', 'genre', game.genre), make('p', 'text', game.text))
  tile.append(picture(game.cover, ''), picture(game.play, 'play'), label)
  return tile
}))
