import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile,mkdir,writeFile,access} from 'node:fs/promises';
import assert from 'node:assert/strict';
import YAML from 'yaml';
const run=promisify(execFile);
await mkdir('.migration',{recursive:true});
const results=[];
for(const branch of ['main','staging','feature/check']){
 const {stdout}=await run(process.execPath,['scripts/build.mjs'],{env:{...process.env,CF_PAGES:'1',CF_PAGES_BRANCH:branch,CMS_BRANCH:'wrong-override',CMS_ORIGIN:'https://evil.test'},maxBuffer:1024*1024});
 const configFile='dist/admin/config.yml';
 if(branch==='feature/check'){
  await assert.rejects(access(configFile));await assert.rejects(access('dist/admin/index.html'));await assert.rejects(access('dist/admin/session.js'));
 }else{
  const text=await readFile(configFile,'utf8');const config=YAML.parse(text);
  assert.equal(config.backend.branch,branch);
  assert.equal(config.backend.base_url,branch==='main'?'https://freshfit.sk':'https://staging.freshfit-sk.pages.dev');
  assert.equal(config.backend.site_domain,new URL(config.backend.base_url).hostname);
  assert.equal(config.backend.auth_scope,'repo');
  assert.ok((await readFile('dist/admin/index.html','utf8')).includes('/admin/session.js'));
  await writeFile('.migration/config-'+branch+'.yml',text);
 }
 const robots=await readFile('dist/robots.txt','utf8');if(branch!=='main')assert.ok(robots.includes('Disallow: /'));
 assert.equal(JSON.parse(await readFile('dist/api/albums.json','utf8')).length,1);
 results.push({branch,cms:branch!=='feature/check',result:'passed',build:stdout.trim()});console.log(JSON.stringify(results.at(-1)));
}
await writeFile('.migration/build-matrix.json',JSON.stringify(results,null,2));
