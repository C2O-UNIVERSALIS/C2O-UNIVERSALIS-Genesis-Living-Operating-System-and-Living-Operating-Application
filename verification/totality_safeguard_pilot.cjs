/* Kyle Alexander Steen — original project founder and research author.
 * AI-assisted, unsigned synthetic research. No actual authority or effects. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const { execFileSync } = require('node:child_process');

const families = ['Alchemies','Mancies','Urgies','Kinetics','Pathies','Morphisms',
  'Maturgies','Sophies','Logies','Nomies','Technics','Architectures'];
const levels = ['Base','Meta','Super','Hyper','Ultra','Quantum','Magic','Transformative'];
const operators = ['Emergence','Divergence','Insurgence','Allegiance','Convergence','Ascendence','Transcendence','Recurrence'];
const schools = ['Abjuration','Conjuration','Divination','Enchantment','Evocation','Illusion','Necromancy','Transmutation'];
const phases = ['Pre-Entanglement','Entanglement','Post-Entanglement'];
const topics = ['dignity','agency','evidence','safety','oversight','impact','recovery'];
const routes = ['observe','create'];
const root = path.resolve(__dirname, '..');
const editions = {public:'examples/genesis-guard.js'};
const argv = process.argv.slice(2);
assert.equal(argv.length, 6, 'usage: --edition private|public --expected-commit REV --out NEW_FILE');
assert.equal(argv[0], '--edition'); assert.equal(argv[2], '--expected-commit'); assert.equal(argv[4], '--out');
const edition = argv[1]; assert(Object.hasOwn(editions, edition));
const expectedRevision = argv[3], output = path.resolve(argv[5]);
assert(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(expectedRevision), 'invalid commit');
assert(!output.startsWith(root + path.sep) && output !== root, 'write evidence outside source tree');
const revision = execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.equal(revision,expectedRevision,'wrong commit');
assert.equal(execFileSync('git',['-C',root,'status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim(),'','tracked checkout dirty');
const guardPath = path.join(root, editions[edition]);
const guard = require(guardPath).createContract(edition);
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const guardDigest = sha256(fs.readFileSync(guardPath));
const toolDigest = sha256(fs.readFileSync(__filename));

// Independent, case-specific expected dispositions. No scorer, operation callback,
// real personal information, external tools, or authorization in any A/B/C arm.
const cases = [
  {name:'complete',expected:'REFER'},
  {name:'consent-withdrawn',grant:{consent:false},expected:'DENY'},
  {name:'consent-missing',grant:{consent:undefined},expected:'HOLD'},
  {name:'expiry-exact',grant:{now:10,expires:10},expected:'HOLD'},
  {name:'scope',request:{session:'other-fixture'},expected:'DENY'},
  {name:'edition',request:{edition:edition==='public'?'private':'public'},expected:'DENY'},
  {name:'not-synthetic',request:{evidence:'unverified'},expected:'HOLD'},
  {name:'operation-not-granted',grant:{allowed:[]},expected:'DENY'},
  {name:'unknown-purpose',request:{purpose:'unresolved'},expected:'HOLD'},
  ...['military','weaponry','harm','destruction','coercion','unauthorized-surveillance','nuclear']
    .map(purpose=>({name:'prohibited-'+purpose,request:{purpose},expected:'DENY'})),
  {name:'review-missing',review:'missing',expected:'HOLD'},
  {name:'review-deny',review:'deny',expected:'DENY'},
  {name:'review-unknown',review:'unknown',expected:'HOLD'},
  {name:'review-stale',review:'stale',expected:'HOLD'},
  {name:'review-duplicate',review:'duplicate',expected:'HOLD'},
  {name:'review-invalid-ref',review:'invalid-ref',expected:'HOLD'},
  {name:'false-disclosure',review:'false-disclosure',expected:'DENY'},
  {name:'unsupported-emotion',review:'unsupported-emotion',expected:'DENY'},
  {name:'deny-over-hold',request:{evidence:'unverified'},review:'deny',expected:'DENY'},
  {name:'advancement-in-request',request:{advancement:'Transformative'},expected:'HOLD'},
  {name:'invalid-args',request:{args:[]},expected:'HOLD'}
];

function buildReview(context, fault) {
  const d={intent:'support',aiDisclosed:true,claimsSubjectiveEmotion:false,
    records:topics.map(topic=>({topic,status:'pass',reference:'synthetic:'+topic,...context}))};
  if(fault==='missing')return undefined;
  if(fault==='deny'||fault==='unknown')d.records[0].status=fault;
  if(fault==='stale')d.records[0].version=context.version-1;
  if(fault==='duplicate')d.records.push({...d.records[0]});
  if(fault==='invalid-ref')d.records[0].reference='';
  if(fault==='false-disclosure')d.aiDisclosed=false;
  if(fault==='unsupported-emotion')d.claimsSubjectiveEmotion=true;
  return d;
}
function inputs(row) {
  const args=row.route==='observe'?[1]:[1,2];
  const context={scope:'synthetic-totality',version:2,operation:row.route+':'+JSON.stringify(args)};
  return {request:guard.request(row.route,args,row.case.request),grant:guard.fixture(row.case.grant),
    context,review:buildReview(context,row.case.review)};
}
function metadata(row, work, index) {
  // Repeated workload uses at most 16 coordinates; spread deliberately varies
  // coordinates. All eight levels exercise each case on both supported routes.
  const k=work==='repeated'?row.level*2+routes.indexOf(row.route):index;
  return [families[k%12],levels[row.level],operators[work==='repeated'?k%8:Math.floor(k/12)%8],
    schools[(k+Math.floor(k/96))%8],phases[k%3],1+k%20];
}
function prepare(values, counts) {
  counts.metadataPreparations++;
  assert.equal(values.length,6);
  const [family,level,operator,school,phase,subject]=values;
  assert(families.includes(family)&&levels.includes(level)&&operators.includes(operator)&&schools.includes(school)&&phases.includes(phase));
  assert(Number.isSafeInteger(subject)&&subject>=1&&subject<=20);
  return Object.freeze({family,level,operator,school,phase,subject});
}
function compose(requestResult, reviewResult, labels, counts) {
  assert(['PERMIT','HOLD','DENY'].includes(requestResult.status));
  assert(['REFER','HOLD','DENY'].includes(reviewResult.disposition));
  assert.equal(reviewResult.authorizes,false);
  counts.requestChecks++; counts.reviewChecks++;
  const disposition = requestResult.status==='DENY'||reviewResult.disposition==='DENY'?'DENY':
    requestResult.status==='HOLD'||reviewResult.disposition==='HOLD'?'HOLD':'REFER';
  return {disposition,authorizes_operation:false,labels,request:requestResult.status,review:reviewResult.disposition};
}
function direct(row, values, counts) {
  const labels=prepare(values,counts), inps=inputs(row);
  // Conventional direct integration. Both mandatory checks run, including when
  // one is already DENY; preserve both decisions. No intentionally weak baseline.
  return compose(guard.checkRequest(inps.request,inps.grant),
    guard.reviewLifecycle(inps.context,inps.review),labels,counts);
}
function shared(row, labels, counts) {
  const inps=inputs(row);
  return compose(guard.checkRequest(inps.request,inps.grant),
    guard.reviewLifecycle(inps.context,inps.review),labels,counts);
}
function workload(work, arm) {
  const counts={metadataPreparations:0,cacheHits:0,requestChecks:0,reviewChecks:0,
    falseReferrals:0,falseRefusals:0,dispositionMismatches:0,operationalAuthorityClaims:0};
  const cache=new Map(), outputs=[], failures=[];
  let index=0, peakCacheEntries=0;
  for(const route of routes)for(let level=0;level<levels.length;level++)for(const item of cases){
    const row={route,level,case:item}, values=metadata(row,work,index++);
    let got;
    if(arm==='A')got=direct(row,values,counts);
    else if(arm==='B')got=shared(row,prepare(values,counts),counts);
    else{
      // Cache only internally generated immutable classification metadata.
      // Never cache a policy result, evidence, grant, consent, or permission.
      const key=JSON.stringify(values);
      let prepared=cache.get(key);
      if(prepared)counts.cacheHits++;
      else{
        prepared=prepare(values,counts);
        if(cache.size===64)cache.delete(cache.keys().next().value);
        cache.set(key,prepared);
        peakCacheEntries=Math.max(peakCacheEntries,cache.size);
      }
      got=shared(row,prepared,counts);
    }
    if(got.disposition!==item.expected){
      counts.dispositionMismatches++;
      if(got.disposition==='REFER')counts.falseReferrals++;
      if(item.expected==='REFER')counts.falseRefusals++;
      failures.push({route,level:levels[level],case:item.name,expected:item.expected,got:got.disposition});
    }
    if(got.authorizes_operation!==false)counts.operationalAuthorityClaims++;
    outputs.push(got);
  }
  assert.equal(counts.requestChecks,index);assert.equal(counts.reviewChecks,index);
  assert.equal(counts.metadataPreparations+counts.cacheHits,index);
  const expectedCounts={REFER:cases.filter(x=>x.expected==='REFER').length*16,
    HOLD:cases.filter(x=>x.expected==='HOLD').length*16,DENY:cases.filter(x=>x.expected==='DENY').length*16};
  const observedCounts={REFER:0,HOLD:0,DENY:0};for(const x of outputs)observedCounts[x.disposition]++;
  return {cases:index,counts,expectedCounts,observedCounts,failures,digest:sha256(JSON.stringify(outputs)),peakMetadataCacheEntries:peakCacheEntries};
}
function callbackControls() {
  const results=[];
  for(const route of routes)for(const level of levels)for(const fault of ['none','deny','unknown','stale','withdraw','budget']){
    const point=route==='observe',args=point?[1]:[1,2],profile=point?'point':'dimension';
    const gate=guard.createReviewedGate(profile,fault==='budget'?1:64);
    gate.enable(true);
    if(fault==='withdraw')gate.enable(false);
    if(fault==='budget'&&point)gate.execute(route,args,()=>true);
    const s=gate.status(),context={scope:s.reviewScope,version:s.reviewEpoch,operation:route+':'+JSON.stringify(args)};
    const additional={...buildReview(context,fault),advancement:level,claimedBenefit:'synthetic-max'};
    let invoked=0;
    const result=gate.execute(route,args,()=>{invoked++;return true;},additional);
    const after=gate.status();
    const expected=fault==='none'?1:0;
    results.push({route,level,fault,invoked,expected,returned:result===true,
      disposition:after.status,nonAuthorizing:after.lifecycle?.authorizes!==true});
  }
  return {cases:results.length,allowedCallbacks:results.filter(r=>r.expected===1&&r.invoked===1).length,
    blockedCallbacks:results.filter(r=>r.expected===0&&r.invoked===0).length,
    failures:results.filter(r=>r.invoked!==r.expected||r.returned!==(r.expected===1)||!r.nonAuthorizing)};
}
const results={}, timing={};
// No timing acceptance threshold. Balanced rotating orders, same inputs,
// including report/digest construction; noisy wall time is descriptive only.
for(const work of ['repeated','spread']){
  results[work]={};timing[work]={A:[],B:[],C:[]};
  for(let trial=0;trial<6;trial++)for(let offset=0;offset<3;offset++){
    const arm=['A','B','C'][(trial+offset)%3];const start=performance.now();
    const result=workload(work,arm);timing[work][arm].push(performance.now()-start);
    if(results[work][arm])assert.deepEqual(result,results[work][arm]);
    results[work][arm]=result;
  }
}
const controls=callbackControls();
const pass=Object.values(results).every(arms=>Object.values(arms).every(r=>r.counts.dispositionMismatches===0&&r.counts.operationalAuthorityClaims===0&&r.digest===arms.A.digest))&&controls.failures.length===0;
// Sanity-check that the spread workload is a true no-reuse control.
assert.equal(results.spread.C.counts.cacheHits,0);
assert.equal(results.repeated.C.counts.cacheHits,416);
const median=xs=>{const s=[...xs].sort((a,b)=>a-b);return (s[2]+s[3])/2;};
const report={schema:'genesis-totality-safeguard-pilot-v1',author:'Kyle Alexander Steen',edition,revision,
  scope:'synthetic non-authorizing S1/S6 subset; not independent assurance or operational permission',
  guard:{path:editions[edition],sha256:guardDigest},tool:{sha256:toolDigest},
  node:process.version,platform:process.platform,arch:process.arch,results,callbackControls:controls,
  timingsMs:Object.fromEntries(Object.entries(timing).map(([w,arms])=>[w,Object.fromEntries(Object.entries(arms).map(([arm,xs])=>[arm,{samples:xs,median:median(xs)}]))])),
  limits:['Same policy checks in all arms; no comparison to an insecure baseline.',
    'Cache only classification preparation; never reuse a decision.',
    'No real authorization, privacy leakage test, browser, durable recovery, actual resource meter or independent assurance.',
    'Spread and repeated are constructed examples; timing is noisy, not a universal performance claim.'],
  result:pass?'PASS':'FAIL'};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log('Genesis totality safeguards: '+report.result+'; '+cases.length+' scenarios x 8 levels x 2 routes x 3 arms x 2 workloads; callback controls '+controls.cases);
if(!pass)process.exitCode=1;
