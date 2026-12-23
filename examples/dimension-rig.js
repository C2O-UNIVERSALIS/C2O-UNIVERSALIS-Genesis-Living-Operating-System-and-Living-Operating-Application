/* Kyle Alexander Steen — original project author. AI-assisted educational example. */
(function(root){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const FULL=360000,normalize=t=>((t%FULL)+FULL)%FULL;
const valid=t=>Number.isSafeInteger(t)&&Math.abs(t)<=FULL;
const angle=t=>normalize(t)*Math.PI/180000;
const rotate=(p,t)=>{const c=Math.cos(angle(t)),s=Math.sin(angle(t));return [p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]];};
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
// Abstract geometric components, not a human or mechanical joint model.
const geometry=Object.freeze({head:Object.freeze([0,0,0.9]),chest:Object.freeze([0,0,0.45]),panel:Object.freeze([0.25,0,0]),vertices:Object.freeze([[-0.25,-0.15,0],[0.25,-0.15,0],[0.25,0.15,0],[-0.25,0.15,0]].map(Object.freeze))});
function rig(avatar){
 const edition=avatar.edition;let attached=null,committed=0,preview=null;
 const allowed=(e,a)=>e===edition&&a===true;
 const key=s=>JSON.stringify([s.identity.id,s.identity.edition,s.view.surface,s.view.id,avatar.lifecycle()]);
 function sync(){
  const s=avatar.state(edition,true);
  if(s.dimension!==3){attached=null;committed=0;preview=null;return null;}
  const k=key(s);if(attached!==k){attached=k;committed=0;preview=null;}return s;
 }
 function snapshot(e,a){
  const s=sync();if(!s||!allowed(e,a))return null;
  const yaw=preview===null?committed:preview,chest=add(s.position,geometry.chest),head=add(s.position,geometry.head);
  return copy({identity:s.identity,view:s.view,root:s.position,angleTicks:yaw,committedTicks:committed,preview:preview!==null,
   head:{id:'head',center:head,yaw:0},chest:{id:'chest',center:chest,yaw,vertices:geometry.vertices.map(v=>add(chest,rotate(v,yaw)))},
   panel:{id:'chest-panel',center:add(chest,rotate(geometry.panel,yaw)),yaw}});
 }
 function start(e,a){if(!sync()||!allowed(e,a)||preview!==null)return false;preview=committed;return true;}
 function turn(delta,e,a){if(!sync()||!allowed(e,a)||preview===null||!valid(delta))return false;preview=normalize(preview+delta);return true;}
 function commit(e,a){if(!sync()||!allowed(e,a)||preview===null)return false;committed=preview;preview=null;return true;}
 function cancel(e,a){if(!sync()||!allowed(e,a)||preview===null)return false;preview=null;return true;}
 function neutral(e,a){if(!sync()||!allowed(e,a))return false;committed=0;preview=null;return true;}
 return {snapshot,start,turn,commit,cancel,neutral};
}
const api={rig};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionRig=api;
})(globalThis);
