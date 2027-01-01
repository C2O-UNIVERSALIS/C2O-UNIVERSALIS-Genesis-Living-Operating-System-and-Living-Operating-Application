/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned educational implementation. */
(function(root){
'use strict';
const guardApi=typeof module==='object'&&module.exports?require('./genesis-guard.js'):root.terraGenesisGuard;
const labels=Object.freeze(['east','north','west','south']),types=Object.freeze(['label','tone-description','texture-description']);
const copy=x=>JSON.parse(JSON.stringify(x)),CAP=8,MAX_TICK=3;
const source=Object.freeze({id:'awareness-educational-fixture',evidence:'synthetic-local-fixture'});
const cue=(id,label,type,value,expires=2)=>Object.freeze({id,label,type,value,expires});
const basic=Object.freeze([cue('a','east','label','triangle'),cue('b','east','tone-description','soft'),cue('c','north','texture-description','smooth'),cue('d','south','label','square')]);
const scenarios=Object.freeze({basic,conflict:Object.freeze([...basic,cue('e','east','label','circle')]),duplicate:Object.freeze([...basic,basic[0]]),mixed:Object.freeze([...basic,cue('e','east','label','circle',1)]),overload:Object.freeze([...basic,...Array.from({length:5},(_,i)=>cue('extra-'+i,'west','label','square'))]),invalid:Object.freeze([...basic,cue('bad','invalid','label','triangle')])});

function createExercise(edition,scenario='basic',limit=64){
 const c=guardApi.createContract(edition),{request,fixture,checkRequest}=c;
 if(!Object.hasOwn(scenarios,scenario))throw Error('unknown fixed fixture');
 const g=c.createReviewedGate('awareness',limit),records=scenarios[scenario];let tick=0,latest=null;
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
 function reset(confirmed){if(confirmed!==true)return g.declineReset();tick=0;latest=null;g.reset();return true;}
 return {read,advance,clear,enable,reset,transitionReceipt:()=>g.transitionReceipt(),transitionText:()=>g.transitionText()+g.lineageText(),snapshot:()=>({source:copy(source),records:copy(records),tick,latest:copy(latest),guard:g.status()})};
}

const titles=Object.freeze({basic:'Basic cues',conflict:'Conflicting cues',duplicate:'Duplicate cue',mixed:'Mixed expiry',overload:'Overloaded fixture',invalid:'Invalid fixture'});
function mount(doc,edition){
 const e=id=>doc.getElementById(id),fields=['aw-enabled','aw-fixture','aw-load','aw-read','aw-tick','aw-clear','aw-reset','aw-current','aw-clock','aw-result','aw-status','aw-budget',...labels.flatMap(l=>types.map(t=>'aw-'+l+'-'+t))];
 if(fields.some(id=>!e(id)))throw Error('awareness exercise missing control');
 let scenario='basic',ui=createExercise(edition,scenario);
 function render(message=''){
  const s=ui.snapshot(),g=s.guard,r=g.receipt;
  e('aw-current').textContent=titles[scenario]+' · '+s.records.length+' declared records (limit '+CAP+')';
  e('aw-clock').textContent='Manual tick '+s.tick+' / '+MAX_TICK;
  e('aw-read').disabled=!g.consent||g.remaining===0;e('aw-tick').disabled=!g.consent||g.remaining===0||s.tick>=MAX_TICK;e('aw-clear').disabled=s.latest===null;
  for(const label of labels)for(const type of types){
   const el=e('aw-'+label+'-'+type),cell=s.latest?.cells.find(x=>x.label===label&&x.type===type);
   el.setAttribute('data-status',cell?.status||'UNINSPECTED');el.textContent=cell?cell.status+(cell.values.length?' · '+cell.values.join(' / '):'')+(cell.duplicates?' · duplicates '+cell.duplicates:'')+(cell.stale?' · expired '+cell.stale:''):'Not inspected';
  }
  e('aw-result').textContent=message||(s.latest?'Synthetic summary at tick '+s.latest.tick+'. Missing information is not verified absence.':g.consent?'Inspect the fixture to produce a bounded summary.':'Closed local exercise. Enable to inspect invented cues.');
  e('aw-status').textContent=r?r.decision+' — '+r.reason.replaceAll('-',' ')+' · '+r.outcome.replaceAll('-',' ')+' · '+r.charged+' modeled units charged · synthetic fixture':g.status+' — '+g.reason.replaceAll('-',' ');
  e('aw-status').textContent+=ui.transitionText();e('aw-budget').textContent=g.remaining+' / '+g.limit+' modeled units remaining (awareness exercise only)';
 }
 const confirm=message=>doc.defaultView?.confirm?.(message)===true;
 e('aw-enabled').checked=false;e('aw-fixture').value='basic';
 e('aw-enabled').addEventListener('change',()=>{ui.enable(e('aw-enabled').checked===true);render();});
 e('aw-load').addEventListener('click',()=>{const candidate=e('aw-fixture').value;if(!Object.hasOwn(scenarios,candidate)){render('Unknown fixed fixture; unchanged.');return;}if(!confirm('Load a new fixed educational fixture? This clears the prior summary, resets its local clock and budget, and requires fresh opt-in.')){render('Fixture change cancelled. Exercise state preserved.');return;}scenario=candidate;ui=createExercise(edition,scenario);e('aw-enabled').checked=false;render('Fixed fixture loaded. Enable this new local exercise to inspect.');});
 e('aw-read').addEventListener('click',()=>{const ok=ui.read();render(ok?'Synthetic summary completed.':'Inspection held or refused; previous valid summary retained if present.');});
 e('aw-tick').addEventListener('click',()=>{const ok=ui.advance();render(ok?'Manual clock advanced. Inspect again for current evidence.':'Clock advance held or refused.');});
 e('aw-clear').addEventListener('click',()=>{const ok=ui.clear();render(ok?'Summary cleared without a modeled charge.':'No current summary to clear.');});
 e('aw-reset').addEventListener('click',()=>{if(!ui.reset(confirm('Reset this local awareness exercise? The summary, manual clock and modeled budget will reset.'))){render('Reset cancelled. Exercise state preserved.');return;}render('Awareness exercise reset.');});
 render();return {transitionReceipt:()=>ui.transitionReceipt(),snapshot:()=>ui.snapshot()};
}
const api={createExercise,mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraGenesisAwareness=api;
})(globalThis);
