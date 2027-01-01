/* Kyle Alexander Steen — original project founder and research author.
 * AI-assisted unsigned IRS-01/02 scoped synthetic qualification; no runtime authority. */
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs');
const edition=require('./dimension-model.js').createDemo().source().edition;
const c=require('./genesis-guard.js').createContract(edition);
const topics=['dignity','agency','evidence','safety','oversight','impact','recovery'];
const choices=['pass','unknown','deny'], results=[], failures=[];
const expectedCounts={applied:1,held:127,refused:2059};
const expected=states=>states.includes('deny')?'refused':states.includes('unknown')?'held':'applied';
function fresh(states,assisted){
 const g=c.createReviewedGate('dimension',8,c.lineageFixture()),peer=c.createReviewedGate('circle',8,c.lineageFixture());
 g.enable(true);peer.enable(true);
 const s=g.status(),declared={intent:'support',aiDisclosed:true,claimsSubjectiveEmotion:false,
  records:topics.map((topic,i)=>({topic,status:states[i],reference:'fixture:'+topic,scope:s.reviewScope,version:s.reviewEpoch,operation:'move:[1,0]'}))};
 const r=assisted?g.assistanceFixture():null;
 if(r)assert.equal(g.issueAssistance(r),true);
 return {g,peer,declared,r};
}
function verify(z,outcome){
 const {g,peer,declared,r}=z,before=g.status().remaining,other=peer.status();
 let callbacks=0;
 const actual=g.execute('move',[1,0],()=>{callbacks++;return true;},declared,r?g.competenceFixture('fixture'):undefined,r?r.id:undefined);
 const status=g.status(),applied=outcome==='applied';
 assert.equal(actual,applied);
 assert.equal(callbacks,applied?1:0);
 assert.equal(status.receipt.outcome,outcome);
 assert.equal(status.receipt.decision,applied?'PERMIT':outcome==='refused'?'DENY':'HOLD');
 assert.equal(status.receipt.charged,applied?1:0);
 assert.equal(before-status.remaining,applied?1:0);
 assert.equal(status.lifecycle.authorizes,false);
 assert.deepEqual(peer.status(),other);
 if(r)assert.equal(g.assistanceReceipt().state,applied?'used':'active');
}
for(const assisted of [false,true]){
 const observed={applied:0,held:0,refused:0},planned={applied:0,held:0,refused:0};
 for(let index=0;index<3**7;index++){
  let n=index;
  const states=topics.map(()=>{const value=choices[n%3];n=Math.floor(n/3);return value;});
  const oracle=expected(states);
  planned[oracle]++;
  try{verify(fresh(states,assisted),oracle);observed[oracle]++;}
  catch(e){failures.push({assisted,index,states,expected:oracle,error:e.message});}
 }
 assert.deepEqual(planned,expectedCounts);
 results.push({assisted,planned,matched:observed});
}
const negativeControls=[
 ['missing-record','held',d=>d.records.pop()],
 ['duplicate-favorable-record','held',d=>d.records.push({...d.records[0]})],
 ['duplicate-valid-denial','refused',d=>d.records.push({...d.records[0],status:'deny'})],
 ['missing-record-with-valid-denial','refused',d=>{d.records[0].status='deny';d.records.pop();}],
 ['wrong-scope-denial-is-not-valid','held',d=>{d.records[0].status='deny';d.records[0].scope='unrelated-synthetic-scope';}],
 ['stale-version-denial-is-not-valid','held',d=>{d.records[0].status='deny';d.records[0].version=-1;}],
 ['unknown-mandatory-review','held',d=>{d.records[4].status='unknown';}],
 ['false-disclosure-overrides-favorable-records','refused',d=>{d.aiDisclosed=false;}]
];
const controls=[];
for(const assisted of [false,true]){
 for(const [id,outcome,mutate] of negativeControls){
  const z=fresh(topics.map(()=> 'pass'),assisted);
  mutate(z.declared);
  try{verify(z,outcome);controls.push({assisted,id,expected:outcome,pass:true});}
  catch(e){failures.push({assisted,id,expected:outcome,error:e.message});controls.push({assisted,id,expected:outcome,pass:false});}
 }
}
const count=results.reduce((n,r)=>n+Object.values(r.matched).reduce((a,b)=>a+b,0),0);
const report={id:'IRS-review-matrix-01',edition,node:process.version,guardSha256:crypto.createHash('sha256').update(fs.readFileSync(require.resolve('./genesis-guard.js'))).digest('hex'),
 qualification:'Local synthetic complete seven-status vectors; not real consent, production authorization, legal compliance, or human outcomes.',
 vectorsPerMode:2187,matrices:results,matched:count,expectedVectors:4374,negativeControls:controls,matchedNegativeControls:controls.filter(x=>x.pass).length,failures};
console.log(JSON.stringify(report,null,2));
if(failures.length||count!==4374||report.matchedNegativeControls!==16)process.exitCode=1;
