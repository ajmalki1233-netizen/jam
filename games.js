// `saves` (and `db`) name where a game keeps its progress, so a signed-in player finds it on any computer.
// `size` is the bytes of a big game's scripts and styles, for the loading bar.
// One entry per published game. Change `updated` and `news` when a game changes: the Updated tag comes back until it is played again.
const games = [
  { id: 'last-lighthouse', title: 'The Last Lighthouse', genre: 'First-person survival', glow: '#1d4a57', updated: '2026-12-31f', news: 'Every upgrade is now its own hands-on 3D job: bolt down the lamp, stitch the satchel, sign and seal the contract. Every guided ship pays its crate, you can buy several upgrades at once, and the harpoon really bites.',
    text: ['You keep the last working light on a dark coast. By day you fish, cook, and patch up the tower. After sunset you guide ships home, and hold the beam on whatever climbs out of the sea.', 'There is no final night. See how many you can last.'],
    keys: [['WASD', 'Walk'], ['Shift', 'Sprint'], ['Mouse', 'Look and aim'], ['E', 'Use and pick up']],
    cover: 'lighthouse.webp', size: 10.1e6, saves: ['lastLighthouse'] },
  { id: 'deep-delve', title: 'Deep Delve', genre: 'First-person mining', glow: '#7d3a24', updated: '2026-12-31h', news: 'Find a humming hagstone in the rock, bring it up, and Widow Wick wakes one of ten charms in your pick. Lightning, frost, explosions, gold. Loads faster too.',
    text: ['You start in the middle of nowhere with a rusty pick. Dig down, fill your sack, haul it back up, and spend it on better gear.', 'It gets hotter and stranger the deeper you go, so keep an eye on your air.'],
    keys: [['WASD', 'Walk'], ['Shift', 'Run'], ['Mouse', 'Look, hold to dig'], ['Space', 'Jump'], ['C', 'Crouch']],
    cover: 'deep-delve.webp', size: 8.9e6, saves: ['deepDelve'], db: ['deepDelve', 'ground'] },
  { id: 'time-breaker', title: 'Time Breaker', genre: 'Pixel action', glow: '#2a3f7e', pixel: true, shift: .235,
    text: ['Freeze time, line up your hits, then let go and watch them all land at once.', 'Twelve waves of clockwork beasts stand between you and the end of the clock.'],
    keys: [['WASD', 'Move'], ['Mouse', 'Aim and fire'], ['Right click', 'Freeze, again to release'], ['Space', 'Dash']],
    cover: 'time-breaker.png' },
  { id: 'off-plan', title: 'Off Plan', genre: 'Third-person heist', glow: '#8a5a12', updated: '2026-12-31d', news: 'Cut paintings out of their frames and grab the loot with your own hand. A new getaway: hop in the back and smash past the police. Crew members take a share.',
    text: ['Plan the job at the big table and draw your way in. Then walk it for real: find the keys, crack the vault, fill the bags, and get them to the truck.', 'Spend the money on better gear, or on finding out what the guards do. Go in quietly, or be ready for the police.'],
    keys: [['WASD', 'Move'], ['Shift', 'Run'], ['C', 'Sneak'], ['Space', 'Take cover'], ['Q', 'Take down'], ['E', 'Use, grab, take'], ['Right mouse', 'Aim'], ['Left mouse', 'Draw the plan, shoot'], ['R', 'Reload'], ['F', 'Everybody down'], ['G', 'Drop a bag'], ['T', 'Throw a coin'], ['Z', 'Throw smoke']],
    cover: 'off-plan.webp', size: 8622988 }
]
