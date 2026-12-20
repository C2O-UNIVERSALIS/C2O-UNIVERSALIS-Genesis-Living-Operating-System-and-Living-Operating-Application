/* Kyle Alexander Steen — original project author. AI-assisted educational geometry example. */
'use strict';
const model=require("./dimension-model.js"),interaction=require("./dimension-interaction.js"),avatarApi=require("./dimension-avatar.js");
const copy=x=>JSON.parse(JSON.stringify(x));
const FULL=360000,normalize=t=>((t%FULL)+FULL)%FULL;
const valid=t=>Number.isSafeInteger(t)&&Math.abs(t)<=FULL;
const angle=t=>normalize(t)*Math.PI/180000;
const rotate=(p,t)=>{const c=Math.cos(angle(t)),s=Math.sin(angle(t));return [p[0]*c-p[1]*s,p[0]*s+p[1]*c,p[2]];};
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
// Abstract geometric components, not a human or mechanical joint model.
const geometry=Object.freeze({head:Object.freeze([0,0,0.9]),chest:Object.freeze([0,0,0.45]),panel:Object.freeze([0.25,0,0]),vertices:Object.freeze([[-0.25,-0.15,0],[0.25,-0.15,0],[0.25,0.15,0],[-0.25,0.15,0]].map(Object.freeze))});
function rig(avatar){
 const edition=avatar.edition;let attached=null,committed=0,preview=null;
 const allowed=(e,a)=>e===edition&&a===true;
 const key=s=>JSON.stringify([s.identity.id,s.identity.edition,s.view.surface,s.view.id]);
 function sync(){
  const s=avatar.state(edition,true);
  if(s.dimension!==3){attached=null;committed=0;preview=null;return null;}
  const k=key(s);if(attached!==k){attached=k;committed=0;preview=null;}return s;
 }
 function snapshot(e,a){
  const s=sync();if(!s||!allowed(e,a))return null;
  const yaw=preview===null?committed:preview,chest=add(s.position,geometry.chest),head=add(s.position,geometry.head);
  return copy({identity:s.identity,view:s.view,root:s.position,angleTicks:yaw,committedTicks:committed,preview:preview!==null,
   head:{id:'head',center:head,yaw:0},chest:{id:'chest',center:chest,yaw,vertices:geometry.vertices.map(v=>add(chest,rotate(v,yaw)))},
   panel:{id:'chest-panel',center:add(chest,rotate(geometry.panel,yaw)),yaw}});
 }
 function start(e,a){if(!sync()||!allowed(e,a)||preview!==null)return false;preview=committed;return true;}
 function turn(delta,e,a){if(!sync()||!allowed(e,a)||preview===null||!valid(delta))return false;preview=normalize(preview+delta);return true;}
 function commit(e,a){if(!sync()||!allowed(e,a)||preview===null)return false;committed=preview;preview=null;return true;}
 function cancel(e,a){if(!sync()||!allowed(e,a)||preview===null)return false;preview=null;return true;}
 function neutral(e,a){if(!sync()||!allowed(e,a))return false;committed=0;preview=null;return true;}
 return {snapshot,start,turn,commit,cancel,neutral};
}
function simulate(){
 const outcomes=[];let maxDistanceError=0,closureError=0;
 const assert=(x,m='expectation failed')=>{if(!x)throw Error(m);};
 const eq=(a,b)=>assert(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({actual:a,expected:b}));
 const near=(a,b)=>assert(dist(a,b)<1e-12,'geometry mismatch');
 const test=(name,fn)=>{try{fn();outcomes.push({name,pass:true});}catch(e){outcomes.push({name,pass:false,error:e.message});}};
 function fixture(life=3){const av=avatarApi.createAvatar(model,interaction),e=av.edition,other=e==='private'?'public':'private',v=av.create(3,life,e,true);assert(av.enter(v,e,true));const r=rig(av),s=()=>r.snapshot(e,true);return {av,e,other,v,r,s};}
 test('identity and fixed head through 90 degree component turn',()=>{const {e,r,s}=fixture(),before=s();assert(r.start(e,true));assert(r.turn(90000,e,true));const after=s();eq(after.identity,before.identity);eq(after.root,before.root);eq(after.head,before.head);eq(after.chest.id,before.chest.id);eq(after.chest.center,before.chest.center);eq(after.angleTicks,90000);near(after.panel.center,add(after.chest.center,[0,0.25,0]));});
 test('full turn returns canonical orientation',()=>{const {e,r,s}=fixture(),before=s();assert(r.start(e,true));assert(r.turn(FULL,e,true));assert(r.commit(e,true));eq(s(),before);});
 test('negative and positive wraparound are reversible',()=>{const {e,r,s}=fixture(),before=s();assert(r.start(e,true));assert(r.turn(-90000,e,true));eq(s().angleTicks,270000);assert(r.turn(90000,e,true));assert(r.commit(e,true));eq(s(),before);});
 test('component dimensions and rigid distance preserved across 360 angles',()=>{const {e,r,s}=fixture(),v=s().chest.vertices;assert(r.start(e,true));for(let step=0;step<360;step++){const w=s().chest.vertices;for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const err=Math.abs(dist(v[i],v[j])-dist(w[i],w[j]));maxDistanceError=Math.max(maxDistanceError,err);assert(err<1e-12);}assert(r.turn(1000,e,true));}eq(s().angleTicks,0);});
 test('hierarchy moves chest child but not sibling head',()=>{const {e,r,s}=fixture(),before=s();assert(r.start(e,true));assert(r.turn(180000,e,true));const after=s();near(after.panel.center,add(after.chest.center,[-0.25,0,0]));eq(after.head,before.head);eq(after.panel.yaw,180000);});
 test('repeated rotations have no cumulative position drift',()=>{const {e,r,s}=fixture(),before=s();assert(r.start(e,true));for(let j=0;j<3600;j++)assert(r.turn(100,e,true));assert(r.commit(e,true));s().chest.vertices.forEach((v,i)=>closureError=Math.max(closureError,dist(v,before.chest.vertices[i])));eq(s(),before);});
 test('cancel restores last committed orientation',()=>{const {e,r,s}=fixture();assert(r.start(e,true));assert(r.turn(45000,e,true));assert(r.commit(e,true));const checkpoint=s();assert(r.start(e,true));assert(r.turn(90000,e,true));assert(r.cancel(e,true));eq(s(),checkpoint);});
 test('neutral restoration discards pending and committed rotation',()=>{const {e,r,s}=fixture(),initial=s();assert(r.start(e,true));assert(r.turn(120000,e,true));assert(r.commit(e,true));assert(r.start(e,true));assert(r.turn(1000,e,true));assert(r.neutral(e,true));eq(s(),initial);});
 test('fixture denial and invalid input leave geometry unchanged',()=>{const {e,other,r,s}=fixture(),initial=s();assert(!r.start(other,true));assert(!r.start(e,false));eq(r.snapshot(other,true),null);eq(s(),initial);assert(r.start(e,true));const preview=s();for(const delta of [NaN,Infinity,1.5,FULL+1])assert(!r.turn(delta,e,true));assert(!r.turn(90000,e,false));assert(!r.commit(other,true));eq(s(),preview);});
 test('translation moves both components without changing local orientation',()=>{const {av,e,r,s}=fixture();assert(r.start(e,true));assert(r.turn(90000,e,true));const before=s();assert(av.step(1,0,0,e,true));const after=s();near(after.head.center,add(before.head.center,[1,0,0]));near(after.chest.center,add(before.chest.center,[1,0,0]));eq(after.angleTicks,before.angleTicks);eq(after.identity,before.identity);});
 test('observed expiration cancels preview and clears active context',()=>{const {av,e,v,r,s}=fixture(1);assert(r.start(e,true));assert(r.turn(90000,e,true));assert(av.tick(e,true));eq(s(),null);assert(!r.commit(e,true));const fresh=av.recreate(v,e,true);assert(av.enter(fresh,e,true));eq(s().angleTicks,0);eq(s().preview,false);});
 test('observed exit then new surface with same local view ID starts neutral',()=>{const {av,e,v,r,s}=fixture();assert(r.start(e,true));assert(r.turn(90000,e,true));assert(r.commit(e,true));assert(av.exit(e,true));eq(s(),null);assert(av.transfer('studio',e,true));const w=av.create(3,3,e,true);eq(w.id,v.id);assert(av.enter(w,e,true));eq(s().angleTicks,0);eq(s().view.surface,'studio');});
 test('returned snapshots do not mutate underlying component state',()=>{const {e,r,s}=fixture(),before=s(),leak=s();leak.head.center[0]=99;leak.identity.id='other';leak.chest.vertices[0][0]=99;eq(s(),before);});
 return {edition:model.createDemo().source().edition,groups:outcomes.length,passed:outcomes.filter(x=>x.pass).length,maxDistanceError,closureError,angleResolutionDegrees:0.001,repeatedSteps:3600,outcomes};
}
const result=simulate();console.log(JSON.stringify(result,null,2));if(result.passed!==result.groups)throw Error('GEN-005 simulation failed');
