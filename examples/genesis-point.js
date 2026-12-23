/* Kyle Alexander Steen — original project author. AI-assisted local point example. */
(function(root){
'use strict';
const guardApi=typeof module==='object'&&module.exports?require('./genesis-guard.js'):root.terraGenesisGuard;
const c=guardApi.createContract('public');
function point(optIn,n){if(c.checkRequest(c.request('observe',[n]),c.fixture({consent:optIn})).status!=='PERMIT')return null;return {identifier:'example-origin',intrinsicDimension:0,coordinates:Array(n).fill(0)};}
function mount(doc){const opt=doc.getElementById('observe'),n=doc.getElementById('dimensions'),out=doc.getElementById('result'),gate=c.createReviewedGate('point');opt.checked=false;
 function render(){const enabled=opt.checked===true;if(!enabled){out.textContent='Closed model: no representation returned.'+gate.transitionText()+gate.lineageText();return;}const x=gate.execute('observe',[Number(n.value)],()=>point(true,Number(n.value)));const d=gate.status();out.textContent=x?'Synthetic observation · Origin: '+x.identifier+' | coordinates: ('+x.coordinates.join(', ')+') | intrinsic dimension: 0 | '+gate.status().remaining+' modeled units remaining.':d.status+' — '+d.reason.replaceAll('-',' ')+' · '+d.receipt.outcome.replaceAll('-',' ')+'. No representation returned.';out.textContent+=gate.transitionText()+gate.lineageText();}
 opt.addEventListener('change',()=>{gate.enable(opt.checked===true);render();});n.addEventListener('change',render);render();
 return {transitionReceipt:()=>gate.transitionReceipt(),status:()=>gate.status()};}
if(typeof module==='object'&&module.exports)module.exports={point,mount};else root.terraPoint={point,mount};
})(globalThis);
