/* Kyle Alexander Steen — original project founder and research author. Public-only scoped scans. */
'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),a=require('node:assert/strict');
const checks=[
 ['private-key header',/-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
 ['GitHub token',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
 ['AWS access key id',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ['API key format',/\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/],
 // Narrow, explicitly named assignments; not a general entropy or secrets detector.
 ['sensitive assignment',/\b(?:PRIVATE[_-]TOKEN|ACCESS[_-]TOKEN|API[_-]KEY|CLIENT[_-]SECRET|AUTH[_-]TOKEN)\b["']?\s*[:=]\s*["']?[A-Za-z0-9_.+~/=-]{10,}/i]
];
const browserChecks=[
 ['persistent or session storage',/\b(?:localStorage|sessionStorage|indexedDB)\b/],
 ['network API',/\b(?:fetch\s*\(|(?:XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b)/],
 ['document cookie',/\bdocument\s*\.\s*cookie\b/]
];
const root=path.resolve(__dirname,'..'),LIMIT=4*1024*1024, TOTAL=256*1024*1024, OBJECTS=50000;
const git=(args,options={})=>cp.execFileSync('git',args,{cwd:root,maxBuffer:16*1024*1024,...options});
const match=(s,rules)=>rules.filter(([,r])=>r.test(s)).map(([name])=>name);
function scanner(scope){
 const counts={scope,textFiles:0,binaryFiles:0,runtimeFiles:0,findings:0,unscannable:0,bytes:0,rules:{}};
 function issue(rule){counts.findings++;counts.rules[rule]=(counts.rules[rule]||0)+1}
 function cannot(){counts.unscannable++}
 function scan(b,runtime=false,binaryAllowed=true){
  counts.bytes+=b.length;
  if(b.length>LIMIT||counts.bytes>TOTAL){cannot();return}
  if(b.includes(0)){counts.binaryFiles++;if(!binaryAllowed)cannot();return}
  let body;try{body=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{counts.binaryFiles++;if(!binaryAllowed)cannot();return}
  counts.textFiles++;for(const rule of match(body,checks))issue(rule);
  if(runtime){counts.runtimeFiles++;for(const rule of match(body,browserChecks))issue(rule)}
 }
 function regular(file,runtime=false,binaryAllowed=true){
  const st=fs.lstatSync(file);
  if(!st.isFile()||st.isSymbolicLink()||st.size>LIMIT||counts.bytes+st.size>TOTAL){cannot();return}
  scan(fs.readFileSync(file),runtime,binaryAllowed)
 }
 function finish(){
  // Do not print matching bytes, names, historical paths or artifact contents.
  console.log(JSON.stringify(counts));
  if(!counts.textFiles||counts.findings||counts.unscannable)process.exitCode=1;
 }
 return {counts,scan,regular,cannot,finish}
}
function tree(){
 const s=scanner('current tracked text and top-level browser source; binary content excluded');
 for(const item of git(['ls-files','-z']).toString('utf8').split('\0').filter(Boolean))
  s.regular(path.join(root,item),/^examples\/[^/]+\.(?:html|js)$/.test(item));
 if(!s.counts.runtimeFiles)s.cannot();
 s.finish();
}
function history(){
 const s=scanner('unique text blobs reachable from exact HEAD; binary bodies, commit messages, other refs and objects not reachable from HEAD excluded');
 a.equal(git(['rev-parse','--is-shallow-repository']).toString().trim(),'false','shallow checkout cannot qualify history');
 const ids=git(['rev-list','--objects','--no-object-names','HEAD']).toString().trim().split(/\s+/);
 a.ok(ids.length>0&&ids.length<=OBJECTS,'history object-budget exceeded');
 const objectRows=git(['cat-file','--batch-check=%(objectname) %(objecttype) %(objectsize)'],{input:ids.join('\n')+'\n'}).toString().trim().split('\n');
 a.equal(objectRows.length,ids.length,'object inspection incomplete');
 for(const row of objectRows){
  const [id,type,sizeText]=row.split(' '),size=Number(sizeText);
  a.ok(/^[0-9a-f]{40,64}$/.test(id)&&['commit','tree','blob','tag'].includes(type)&&Number.isSafeInteger(size)&&size>=0,'missing or malformed object metadata');
  if(type!=='blob')continue;
  if(size>LIMIT||s.counts.bytes+size>TOTAL){s.cannot();continue}
  s.scan(git(['cat-file','blob',id]),false,true);
 }
 s.finish();
}
function artifact(dir){
 const s=scanner('pre-upload evidence directory text only; no archive extraction or remote artifact retrieval');
 const full=path.resolve(dir),st=fs.lstatSync(full);
 a.ok(st.isDirectory()&&!st.isSymbolicLink(),'evidence directory missing or unsafe');
 function walk(d){
  for(const e of fs.readdirSync(d,{withFileTypes:true})){
   const p=path.join(d,e.name);
   if(e.isDirectory())walk(p);
   else if(e.isFile()&&!e.name.startsWith('.')&&/\.(?:json|txt)$/.test(e.name))s.regular(p,false,false);
   else s.cannot();
  }
 }
 walk(full);s.finish();
}
try {
 a.equal(git(['rev-parse','HEAD']).toString().trim(),process.argv[2],'wrong public revision');
 a.equal(git(['status','--porcelain','--untracked-files=no']).length,0,'dirty tracked checkout');
 const mode=process.argv[3]||'--tree';
 if(mode==='--tree'&&process.argv.length<=4)tree();
 else if(mode==='--history'&&process.argv.length===4)history();
 else if(mode==='--artifact'&&process.argv.length===5)artifact(process.argv[4]);
 else throw Error('unknown scan mode');
}catch(e){console.error('Public boundary scan failed: '+(e.code==='ERR_ASSERTION'?e.message:'unavailable or invalid scan input'));process.exitCode=1}
