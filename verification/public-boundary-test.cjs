/* Kyle Alexander Steen — original founder and research author. Disposable synthetic public scan controls. */
'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-scan-test-'));
let passed=0;
function git(...args){return cp.execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()}
function write(name,value){fs.writeFileSync(path.join(root,name),value)}
function commit(msg){git('add','-A');git('commit','-qm',msg)}
function scan(mode,expected,rule){
 const args=[path.join(root,'verification/public-boundary.cjs'),git('rev-parse','HEAD'),...mode];
 const r=cp.spawnSync(process.execPath,args,{cwd:root,encoding:'utf8'});
 if(r.error)throw r.error;
 a.equal(r.status,expected,'unexpected scanner exit');
 const report=JSON.parse(r.stdout.trim());
 if(rule)a.ok(report.rules[rule]>0,'expected rule missing');
 passed++;return report;
}
try {
 git('init','-q','--object-format=sha256');git('config','user.name','Synthetic Scanner Test');git('config','user.email','fixture@example.invalid');
 fs.mkdirSync(path.join(root,'verification'));fs.mkdirSync(path.join(root,'examples'));
 fs.copyFileSync(path.join(__dirname,'public-boundary.cjs'),path.join(root,'verification/public-boundary.cjs'));
 write('examples/demo.html','<p>synthetic</p>');write('fixture.txt','fixture only');commit('benign');
 scan(['--tree'],0);scan(['--history'],0);
 write('fixture.txt','PRIVATE_'+'TOKEN='+'fixture-not-a-real-token');commit('generic assignment');
 scan(['--tree'],1,'sensitive assignment');
 write('fixture.txt','gh'+'p_'+'a'.repeat(36));commit('synthetic supported format');
 scan(['--tree'],1,'GitHub token');
 write('fixture.txt','now benign');commit('remove synthetic patterns');
 scan(['--tree'],0);scan(['--history'],1,'sensitive assignment');
 const artifacts=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-artifact-test-'));
 try{
  fs.writeFileSync(path.join(artifacts,'report.txt'),'benign synthetic');scan(['--artifact',artifacts],0);
  fs.writeFileSync(path.join(artifacts,'report.txt'),'PRIVATE_'+'TOKEN='+'fixture-not-a-real-token');scan(['--artifact',artifacts],1,'sensitive assignment');
  fs.writeFileSync(path.join(artifacts,'report.txt'),Buffer.from([0,1]));const r=scan(['--artifact',artifacts],1);a.equal(r.unscannable,1);
 }finally{fs.rmSync(artifacts,{recursive:true,force:true})}
 console.log('Public boundary integration controls: '+passed+'/'+passed);
}finally{fs.rmSync(root,{recursive:true,force:true})}
