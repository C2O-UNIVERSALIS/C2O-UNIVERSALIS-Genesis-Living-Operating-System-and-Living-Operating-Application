/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned educational implementation. */
(function(root){
'use strict';
const guardApi=typeof module==='object'&&module.exports?require('./genesis-guard.js'):root.terraGenesisGuard;
const orientation=typeof module==='object'&&module.exports?require('./dimension-orientation.js'):root.terraDimensionOrientation;
const {normal}=orientation,FULL=360000,labels=Object.freeze(['east','north','west','south']);
const source=Object.freeze({id:'unit-circle-educational-fixture',radius:1,evidence:'synthetic-local-fixture'});
const copy=x=>JSON.parse(JSON.stringify(x));
// Static educational coordinates only. Reuse shared synthetic inspection and free local recovery.
function createExercise(edition,limit=64){
 const c=guardApi.createContract(edition),{request,fixture,checkRequest}=c,g=c.createReviewedGate('circle',limit);let selected=null;
 function select(angle,r=request('inspect',[])){
  const d=checkRequest(r,fixture({consent:g.status().consent}));if(d.status!=='PERMIT')return g.reject(d.status,d.reason);
  if(r.op!=='inspect')return g.reject('HOLD','unsupported-coordinate-operation');
  if(!Number.isSafeInteger(angle)||Math.abs(angle)>FULL||normal(angle)%90000!==0)return g.reject('HOLD','invalid-fixed-coordinate');
  return g.execute('inspect',[],()=>{const n=normal(angle);selected={label:labels[n/90000],angleTicks:n,sourceId:source.id,evidence:source.evidence};return copy(selected);});
 }
 function clear(){return g.execute('cancel',[],()=>{if(selected===null)return false;selected=null;return true;});}
 function enable(v){if(v!==true)selected=null;g.enable(v===true);}
 function reset(confirmed){if(confirmed!==true)return g.declineReset();selected=null;g.reset();return true;}
 return {select,clear,enable,reset,transitionReceipt:()=>g.transitionReceipt(),transitionText:()=>g.transitionText()+g.lineageText(),snapshot:()=>({source:copy(source),selection:copy(selected),guard:g.status()})};
}

function mount(doc,edition){
 const e=id=>doc.getElementById(id),ui=createExercise(edition);
 let inputAngle=null;
 const fields=['circle-enabled','circle-angle','circle-inspect','circle-clear','circle-reset','circle-result','circle-status','circle-budget','circle-selection',...labels.map(x=>'circle-'+x)];
 if(fields.some(id=>!e(id)))throw Error('circle exercise missing control');
 function render(message=''){
  const {selection:s,guard:g}=ui.snapshot(),r=g.receipt;
  e('circle-inspect').disabled=!g.consent||g.remaining===0;e('circle-angle').disabled=!g.consent||g.remaining===0;e('circle-clear').disabled=s===null;
  for(const label of labels)e('circle-'+label).setAttribute('data-selected',String(s?.label===label));
  e('circle-selection').textContent=s?'Selected fixed label: '+s.label+' ('+s.angleTicks/1000+'°)':'No coordinate selected';
  e('circle-result').textContent=message||(s?'Synthetic observation: '+inputAngle/1000+'° ≡ '+s.angleTicks/1000+'° ('+s.label+'). Same fixed coordinate.':g.consent?'Choose one of the fixed angular labels.':'Closed local exercise. Enable to inspect a coordinate.');
  e('circle-status').textContent=r?r.decision+' — '+r.reason.replaceAll('-',' ')+' · '+r.outcome.replaceAll('-',' ')+' · '+r.charged+' modeled units charged · synthetic fixture':g.status+' — '+g.reason.replaceAll('-',' ');
  e('circle-status').textContent+=ui.transitionText();e('circle-budget').textContent=g.remaining+' / '+g.limit+' modeled units remaining (this circle exercise only)';
 }
 e('circle-enabled').checked=false;
 e('circle-enabled').addEventListener('change',()=>{const enabled=e('circle-enabled').checked===true;ui.enable(enabled);if(!enabled)inputAngle=null;render();});
 e('circle-inspect').addEventListener('click',()=>{const raw=e('circle-angle').value,angle=/^-?\d+$/.test(raw)?Number(raw):NaN;const selected=ui.select(angle);if(selected){inputAngle=angle;render();}else render('Selection refused or held. Existing selection unchanged.');});
 e('circle-clear').addEventListener('click',()=>{const ok=ui.clear();if(ok)inputAngle=null;render(ok?'Selection cleared. No modeled units charged.':'No selection to clear.');});
 e('circle-reset').addEventListener('click',()=>{const confirmed=doc.defaultView?.confirm?.('Reset this local circle exercise? The selected coordinate will be cleared and its modeled budget restored.')===true;if(!ui.reset(confirmed)){render('Reset cancelled. Exercise state preserved.');return;}inputAngle=null;e('circle-angle').value='0';render('Circle exercise reset.');});
 render();return ui;
}
const api={createExercise,mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraGenesisCircle=api;
})(globalThis);
