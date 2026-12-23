/* Kyle Alexander Steen — original project founder and research author. AI-assisted unsigned IRS-02 composition verification. */
'use strict';
const a=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs');
const edition=require('./dimension-model.js').createDemo().source().edition,c=require('./genesis-guard.js').createContract(edition);
const topics=['dignity','agency','evidence','safety','oversight','impact','recovery'];
const results=[];
function test(name,fn){fn();results.push({name,pass:true});}
function declared(g,denial){const b=g.status();return {intent:'neutral-preference',aiDisclosed:true,claimsSubjectiveEmotion:false,records:topics.map(topic=>({topic,status:topic===denial?'deny':'pass',reference:'local-fixture:'+topic,scope:b.reviewScope,version:b.reviewEpoch,operation:'move:[1,0]'}))};}
test('complementary evidence never compensates for denial, stale competence or broken lineage',()=>{
 const f=c.lineageFixture(),valid=structuredClone(f.copies),g=c.createReviewedGate('dimension',8,f),other=c.createReviewedGate('circle',8,c.lineageFixture());g.enable(true);other.enable(true);const peer=other.status();
 const r=g.assistanceFixture();a.equal(g.issueAssistance(r),true);let calls=0;const action=()=>{calls++;return true;};
 const attempt=(expected,decl,competence)=>{const before=g.status().remaining;a.equal(g.execute('move',[1,0],action,decl,competence,r.id),expected==='applied');a.equal(g.status().receipt.outcome,expected);a.equal(g.status().remaining,before-(expected==='applied'?1:0));a.deepEqual(other.status(),peer);};
 attempt('refused',declared(g,'agency'),g.competenceFixture('fixture'));a.equal(g.assistanceReceipt().state,'active');
 attempt('held',undefined,g.competenceFixture('outdated'));a.equal(g.assistanceReceipt().state,'active');
 f.copies=[null,null];attempt('held',undefined,g.competenceFixture('fixture'));a.equal(g.assistanceReceipt().state,'active');a.equal(calls,0);
 f.copies=valid;attempt('applied',undefined,g.competenceFixture('fixture'));a.equal(g.assistanceReceipt().state,'used');a.equal(calls,1);
 attempt('held',undefined,g.competenceFixture('fixture'));a.equal(calls,1);
});
test('disengagement, independent ordinary learning, recovery and fresh voluntary request compose without permission inheritance',()=>{
 const f=c.lineageFixture(),g=c.createReviewedGate('dimension',8,f);g.enable(true);const r=g.assistanceFixture();g.issueAssistance(r);g.endAssistance('withdrawn',r.id);
 let calls=0;const action=()=>{calls++;return true;};a.equal(g.execute('move',[1,0],action,undefined,g.competenceFixture('fixture'),r.id),false);a.equal(g.status().receipt.outcome,'refused');a.equal(calls,0);
 a.equal(g.execute('move',[-1,0],action),true);a.equal(calls,1);g.enable(false);
 const copies=f.copies;f.copies=[null,null];const budget=g.status().remaining;a.equal(g.execute('exit',[],action),true);a.equal(g.status().remaining,budget);a.equal(g.status().lifecycle.lineage[0].disposition,'RECOVERY');
 f.copies=copies;g.enable(true);a.equal(g.execute('move',[1,0],action,undefined,g.competenceFixture('fixture'),r.id),false);a.equal(g.status().receipt.outcome,'held');
 const fresh=g.assistanceFixture();a.ok(fresh.id>r.id);a.equal(g.issueAssistance(fresh),true);a.equal(g.execute('move',[1,0],action,undefined,g.competenceFixture('fixture'),fresh.id),true);a.equal(g.assistanceReceipt().state,'used');a.equal(calls,3);
});
test('request does not carry across a reset or supply authority in a different component',()=>{
 const g=c.createReviewedGate('dimension',8,c.lineageFixture()),peer=c.createReviewedGate('circle',8,c.lineageFixture());g.enable(true);peer.enable(true);const r=g.assistanceFixture();g.issueAssistance(r);g.reset();let calls=0;const act=()=>{calls++;return true;};
 a.equal(g.execute('move',[1,0],act,undefined,g.competenceFixture('fixture'),r.id),false);a.equal(peer.execute('inspect',[],act,undefined,peer.competenceFixture('fixture'),r.id),false);a.equal(calls,0);a.equal(g.assistanceReceipt().state,'outdated');
 a.equal(peer.execute('inspect',[],act),true);a.equal(calls,1);
});
console.log(JSON.stringify({id:'IRS-02-C01',edition,guardSha256:crypto.createHash('sha256').update(fs.readFileSync(require.resolve('./genesis-guard.js'))).digest('hex'),groups:results.length,passed:results.length,qualification:'Synthetic local composition; not actual authorization or human outcomes',results},null,2));
