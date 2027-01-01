/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned local simulation. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path'),base=process.argv[2]||__dirname;
const load=n=>require(path.resolve(base,n+'.js'));
const {normal,direction}=load('dimension-orientation'),edition=load('dimension-model').createDemo().source().edition;
const c=load('genesis-guard').createContract(edition),{request,fixture,checkRequest}=c;
const FULL=360000,TOL=1e-12,labels=Object.freeze(['east','north','west','south']);
const source=Object.freeze({id:'unit-circle-educational-fixture',radius:1,evidence:'synthetic-local-fixture'});
const copy=x=>JSON.parse(JSON.stringify(x)),outcomes=[];
let maxNormError=0,maxPeriodicityError=0;
function test(id,fn){try{fn();outcomes.push({id,pass:true});}catch(e){outcomes.push({id,pass:false,error:e.message});}}
// Stationary four-label diagram; no movement, emitted objects, physical or sensing capability.
function exercise(limit=64){
 const g=c.createGate(limit);let selected=null;
 function select(angle,r=request('inspect',[])){
  const d=checkRequest(r,fixture({consent:g.status().consent}));if(d.status!=='PERMIT')return g.reject(d.status,d.reason);
  if(r.op!=='inspect')return g.reject('HOLD','unsupported-coordinate-operation');
  if(!Number.isSafeInteger(angle)||Math.abs(angle)>FULL||normal(angle)%90000!==0)return g.reject('HOLD','invalid-fixed-coordinate');
  return g.execute('inspect',[],()=>{const n=normal(angle);selected={label:labels[n/90000],angleTicks:n,sourceId:source.id,evidence:source.evidence};return copy(selected);});
 }
 function clear(){return g.execute('cancel',[],()=>{if(selected===null)return false;selected=null;return true;});}
 function enable(v){if(v!==true)selected=null;g.enable(v===true);}
 function reset(confirmed){if(confirmed!==true)return false;selected=null;g.reset();return true;}
 return {select,clear,enable,reset,snapshot:()=>({source:copy(source),selection:copy(selected),guard:g.status()})};
}
function ready(limit=64){const e=exercise(limit);e.enable(true);return e;}
function receipt(e,decision,outcome,charged){const r=e.snapshot().guard.receipt;a.equal(r.decision,decision);a.equal(r.outcome,outcome);a.equal(r.charged,charged);a.equal(r.before-r.after,charged);a.equal(r.evidence,'synthetic-local-fixture');return r;}
test('four fixed cardinal coordinates',()=>{const expected=[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]];for(let i=0;i<4;i++)direction(i*90000).forEach((x,j)=>a.ok(Math.abs(x-expected[i][j])<=TOL));});
test('full-cycle boundary recurrence',()=>{for(const t of [-FULL,0,FULL]){a.equal(normal(t),0);a.deepEqual(direction(t),[1,0,0]);}a.equal(normal(-90000),270000);});
test('360 sampled unit circle norm and coterminal equivalence',()=>{for(let deg=0;deg<360;deg++){const t=deg*1000,neg=t-FULL;a.equal(normal(t),normal(neg));const p=direction(t),q=direction(neg);maxNormError=Math.max(maxNormError,Math.abs(Math.hypot(...p)-1));maxPeriodicityError=Math.max(maxPeriodicityError,Math.hypot(...p.map((x,i)=>x-q[i])));}a.ok(maxNormError<=TOL);a.ok(maxPeriodicityError<=TOL);});
test('closed guard denies selection',()=>{const e=exercise();a.equal(e.select(0),false);a.equal(e.snapshot().selection,null);receipt(e,'DENY','refused',0);});
test('four fixed labels, one modeled unit per admitted inspection',()=>{const e=ready();for(let i=0;i<4;i++){const s=e.select(i*90000);a.equal(s.label,labels[i]);a.equal(s.angleTicks,i*90000);a.equal(s.sourceId,source.id);receipt(e,'PERMIT','applied',1);}a.equal(e.snapshot().guard.spent,4);});
test('coterminal static selections identical',()=>{const e=ready(),p=e.select(0);a.deepEqual(e.select(FULL),p);a.deepEqual(e.select(-FULL),p);a.deepEqual(e.select(-90000),e.select(270000));a.equal(e.snapshot().guard.spent,5);});
test('source identity and geometry unchanged; detached copies',()=>{const e=ready(),s=e.snapshot().source,sel=e.select(180000);sel.label='changed';const x=e.snapshot();x.source.radius=99;x.selection.angleTicks=5;a.deepEqual(e.snapshot().source,s);a.equal(e.snapshot().selection.label,'west');a.equal(e.snapshot().selection.angleTicks,180000);a.ok(e.clear());a.deepEqual(e.snapshot().source,s);});
test('malformed, outside bound or non-cardinal holds without charge',()=>{const e=ready();e.select(0);for(const x of [NaN,Infinity,-Infinity,360001,-360001,0.5,'0',null,{},45000]){const b=e.snapshot();a.equal(e.select(x),false);a.deepEqual(e.snapshot().selection,b.selection);receipt(e,'HOLD','held',0);}});
test('wrong edition/session/source denied',()=>{const e=ready();e.select(0);for(const o of [{edition:edition==='private'?'public':'private'},{session:'wrong'},{source:'wrong'}]){const b=e.snapshot();a.equal(e.select(90000,request('inspect',[],o)),false);a.deepEqual(e.snapshot().selection,b.selection);receipt(e,'DENY','refused',0);}});
test('seven prohibited purposes denied',()=>{const e=ready();for(const purpose of ['military','weaponry','harm','destruction','coercion','unauthorized-surveillance','nuclear']){a.equal(e.select(0,request('inspect',[],{purpose})),false);a.equal(e.snapshot().selection,null);receipt(e,'DENY','refused',0);}});
test('unknown purpose and evidence hold',()=>{const e=ready();for(const o of [{purpose:'unknown'},{evidence:'verified'}]){a.equal(e.select(90000,request('inspect',[],o)),false);receipt(e,'HOLD','held',0);}});
test('invalid schema and non-inspection operation hold',()=>{const e=ready();for(const r of [null,{},request('inspect',[1]),request('create',[1,1]),request('rotate',[90000])]){a.equal(e.select(0,r),false);receipt(e,'HOLD','held',0);}a.equal(e.snapshot().selection,null);});
test('stale, unresolved or ungranted fixture authority',()=>{const r=request('inspect',[]);a.equal(checkRequest(r,fixture({now:10})).status,'HOLD');a.equal(checkRequest(r,fixture({decision:'hold'})).status,'HOLD');a.equal(checkRequest(r,fixture({allowed:[]})).status,'DENY');});
test('budget exhaustion preserves selection; free clear recovery',()=>{const e=ready(1);e.select(90000);const b=e.snapshot();a.equal(e.select(180000),false);a.deepEqual(e.snapshot().selection,b.selection);receipt(e,'HOLD','held',0);a.ok(e.clear());a.equal(e.snapshot().selection,null);receipt(e,'PERMIT','applied',0);a.equal(e.snapshot().guard.remaining,0);});
test('empty recovery is permitted but not applied',()=>{const e=ready();a.equal(e.clear(),false);receipt(e,'PERMIT','not-applied',0);});
test('pause clears selection, denies action, resume opt-in',()=>{const e=ready();e.select(90000);const b=e.snapshot().guard.remaining;e.enable(false);a.equal(e.snapshot().selection,null);a.equal(e.select(0),false);receipt(e,'DENY','refused',0);a.equal(e.snapshot().guard.remaining,b);e.enable(true);a.ok(e.select(0));receipt(e,'PERMIT','applied',1);});
test('reset decline preserves state and confirmed reset restores budget',()=>{const e=ready();e.select(180000);const b=e.snapshot();for(const v of [false,undefined,'true']){a.equal(e.reset(v),false);a.deepEqual(e.snapshot(),b);}a.ok(e.reset(true));a.equal(e.snapshot().selection,null);a.deepEqual(e.snapshot().source,b.source);a.equal(e.snapshot().guard.remaining,64);a.equal(e.snapshot().guard.consent,true);});
test('confirmed reset while paused does not opt in',()=>{const e=exercise();a.ok(e.reset(true));a.equal(e.snapshot().guard.consent,false);a.equal(e.select(0),false);receipt(e,'DENY','refused',0);});
test('separate exercise selection and meter',()=>{const x=ready(),y=ready();x.select(270000);a.equal(y.snapshot().selection,null);a.equal(y.snapshot().guard.spent,0);a.deepEqual(x.snapshot().source,y.snapshot().source);});
test('synthetic receipt contains no raw arguments or history and is detached',()=>{const e=ready();e.select(90000);const r=receipt(e,'PERMIT','applied',1);a.deepEqual(Object.keys(r).sort(),['after','before','charged','decision','evidence','outcome','reason']);r.outcome='changed';a.equal(e.snapshot().guard.receipt.outcome,'applied');});
const result={edition,scope:'stationary unit-circle educational labels only',groups:outcomes.length,passed:outcomes.filter(x=>x.pass).length,sampledAngles:360,maxNormError,maxPeriodicityError,tolerance:TOL,modeledInspectionCost:c.policy.inspect.cost,outcomes};console.log(JSON.stringify(result));if(result.passed!==result.groups)process.exitCode=1;
