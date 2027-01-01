'use strict'
const PLACE=(()=>{let id=new URLSearchParams(location.search).get('map');if(!id)try{id=JSON.parse(localStorage.offPlan).map}catch{}return PLACES.find(p=>p.id===id&&MAPS[id])||PLACES[0]})(),MAP=MAPS[PLACE.id]();MAP.id=PLACE.id;const GETAWAY=['boat','heli'].includes(MAP.getaway?.kind)?MAP.getaway.kind:'truck',RIDEWORD={truck:'truck',boat:'boat',heli:'helicopter'}[GETAWAY];PLACE.sets=[...(PLACE.sets||[]),'loot','common',GETAWAY] // how this place is left; the vehicles are a model set of their own
// the models only this place has. The published game has them packed already
if(typeof MODELS==='undefined')for(const s of PLACE.sets||[])document.write('<script src="more_'+s+'.js"><\/script>')
