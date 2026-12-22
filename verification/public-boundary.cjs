/* Kyle Alexander Steen — original project founder and research author. Public-only scoped scan. */
'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),a=require('node:assert/strict');
const checks=[
 ['private-key header',/-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
 ['GitHub token',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
 ['AWS access key id',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ['API key format',/\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/]
];
const browserChecks=[
 ['persistent or session storage',/\b(?:localStorage|sessionStorage|indexedDB)\b/],
 ['network API',/\b(?:fetch\s*\(|(?:XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b)/],
 ['document cookie',/\bdocument\s*\.\s*cookie\b/]
];
const match=(s,rules)=>rules.filter(([,r])=>r.test(s)).map(([name])=>name);
a.equal(match('-----BEGIN '+'PRIVATE KEY-----',checks).length,1);
a.equal(match('gh'+'p_'+'a'.repeat(36),checks).length,1);
a.equal(match('fixture-not-a-secret',checks).length,0);
a.equal(match('window.'+'localStorage',browserChecks).length,1);
a.equal(match('fet'+'ch("/fixture")',browserChecks).length,1);
a.equal(match('renderText()',browserChecks).length,0);
const root=path.resolve(__dirname,'..');
const git=(...args)=>cp.execFileSync('git',args,{cwd:root,maxBuffer:16*1024*1024});
try {
 a.equal(git('rev-parse','HEAD').toString().trim(),process.argv[2],'wrong public revision');
 a.equal(git('status','--porcelain','--untracked-files=no').length,0,'dirty tracked checkout');
 let textFiles=0,binaryFiles=0,runtimeFiles=0,findings=0;
 for(const item of git('ls-files','-z').toString('utf8').split('\0').filter(Boolean)){
  const file=path.join(root,item),st=fs.lstatSync(file);
  if(!st.isFile()||st.isSymbolicLink()||st.size>4*1024*1024){console.error('Unscannable tracked object: '+item);findings++;continue}
  const b=fs.readFileSync(file);
  if(b.includes(0)){binaryFiles++;continue}
  textFiles++;
  for(const rule of match(b.toString('utf8'),checks)){console.error('Potential credential format: '+rule+' in '+item);findings++}
  if(/^examples\/[^/]+\.(?:html|js)$/.test(item)){
   runtimeFiles++;
   for(const rule of match(b.toString('utf8'),browserChecks)){console.error('Potential public browser boundary: '+rule+' in '+item);findings++}
  }
 }
 a.ok(textFiles>0&&runtimeFiles>0,'empty scan');
 console.log(JSON.stringify({textFiles,binaryFiles,runtimeFiles,findings,scope:'tracked current text and top-level public browser source; binary contents, history and dynamic behavior excluded'}));
 if(findings)process.exitCode=1;
}catch(e){console.error('Public boundary scan failed: '+e.message);process.exitCode=1}
