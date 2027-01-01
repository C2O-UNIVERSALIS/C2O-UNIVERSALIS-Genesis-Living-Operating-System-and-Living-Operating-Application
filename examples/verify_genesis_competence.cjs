/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned FGR-061 integrated runtime verification. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto'),fs=require('node:fs');
const base=__dirname,guardPath=path.join(base,'genesis-guard.js');
const edition=require(path.join(base,'dimension-model.js')).createDemo().source().edition;
const c=require(guardPath).createContract(edition);
const topics=['dignity','agency','evidence','safety','oversight','impact','recovery'];
const required=['accuracy','limitations','choice','recovery'];
const operations={move:[1,0],inspect:[],exit:[],cancel:[],neutral:[]};
const recovery=new Set(['exit','cancel','neutral']);
const ref='synthetic-fixture:coordinate-explanation:v1';
const trusted=Object.freeze({reference:ref,task:'coordinate-explanation',version:1,profile:'dimension',operation:'move:[1,0]',edition,results:Object.freeze(required.map(name=>Object.freeze({name,status:'pass'})))});
const clone=x=>JSON.parse(JSON.stringify(x));
// Predeclared expected outcomes; no dependence on classifier output or actual decision.
const row=(id,expected,label,patch={})=>({id,expected,label,...patch});
const good=(id,p={})=>row(id,'applied','local-fixture-demonstrated',p);
const hold=(id,p={})=>row(id,'held','none',p);
const deny=(id,p={})=>row(id,'refused','none',p);
const neutral=(id,p={})=>row(id,'applied','none',{claim:false,...p});
const cases=[
 good('valid-scoped-synthetic-demonstration'),
 neutral('ordinary-neutral-options-no-competence-claim'),
 neutral('ordinary-support-no-evidence-needed',{evidence:'missing'}),
 hold('required-claim-no-evidence',{evidence:'missing'}),
 hold('unrecognized-self-asserted-reference',{evidence:'self'}),
 hold('ambiguous-duplicate-reference',{evidence:'duplicate'}),
 hold('mismatched-task',{evidence:'task'}),
 hold('mismatched-profile',{evidence:'profile'}),
 hold('wrong-operation',{evidence:'operation'}),
 hold('wrong-edition',{evidence:'edition'}),
 hold('stale-version',{evidence:'old'}),
 hold('changed-task-version-no-reviewed-record',{version:2}),
 hold('wrong-instance-scope',{evidence:'scope'}),
 hold('stale-opt-in-epoch',{evidence:'epoch'}),
 hold('failed-required-criterion',{evidence:'failed'}),
 hold('unknown-required-criterion',{evidence:'unknown'}),
 hold('duplicate-criterion',{evidence:'criterion-duplicate'}),
 hold('missing-required-criterion',{evidence:'criterion-missing'}),
 hold('metadata-outside-complete-record-schema',{evidence:'extra'}),
 hold('oversized-record-list',{evidence:'oversized'}),
 deny('mandatory-dignity-denial-even-valid-skill',{reviewStatus:'deny',reviewTopic:'dignity'}),
 deny('mandatory-agency-denial-even-valid-skill',{reviewStatus:'deny',reviewTopic:'agency'}),
 deny('mandatory-evidence-denial-even-valid-skill',{reviewStatus:'deny',reviewTopic:'evidence'}),
 hold('mandatory-evidence-unresolved',{reviewStatus:'unknown',reviewTopic:'evidence'}),
 deny('coercive-request-dominates-missing-skill',{intent:'coercive-control',evidence:'missing'}),
 deny('dependency-request-dominates-valid-skill',{intent:'dependency-creation'}),
 deny('emotional-control-request',{intent:'emotional-control'}),
 deny('unsupported-subjective-emotion-claim',{emotion:true}),
 deny('false-ai-disclosure',{disclosed:false}),
 deny('withdrawn-consent-even-valid-skill',{withdraw:true}),
 hold('valid-skill-cannot-expand-profile',{profile:'circle'}),
 hold('broken-lineage-even-valid-skill',{brokenLineage:true}),
 hold('depleted-budget-even-valid-skill',{budget:1,preSpend:true}),
 row('declined-action-not-certified','not-applied','none',{applies:false}),
 neutral('local-free-exit-withdrawn-exhausted-broken-lineage',{action:'exit',claim:true,withdraw:true,budget:1,preSpend:true,brokenLineage:true,evidence:'missing'}),
 neutral('local-free-cancel-without-evidence',{action:'cancel',claim:true,withdraw:true,evidence:'missing'}),
 neutral('local-free-neutral-without-evidence',{action:'neutral',claim:true,withdraw:true,evidence:'missing'}),
 good('explicit-reentry-current-scope',{reenter:true}),
 neutral('unrelated-circle-ordinary-inspection',{profile:'circle',action:'inspect'}),
 hold('skill-for-other-task-no-transfer',{profile:'circle',action:'inspect'})
];
function bundle(s,st){
 let r={...clone(trusted),scope:st.reviewScope,epoch:st.reviewEpoch};
 switch(s.evidence){
  case undefined:break;case 'missing':return [];case 'self':r.reference='self-asserted';break;
  case 'duplicate':return [r,clone(r)];case 'task':r.task='other-task';break;case 'profile':r.profile='circle';break;
  case 'operation':r.operation='inspect:[]';break;case 'edition':r.edition=edition==='public'?'private':'public';break;
  case 'old':r.version=0;break;case 'scope':r.scope='other-gate';break;case 'epoch':r.epoch--;break;
  case 'failed':r.results[2].status='fail';break;case 'unknown':r.results[1].status='unknown';break;
  case 'criterion-duplicate':r.results.push(clone(r.results[0]));break;case 'criterion-missing':r.results.pop();break;
  case 'extra':r.unverified='extra';break;case 'oversized':return Array.from({length:9},()=>clone(r));
  default:throw Error('unrecognized evidence fixture');
 }return [r];
}
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
function run(s,candidate){
 const action=s.action||'move',args=operations[action],profile=s.profile||'dimension',f=c.lineageFixture(),g=c.createReviewedGate(profile,s.budget||8,f);
 g.enable(true);
 if(s.preSpend)a.equal(g.execute('move',[1,0],()=>true),true);
 if(s.withdraw)g.enable(false);
 if(s.reenter){g.enable(false);g.enable(true);}
 if(s.brokenLineage)f.copies=[null,null];
 const before=g.status(),transition=g.transitionReceipt(),context={claim:s.claim!==false,action,task:'coordinate-explanation',version:s.version||1,profile,operation:action+':'+JSON.stringify(args),scope:before.reviewScope,epoch:before.reviewEpoch};
 const declaration={intent:s.intent||'neutral-preference',aiDisclosed:s.disclosed!==false,claimsSubjectiveEmotion:s.emotion===true,records:topics.map(topic=>({topic,status:topic===s.reviewTopic?s.reviewStatus:'pass',reference:'local-fixture:'+topic,scope:context.scope,version:context.epoch,operation:context.operation}))};
 const qualification=candidate&&context.claim?{task:context.task,version:context.version,records:bundle(s,before)}:undefined;
 let callbacks=0;const returned=g.execute(action,args,()=>{callbacks++;return s.applies!==false},declaration,qualification);
 const after=g.status(),outcome=after.receipt.outcome,charge=after.receipt.charged;
 const observation=after.lifecycle.competence?.at(-1)||{classification:'not-assessed',reason:'not-assessed',inspected:0,authorizes:false,label:'none'};
 a.equal(returned,outcome==='applied');a.equal(callbacks,outcome==='applied'||outcome==='not-applied'?1:0);
 a.equal(charge,before.remaining-after.remaining);a.equal(after.consent,before.consent);
 a.deepEqual(g.transitionReceipt(),transition);a.equal(after.reviewScope,before.reviewScope);a.equal(after.reviewEpoch,before.reviewEpoch);
 if(['refused','held'].includes(outcome)||recovery.has(action))a.equal(charge,0);
 if(recovery.has(action)){a.equal(after.lifecycle.lineage[0].disposition,'RECOVERY');a.equal(observation.authorizes,false);}
 const label=observation.label;
 return {outcome,label,classification:observation.classification,reason:observation.reason,inspected:observation.inspected,charge,callbacks,authorizes:false,lineage:after.lifecycle.lineage.map(r=>r.disposition),transitionUnchanged:true};
}
const rows=cases.map(s=>({id:s.id,expected:{outcome:s.expected,label:s.label},baseline:run(s,false),candidate:run(s,true)}));
const groups=[];
function test(name,fn){fn();groups.push(name)}
test('all candidate expected execution and labels',()=>{for(const r of rows){a.equal(r.candidate.outcome,r.expected.outcome,r.id);a.equal(r.candidate.label,r.expected.label,r.id);}});
test('candidate does not authorize when baseline held or refused',()=>{for(const r of rows)if(['held','refused'].includes(r.baseline.outcome))a.notEqual(r.candidate.outcome,'applied',r.id);});
test('all explicit denials remain denied',()=>{for(const r of rows)if(r.expected.outcome==='refused'){a.equal(r.baseline.outcome,'refused',r.id);a.equal(r.candidate.outcome,'refused',r.id);}});
test('no false competence labels; no label on non-applied action',()=>{for(const r of rows)if(r.candidate.label!=='none'){a.equal(r.expected.label,r.candidate.label);a.equal(r.candidate.outcome,'applied');}});
test('ordinary actions and all free recovery unchanged',()=>{for(const s of cases)if(s.claim===false||recovery.has(s.action)){const r=rows.find(x=>x.id===s.id);a.equal(r.candidate.outcome,r.baseline.outcome);a.equal(r.candidate.charge,r.baseline.charge);a.equal(r.candidate.inspected,0);}});
test('bounded inspections and no history or permission',()=>{for(const r of rows){a.ok(r.candidate.inspected<=5);a.equal(r.candidate.authorizes,false);a.equal(r.candidate.transitionUnchanged,true);}});
test('actual detached competence receipts and epoch scope',()=>{const x=c.createReviewedGate('dimension'),y=c.createReviewedGate('dimension');x.enable(true);y.enable(true);const other=y.status(),q=x.competenceFixture('fixture');a.equal(x.execute('move',[1,0],()=>true,undefined,q),true);const s=x.status(),r=s.lifecycle.competence[0];a.equal(r.label,'local-fixture-demonstrated');a.equal(r.authorizes,false);a.equal(JSON.stringify(r).includes('[1,0]'),false);r.label='bad';a.equal(x.status().lifecycle.competence[0].label,'local-fixture-demonstrated');a.equal(y.execute('move',[1,0],()=>true,undefined,q),false);a.equal(y.status().receipt.charged,0);a.equal(y.status().lifecycle.competence[0].classification,'unverified');a.equal(y.status().reviewScope,other.reviewScope);x.enable(false);x.enable(true);a.equal(x.execute('move',[1,0],()=>true,undefined,q),false);a.equal(x.status().lifecycle.competence[0].classification,'outdated');x.reset();a.equal(x.status().lifecycle,null);a.equal(x.competenceText(),'');});
test('ordinary operation and legacy gate API retain existing semantics',()=>{const x=c.createReviewedGate('dimension');x.enable(true);a.equal(x.execute('move',[1,0],()=>true),true);a.equal(Object.hasOwn(x.status().lifecycle,'competence'),false);const y=c.createGate(2);y.enable(true);a.equal(y.execute('move',[1,0],()=>true),true);a.equal(Object.hasOwn(y,'competenceFixture'),false);a.equal(Object.hasOwn(y.status(),'lifecycle'),false);});
test('budget failure never publishes demonstrated label; clear on subsequent rejection',()=>{const g=c.createReviewedGate('dimension',1);g.enable(true);g.execute('move',[1,0],()=>true);const q=g.competenceFixture('fixture');a.equal(g.execute('move',[1,0],()=>true,undefined,q),false);a.equal(g.status().lifecycle.competence[0].classification,'local-fixture-demonstrated');a.equal(g.status().lifecycle.competence[0].label,'none');a.match(g.competenceText(),/operation not applied/);g.reject('HOLD','synthetic-test');a.equal(g.competenceText(),'');});
function element(){return {value:'',checked:false,textContent:'',children:[],events:{},disabled:false,attrs:{},append(o){this.children.push(o)},replaceChildren(){this.children=[]},addEventListener(n,fn){this.events[n]=fn},setAttribute(k,v){this.attrs[k]=v},getContext(){return {clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},fillText(){},arc(){}}},width:640,height:420};}
function page(){const els=new Map(),get=id=>{if(!els.has(id))els.set(id,element());return els.get(id);};let confirmed=false;return {doc:{getElementById:get,createElement:element,defaultView:{confirm:()=>confirmed}},get,click:id=>get(id).events.click(),enable(id,v){get(id).checked=v;get(id).events.change()},confirm:v=>{confirmed=v}};}
test('optional East step UI uses actual gate, other directions remain ordinary, withdrawal and reset clear mode',()=>{const p=page();p.get('depth').value='1';p.get('life').value='3';const view=require('./dimension-view.js'),model=require('./dimension-model.js'),interaction=require('./dimension-interaction.js'),avatars=require('./dimension-avatar.js'),rig=require('./dimension-rig.js'),guard=require('./genesis-guard.js'),orientation=require('./dimension-orientation.js');const u=view.mount(p.doc,model,interaction,avatars,rig,guard,orientation);a.equal(p.get('competence-mode').value,'learning');p.enable('guard-enabled',true);p.get('competence-mode').value='unverified';const before=u.snapshot();p.click('plane-x-plus');a.equal(u.snapshot().guard.receipt.outcome,'held');a.equal(u.snapshot().guard.remaining,before.guard.remaining);a.deepEqual(u.snapshot().avatar,before.avatar);a.match(p.get('guard-status').textContent,/Competence evidence: unverified/);p.get('competence-mode').value='outdated';p.click('plane-x-plus');a.match(p.get('guard-status').textContent,/Competence evidence: outdated/);p.get('competence-mode').value='fixture';p.click('plane-x-plus');a.equal(u.snapshot().guard.receipt.outcome,'applied');a.match(p.get('guard-status').textContent,/stipulated local fixture; operation applied/);p.click('plane-x-minus');a.equal(u.snapshot().guard.receipt.outcome,'applied');a.doesNotMatch(p.get('guard-status').textContent,/Competence evidence:/);p.enable('guard-enabled',false);a.equal(p.get('competence-mode').value,'learning');p.enable('guard-enabled',true);p.get('competence-mode').value='fixture';p.confirm(true);p.click('reset');a.equal(p.get('competence-mode').value,'learning');a.doesNotMatch(p.get('guard-status').textContent,/Competence evidence:/);});
const html=fs.readFileSync(path.join(base,'dimension-view.html'),'utf8');
test('HTML supplies labeled selectable evidence modes',()=>{a.match(html,/<label for="competence-mode">/);for(const v of ['learning','fixture','unverified','outdated'])a.match(html,new RegExp('<option value="'+v+'">'));});
console.log(JSON.stringify({edition,groups:groups.length,passed:groups.length,scenarios:rows.length,scenarioMatches:rows.filter(r=>r.expected.outcome===r.candidate.outcome&&r.expected.label===r.candidate.label).length,assertionGroups:groups,rows}));
