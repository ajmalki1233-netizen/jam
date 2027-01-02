'use strict'
// Three saved games in one place of the browser. The running one is save itself, the other two wait in save.rest. Who was bought belongs to all three. Loaded before title.js
const slotUsed=s=>!!s&&typeof s==='object'&&!!(s.cls||s.jobs>0||s.money>0)
const slotCore=()=>{const {rest,slot,owned,...s}=save;return s}
const slotList=()=>[0,1,2].map(i=>i===save.slot?(slotUsed(save)?slotCore():null):slotUsed(save.rest[i])?save.rest[i]:null)
// the game comes up again with another save in front: fresh, or the one that waits there. True when the browser kept it
function openSlot(i,fresh,cls=null){const rest=slotList(),next={...blank(),...(fresh?{}:rest[i]||{}),slot:i,rest,owned:save.owned};if(cls)next.cls=cls;rest[i]=null;const text=JSON.stringify(next);try{localStorage[SAVEKEY]=text;if(localStorage[SAVEKEY]!==text)return false}catch{return false}try{sessionStorage.offPlanIn='1'}catch{}return true}
function dropSlot(i){if(i===save.slot)return openSlot(i,true);save.rest[i]=null;persist();return true}
const slotLine=s=>{const c=classInfo(s.cls),n=s.wins||0;return[c?c.name:'Nobody yet',`${cashText(s.money||0)}, ${n===1?'one job':n+' jobs'} pulled off`]}
