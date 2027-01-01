/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned synthetic simulation. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path');
const base=path.resolve(process.argv[2]||__dirname),load=n=>require(path.join(base,n+'.js'));
const model=load('dimension-model'),interaction=load('dimension-interaction'),avatarApi=load('dimension-avatar'),rig=load('dimension-rig'),orientation=load('dimension-orientation'),circle=load('genesis-circle'),awareness=load('genesis-awareness');
const edition=model.createDemo().source().edition,c=load('genesis-guard').createContract(edition),{request,fixture,checkRequest}=c;
const dirs=Object.freeze([[1,0],[0,1],[-1,0],[0,-1]].map(Object.freeze)),labels=['east','north','west','south'];
const frames=Object.freeze({garden:0,studio:90000}); // proposed display-only angle offsets, not physical geometry
function exercise(limit=64){
 let avatar,gate,pose;
 function init(){avatar=avatarApi.createAvatar(model,interaction);gate=c.createGate(limit);pose=orientation.controller(avatar,rig,gate);}
 init();
 const state=()=>avatar.state(edition,true),view=angle=>{
  if(!Number.isSafeInteger(angle)||Math.abs(angle)>360000||orientation.normal(angle)%90000!==0)return null;
  const local=orientation.normal(angle),offset=frames[state().surface];return {label:labels[local/90000],local,display:orientation.normal(local+offset),delta:[...dirs[local/90000]]};
 };
 // Rigorously bind a synthetic request to the exact operation and vector before charging.
 function call(op,args,action,r=request(op,args)){
  const d=checkRequest(r,fixture({consent:gate.status().consent}));if(d.status!=='PERMIT')return gate.reject(d.status,d.reason);
  if(r.op!==op||JSON.stringify(r.args)!==JSON.stringify(args))return gate.reject('HOLD','request-operation-mismatch');
  return gate.execute(op,args,action);
 }
 function move(angle,r){
  const dir=view(angle);if(!dir)return gate.reject('HOLD','invalid-cardinal-angle');
  return call('move',dir.delta,()=>avatar.move(...dir.delta,edition,true),r);
 }
 function transfer(to,r){return call('transfer',[to],()=>avatar.transfer(to,edition,true),r);}
 function enter(ref,r){return call('enter',[],()=>avatar.enter(ref,edition,true),r);}
 function create(depth,ttl){return call('create',[depth,ttl],()=>avatar.create(depth,ttl,edition,true));}
 function step(dx,dy,dz){return call('step',[dx,dy,dz],()=>avatar.step(dx,dy,dz,edition,true));}
 function tick(){return call('tick',[],()=>avatar.tick(edition,true));}
 function exit(){return gate.execute('exit',[],()=>avatar.exit(edition,true));}
 return {view,move,transfer,enter,create,step,tick,exit,state,pose:()=>pose,guard:()=>gate.status(),sources:()=>avatar.sources(),checkpoint:ref=>avatar.checkpoint(ref,edition,true),enable:v=>pose.enable(v),reset:confirmed=>{if(confirmed!==true)return false;init();return true;}};
}
const outcomes=[];function test(id,fn){try{fn();outcomes.push({id,pass:true});}catch(e){outcomes.push({id,pass:false,error:e.message});}}
function ready(limit){const x=exercise(limit);x.enable(true);return x;}
function receipt(x,d,o,n){const r=x.guard().receipt;a.equal(r.decision,d);a.equal(r.outcome,o);a.equal(r.charged,n);a.equal(r.before-r.after,n);a.equal(r.evidence,'synthetic-local-fixture');}
const pos=x=>x.state().surfacePosition;
test('cardinal labels match live GEN-007 circle',()=>{const x=ready(),y=circle.createExercise(edition);y.enable(true);for(let i=0;i<4;i++){a.equal(x.view(i*90000).label,y.select(i*90000).label);a.deepEqual(x.view(i*90000).delta,dirs[i]);}});
test('periodic aliases map to same unit vector',()=>{const x=ready();a.deepEqual(x.view(-360000),x.view(360000));a.deepEqual(x.view(-90000),x.view(270000));});
test('display frame changes only representation',()=>{const x=ready();a.deepEqual(x.view(0),{label:'east',local:0,display:0,delta:[1,0]});a.ok(x.transfer('studio'));const s=x.state(),g=x.guard();a.deepEqual(x.view(0),{label:'east',local:0,display:90000,delta:[1,0]});a.deepEqual(x.state(),s);a.deepEqual(x.guard(),g);});
test('four explicit moves return to same position and identity',()=>{const x=ready(),s=x.state();for(const angle of [0,90000,180000,270000]){a.ok(x.move(angle));receipt(x,'PERMIT','applied',1);}a.deepEqual(x.state(),s);a.equal(x.guard().spent,4);});
test('boundaries refuse out-of-range steps without changing state',()=>{const x=ready(),s=x.state();a.equal(x.move(180000),false);receipt(x,'PERMIT','not-applied',1);a.deepEqual(x.state(),s);a.equal(x.move(270000),false);receipt(x,'PERMIT','not-applied',1);a.deepEqual(x.state(),s);});
test('upper bounds are enforced by real model',()=>{const x=ready(),s=x.sources()[0];for(let i=0;i<s.width;i++)a.ok(x.move(0));for(let i=0;i<s.height;i++)a.ok(x.move(90000));const b=x.state();a.equal(x.move(0),false);a.equal(x.move(90000),false);a.deepEqual(x.state(),b);});
test('noncardinal or invalid angles cause no debit',()=>{const x=ready(),b=x.state();for(const angle of [45000,360001,Infinity,NaN,'0',null,0.5]){a.equal(x.move(angle),false);receipt(x,'HOLD','held',0);}a.deepEqual(x.state(),b);});
test('malformed vectors and request substitution cannot move avatar',()=>{const x=ready(),b=x.state();for(const args of [[1,1],[2,0],[0,0],['1',0],[-1,0]]){a.equal(x.move(0,request('move',args)),false);receipt(x,'HOLD','held',0);}a.equal(x.move(0,request('transfer',['studio'])),false);receipt(x,'HOLD','held',0);a.deepEqual(x.state(),b);});
test('closed exercise refuses valid explicit movement',()=>{const x=exercise(),b=x.state();a.equal(x.move(0),false);receipt(x,'DENY','refused',0);a.equal(x.transfer('studio'),false);receipt(x,'DENY','refused',0);a.deepEqual(x.state(),b);});
test('scope mismatch denies edition session source',()=>{const x=ready(),b=x.state();for(const o of [{edition:edition==='private'?'public':'private'},{session:'wrong'},{source:'wrong'}]){a.equal(x.move(0,request('move',[1,0],o)),false);receipt(x,'DENY','refused',0);}a.deepEqual(x.state(),b);});
test('all seven prohibited purposes refused',()=>{const x=ready(),b=x.state();for(const purpose of ['military','weaponry','harm','destruction','coercion','unauthorized-surveillance','nuclear']){a.equal(x.move(0,request('move',[1,0],{purpose})),false);receipt(x,'DENY','refused',0);}a.deepEqual(x.state(),b);});
test('invalid evidence and unknown purpose held',()=>{const x=ready();for(const o of [{evidence:'verified'},{purpose:'unknown'}]){a.equal(x.move(0,request('move',[1,0],o)),false);receipt(x,'HOLD','held',0);}});
test('ungranted and expired synthetic grants denied or held',()=>{const r=request('move',[1,0]);a.equal(checkRequest(r,fixture({allowed:[]})).status,'DENY');a.equal(checkRequest(r,fixture({now:10})).status,'HOLD');});
test('explicit transfer and return preserve independent local positions and identity',()=>{const x=ready(),id=x.state().identity;a.ok(x.move(0));a.ok(x.transfer('studio'));receipt(x,'PERMIT','applied',2);a.deepEqual(pos(x),[0,0]);a.ok(x.move(90000));a.ok(x.transfer('garden'));receipt(x,'PERMIT','applied',2);a.deepEqual(pos(x),[1,0]);a.deepEqual(x.state().identity,id);a.ok(x.transfer('studio'));a.deepEqual(pos(x),[0,1]);a.deepEqual(x.state().identity,id);a.equal(x.guard().spent,8);});
test('same-surface and unknown transfers distinguished',()=>{const x=ready(),b=x.state();a.equal(x.transfer('garden'),false);receipt(x,'PERMIT','not-applied',2);a.equal(x.transfer('unknown'),false);receipt(x,'HOLD','held',0);a.deepEqual(x.state(),b);});
test('cannot transfer or issue 2D move while inside 3D',()=>{const x=ready(),ref=x.create(2,5);a.ok(x.enter(ref));const b=x.state();a.equal(x.transfer('studio'),false);receipt(x,'PERMIT','not-applied',2);a.equal(x.move(0),false);receipt(x,'PERMIT','not-applied',1);a.deepEqual(x.state(),b);});
test('3D movement maintains independent head and chest yaw',()=>{const x=ready(),ref=x.create(2,5);a.ok(x.enter(ref));const p=x.pose();a.ok(p.begin(edition,true));a.ok(p.pair(90000,-90000,edition,true));a.ok(p.commit(edition,true));const b=p.state(edition,true);a.ok(x.step(1,0,0));const n=p.state(edition,true);a.equal(n.head.yaw,b.head.yaw);a.equal(n.chest.yaw,b.chest.yaw);a.deepEqual(n.identity,b.identity);a.deepEqual(n.root,[1,0,0]);});
test('leaving 3D retains position checkpoint, not an active articulation',()=>{const x=ready(),ref=x.create(2,5);a.ok(x.enter(ref));a.ok(x.step(1,0,0));a.ok(x.pose().begin(edition,true));a.ok(x.pose().turn('head',90000,edition,true));a.ok(x.exit());receipt(x,'PERMIT','applied',0);a.equal(x.pose().state(edition,true),null);a.deepEqual(x.checkpoint(ref).position,[1,0,0]);a.ok(x.transfer('studio'));a.ok(x.transfer('garden'));a.ok(x.enter(ref));a.deepEqual(x.state().position,[1,0,0]);a.equal(x.pose().state(edition,true).head.yaw,0);});
test('expiry returns to surface and keeps saved checkpoint',()=>{const x=ready(),ref=x.create(2,1);a.ok(x.enter(ref));a.ok(x.step(1,0,0));a.ok(x.tick());a.equal(x.state().dimension,2);a.deepEqual(x.checkpoint(ref).position,[1,0,0]);a.equal(x.pose().state(edition,true),null);a.equal(x.enter(ref),false);receipt(x,'PERMIT','not-applied',1);});
test('move exhaustion holds next operation and recovery remains free',()=>{const x=ready(1);a.ok(x.move(0));const b=x.state();a.equal(x.move(90000),false);receipt(x,'HOLD','held',0);a.equal(x.transfer('studio'),false);receipt(x,'HOLD','held',0);a.deepEqual(x.state(),b);a.equal(x.exit(),false);receipt(x,'PERMIT','not-applied',0);});
test('transfer requires full cost and cannot be evaded by return',()=>{const x=ready(3);a.ok(x.transfer('studio'));receipt(x,'PERMIT','applied',2);a.equal(x.transfer('garden'),false);receipt(x,'HOLD','held',0);a.equal(x.state().surface,'studio');a.equal(x.guard().remaining,1);});
test('active 3D view can exit at zero remaining budget',()=>{const x=ready(4),ref=x.create(2,5);a.ok(x.enter(ref));a.equal(x.guard().remaining,0);a.ok(x.exit());receipt(x,'PERMIT','applied',0);a.equal(x.state().dimension,2);});
test('pause exits active view and denies movement until resumed',()=>{const x=ready(),ref=x.create(2,5);a.ok(x.enter(ref));a.ok(x.step(1,0,0));x.enable(false);a.equal(x.state().dimension,2);a.equal(x.move(0),false);receipt(x,'DENY','refused',0);x.enable(true);a.ok(x.move(0));});
test('reset refusal preserves state and budget; confirmed reset starts closed',()=>{const x=ready();a.ok(x.move(0));const s=x.state(),g=x.guard();for(const v of [false,undefined,'true']){a.equal(x.reset(v),false);a.deepEqual(x.state(),s);a.deepEqual(x.guard(),g);}a.ok(x.reset(true));a.deepEqual(pos(x),[0,0]);a.equal(x.guard().spent,0);a.equal(x.guard().consent,false);a.equal(x.move(0),false);});
test('GEN-008 cue reads do not trigger locomotion or share modeled budget',()=>{const x=ready(),y=awareness.createExercise(edition,'basic');y.enable(true);const s=x.state(),g=x.guard();a.ok(y.read());a.deepEqual(x.state(),s);a.deepEqual(x.guard(),g);const before=y.snapshot();a.ok(x.move(0));a.deepEqual(y.snapshot(),before);});
test('detached source and state snapshots preserve identity and other exercises',()=>{const x=ready(),y=ready(),s=x.state(),src=x.sources();s.identity.id='wrong';src[0].width=500;a.ok(x.move(0));a.equal(x.state().identity.id,'avatar-001');a.notEqual(x.sources()[0].width,500);a.deepEqual(pos(y),[0,0]);a.equal(y.guard().spent,0);});
test('receipt distinguishes permitted but unapplied movement from applied movement',()=>{const x=ready();a.equal(x.move(180000),false);receipt(x,'PERMIT','not-applied',1);a.ok(x.move(0));receipt(x,'PERMIT','applied',1);a.equal(x.guard().spent,2);const r=x.guard().receipt;r.outcome='wrong';a.equal(x.guard().receipt.outcome,'applied');});
const result={edition,scope:'GEN-009 candidate navigation harness using current Terra modules; local synthetic only',groups:outcomes.length,passed:outcomes.filter(x=>x.pass).length,moveCost:c.policy.move.cost,transferCost:c.policy.transfer.cost,frames,headChest:'view-local; neutral on reentry',outcomes};console.log(JSON.stringify(result));if(result.groups!==result.passed)process.exitCode=1;
