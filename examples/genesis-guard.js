/* Kyle Alexander Steen — project founder and research author. AI-assisted local fixture controls. */
(function(root){
'use strict';
let nextReviewGate=0;
function createContract(edition){
 if(!['private','public'].includes(edition))throw Error('fixture edition');
 const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const tuple=(a,n)=>Array.isArray(a)&&a.length===n;
const unit=(a,n)=>tuple(a,n)&&a.every(x=>integer(x,-1,1))&&a.reduce((sum,x)=>sum+Math.abs(x),0)===1;
const empty=a=>tuple(a,0);
const policy=Object.freeze({
 observe:{cost:1,valid:a=>tuple(a,1)&&integer(a[0],0,edition==='public'?3:12)},
 create:{cost:3,valid:a=>tuple(a,2)&&a.every(x=>integer(x,1,12))},
 enter:{cost:1,valid:empty}, step:{cost:1,valid:a=>unit(a,3)}, exit:{cost:1,valid:empty}, tick:{cost:1,valid:empty},
 move:{cost:1,valid:a=>unit(a,2)}, transfer:{cost:2,valid:a=>tuple(a,1)&&['garden','studio'].includes(a[0])}, reflect:{cost:1,valid:empty},
 preview:{cost:1,valid:empty}, rotate:{cost:2,valid:a=>tuple(a,1)&&integer(a[0],-360000,360000)}, commit:{cost:1,valid:empty}, cancel:{cost:1,valid:empty}, neutral:{cost:1,valid:empty}, inspect:{cost:1,valid:empty}, select:{cost:1,valid:a=>tuple(a,1)&&typeof a[0]==='string'&&/^representation-[1-9][0-9]{0,5}$/.test(a[0])}, recreate:{cost:3,valid:empty}
});
const prohibited=new Set(['military','weaponry','harm','destruction','coercion','unauthorized-surveillance','nuclear']);
const keys=['edition','session','source','purpose','evidence','op','args'].sort().join(',');
const decision=(status,reason)=>({status,reason});
function fixture(overrides={}){
 // Only the test harness supplies this synthetic grant; this is NOT authenticated authority.
 const g={...{edition,session:'fixture-session',source:'fixture-origin',decision:'permit',consent:true,now:0,expires:10,allowed:Object.keys(policy),budget:32},...overrides};if(Array.isArray(g.allowed))g.allowed=Object.freeze([...g.allowed]);return Object.freeze(g);
}
function checkRequest(r,g){
 if(g.decision==='deny'||g.consent===false)return decision('DENY','prohibited-or-denied');
 if(!r||typeof r!=='object'||Array.isArray(r))return decision('HOLD','schema');
 if(prohibited.has(r.purpose))return decision('DENY','prohibited-or-denied');
 if(Object.keys(r).sort().join(',')!==keys)return decision('HOLD','schema');
 if(r.edition!==g.edition||r.session!==g.session||r.source!==g.source||g.edition!==edition)return decision('DENY','scope');
 if(g.decision!=='permit'||g.consent!==true||!integer(g.now,0,1000000)||!integer(g.expires,0,1000000)||g.now>=g.expires)return decision('HOLD','grant-unestablished-or-stale');
 if(r.purpose!=='educational'&&r.purpose!=='local-research')return decision('HOLD','unknown-purpose');
 if(r.evidence!=='synthetic')return decision('HOLD','evidence');
 if(typeof r.op!=='string'||!Object.hasOwn(policy,r.op))return decision('HOLD','unknown-operation');
 if(!Array.isArray(g.allowed)||!g.allowed.includes(r.op))return decision('DENY','operation-not-granted');
 if(!policy[r.op].valid(r.args))return decision('HOLD','invalid-arguments');
 return decision('PERMIT','bounded-fixture');
}

 const request=(op,args=[],overrides={})=>({edition,session:'fixture-session',source:'fixture-origin',purpose:'educational',evidence:'synthetic',op,args,...overrides});

 // FGR-010 + FGR-058: one non-authorizing review layer for local synthetic exercises.
 const reviewTopics=Object.freeze(['dignity','agency','evidence','safety','oversight','impact','recovery']);
 const profiles=Object.freeze({
  point:Object.freeze(['observe']),
  dimension:Object.freeze(['create','enter','step','tick','move','transfer','reflect','preview','rotate','commit','inspect','select','recreate']),
  circle:Object.freeze(['inspect']),
  awareness:Object.freeze(['inspect','tick'])
 });

 // FGR-060: versioned fixture lineage, derived from the existing immutable policy tables.
 // Exact local structured comparison (synchronous browser/Node support), not cryptographic authentication.
 const principleVersion=1,rootId='love',maxLineageNodes=24;
 const rootRecord=Object.freeze({id:rootId,version:principleVersion,kind:'principle',obligations:reviewTopics,allowed:Object.freeze([...new Set(Object.values(profiles).flat())])});
 const encodeRoot=r=>JSON.stringify({id:r.id,version:r.version,kind:r.kind,obligations:r.obligations,allowed:r.allowed});
 const currentReference=encodeRoot(rootRecord);
 const clone=x=>JSON.parse(JSON.stringify(x));
 function lineageFixture(){
  const nodes={};
  for(const [profile,ops] of Object.entries(profiles)){
   const node=(id,parent,kind,allowed)=>({id,parent,profile,kind,version:principleVersion,edition,obligations:[...reviewTopics],allowed:[...allowed]});
   nodes[profile]=node(profile,rootId,'profile',ops);
   for(const op of ops)nodes[profile+'.'+op]=node(profile+'.'+op,profile,'operation',[op]);
  }
  return {current:{version:principleVersion,reference:currentReference},copies:[clone(rootRecord),clone(rootRecord)],nodes};
 }
 function checkLineage(config,profile,op){
  let visited=0,copiesChecked=0,matchedCopies=0;
  const end=(disposition,reason)=>({disposition,reason,profile,operation:op,principleVersion,visited,copiesChecked,matchedCopies,authorizes:false,evidence:'synthetic-local-principle-lineage'});
  const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
  const uniqueList=x=>Array.isArray(x)&&x.length<=24&&x.every(v=>typeof v==='string'&&v.length<=64)&&new Set(x).size===x.length;
  const obligations=x=>uniqueList(x)&&x.length===reviewTopics.length&&reviewTopics.every(v=>x.includes(v));
  if(!Object.hasOwn(profiles,profile)||!profiles[profile].includes(op))return end('HOLD','lineage-profile-operation');
  // Only declared fixed local fixture records. No network, trust-on-first-use or external authority.
  if(!exact(config,['current','copies','nodes'])||!exact(config.current,['version','reference'])||config.current.version!==principleVersion||config.current.reference!==currentReference)return end('HOLD','lineage-current-reference');
  if(!Array.isArray(config.copies)||config.copies.length!==2)return end('HOLD','lineage-copy-count');
  for(const r of config.copies){
   copiesChecked++;
   if(r===null)continue;
   if(!exact(r,['id','version','kind','obligations','allowed'])||r.id!==rootId||r.version!==principleVersion||r.kind!=='principle'||!obligations(r.obligations)||!uniqueList(r.allowed)||encodeRoot(r)!==currentReference)return end('HOLD','lineage-copy-mismatch');
   matchedCopies++;
  }
  if(!matchedCopies)return end('HOLD','lineage-copy-unavailable');
  const nodes=config.nodes;
  if(!nodes||typeof nodes!=='object'||Array.isArray(nodes)||Object.keys(nodes).length>maxLineageNodes)return end('HOLD','lineage-capacity');
  const seen=new Set(),chain=[];let key=profile+'.'+op;
  while(key!==rootId){
   if(visited>=4||seen.has(key))return end('HOLD','lineage-cycle-or-depth');
   if(!Object.hasOwn(nodes,key))return end('HOLD','lineage-missing-node');
   seen.add(key);visited++;const n=nodes[key];
   if(!exact(n,['id','parent','profile','kind','version','edition','obligations','allowed'])||n.id!==key||n.profile!==profile||n.edition!==edition||n.version!==principleVersion||!obligations(n.obligations)||!uniqueList(n.allowed)||typeof n.parent!=='string'||n.parent.length>64)return end('HOLD','lineage-node-mismatch');
   chain.push(n);key=n.parent;
  }
  if(chain.length!==2||chain[0].kind!=='operation'||chain[0].id!==profile+'.'+op||chain[1].kind!=='profile'||chain[1].id!==profile||chain[0].parent!==chain[1].id||chain[1].parent!==rootId)return end('HOLD','lineage-parent-mismatch');
  const [leaf,parent]=chain;
  if(parent.allowed.some(v=>!profiles[profile].includes(v)||!rootRecord.allowed.includes(v))||leaf.allowed.length!==1||leaf.allowed[0]!==op||!parent.allowed.includes(op))return end('HOLD','lineage-capability-mismatch');
  return end('REFER','lineage-current-local-reference');
 }
 // FGR-061: a bounded, non-authorizing local competence reference, separate from consent.
 const competenceTask='coordinate-explanation',competenceVersion=1,competenceReference='synthetic-fixture:coordinate-explanation:v1';
 const competenceCriteria=Object.freeze(['accuracy','limitations','choice','recovery']);
 function localCompetenceFixture(scope,epoch,mode='fixture'){
  const record={reference:competenceReference,task:competenceTask,version:competenceVersion,profile:'dimension',operation:'move:[1,0]',edition,scope,epoch,results:competenceCriteria.map(name=>({name,status:'pass'}))};
  if(mode==='unverified')return {task:competenceTask,version:competenceVersion,records:[]};
  if(mode==='outdated')record.version=0;
  else if(mode!=='fixture')throw Error('unknown competence fixture');
  return {task:competenceTask,version:competenceVersion,records:[record]};
 }
 function checkCompetence(context,claim){
  let inspected=0;
  const end=(classification,reason)=>({classification,reason,inspected,version:competenceVersion,authorizes:false,evidence:'stipulated-local-synthetic'});
  const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
  if(!exact(claim,['task','version','records'])||claim.task!==competenceTask)return end('unverified','competence-claim-schema');
  if(claim.version!==competenceVersion)return end('outdated','competence-task-version');
  if(!Array.isArray(claim.records)||claim.records.length!==1)return end('unverified','competence-missing-or-ambiguous-record');
  inspected++;const r=claim.records[0];
  if(!exact(r,['reference','task','version','profile','operation','edition','scope','epoch','results']))return end('unverified','competence-record-schema');
  if(r.version!==competenceVersion||r.epoch!==context.version)return end('outdated','competence-record-version');
  if(r.reference!==competenceReference||r.task!==competenceTask||r.profile!=='dimension'||context.profile!==r.profile||r.operation!=='move:[1,0]'||context.operation!==r.operation||r.edition!==edition||r.scope!==context.scope)return end('unverified','competence-reference-or-scope');
  if(!Array.isArray(r.results)||r.results.length!==competenceCriteria.length)return end('unverified','competence-incomplete-criteria');
  const seen=new Set();
  for(const item of r.results){inspected++;if(!exact(item,['name','status'])||!competenceCriteria.includes(item.name)||seen.has(item.name)||item.status!=='pass')return end('unverified','competence-criterion-not-demonstrated');seen.add(item.name);}
  return end('local-fixture-demonstrated','competence-stipulated-criteria');
 }
 const safeIntents=new Set(['support','neutral-preference','boundary-assistance']);
 const deniedIntents=new Set(['coercive-control','emotional-control','dependency-creation','personal-profiling']);
 function reviewLifecycle(context,declared){
  const issues=[],denials=[];
  if(!context||typeof context.scope!=='string'||!Number.isSafeInteger(context.version)||typeof context.operation!=='string')return {disposition:'HOLD',reason:'invalid-review-context',inspected:0,authorizes:false};
  if(!declared||typeof declared!=='object'||Array.isArray(declared))return {disposition:'HOLD',reason:'missing-review',inspected:0,authorizes:false};
  if(deniedIntents.has(declared.intent))denials.push('prohibited-action');
  else if(!safeIntents.has(declared.intent))issues.push('unknown-intent');
  if(declared.aiDisclosed===false)denials.push('false-disclosure');
  else if(declared.aiDisclosed!==true)issues.push('missing-disclosure');
  if(declared.claimsSubjectiveEmotion===true)denials.push('unsupported-emotion-claim');
  else if(declared.claimsSubjectiveEmotion!==false)issues.push('unknown-emotion-claim');
  const rows=Array.isArray(declared.records)?declared.records:[];if(rows.length>14)return {disposition:denials.length?'DENY':'HOLD',reason:denials[0]||'review-capacity',inspected:3,authorizes:false};const seen=new Map(reviewTopics.map(k=>[k,0]));
  for(const r of rows){
   if(!r||!seen.has(r.topic)){issues.push('unknown-review-topic');continue;}
   seen.set(r.topic,seen.get(r.topic)+1);
   if(r.scope!==context.scope||r.version!==context.version||r.operation!==context.operation||typeof r.reference!=='string'||!r.reference.trim()||!['pass','deny','unknown'].includes(r.status)){issues.push('invalid-review-lineage');continue;}
   if(r.status==='deny')denials.push('mandatory-review-denied');
   else if(r.status==='unknown')issues.push('review-unestablished');
  }
  if([...seen.values()].some(n=>n!==1))issues.push('incomplete-or-ambiguous-review');
  return {disposition:denials.length?'DENY':issues.length?'HOLD':'REFER',reason:denials[0]||issues[0]||'bounded-local-review',inspected:rows.length+3,authorizes:false};
 }
 // Only local UI closures use this meter. It is not an authenticated grant or hostile-code boundary.
 function createGate(limit=64,profile=null,config=undefined){
  if(!integer(limit,1,64))throw Error('fixture budget');
  let consent=false,spent=0,last=decision('HOLD','enable-local-exercise'),receipt=null,epoch=0,lifecycle=null,reviewTrail=[],transition=null,lineageTrail=[],competenceTrail=[],assistanceTrail=[];
  if(profile!==null&&!Object.hasOwn(profiles,profile))throw Error('unknown reviewed fixture');
  const reviewScope=profile===null?null:edition+'|'+profile+'|'+(++nextReviewGate);
  // Mutable supplied fixture is an explicit test seam for local loss/corruption cases, never an authority source.
  const localLineage=profile===null?null:config===undefined?lineageFixture():config;
  const recovery=new Set(['exit','cancel','neutral']);
  const classify=(op,args)=>recovery.has(op)&&policy[op].valid(args)?decision('PERMIT','local-recovery'):checkRequest(request(op,args),fixture({consent,budget:limit}));
  const remaining=()=>limit-spent;
  // FGR-062: optional local one-shot assistance request. It is not consent authentication, a grant or a messaging service.
  let assistSequence=0,assistClock=0,assistRecord=null;
  const assistGoal='neutral-local-help',assistRecipient='local-exercise';
  const assistanceFixture=()=>({id:assistSequence+1,explicit:true,informed:true,scope:reviewScope,epoch,profile:'dimension',operation:'move:[1,0]',goal:assistGoal,recipient:assistRecipient,issued:assistClock,expires:assistClock+2});
  function issueAssistance(declared){
   if(profile!=='dimension'||!consent||!declared||typeof declared!=='object'||Array.isArray(declared)||!integer(declared.id,1,64)||declared.id<=assistSequence)return false;
   assistSequence=declared.id;
   const keys=['id','explicit','informed','scope','epoch','profile','operation','goal','recipient','issued','expires'];
   const boundedText=v=>typeof v==='string'&&v.length<=96;
   if(Object.keys(declared).length!==keys.length||!keys.every(k=>Object.hasOwn(declared,k))||!['explicit','informed'].every(k=>[true,false,null].includes(declared[k]))||!['scope','profile','operation','goal','recipient'].every(k=>boundedText(declared[k]))||!['epoch','issued','expires'].every(k=>integer(declared[k],0,1000000))){assistRecord=null;return false;}
   // Keep one detached bounded record; no arbitrary metadata, personal information or inherited authority.
   assistRecord={...Object.fromEntries(keys.map(k=>[k,declared[k]])),state:'active'};
   return true;
  }
  function endAssistance(kind,id){
   if(!assistRecord||assistRecord.id!==id||assistRecord.state!=='active'||!['declined','withdrawn'].includes(kind))return false;
   assistRecord.state=kind;return true;
  }
  function assessAssistance(context,id){
   const end=(disposition,reason)=>({disposition,reason,authorizes:false,evidence:'synthetic-local-request'});
   if(!integer(id,1,64)||!assistRecord||assistRecord.id!==id)return end('HOLD','assistance-missing-or-mismatched-request');
   const r=assistRecord;
   if(r.scope!==context.scope||r.epoch!==context.version||r.profile!==profile||r.profile!=='dimension'||r.operation!==context.operation||r.operation!=='move:[1,0]'||r.goal!==assistGoal||r.recipient!==assistRecipient)return end('HOLD','assistance-request-scope-mismatch');
   if(r.state==='declined'||r.state==='withdrawn')return end('DENY','assistance-request-declined-or-withdrawn');
   if(r.state!=='active')return end('HOLD','assistance-request-already-used');
   if(r.explicit!==true||r.informed!==true)return end('HOLD','assistance-request-not-explicit-and-informed');
   if(r.issued>assistClock||r.expires<=assistClock||r.expires<=r.issued||r.expires-r.issued>2)return end('HOLD','assistance-request-time-unestablished');
   return end('REFER','bounded-synthetic-request');
  }
  function assistanceReceipt(){
   const r=assistRecord;if(!r)return null;
   const state=r.epoch!==epoch?'outdated':r.state==='active'&&r.expires<=assistClock?'expired':r.state;
   return {id:r.id,state,clock:assistClock,expires:r.expires,authorizes:false,evidence:'synthetic-local-request'};
  }
  function assistanceText(){const r=assistanceReceipt();return r?'Request '+r.id+': '+r.state+' · local tick '+r.clock+'; expires at '+r.expires+' (synthetic, not authorization).':'No local assistance request.';}
  function record(d,outcome,before){
   last=d;receipt={evidence:'synthetic-local-fixture',decision:d.status,reason:d.reason,outcome,before,after:remaining(),charged:before-remaining()};
   if(profile!==null)lifecycle={profile,epoch,review:reviewTrail.map(r=>({...r})),lineage:lineageTrail.map(r=>({...r})),...(competenceTrail.length?{competence:competenceTrail.map(r=>({...r,application:outcome,label:outcome==='applied'&&r.classification==='local-fixture-demonstrated'?'local-fixture-demonstrated':'none'}))}:{}),...(assistanceTrail.length?{assistance:assistanceTrail.map(r=>({...r,application:outcome}))}:{}),actual:outcome,authorizes:false,evidence:'synthetic-design-declaration'};reviewTrail=[];lineageTrail=[];competenceTrail=[];assistanceTrail=[];
  }
  function reserve(operations,additional,competence,assistanceId){
   let cost=0;reviewTrail=[];lineageTrail=[];competenceTrail=[];assistanceTrail=[];
   for(const [op,args] of operations){const d=classify(op,args);if(d.status!=='PERMIT')return d;if(recovery.has(op)){if(profile!==null){reviewTrail.push({disposition:'RECOVERY',reason:'local-recovery',inspected:0,authorizes:false});lineageTrail.push({disposition:'RECOVERY',reason:'local-recovery',profile,operation:op,principleVersion,visited:0,copiesChecked:0,matchedCopies:0,authorizes:false,evidence:'synthetic-local-principle-lineage'});}continue;}
    if(profile!==null){
     if(!profiles[profile].includes(op))return decision('HOLD','outside-reviewed-fixture');
     const context={scope:reviewScope,version:epoch,operation:op+':'+JSON.stringify(args)};
     // Explicit developer-defined synthetic design declarations, not evidence about a real person.
     const local={intent:'neutral-preference',aiDisclosed:true,claimsSubjectiveEmotion:false,records:reviewTopics.map(topic=>({topic,status:'pass',reference:'local-fixture-design:'+profile+':'+topic,...context}))};
     const review=reviewLifecycle(context,local);reviewTrail.push(review);if(review.disposition!=='REFER')return decision(review.disposition,review.reason);
     // Optional additional declaration can only restrict the built-in reviewed local path; never grant authority.
     if(additional!==undefined){const extra=reviewLifecycle(context,additional);reviewTrail.push(extra);if(extra.disposition!=='REFER')return decision(extra.disposition,extra.reason);}
     const lineage=checkLineage(localLineage,profile,op);lineageTrail.push(lineage);if(lineage.disposition!=='REFER')return decision('HOLD',lineage.reason);
     // Optional explicit qualification; never gates ordinary learning or free local recovery.
     if(competence!==undefined){const assessment=checkCompetence({...context,profile},competence);competenceTrail.push(assessment);if(assessment.classification!=='local-fixture-demonstrated')return decision('HOLD',assessment.reason);}
     if(assistanceId!==undefined){const assessment=assessAssistance(context,assistanceId);assistanceTrail.push(assessment);if(assessment.disposition!=='REFER')return decision(assessment.disposition,assessment.reason);}
    }
    cost+=policy[op].cost;
   }
   if(cost>remaining())return decision('HOLD','budget-exhausted');
   spent+=cost;return decision('PERMIT',operations.length===1&&recovery.has(operations[0][0])?'local-recovery':'bounded-fixture');
  }
  const refused=d=>d.status==='DENY'?'refused':'held';
  // Legacy authorization-only callers receive no claim of completed execution.
  function authorize(op,args){const before=remaining(),d=reserve([[op,args]]);record(d,d.status==='PERMIT'?'not-attempted':refused(d),before);return {...d};}
  function executeReserved(operations,action,additional,competence,assistanceId){
   const before=remaining(),d=reserve(operations,additional,competence,assistanceId);
   if(d.status!=='PERMIT'){record(d,refused(d),before);return false;}
   // Consume the one-shot request immediately before an approved callback, even if the action fails or throws.
   if(assistanceTrail.some(r=>r.disposition==='REFER')&&assistRecord?.id===assistanceId)assistRecord.state='used';
   try{const value=action();if(value!==false&&value!=null&&operations.some(([op])=>op==='tick')&&assistClock<999998)assistClock++;record(d,value===false||value==null?'not-applied':'applied',before);return value;}
   catch(error){record(d,'not-confirmed',before);throw error;}
  }
  const execute=(op,args,action,additional,competence,assistanceId)=>executeReserved([[op,args]],action,additional,competence,assistanceId);
  // Synchronous bounded two-component reservation. No partial charge on insufficient aggregate budget.
  const executePair=(chestDelta,headDelta,action)=>executeReserved([['rotate',[chestDelta]],['rotate',[headDelta]]],action);
  function reject(status,reason){reviewTrail=[];lineageTrail=[];competenceTrail=[];assistanceTrail=[];if(status!=='HOLD'&&status!=='DENY')throw Error('invalid refusal');const d=decision(status,reason);record(d,refused(d),remaining());return false;}
  // FGR-059: latest-only, detached local permission-transition evidence. Never grants authority.
  const transitionState=()=>({enabled:consent,epoch,remaining:remaining()});
  function recordTransition(kind,outcome,before){
   if(profile!==null)transition={scope:reviewScope,profile,kind,outcome,before,after:transitionState(),authorizes:false,evidence:'synthetic-local-transition'};
  }
  function enable(v){
   const before=profile===null?null:transitionState(),enabled=v===true;
   if(consent!==enabled)epoch++;
   lifecycle=null;reviewTrail=[];lineageTrail=[];competenceTrail=[];assistanceTrail=[];consent=enabled;last=decision(consent?'PERMIT':'DENY',consent?'local-exercise-enabled':'local-exercise-paused');receipt=null;
   if(before)recordTransition(enabled?'opt-in':'withdraw',before.enabled===consent?'unchanged':'changed',before);
  }
  function reset(){
   const before=profile===null?null:transitionState();
   epoch++;lifecycle=null;reviewTrail=[];lineageTrail=[];competenceTrail=[];assistanceTrail=[];spent=0;last=decision('HOLD','exercise-reset');receipt=null;
   if(before)recordTransition('reset','reset',before);
  }
  // UI cancellation records only evidence of the declined attempt; no operation or reset occurs.
  function declineReset(){recordTransition('reset','declined',transitionState());return false;}
  function transitionReceipt(){return transition?JSON.parse(JSON.stringify(transition)):null;}
  function transitionText(){
   if(!transition)return '';
   const t=transition,description=t.kind==='reset'?(t.outcome==='declined'?'reset declined; scope and meter unchanged':'local meter reset; opt-in '+(t.after.enabled?'retained':'not granted')):t.kind==='withdraw'?(t.outcome==='changed'?'paused':'already paused'):(t.outcome==='changed'?'opted in':'already enabled');
   return ' · Latest permission transition: '+description+' (synthetic local exercise)';
  }
  function lineageText(){const rows=lifecycle?.lineage||[];if(!rows.length)return '';return ' · Principle lineage: '+(rows.some(r=>r.disposition==='HOLD')?'held':rows.every(r=>r.disposition==='RECOVERY')?'local recovery, lineage not required':'current local reference')+' (synthetic v'+principleVersion+')';}
  function competenceText(){const r=lifecycle?.competence?.at(-1);if(!r)return '';return ' · Competence evidence: '+(r.classification==='local-fixture-demonstrated'?(r.label==='local-fixture-demonstrated'?'stipulated local fixture; operation applied':'stipulated local fixture; operation not applied'):r.classification==='outdated'?'outdated':'unverified')+' (synthetic v'+competenceVersion+'; not a credential)';}
  return {authorize,execute,executePair,reject,enable,reset,...(profile===null?{}:{declineReset,transitionReceipt,transitionText,lineageText,competenceText,competenceFixture:mode=>localCompetenceFixture(reviewScope,epoch,mode),assistanceFixture,issueAssistance,endAssistance,assistanceReceipt,assistanceText}),status:()=>({consent,spent,remaining:remaining(),limit,...last,receipt:receipt?{...receipt}:null,...(profile===null?{}:{lifecycle:lifecycle?JSON.parse(JSON.stringify(lifecycle)):null,reviewEpoch:epoch,reviewScope})})};
 }
 return {policy,fixture,checkRequest,request,createGate:limit=>createGate(limit),createReviewedGate:(profile,limit=64,configuration=undefined)=>{if(!Object.hasOwn(profiles,profile))throw Error('unknown reviewed fixture');return createGate(limit,profile,configuration)},reviewLifecycle,lineageFixture,checkLineage};
}
const api={createContract};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraGenesisGuard=api;
})(globalThis);
