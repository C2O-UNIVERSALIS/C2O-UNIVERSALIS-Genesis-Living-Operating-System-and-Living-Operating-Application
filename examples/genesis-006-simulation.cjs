/* Kyle Alexander Steen — original project author. AI-assisted synthetic GEN-006 research. */
'use strict';
const model=require("./dimension-model.js"),interaction=require("./dimension-interaction.js"),avatarApi=require("./dimension-avatar.js"),rigApi=require("./dimension-rig.js"),guardApi=require("./genesis-guard.js");
const FULL=360000,normal=x=>((x%FULL)+FULL)%FULL,valid=x=>Number.isSafeInteger(x)&&Math.abs(x)<=FULL;
const direction=t=>[Math.cos(normal(t)*Math.PI/180000),Math.sin(normal(t)*Math.PI/180000),0];
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const copy=x=>JSON.parse(JSON.stringify(x));
function controller(avatar,limit=64){
 const e=avatar.edition,chest=rigApi.rig(avatar),gate=guardApi.createContract(e).createGate(limit);
 let attachment=null,headCommitted=0,headPreview=null;
 const permitted=(edition,allowed)=>edition===e&&allowed===true;
 const approve=(op,args)=>gate.authorize(op,args).status==='PERMIT';
 function sync(){
  const a=avatar.state(e,true),pose=chest.snapshot(e,true);
  const k=pose?JSON.stringify([a.identity.id,a.identity.edition,a.view.surface,a.view.id,avatar.lifecycle()]):null;
  if(k!==attachment||!pose){attachment=k;headCommitted=0;headPreview=null;}
  return pose;
 }
 function state(edition,allowed){
  const p=sync();if(!p||!permitted(edition,allowed))return null;
  const yaw=headPreview===null?headCommitted:headPreview;
  return copy({...p,head:{...p.head,yaw,direction:direction(yaw)},headCommittedTicks:headCommitted,relativeYaw:normal(yaw-p.angleTicks)});
 }
 function begin(edition,allowed){
  if(!sync()||!permitted(edition,allowed)||headPreview!==null||!approve('preview',[]))return false;
  if(!chest.start(e,true))return false;headPreview=headCommitted;return true;
 }
 function turn(component,delta,edition,allowed){
  if(!sync()||!permitted(edition,allowed)||headPreview===null||!['head','chest'].includes(component)||!valid(delta)||!approve('rotate',[delta]))return false;
  if(component==='head')headPreview=normal(headPreview+delta);
  else if(!chest.turn(delta,e,true))return false;return true;
 }
 function pair(chestDelta,headDelta,edition,allowed){
  if(!sync()||!permitted(edition,allowed)||headPreview===null||!valid(chestDelta)||!valid(headDelta))return false;
  // Preflight both allowances before either component changes. First reservation may be charged even if second holds.
  if(!approve('rotate',[chestDelta])||!approve('rotate',[headDelta]))return false;
  if(!chest.turn(chestDelta,e,true))return false;headPreview=normal(headPreview+headDelta);return true;
 }
 function commit(edition,allowed){
  if(!sync()||!permitted(edition,allowed)||headPreview===null||!approve('commit',[]))return false;
  if(!chest.commit(e,true))return false;headCommitted=headPreview;headPreview=null;return true;
 }
 function cancel(edition,allowed){
  if(!sync()||!permitted(edition,allowed)||headPreview===null||!approve('cancel',[]))return false;
  if(!chest.cancel(e,true))return false;headPreview=null;return true;
 }
 function neutral(edition,allowed){
  if(!sync()||!permitted(edition,allowed)||!approve('neutral',[]))return false;
  if(!chest.neutral(e,true))return false;headCommitted=0;headPreview=null;return true;
 }
 // Invented planar target vectors only. Fixed half-angle 45 degrees; inclusive boundary with numeric tolerance.
 function perceive(vector,edition,allowed){
  const p=state(edition,allowed);if(!p||!Array.isArray(vector)||vector.length!==2||!vector.every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=100))return null;
  const length=Math.hypot(...vector);if(length<1e-12||!approve('inspect',[]))return null;
  const dot=p.head.direction[0]*(vector[0]/length)+p.head.direction[1]*(vector[1]/length);
  return {withinField:dot>=Math.SQRT1_2-1e-12,dot:Math.max(-1,Math.min(1,dot))};
 }
 return {state,begin,turn,pair,commit,cancel,neutral,perceive,budget:()=>gate.status(),enable:v=>{if(v!==true){avatar.exit(e,true);sync();}gate.enable(v===true);}};
}
function simulate(){
 const outcomes=[];let normError=0,closureError=0;
 const check=(v,m='expectation failed')=>{if(!v)throw Error(m);},eq=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),'state mismatch'),near=(a,b)=>check(distance(a,b)<1e-12,'geometry mismatch');
 function test(id,fn){try{fn();outcomes.push({id,pass:true});}catch(err){outcomes.push({id,pass:false,error:err.message});}}
 function fixture(limit=64,life=3){const av=avatarApi.createAvatar(model,interaction),e=av.edition,other=e==='private'?'public':'private',v=av.create(2,life,e,true);check(av.enter(v,e,true));const c=controller(av,limit);c.enable(true);return {av,e,other,v,c,s:()=>c.state(e,true)};}
 test('head-only yaw preserves chest, panel, root and head center',()=>{const {c,e,s}=fixture(),a=s();check(c.begin(e,true));check(c.turn('head',90000,e,true));const b=s();eq(b.chest,a.chest);eq(b.panel,a.panel);eq(b.root,a.root);eq(b.head.center,a.head.center);eq(b.head.id,a.head.id);eq(b.identity,a.identity);near(b.head.direction,[0,1,0]);eq(b.relativeYaw,90000);});
 test('chest-only yaw preserves head orientation and identity',()=>{const {c,e,s}=fixture(),a=s();check(c.begin(e,true));check(c.turn('chest',90000,e,true));const b=s();eq(b.head,a.head);eq(b.relativeYaw,270000);eq(b.chest.id,a.chest.id);near(b.panel.center,[0,0.25,0.45]);});
 test('pair independent angles, relative wrap and reverse',()=>{const {c,e,s}=fixture(),a=s();check(c.begin(e,true));check(c.pair(45000,-45000,e,true));eq(s().relativeYaw,270000);check(c.pair(-45000,45000,e,true));check(c.commit(e,true));eq(s(),a);});
 test('coordinated equal rotations maintain relative yaw',()=>{const {c,e,s}=fixture(),a=s();check(c.begin(e,true));for(let j=0;j<8;j++){check(c.pair(45000,45000,e,true));eq(s().relativeYaw,0);}check(c.commit(e,true));eq(s(),a);});
 test('canonical directions sampled at 360 angles',()=>{for(let j=0;j<360;j++){const v=direction(j*1000),err=Math.abs(Math.hypot(...v)-1);normError=Math.max(normError,err);check(err<1e-12);}});
 test('normalization closure after 3600 pure arithmetic increments',()=>{let t=0;for(let j=0;j<3600;j++)t=normal(t+100);eq(t,0);closureError=distance(direction(t),direction(0));eq(closureError,0);});
 test('synthetic forward side rear and inclusive field boundary',()=>{const {c,e}=fixture();eq(c.perceive([1,0],e,true).withinField,true);eq(c.perceive([0,1],e,true).withinField,false);eq(c.perceive([-1,0],e,true).withinField,false);eq(c.perceive([1,1],e,true).withinField,true);eq(c.perceive([1,1.001],e,true).withinField,false);check(c.begin(e,true));check(c.turn('head',90000,e,true));eq(c.perceive([0,1],e,true).withinField,true);eq(c.perceive([1,0],e,true).withinField,false);});
 test('invalid, tiny and out-of-range perception vectors refused',()=>{const {c,e,s}=fixture(),a=s(),cost=c.budget().spent;for(const v of [[0,0],[1e-15,0],[NaN,1],[101,0],['1',0],[1,0,0],null])eq(c.perceive(v,e,true),null);eq(c.budget().spent,cost);eq(s(),a);});
 test('invalid target or angles and wrong scope do not mutate preview',()=>{const {c,e,other,s}=fixture();check(!c.begin(other,true));check(!c.begin(e,false));check(c.begin(e,true));const a=s();check(!c.turn('root',90000,e,true));check(!c.turn('head',NaN,e,true));check(!c.turn('head',90000,e,false));check(!c.pair(90000,360001,e,true));eq(c.perceive([1,0],other,true),null);eq(s(),a);});
 test('pair budget exhaustion leaves both orientations unchanged',()=>{const {c,e,s}=fixture(4);check(c.begin(e,true));const before=s();check(!c.pair(90000,90000,e,true));eq(s(),before);eq(c.budget().status,'HOLD');eq(c.budget().remaining,1);check(c.cancel(e,true));eq(s().preview,false);});
 test('exhausted budget permits local neutral and cancellation recovery',()=>{const {c,e,s}=fixture(3);check(c.begin(e,true));check(c.turn('head',90000,e,true));eq(c.budget().remaining,0);check(!c.commit(e,true));eq(c.perceive([1,0],e,true),null);check(c.cancel(e,true));check(c.neutral(e,true));eq(s().head.yaw,0);});
 test('commit cancel and neutral both components',()=>{const {c,e,s}=fixture();check(c.begin(e,true));check(c.pair(90000,45000,e,true));check(c.commit(e,true));const a=s();check(c.begin(e,true));check(c.pair(45000,90000,e,true));check(c.cancel(e,true));eq(s(),a);check(c.neutral(e,true));eq(s().head.yaw,0);eq(s().angleTicks,0);});
 test('same-view reentry invalidates both pending poses',()=>{const {av,e,v,c,s}=fixture();check(c.begin(e,true));check(c.pair(90000,90000,e,true));check(av.exit(e,true));check(av.enter(v,e,true));check(!c.commit(e,true));eq(s().head.yaw,0);eq(s().angleTicks,0);eq(s().preview,false);});
 test('expiry invalidates and recreated view starts neutral',()=>{const {av,e,v,c,s}=fixture(64,1);check(c.begin(e,true));check(c.pair(90000,45000,e,true));check(av.tick(e,true));eq(s(),null);check(!c.commit(e,true));check(av.enter(av.recreate(v,e,true),e,true));eq(s().head.yaw,0);eq(s().angleTicks,0);});
 test('pause exits and refuses further orientation until enabled',()=>{const {av,e,v,c,s}=fixture();check(c.begin(e,true));check(c.pair(90000,45000,e,true));c.enable(false);eq(s(),null);check(av.enter(v,e,true));check(!c.begin(e,true));eq(c.perceive([1,0],e,true),null);c.enable(true);check(c.begin(e,true));eq(s().head.yaw,0);});
 test('detached snapshot and canonical invariant',()=>{const {c,e,s}=fixture(),a=s(),b=s();b.head.direction[0]=99;b.chest.vertices[0][0]=99;eq(s(),a);});
 return {edition:model.createDemo().source().edition,groups:outcomes.length,passed:outcomes.filter(x=>x.pass).length,maxDirectionNormError:normError,arithmeticClosureError:closureError,sampledAngles:360,pureArithmeticIncrements:3600,outcomes};
}
const result=simulate();console.log(JSON.stringify(result,null,2));if(result.passed!==result.groups)throw Error('GEN-006 simulation failed');
