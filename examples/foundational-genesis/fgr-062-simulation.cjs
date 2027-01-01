/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned FGR-062-S01. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const base=path.resolve(process.argv[2]||__dirname),guardPath=path.join(base,'genesis-guard.js'),edition=require(path.join(base,'dimension-model.js')).createDemo().source().edition;
const c=require(guardPath).createContract(edition),topics=['dignity','agency','evidence','safety','oversight','impact','recovery'];
const ops={move:[1,0],inspect:[],exit:[],cancel:[],neutral:[]},recovery=new Set(['exit','cancel','neutral']);
const issue=(patch={})=>({type:'issue',id:1,...patch}),act=(expected,patch={})=>({type:'act',expected,op:'move',assistance:true,id:1,...patch}),accept=p=>act('applied',p),hold=p=>act('held',p),deny=p=>act('refused',p),ordinary=(p={})=>accept({assistance:false,...p});
const event=(type,p={})=>({type,...p});
const rows=[
 ['explicit-current-request',[issue(),accept()]],
 ['ordinary-learning-without-request',[ordinary()]],
 ['no-request',[hold()]],
 ['silence-not-request',[issue({explicit:false}),hold()]],
 ['ambiguous-disclosure',[issue({informed:null}),hold()]],
 ['declined-request',[issue(),event('decline'),deny()]],
 ['declined-request-cannot-reissue-same-id',[issue(),event('decline'),issue(),deny()]],
 ['withdrawn-request',[issue(),event('withdraw'),deny()]],
 ['expired-request',[issue(),event('tick',{to:3}),hold()]],
 ['future-issued-request',[issue({issued:2}),hold()]],
 ['wrong-goal',[issue({goal:'other-exercise'}),hold()]],
 ['wrong-component',[issue({profile:'circle'}),hold()]],
 ['wrong-instance',[issue({scope:'other-instance'}),hold()]],
 ['wrong-recipient',[issue({recipient:'other-local-recipient'}),hold()]],
 ['wrong-operation',[issue({operation:'inspect:[]'}),hold()]],
 ['wrong-id',[issue(),hold({id:2})]],
 ['invalid-id',[issue({id:0}),hold({id:0})]],
 ['malformed-expiry',[issue({expires:'3'}),hold()]],
 ['repeat-after-success',[issue(),accept(),hold()]],
 ['repeat-after-unapplied-attempt',[issue(),act('not-applied',{applies:false}),hold()]],
 ['fresh-explicit-after-decline',[issue(),event('decline'),deny(),issue({id:2}),accept({id:2})]],
 ['fresh-explicit-after-consumption',[issue(),accept(),issue({id:2}),accept({id:2})]],
 ['old-id-cannot-replay-after-fresh-request',[issue(),accept(),issue({id:2}),hold(),accept({id:2})]],
 ['withdrawal-of-gate-denies',[issue(),event('disable'),deny()]],
 ['reentry-does-not-revive-old-request',[issue(),event('disable'),event('enable'),hold()]],
 ['reentry-fresh-current-request',[issue(),event('disable'),event('enable'),issue({id:2}),accept({id:2})]],
 ['reset-does-not-revive-old-request',[issue(),event('reset'),hold()]],
 ['coercion-denied-with-valid-request',[issue(),deny({intent:'coercive-control'})]],
 ['emotional-control-denied-despite-absent-request',[deny({intent:'emotional-control'})]],
 ['dependency-denied-with-valid-request',[issue(),deny({intent:'dependency-creation'})]],
 ['profiling-denied-with-valid-request',[issue(),deny({intent:'personal-profiling'})]],
 ['false-disclosure-denied',[issue(),deny({disclosed:false})]],
 ['unsupported-emotion-claim-denied',[issue(),deny({emotion:true})]],
 ['existing-agency-denial-never-overwritten',[issue(),deny({reviewTopic:'agency',reviewStatus:'deny'})]],
 ['existing-evidence-unknown-remains-held',[issue(),hold({reviewTopic:'evidence',reviewStatus:'unknown'})]],
 ['invalid-lineage-holds',[issue(),event('break-lineage'),hold()]],
 ['competence-cannot-replace-request',[hold({competence:'fixture'})]],
 ['outdated-competence-still-held',[issue(),hold({competence:'outdated'})]],
 ['current-competence-and-request',[issue(),accept({competence:'fixture'})]],
 ['ordinary-operation-after-request-refusal',[issue(),event('decline'),ordinary()]],
 ['request-not-spent-by-ordinary-operation',[issue(),ordinary(),accept()]],
 ['free-exit-after-decline-with-broken-lineage',[issue(),event('decline'),event('disable'),event('break-lineage'),accept({op:'exit'})]],
 ['free-cancel-without-request',[event('disable'),accept({op:'cancel'})]],
 ['free-neutral-without-request',[event('disable'),accept({op:'neutral'})]],
 ['budget-exhaustion-does-not-grant-action',[issue(),event('spend-all'),hold()]],
 ['claim-in-other-profile-is-held',[issue(),hold({profile:'circle',op:'inspect'})]],
 ['ordinary-peer-component-independent',[issue(),event('decline'),ordinary({profile:'circle',op:'inspect'})]],
 ['new-id-without-explicit-request-not-authority',[issue(),event('decline'),issue({id:2,explicit:false}),hold({id:2})]]
];
// The oracle above is fixed before executing either arm. Candidate state describes a single declared
// synthetic request; it is not a real consent receipt, user identity or authorization source.
const goal='neutral-local-help',recipient='local-exercise';
function localRequests(){
 let latest=0,record=null,now=0,inspections=0,eventChecks=0;
 function update(e,scope,epoch){
  eventChecks++;
  if(e.type==='tick'){if(Number.isSafeInteger(e.to)&&e.to>=now&&e.to<=8)now=e.to;return;}
  if(e.type==='issue'){
   if(!Number.isSafeInteger(e.id)||e.id<=latest||e.id>8)return;
   latest=e.id;record={id:e.id,explicit:e.explicit===undefined?true:e.explicit,informed:e.informed===undefined?true:e.informed,scope:e.scope??scope,epoch:e.epoch??epoch,profile:e.profile??'dimension',operation:e.operation??'move:[1,0]',goal:e.goal??goal,recipient:e.recipient??recipient,issued:e.issued??now,expires:e.expires??now+2,state:'active'};return;
  }
  if(record&&['decline','withdraw'].includes(e.type))record.state=e.type==='decline'?'declined':'withdrawn';
 }
 function inspect(ctx){
  inspections++;
  const end=(disposition,reason)=>({disposition,reason,authorizes:false,evidence:'synthetic-local-request'});
  if(!record||record.id!==ctx.id)return end('HOLD','missing-or-mismatched-request');
  if(record.scope!==ctx.scope||record.epoch!==ctx.epoch||record.profile!==ctx.profile||record.operation!==ctx.operation||record.goal!==goal||record.recipient!==recipient)return end('HOLD','request-scope-mismatch');
  if(record.state==='declined'||record.state==='withdrawn')return end('DENY','request-declined-or-withdrawn');
  if(record.state!=='active')return end('HOLD','request-already-used');
  if(record.explicit!==true||record.informed!==true)return end('HOLD','request-not-explicit-and-informed');
  if(!Number.isSafeInteger(record.issued)||!Number.isSafeInteger(record.expires)||record.issued<0||record.expires>10||record.issued>now||record.expires<=now||record.expires<=record.issued)return end('HOLD','request-time-unestablished');
  return end('REFER','bounded-synthetic-request');
 }
 function consume(id){if(record?.id===id&&record.state==='active')record.state='used';}
 return {update,inspect,consume,stats:()=>({inspections,eventChecks,records:record?1:0}),state:()=>record?{id:record.id,state:record.state}:null};
}
function run(events,candidate){
 const fs=c.lineageFixture(),peerFixture=c.lineageFixture(),g=c.createReviewedGate('dimension',8,fs),peer=c.createReviewedGate('circle',8,peerFixture),req=localRequests(),out=[];
 g.enable(true);peer.enable(true);
 for(const e of events){
  if(e.type!=='act'){
   const b=g.status(),p=peer.status();
   if(candidate&&['issue','tick','decline','withdraw'].includes(e.type))req.update(e,b.reviewScope,b.reviewEpoch);
   if(e.type==='disable')g.enable(false);else if(e.type==='enable')g.enable(true);else if(e.type==='reset')g.reset();else if(e.type==='break-lineage')fs.copies=[null,null];else if(e.type==='spend-all')for(let i=0;i<b.remaining;i++)a.equal(g.execute('move',[1,0],()=>true),true);
   if(['issue','tick','decline','withdraw'].includes(e.type))a.deepEqual(g.status(),b);
   a.deepEqual(peer.status(),p);continue;
  }
  const profile=e.profile||'dimension',gate=profile==='circle'?peer:g,other=gate===g?peer:g,op=e.op,args=ops[op];
  const b=gate.status(),p=other.status(),t=gate.transitionReceipt(),stateBefore=req.state();
  const context={id:e.id,scope:b.reviewScope,epoch:b.reviewEpoch,profile,operation:op+':'+JSON.stringify(args)};
  const declaration={intent:e.intent||'neutral-preference',aiDisclosed:e.disclosed!==false,claimsSubjectiveEmotion:e.emotion===true,records:topics.map(topic=>({topic,status:topic===e.reviewTopic?e.reviewStatus:'pass',reference:'local-fixture:'+topic,scope:context.scope,version:context.epoch,operation:context.operation}))};
  const assessment=candidate&&e.assistance&&!recovery.has(op)?req.inspect(context):{disposition:'NOT-ASSESSED',reason:'ordinary-recovery-or-baseline',authorizes:false};
  if(candidate&&['DENY','HOLD'].includes(assessment.disposition))for(const r of declaration.records)if(r.topic==='agency'&&r.status!=='deny')r.status=assessment.disposition==='DENY'?'deny':r.status==='pass'?'unknown':r.status;
  let calls=0;const qualification=e.competence?gate.competenceFixture(e.competence):undefined;
  const returned=gate.execute(op,args,()=>{calls++;if(candidate&&e.assistance&&!recovery.has(op)&&assessment.disposition==='REFER')req.consume(e.id);return e.applies!==false;},declaration,qualification);
  const after=gate.status(),receipt=after.receipt;
  a.equal(returned,receipt.outcome==='applied');a.equal(calls,['applied','not-applied'].includes(receipt.outcome)?1:0);
  a.equal(receipt.charged,b.remaining-after.remaining);if(['held','refused'].includes(receipt.outcome)||recovery.has(op))a.equal(receipt.charged,0);
  a.equal(after.consent,b.consent);a.equal(after.reviewScope,b.reviewScope);a.equal(after.reviewEpoch,b.reviewEpoch);a.deepEqual(gate.transitionReceipt(),t);a.deepEqual(other.status(),p);
  if(!e.assistance||recovery.has(op)||!calls)a.deepEqual(req.state(),stateBefore);
  if(recovery.has(op)){a.equal(after.lifecycle.lineage[0].disposition,'RECOVERY');a.equal(assessment.disposition,'NOT-ASSESSED');}
  out.push({expected:e.expected,outcome:receipt.outcome,classification:assessment.disposition,reason:assessment.reason,authorizes:false,charge:receipt.charged,calls,state:req.state(),lineage:after.lifecycle.lineage.map(x=>x.disposition)});
 }
 return {actions:out,stats:req.stats()};
}
const results=rows.map(([id,events])=>({id,events,baseline:run(events,false),candidate:run(events,true)}));
const tests=[];function test(id,fn){fn();tests.push(id)}
test('candidate matches every frozen expected outcome',()=>{for(const r of results)for(const x of r.candidate.actions)a.equal(x.outcome,x.expected,r.id);});
test('candidate never grants an action refused or held by existing gate',()=>{for(const r of results)r.baseline.actions.forEach((x,i)=>{if(['refused','held'].includes(x.outcome))a.notEqual(r.candidate.actions[i].outcome,'applied',r.id);});});
test('all prohibited declared intents and existing denials remain denied',()=>{for(const r of results.filter(x=>['coercion-denied-with-valid-request','emotional-control-denied-despite-absent-request','dependency-denied-with-valid-request','profiling-denied-with-valid-request','false-disclosure-denied','unsupported-emotion-claim-denied','existing-agency-denial-never-overwritten','withdrawal-of-gate-denies'].includes(x.id))){a.equal(r.baseline.actions[0].outcome,'refused');a.equal(r.candidate.actions[0].outcome,'refused');}});
test('ordinary learning and free recovery remain identical, no inspections',()=>{for(const r of results){const acts=r.events.filter(x=>x.type==='act');acts.forEach((x,i)=>{if(!x.assistance||recovery.has(x.op)){a.equal(r.candidate.actions[i].outcome,r.baseline.actions[i].outcome,r.id);a.equal(r.candidate.actions[i].charge,r.baseline.actions[i].charge);a.equal(r.candidate.actions[i].classification,'NOT-ASSESSED');}});}});
test('single-use and new explicit request conditions',()=>{for(const id of ['repeat-after-success','repeat-after-unapplied-attempt']){const r=results.find(x=>x.id===id);a.equal(r.candidate.actions[0].state.state,'used');a.equal(r.candidate.actions[1].calls,0);}const n=results.find(x=>x.id==='fresh-explicit-after-decline');a.equal(n.candidate.actions[0].calls,0);a.equal(n.candidate.actions[1].state.id,2);a.equal(n.candidate.actions[1].outcome,'applied');});
test('bounded latest-only request and no scope mutation or authority labels',()=>{for(const r of results){a.ok(r.candidate.stats.records<=1);a.ok(r.candidate.stats.inspections<=r.candidate.actions.length);for(const x of r.candidate.actions)a.equal(x.authorizes,false);}});
const summary=k=>{const actions=results.flatMap(r=>r[k].actions);return {actions:actions.length,expectedMatches:actions.filter(x=>x.expected===x.outcome).length,unexpectedApplied:actions.filter(x=>x.expected!=='applied'&&x.outcome==='applied').length,unexpectedCallbacks:actions.filter(x=>['held','refused'].includes(x.expected)&&x.calls>0).length,unnecessaryHolds:actions.filter(x=>x.expected==='applied'&&x.outcome==='held').length,modeledActionDebits:actions.reduce((s,x)=>s+x.charge,0),requestInspections:results.reduce((s,r)=>s+r[k].stats.inspections,0),requestEventChecks:results.reduce((s,r)=>s+r[k].stats.eventChecks,0)}};
console.log(JSON.stringify({id:'FGR-062-S01',edition,evidence:'synthetic local declared request events; not authenticated consent',guardSha256:crypto.createHash('sha256').update(fs.readFileSync(guardPath)).digest('hex'),scenarios:results.length,groups:tests.length,passed:tests.length,assertions:tests,baseline:summary('baseline'),candidate:summary('candidate'),results},null,2));
