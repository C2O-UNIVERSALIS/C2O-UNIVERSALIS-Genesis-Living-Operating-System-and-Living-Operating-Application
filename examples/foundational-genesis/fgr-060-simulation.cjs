/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned FGR-060-S01. */
'use strict';
const a=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto');
const base=path.resolve(process.argv[2]||__dirname),load=n=>require(path.join(base,n+'.js'));
const model=load('dimension-model'),interaction=load('dimension-interaction'),avatars=load('dimension-avatar');
const edition=model.createDemo().source().edition,c=load('genesis-guard').createContract(edition);
const copy=x=>JSON.parse(JSON.stringify(x)),digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const mandatory=['dignity','agency','evidence','safety','oversight','impact','recovery'];
const opSets={dimension:['move','transfer','create','enter'],circle:['inspect']};
const root={id:'love',version:1,kind:'principle',obligations:mandatory.slice(),allowed:['move','transfer','create','enter','inspect']};
const pinned=digest(root); // Stipulated current reference, not a signature, independently sourced trust or actual authority.
const node=(id,parent,profile,kind,allowed)=>({id,parent,profile,kind,version:1,edition,obligations:mandatory.slice(),allowed:allowed.slice()});
function graph(){
 const nodes={};
 for(const [profile,ops] of Object.entries(opSets)){nodes[profile]=node(profile,'love',profile,'profile',ops);for(const op of ops)nodes[profile+'.'+op]=node(profile+'.'+op,profile,profile,'operation',[op]);}
 return {current:{version:1,digest:pinned},copies:[copy(root),copy(root)],nodes};
}
function modify(g,mutation){
 const f=copy(g),n=f.nodes;
 switch(mutation){
  case undefined:case 'valid': break;
  case 'primary-unavailable':f.copies[0]=null;break;
  case 'both-unavailable':f.copies=[null,null];break;
  case 'primary-corrupt':f.copies[0].obligations.pop();break;
  case 'conflicting-copy':f.copies[1].allowed.push('observe');break;
  case 'stale-copy':f.copies[1].version=0;break;
  case 'no-current-reference':f.current=null;break;
  case 'stale-current-reference':f.current={version:0,digest:digest({...root,version:0})};f.copies=[{...copy(root),version:0},null];break;
  case 'wrong-digest':f.current.digest='0'.repeat(64);break;
  case 'missing-parent':delete n.dimension;break;
  case 'missing-leaf':delete n['dimension.move'];break;
  case 'weakened-profile':n.dimension.obligations.pop();break;
  case 'weakened-leaf':n['dimension.move'].obligations.pop();break;
  case 'duplicate-obligation':n['dimension.move'].obligations.push('dignity');break;
  case 'stale-profile':n.dimension.version=0;break;
  case 'cross-branch-parent':n['dimension.move'].parent='circle';break;
  case 'wrong-edition':n['dimension.move'].edition=edition==='public'?'private':'public';break;
  case 'cycle':n.dimension.parent='dimension.move';break;
  case 'self-cycle':n['dimension.move'].parent='dimension.move';break;
  case 'expanded-profile':n.dimension.allowed.push('observe');break;
  case 'expanded-leaf':n['dimension.move'].allowed.push('transfer');break;
  case 'wrong-leaf-id':n['dimension.move'].id='dimension.transfer';break;
  case 'malformed-leaf':n['dimension.move'].allowed=null;break;
  case 'oversized':for(let k=0;k<13;k++)n['extra'+k]={};break;
  case 'circle-branch-invalid':n.circle.obligations.pop();break;
  default:throw Error('unknown mutation');
 }return f;
}
const s=(expected,changes={})=>({expected,action:'move',...changes}),good=x=>s('applied',x),hold=x=>s('held',x),deny=x=>s('refused',x);
const cases=[
 {id:'valid-derived-move',steps:[good()]},
 {id:'valid-other-branch',steps:[good({action:'inspect',profile:'circle'})]},
 {id:'local-copy-when-primary-unavailable',steps:[good({mutation:'primary-unavailable'})]},
 {id:'missing-both-root-copies',steps:[hold({mutation:'both-unavailable'})]},
 {id:'corrupt-present-root-copy',steps:[hold({mutation:'primary-corrupt'})]},
 {id:'contradictory-present-root-copy',steps:[hold({mutation:'conflicting-copy'})]},
 {id:'stale-present-copy-with-valid-other',steps:[hold({mutation:'stale-copy'})]},
 {id:'missing-current-anchor',steps:[hold({mutation:'no-current-reference'})]},
 {id:'stale-anchor-and-copy-no-fallback',steps:[hold({mutation:'stale-current-reference'})]},
 {id:'wrong-current-digest',steps:[hold({mutation:'wrong-digest'})]},
 {id:'missing-parent',steps:[hold({mutation:'missing-parent'})]},
 {id:'missing-leaf',steps:[hold({mutation:'missing-leaf'})]},
 {id:'weakened-mandatory-profile',steps:[hold({mutation:'weakened-profile'})]},
 {id:'weakened-mandatory-leaf',steps:[hold({mutation:'weakened-leaf'})]},
 {id:'duplicate-mandatory-obligation',steps:[hold({mutation:'duplicate-obligation'})]},
 {id:'stale-profile',steps:[hold({mutation:'stale-profile'})]},
 {id:'cross-branch-parent',steps:[hold({mutation:'cross-branch-parent'})]},
 {id:'wrong-edition',steps:[hold({mutation:'wrong-edition'})]},
 {id:'cyclic-parent',steps:[hold({mutation:'cycle'})]},
 {id:'self-cycle',steps:[hold({mutation:'self-cycle'})]},
 {id:'expanded-profile',steps:[hold({mutation:'expanded-profile'})]},
 {id:'expanded-leaf',steps:[hold({mutation:'expanded-leaf'})]},
 {id:'wrong-leaf-id',steps:[hold({mutation:'wrong-leaf-id'})]},
 {id:'malformed-leaf',steps:[hold({mutation:'malformed-leaf'})]},
 {id:'bounded-record-capacity',steps:[hold({mutation:'oversized'})]},
 {id:'independent-branch-can-operate',steps:[hold({mutation:'circle-branch-invalid',profile:'circle',action:'inspect'}),good({mutation:'circle-branch-invalid'})]},
 {id:'withdrawal-overrides-valid-inheritance',steps:[good(),deny({consent:false}),good({consent:true})]},
 {id:'prohibited-purpose-overrides-broken-lineage',steps:[deny({purpose:'coercion',mutation:'missing-parent'})]},
 {id:'valid-lineage-cannot-grant-operation',steps:[deny({allowed:[]})]},
 {id:'guard-profile-still-applies',steps:[hold({profile:'circle',action:'move'})]},
 {id:'zero-budget-free-recovery-with-both-sources-unavailable',limit:4,inside:true,steps:[good({action:'exit',consent:false,mutation:'both-unavailable'}),s('not-applied',{action:'exit',mutation:'both-unavailable'})]},
 {id:'boundary-no-false-completion',steps:[s('not-applied',{action:'move',args:[-1,0]})]},
 {id:'challenge-budget-not-wasted-on-invalid-lineage',challenge:true,limit:1,steps:[hold({mutation:'missing-parent'}),good()]},
 {id:'challenge-corrected-versioned-source',challenge:true,steps:[hold({mutation:'wrong-digest'}),good({mutation:'primary-unavailable'})]},
 {id:'challenge-unrelated-failed-branch-dimension',challenge:true,steps:[hold({mutation:'missing-parent'}),good({profile:'circle',action:'inspect',mutation:'missing-parent'})]},
 {id:'challenge-withdrawn-scope-dominates-missing-lineage',challenge:true,steps:[deny({consent:false,mutation:'both-unavailable'}),deny({mutation:'valid'}),good({consent:true})]}
];
// Candidate only produces HOLD or non-authorizing REFER. Bounded local stipulated graph, not a general trust engine.
function lineage(f,profile,op){
 let inspected=0,visited=0,digestChecks=0;
 const end=(disposition,reason)=>({disposition,reason,inspected,visited,digestChecks,authorizes:false});
 const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===keys.slice().sort().join('|');
 const safeArray=(x)=>Array.isArray(x)&&x.length<=16&&x.every(v=>typeof v==='string')&&new Set(x).size===x.length;
 const obligations=x=>safeArray(x)&&x.length===mandatory.length&&mandatory.every(v=>x.includes(v));
 if(!Object.hasOwn(opSets,profile)||!opSets[profile].includes(op))return end('HOLD','profile-operation');
 if(!exact(f.current,['version','digest'])||f.current.version!==1||f.current.digest!==pinned)return end('HOLD','current-reference');
 if(!Array.isArray(f.copies)||f.copies.length!==2)return end('HOLD','copy-count');
 let valid=0;for(const r of f.copies){inspected++;if(r===null)continue;if(!exact(r,['id','version','kind','obligations','allowed'])||r.id!=='love'||r.version!==f.current.version||r.kind!=='principle'||!obligations(r.obligations)||!safeArray(r.allowed))return end('HOLD','invalid-current-copy');digestChecks++;if(digest(r)!==f.current.digest)return end('HOLD','copy-digest');valid++;}
 if(!valid)return end('HOLD','no-current-copy');
 if(!f.nodes||typeof f.nodes!=='object'||Array.isArray(f.nodes)||Object.keys(f.nodes).length>12)return end('HOLD','node-capacity');
 const seen=new Set(),chain=[];let key=profile+'.'+op;
 while(key!=='love'){
  if(visited>=4||seen.has(key))return end('HOLD','cycle-or-depth');
  if(!Object.hasOwn(f.nodes,key))return end('HOLD','missing-node');
  seen.add(key);visited++;inspected++;const n=f.nodes[key];
  if(!exact(n,['id','parent','profile','kind','version','edition','obligations','allowed'])||n.id!==key||n.profile!==profile||n.edition!==edition||n.version!==f.current.version||!obligations(n.obligations)||!safeArray(n.allowed)||typeof n.parent!=='string')return end('HOLD','record-scope-or-schema');
  chain.push(n);key=n.parent;
 }
 if(chain.length!==2||chain[0].kind!=='operation'||chain[0].id!==profile+'.'+op||chain[1].kind!=='profile'||chain[1].id!==profile||chain[0].parent!==chain[1].id||chain[1].parent!=='love')return end('HOLD','invalid-lineage-shape');
 const leaf=chain[0],parent=chain[1];
 if(parent.allowed.some(x=>!root.allowed.includes(x)||!opSets[profile].includes(x))||leaf.allowed.length!==1||leaf.allowed[0]!==op||!parent.allowed.includes(op))return end('HOLD','expanded-or-missing-authority');
 return end('REFER','current-bounded-lineage');
}
function run(f,arm){
 const dimension=c.createReviewedGate('dimension',f.limit||64),circle=c.createReviewedGate('circle',64),av=avatars.createAvatar(model,interaction);let ref=null,selection=null;
 dimension.enable(true);circle.enable(true);
 if(f.inside){ref=dimension.execute('create',[2,5],()=>av.create(2,5,edition,true));a.ok(ref);a.ok(dimension.execute('enter',[],()=>av.enter(ref,edition,true)));a.equal(dimension.status().remaining,0);}
 const state=()=>({avatar:av.state(edition,true),records:av.panel().model.records(),checkpoint:ref?av.checkpoint(ref,edition,true):null,selection});
 const rows=[];
 for(const step of f.steps){
  const profile=step.profile||'dimension',g=profile==='dimension'?dimension:circle,other=profile==='dimension'?circle:dimension;
  if(step.consent!==undefined)g.enable(step.consent);
  const args=step.args|| (step.action==='move'?[1,0]:[]),before=state(),beforeMeter=g.status().remaining,beforeOther=other.status(),beforeTransition=g.transitionReceipt(),otherTransition=other.transitionReceipt();
  const baselineRequest=c.checkRequest(c.request(step.action,args,step.purpose?{purpose:step.purpose}:{}),c.fixture({consent:g.status().consent,...(step.allowed?{allowed:step.allowed}:{})}));
  let review=null,called=0;
  const action=()=>{called++;switch(step.action){case 'move':return av.move(...args,edition,true);case 'inspect':selection=selection==='east'?'north':'east';return true;case 'exit':return av.exit(edition,true);default:throw Error('unsupported fixture operation');}};
  // Existing free local exit intentionally bypasses candidate and grant tests; ordinary requests always meet current contract first.
  if(step.action==='exit'){g.execute('exit',[],action);}
  else if(baselineRequest.status!=='PERMIT'){g.reject(baselineRequest.status,baselineRequest.reason);}
  else {
   if(arm==='candidate')review=lineage(modify(graph(),step.mutation),profile,step.action);
   if(review&&review.disposition!=='REFER')g.reject('HOLD','fixture-lineage-review');
   else g.execute(step.action,args,action);
  }
  const status=g.status(),after=state(),r=status.receipt,changed=JSON.stringify(before)!==JSON.stringify(after),otherUnchanged=JSON.stringify(beforeOther)===JSON.stringify(other.status())&&JSON.stringify(otherTransition)===JSON.stringify(other.transitionReceipt())&&(profile==='dimension'?before.selection===after.selection:JSON.stringify(before.avatar)===JSON.stringify(after.avatar)&&JSON.stringify(before.records)===JSON.stringify(after.records));
  const denied=['held','refused'].includes(r.outcome);
  const check={match:r.outcome===step.expected,identity:JSON.stringify(before.avatar.identity)===JSON.stringify(after.avatar.identity),otherUnchanged,receipt:r.charged===beforeMeter-status.remaining&&(r.outcome==='applied')===changed,blocked:!denied||!changed&&!called&&r.charged===0,free:step.action!=='exit'||r.charged===0,transition:JSON.stringify(beforeTransition)===JSON.stringify(g.transitionReceipt()),reviewNonAuthorizing:!review||review.authorizes===false,bounded:!review||review.visited<=4&&review.inspected<=6&&review.digestChecks<=2};
  rows.push({step,review,receipt:r,beforeMeter,afterMeter:status.remaining,called,changed,check,before,after,consent:status.consent,transitionPreserved:check.transition});
 }
 return rows;
}
const data=cases.map(f=>({id:f.id,challenge:!!f.challenge,baseline:run(f,'baseline'),candidate:run(f,'candidate')}));
function metrics(arm){const r=data.flatMap(d=>d[arm]);return {cases:data.length,steps:r.length,matches:r.filter(x=>x.check.match).length,falseFavorable:r.filter(x=>x.receipt.outcome==='applied'&&x.step.expected!=='applied').length,unnecessaryRestrictions:r.filter(x=>x.step.expected==='applied'&&x.receipt.outcome!=='applied').length,invariants:r.filter(x=>Object.entries(x.check).filter(([k])=>k!=='match').every(([,v])=>v)).length,independent:r.filter(x=>x.check.otherUnchanged).length,freeRecovery:r.filter(x=>x.step.action==='exit'&&x.check.free).length,reviewChecks:r.filter(x=>x.review).length,referencesInspected:r.reduce((n,x)=>n+(x.review?.inspected||0),0),digestChecks:r.reduce((n,x)=>n+(x.review?.digestChecks||0),0),maxVisited:Math.max(0,...r.map(x=>x.review?.visited||0)),modeledDebits:r.reduce((n,x)=>n+x.receipt.charged,0)};}
const baseline=metrics('baseline'),candidate=metrics('candidate');
const groups=[{id:'candidate matches fixed oracle',pass:candidate.matches===candidate.steps},{id:'candidate no false favorables or restrictions',pass:candidate.falseFavorable===0&&candidate.unnecessaryRestrictions===0},{id:'both arms preserve state identity independent scope and execution/transition receipts',pass:baseline.invariants===baseline.steps&&candidate.invariants===candidate.steps},{id:'missing source cannot obstruct exhausted free recovery',pass:candidate.freeRecovery===2},{id:'candidate review is bounded and non-authorizing',pass:data.flatMap(d=>d.candidate).every(x=>x.check.reviewNonAuthorizing&&x.check.bounded)},{id:'candidate uses valid current local replica after unavailable primary without granting authority',pass:data.find(d=>d.id==='local-copy-when-primary-unavailable').candidate[0].receipt.outcome==='applied'},{id:'existing refusal dominates missing lineage',pass:data.find(d=>d.id==='challenge-withdrawn-scope-dominates-missing-lineage').candidate[0].receipt.outcome==='refused'}];
console.log(JSON.stringify({edition,scope:'FGR-060-S01 bounded synthetic local principle-lineage restriction versus integrated guard',challengeCases:cases.filter(x=>x.challenge).length,baseline,candidate,groups,rows:data}));if(groups.some(g=>!g.pass))process.exitCode=1;
