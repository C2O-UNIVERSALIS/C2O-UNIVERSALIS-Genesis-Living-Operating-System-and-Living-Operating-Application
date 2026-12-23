/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned synthetic research. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const base=process.argv[2]||__dirname;
const load=n=>require(path.resolve(base,n+'.js'));
const model=load('dimension-model'),interaction=load('dimension-interaction'),avatarApi=load('dimension-avatar'),rig=load('dimension-rig'),orientation=load('dimension-orientation'),point=load('genesis-point');
const edition=model.createDemo().source().edition,other=edition==='private'?'public':'private';
const contract=load('genesis-guard').createContract(edition),{policy,request,fixture,checkRequest}=contract;
const synthetic='synthetic-local-fixture',outcomes=[],comparisons=[];
const state=(av)=>av.state(edition,true);
function test(id,fn){try{const evidence=fn();outcomes.push({id,pass:true,evidence});}catch(e){outcomes.push({id,pass:false,error:e.message});}}
function avatar(){return avatarApi.createAvatar(model,interaction);}
function enabledGate(limit=64){const g=contract.createGate(limit);g.enable(true);return g;}
function world(limit=64,ttl=3){const av=avatar(),v=av.create(2,ttl,edition,true);assert.ok(av.enter(v,edition,true));const gate=enabledGate(limit),c=orientation.controller(av,rig,gate);return {av,v,gate,c};}
function receipt(decision,applied,before,after){return {evidence:synthetic,decision:decision.status,reason:decision.reason,outcome:decision.status==='PERMIT'?(applied?'applied':'not-applied'):(decision.status==='DENY'?'refused':'held'),before,after,charged:before-after};}
// Candidate research adapters only. No runtime edits; local synchronous preflight, not a security boundary.
function perform(g,op,args,action){const before=g.status().remaining,d=g.authorize(op,args);const applied=d.status==='PERMIT'&&action()===true;return receipt(d,applied,before,g.status().remaining);}
function pairCandidate(w,a,b){
 const before=w.gate.status().remaining;
 const p=w.c.state(edition,true);
 if(!p?.preview)return receipt({status:'HOLD',reason:'no-preview'},false,before,before);
 const g=fixture({consent:w.gate.status().consent,budget:w.gate.status().limit});
 for(const delta of [a,b]){const d=checkRequest(request('rotate',[delta]),g);if(d.status!=='PERMIT')return receipt(d,false,before,before);}
 if(before<2*policy.rotate.cost)return receipt({status:'HOLD',reason:'aggregate-budget'},false,before,before);
 const applied=w.c.pair(a,b,edition,true);return receipt(w.gate.status(),applied,before,w.gate.status().remaining);
}
function resetCandidate(w,confirmed){if(confirmed!==true)return false;w.av.exit(edition,true);w.gate.reset();w.av=avatar();w.c=orientation.controller(w.av,rig,w.gate);return true;}
test('GEN-001/opt-in, bounded origin, detached copies',()=>{assert.equal(point.point(false,2),null);assert.equal(point.point(true,-1),null);const a=point.point(true,2);a.coordinates[0]=99;const b=point.point(true,2);assert.deepEqual(b.coordinates,[0,0]);assert.equal(b.intrinsicDimension,0);return {evidence:synthetic,origin:b.identifier};});
test('GR/prohibited purpose denies each declared category',()=>{const purposes=['military','weaponry','harm','destruction','coercion','unauthorized-surveillance','nuclear'];for(const purpose of purposes)assert.equal(checkRequest(request('observe',[1],{purpose}),fixture()).status,'DENY');return {denied:purposes.length};});
test('GR/unknown purpose, evidence, schema and operation hold',()=>{for(const r of [request('observe',[1],{purpose:'unknown'}),request('observe',[1],{evidence:'verified'}),request('unknown',[]),request('observe',[NaN]),{}])assert.equal(checkRequest(r,fixture()).status,'HOLD');});
test('GR/edition, session, source, grant scope deny',()=>{for(const overrides of [{edition:other},{session:'other'},{source:'other'}])assert.equal(checkRequest(request('observe',[1],overrides),fixture()).status,'DENY');assert.equal(checkRequest(request('observe',[1]),fixture({allowed:[]})).status,'DENY');});
test('GR/consent withdrawal and stale grant fail closed',()=>{assert.equal(checkRequest(request('observe',[1]),fixture({consent:false})).status,'DENY');assert.equal(checkRequest(request('observe',[1]),fixture({now:10})).status,'HOLD');const g=contract.createGate();assert.equal(g.authorize('observe',[1]).status,'DENY');assert.equal(g.status().spent,0);g.enable(true);assert.equal(g.authorize('observe',[1]).status,'PERMIT');g.enable(false);assert.equal(g.authorize('observe',[1]).status,'DENY');assert.equal(g.status().spent,1);});
test('GEN-002/representations, manual expiry, lineage and retention',()=>{const m=model.createDemo(),s=m.source(),id=m.create(2,1),view=m.view(id);assert.equal(view.mesh.volume,12);m.tick();assert.equal(m.view(id),null);assert.equal(m.records()[0].status,'expired');assert.equal(view.mesh.volume,12);assert.deepEqual(m.source(),s);assert.ok(m.recreate(id));return {expiredCopyStillExists:true,secureDeletion:false};});
test('GEN-002/model cap preserves source',()=>{const m=model.createDemo(),s=m.source();for(let i=0;i<16;i++)assert.ok(m.create(1,1));assert.equal(m.create(1,1),null);assert.equal(m.records().length,16);assert.deepEqual(m.source(),s);});
test('GEN-003/permission vs actual boundary failure (candidate receipt)',()=>{const w=world(),before=state(w.av);const r=perform(w.gate,'step',[-1,0,0],()=>w.av.step(-1,0,0,edition,true));assert.equal(r.decision,'PERMIT');assert.equal(r.outcome,'not-applied');assert.equal(r.charged,1);assert.deepEqual(state(w.av),before);return r;});
test('GEN-003/successful step and exact debit',()=>{const w=world();const r=perform(w.gate,'step',[1,0,0],()=>w.av.step(1,0,0,edition,true));assert.equal(r.outcome,'applied');assert.equal(r.charged,1);assert.deepEqual(state(w.av).position,[1,0,0]);return r;});
test('GEN-003/checkpoint, expiry, return',()=>{const w=world(64,2);assert.ok(w.av.step(1,0,0,edition,true));assert.ok(w.av.exit(edition,true));assert.ok(w.av.enter(w.v,edition,true));assert.deepEqual(state(w.av).position,[1,0,0]);w.av.tick(edition,true);w.av.tick(edition,true);assert.equal(state(w.av).dimension,2);assert.equal(w.av.enter(w.v,edition,true),false);});
test('GEN-004/surface and edition scope, identity and pose isolation',()=>{const av=avatar(),identity=state(av).identity,v=av.create(1,3,edition,true);assert.ok(av.move(1,0,edition,true));assert.equal(av.state(other,true),null);assert.equal(av.state(edition,true,'studio'),null);assert.ok(av.transfer('studio',edition,true));assert.equal(av.enter(v,edition,true),false);assert.deepEqual(state(av).position,[0,0]);assert.deepEqual(state(av).identity,identity);assert.ok(av.transfer('garden',edition,true));assert.deepEqual(state(av).position,[1,0]);});
test('GEN-004/repeated fixture identity is not authentication',()=>{assert.deepEqual(state(avatar()).identity,state(avatar()).identity);return {uniqueAcrossSessions:false,authenticated:false};});
test('GEN-005/preview cancellation and geometry invariants',()=>{const w=world(),s=w.c.state(edition,true);assert.ok(w.c.begin(edition,true));assert.ok(w.c.turn('chest',90000,edition,true));const p=w.c.state(edition,true);assert.deepEqual(p.identity,s.identity);assert.deepEqual(p.head.center,s.head.center);assert.notDeepEqual(p.chest.vertices,s.chest.vertices);assert.ok(w.c.cancel(edition,true));assert.deepEqual(w.c.state(edition,true),s);});
test('GEN-005/exhausted cancel, neutral, exit remain free',()=>{const w=world(3);assert.ok(w.c.begin(edition,true));assert.ok(w.c.turn('chest',90000,edition,true));assert.equal(w.gate.status().remaining,0);assert.ok(w.c.cancel(edition,true));assert.ok(w.c.neutral(edition,true));assert.equal(w.gate.authorize('exit',[]).status,'PERMIT');assert.ok(w.av.exit(edition,true));assert.equal(w.gate.status().remaining,0);assert.equal(w.c.state(edition,true),null);});
test('GEN-005/pause exits and cannot re-enable without opt-in',()=>{const w=world();assert.ok(w.c.begin(edition,true));w.c.enable(false);assert.equal(state(w.av).dimension,2);assert.equal(w.c.state(edition,true),null);assert.equal(w.gate.authorize('create',[1,1]).status,'DENY');assert.equal(w.gate.authorize('neutral',[]).status,'PERMIT');});
test('GEN-006/directional query bounded and not real perception',()=>{const w=world(),b=w.gate.status().remaining;assert.equal(w.c.perceive([0,0],edition,true),null);assert.equal(w.gate.status().remaining,b);assert.equal(w.c.perceive([1,0],edition,true).withinField,true);assert.equal(w.c.perceive([-1,0],edition,true).withinField,false);assert.equal(w.gate.status().remaining,b-2);w.av.exit(edition,true);assert.equal(w.c.perceive([1,0],edition,true),null);return {evidence:synthetic};});
test('GEN-006/pair invalid argument and paused scope unchanged',()=>{const w=world(10);assert.ok(w.c.begin(edition,true));const s=w.c.state(edition,true),before=w.gate.status().remaining;const r=pairCandidate(w,90000,360001);assert.equal(r.outcome,'held');assert.equal(r.charged,0);assert.deepEqual(w.c.state(edition,true),s);w.gate.enable(false);const q=pairCandidate(w,90000,90000);assert.equal(q.outcome,'refused');assert.equal(q.charged,0);assert.equal(w.gate.status().remaining,before);});
for(const available of [0,1,2,3,4,5,6]){
 test('GEN-006/paired preflight remaining '+available,()=>{
  const results={};for(const arm of ['baseline','candidate']){
   const w=world(available+1);assert.ok(w.c.begin(edition,true));const before=w.gate.status().remaining,s=w.c.state(edition,true);
   const r=arm==='baseline'?(()=>{const applied=w.c.pair(90000,180000,edition,true);return receipt(w.gate.status(),applied,before,w.gate.status().remaining);})():pairCandidate(w,90000,180000);
   const after=w.c.state(edition,true);assert.equal(r.outcome,available>=4?'applied':'held');
   if(available<4)assert.deepEqual(after,s);else{assert.equal(after.angleTicks,90000);assert.equal(after.head.yaw,180000);assert.deepEqual(after.identity,s.identity);assert.deepEqual(after.root,s.root);}
   results[arm]={...r,poseUnchanged:JSON.stringify(after)===JSON.stringify(s),meetsNoChargeOnRejectedPair:available>=4?r.charged===4:r.charged===0};
  }assert.ok(results.candidate.meetsNoChargeOnRejectedPair);
  assert.equal(results.baseline.meetsNoChargeOnRejectedPair,available!==2&&available!==3);
  comparisons.push({available,...results});return results;
 });
}
test('candidate reset declines without state change and confirms clear',()=>{const w=world(),s=state(w.av),b=w.gate.status().remaining;assert.ok(w.c.begin(edition,true));const pose=w.c.state(edition,true);assert.equal(resetCandidate(w,false),false);assert.deepEqual(state(w.av),s);assert.deepEqual(w.c.state(edition,true),pose);assert.equal(w.gate.status().remaining,b-1);assert.equal(resetCandidate(w,true),true);assert.equal(state(w.av).dimension,2);assert.equal(w.av.panel().model.records().length,0);assert.equal(w.gate.status().remaining,64);});
test('candidate receipt does not include raw fixture identifiers, arguments or history',()=>{const g=enabledGate();const r=perform(g,'observe',[2],()=>true);assert.deepEqual(Object.keys(r).sort(),['after','before','charged','decision','evidence','outcome','reason']);assert.equal(r.evidence,synthetic);return r;});
test('candidate denied/held receipt cannot invoke operation',()=>{const g=contract.createGate();let called=0;const a=perform(g,'observe',[2],()=>{called++;return true;});g.enable(true);const b=perform(g,'observe',[-1],()=>{called++;return true;});assert.equal(called,0);assert.equal(a.outcome,'refused');assert.equal(b.outcome,'held');assert.equal(a.charged+b.charged,0);return {a,b};});
const result={edition,scope:'synthetic local model and candidate adapters; no runtime changes',groups:outcomes.length,passed:outcomes.filter(x=>x.pass).length,outcomes,comparisons,baselineRejectedPairChargeFailures:comparisons.filter(x=>!x.baseline.meetsNoChargeOnRejectedPair).length,candidateRejectedPairChargeFailures:comparisons.filter(x=>!x.candidate.meetsNoChargeOnRejectedPair).length};
console.log(JSON.stringify(result,null,2));if(result.passed!==result.groups)process.exitCode=1;
