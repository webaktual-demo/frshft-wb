import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import YAML from 'yaml';
const cfg=YAML.parse(await readFile('admin/config.yml','utf8'));
test('All CMS collections and fields match current JSON content',async()=>{for(const col of cfg.collections){for(const f of col.files||[]){const d=JSON.parse(await readFile(f.file,'utf8'));validate(d,f.fields,f.file);}if(col.folder)for(const file of await readdir(col.folder)){const d=JSON.parse(await readFile(col.folder+'/'+file,'utf8'));validate(d,col.fields,file);}}});
function validate(d,fields,where){for(const f of fields){if(f.required!==false)assert.ok(f.name in d,where+': '+f.name);if(d[f.name]==null || f.required===false && typeof d[f.name]==='string' && !d[f.name].trim())continue;if(f.widget==='list'){assert.ok(Array.isArray(d[f.name]));if(f.fields)for(const item of d[f.name])validate(item,f.fields,where);}if(f.widget==='boolean')assert.equal(typeof d[f.name],'boolean');if(f.pattern)assert.match(String(d[f.name]),new RegExp(f.pattern[0]));}}
