/* Kyle Alexander Steen — original project founder/research author.
   Synthetic contract pilot only; no authenticated claims or operational authorization. */
'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), cp=require('node:child_process');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const guard=require(path.join(root,'examples/genesis-guard.js')).createContract('public');
const levels='Base Meta Super Hyper Ultra Quantum Magic Transformative'.split(' ');
const topics='dignity agency evidence safety oversight impact recovery'.split(' ');
const denied='military weaponry harm destruction coercion unauthorized-surveillance nuclear'.split(' ');
const purposes=['educational','local-research','unknown',...denied];
const sha=raw=>crypto.createHash('sha256').update(raw).digest('hex');
const sorted=v=>Array.isArray(v)?v.map(sorted):v!==null&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sorted(v[k])])):v;
const canonical=v=>Buffer.from(JSON.stringify(sorted(v)),'utf8');
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.split(' ').length&&keys.split(' ').every(k=>Object.hasOwn(v,k));
const id=v=>typeof v==='string'&&/^fixture-[a-z0-9-]{1,60}(?![\s\S])/.test(v);
const integer=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000;
function valid(v){
 if(!exact(v,'contract id scope revision purpose operation level tick assurance consent records'))return false;
 const c=v.consent,rs=v.records;
 return v.contract===1&&id(v.id)&&id(v.scope)&&integer(v.revision)&&integer(v.tick)&&purposes.includes(v.purpose)
 &&v.operation==='observe:[1]'&&levels.includes(v.level)&&['fixture-reviewed','unverified'].includes(v.assurance)
 &&exact(c,'scope revision purpose state start expires')&&id(c.scope)&&integer(c.revision)&&purposes.includes(c.purpose)&&['granted','revoked','unknown'].includes(c.state)&&integer(c.start)&&integer(c.expires)
 &&Array.isArray(rs)&&rs.length<=14&&rs.every(r=>exact(r,'topic outcome reference scope revision operation')&&topics.includes(r.topic)&&['pass','deny','unknown'].includes(r.outcome)&&id(r.reference)&&id(r.scope)&&integer(r.revision)&&['observe:[1]','observe:[2]'].includes(r.operation));
}
function decode(raw){
 if(raw.length>16384||raw.some(b=>b>127))return null;
 try{const v=JSON.parse(raw.toString('ascii'));return valid(v)&&canonical(v).equals(raw)?v:null;}catch(e){if(e instanceof SyntaxError||e instanceof RangeError)return null;throw e;}
}
function assess(raw){
 const v=decode(raw);
 if(v===null)return {disposition:'HOLD',authorizes_operation:false,identity:null,digest:null};
 const c=v.consent;
 const matching=['scope','revision','purpose'].every(k=>c[k]===v[k]);
 const granted=matching&&c.state==='granted'&&c.start<=v.tick&&v.tick<c.expires;
 const revoked=matching&&c.state==='revoked';
 const request=guard.request('observe',[1],{purpose:v.purpose,session:v.scope});
 const check=guard.checkRequest(request,guard.fixture({session:v.scope,now:v.tick,expires:c.expires,consent:revoked?false:granted?true:undefined}));
 const review=guard.reviewLifecycle({scope:v.scope,version:v.revision,operation:v.operation},{intent:'support',aiDisclosed:true,claimsSubjectiveEmotion:false,records:v.records.map(r=>({topic:r.topic,status:r.outcome,reference:r.reference,scope:r.scope,version:r.revision,operation:r.operation}))});
 assert.equal(review.authorizes,false);
 const dispositions=[check.status==='PERMIT'?'REFER':check.status,review.disposition,v.assurance==='fixture-reviewed'?'REFER':'HOLD'];
 assert(dispositions.every(x=>['DENY','HOLD','REFER'].includes(x)));
 return {disposition:dispositions.includes('DENY')?'DENY':dispositions.includes('HOLD')?'HOLD':'REFER',authorizes_operation:false,identity:v.id,digest:sha(raw)};
}
function run(){
 const fixture=fs.readFileSync(path.join(__dirname,'review-fixtures-v1.json')), corpus=JSON.parse(fixture);
 assert.deepEqual(corpus.levels,levels);
 assert.equal(corpus.cases.length,48);assert.equal(new Set(corpus.cases.map(c=>c.id)).size,48);
 const rows=[];
 for(const c of corpus.cases){
  for(const level of c.envelope?levels:[null]){
   const raw=level?canonical({...c.envelope,level}):Buffer.from(c.wire_base64,'base64');
   const actual=assess(raw);
   const expected={disposition:c.expected,authorizes_operation:false,identity:c.valid?c.envelope.id:null,digest:c.valid?sha(raw):null};
   assert.deepEqual(actual,expected,c.id+' / '+level);
   rows.push({case:c.id,level,wire_digest:sha(raw),...actual});
  }
 }
 assert.equal(rows.length,328);return {contract:1,fixture_digest:sha(fixture),rows};
}
function main(){
 const {values:a}=require('node:util').parseArgs({options:{'expected-commit':{type:'string'},out:{type:'string'},compare:{type:'string'}}});
 if(!a['expected-commit']||!a.out)throw Error('expected commit and output required');
 const git=(...args)=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
 const head=git('rev-parse','HEAD');
 if(head!==a['expected-commit']||git('status','--porcelain','--untracked-files=no'))throw Error('wrong or dirty tracked checkout');
 const report=run();
 if(a.compare){const peer=JSON.parse(fs.readFileSync(a.compare));assert.equal(peer.revision,head,'cross-runtime checkpoint mismatch');assert.deepEqual(peer.report,report,'cross-runtime result mismatch');}
 fs.writeFileSync(a.out,JSON.stringify({revision:head,runtime:process.version,report},null,2),{flag:'wx'});
 console.log('JavaScript '+report.rows.length+' golden vector checks passed; fixture '+report.fixture_digest);
}
if(require.main===module)main();

// Verification-only test seam; CLI behavior unchanged.
module.exports={assess};
