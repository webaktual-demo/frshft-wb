import {cp, mkdir, readdir, readFile, writeFile, rm, stat} from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';
import YAML from 'yaml';
import { loadContent } from './content.mjs';
import { renderPages } from './render.mjs';

const out='dist';
const deploymentBranch=process.env.CF_PAGES_BRANCH || (process.env.CF_PAGES ? '' : 'main');
const content=await loadContent({branch:deploymentBranch});
const pageFiles=['index.html','galeria.html','ochrana-udajov.html','404.html'];
const templates=Object.fromEntries(await Promise.all(pageFiles.map(async file=>[file,await readFile(file,'utf8')])));
const publicAssets=['styles.css','styles-sections.css','vendor/privacy-cleanup.js','vendor/site-interactions.js','vendor/site-motion.js'];
const versionedAssets=await Promise.all(publicAssets.map(async file=>{
 const bytes=await readFile(file);
 const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
 const extension=path.extname(file);
 return {file,bytes,versioned:`${file.slice(0,-extension.length)}.${hash}${extension}`};
}));
const assetUrls=new Map(versionedAssets.map(({file,versioned})=>[file,'/'+versioned]));
const pages=renderPages(templates,content,assetUrls);
await rm(out,{recursive:true,force:true}); await mkdir(out);
for(const entry of await readdir('.',{withFileTypes:true})) {
 if(entry.isDirectory() && ['admin','data','fonts','images','vendor'].includes(entry.name) || entry.isFile() && !pageFiles.includes(entry.name) && /\.(html|css|png|jpg|webp|ico|txt|xml|webmanifest)$/.test(entry.name)) await cp(entry.name,path.join(out,entry.name),{recursive:true});
}
for(const [file,html] of Object.entries(pages)) await writeFile(path.join(out,file),html);
for(const {versioned,bytes} of versionedAssets) await writeFile(path.join(out,versioned),bytes);
const targets={main:'https://freshfit.sk',staging:'https://staging.freshfit-sk.pages.dev'};
const cmsEnabled=Object.hasOwn(targets,deploymentBranch);
if(cmsEnabled){
 const cmsOrigin=targets[deploymentBranch];
 const cms=YAML.parse(await readFile('admin/config.yml','utf8'));
 cms.backend.base_url=cmsOrigin;
 cms.backend.site_domain=new URL(cmsOrigin).hostname;
 cms.backend.branch=deploymentBranch;
 cms.backend.auth_scope='repo';
 await writeFile(out+'/admin/config.yml',YAML.stringify(cms));
 const locale=new URL('../node_modules/decap-cms-locales/src/sk/index.js',import.meta.url);
 if(!(await readFile(locale,'utf8')).includes("loginWithGitHub: 'Prihlásiť sa cez GitHub'")){
  throw new Error('Slovak CMS locale is missing expected content');
 }
 await cp(locale,path.join(out,'admin/locale-sk.js'));
 await cp(new URL('../node_modules/decap-cms-locales/LICENSE',import.meta.url),path.join(out,'admin/locale-LICENSE.txt'));
}else{
 // A hash preview or an unrelated branch must never publish through production CMS.
 await rm(out+'/admin',{recursive:true,force:true});
}
if(deploymentBranch!=='main')await writeFile(out+'/robots.txt','User-agent: *\nDisallow: /\n');
async function walk(dir){let list=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);list.push(...e.isDirectory()?await walk(p):[p]);}return list;}
const albums=content.albums.map(({coverAsset,...album})=>album);
await mkdir(out+'/api',{recursive:true});await writeFile(out+'/api/albums.json',JSON.stringify(albums));
await writeFile(out+'/_redirects','/api/albums /api/albums.json 200\n');
await writeFile(out+'/_routes.json',JSON.stringify({version:1,include:['/auth','/callback'],exclude:[]}));
await writeFile(out+'/_headers',(deploymentBranch!=='main'?'/*\n  X-Robots-Tag: noindex, nofollow\n':'')+'/optimized/*\n  Cache-Control: public, max-age=0, must-revalidate\n/admin/*\n  X-Robots-Tag: noindex\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
let count=0;
for(const p of await walk('images'))if(/\.(jpe?g|png|webp)$/i.test(p))for(const w of [640,720,960,1280]){const dest=path.join(out,'optimized',String(w),p+'.webp');await mkdir(path.dirname(dest),{recursive:true});await sharp(p).rotate().resize({width:w,withoutEnlargement:true}).webp({quality:80}).toFile(dest);count++;}
for(const p of await walk(out))if((await stat(p)).size>25*1024*1024)throw Error('Pages file limit: '+p);
console.log(`Built ${albums.length} albums and ${count} image variants.`);
