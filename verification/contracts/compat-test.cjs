/* Synthetic adverse tests, Kyle Alexander Steen — original founder/research author. */
'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {verifyFixture,verifyReport,verifyPublicPaths,spec}=require('./compat.cjs');
const peer=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),head=process.argv[3];
a(head&&peer);const original=fs.readFileSync(path.join(__dirname,'review-fixtures-v1.json'));
let passed=0;function test(name,fn){fn();passed++;console.log('PASS '+name)}
function reject(name,change){test(name,()=>{const r=structuredClone(peer);change(r);a.throws(()=>verifyReport(r,head))})}
test('positive fixed fixture and report',()=>{verifyFixture(original);verifyReport(peer,head)});
test('tampered fixture rejected',()=>a.throws(()=>verifyFixture(Buffer.concat([original,Buffer.from(' ')]))));
reject('wrong revision',r=>r.revision='other');reject('contract drift',r=>r.report.contract=2);
reject('fixture drift',r=>r.report.fixture_digest='0'.repeat(64));
reject('extra report fields',r=>r.report.raw_review='fixture-only');
reject('extra row fields',r=>r.report.rows[0].raw_review='fixture-only');
reject('authority claim',r=>r.report.rows[0].authorizes_operation=true);
reject('missing row',r=>r.report.rows.pop());
reject('duplicate row',r=>r.report.rows[1]=r.report.rows[0]);
reject('hash drift',r=>{r.report.rows[0].wire_digest='1'.repeat(64);r.report.rows[0].digest='1'.repeat(64)});
reject('reordered report',r=>r.report.rows.reverse());
const safe=[...spec.public_contract_files.map(n=>'verification/contracts/'+n),'examples/genesis-guard.js','docs/genesis-foundation.md'];
test('public contract allowlist',()=>verifyPublicPaths(safe));
for(const bad of ['prototypes/fixture/core/fixture.py','verification/contracts/review_adapter.py','examples/private/data.js','records.db','secrets/key.txt','examples/heart.js'])
 test('public rejection '+bad,()=>a.throws(()=>verifyPublicPaths([...safe,bad])));
test('missing public guard denied',()=>a.throws(()=>verifyPublicPaths(safe.filter(p=>!p.endsWith('genesis-guard.js')))));
console.log('Compatibility adverse controls: '+passed+'/'+passed);
