'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const G=require('../src/governance.cjs'),CLI=path.join(__dirname,'../src/governance.cjs');
function git(root,...args){return cp.execFileSync('git',['-C',root,...args],{stdio:['ignore','pipe','pipe'],encoding:'utf8'});}
function fixture(t,original='# Project rules\n\nPrivate project; keep human review.\n'){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'rskms-governance-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 git(root,'init','-q');git(root,'config','user.name','Synthetic fixture');git(root,'config','user.email','fixture@example.invalid');
 const write=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s);};
 // Synthetic path stubs are intentional; governance check is structural only.
 for(const p of [...G.REQUIRED,...G.ENGINE_REQUIRED.map(x=>G.PREFIX+'/'+x)])write(p,'fixture only\n');
 if(original!==null)write('AGENTS.md',original);
 write('phases/AGENTS.md','# Nested rules\n');write('CLAUDE.md','# Local rules\n');
 git(root,'add','.');git(root,'commit','-qm','synthetic project');
 return {root,write,run:(cmd,...args)=>cp.spawnSync(process.execPath,[CLI,cmd,'--root',root,...args],{encoding:'utf8'})};
}
function out(p){assert.equal(p.status,0,p.stderr);return JSON.parse(p.stdout);}
test('managed templates contain required commands and both languages',()=>{
 for(const lang of ['en','zh-CN']){const s=G.block(lang);assert.ok(s.startsWith(G.BEGIN));assert.ok(s.endsWith(G.END));for(const w of ['validate','gate BASE_COMMIT','supersedes','NO_DELTA','approved_sources.json','squash/rebase'])assert.ok(s.includes(w),w);}
 assert.ok(G.block('en','tools/rskms').includes('tools/rskms/src/cli.cjs validate'));
});
test('append preserves existing bytes and only modifies root AGENTS; repeated apply is idempotent',t=>{
 const original='\uFEFF# Project governance\r\n\r\nKeep private.\r\n  \r\n';
 const f=fixture(t,original),plan=out(f.run('plan','--lang','zh-CN'));
 assert.equal(plan.action,'APPEND_MANAGED_BLOCK');assert.deepEqual(plan.related_agent_files,['CLAUDE.md','phases/AGENTS.md']);assert.equal(plan.missing_required_files.length,0);
 assert.equal(fs.readFileSync(path.join(f.root,'AGENTS.md'),'utf8'),original);
 const applied=out(f.run('apply','--lang','zh-CN','--expect',plan.original_sha256));assert.equal(applied.status,'APPLIED');
 const content=fs.readFileSync(path.join(f.root,'AGENTS.md'),'utf8');assert.ok(content.startsWith(original));assert.ok(content.includes('\r\n'+G.BEGIN+'\r\n'));
 const next=out(f.run('plan','--lang','zh-CN'));assert.equal(next.action,'UNCHANGED');
 assert.equal(out(f.run('apply','--lang','zh-CN','--expect',next.original_sha256)).status,'UNCHANGED');
 assert.equal(out(f.run('check','--lang','zh-CN')).status,'STRUCTURAL_PASS');
 assert.equal(git(f.root,'diff','--name-only').trim(),'AGENTS.md');
});
test('create missing file, requiring explicit ABSENT expectation',t=>{
 const f=fixture(t,null);const p=out(f.run('plan'));assert.equal(p.action,'CREATE');assert.equal(p.original_sha256,'ABSENT');
 assert.notEqual(f.run('apply').status,0);assert.equal(out(f.run('apply','--expect','ABSENT')).status,'APPLIED');
 assert.ok(fs.readFileSync(path.join(f.root,'AGENTS.md'),'utf8').startsWith('# Research agent instructions'));
});
test('replace only managed section and preserve suffix',t=>{
 const before='# Original rules\n\n',after='\n\n# Local appended rules\nKeep independent review.\n';
 const old=before+G.block('en')+after;const f=fixture(t,old);const p=out(f.run('plan','--lang','zh-CN'));
 assert.equal(p.action,'REPLACE_MANAGED_BLOCK');out(f.run('apply','--lang','zh-CN','--expect',p.original_sha256));
 const got=fs.readFileSync(path.join(f.root,'AGENTS.md'),'utf8');assert.equal(got,before+G.block('zh-CN')+after);
});
test('legacy RSKMS text requires explicit review and is not removed',t=>{
 const old='# Existing project rules\nRSKMS old instructions: preserve human approval.\n';const f=fixture(t,old);
 const p=out(f.run('plan'));assert.equal(p.legacy_unmanaged_rskms_mentions,true);
 assert.notEqual(f.run('apply','--expect',p.original_sha256).status,0);
 out(f.run('apply','--expect',p.original_sha256,'--reviewed-legacy'));
 assert.ok(fs.readFileSync(path.join(f.root,'AGENTS.md'),'utf8').startsWith(old));
});
test('malformed, duplicate, newer policy and marker placement fail closed',()=>{
 for(const s of [G.BEGIN,G.block()+ '\n'+G.block(),G.block().replace('VERSION=1','VERSION=2'),G.block().replace('<!-- RSKMS:POLICY_VERSION=1 -->\n',''),'x'+G.block(),G.block()+'x'])assert.throws(()=>G.proposed(Buffer.from(s),G.block()));
});
test('reject stale expectations, missing references and stale policy check',t=>{
 const f=fixture(t),p=out(f.run('plan'));f.write('AGENTS.md','# Changed concurrently\n');
 assert.notEqual(f.run('apply','--expect',p.original_sha256).status,0);assert.notEqual(f.run('check').status,0);
 fs.unlinkSync(path.join(f.root,'knowledge/ledger.json'));
 const p2=out(f.run('plan'));assert.ok(p2.missing_required_files.includes('knowledge/ledger.json'));
 assert.notEqual(f.run('apply','--expect',p2.original_sha256).status,0);
});
test('reject symlink and noncanonical root filename',t=>{
 const f=fixture(t);fs.renameSync(path.join(f.root,'AGENTS.md'),path.join(f.root,'agents.md'));
 assert.notEqual(f.run('plan').status,0);fs.renameSync(path.join(f.root,'agents.md'),path.join(f.root,'old.md'));
 fs.symlinkSync('old.md',path.join(f.root,'AGENTS.md'));assert.notEqual(f.run('plan').status,0);
});
test('reject unsafe engine path and non-root directory',t=>{
 const f=fixture(t);for(const v of ['../x','/tmp/x','a;cmd','knowledge/x','a//b'])assert.throws(()=>G.validateDir(v));
 assert.notEqual(cp.spawnSync(process.execPath,[CLI,'plan','--root',path.join(f.root,'phases')],{encoding:'utf8'}).status,0);
});
test('render is usable without target repository',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'rskms-render-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const p=cp.spawnSync(process.execPath,[CLI,'render','--lang','zh-CN'],{cwd:root,encoding:'utf8'});
 assert.equal(p.status,0,p.stderr);assert.equal(p.stdout,G.block('zh-CN')+'\n');
});
