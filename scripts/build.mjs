import {cp, mkdir, readdir, readFile, writeFile, rm, stat} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import YAML from 'yaml';
const out='dist';
await rm(out,{recursive:true,force:true}); await mkdir(out);
for(const entry of await readdir('.',{withFileTypes:true})) {
 if(entry.isDirectory() && ['admin','data','fonts','images','vendor'].includes(entry.name) || entry.isFile() && /\.(html|css|png|jpg|webp|ico|txt|xml|webmanifest)$/.test(entry.name)) await cp(entry.name,path.join(out,entry.name),{recursive:true});
}
const cmsOrigin=process.env.CMS_ORIGIN || 'https://freshfit.sk';
const originUrl=new URL(cmsOrigin);
if(originUrl.protocol!=='https:' || originUrl.origin!==cmsOrigin)throw Error('CMS_ORIGIN must be an exact HTTPS origin');
const cmsBranch=process.env.CMS_BRANCH || 'main';
if(!/^[a-zA-Z0-9/_-]+$/.test(cmsBranch))throw Error('Invalid CMS_BRANCH');
const cms=YAML.parse(await readFile('admin/config.yml','utf8'));
cms.backend.base_url=cmsOrigin;
cms.backend.site_domain=originUrl.hostname;
cms.backend.branch=cmsBranch;
cms.backend.auth_scope='repo';
await writeFile(out+'/admin/config.yml',YAML.stringify(cms));
if(cmsBranch!=='main'){
 await writeFile(out+'/robots.txt','User-agent: *\nDisallow: /\n');
}
const price=/^[0-9]+([.,][0-9]{1,2})?$/;
async function walk(dir){let list=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);list.push(...e.isDirectory()?await walk(p):[p]);}return list;}
for(const p of await walk('data'))if(p.endsWith('.json'))JSON.parse(await readFile(p,'utf8'));
const pricing=JSON.parse(await readFile('data/pricing.json','utf8'));
for(const p of pricing.plans)if(!price.test(String(p.price)) || !Number.isFinite(Number(String(p.price).replace(',','.'))))throw Error('Invalid price: '+p.name);
const albums=[];
for(const p of await walk('data/albums'))if(p.endsWith('.json')){const a=JSON.parse(await readFile(p,'utf8'));if(!a.title||!Array.isArray(a.photos)||!/^\d{4}-\d{2}-\d{2}$/.test(a.date))throw Error('Invalid album '+p);albums.push({...a,slug:path.basename(p,'.json')});}
albums.sort((a,b)=>b.date.localeCompare(a.date));
await mkdir(out+'/api',{recursive:true});await writeFile(out+'/api/albums.json',JSON.stringify(albums));
await writeFile(out+'/_redirects','/api/albums /api/albums.json 200\n');
await writeFile(out+'/_routes.json',JSON.stringify({version:1,include:['/auth','/callback'],exclude:[]}));
await writeFile(out+'/_headers',(cmsBranch!=='main'?'/*\n  X-Robots-Tag: noindex, nofollow\n':'')+'/optimized/*\n  Cache-Control: public, max-age=86400\n/admin/*\n  X-Robots-Tag: noindex\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
let count=0;
for(const p of await walk('images'))if(/\.(jpe?g|png|webp)$/i.test(p))for(const w of [640,720,960,1280]){const dest=path.join(out,'optimized',String(w),p+'.webp');await mkdir(path.dirname(dest),{recursive:true});await sharp(p).rotate().resize({width:w,withoutEnlargement:true}).webp({quality:80}).toFile(dest);count++;}
for(const p of await walk(out))if((await stat(p)).size>25*1024*1024)throw Error('Pages file limit: '+p);
console.log(`Built ${albums.length} albums and ${count} image variants.`);
