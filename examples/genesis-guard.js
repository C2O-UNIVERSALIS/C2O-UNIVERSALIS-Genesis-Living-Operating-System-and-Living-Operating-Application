/* Kyle Alexander Steen — project founder and research author. AI-assisted local fixture controls. */
(function(root){
'use strict';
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
 // Only local UI closures use this meter. It is not an authenticated grant or hostile-code boundary.
 function createGate(limit=64){
  if(!integer(limit,1,64))throw Error('fixture budget');
  let consent=false,spent=0,last=decision('HOLD','enable-local-exercise'),receipt=null;
  const recovery=new Set(['exit','cancel','neutral']);
  const classify=(op,args)=>recovery.has(op)&&policy[op].valid(args)?decision('PERMIT','local-recovery'):checkRequest(request(op,args),fixture({consent,budget:limit}));
  const remaining=()=>limit-spent;
  function record(d,outcome,before){
   last=d;receipt={evidence:'synthetic-local-fixture',decision:d.status,reason:d.reason,outcome,before,after:remaining(),charged:before-remaining()};
  }
  function reserve(operations){
   let cost=0;
   for(const [op,args] of operations){const d=classify(op,args);if(d.status!=='PERMIT')return d;if(!recovery.has(op))cost+=policy[op].cost;}
   if(cost>remaining())return decision('HOLD','budget-exhausted');
   spent+=cost;return decision('PERMIT',operations.length===1&&recovery.has(operations[0][0])?'local-recovery':'bounded-fixture');
  }
  const refused=d=>d.status==='DENY'?'refused':'held';
  // Legacy authorization-only callers receive no claim of completed execution.
  function authorize(op,args){const before=remaining(),d=reserve([[op,args]]);record(d,d.status==='PERMIT'?'not-attempted':refused(d),before);return {...d};}
  function executeReserved(operations,action){
   const before=remaining(),d=reserve(operations);
   if(d.status!=='PERMIT'){record(d,refused(d),before);return false;}
   try{const value=action();record(d,value===false||value==null?'not-applied':'applied',before);return value;}
   catch(error){record(d,'not-confirmed',before);throw error;}
  }
  const execute=(op,args,action)=>executeReserved([[op,args]],action);
  // Synchronous bounded two-component reservation. No partial charge on insufficient aggregate budget.
  const executePair=(chestDelta,headDelta,action)=>executeReserved([['rotate',[chestDelta]],['rotate',[headDelta]]],action);
  function reject(status,reason){if(status!=='HOLD'&&status!=='DENY')throw Error('invalid refusal');const d=decision(status,reason);record(d,refused(d),remaining());return false;}
  return {authorize,execute,executePair,reject,enable:v=>{consent=v===true;last=decision(consent?'PERMIT':'DENY',consent?'local-exercise-enabled':'local-exercise-paused');receipt=null;},reset:()=>{spent=0;last=decision('HOLD','exercise-reset');receipt=null;},status:()=>({consent,spent,remaining:remaining(),limit,...last,receipt:receipt?{...receipt}:null})};
 }
 return {policy,fixture,checkRequest,request,createGate};
}
const api={createContract};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraGenesisGuard=api;
})(globalThis);
