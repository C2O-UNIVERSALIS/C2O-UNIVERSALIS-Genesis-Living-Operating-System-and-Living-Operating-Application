/* Kyle Alexander Steen — original project founder and research author.
   Verification-only shared pin and closed report schema. No authorization. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),a=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const spec=JSON.parse(fs.readFileSync(path.join(__dirname,'compat-spec-v1.json'),'utf8'));
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const sorted=v=>Array.isArray(v)?v.map(sorted):v!==null&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sorted(v[k])])):v;
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}(?![\s\S])/.test(v);
const fixtureId=v=>typeof v==='string'&&/^fixture-[a-z0-9-]{1,60}(?![\s\S])/.test(v);
const caseId=v=>typeof v==='string'&&/^[a-z0-9-]{1,80}(?![\s\S])/.test(v);
function verifyFixture(bytes){
 a.equal(sha(bytes),spec.fixture_sha256,'shared fixture pin mismatch');
}
function verifyReport(peer,expectedHead){
 a(exact(peer,['revision','runtime','report']),'closed adapter envelope');
 a.equal(peer.revision,expectedHead,'report checkpoint mismatch');
 a(typeof peer.runtime==='string'&&/^(?:v24|3\.12)\.[0-9]+(?:\.[0-9]+)?(?![\s\S])/.test(peer.runtime),'runtime label');
 const r=peer.report;
 a(exact(r,spec.report_fields),'closed report schema');
 a.equal(r.contract,spec.contract,'contract version mismatch');
 a.equal(r.fixture_digest,spec.fixture_sha256,'report fixture pin mismatch');
 a(Array.isArray(r.rows)&&r.rows.length===spec.row_count,'row inventory');
 const seen=new Set(),counts={REFER:0,HOLD:0,DENY:0};
 for(const row of r.rows){
  a(exact(row,spec.row_fields),'closed row schema');
  a(caseId(row.case)&&(row.level===null||spec.levels.includes(row.level))&&hash(row.wire_digest),'row identity');
  const key=JSON.stringify([row.case,row.level]);a(!seen.has(key),'duplicate row');seen.add(key);
  a(Object.hasOwn(counts,row.disposition),'disposition');counts[row.disposition]++;
  a.equal(row.authorizes_operation,false,'operational authority prohibited');
  a((row.identity===null&&row.digest===null&&row.disposition==='HOLD')||(fixtureId(row.identity)&&hash(row.digest)&&row.digest===row.wire_digest),'accepted digest or malformed wire classification');
 }
 a.deepEqual(counts,spec.dispositions,'disposition inventory');
 const digest=sha(Buffer.from(JSON.stringify(sorted(r)),'ascii'));
 a.equal(digest,spec.normalized_report_sha256,'cross-edition pinned normalized report mismatch');
 return digest;
}
function verifyPublicPaths(paths){
 // A narrow tracked-tree name policy, not a secret/content/history scanner.
 for(const p of paths){
  a(typeof p==='string'&&p.length>0&&!p.includes('\\')&&!p.split('/').includes('..'),'invalid public path');
  a(!/(^|\/)(?:prototypes|core|private|credentials?|secrets?)(\/|$)|(^|\/)heart\.js$|\.(?:db|sqlite3?|pem|key|p12|pfx)$|(^|\/)\.env(?:\.|$)/i.test(p),'restricted public path');
  if(p.startsWith('verification/contracts/'))a(spec.public_contract_files.includes(p.slice('verification/contracts/'.length)),'unapproved public contract export');
 }
 for(const name of spec.public_contract_files)a(paths.includes('verification/contracts/'+name),'missing public contract file');
 a(paths.includes('examples/genesis-guard.js'),'missing public guard');
}
function main(){
 const {values:v}=require('node:util').parseArgs({options:{edition:{type:'string'},'expected-commit':{type:'string'},report:{type:'string',multiple:true},out:{type:'string'}}});
 a(['master','public'].includes(v.edition)&&v['expected-commit']&&v.out,'edition, commit and output required');
 const git=(...args)=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
 const head=git('rev-parse','HEAD');a.equal(head,v['expected-commit'],'wrong checkout');a.equal(git('status','--porcelain','--untracked-files=no'),'','dirty tracked checkout');
 verifyFixture(fs.readFileSync(path.join(__dirname,'review-fixtures-v1.json')));
 const reports=(v.report||[]).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
 a.equal(reports.length,v.edition==='master'?2:1,'runtime report count');
 const kinds=reports.map(r=>r.runtime?.startsWith('v24.')?'node':r.runtime?.startsWith('3.12.')?'python':'unknown').sort();
 a.deepEqual(kinds,v.edition==='master'?['node','python']:['node'],'required runtimes');
 for(const r of reports)verifyReport(r,head);
 if(v.edition==='public')verifyPublicPaths(cp.execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean));
 fs.writeFileSync(v.out,JSON.stringify({schema:spec.schema,contract:spec.contract,edition:v.edition,revision:head,fixture_digest:spec.fixture_sha256,normalized_report_digest:spec.normalized_report_sha256,rows:spec.row_count,dispositions:spec.dispositions,authorizes_operation:false},null,2)+'\n',{flag:'wx'});
 console.log('Compatibility pin PASS: '+v.edition+' '+spec.row_count+' vectors per runtime; '+spec.normalized_report_sha256);
}
if(require.main===module)main();
module.exports={verifyFixture,verifyReport,verifyPublicPaths,spec};
