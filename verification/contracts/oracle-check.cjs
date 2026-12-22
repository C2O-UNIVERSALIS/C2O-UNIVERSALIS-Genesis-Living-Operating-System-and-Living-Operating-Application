/* Kyle Alexander Steen — original founder and research author. Verification only. */
'use strict';
const fs=require('node:fs'),a=require('node:assert/strict');
const {assess}=require('./review_adapter.cjs');
const rows=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
a.equal(rows.length,1926);
for(const [i,row] of rows.entries()){
 a.deepEqual(assess(Buffer.from(row.wire,'base64')),row.expected,'generated oracle vector '+i);
 a.equal(row.expected.authorizes_operation,false);
}
console.log('JavaScript requirements oracle controls: '+rows.length+'/'+rows.length);
