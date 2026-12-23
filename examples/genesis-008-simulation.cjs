/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned synthetic simulation. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path'),base=process.argv[2]||__dirname;
const load=n=>require(path.resolve(base,n+'.js')),edition=load('dimension-model').createDemo().source().edition;
const c=load('genesis-guard').createContract(edition),{request,fixture,checkRequest}=c;
const {normal}=load('dimension-orientation'),circle=load('genesis-circle');
const labels=Object.freeze(['east','north','west','south']),types=Object.freeze(['label','tone-description','texture-description']);
const copy=x=>JSON.parse(JSON.stringify(x)),CAP=8,MAX_TICK=3;
const source=Object.freeze({id:'awareness-educational-fixture',evidence:'synthetic-local-fixture'});
const cue=(id,label,type,value,expires=2)=>Object.freeze({id,label,type,value,expires});
const basic=Object.freeze([cue('a','east','label','triangle'),cue('b','east','tone-description','soft'),cue('c','north','texture-description','smooth'),cue('d','south','label','square')]);
const scenarios=Object.freeze({basic,conflict:Object.freeze([...basic,cue('e','east','label','circle')]),duplicate:Object.freeze([...basic,basic[0]]),mixed:Object.freeze([...basic,cue('e','east','label','circle',1)]),overload:Object.freeze([...basic,...Array.from({length:5},(_,i)=>cue('extra-'+i,'west','label','square'))]),invalid:Object.freeze([...basic,cue('bad','invalid','label','triangle')])});
function exercise(scenario='basic',limit=64){
 if(!Object.hasOwn(scenarios,scenario))throw Error('unknown fixed fixture');
 const g=c.createGate(limit),records=scenarios[scenario];let tick=0,latest=null;
 function valid(r){return labels.includes(r.label)&&types.includes(r.type)&&typeof r.id==='string'&&typeof r.value==='string'&&Number.isSafeInteger(r.expires)&&r.expires>=1&&r.expires<=MAX_TICK;}
 function pre(op,r){const d=checkRequest(r,fixture({consent:g.status().consent}));if(d.status!=='PERMIT')return g.reject(d.status,d.reason);if(r.op!==op)return g.reject('HOLD','unsupported-awareness-operation');return true;}
 function read(r=request('inspect',[])){
  if(!pre('inspect',r))return false;
  if(records.length>CAP)return g.reject('HOLD','fixture-capacity');
  if(!records.every(valid))return g.reject('HOLD','invalid-fixed-cue');
  return g.execute('inspect',[],()=>{
   const cells=[];
   for(const label of labels)for(const type of types){
    const matching=records.filter(x=>x.label===label&&x.type===type),active=matching.filter(x=>x.expires>tick),stale=matching.length-active.length;
    const distinct=new Map();for(const x of active){const k=JSON.stringify([x.id,x.label,x.type,x.value,x.expires]);distinct.set(k,x);}
    const values=[...new Set([...distinct.values()].map(x=>x.value))].sort();
    cells.push({label,type,status:values.length>1?'CONFLICT':values.length===1?'OBSERVED':stale?'STALE':'UNKNOWN',values,duplicates:active.length-distinct.size,stale});
   }latest={source:copy(source),tick,cells};return copy(latest);
  });
 }
 function advance(r=request('tick',[])){if(!pre('tick',r))return false;if(tick>=MAX_TICK)return g.reject('HOLD','clock-limit');return g.execute('tick',[],()=>{tick++;latest=null;return true;});}
 function clear(){return g.execute('cancel',[],()=>{if(!latest)return false;latest=null;return true;});}
 function enable(v){if(v!==true)latest=null;g.enable(v===true);}
 function reset(confirmed){if(confirmed!==true)return false;tick=0;latest=null;g.reset();return true;}
 return {read,advance,clear,enable,reset,snapshot:()=>({source:copy(source),records:copy(records),tick,latest:copy(latest),guard:g.status()})};
}
function ready(s='basic',limit=64){const e=exercise(s,limit);e.enable(true);return e;}
function cell(s,l,t){return s.cells.find(x=>x.label===l&&x.type===t);}
function receipt(e,d,o,n){const r=e.snapshot().guard.receipt;a.equal(r.decision,d);a.equal(r.outcome,o);a.equal(r.charged,n);a.equal(r.before-r.after,n);a.equal(r.evidence,'synthetic-local-fixture');return r;}
const outcomes=[];function test(id,fn){try{fn();outcomes.push({id,pass:true});}catch(e){outcomes.push({id,pass:false,error:e.message});}}
test('coordinate labels agree with live GEN-007 stationary circle',()=>{const x=circle.createExercise(edition);x.enable(true);for(let i=0;i<4;i++){a.equal(normal(i*90000+360000),i*90000);a.equal(x.select(i*90000).label,labels[i]);}});
test('closed exercise denies read and leaves state unmodified',()=>{const e=exercise();a.equal(e.read(),false);a.equal(e.snapshot().latest,null);receipt(e,'DENY','refused',0);});
test('multimodal finite summary of 12 declared cells with independent cue values',()=>{const e=ready(),s=e.read();a.equal(s.cells.length,12);a.equal(cell(s,'east','label').status,'OBSERVED');a.deepEqual(cell(s,'east','tone-description').values,['soft']);a.deepEqual(cell(s,'north','texture-description').values,['smooth']);a.equal(s.cells.filter(x=>x.status==='OBSERVED').length,4);receipt(e,'PERMIT','applied',1);});
test('missing data is UNKNOWN rather than absence',()=>{const s=ready().read(),x=cell(s,'west','label');a.equal(x.status,'UNKNOWN');a.deepEqual(x.values,[]);a.equal(s.cells.filter(x=>x.status==='UNKNOWN').length,8);});
test('conflicting declared values are retained and flagged',()=>{const e=ready('conflict'),x=cell(e.read(),'east','label');a.equal(x.status,'CONFLICT');a.deepEqual(x.values,['circle','triangle']);a.equal(x.duplicates,0);});
test('exact duplicate fixture entry explicitly counted, not invented conflict',()=>{const x=cell(ready('duplicate').read(),'east','label');a.equal(x.status,'OBSERVED');a.deepEqual(x.values,['triangle']);a.equal(x.duplicates,1);});
test('mixed fresh and stale evidence: stale value excluded but count visible',()=>{const e=ready('mixed');a.equal(cell(e.read(),'east','label').status,'CONFLICT');a.ok(e.advance());a.equal(e.snapshot().latest,null);const x=cell(e.read(),'east','label');a.equal(x.status,'OBSERVED');a.deepEqual(x.values,['triangle']);a.equal(x.stale,1);});
test('expired evidence STALE differs from UNKNOWN',()=>{const e=ready();a.ok(e.advance());a.ok(e.advance());const s=e.read();a.equal(cell(s,'east','label').status,'STALE');a.deepEqual(cell(s,'east','label').values,[]);a.equal(cell(s,'west','label').status,'UNKNOWN');});
test('capacity excess holds entire summary, no silent truncation/debit',()=>{const e=ready('overload'),b=e.snapshot();a.equal(b.records.length,9);a.equal(e.read(),false);a.deepEqual(e.snapshot().records,b.records);a.equal(e.snapshot().latest,null);receipt(e,'HOLD','held',0);});
test('invalid fixture cue holds with no mutation',()=>{const e=ready('invalid'),b=e.snapshot();a.equal(e.read(),false);a.deepEqual(e.snapshot().records,b.records);receipt(e,'HOLD','held',0);});
test('read and data snapshots are detached; original fixture preserved',()=>{const e=ready(),b=e.snapshot(),s=e.read();s.cells[0].values.push('wrong');const snap=e.snapshot();snap.records[0].value='changed';snap.latest.cells[0].status='changed';a.deepEqual(e.snapshot().records,b.records);a.deepEqual(cell(e.snapshot().latest,'east','label').values,['triangle']);a.equal(cell(e.snapshot().latest,'east','label').status,'OBSERVED');});
test('wrong edition, session and source deny',()=>{const e=ready();for(const o of [{edition:edition==='private'?'public':'private'},{session:'wrong'},{source:'wrong'}]){a.equal(e.read(request('inspect',[],o)),false);receipt(e,'DENY','refused',0);}a.equal(e.snapshot().latest,null);});
test('all seven prohibited purposes refused',()=>{const e=ready();for(const purpose of ['military','weaponry','harm','destruction','coercion','unauthorized-surveillance','nuclear']){a.equal(e.read(request('inspect',[],{purpose})),false);receipt(e,'DENY','refused',0);}a.equal(e.snapshot().latest,null);});
test('unknown purpose, evidence, malformed schema and unsupported operation hold',()=>{const e=ready();for(const r of [null,{},request('inspect',[1]),request('inspect',[],{purpose:'unknown'}),request('inspect',[],{evidence:'verified'}),request('rotate',[90000])]){a.equal(e.read(r),false);receipt(e,'HOLD','held',0);}});
test('ungranted or stale synthetic authority denied/held by existing contract',()=>{const r=request('inspect',[]);a.equal(checkRequest(r,fixture({allowed:[]})).status,'DENY');a.equal(checkRequest(r,fixture({now:10})).status,'HOLD');});
test('clock advancement costs one, max clock holds without change',()=>{const e=ready();for(let i=0;i<3;i++){a.ok(e.advance());receipt(e,'PERMIT','applied',1);}a.equal(e.snapshot().tick,3);a.equal(e.advance(),false);receipt(e,'HOLD','held',0);a.equal(e.snapshot().tick,3);});
test('budget exhaustion preserves previous summary and allows free clear',()=>{const e=ready('basic',1);e.read();const b=e.snapshot();a.equal(e.read(),false);receipt(e,'HOLD','held',0);a.deepEqual(e.snapshot().latest,b.latest);a.ok(e.clear());receipt(e,'PERMIT','applied',0);a.equal(e.snapshot().latest,null);a.equal(e.snapshot().guard.remaining,0);});
test('empty clear is permitted without falsely claiming applied result',()=>{const e=ready();a.equal(e.clear(),false);receipt(e,'PERMIT','not-applied',0);});
test('pause clears displayed result, refuses read and tick, explicit resume',()=>{const e=ready();e.read();e.enable(false);a.equal(e.snapshot().latest,null);a.equal(e.read(),false);receipt(e,'DENY','refused',0);a.equal(e.advance(),false);receipt(e,'DENY','refused',0);e.enable(true);a.ok(e.read());receipt(e,'PERMIT','applied',1);});
test('declined reset preserves state; confirmed reset restores clock/budget and clears presentation',()=>{const e=ready();e.advance();e.read();const b=e.snapshot();for(const value of [false,'true',undefined]){a.equal(e.reset(value),false);a.deepEqual(e.snapshot(),b);}a.ok(e.reset(true));const s=e.snapshot();a.equal(s.tick,0);a.equal(s.latest,null);a.equal(s.guard.remaining,64);a.deepEqual(s.records,b.records);});
test('confirmed reset cannot grant opt-in',()=>{const e=exercise();a.ok(e.reset(true));a.equal(e.snapshot().guard.consent,false);a.equal(e.read(),false);receipt(e,'DENY','refused',0);});
test('local session isolation and detached receipt without cue data or history',()=>{const x=ready(),y=ready();x.read();a.equal(y.snapshot().latest,null);a.equal(y.snapshot().guard.spent,0);const r=receipt(x,'PERMIT','applied',1);a.deepEqual(Object.keys(r).sort(),['after','before','charged','decision','evidence','outcome','reason']);r.outcome='changed';a.equal(x.snapshot().guard.receipt.outcome,'applied');});
const result={edition,scope:'invented local cue categories, stationary coordinate labels; no physical sensing',groups:outcomes.length,passed:outcomes.filter(x=>x.pass).length,labels:4,cueTypes:3,summaryCells:12,recordCap:CAP,maxTick:MAX_TICK,inspectionCost:c.policy.inspect.cost,outcomes};console.log(JSON.stringify(result));if(result.passed!==result.groups)process.exitCode=1;
