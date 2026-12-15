import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'parse5';
import { loadContent, priceCents, euro, safeLink } from '../scripts/content.mjs';
import { planMigration, migratePricing } from '../scripts/migrate-content.mjs';
import { renderPages } from '../scripts/render.mjs';
import { attr, byId, byClass, byTag, compact } from '../scripts/html.mjs';

const templates=Object.fromEntries(await Promise.all(
  ['index.html','galeria.html','404.html','ochrana-udajov.html'].map(async name=>[name,await fs.readFile(name,'utf8')]),
));
const staging=()=>loadContent({branch:'staging'});

test('Price editor accepts integer, decimal dot and decimal comma without rounding',()=>{
  assert.equal(priceCents('5.50'),550);
  assert.equal(priceCents('5,50'),550);
  assert.equal(priceCents(0.4),40);
  assert.equal(priceCents('5'),500);
  assert.equal(euro(40).replace(/\s/g,''),'0,40€');
  for(const value of ['1e2','-1','1,234','12 EUR','',null,true,NaN]) assert.throws(()=>priceCents(value));
});

test('Migration is idempotent and keeps later amounts and item order',async()=>{
  assert.deepEqual(await planMigration(),[]);
  const edited={plans:[{name:'Sebaobrana',description:'jednorazový vstup',price:'12,30'},
    {name:'Jednorazový vstup / skupinové cvičenie',price:6,featured:true}]};
  const migrated=migratePricing(edited);
  assert.equal(migrated.plans[0].id,'sebaobrana-vstup');
  assert.equal(migrated.plans[0].price,'12,30');
  assert.deepEqual(migratePricing(migrated),migrated);
  assert.throws(()=>migratePricing({plans:[{name:'Sebaobrana',price:12}]}),/Priraďte ID/);
});

test('Static HTML includes every current active price, gallery and public contacts',async()=>{
  const content=await staging();
  const pages=renderPages(templates,content);
  const home=parse(pages['index.html']);
  const plans=[...content.prices.values()].filter(plan=>plan.visible!==false);
  assert.equal(byClass(home,'price-row').length,plans.length);
  assert.ok(byClass(home,'price-group').every(group=>group.tagName==='div'));
  for(const plan of plans) {
    const row=byId(home,'cena-'+plan.id);
    assert.ok(row,plan.id);
    assert.equal(compact(byClass(row,'price-value')[0]),euro(plan.cents).replace(/\s+/gu,' '));
    assert.match(compact(row),new RegExp(plan.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  }
  assert.match(pages['index.html'],/Hip Thrust|hip-thrust/);
  assert.match(pages['index.html'],/Jediný stroj daného typu v Prievidzi/);
  assert.match(attr(byClass(home,'hero-bg')[0],'style'),/\/images\/priestory\/5\.webp/);
  assert.match(attr(byClass(home,'hero-bg')[0],'style'),/\/images\/priestory\/5-m\.webp/);
  assert.equal(byClass(home,'hero-stat').length,4);
  assert.equal(compact(byId(home,'cms-hero-subtitle')),content.sections.hero.subtitle);
  assert.equal(compact(byId(home,'cms-hero-line1')),'Vaše telo bude');
  assert.equal(compact(byId(home,'rotWord')),'pružnejšie');
  assert.deepEqual(JSON.parse(attr(byId(home,'rotWord'),'data-words')),['silnejšie','zdravšie','pružnejšie','vo forme']);
  assert.equal(byClass(home,'trener-card').length,content.trainers.filter(x=>x.visible!==false).length);
  assert.equal(byTag(byId(home,'solarium'),'img').length,1);
  assert.match(attr(byTag(byId(home,'solarium'),'img')[0],'src'),/sol-green\.webp/);
  assert.equal(byTag(byId(home,'contact'),'iframe').length,0);
  const map=new URL(attr(byId(home,'mapFrame'),'data-map-src'));
  assert.equal(map.hostname,'maps.google.com');
  assert.equal(map.searchParams.get('q'),content.settings.address);
  assert.equal(byTag(byId(home,'faq'),'details').length,content.sections.faq.items.filter(x=>x.visible!==false).length);
  const schema=JSON.parse(byTag(home,'script').find(node=>attr(node,'type')==='application/ld+json').childNodes[0].value);
  assert.equal(schema.address.streetAddress,content.contact.address.streetAddress);
  assert.equal(schema.telephone,content.contact.telephone);
  assert.equal(schema.email,content.settings.email);
  assert.equal(schema.openingHoursSpecification[0].opens,content.contact.weekday.opens);
  assert.doesNotMatch(pages['index.html'],/fetch\(['"]\/data\/|googletagmanager|analytics_storage/);
  assert.doesNotMatch(pages['galeria.html'],/fetch\(['"]\/api\/albums|Načítavam albumy/);
  for(const album of content.albums) {
    const node=byId(parse(pages['galeria.html']),'album-'+album.slug);
    assert.equal(byTag(node,'a').length,album.photos.length);
  }
});

test('CMS content changes propagate to HTML and stay inert as text',async()=>{
  const content=await staging();
  const malicious='</script><img src=x onerror=alert(1)>';
  content.sections.hero.subtitle=malicious;
  content.sections.pricing.lead='Nový úvod cenníka';
  content.marquee.marquee1=['Nová veta v pruhu'];
  content.settings.email='test@example.com';
  content.sections.equipment.items.reverse();
  content.sections.equipment.items.push({id:'docasny-test',title:malicious,text:'Test',visible:true,category:'specialne'});
  content.announcement.visible=false;
  content.sections.solarium.price.cents=123;
  const before=content.sections.hero.photo.src;
  content.sections.hero.photo={...content.sections.gallery.photos[0]};
  assert.notEqual(before,content.sections.hero.photo.src);
  const { 'index.html':html,'ochrana-udajov.html':privacy }=renderPages(templates,content);
  const home=parse(html);
  assert.equal(compact(byId(home,'cms-hero-subtitle')),malicious);
  assert.match(compact(byId(home,'pricing')),/Nový úvod cenníka/);
  assert.match(compact(byClass(home,'marquee-strip')[0]),/Nová veta v pruhu/);
  assert.match(privacy,/mailto:test@example\.com/);
  for(const trainer of content.trainers.filter(x=>x.visible!==false&&x.instagram)){
    const handle=trainer.instagram.trim().replace(/^@/,'');
    if(/^[a-zA-Z0-9._]{1,30}$/.test(handle)){
      assert.ok(byClass(home,'trener-contact-link').some(anchor=>attr(anchor,'href')===`https://www.instagram.com/${handle}/`));
    }
  }
  assert.equal(byTag(byId(home,'item-docasny-test'),'img').length,0);
  assert.equal(byTag(home,'img').some(node=>attr(node,'onerror')?.includes('alert(1)')),false);
  assert.equal(byId(home,'oznam'),undefined);
  assert.match(compact(byId(home,'solarium')),/1,23/);
  assert.match(compact(byId(home,'cena-solarium')),/1,23/);
  assert.equal(byTag(byId(home,'equipment'),'article')[0]&&attr(byTag(byId(home,'equipment'),'article')[0],'id'),'item-orloj');
  assert.match(attr(byClass(home,'hero-bg')[0],'style'),new RegExp(content.sections.hero.photo.src.replace('.', '\\.')));
  for(const url of ['javascript:alert(1)','//example.com','https://a@example.com','data:text/html,test','/admin/']) assert.throws(()=>safeLink(url));
});

test('A committed demo asset is accepted only in staging and is labelled in HTML',async()=>{
  const temp=await fs.mkdtemp(path.join(process.cwd(),'.cms-test-'));
  try{
    await fs.cp('data',path.join(temp,'data'),{recursive:true});
    await fs.cp('images',path.join(temp,'images'),{recursive:true});
    await fs.mkdir(path.join(temp,'admin'));
    await fs.copyFile('admin/config.yml',path.join(temp,'admin/config.yml'));
    await fs.mkdir(path.join(temp,'images/demo'),{recursive:true});
    await fs.copyFile('images/priestory/5-m.webp',path.join(temp,'images/demo/test.webp'));
    const heroPath=path.join(temp,'data/sections/hero.json');
    const hero=JSON.parse(await fs.readFile(heroPath,'utf8'));
    hero.photo.src='/images/demo/test.webp';
    await fs.writeFile(heroPath,JSON.stringify(hero));
    await assert.rejects(loadContent({root:temp,branch:'staging'}),/neevidovaná/);
    const inventory=path.join(temp,'data/demo-assets.json');
    const demos=JSON.parse(await fs.readFile(inventory,'utf8'));
    demos.items.push({src:hero.photo.src,source:'Lokálna testovacia fixture',license:'Testovacie dáta',placement:'Hero'});
    await fs.writeFile(inventory,JSON.stringify(demos));
    await assert.rejects(loadContent({root:temp,branch:'main'}),/iba vo vetve staging/);
    await assert.rejects(loadContent({root:temp,branch:'feature/test'}),/iba vo vetve staging/);
    const content=await loadContent({root:temp,branch:'staging'});
    assert.match(renderPages(templates,content)['index.html'],/Ilustračná fotografia pre staging/);
  }finally{
    if(path.dirname(temp)!==process.cwd()||!path.basename(temp).startsWith('.cms-test-')) throw new Error('Invalid fixture path');
    await fs.rm(temp,{recursive:true,force:true});
  }
});
