import {chromium} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import YAML from 'yaml';
import assert from 'node:assert/strict';
const config=YAML.parse(await readFile('admin/config.yml','utf8'));
let checked=0;for(const col of config.collections)for(const f of col.files||[]){const d=JSON.parse(await readFile(f.file,'utf8'));for(const field of f.fields){if(field.required!==false)assert.ok(field.name in d,`${f.file}: ${field.name}`);}checked++;}
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const report={cmsFiles:checked,pages:[]};await mkdir('.migration/screenshots',{recursive:true});
for(const width of [390,1440]){const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[];const failures=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith('http://localhost:8788')&&r.status()>=400)failures.push([r.status(),r.url()]);});
for(const path of ['/','/galeria','/ochrana-udajov','/admin/']){await page.goto('http://localhost:8788'+path,{waitUntil:'networkidle'});await page.waitForTimeout(1200);if(path==='/admin/')await page.getByRole('button',{name:/Login with GitHub/i}).waitFor();await page.screenshot({path:'.migration/screenshots/'+width+'-'+(path.replaceAll('/','')||'home')+'.png',fullPage:true});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);report.pages.push({width,path,overflow});}
report.pages.push({width,errors,failures});assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);await page.close();}
const page=await browser.newPage();for(const [path,status] of [['/api/albums',200],['/auth?provider=github',503],['/callback',503],['/missing-page',404],['/.migration/original.zip',404],['/functions/_oauth.js',404]]){const res=await page.request.get('http://localhost:8788'+path);assert.equal(res.status(),status,path);if(path==='/api/albums')assert.equal((await res.json()).length,1);}
await browser.close();await writeFile('.migration/browser-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
