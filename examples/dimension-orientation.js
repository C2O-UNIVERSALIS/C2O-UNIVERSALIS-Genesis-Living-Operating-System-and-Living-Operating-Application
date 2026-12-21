/* Kyle Alexander Steen — original project author. AI-assisted abstract articulation. */
(function(root){
'use strict';
const FULL=360000,normal=x=>((x%FULL)+FULL)%FULL,valid=x=>Number.isSafeInteger(x)&&Math.abs(x)<=FULL;
const direction=t=>[Math.cos(normal(t)*Math.PI/180000),Math.sin(normal(t)*Math.PI/180000),0];
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const copy=x=>JSON.parse(JSON.stringify(x));
function controller(avatar,rigApi,gate){
 const e=avatar.edition,chest=rigApi.rig(avatar);
 let attachment=null,headCommitted=0,headPreview=null;
 const permitted=(edition,allowed)=>edition===e&&allowed===true;
 const precheck=(edition,allowed,condition)=>!permitted(edition,allowed)?gate.reject('DENY','scope'):condition?true:gate.reject('HOLD','invalid-state-or-arguments');
 function sync(){
  const a=avatar.state(e,true),pose=chest.snapshot(e,true);
  const k=pose?JSON.stringify([a.identity.id,a.identity.edition,a.view.surface,a.view.id,avatar.lifecycle()]):null;
  if(k!==attachment||!pose){attachment=k;headCommitted=0;headPreview=null;}
  return pose;
 }
 function state(edition,allowed){
  const p=sync();if(!p||!permitted(edition,allowed))return null;
  const yaw=headPreview===null?headCommitted:headPreview;
  return copy({...p,head:{...p.head,yaw,direction:direction(yaw)},headCommittedTicks:headCommitted,relativeYaw:normal(yaw-p.angleTicks)});
 }
 function begin(edition,allowed){
  if(!precheck(edition,allowed,!!sync()&&headPreview===null))return false;
  return gate.execute('preview',[],()=>{if(!chest.start(e,true))return false;headPreview=headCommitted;return true;});
 }
 function turn(component,delta,edition,allowed){
  if(!precheck(edition,allowed,!!sync()&&headPreview!==null&&['head','chest'].includes(component)&&valid(delta)))return false;
  return gate.execute('rotate',[delta],()=>{if(component==='head')headPreview=normal(headPreview+delta);else if(!chest.turn(delta,e,true))return false;return true;});
 }
 function pair(chestDelta,headDelta,edition,allowed){
  if(!precheck(edition,allowed,!!sync()&&headPreview!==null&&valid(chestDelta)&&valid(headDelta)))return false;
  return gate.executePair(chestDelta,headDelta,()=>{if(!chest.turn(chestDelta,e,true))return false;headPreview=normal(headPreview+headDelta);return true;});
 }
 function commit(edition,allowed){
  if(!precheck(edition,allowed,!!sync()&&headPreview!==null))return false;
  return gate.execute('commit',[],()=>{if(!chest.commit(e,true))return false;headCommitted=headPreview;headPreview=null;return true;});
 }
 function cancel(edition,allowed){
  if(!precheck(edition,allowed,!!sync()&&headPreview!==null))return false;
  return gate.execute('cancel',[],()=>{if(!chest.cancel(e,true))return false;headPreview=null;return true;});
 }
 function neutral(edition,allowed){
  if(!precheck(edition,allowed,!!sync()))return false;
  return gate.execute('neutral',[],()=>{if(!chest.neutral(e,true))return false;headCommitted=0;headPreview=null;return true;});
 }
 // Invented planar target vectors only. Fixed half-angle 45 degrees; inclusive boundary with numeric tolerance.
 function perceive(vector,edition,allowed){
  const p=state(edition,allowed);
  if(!precheck(edition,allowed,!!p&&Array.isArray(vector)&&vector.length===2&&vector.every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=100)))return null;
  const length=Math.hypot(...vector);if(!precheck(edition,allowed,length>=1e-12))return null;
  return gate.execute('inspect',[],()=>{const dot=p.head.direction[0]*(vector[0]/length)+p.head.direction[1]*(vector[1]/length);return {withinField:dot>=Math.SQRT1_2-1e-12,dot:Math.max(-1,Math.min(1,dot))};})||null;
 }
 return {state,begin,turn,pair,commit,cancel,neutral,perceive,budget:()=>gate.status(),enable:v=>{if(v!==true){avatar.exit(e,true);sync();}gate.enable(v===true);}};
}
const api={controller,direction,normal};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionOrientation=api;
})(globalThis);
