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
  let consent=false,spent=0,last=decision('HOLD','enable-local-exercise');
  const recovery=new Set(['exit','cancel','neutral']);
  function authorize(op,args){
   // Bounded recovery operations may always be attempted on the local exercise; no new capability.
   if(recovery.has(op)&&policy[op].valid(args)){last=decision('PERMIT','local-recovery');return {...last};}
   last=checkRequest(request(op,args),fixture({consent,budget:limit}));
   if(last.status==='PERMIT'){const cost=policy[op].cost;if(spent+cost>limit)last=decision('HOLD','budget-exhausted');else spent+=cost;}
   return {...last};
  }
  return {authorize,enable:v=>{consent=v===true;last=decision(consent?'PERMIT':'DENY',consent?'local-exercise-enabled':'local-exercise-paused');},reset:()=>{spent=0;last=decision('HOLD','exercise-reset');},status:()=>({consent,spent,remaining:limit-spent,limit,...last})};
 }
 return {policy,fixture,checkRequest,request,createGate};
}
const api={createContract};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraGenesisGuard=api;
})(globalThis);
