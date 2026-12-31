'use strict'
const shelfTag=k=>'<i class="tag" style="--c:'+shelfTint[k]+'">'+shelfWord[k]+' shelf</i>'
// What the keeper can carry, build and look at. kind: 0 lamp oil, 1 food, 2 scrap. n is measures of oil or how filling it is.
const goods={
 oilcan:{kind:0,n:20,name:'Can of lamp oil',text:'Clean colza oil. 20 measures for the lamp.'},
 demijohn:{kind:0,n:16,name:'Stoneware oil jug',text:'Corked and heavy. 16 measures for the lamp.'},
 cask:{kind:0,n:26,name:'Paraffin cask',text:'Oak staves, brass tap. 26 measures for the lamp.'},
 flask:{kind:0,n:12,name:'Copper flask',text:'Some captain’s private reserve. 12 measures.'},
 tin:{kind:1,n:32,sound:'tin',name:'Tinned beans',hot:'Hot beans',text:'Dented, but the seal held. A decent bite.'},
 loaf:{kind:1,n:40,sound:'bundle',name:'Crusty loaf',hot:'Toasted loaf with butter',text:'Baked on the mainland yesterday. Filling.'},
 herring:{kind:1,n:46,sound:'bundle',name:'Smoked herring',hot:'Grilled herring',text:'Salt, smoke and bones. Very filling.'},
 cheese:{kind:1,n:52,sound:'bundle',name:'Wax-rind cheese',hot:'Melted cheese',text:'A keeper’s favourite. The best meal here.'},
 jar:{kind:1,n:28,sound:'jar',name:'Bottled peaches',hot:'Warm peaches',text:'Summer in a jar. A light bite.'},
 mussels:{kind:1,n:24,sound:'bundle',name:'Fresh mussels',hot:'Steamed mussels',text:'Washed up this morning. A light bite.'},
 gear:{kind:2,n:1,sound:'metal',name:'Brass gear',text:'Teeth still sharp. 1 scrap for the workbench.'},
 chain:{kind:2,n:1,sound:'metal',name:'Anchor chain',text:'Rusted links, sound iron. 1 scrap for the workbench.'},
 pipe:{kind:2,n:1,sound:'metal',name:'Copper pipe',text:'Cut from a boiler room. 1 scrap for the workbench.'},
 valve:{kind:2,n:1,sound:'metal',name:'Steam valve',text:'The wheel still turns. 1 scrap for the workbench.'},
 plate:{kind:2,n:1,sound:'metal',name:'Hull plate',text:'A riveted piece of somebody’s ship. 1 scrap.'},
 scrap:{kind:2,n:1,sound:'metal',name:'Box of fittings',text:'Bolts, brackets and hinges. 1 scrap.'}
}
const ofKind=k=>Object.keys(goods).filter(id=>goods[id].kind===k),some=list=>list[Math.floor(Math.random()*list.length)]
const packCrate=()=>[...[0,0].map(()=>some(ofKind(0))),...Array.from({length:Math.random()<.5?1:2},()=>some(['tin','loaf','herring','cheese','jar'])),...[0,0,0].map(()=>some(ofKind(2)))]
// Every upgrade is a plan from the workbench, built by hand where it belongs. hp is integrity it adds.
const upgrades={
 burner:{cost:3,name:'Clean burner',text:'The lamp uses 20% less oil.'},
 vapour:{cost:6,needs:'burner',name:'Vapour burner',text:'Another 25% less oil.'},
 prism:{cost:4,name:'Prism ring',text:'Condensed light works 25% faster.'},
 lens:{cost:8,needs:'prism',name:'First-order lens',text:'Condensed light works 60% faster.'},
 arc:{cost:12,needs:'lens',name:'Arc lamp',text:'Condensed light works twice as fast.'},
 wide:{cost:4,name:'Wide reflector',text:'The search light spreads 30% wider.'},
 throat:{cost:5,name:'Steel condenser',text:'Condensed light is 40% wider and easier to hold on target.'},
 tank:{cost:4,name:'Double tank',text:'The lamp holds 120 oil instead of 72.'},
 pump:{cost:4,name:'Hand pump',text:'No spills: every can gives 25% more oil.'},
 bells:{cost:4,name:'Bell buoys',text:'Everything at sea is marked on your compass, seen or not.'},
 brace:{cost:4,hp:35,name:'Storm bracing',text:'+35 integrity.'},
 keel:{cost:8,hp:45,needs:'brace',name:'Iron ribs',text:'+45 integrity.'},
 granite:{cost:10,hp:60,needs:'keel',name:'Granite buttresses',text:'+60 integrity.'},
 mason:{cost:6,name:'Mason’s scaffold',text:'Every dawn 12 integrity mends itself.'},
 stakes:{cost:4,name:'Shore spikes',text:'Creatures are wounded and slowed as they climb ashore, and hit less hard.'},
 nets:{cost:5,name:'Fishing nets',text:'Swimmers get tangled off the shore and lose time.'},
 fires:{cost:5,name:'Fire baskets',text:'Whatever walks past them is lit up and singed.'},
 gun:{cost:8,name:'Harpoon gun',text:'Shoots the nearest creature every 8 seconds by itself.'},
 wall:{cost:6,name:'Sea wall',text:'Creatures have to batter their way through it. What they break stays open until dawn.'},
 ram:{cost:8,needs:'wall',name:'Iron-faced wall',text:'Iron plates: every section takes twice the beating.'},
 harbour:{cost:7,name:'Harbour contract',text:'The first ship you guide each night sends an extra crate.'},
 line:{cost:2,name:'Fishing line',text:'A herring for the pantry every morning.'},
 rake:{cost:3,name:'Tide net',text:'Three more finds on the beach every morning.'},
 smoke:{cost:5,name:'Smokehouse',text:'Everything you eat fills you 25% more.'},
 satchel:{cost:3,name:'Canvas satchel',text:'Carry six things instead of three.'},
 boots:{cost:3,name:'Hobnail boots',text:'You walk 20% faster.'}
}
const stepsOf=id=>upgrades[id].cost<4?3:upgrades[id].cost<7?4:5
// Things worth a look: [name, description, x, y, z, radius], i = inside the cottage, t = up in the lantern room.
const sights=[
 ['Iron stove','Keeps the damp out. Cook here for a hot meal.',-1.3,.75,4.86,.55,'i'],
 ['Sea chart','North Channel. The red lines are the lanes ships use.',.7,1.86,4.25,.75,'i'],
 ['Kitchen table','Set for one, as always.',-2.5,1.05,5.72,.42,'i'],
 ['Oilskin coat','Still wet from the last crossing.',-2.98,1.5,7.35,.35,'i'],
 ['Tool board','Everything has its outline, so you know what is missing.',-2.99,1.95,9.38,.5,'i'],
 ['Rag rug','Somebody’s old uniforms, braided.',.1,.12,8.2,.7,'i'],
 ['Lifebuoy','Painted LAST LIGHT. Never thrown.',0,2.93,11.6,.36,'i'],
 ['Hanging lamp','It swings when the wind is up.',0,2.75,6.99,.4,'i'],
 ['Fresnel lens','Hundreds of glass prisms that bend one flame into a beam.',0,11.5,0,.95,'t'],
 ['Oil tank','Feeds the burner. Press F to pour in a can.',1.75,10.5,2.1,.5,'t'],
 ['Tower door','Rusted shut since the flood. Use the outside stair.',3.2,1.2,1.43,.8,''],
 ['Outdoor stair','Forty-two steps to the lantern.',-5.48,1.4,15.8,1.1,''],
 ['Cargo davit','Swings the crates off the supply boat.',1.72,1.6,33.7,.7,''],
 ['Crab pots','Empty. Something else is eating the crabs.',-1.5,.4,27.6,.5,''],
 ['Mooring rope','Tarred hemp, good for another ten years.',1.5,.2,27.1,.4,''],
 ['Rowing boat','Holed below the waterline. Good for firewood, one day.',5.6,.5,22.4,1.3,''],
 ['Old wreck','The Saint Elmo, 1881. Nobody lit the lamp that night.',25,1.6,-12,4,''],
 ['Vegetable bed','Cabbages. The only thing that likes salt wind.',9.4,.4,9.6,1.2,''],
 ['Woodpile','Split last autumn. Keeps the stove going.',4.35,.6,7.2,.9,''],
 ['Lost anchor','Dragged up with forty fathoms of chain.',-3.1,.9,21.6,.8,''],
 ['Rain barrel','Sweet water, when it rains.',2.5,.6,13.3,.6,'']
]
// Where the tide leaves things, as [x, z].
const tideline=finds
