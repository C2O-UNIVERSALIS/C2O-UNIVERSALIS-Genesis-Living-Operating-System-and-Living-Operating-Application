/* Kyle Alexander Steen — original project author. AI-assisted educational draft. */
(function(root){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
function createDemo(){
 const origin=Object.freeze({edition:'public',id:'origin-rectangle',version:1,width:2,height:3}),records=new Map();let now=0,seq=0;
 function create(depth,ttl){
  if(records.size>=16||!Number.isFinite(depth)||depth<=0||depth>100||!Number.isSafeInteger(ttl)||ttl<1||ttl>100)return null;
  const w=origin.width,h=origin.height,id='representation-'+(++seq);
  records.set(id,{id,originId:origin.id,sourceVersion:origin.version,depth,created:now,expires:now+ttl,status:'active',mesh:{vertices:[[0,0,0],[w,0,0],[w,h,0],[0,h,0],[0,0,depth],[w,0,depth],[w,h,depth],[0,h,depth]],faces:[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],volume:w*h*depth}});return id;
 }
 function tick(){if(now>=1000000)return false;now++;for(const v of records.values())if(v.status==='active'&&v.expires<=now){v.status='expired';delete v.mesh;}return true;}
 return {source:()=>clone(origin),now:()=>now,records:()=>[...records.values()].map(({mesh,...r})=>clone(r)),view:id=>{const v=records.get(id);return v&&v.status==='active'?clone(v):null;},create,recreate:id=>{const v=records.get(id);return v?create(v.depth,v.expires-v.created):null;},tick};
}
const api={createDemo};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraDimensionModel=api;
})(globalThis);
