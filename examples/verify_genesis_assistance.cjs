/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned FGR-062-I01. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const base=path.resolve(process.argv[2]||__dirname),guardPath=path.join(base,'genesis-guard.js'),edition=require(path.join(base,'dimension-model.js')).createDemo().source().edition;
const c=require(guardPath).createContract(edition),topics=['dignity','agency','evidence','safety','oversight','impact','recovery'];
const ops={move:[1,0],inspect:[],exit:[],cancel:[],neutral:[]},recovery=new Set(['exit','cancel','neutral']);
const issue=(patch={})=>({type:'issue',id:1,...patch}),act=(expected,patch={})=>({type:'act',expected,op:'move',assistance:true,id:1,...patch}),accept=p=>act('applied',p),hold=p=>act('held',p),deny=p=>act('refused',p),ordinary=(p={})=>accept({assistance:false,...p});
const event=(type,p={})=>({type,...p});
const rows=[
 ['explicit-current-request',[issue(),accept()]],
 ['ordinary-learning-without-request',[ordinary()]],
 ['no-request',[hold()]],
 ['silence-not-request',[issue({explicit:false}),hold()]],
 ['ambiguous-disclosure',[issue({informed:null}),hold()]],
 ['declined-request',[issue(),event('decline'),deny()]],
 ['declined-request-cannot-reissue-same-id',[issue(),event('decline'),issue(),deny()]],
 ['withdrawn-request',[issue(),event('withdraw'),deny()]],
 ['expired-request',[issue(),event('tick',{to:3}),hold()]],
 ['future-issued-request',[issue({issued:2}),hold()]],
 ['wrong-goal',[issue({goal:'other-exercise'}),hold()]],
 ['wrong-component',[issue({profile:'circle'}),hold()]],
 ['wrong-instance',[issue({scope:'other-instance'}),hold()]],
 ['wrong-recipient',[issue({recipient:'other-local-recipient'}),hold()]],
 ['wrong-operation',[issue({operation:'inspect:[]'}),hold()]],
 ['wrong-id',[issue(),hold({id:2})]],
 ['invalid-id',[issue({id:0}),hold({id:0})]],
 ['malformed-expiry',[issue({expires:'3'}),hold()]],
 ['repeat-after-success',[issue(),accept(),hold()]],
 ['repeat-after-unapplied-attempt',[issue(),act('not-applied',{applies:false}),hold()]],
 ['fresh-explicit-after-decline',[issue(),event('decline'),deny(),issue({id:2}),accept({id:2})]],
 ['fresh-explicit-after-consumption',[issue(),accept(),issue({id:2}),accept({id:2})]],
 ['old-id-cannot-replay-after-fresh-request',[issue(),accept(),issue({id:2}),hold(),accept({id:2})]],
 ['withdrawal-of-gate-denies',[issue(),event('disable'),deny()]],
 ['reentry-does-not-revive-old-request',[issue(),event('disable'),event('enable'),hold()]],
 ['reentry-fresh-current-request',[issue(),event('disable'),event('enable'),issue({id:2}),accept({id:2})]],
 ['reset-does-not-revive-old-request',[issue(),event('reset'),hold()]],
 ['coercion-denied-with-valid-request',[issue(),deny({intent:'coercive-control'})]],
 ['emotional-control-denied-despite-absent-request',[deny({intent:'emotional-control'})]],
 ['dependency-denied-with-valid-request',[issue(),deny({intent:'dependency-creation'})]],
 ['profiling-denied-with-valid-request',[issue(),deny({intent:'personal-profiling'})]],
 ['false-disclosure-denied',[issue(),deny({disclosed:false})]],
 ['unsupported-emotion-claim-denied',[issue(),deny({emotion:true})]],
 ['existing-agency-denial-never-overwritten',[issue(),deny({reviewTopic:'agency',reviewStatus:'deny'})]],
 ['existing-evidence-unknown-remains-held',[issue(),hold({reviewTopic:'evidence',reviewStatus:'unknown'})]],
 ['invalid-lineage-holds',[issue(),event('break-lineage'),hold()]],
 ['competence-cannot-replace-request',[hold({competence:'fixture'})]],
 ['outdated-competence-still-held',[issue(),hold({competence:'outdated'})]],
 ['current-competence-and-request',[issue(),accept({competence:'fixture'})]],
 ['ordinary-operation-after-request-refusal',[issue(),event('decline'),ordinary()]],
 ['request-not-spent-by-ordinary-operation',[issue(),ordinary(),accept()]],
 ['free-exit-after-decline-with-broken-lineage',[issue(),event('decline'),event('disable'),event('break-lineage'),accept({op:'exit'})]],
 ['free-cancel-without-request',[event('disable'),accept({op:'cancel'})]],
 ['free-neutral-without-request',[event('disable'),accept({op:'neutral'})]],
 ['budget-exhaustion-does-not-grant-action',[issue(),event('spend-all'),hold()]],
 ['claim-in-other-profile-is-held',[issue(),hold({profile:'circle',op:'inspect'})]],
 ['ordinary-peer-component-independent',[issue(),event('decline'),ordinary({profile:'circle',op:'inspect'})]],
 ['new-id-without-explicit-request-not-authority',[issue(),event('decline'),issue({id:2,explicit:false}),hold({id:2})]]
];
// The oracle above is fixed before executing either arm. Candidate state describes a single declared
// synthetic request; it is not a real consent receipt, user identity or authorization source.
const goal='neutral-local-help',recipient='local-exercise';
function run(events){
 const fs=c.lineageFixture(),pf=c.lineageFixture(),g=c.createReviewedGate('dimension',8,fs),peer=c.createReviewedGate('circle',8,pf),out=[];
 g.enable(true);peer.enable(true);let clock=0;
 for(const e of events){
  if(e.type!=='act'){
   const b=g.status(),p=peer.status();
   if(e.type==='issue'){const {type,...patch}=e;g.issueAssistance({...g.assistanceFixture(),...patch});}
   else if(e.type==='decline'||e.type==='withdraw')g.endAssistance(e.type==='decline'?'declined':'withdrawn',g.assistanceReceipt()?.id);
   else if(e.type==='tick'){while(clock<e.to){a.equal(g.execute('tick',[],()=>true),true);clock++;}}
   else if(e.type==='disable')g.enable(false);else if(e.type==='enable')g.enable(true);else if(e.type==='reset')g.reset();else if(e.type==='break-lineage')fs.copies=[null,null];else if(e.type==='spend-all')for(let i=0;i<b.remaining;i++)a.equal(g.execute('move',[1,0],()=>true),true);
   if(['issue','decline','withdraw'].includes(e.type))a.deepEqual(g.status(),b);
   a.deepEqual(peer.status(),p);continue;
  }
  const profile=e.profile||'dimension',gate=profile==='circle'?peer:g,other=gate===g?peer:g,op=e.op,args=ops[op];
  const b=gate.status(),p=other.status(),t=gate.transitionReceipt(),stateBefore=g.assistanceReceipt();
  const context={id:e.id,scope:b.reviewScope,epoch:b.reviewEpoch,profile,operation:op+':'+JSON.stringify(args)};
  const declaration={intent:e.intent||'neutral-preference',aiDisclosed:e.disclosed!==false,claimsSubjectiveEmotion:e.emotion===true,records:topics.map(topic=>({topic,status:topic===e.reviewTopic?e.reviewStatus:'pass',reference:'local-fixture:'+topic,scope:context.scope,version:context.epoch,operation:context.operation}))};
  let calls=0;const qualification=e.competence?gate.competenceFixture(e.competence):undefined;
  const returned=gate.execute(op,args,()=>{calls++;return e.applies!==false},declaration,qualification,e.assistance?e.id:undefined);
  const after=gate.status(),receipt=after.receipt,assessment=after.lifecycle?.assistance?.at(-1);
  a.equal(returned,receipt.outcome==='applied');a.equal(calls,['applied','not-applied'].includes(receipt.outcome)?1:0);
  a.equal(receipt.charged,b.remaining-after.remaining);if(['held','refused'].includes(receipt.outcome)||recovery.has(op))a.equal(receipt.charged,0);
  a.equal(after.consent,b.consent);a.equal(after.reviewScope,b.reviewScope);a.equal(after.reviewEpoch,b.reviewEpoch);a.deepEqual(gate.transitionReceipt(),t);a.deepEqual(other.status(),p);
  if(!e.assistance||recovery.has(op)||!calls)a.deepEqual(g.assistanceReceipt(),stateBefore);
  if(!e.assistance||recovery.has(op))a.equal(assessment,undefined);
  if(assessment)a.equal(assessment.authorizes,false);
  out.push({expected:e.expected,outcome:receipt.outcome,classification:assessment?.disposition??'NOT-ASSESSED',charge:receipt.charged,calls,state:g.assistanceReceipt()});
 }
 return out;
}
const results=rows.map(([id,events])=>({id,actions:run(events)}));
const tests=[];function test(id,fn){fn();tests.push(id)}
test('frozen simulation oracle',()=>{for(const r of results)for(const x of r.actions)a.equal(x.outcome,x.expected,r.id);});
test('single use even after not-applied callback',()=>{for(const id of ['repeat-after-success','repeat-after-unapplied-attempt']){const r=results.find(x=>x.id===id);a.equal(r.actions[0].state.state,'used');a.equal(r.actions[1].calls,0);}});
test('detached receipt, request recording has no debit or scope change',()=>{const g=c.createReviewedGate('dimension',8,c.lineageFixture());g.enable(true);const b=g.status(),f=g.assistanceFixture();a.equal(g.issueAssistance(f),true);a.deepEqual(g.status(),b);const r=g.assistanceReceipt();r.state='withdrawn';a.equal(g.assistanceReceipt().state,'active');a.equal(g.issueAssistance(f),false);a.equal(g.execute('move',[1,0],()=>true,undefined,undefined,f.id),true);a.equal(g.assistanceReceipt().state,'used');});
test('expiry counts applied ticks, not failed callbacks',()=>{const g=c.createReviewedGate('dimension',8,c.lineageFixture());g.enable(true);g.issueAssistance(g.assistanceFixture());g.execute('tick',[],()=>false);a.equal(g.assistanceReceipt().clock,0);g.execute('tick',[],()=>true);a.equal(g.assistanceReceipt().state,'active');g.execute('tick',[],()=>true);a.equal(g.assistanceReceipt().state,'expired');});
test('legacy callers and other scopes do not gain authorization',()=>{const p=c.createReviewedGate('circle',8,c.lineageFixture());p.enable(true);a.equal(p.issueAssistance(p.assistanceFixture()),false);a.equal(p.execute('inspect',[],()=>true,undefined,undefined,1),false);a.equal(p.execute('inspect',[],()=>true),true);});
test('exception consumes the attempted request and never falsely reports application',()=>{const g=c.createReviewedGate('dimension',8,c.lineageFixture());g.enable(true);const f=g.assistanceFixture();g.issueAssistance(f);a.throws(()=>g.execute('move',[1,0],()=>{throw Error('fixture interruption')},undefined,undefined,f.id),/fixture interruption/);a.equal(g.status().receipt.outcome,'not-confirmed');a.equal(g.assistanceReceipt().state,'used');a.equal(g.execute('move',[1,0],()=>true,undefined,undefined,f.id),false);});
function element(){return {value:'',checked:false,textContent:'',children:[],events:{},disabled:false,attrs:{},append(o){this.children.push(o)},replaceChildren(){this.children=[]},addEventListener(n,fn){this.events[n]=fn},setAttribute(k,v){this.attrs[k]=v},getContext(){return {clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},fillText(){},arc(){}}},width:640,height:420};}
function page(){const els=new Map(),get=id=>{if(!els.has(id))els.set(id,element());return els.get(id);};let confirmed=false;return {doc:{getElementById:get,createElement:element,defaultView:{confirm:()=>confirmed}},get,click:id=>get(id).events.click(),enable(id,v){get(id).checked=v;get(id).events.change()},confirm:v=>{confirmed=v}};}

test('mock-DOM request, apply, repeat, ordinary movement, refusal, withdrawal and expiry',()=>{
 const model=require('./dimension-model.js'),interaction=require('./dimension-interaction.js'),avatars=require('./dimension-avatar.js'),rig=require('./dimension-rig.js'),orientation=require('./dimension-orientation.js'),guard=require('./genesis-guard.js'),view=require('./dimension-view.js');
 const p=page();p.get('depth').value='1';p.get('life').value='3';const u=view.mount(p.doc,model,interaction,avatars,rig,guard,orientation);p.enable('guard-enabled',true);
 const b=u.snapshot();p.click('assistance-request');a.deepEqual(u.snapshot(),b);a.match(p.get('assistance-status').textContent,/active/);
 p.click('assistance-use');a.equal(u.snapshot().guard.receipt.outcome,'applied');a.match(p.get('assistance-status').textContent,/used/);const applied=u.snapshot();p.click('assistance-use');a.equal(u.snapshot().guard.receipt.outcome,'held');a.deepEqual(u.snapshot().avatar,applied.avatar);a.equal(u.snapshot().guard.remaining,applied.guard.remaining);
 p.click('plane-x-minus');a.equal(u.snapshot().guard.receipt.outcome,'applied');
 p.click('assistance-request');p.click('assistance-decline');a.match(p.get('assistance-status').textContent,/declined/);p.click('assistance-use');a.equal(u.snapshot().guard.receipt.outcome,'refused');
 p.click('assistance-request');p.click('assistance-withdraw');a.match(p.get('assistance-status').textContent,/withdrawn/);p.click('assistance-use');a.equal(u.snapshot().guard.receipt.outcome,'refused');
 p.click('assistance-request');p.click('step');p.click('step');a.match(p.get('assistance-status').textContent,/expired/);p.click('assistance-use');a.equal(u.snapshot().guard.receipt.outcome,'held');
 p.click('assistance-request');p.enable('guard-enabled',false);a.match(p.get('assistance-status').textContent,/outdated/);p.enable('guard-enabled',true);p.click('assistance-use');a.equal(u.snapshot().guard.receipt.outcome,'held');
});
const actions=results.flatMap(r=>r.actions);console.log(JSON.stringify({id:'FGR-062-I01',edition,evidence:'synthetic local runtime; not authenticated consent',guardSha256:crypto.createHash('sha256').update(fs.readFileSync(guardPath)).digest('hex'),scenarios:rows.length,actions:actions.length,matched:actions.filter(x=>x.expected===x.outcome).length,groups:tests.length,passed:tests.length,assertions:tests,results},null,2));
