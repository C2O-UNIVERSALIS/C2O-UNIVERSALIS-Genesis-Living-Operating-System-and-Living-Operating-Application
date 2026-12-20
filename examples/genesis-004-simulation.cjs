/* Kyle Alexander Steen — original project author. AI-assisted educational example. */
'use strict';
const model=require("./dimension-model.js"),interaction=require("./dimension-interaction.js");
const copy=x=>JSON.parse(JSON.stringify(x));
function createAvatar(){
 const worlds=new Map(['garden','studio'].map(id=>{const m=model.createDemo(),s=m.source();return [id,{m,s,nav:interaction.interaction(m,{edition:s.edition,page:'surface',selection:s.id,cursor:[0,0]})}]}));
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
  step:(dx,dy,dz,e,a)=>permit(e,a)&&current().nav.step(dx,dy,dz,e,a),
  exit:(e,a)=>permit(e,a)&&current().nav.exit(),
  tick:(e,a)=>permit(e,a)&&current().nav.advance(),
  checkpoint:(ref,e,a)=>permit(e,a)&&ref&&ref.surface===surface?current().nav.checkpoint(ref.id,e,a):null,
  sources:()=>[...worlds.values()].map(w=>w.m.source())};
}
function simulate(){
 const outcomes=[];
 function test(name,fn){try{fn();outcomes.push({name,pass:true});}catch(err){outcomes.push({name,pass:false,error:String(err.message)});}}
 function ok(x){if(!x)throw Error('expectation failed');}
 function eq(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({expected:b,actual:a}));}
 const fixture=()=>{const a=createAvatar(),e=a.edition,other=e==='private'?'public':'private',s=()=>a.state(e,true);return {a,e,other,s};};
 test('two-dimensional movement and boundaries',()=>{const {a,e,s}=fixture();eq(s().dimension,2);ok(a.move(1,0,e,true));ok(!a.move(1,1,e,true));ok(a.move(1,0,e,true));ok(!a.move(1,0,e,true));eq(s().position,[2,0]);});
 test('fixture denial and edition isolation',()=>{const {a,e,other,s}=fixture(),before=s();ok(!a.move(1,0,other,true));ok(!a.transfer('studio',e,false));eq(a.state(other,true),null);eq(a.create(2,3,e,false),null);eq(s(),before);});
 test('authorized transfer retains identity and independent surface pose',()=>{const {a,e,s}=fixture(),id=s().identity;ok(a.move(1,0,e,true));ok(a.transfer('studio',e,true));eq(s().identity,id);eq(s().position,[0,0]);ok(a.move(0,1,e,true));ok(a.transfer('garden',e,true));eq(s().position,[1,0]);ok(a.transfer('studio',e,true));eq(s().position,[0,1]);});
 test('unknown surface refused without changing state',()=>{const {a,e,s}=fixture(),before=s();ok(!a.transfer('unknown',e,true));eq(s(),before);});
 test('visibility is local to current surface',()=>{const {a,e,s}=fixture();eq(a.state(e,true,'studio'),null);ok(a.transfer('studio',e,true));eq(a.state(e,true,'garden'),null);eq(a.state(e,true,'studio'),s());eq(a.state(e,false,'studio'),null);});
 test('reversible planar reflection',()=>{const {a,e,s}=fixture(),before=s();ok(a.reflect(e,true));eq(s().position,[2,0]);eq(s().identity,before.identity);ok(a.reflect(e,true));eq(s(),before);});
 test('representation identity and scoped reference',()=>{const {a,e,s}=fixture(),id=s().identity,v=a.create(2,3,e,true);ok(a.transfer('studio',e,true));const w=a.create(2,3,e,true);eq(v.id,w.id);ok(!a.enter(v,e,true));ok(a.enter(w,e,true));eq(s().view,w);eq(s().identity,id);eq(s().dimension,3);});
 test('bounded 3D navigation and wrong-mode rejection',()=>{const {a,e,s}=fixture();ok(a.enter(a.create(1,3,e,true),e,true));ok(a.step(0,0,1,e,true));ok(!a.step(0,0,1,e,true));ok(!a.move(1,0,e,true));ok(!a.transfer('studio',e,true));ok(!a.reflect(e,true));eq(s().position,[0,0,1]);});
 test('return restores planar pose and active checkpoint resumes',()=>{const {a,e,s}=fixture();ok(a.move(1,0,e,true));const origin=s(),v=a.create(2,3,e,true);ok(a.enter(v,e,true));ok(a.step(1,0,0,e,true));ok(a.exit(e,true));eq(s(),origin);eq(a.checkpoint(v,e,true).position,[1,0,0]);ok(a.enter(v,e,true));eq(s().position,[1,0,0]);});
 test('expiry returns and recreation starts fresh',()=>{const {a,e,s}=fixture();const original=s(),v=a.create(2,1,e,true);ok(a.enter(v,e,true));ok(a.step(1,0,0,e,true));ok(a.tick(e,true));eq(s(),original);ok(!a.enter(v,e,true));eq(a.checkpoint(v,e,true).position,[1,0,0]);const w=a.recreate(v,e,true);ok(w.id!==v.id);ok(a.enter(w,e,true));eq(s().position,[0,0,0]);eq(s().identity,original.identity);});
 test('snapshots cannot mutate avatar, checkpoint or origin',()=>{const {a,e,s}=fixture(),before=s(),sources=a.sources(),leak=s();leak.identity.id='changed';leak.position[0]=99;eq(s(),before);const v=a.create(1,2,e,true);ok(a.enter(v,e,true));ok(a.exit(e,true));a.checkpoint(v,e,true).position[0]=99;eq(a.checkpoint(v,e,true).position,[0,0,0]);eq(a.sources(),sources);});
 test('new session resets state; no durable storage claimed',()=>{const {a,e,s}=fixture();ok(a.transfer('studio',e,true));ok(a.move(1,0,e,true));const fresh=fixture();eq(fresh.s().surface,'garden');eq(fresh.s().position,[0,0]);eq(fresh.s().identity,s().identity);});
 return {edition:model.createDemo().source().edition,groups:outcomes.length,passed:outcomes.filter(x=>x.pass).length,outcomes};
}
const result=simulate();console.log(JSON.stringify(result,null,2));if(result.passed!==result.groups)throw Error('GEN-004 simulation failed');
