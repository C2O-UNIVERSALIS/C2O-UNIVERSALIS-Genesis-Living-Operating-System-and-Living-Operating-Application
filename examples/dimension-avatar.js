/* Kyle Alexander Steen — original project author. AI-assisted educational example. */
(function(root){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
function createAvatar(model,interaction){
 const worlds=new Map(['garden','studio'].map(id=>{const m=model.createDemo(),s=m.source(),raw=interaction.interaction(m,{edition:s.edition,page:'surface',selection:s.id,cursor:[0,0]});let generation=0;const nav={...raw,enter:(...args)=>{const ok=raw.enter(...args);if(ok)generation++;return ok;}};return [id,{m,s,nav,generation:()=>generation}]}));
 const edition=worlds.get('garden').s.edition,identity=Object.freeze({id:'avatar-001',edition});
 let surface='garden',positions={garden:[0,0],studio:[0,0]};
 const current=()=>worlds.get(surface),inside=()=>current().nav.state().context.page==='virtual-representation';
 const permit=(requested,allowed)=>requested===edition&&allowed===true;
 function state(requested,allowed,observer=surface){
  if(!permit(requested,allowed)||observer!==surface)return null;
  const n=current().nav.state().context,position=copy(positions[surface]);
  return copy({identity,surface,dimension:n.page==='virtual-representation'?3:2,position:n.position||position,surfacePosition:position,view:n.viewId?{surface,id:n.viewId}:null});
 }
 function move(dx,dy,requested,allowed){
  if(!permit(requested,allowed)||inside()||![dx,dy].every(Number.isInteger)||Math.abs(dx)+Math.abs(dy)!==1)return false;
  const next=positions[surface].map((x,i)=>x+[dx,dy][i]),s=current().s;
  if(next.some((x,i)=>x<0||x>[s.width,s.height][i]))return false;positions[surface]=next;return true;
 }
 function transfer(id,requested,allowed){
  if(!permit(requested,allowed)||inside()||!worlds.has(id)||id===surface)return false;surface=id;return true;
 }
 function reflect(requested,allowed){
  if(!permit(requested,allowed)||inside())return false;
  positions[surface]=[current().s.width-positions[surface][0],positions[surface][1]];return true;
 }
 function create(depth,ttl,requested,allowed){
  if(!permit(requested,allowed)||inside())return null;
  const id=current().m.create(depth,ttl);return id?{surface,id}:null;
 }
 function enter(ref,requested,allowed){
  return !!(permit(requested,allowed)&&ref&&ref.surface===surface&&current().nav.enter(ref.id,requested,allowed));
 }
 function recreate(ref,requested,allowed){
  if(!permit(requested,allowed)||inside()||!ref||ref.surface!==surface)return null;
  const id=current().m.recreate(ref.id);return id?{surface,id}:null;
 }
 return {edition,state,move,transfer,reflect,create,enter,recreate,
  panel:()=>({model:current().m,nav:current().nav}), lifecycle:()=>current().generation(),
  step:(dx,dy,dz,e,a)=>permit(e,a)&&current().nav.step(dx,dy,dz,e,a),
  inspect:(e,a)=>permit(e,a)?current().nav.interact('inspect',e,a):null,
  exit:(e,a)=>permit(e,a)&&current().nav.exit(),
  tick:(e,a)=>permit(e,a)&&current().nav.advance(),
  checkpoint:(ref,e,a)=>permit(e,a)&&ref&&ref.surface===surface?current().nav.checkpoint(ref.id,e,a):null,
  sources:()=>[...worlds.values()].map(w=>w.m.source())};
}

const api={createAvatar};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionAvatar=api;
})(globalThis);
