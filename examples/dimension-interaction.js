/* Kyle Alexander Steen — original project author. AI-assisted educational prototype. */
(function(root){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
function interaction(model,surface){
 const origin=model.source(),original=clone(surface),history=new Map();let inside=null,returned=null;
 if(origin.edition!=='public'||surface.edition!=='public'||surface.selection!==origin.id)throw Error('local example lineage');
 const allowed=(edition,ok)=>edition==='public'&&ok===true;
 function leave(reason){if(!inside)return false;history.set(inside.id,{position:[...inside.position],inspections:inside.inspections});returned={id:inside.id,reason,context:clone(original)};inside=null;return true;}
 function active(){if(!inside)return null;const v=model.view(inside.id);if(!v)leave('expired');return v;}
 function enter(id,edition,ok){active();if(inside||!allowed(edition,ok))return false;const v=model.view(id);if(!v||v.originId!==origin.id||v.sourceVersion!==origin.version)return false;const c=history.get(id);inside={id,position:c?[...c.position]:[0,0,0],inspections:c?c.inspections:0};return true;}
 function step(dx,dy,dz,edition,ok){const v=active();if(!v||!inside||!allowed(edition,ok))return false;const d=[dx,dy,dz];if(!d.every(Number.isInteger)||d.reduce((n,x)=>n+Math.abs(x),0)!==1)return false;const next=inside.position.map((x,i)=>x+d[i]);if(next.some((x,i)=>x<0||x>[origin.width,origin.height,v.depth][i]))return false;inside.position=next;return true;}
 function interact(action,edition,ok){active();if(!inside||!allowed(edition,ok)||action!=='inspect'||inside.inspections>=16||inside.position.some((n,i)=>n!==[1,1,1][i]))return null;inside.inspections++;return {originId:origin.id,sourceVersion:origin.version,representationId:inside.id,target:'fixture-marker',position:[...inside.position]};}
 function state(){active();return clone({context:inside?{edition:'public',page:'virtual-representation',viewId:inside.id,position:inside.position,inspections:inside.inspections}:original,lastReturn:returned});}
 return {enter,step,interact,exit:()=>{active();return leave('voluntary');},advance:()=>{const ok=model.tick();active();return ok;},state,checkpoint:(id,edition,ok)=>allowed(edition,ok)&&history.has(id)?clone(history.get(id)):null};
}
const api={interaction};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionInteraction=api;
})(globalThis);
