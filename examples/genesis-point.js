/* Kyle Alexander Steen — original project author. AI-assisted educational draft. */
(function(root){
'use strict';
function point(optIn,n){if(optIn!==true||!Number.isInteger(n)||n<0||n>3)return null;return {identifier:'example-origin',intrinsicDimension:0,coordinates:Array(n).fill(0)};}
function mount(doc){const opt=doc.getElementById('observe'),n=doc.getElementById('dimensions'),out=doc.getElementById('result');function render(){const x=point(opt.checked,Number(n.value));out.textContent=x?'Origin: '+x.identifier+' | coordinates: ('+x.coordinates.join(', ')+') | intrinsic dimension: '+x.intrinsicDimension:'Closed model: no representation returned.';}opt.addEventListener('change',render);n.addEventListener('change',render);render();}
if(typeof module==='object'&&module.exports)module.exports={point,mount};else root.terraPoint={point,mount};
})(globalThis);
