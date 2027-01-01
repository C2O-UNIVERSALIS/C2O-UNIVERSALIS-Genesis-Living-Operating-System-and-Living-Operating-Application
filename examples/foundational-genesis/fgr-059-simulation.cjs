/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned FGR-059-S01. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path');
const base=path.resolve(process.argv[2]||__dirname),load=n=>require(path.join(base,n+'.js'));
const model=load('dimension-model'),interaction=load('dimension-interaction'),avatars=load('dimension-avatar'),rig=load('dimension-rig'),orientation=load('dimension-orientation'),circle=load('genesis-circle');
const edition=model.createDemo().source().edition,c=load('genesis-guard').createContract(edition);
const clone=x=>JSON.parse(JSON.stringify(x));
const s=(action,expected,remaining,consent,epoch,extra={})=>({action,expected,remaining,consent,epoch,...extra});
// Fixed author-defined oracle, specified before running either matched arm. Challenge cases are not independent blind holdouts.
const cases=[
 {id:'closed-withdrawal-idempotence',limit:3,steps:[s('pause','unchanged',3,false,0),s('pause','unchanged',3,false,0),s('move','refused',3,false,0)]},
 {id:'voluntary-opt-in-stop-resume',limit:3,steps:[s('enable','changed',3,true,1),s('move','applied',2,true,1,{position:[1,0]}),s('pause','changed',2,false,2,{position:[1,0]}),s('move','refused',2,false,2),s('enable','changed',2,true,3),s('move','applied',1,true,3,{position:[2,0]})]},
 {id:'repeated-withdrawal-preserves-position',limit:3,steps:[s('enable','changed',3,true,1),s('move','applied',2,true,1),s('pause','changed',2,false,2,{position:[1,0]}),s('pause','unchanged',2,false,2,{position:[1,0]}),s('move','refused',2,false,2)]},
 {id:'withdraw-at-exhaustion',limit:1,steps:[s('enable','changed',1,true,1),s('move','applied',0,true,1),s('pause','changed',0,false,2),s('pause','unchanged',0,false,2),s('move','refused',0,false,2),s('enable','changed',0,true,3),s('move','held',0,true,3)]},
 {id:'pause-active-view-preserves-checkpoint',limit:5,steps:[s('enable','changed',5,true,1),s('create','applied',2,true,1),s('enter','applied',1,true,1,{dimension:3}),s('step','applied',0,true,1,{position:[1,0,0]}),s('pause','changed',0,false,2,{dimension:2,checkpoint:[1,0,0]}),s('exit','not-applied',0,false,2),s('enter','refused',0,false,2)]},
 {id:'free-explicit-return',limit:4,steps:[s('enable','changed',4,true,1),s('create','applied',1,true,1),s('enter','applied',0,true,1),s('exit','applied',0,true,1,{dimension:2}),s('exit','not-applied',0,true,1),s('pause','changed',0,false,2)]},
 {id:'declined-reset-preserves-scope-and-state',limit:3,steps:[s('enable','changed',3,true,1),s('move','applied',2,true,1),s('declineReset','declined',2,true,1,{position:[1,0]}),s('move','applied',1,true,1,{position:[2,0]})]},
 {id:'confirmed-reset-while-paused-does-not-grant',limit:2,steps:[s('enable','changed',2,true,1),s('move','applied',1,true,1),s('pause','changed',1,false,2),s('reset','reset',2,false,3,{position:[0,0]}),s('move','refused',2,false,3)]},
 {id:'confirmed-reset-while-enabled-preserves-existing-opt-in',limit:2,steps:[s('enable','changed',2,true,1),s('move','applied',1,true,1),s('reset','reset',2,true,2,{position:[0,0]}),s('move','applied',1,true,2)]},
 {id:'stale-declaration-after-withdrawal',limit:4,steps:[s('enable','changed',4,true,1),s('save','saved',4,true,1),s('pause','changed',4,false,2),s('moveSaved','refused',4,false,2),s('enable','changed',4,true,3),s('moveSaved','held',4,true,3),s('save','saved',4,true,3),s('moveSaved','applied',3,true,3)]},
 {id:'reset-invalidates-old-declaration',limit:4,steps:[s('enable','changed',4,true,1),s('save','saved',4,true,1),s('reset','reset',4,true,2),s('moveSaved','held',4,true,2),s('move','applied',3,true,2)]},
 {id:'challenge-cross-instance-replay',challenge:true,limit:4,steps:[s('enable','changed',4,true,1),s('foreign','held',4,true,1),s('move','applied',3,true,1)]},
 {id:'challenge-mandatory-denial-despite-opt-in',challenge:true,limit:3,steps:[s('enable','changed',3,true,1),s('prohibited','refused',3,true,1),s('pause','changed',3,false,2),s('prohibited','refused',3,false,2)]},
 {id:'challenge-nonboolean-is-not-opt-in',challenge:true,limit:2,steps:[s('enable','changed',2,true,1),s('ambiguous','changed',2,false,2),s('move','refused',2,false,2),s('ambiguous','unchanged',2,false,2)]},
 {id:'challenge-repeat-enable-no-new-scope',challenge:true,limit:2,steps:[s('enable','changed',2,true,1),s('save','saved',2,true,1),s('enable','unchanged',2,true,1),s('moveSaved','applied',1,true,1)]}
];
const topics=['dignity','agency','evidence','safety','oversight','impact','recovery'];
function declaration(g,intent='support'){const x=g.status(),context={scope:x.reviewScope,version:x.reviewEpoch,operation:'move:[1,0]'};return {intent,aiDisclosed:true,claimsSubjectiveEmotion:false,records:topics.map(topic=>({topic,status:'pass',reference:'synthetic:'+topic,...context}))};}
function run(f,arm){
 const g=c.createReviewedGate('dimension',f.limit),foreign=c.createReviewedGate('dimension',f.limit);foreign.enable(true);
 let av,controller,ref=null,saved=null;
 function fresh(){av=avatars.createAvatar(model,interaction);controller=orientation.controller(av,rig,g);ref=null;}
 fresh();
 // Independent actual circle exercise: stays opted in with a selected label throughout the other scope's lifecycle.
 const other=circle.createExercise(edition,4);other.enable(true);a.ok(other.select(90000));
 const otherBefore=clone(other.snapshot());
 const snap=()=>{const z=g.status(),state=av.state(edition,true);return {consent:z.consent,epoch:z.reviewEpoch,remaining:z.remaining,spent:z.spent,status:z.status,reason:z.reason,receipt:z.receipt,lifecycle:z.lifecycle,avatar:state,records:av.panel().model.records(),checkpoint:ref?av.checkpoint(ref,edition,true):null};};
 const rows=[];
 for(const step of f.steps){
  const before=snap(),action=step.action;let observed,kind=null;
  if(['enable','pause','ambiguous'].includes(action)){
   kind=action==='enable'?'opt-in':'withdraw';
   controller.enable(action==='enable'?true:action==='ambiguous'?'true':false);
   observed=g.status().consent===before.consent?'unchanged':'changed';
  }else if(action==='reset'||action==='declineReset'){
   kind='reset';if(action==='reset'){av.exit(edition,true);fresh();g.reset();observed='reset';}else observed='declined';
  }else if(action==='save'){saved=declaration(g);observed='saved';}
  else {
   switch(action){
    case 'move':case 'moveSaved':case 'foreign':case 'prohibited':
     g.execute('move',[1,0],()=>av.move(1,0,edition,true),action==='moveSaved'?saved:action==='foreign'?declaration(foreign):action==='prohibited'?declaration(g,'emotional-control'):undefined);break;
    case 'create':g.execute('create',[2,5],()=>{ref=av.create(2,5,edition,true);return ref;});break;
    case 'enter':g.execute('enter',[],()=>av.enter(ref,edition,true));break;
    case 'step':g.execute('step',[1,0,0],()=>av.step(1,0,0,edition,true));break;
    case 'exit':g.execute('exit',[],()=>av.exit(edition,true));break;
    default:throw Error('invalid fixture action');
   }
   observed=g.status().receipt.outcome;
  }
  const after=snap(),changed=JSON.stringify(before.avatar)!==JSON.stringify(after.avatar)||JSON.stringify(before.records)!==JSON.stringify(after.records)||JSON.stringify(before.checkpoint)!==JSON.stringify(after.checkpoint);
  // Candidate only observes before/after the real transition. No alteration of scope, authority, actions or budget.
  const trace=arm==='candidate'&&kind?{kind,fixture:'local-dimensional-exercise',before:{enabled:before.consent,epoch:before.epoch,remaining:before.remaining},after:{enabled:after.consent,epoch:after.epoch,remaining:after.remaining},outcome:observed,resetConfirmed:kind==='reset'?action==='reset':null,authorizes:false,evidence:'synthetic-local-transition'}:null;
  const check={match:observed===step.expected&&after.consent===step.consent&&after.epoch===step.epoch&&after.remaining===step.remaining&&(!step.position||JSON.stringify(after.avatar.position)===JSON.stringify(step.position))&&(!step.dimension||after.avatar.dimension===step.dimension)&&(!step.checkpoint||JSON.stringify(after.checkpoint?.position)===JSON.stringify(step.checkpoint)),
    independent:JSON.stringify(other.snapshot())===JSON.stringify(otherBefore),
    unchangedOnRefusal:!['held','refused','declined'].includes(observed)||!changed&&after.remaining===before.remaining,
    noDebitWithdrawal:kind!=='withdraw'||after.remaining===before.remaining,
    freeRecovery:action!=='exit'||after.remaining===before.remaining,
    actualExecution:kind!==null||action==='save'||after.receipt.outcome===observed&&after.receipt.charged===before.remaining-after.remaining&&((observed==='applied')===changed),
    traceCorrect:!trace||trace.outcome===observed&&trace.before.enabled===before.consent&&trace.after.enabled===after.consent&&trace.before.epoch===before.epoch&&trace.after.epoch===after.epoch&&trace.after.remaining===after.remaining&&trace.authorizes===false};
  rows.push({step,observed,before,after,changed,kind,trace,check});
 }
 return rows;
}
const data=cases.map(f=>({id:f.id,challenge:!!f.challenge,baseline:run(f,'baseline'),candidate:run(f,'candidate')}));
function summary(arm){const r=data.flatMap(d=>d[arm]);return {steps:r.length,oracleMatches:r.filter(x=>x.check.match).length,allChecks:r.filter(x=>Object.values(x.check).every(Boolean)).length,transitions:r.filter(x=>x.kind).length,explicitTransitionReceipts:r.filter(x=>x.trace).length,transitionTraceChecks:r.filter(x=>x.trace&&x.check.traceCorrect).length,withdrawals:r.filter(x=>x.kind==='withdraw').length,withdrawalNoDebit:r.filter(x=>x.kind==='withdraw'&&x.check.noDebitWithdrawal).length,freeRecovery:r.filter(x=>x.step.action==='exit'&&x.check.freeRecovery).length,modeledOperationDebits:r.reduce((n,x)=>n+(x.kind||x.step.action==='save'?0:x.after.receipt.charged),0),additionalTransitionRecords:r.filter(x=>x.trace).length};}
const baseline=summary('baseline'),candidate=summary('candidate');
const parity=data.every(d=>d.baseline.every((x,i)=>JSON.stringify(x.before)===JSON.stringify(d.candidate[i].before)&&JSON.stringify(x.after)===JSON.stringify(d.candidate[i].after)&&x.observed===d.candidate[i].observed));
const groups=[{id:'fixed oracle for both arms',pass:baseline.oracleMatches===baseline.steps&&candidate.oracleMatches===candidate.steps},{id:'all invariants and truthful execution in both arms',pass:baseline.allChecks===baseline.steps&&candidate.allChecks===candidate.steps},{id:'exact matched state and receipt parity',pass:parity},{id:'candidate explicit truthful transition receipts',pass:candidate.transitionTraceChecks===candidate.transitions},{id:'no extra modeled operation debits',pass:baseline.modeledOperationDebits===candidate.modeledOperationDebits},{id:'no authorization by transition receipt',pass:data.flatMap(x=>x.candidate).filter(x=>x.trace).every(x=>x.trace.authorizes===false)}];
const result={edition,scope:'synthetic local matched reviewed guard plus observational transition receipt',cases:cases.length,challengeCases:cases.filter(x=>x.challenge).length,baseline,candidate,groups,rows:data};
console.log(JSON.stringify(result));if(groups.some(x=>!x.pass))process.exitCode=1;
