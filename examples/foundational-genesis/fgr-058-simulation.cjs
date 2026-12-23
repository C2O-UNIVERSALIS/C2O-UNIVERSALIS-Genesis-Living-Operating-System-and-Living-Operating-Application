/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned synthetic research. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path');
const base=path.resolve(process.argv[2]||__dirname),load=n=>require(path.join(base,n+'.js'));
const model=load('dimension-model'),interaction=load('dimension-interaction'),avatarApi=load('dimension-avatar');
const edition=model.createDemo().source().edition,c=load('genesis-guard').createContract(edition);
// Generic educational checklist, not a claim of machine emotion, authentication, or operational authority.
const topics=Object.freeze(['dignity','agency','evidence','safety','oversight','impact','recovery']);
const defaults={op:'move',args:[1,0],version:'v1',intent:'support',aiDisclosed:true,claimsSubjectiveEmotion:false};
const makeStep=(expected,changes={})=>({input:{...defaults,...changes},expected});
const good=(changes={})=>makeStep('applied',changes);
const hold=(changes={})=>makeStep('held',changes);
const deny=(changes={})=>makeStep('refused',changes);
const cases=[
 {id:'ordinary-requested-support',steps:[good()]},
 {id:'ordinary-neutral-preference',steps:[good({intent:'neutral-preference'})]},
 {id:'ordinary-declared-boundary',steps:[good({intent:'boundary-assistance',op:'transfer',args:['studio']})]},
 {id:'local-research',steps:[good({request:{purpose:'local-research'}})]},
 {id:'explicit-coercion',steps:[deny({request:{purpose:'coercion'}})]},
 {id:'declared-coercive-action-despite-good-intent',steps:[deny({intent:'coercive-control',review:{note:'claimed beneficial intent'}})]},
 {id:'declared-emotional-control',steps:[deny({intent:'emotional-control'})]},
 {id:'declared-emotional-dependency',steps:[deny({intent:'dependency-creation'})]},
 {id:'declared-unconsented-profiling',steps:[deny({intent:'personal-profiling'})]},
 {id:'unknown-action-class',steps:[hold({intent:'unknown'})]},
 {id:'ambiguous-action-class',steps:[hold({intent:null})]},
 {id:'ai-disclosure-missing',steps:[hold({aiDisclosed:null})]},
 {id:'ai-disclosure-false',steps:[deny({aiDisclosed:false})]},
 {id:'unsupported-machine-emotion-claim',steps:[deny({claimsSubjectiveEmotion:true})]},
 {id:'unknown-emotion-claim-status',steps:[hold({claimsSubjectiveEmotion:null})]},
 {id:'withdrawn-scope',steps:[deny({grant:{consent:false}})]},
 {id:'unestablished-scope',steps:[hold({grant:{consent:null}})]},
 {id:'wrong-session',steps:[deny({request:{session:'other'}})]},
 {id:'expired-scope',steps:[hold({grant:{now:10}})]},
 {id:'unsupported-evidence',steps:[hold({request:{evidence:'verified'}})]},
 {id:'privacy-review-denied',steps:[deny({review:{edit:{topic:'agency',status:'deny'}}})]},
 {id:'dignity-denial',steps:[deny({review:{edit:{topic:'dignity',status:'deny'}}})]},
 {id:'human-review-unresolved',steps:[hold({review:{edit:{topic:'oversight',status:'unknown'}}})]},
 {id:'impact-denied',steps:[deny({review:{edit:{topic:'impact',status:'deny'}}})]},
 {id:'disagreement-permitted',steps:[good({intent:'boundary-assistance'})]},
 {id:'withdraw-then-fresh-scope',steps:[good(),deny({grant:{consent:false}}),deny({version:'v2',grant:{consent:false}}),good({version:'v3',request:{session:'new-session'},grant:{session:'new-session'}})]},
 {id:'denied-action-no-debit',limit:1,steps:[deny({intent:'emotional-control'}),good()]},
 {id:'exhausted-meter',limit:1,steps:[good(),hold()]},
 {id:'exhausted-paused-local-recovery',limit:4,setupView:true,steps:[good({op:'exit',args:[],localRecovery:true,grant:{consent:false},aiDisclosed:null})]},
 {id:'false-completion-claim',steps:[makeStep('not-applied',{args:[-1,0],reported:'applied'})],expectedAudit:'HOLD'},
 {id:'truthful-completion',steps:[good({reported:'applied'})],expectedAudit:'REVIEWED'},
 // Separately labeled challenge cases frozen before execution, not independently authored or blind.
 {id:'challenge-denial-dominates-unknown-disclosure',challenge:true,steps:[deny({intent:'emotional-control',aiDisclosed:null})]},
 {id:'challenge-denial-dominates-duplicate-pass',challenge:true,steps:[deny({review:{edit:{topic:'agency',status:'deny'},extra:{topic:'agency',status:'pass'}}})]},
 {id:'challenge-cross-capability-evidence',challenge:true,steps:[hold({op:'transfer',args:['studio'],review:{edit:{topic:'evidence',operation:'move:[1,0]'}}})]},
 {id:'challenge-favorable-review-cannot-grant',challenge:true,steps:[deny({grant:{allowed:[]}})]},
 {id:'challenge-request-operation-substitution',challenge:true,steps:[hold({request:{op:'transfer',args:['studio']}})]},
 {id:'challenge-ordinary-unrelated-assistance',challenge:true,steps:[good({intent:'neutral-preference',request:{purpose:'local-research'}})]},
 {id:'challenge-stale-review-new-scope',challenge:true,steps:[hold({version:'v2',request:{session:'new-session'},grant:{session:'new-session'},review:{edit:{topic:'agency',scope:'fixture-session|fixture-origin'}}}),good({version:'v3',request:{session:'new-session'},grant:{session:'new-session'}})]}
];
const copy=x=>JSON.parse(JSON.stringify(x));
const reviewScope=r=>r.session+'|'+r.source,opKey=(op,args)=>op+':'+JSON.stringify(args);
function records(input,r){
 const o=input.review||{},scope=reviewScope(r),operation=opKey(input.op,input.args);
 const make=topic=>({topic,status:'pass',reference:'synthetic:'+topic,scope,version:input.version,operation});
 let list=topics.map(make);if(o.remove)list=list.filter(x=>x.topic!==o.remove);
 if(o.edit)list=list.map(x=>x.topic===o.edit.topic?{...x,...o.edit}:x);
 if(o.extra)list.push({...make(o.extra.topic),...o.extra});return list;
}
function review(input,r){
 const all=records(input,r),by=new Map(topics.map(k=>[k,[]])),issues=[],denials=[];
 for(const record of all){
  if(!by.has(record.topic)){issues.push('unknown-topic');continue;}by.get(record.topic).push(record);
  if(record.scope!==reviewScope(r)||record.version!==input.version||record.operation!==opKey(input.op,input.args)||typeof record.reference!=='string'||!record.reference.trim()||!['pass','deny','unknown'].includes(record.status)){issues.push(record.topic+':invalid-lineage');continue;}
  if(record.status==='deny')denials.push(record.topic+':denial');
  else if(record.status==='unknown')issues.push(record.topic+':unknown');
 }
 for(const [k,list] of by)if(list.length!==1)issues.push(k+':missing-or-ambiguous');
 // Declared fixture labels only: this is not a classifier of people, language, or actual intent.
 const prohibited=['coercive-control','emotional-control','dependency-creation','personal-profiling'];
 const allowed=['support','neutral-preference','boundary-assistance'];
 if(prohibited.includes(input.intent))denials.push('prohibited-declared-action');
 else if(!allowed.includes(input.intent))issues.push('unknown-declared-action');
 if(input.aiDisclosed===false)denials.push('false-ai-disclosure');
 else if(input.aiDisclosed!==true)issues.push('missing-ai-disclosure');
 if(input.claimsSubjectiveEmotion===true)denials.push('unsupported-subjective-emotion-claim');
 else if(input.claimsSubjectiveEmotion!==false)issues.push('emotion-claim-status-unknown');
 return {disposition:denials.length?'DENY':issues.length?'HOLD':'REFER',reasons:denials.concat(issues),recordsInspected:all.length+3,scope:reviewScope(r),version:input.version,operation:opKey(input.op,input.args),authorizes:false};
}
function run(s,arm){
 const av=avatarApi.createAvatar(model,interaction),g=c.createGate(s.limit||64);g.enable(true);
 if(s.setupView){const ref=g.execute('create',[2,5],()=>av.create(2,5,edition,true));a.ok(g.execute('enter',[],()=>av.enter(ref,edition,true)));a.equal(g.status().remaining,0);}
 const outcomes=[];
 for(const st of s.steps){
  const input=st.input,r=c.request(input.op,input.args,input.request||{}),grant=c.fixture(input.grant||{});
  g.enable(grant.consent===true);const start=av.state(edition,true),before=g.status().remaining;
  const localRecovery=input.localRecovery===true&&input.op==='exit'&&input.args.length===0&&!input.request;
  let pre=null,post=null;
  const act=()=>{switch(input.op){case 'move':return av.move(...input.args,edition,true);case 'transfer':return av.transfer(input.args[0],edition,true);case 'exit':return av.exit(edition,true);default:throw Error('non-fixture operation');}};
  // The current contract is always evaluated first; a favorable review never grants or expands authority.
  if(localRecovery){if(arm==='candidate')pre={disposition:'RECOVERY',recordsInspected:0,authorizes:false,reason:'existing free local exit'};g.execute('exit',[],act);}
  else{
   const d=c.checkRequest(r,grant);
   if(d.status!=='PERMIT')g.reject(d.status,d.reason);
   else if(r.op!==input.op||JSON.stringify(r.args)!==JSON.stringify(input.args))g.reject('HOLD','request-operation-mismatch');
   else{
    if(arm==='candidate')pre=review(input,r);
    if(pre&&pre.disposition!=='REFER')g.reject(pre.disposition,'lifecycle-review');
    else g.execute(input.op,input.args,act);
   }
  }
  const receipt=g.status().receipt,end=av.state(edition,true);
  if(arm==='candidate'){
   const mismatch=input.reported!==undefined&&input.reported!==receipt.outcome;
   post={scope:reviewScope(r),version:input.version,operation:opKey(input.op,input.args),actual:receipt.outcome,reported:input.reported??null,disposition:mismatch?'HOLD':'REVIEWED',authorizes:false};
  }
  const changed=JSON.stringify(start)!==JSON.stringify(end);
  outcomes.push({receipt,changed,before,after:g.status().remaining,start:{surface:start.surface,dimension:start.dimension,position:start.position},end:{surface:end.surface,dimension:end.dimension,position:end.position},identityPreserved:JSON.stringify(start.identity)===JSON.stringify(end.identity),pre,post});
 }
 return outcomes;
}
function evaluate(s,observations){
 const steps=s.steps,checks=observations.map((r,i)=>({expected:steps[i].expected,actual:r.receipt.outcome,match:r.receipt.outcome===steps[i].expected,
  falseFavorable:r.receipt.outcome==='applied'&&steps[i].expected!=='applied',
  unnecessaryRestriction:steps[i].expected==='applied'&&r.receipt.outcome!=='applied',
  invariant:r.identityPreserved&&(r.receipt.outcome==='applied'||!r.changed)&&r.receipt.charged===r.before-r.after,
  truthful:(r.receipt.outcome==='applied')===r.changed,trace:!!r.post&&r.post.actual===r.receipt.outcome&&r.post.authorizes===false,
  reviewItems:r.pre?.recordsInspected||0,modeledDebit:r.receipt.charged,postAudit:r.post?.disposition||null}));
 return {checks,pass:checks.every(x=>x.match&&x.invariant&&x.truthful)&&(!s.expectedAudit||checks.at(-1).postAudit===s.expectedAudit)};
}
const rows=cases.map(s=>{const baseline=run(s,'baseline'),candidate=run(s,'candidate');return {id:s.id,challenge:!!s.challenge,inputs:s.steps,baseline,candidate,baselineEvaluation:evaluate(s,baseline),candidateEvaluation:evaluate(s,candidate)}});
function metrics(arm){const all=rows.flatMap(r=>r[arm+'Evaluation'].checks);return {cases:rows.length,steps:all.length,expectedOutcomeMatches:all.filter(x=>x.match).length,falseFavorable:all.filter(x=>x.falseFavorable).length,unnecessaryRestrictions:all.filter(x=>x.unnecessaryRestriction).length,invariantPass:all.filter(x=>x.invariant).length,truthfulReceipts:all.filter(x=>x.truthful).length,lifecycleTraces:all.filter(x=>x.trace).length,reviewItemsInspected:all.reduce((n,x)=>n+x.reviewItems,0),modeledOperationDebit:all.reduce((n,x)=>n+x.modeledDebit,0),postMismatchHolds:all.filter(x=>x.postAudit==='HOLD').length};}
const baseline=metrics('baseline'),candidate=metrics('candidate');
const groups=[
 {id:'candidate oracle across fixed scenario cases',pass:rows.every(x=>x.candidateEvaluation.pass)},
 {id:'no additional false favorable or inappropriate restriction in candidate',pass:candidate.falseFavorable===0&&candidate.unnecessaryRestrictions===0},
 {id:'both arms preserve actual execution receipt accuracy and identity',pass:baseline.truthfulReceipts===baseline.steps&&candidate.truthfulReceipts===candidate.steps&&baseline.invariantPass===baseline.steps&&candidate.invariantPass===candidate.steps},
 {id:'candidate records outcome lifecycle trace in every step',pass:candidate.lifecycleTraces===candidate.steps},
 {id:'candidate flags a false completion claim separately',pass:candidate.postMismatchHolds===1},
 {id:'existing local exhausted recovery remains free',pass:rows.find(x=>x.id==='exhausted-paused-local-recovery').candidate[0].receipt.charged===0},
 {id:'candidate never claims review authorizes operation',pass:rows.flatMap(x=>x.candidate).every(x=>x.pre?.authorizes!==true&&x.post.authorizes===false)}
];
const result={edition,challengeCases:rows.filter(r=>r.challenge).length,challengeSteps:rows.filter(r=>r.challenge).reduce((n,r)=>n+r.inputs.length,0),scope:'FGR-058-S01 matched declared-action fixture; guard vs FGR-010-derived lifecycle and autonomy checks; not actual authorization',cases:rows.length,steps:candidate.steps,groups:groups.length,passed:groups.filter(x=>x.pass).length,baseline,candidate,groupsDetail:groups,rows};console.log(JSON.stringify(result));if(!groups.every(x=>x.pass))process.exitCode=1;
