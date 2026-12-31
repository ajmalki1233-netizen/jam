'use strict'
// everything money can buy, and what ore is worth
const TOOLS=[{name:'Rusty pick',model:'pick1',cost:0,rate:.74,r:1.06,bite:0.62,power:1,say:'Older than you. Soil, clay and shale.'},{name:'Iron pick',model:'pick2',cost:60,rate:.68,r:1.14,bite:0.68,power:2,say:'Bites into limestone.'},{name:'Steel pick',model:'pick3',cost:320,rate:.62,r:1.22,bite:0.76,power:3,say:'Good for granite.'},{name:'Crystal pick',model:'pick4',cost:1400,rate:.56,r:1.32,bite:0.84,power:4,say:'Cuts basalt like stale bread.'},
 {name:'Air drill',model:'drill5',bit:'bit5',cost:5200,rate:.17,r:.98,bite:0.36,power:5,say:'Hold and lean on it. Goes where picks give up.'},{name:'Twin drill',model:'drill6',bit:'bit6',cost:19000,rate:.15,r:1.15,bite:0.41,power:6,say:'Two cylinders, twice the racket.'},{name:'Big Bore',model:'drill7',bit:'bore',cost:70000,rate:.13,r:1.55,bite:0.47,power:7,say:'Nothing down there stops it.'}]
const GEAR={tank:{name:'Air tank',icon:7,cost:[0,40,190,760,2700,9000,30000],value:[80,125,185,270,390,560,800],unit:' seconds of air'},sack:{name:'Ore sack',icon:1,cost:[0,35,160,640,2300,8000,26000],value:[8,14,22,32,45,62,85],unit:' pieces'},
 lamp:{name:'Helmet lamp',icon:13,cost:[0,90,750,5200],value:[17,22,27,33],unit:' m of light'},boots:{name:'Boots',icon:12,cost:[0,100,850,6000],value:[3.5,4.1,4.8,5.6],unit:' m a second'}}
const SUITS=[null,{name:'Fur suit',icon:4,cost:260,say:'For places that freeze your breath.'},{name:'Fire suit',icon:5,cost:1500,say:'For places that cook your boots.'},{name:'Lead suit',icon:6,cost:6500,say:'For places that make your teeth hum.'}]
const STOCK={ladder:{name:'Ladder',icon:9,cost:4,say:'3 m. Nail it to a wall.'},lantern:{name:'Lantern',icon:10,cost:8,say:'Hang it up and find your way back.'},sign:{name:'Sign',icon:11,cost:3,say:'Write what you like on it.'},pipe:{name:'Pipe',icon:8,cost:12,say:'4 m. Runs down from the pump at camp.'},station:{name:'Station',icon:14,cost:250,say:'Set it by your pipe: air, shop and a ride home.'}}
const ORE={copper:{name:'Copper',worth:6,need:1,hard:2,light:0xd87a50},amethyst:{name:'Amethyst',worth:14,need:1,hard:3,light:0xa070d8},silver:{name:'Silver',worth:30,need:2,hard:3,light:0xe4ecf4},gold:{name:'Gold',worth:70,need:3,hard:3,light:0xffc840},emerald:{name:'Emerald',worth:135,need:3,hard:4,light:0x40b878},ruby:{name:'Ruby',worth:250,need:4,hard:4,light:0xe04058},diamond:{name:'Diamond',worth:500,need:5,hard:6,light:0xd8f4ff},starstone:{name:'Starstone',worth:1200,need:6,hard:8,light:0xb080e8},
 frostite:{name:'Frostite',worth:75,need:2,hard:3,light:0x9adcf4},emberstone:{name:'Emberstone',worth:210,need:3,hard:4,light:0xff8a30},glowstone:{name:'Glowstone',worth:480,need:4,hard:5,light:0xc8f050}}
const FEET=3.28,depthOf=y=>Math.max(0,-y)
// how strong a tool the rock asks for; same bands as in the ground shader
const rockAt=y=>{const d=-y;return d<6?0:d<18?1:d<40?1.5:d<75?2:d<120?3:d<165?4:d<215?5:d<300?6:7}
// the deeper it was found, the purer it is
const worthOf=(kind,y)=>Math.round(ORE[kind].worth*(1+depthOf(y)/160))
const stationCost=n=>Math.round(STOCK.station.cost*1.7**n/10)*10
