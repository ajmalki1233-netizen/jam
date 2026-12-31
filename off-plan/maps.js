'use strict'
// Every place there is to rob, in the order the crew moves up. The one being played is MAP; another one is chosen at the shop's table and loads with the page
const Q=Math.PI/2,D=(x,z,w,k,o={})=>({x,z,w,k,...o}),MAPS={}
const PLACES=[{id:'bank',name:'First City Bank',line:'Where it all began',title:'One bank. One line on the paper.'},{id:'store',name:"Harlow's",line:'Two floors of counters, and the money on top',sets:['store'],title:'One department store. One line on the paper.'},{id:'station',name:'Central Station',line:'Two trains in, and the bullion that came with them',soon:true,sets:['station'],title:'One railway station. One line on the paper.'}].filter(p=>!p.soon||typeof MODELS==='undefined')
