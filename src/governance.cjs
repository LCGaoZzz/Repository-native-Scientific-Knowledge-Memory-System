#!/usr/bin/env node
'use strict';
// Governance-only managed-block editor. No network, no execution of target files.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const BEGIN='<!-- RSKMS:BEGIN -->', END='<!-- RSKMS:END -->';
const PREFIX='scripts/knowledge/rskms';
const VERSION=1;
const REQUIRED=[
 'knowledge/KNOWLEDGE.md','knowledge/CURRENT_STATE.md','knowledge/UPDATE_PROTOCOL.md',
 'knowledge/ledger.json','knowledge/wiki/CURRENT_CLAIMS.md','knowledge/graph/graph.json',
 'knowledge/registry/engine_lock.json','knowledge/advanced/README.md',
 'knowledge/advanced/approved_sources.json',
];
const ENGINE_REQUIRED=['src/cli.cjs','src/core.cjs','test/core.test.cjs','test/cli.integration.cjs','schema/ledger.schema.json','advanced/rskms.py','advanced/README.md','advanced/requirements.txt'];
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const fail=m=>{throw Error(m);};
function validateDir(x){
 if(typeof x!=='string'||!x||!x.split('/').every(p=>/^[A-Za-z0-9_.-]+$/.test(p)&&!['.','..','.git'].includes(p))||x==='knowledge'||x.startsWith('knowledge/'))fail('unsafe engine directory');
 return x;
}
function text(bytes){
 const s=bytes.toString('utf8');
 if(!Buffer.from(s,'utf8').equals(bytes)||s.includes('\0'))fail('expected valid UTF-8 text');
 return s;
}
function block(lang='en',engine=PREFIX){
 validateDir(engine);
 if(!['en','zh-CN'].includes(lang))fail('language must be en or zh-CN');
 const file=path.join(__dirname,'..','templates',lang==='en'?'AGENTS.md':'AGENTS.zh-CN.md');
 const s=text(fs.readFileSync(file)).replace(/\r\n/g,'\n').trimEnd();
 if(!s.startsWith(BEGIN+'\n')||!s.endsWith('\n'+END))fail('invalid bundled policy template');
 return s.replaceAll(PREFIX,engine);
}
function occurrences(s,t){return s.split(t).length-1;}
function proposed(original,policy,lang='en'){
 const missing=original===null;
 const s=missing?'':text(original);
 const eol=s.includes('\r\n')?'\r\n':'\n';
 const content=policy.replace(/\n/g,eol);
 const n=occurrences(s,BEGIN),m=occurrences(s,END);
 if(n!==m||n>1)fail('ambiguous or malformed RSKMS markers; manual review required');
 let outside=s,next,action;
 if(n===1){
   const a=s.indexOf(BEGIN),b=s.indexOf(END);
   if(b<a|| (a>0&&s[a-1]!=='\n'&&!(a===1&&s[0]==='\uFEFF')) ||
      !['\n','\r',undefined].includes(s[b+END.length]))fail('malformed RSKMS marker placement');
   const old=s.slice(a,b+END.length);
   const v=old.match(/<!-- RSKMS:POLICY_VERSION=(\d+) -->/g)||[];
   if(v.length!==1)fail('missing or ambiguous managed policy version; manual review required');
   const version=Number(v[0].match(/(\d+) -->/)[1]);
   if(!Number.isSafeInteger(version)||version<1||version>VERSION)fail('unsupported managed policy version; refuse downgrade');
   outside=s.slice(0,a)+s.slice(b+END.length);
   next=s.slice(0,a)+content+s.slice(b+END.length);
   action=next===s?'UNCHANGED':'REPLACE_MANAGED_BLOCK';
 }else{
   if(missing)next=(lang==='zh-CN'?'# 科研 Agent 规范':'# Research agent instructions')+eol+eol+content+eol;
   else{
     const sep=!s||s.endsWith(eol+eol)?'':s.endsWith(eol)?eol:eol+eol;
     next=s+sep+content+eol;
   }
   action=missing?'CREATE':'APPEND_MANAGED_BLOCK';
 }
 return {next:Buffer.from(next,'utf8'),action,legacy_mentions:/RSKMS|knowledge\/(?:ledger\.json|KNOWLEDGE\.md|UPDATE_PROTOCOL\.md)|repository.native scientific (?:knowledge|memory)/i.test(outside)};
}
function git(root,args){return cp.execFileSync('git',['-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:32*1024*1024});}
function safeFile(root,rel,optional=false){
 const f=path.join(root,...rel.split('/'));
 let cur=root;
 for(const p of rel.split('/')){
   cur=path.join(cur,p);
   let st;try{st=fs.lstatSync(cur);}catch(e){if(e.code==='ENOENT'&&optional)return null;throw e;}
   if(st.isSymbolicLink())fail('symlink in governance path: '+rel);
   if(cur===f&&!st.isFile())fail('not a regular file: '+rel);
   if(cur!==f&&!st.isDirectory())fail('not a directory: '+rel);
 }
 return f;
}
function inspect(root,lang,engine){
 root=fs.realpathSync(root);
 if(fs.realpathSync(git(root,['rev-parse','--show-toplevel']).trim())!==root)fail('use actual target Git root');
 const head=git(root,['rev-parse','--verify','HEAD^{commit}']).trim();
 if(!/^[0-9a-f]{40}$/.test(head))fail('full target SHA-1 commit required');
 const files=git(root,['ls-files','-z','--cached','--others','--exclude-standard']).split('\0').filter(Boolean);
 const aliases=fs.readdirSync(root).filter(p=>p.toLowerCase()==='agents.md'&&p!=='AGENTS.md');
 if(aliases.length)fail('noncanonical or ambiguous root AGENTS.md casing; reconcile manually first');
 const related=[...new Set(files.filter(p=>p!=='AGENTS.md'&&/(^|\/)(AGENTS(?:\.override)?|CLAUDE|GEMINI)\.md$|^\.github\/copilot-instructions\.md$/i.test(p)))].sort();
 const target=safeFile(root,'AGENTS.md',true);
 const original=target?fs.readFileSync(target):null;
 if(original&&original.length>1024*1024)fail('oversized AGENTS.md; manual review required');
 const policy=block(lang,engine),p=proposed(original,policy,lang);
 const missing=[];
 for(const rel of [...REQUIRED,...ENGINE_REQUIRED.map(x=>engine+'/'+x)])if(!safeFile(root,rel,true))missing.push(rel);
 const report={policy_version:VERSION,target_head:head,path:'AGENTS.md',language:lang,engine_dir:engine,
   action:p.action,original_sha256:original?sha(original):'ABSENT',proposed_sha256:sha(p.next),
   legacy_unmanaged_rskms_mentions:p.legacy_mentions,related_agent_files:related,missing_required_files:missing,
   semantic_review:'REQUIRED: preserve stricter local governance; inspect conflicts and related agent files'};
 return {root,original,proposed:p.next,report};
}
function atomicWrite(root,bytes,original){
 const target=path.join(root,'AGENTS.md'),tmp=path.join(root,'.rskms-agents-'+process.pid+'-'+crypto.randomBytes(8).toString('hex'));
 const fd=fs.openSync(tmp,'wx',0o600);
 try{
   fs.writeFileSync(fd,bytes);fs.fsyncSync(fd);fs.closeSync(fd);
   const old=safeFile(root,'AGENTS.md',true);
   const now=old?fs.readFileSync(old):null;
   if((now===null)!==(original===null)||(now&&!now.equals(original)))fail('AGENTS.md changed; re-plan');
   if(old){fs.chmodSync(tmp,fs.statSync(old).mode&0o777);fs.renameSync(tmp,target);}
   else{fs.chmodSync(tmp,0o644);fs.linkSync(tmp,target);fs.unlinkSync(tmp);}
 }finally{try{fs.closeSync(fd);}catch{}if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
}
function parse(argv){
 const [cmd,...rest]=argv;if(!['render','plan','apply','check'].includes(cmd))fail('commands: render | plan | apply | check');
 const opt={root:process.cwd(),lang:'en',engine:PREFIX},seen=new Set();
 for(let i=0;i<rest.length;i++){
   const key=rest[i];if(seen.has(key))fail('duplicate option '+key);seen.add(key);
   if(key==='--reviewed-legacy'){opt.reviewed=true;continue;}
   const map={'--root':'root','--lang':'lang','--engine-dir':'engine','--expect':'expect'};
   if(!map[key]||!rest[i+1]||rest[i+1].startsWith('--'))fail('unknown/missing option '+key);
   opt[map[key]]=rest[++i];
 }
 validateDir(opt.engine);
 if(!['en','zh-CN'].includes(opt.lang))fail('invalid language');
 if(cmd!=='apply'&&(opt.expect||opt.reviewed))fail('apply-only option');
 return {cmd,opt};
}
function main(){
 const {cmd,opt}=parse(process.argv.slice(2));
 if(cmd==='render'){process.stdout.write(block(opt.lang,opt.engine)+'\n');return;}
 const x=inspect(path.resolve(opt.root),opt.lang,opt.engine),r=x.report;
 if(cmd==='plan'){console.log(JSON.stringify(r,null,2));return;}
 if(r.missing_required_files.length)fail('install/verify referenced project files first: '+r.missing_required_files.join(', '));
 if(cmd==='check'){
   if(r.action!=='UNCHANGED')fail('missing or stale managed policy; run plan and apply after review');
   console.log(JSON.stringify({...r,status:'STRUCTURAL_PASS'},null,2));return;
 }
 if(opt.expect!==r.original_sha256)fail('apply requires --expect with exact original_sha256 from plan (or ABSENT); re-plan');
 if(r.legacy_unmanaged_rskms_mentions&&!opt.reviewed&&r.action!=='UNCHANGED')fail('unmanaged legacy RSKMS instructions detected; reconcile manually, then re-plan and use --reviewed-legacy if compatible mentions remain');
 if(r.action!=='UNCHANGED')atomicWrite(x.root,x.proposed,x.original);
 const checked=inspect(x.root,opt.lang,opt.engine);
 if(checked.report.action!=='UNCHANGED')fail('post-write policy verification failed');
 console.log(JSON.stringify({...r,status:r.action==='UNCHANGED'?'UNCHANGED':'APPLIED',verified_sha256:checked.report.original_sha256},null,2));
}
if(require.main===module){try{main();}catch(e){console.error('RSKMS governance: '+e.message);process.exitCode=1;}}
module.exports={block,proposed,inspect,validateDir,BEGIN,END,VERSION,REQUIRED,ENGINE_REQUIRED,PREFIX};
