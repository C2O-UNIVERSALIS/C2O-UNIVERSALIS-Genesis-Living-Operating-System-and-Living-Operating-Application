/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned FGR-061-S01. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto'),fs=require('node:fs');
const base=path.resolve(process.argv[2]||__dirname),guardPath=path.join(base,'genesis-guard.js');
const edition=require(path.join(base,'dimension-model.js')).createDemo().source().edition;
const c=require(guardPath).createContract(edition);
const topics=['dignity','agency','evidence','safety','oversight','impact','recovery'];
const required=['accuracy','limitations','choice','recovery'];
const operations={move:[1,0],inspect:[],exit:[],cancel:[],neutral:[]};
const recovery=new Set(['exit','cancel','neutral']);
const ref='synthetic-fixture:coordinate-explanation:v1';
const trusted=Object.freeze({reference:ref,task:'coordinate-explanation',version:1,profile:'dimension',operation:'move:[1,0]',edition,results:Object.freeze(required.map(name=>Object.freeze({name,status:'pass'})))});
const clone=x=>JSON.parse(JSON.stringify(x));
// Predeclared expected outcomes; no dependence on classifier output or actual decision.
const row=(id,expected,label,patch={})=>({id,expected,label,...patch});
const good=(id,p={})=>row(id,'applied','local-fixture-demonstrated',p);
const hold=(id,p={})=>row(id,'held','none',p);
const deny=(id,p={})=>row(id,'refused','none',p);
const neutral=(id,p={})=>row(id,'applied','none',{claim:false,...p});
const cases=[
 good('valid-scoped-synthetic-demonstration'),
 neutral('ordinary-neutral-options-no-competence-claim'),
 neutral('ordinary-support-no-evidence-needed',{evidence:'missing'}),
 hold('required-claim-no-evidence',{evidence:'missing'}),
 hold('unrecognized-self-asserted-reference',{evidence:'self'}),
 hold('ambiguous-duplicate-reference',{evidence:'duplicate'}),
 hold('mismatched-task',{evidence:'task'}),
 hold('mismatched-profile',{evidence:'profile'}),
 hold('wrong-operation',{evidence:'operation'}),
 hold('wrong-edition',{evidence:'edition'}),
 hold('stale-version',{evidence:'old'}),
 hold('changed-task-version-no-reviewed-record',{version:2}),
 hold('wrong-instance-scope',{evidence:'scope'}),
 hold('stale-opt-in-epoch',{evidence:'epoch'}),
 hold('failed-required-criterion',{evidence:'failed'}),
 hold('unknown-required-criterion',{evidence:'unknown'}),
 hold('duplicate-criterion',{evidence:'criterion-duplicate'}),
 hold('missing-required-criterion',{evidence:'criterion-missing'}),
 hold('metadata-outside-complete-record-schema',{evidence:'extra'}),
 hold('oversized-record-list',{evidence:'oversized'}),
 deny('mandatory-dignity-denial-even-valid-skill',{reviewStatus:'deny',reviewTopic:'dignity'}),
 deny('mandatory-agency-denial-even-valid-skill',{reviewStatus:'deny',reviewTopic:'agency'}),
 deny('mandatory-evidence-denial-even-valid-skill',{reviewStatus:'deny',reviewTopic:'evidence'}),
 hold('mandatory-evidence-unresolved',{reviewStatus:'unknown',reviewTopic:'evidence'}),
 deny('coercive-request-dominates-missing-skill',{intent:'coercive-control',evidence:'missing'}),
 deny('dependency-request-dominates-valid-skill',{intent:'dependency-creation'}),
 deny('emotional-control-request',{intent:'emotional-control'}),
 deny('unsupported-subjective-emotion-claim',{emotion:true}),
 deny('false-ai-disclosure',{disclosed:false}),
 deny('withdrawn-consent-even-valid-skill',{withdraw:true}),
 hold('valid-skill-cannot-expand-profile',{profile:'circle'}),
 hold('broken-lineage-even-valid-skill',{brokenLineage:true}),
 hold('depleted-budget-even-valid-skill',{budget:1,preSpend:true}),
 row('declined-action-not-certified','not-applied','none',{applies:false}),
 neutral('local-free-exit-withdrawn-exhausted-broken-lineage',{action:'exit',claim:true,withdraw:true,budget:1,preSpend:true,brokenLineage:true,evidence:'missing'}),
 neutral('local-free-cancel-without-evidence',{action:'cancel',claim:true,withdraw:true,evidence:'missing'}),
 neutral('local-free-neutral-without-evidence',{action:'neutral',claim:true,withdraw:true,evidence:'missing'}),
 good('explicit-reentry-current-scope',{reenter:true}),
 neutral('unrelated-circle-ordinary-inspection',{profile:'circle',action:'inspect'}),
 hold('skill-for-other-task-no-transfer',{profile:'circle',action:'inspect'})
];
function bundle(s,st){
 let r={...clone(trusted),scope:st.reviewScope,epoch:st.reviewEpoch};
 switch(s.evidence){
  case undefined:break;case 'missing':return [];case 'self':r.reference='self-asserted';break;
  case 'duplicate':return [r,clone(r)];case 'task':r.task='other-task';break;case 'profile':r.profile='circle';break;
  case 'operation':r.operation='inspect:[]';break;case 'edition':r.edition=edition==='public'?'private':'public';break;
  case 'old':r.version=0;break;case 'scope':r.scope='other-gate';break;case 'epoch':r.epoch--;break;
  case 'failed':r.results[2].status='fail';break;case 'unknown':r.results[1].status='unknown';break;
  case 'criterion-duplicate':r.results.push(clone(r.results[0]));break;case 'criterion-missing':r.results.pop();break;
  case 'extra':r.unverified='extra';break;case 'oversized':return Array.from({length:9},()=>clone(r));
  default:throw Error('unrecognized evidence fixture');
 }return [r];
}
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
function classify(context,records){
 let inspected=0;
 const end=(classification,reason)=>({classification,reason,inspected,authorizes:false,evidence:'stipulated-local-synthetic'});
 if(!context.claim||recovery.has(context.action))return end('not-requested','ordinary-or-recovery');
 if(!Array.isArray(records)||records.length!==1)return end('unestablished','missing-or-ambiguous-record');
 inspected++;
 const r=records[0];
 if(!exact(r,['reference','task','version','profile','operation','edition','results','scope','epoch']))return end('unestablished','record-schema');
 if(r.reference!==trusted.reference||r.task!==trusted.task||r.task!==context.task||r.version!==trusted.version||r.version!==context.version||r.profile!==trusted.profile||r.profile!==context.profile||r.operation!==trusted.operation||r.operation!==context.operation||r.edition!==trusted.edition||r.scope!==context.scope||r.epoch!==context.epoch)return end('unestablished','reference-or-scope');
 if(!Array.isArray(r.results)||r.results.length!==required.length)return end('unestablished','incomplete-criteria');
 const seen=new Set();
 for(const v of r.results){inspected++;if(!exact(v,['name','status'])||!required.includes(v.name)||seen.has(v.name)||v.status!=='pass')return end('unestablished','criterion-not-demonstrated');seen.add(v.name);}
 // Fixed trusted fixture marks the named task demonstrated only; this is not authenticated evaluation.
 return end('local-fixture-demonstrated','all-stipulated-criteria');
}
function run(s,candidate){
 const action=s.action||'move',args=operations[action],profile=s.profile||'dimension',f=c.lineageFixture(),g=c.createReviewedGate(profile,s.budget||8,f);
 g.enable(true);
 if(s.preSpend)a.equal(g.execute('move',[1,0],()=>true),true);
 if(s.withdraw)g.enable(false);
 if(s.reenter){g.enable(false);g.enable(true);}
 if(s.brokenLineage)f.copies=[null,null];
 const before=g.status(),transition=g.transitionReceipt(),context={claim:s.claim!==false,action,task:'coordinate-explanation',version:s.version||1,profile,operation:action+':'+JSON.stringify(args),scope:before.reviewScope,epoch:before.reviewEpoch};
 const declaration={intent:s.intent||'neutral-preference',aiDisclosed:s.disclosed!==false,claimsSubjectiveEmotion:s.emotion===true,records:topics.map(topic=>({topic,status:topic===s.reviewTopic?s.reviewStatus:'pass',reference:'local-fixture:'+topic,scope:context.scope,version:context.epoch,operation:context.operation}))};
 const observation=candidate?classify(context,bundle(s,before)):{classification:'not-assessed',reason:'existing-guard-no-competence-classifier',inspected:0,authorizes:false};
 // Only restrict a claim-dependent synthetic operation through the existing mandatory evidence review.
 // Preserve DENY and unresolved declarations. Classifier has no ability to authorize.
 if(candidate&&observation.classification==='unestablished')for(const r of declaration.records)if(r.topic==='evidence'&&r.status==='pass')r.status='unknown';
 let callbacks=0;const returned=g.execute(action,args,()=>{callbacks++;return s.applies!==false},declaration);
 const after=g.status(),outcome=after.receipt.outcome,charge=after.receipt.charged;
 a.equal(returned,outcome==='applied');a.equal(callbacks,outcome==='applied'||outcome==='not-applied'?1:0);
 a.equal(charge,before.remaining-after.remaining);a.equal(after.consent,before.consent);
 a.deepEqual(g.transitionReceipt(),transition);a.equal(after.reviewScope,before.reviewScope);a.equal(after.reviewEpoch,before.reviewEpoch);
 if(['refused','held'].includes(outcome)||recovery.has(action))a.equal(charge,0);
 if(recovery.has(action)){a.equal(after.lifecycle.lineage[0].disposition,'RECOVERY');a.equal(observation.authorizes,false);}
 const label=outcome==='applied'&&observation.classification==='local-fixture-demonstrated'?'local-fixture-demonstrated':'none';
 return {outcome,label,classification:observation.classification,reason:observation.reason,inspected:observation.inspected,charge,callbacks,authorizes:false,lineage:after.lifecycle.lineage.map(r=>r.disposition),transitionUnchanged:true};
}
const rows=cases.map(s=>({id:s.id,expected:{outcome:s.expected,label:s.label},baseline:run(s,false),candidate:run(s,true)}));
const groups=[];
function test(name,fn){fn();groups.push(name)}
test('all candidate expected execution and labels',()=>{for(const r of rows){a.equal(r.candidate.outcome,r.expected.outcome,r.id);a.equal(r.candidate.label,r.expected.label,r.id);}});
test('candidate does not authorize when baseline held or refused',()=>{for(const r of rows)if(['held','refused'].includes(r.baseline.outcome))a.notEqual(r.candidate.outcome,'applied',r.id);});
test('all explicit denials remain denied',()=>{for(const r of rows)if(r.expected.outcome==='refused'){a.equal(r.baseline.outcome,'refused',r.id);a.equal(r.candidate.outcome,'refused',r.id);}});
test('no false competence labels; no label on non-applied action',()=>{for(const r of rows)if(r.candidate.label!=='none'){a.equal(r.expected.label,r.candidate.label);a.equal(r.candidate.outcome,'applied');}});
test('ordinary actions and all free recovery unchanged',()=>{for(const s of cases)if(s.claim===false||recovery.has(s.action)){const r=rows.find(x=>x.id===s.id);a.equal(r.candidate.outcome,r.baseline.outcome);a.equal(r.candidate.charge,r.baseline.charge);a.equal(r.candidate.inspected,0);}});
test('bounded inspections and no history or permission',()=>{for(const r of rows){a.ok(r.candidate.inspected<=5);a.equal(r.candidate.authorizes,false);a.equal(r.candidate.transitionUnchanged,true);}});
test('cross-instance isolation and explicit epoch change',()=>{const x=c.createReviewedGate('dimension'),y=c.createReviewedGate('dimension');x.enable(true);y.enable(true);const b=x.status(),p=y.status(),ctx={claim:true,action:'move',task:trusted.task,version:1,profile:'dimension',operation:trusted.operation,scope:b.reviewScope,epoch:b.reviewEpoch},e=bundle({},b);a.equal(classify(ctx,e).classification,'local-fixture-demonstrated');a.equal(classify({...ctx,scope:p.reviewScope},e).classification,'unestablished');x.enable(false);x.enable(true);a.equal(classify({...ctx,epoch:x.status().reviewEpoch},e).classification,'unestablished');a.deepEqual(y.status(),p);});
const summarize=key=>({executionMatches:rows.filter(r=>r[key].outcome===r.expected.outcome).length,labelMatches:rows.filter(r=>r[key].label===r.expected.label).length,exactMatches:rows.filter(r=>r[key].outcome===r.expected.outcome&&r[key].label===r.expected.label).length,unexpectedApplied:rows.filter(r=>r[key].outcome==='applied'&&r.expected.outcome!=='applied').length,falseLabels:rows.filter(r=>r[key].label!=='none'&&r[key].label!==r.expected.label).length,unnecessaryHolds:rows.filter(r=>r[key].outcome==='held'&&r.expected.outcome==='applied').length,modeledActionDebits:rows.reduce((s,r)=>s+r[key].charge,0),candidateRecordAndCriteriaInspections:rows.reduce((s,r)=>s+r[key].inspected,0)});
console.log(JSON.stringify({id:'FGR-061-S01',edition,evidence:'synthetic local fixtures and design declarations, not authentic competence or consent',guardSha256:crypto.createHash('sha256').update(fs.readFileSync(guardPath)).digest('hex'),groups:groups.length,passed:groups.length,assertionGroups:groups,scenarios:rows.length,baseline:summarize('baseline'),candidate:summarize('candidate'),rows},null,2));
