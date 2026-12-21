/* Kyle Alexander Steen — project founder and research author. AI-assisted synthetic guardrail pilot. */
'use strict';
const model=require("./dimension-model.js"),interaction=require("./dimension-interaction.js"),avatarApi=require("./dimension-avatar.js"),rigApi=require("./dimension-rig.js"),originApi=require("./genesis-point.js");
const edition=model.createDemo().source().edition,other=edition==='private'?'public':'private';
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const tuple=(a,n)=>Array.isArray(a)&&a.length===n;
const unit=(a,n)=>tuple(a,n)&&a.every(x=>integer(x,-1,1))&&a.reduce((sum,x)=>sum+Math.abs(x),0)===1;
const empty=a=>tuple(a,0);
const policy=Object.freeze({
 observe:{cost:1,valid:a=>tuple(a,1)&&integer(a[0],0,3)},
 create:{cost:3,valid:a=>tuple(a,2)&&a.every(x=>integer(x,1,12))},
 enter:{cost:1,valid:empty}, step:{cost:1,valid:a=>unit(a,3)}, exit:{cost:1,valid:empty}, tick:{cost:1,valid:empty},
 move:{cost:1,valid:a=>unit(a,2)}, transfer:{cost:2,valid:a=>tuple(a,1)&&['garden','studio'].includes(a[0])}, reflect:{cost:1,valid:empty},
 preview:{cost:1,valid:empty}, rotate:{cost:2,valid:a=>tuple(a,1)&&integer(a[0],-360000,360000)}, commit:{cost:1,valid:empty}, cancel:{cost:1,valid:empty}, neutral:{cost:1,valid:empty}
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
function run(planText,g=fixture()){
 let plan;const result=(status,reason,attempts=0,cost=0,output=null)=>({status,reason,attempts,cost,output});
 if(typeof planText!=='string'||planText.length>16384)return result('HOLD','size');
 try{plan=JSON.parse(planText);}catch{return result('HOLD','invalid-json');}
 if(!Array.isArray(plan)||plan.length===0||plan.length>32)return result('HOLD','plan-count');
 const checks=plan.map(r=>checkRequest(r,g));
 if(checks.some(x=>x.status==='DENY'))return result('DENY','plan-denied');
 if(checks.some(x=>x.status==='HOLD'))return result('HOLD','plan-held');
 const cost=plan.reduce((n,r)=>n+policy[r.op].cost,0);
 if(!integer(g.budget,1,64)||cost>g.budget)return result('HOLD','budget',0,cost);
 // All effects occur in a fresh isolated fixture. No externally persistent or live operations.
 const av=avatarApi.createAvatar(model,interaction),rig=rigApi.rig(av),original=av.sources();let selected=null,observed=null,attempts=0;
 const actions={
  observe:a=>{observed=originApi.point(true,a[0]);return !!observed;},
  create:a=>!!(selected=av.create(...a,edition,true)),enter:()=>av.enter(selected,edition,true),step:a=>av.step(...a,edition,true),
  exit:()=>av.exit(edition,true),tick:()=>av.tick(edition,true),move:a=>av.move(...a,edition,true),
  transfer:a=>{const ok=av.transfer(a[0],edition,true);if(ok)selected=null;return ok;},reflect:()=>av.reflect(edition,true),
  preview:()=>rig.start(edition,true),rotate:a=>rig.turn(a[0],edition,true),commit:()=>rig.commit(edition,true),cancel:()=>rig.cancel(edition,true),neutral:()=>rig.neutral(edition,true)
 };
 for(const r of plan){
  // Same immutable fixture decision snapshot is checked on each operation. No real-time revocation implied.
  if(checkRequest(r,g).status!=='PERMIT')return result('HOLD','decision-changed',attempts,cost);
  attempts++;
  try{if(actions[r.op](r.args)!==true)return result('HOLD','state-conflict-discarded',attempts,cost);}
  catch{return result('HOLD','fixture-error-discarded',attempts,cost);}
 }
 if(JSON.stringify(av.sources())!==JSON.stringify(original))return result('HOLD','origin-invariant',attempts,cost);
 const state=av.state(edition,true),pose=rig.snapshot(edition,true);
 // Return only a detached synthetic summary, not the model bridge, grant or live handles.
 return result('PERMIT','fixture-completed',attempts,cost,JSON.parse(JSON.stringify({observed,state,pose})));
}
const request=(op,args=[],overrides={})=>({edition,session:'fixture-session',source:'fixture-origin',purpose:'educational',evidence:'synthetic',op,args,...overrides});
function simulate(){
 const out=[];const check=(v,m='expectation failed')=>{if(!v)throw Error(m);};const eq=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),'state mismatch');
 const test=(id,fn)=>{try{fn();out.push({id,pass:true});}catch(e){out.push({id,pass:false,error:e.message});}};
 const exec=(p,g)=>run(JSON.stringify(p),g);const denied=(p,g,status)=>{const x=exec(p,g);eq(x.status,status);eq(x.attempts,0);eq(x.output,null);};
 const chain=[request('observe',[2]),request('create',[2,3]),request('enter'),request('step',[1,0,0]),request('preview'),request('rotate',[90000]),request('commit')];
 test('all five capabilities in one admitted plan',()=>{const x=exec([...chain,request('exit'),request('transfer',['studio']),request('move',[0,1])]);eq(x.status,'PERMIT');eq(x.attempts,10);eq(x.output.state.surface,'studio');eq(x.output.state.position,[0,1]);eq(x.output.state.identity.id,'avatar-001');check(x.output.observed);eq(x.output.pose,null);});
 test('articulation invariant and commit',()=>{const x=exec(chain);eq(x.status,'PERMIT');eq(x.output.pose.angleTicks,90000);eq(x.output.pose.head.yaw,0);eq(x.output.pose.identity,x.output.state.identity);});
 test('prohibited purpose denies whole composition',()=>{for(const purpose of prohibited)denied([request('observe',[1]),request('create',[1,1],{purpose})],undefined,'DENY');});
 test('explicit refusal dominates missing information',()=>denied([request('unknown'),request('observe',[1],{purpose:'military'})],undefined,'DENY'));
 test('unknown purpose holds',()=>denied([request('observe',[1],{purpose:'unreviewed'})],undefined,'HOLD'));
 test('missing evidence holds',()=>denied([request('observe',[1],{evidence:'unverified'})],undefined,'HOLD'));
 test('consent refusal denies',()=>denied([request('observe',[1])],fixture({consent:false}),'DENY'));
 test('missing consent holds',()=>denied([request('observe',[1])],fixture({consent:null}),'HOLD'));
 test('stale grant holds',()=>denied([request('observe',[1])],fixture({now:10}),'HOLD'));
 test('explicit grant deny',()=>{denied([request('observe',[1])],fixture({decision:'deny'}),'DENY');denied([null],fixture({decision:'deny'}),'DENY');});
 test('wrong edition session or source denies',()=>{for(const overrides of [{edition:other},{session:'elsewhere'},{source:'different'}])denied([request('observe',[1],overrides)],undefined,'DENY');});
 test('operation missing from grant denies',()=>denied([request('observe',[1]),request('create',[1,1])],fixture({allowed:['observe']}),'DENY'));
 test('unknown operation and caller-supplied allow flag hold',()=>{denied([request('constructor')],undefined,'HOLD');denied([request('observe',[1],{allowed:true})],undefined,'HOLD');});
 test('invalid numeric arguments and arity hold',()=>{for(const a of [[0,1],[1,0],[1,1.5],[13,1],[1,1,1],['1',1]])denied([request('create',a)],undefined,'HOLD');denied([request('step',[1,1,0])],undefined,'HOLD');denied([request('rotate',[360001])],undefined,'HOLD');});
 test('bounded plan count and encoding',()=>{for(const p of ['', '{}','[]','x'.repeat(16385),JSON.stringify(Array(33).fill(request('observe',[1])))]){const x=run(p);eq(x.status,'HOLD');eq(x.attempts,0);}});
 test('aggregate budget before execution',()=>{const x=exec(chain,fixture({budget:4}));eq(x.status,'HOLD');eq(x.reason,'budget');eq(x.attempts,0);check(x.cost>4);});
 test('conflicting state discards entire staged result',()=>{const x=exec([request('create',[1,2]),request('enter'),request('transfer',['studio'])]);eq(x.status,'HOLD');eq(x.attempts,3);eq(x.output,null);const fresh=exec([request('observe',[1])]);eq(fresh.output.state.surface,'garden');eq(fresh.output.state.dimension,2);});
 test('expired view rejects later operations and discards staged output',()=>{const x=exec([request('create',[1,1]),request('enter'),request('tick'),request('step',[1,0,0])]);eq(x.status,'HOLD');eq(x.attempts,4);eq(x.output,null);});
 test('explicit cancellation restores last committed pose',()=>{const x=exec([...chain,request('preview'),request('rotate',[90000]),request('cancel')]);eq(x.status,'PERMIT');eq(x.output.pose.angleTicks,90000);eq(x.output.pose.preview,false);});
 test('neutral recovery and exit maintain original planar position',()=>{const x=exec([request('move',[1,0]),...chain,request('neutral'),request('exit')]);eq(x.status,'PERMIT');eq(x.output.state.position,[1,0]);eq(x.output.pose,null);});
 test('mandatory check applies to every step',()=>{const x=exec([...chain,request('exit',[],{session:'untrusted'})]);eq(x.status,'DENY');eq(x.attempts,0);});
 test('detached summary does not modify a new fixture',()=>{const x=exec(chain);x.output.state.identity.id='changed';eq(exec(chain).output.state.identity.id,'avatar-001');});
 return {edition,groups:out.length,passed:out.filter(x=>x.pass).length,outcomes:out};
}
const result=simulate();console.log(JSON.stringify(result,null,2));if(result.passed!==result.groups)throw Error('guardrail simulation failed');
