// `sets` are the shared settings a game listens to, with what it uses until the player picks something (see jam-settings.js).
// `saves` (and `db`) name where a game keeps its progress, so a signed-in player finds it on any computer.
// `size` is the bytes of a big game's scripts and styles, for the loading bar.
// One entry per published game. Change `updated` and `news` when a game changes: the Updated tag comes back until it is played again.
const games = [
  { id: 'last-lighthouse', title: 'The Last Lighthouse', genre: 'First-person survival', glow: '#1d4a57', updated: '2026-12-31g', news: 'A new title screen: night on the coast, with the great lamp sweeping round. You can erase your data there too.',
    text: ['You keep the last working light on a dark coast. By day you fish, cook, and patch up the tower. After sunset you guide ships home, and hold the beam on whatever climbs out of the sea.', 'There is no final night. See how many you can last.'],
    keys: [['WASD', 'Walk'], ['Shift', 'Sprint'], ['Mouse', 'Look and aim'], ['E', 'Use and pick up']],
    cover: 'lighthouse.webp', sets: { graphics: 1, volume: .65, mouse: .95, shake: 1, invert: false }, size: 10.1e6, saves: ['lastLighthouse'] },
  { id: 'deep-delve', title: 'Deep Delve', genre: 'First-person mining', glow: '#7d3a24', updated: '2026-12-31k', news: 'New: a shovel. Press 9 and throw dug ground back in, and the holes close up flat. Stations now have a Sell your ore button in their shop.',
    text: ['You start in the middle of nowhere with a rusty pick. Dig down, fill your sack, haul it back up, and spend it on better gear.', 'It gets hotter and stranger the deeper you go, so keep an eye on your air.'],
    keys: [['WASD', 'Walk'], ['Shift', 'Run'], ['Mouse', 'Look, hold to dig'], ['Space', 'Jump'], ['C', 'Crouch']],
    cover: 'deep-delve.webp', sets: { graphics: 1, volume: .8, music: .7, mouse: 1, shake: 1, invert: false }, size: 8.9e6, saves: ['deepDelve'], db: ['deepDelve', 'ground'] },
  { id: 'time-breaker', title: 'Time Breaker', genre: 'Pixel action', glow: '#2a3f7e', updated: '2026-12-31a', news: 'A new title screen with a clock on the moon, and the game now remembers your best run. You can erase it from the title.', pixel: true, shift: .235,
    text: ['Freeze time, line up your hits, then let go and watch them all land at once.', 'Twelve waves of clockwork beasts stand between you and the end of the clock.'],
    keys: [['WASD', 'Move'], ['Mouse', 'Aim and fire'], ['Right click', 'Freeze, again to release'], ['Space', 'Dash']],
    cover: 'time-breaker.png', sets: { graphics: 1, volume: .45, shake: 1 } },
  { id: 'off-plan', title: 'Off Plan', genre: 'Third-person heist', glow: '#8a5a12', updated: '2027-01-03.1', news: 'Your crew, tools and upgrades stay with your save, whatever happens on a job. Old saves get the crew and the basic tools back. Shots no longer hit thin air, and they go through windows.',
    text: ['Plan the job at the big table and draw your way in. Then walk it for real: find the keys, crack the vault, fill the bags, and get them to the truck.', 'Spend the money on better gear, or on finding out what the guards do. Go in quietly, or be ready for the police.'],
    keys: [['WASD', 'Move'], ['Shift', 'Run'], ['C', 'Sneak'], ['Space', 'Take cover'], ['Q', 'Take down'], ['E', 'Use, grab, take'], ['Right mouse', 'Aim'], ['Left mouse', 'Draw the plan, shoot'], ['R', 'Reload'], ['F', 'Everybody down'], ['G', 'Drop a bag'], ['T', 'Throw a coin'], ['Z', 'Throw smoke'], ['3', 'Your own trick'], ['1, 2', 'Orders for your crew']],
    cover: 'off-plan.webp', sets: { graphics: 1, volume: .8, music: .6, mouse: 1, shake: 1, invert: false }, size: 8817574 }
]
