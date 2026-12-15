import { readFile, readdir, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import YAML from 'yaml';
import { migratePricing, migrateVouchers, migrateHero, priceCategories } from './migrate-content.mjs';

const slug = /^[a-z][a-z0-9-]{1,39}$/;
const cropOptions = new Set(['center', 'top', 'bottom', 'left', 'right']);
const sectionFiles = ['navigation','hero','statistics','fitness','fitness-zones','equipment','services','solarium',
  'pricing','vouchers','trainers','gallery','first-visit','faq','contact','footer'];
const eur = new Intl.NumberFormat('sk-SK', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 });
const eurDecimal = new Intl.NumberFormat('sk-SK', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });

export function priceCents(value, where = 'Cena') {
  const raw = typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
  if (!/^\d{1,9}(?:[.,]\d{1,2})?$/.test(raw)) throw new Error(`${where}: neplatná cena „${raw}“`);
  const [whole, fraction=''] = raw.split(/[.,]/);
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}
export const euro = cents => (cents % 100 ? eurDecimal : eur).format(cents / 100);
export const active = item => item.visible !== false;

export function addressParts(value) {
  const match = /^([^,]+),\s*(\d{3} \d{2})\s+([^,]+)$/u.exec(value);
  if (!match) throw new Error('data/settings.json: adresa musí mať tvar „Ulica číslo, PSČ Mesto“.');
  return { streetAddress:match[1].trim(), postalCode:match[2], addressLocality:match[3].trim(), addressCountry:'SK' };
}

export function phoneNumber(value, where) {
  if (typeof value !== 'string' || !/^\+?[\d\s()-]+$/.test(value)) throw new Error(`${where}: neplatné telefónne číslo`);
  const digits=value.replace(/\D/g,'');
  if (!/^\d{7,15}$/.test(digits)) throw new Error(`${where}: neplatné telefónne číslo`);
  return value.startsWith('+') ? '+'+digits : digits.startsWith('0') ? '+421'+digits.slice(1) : digits;
}

export function parseHours(value, where) {
  const match = /^(?:[^:]+:\s*)?([01]\d|2[0-3]):([0-5]\d)\s*[-–—]\s*([01]\d|2[0-3]):([0-5]\d)$/u.exec(value);
  if (!match) throw new Error(`${where}: hodiny musia mať tvar 07:00 – 20:00`);
  const [,h,m,h2,m2]=match;
  const opens=h+':'+m, closes=h2+':'+m2;
  if (opens>=closes) throw new Error(`${where}: koniec musí nasledovať po začiatku`);
  return {opens,closes};
}

export function safeLink(value, where = 'Odkaz') {
  if (typeof value!=='string' || /[\s\\\x00-\x1f\x7f]/.test(value)) throw new Error(`${where}: neplatný odkaz`);
  if (/^(?:\/(?:galeria|ochrana-udajov)?(?:#[a-z][a-z0-9-]*)?|#[a-z][a-z0-9-]*)$/.test(value)) return value;
  let url;
  try { url = new URL(value); } catch { throw new Error(`${where}: neznámy cieľ „${value}“`); }
  if (url.protocol!=='https:' || url.username || url.password) throw new Error(`${where}: vyžaduje sa HTTPS`);
  return url.href;
}

function uniqueIds(items, where) {
  const ids = new Set();
  for (const item of items) {
    if (!slug.test(item.id) || ids.has(item.id)) throw new Error(`${where}: neplatné alebo duplicitné ID „${item.id}“`);
    ids.add(item.id);
  }
}

function validateFields(record, fields, where) {
  if (!record || typeof record!=='object' || Array.isArray(record)) throw new Error(`${where}: očakáva sa objekt`);
  for (const field of fields) {
    const value=record[field.name], location=`${where}.${field.name}`;
    if (value==null || (typeof value==='string' && !value.trim())) {
      if (field.required!==false) throw new Error(`${location}: chýba povinná hodnota`);
      continue;
    }
    if (field.widget==='hidden') continue;
    if (field.widget==='object') validateFields(value,field.fields,location);
    else if(field.widget==='list'){
      if(!Array.isArray(value)) throw new Error(`${location}: očakáva sa zoznam`);
      value.forEach((item,index)=>{
        if(field.fields) validateFields(item,field.fields,`${location}[${index}]`);
        else if(field.field) validateFields({[field.field.name]:item},[field.field],`${location}[${index}]`);
        else if(typeof item!=='string'||!item.trim()) throw new Error(`${location}[${index}]: neplatný text`);
      });
    }else if(field.widget==='boolean'){
      if(typeof value!=='boolean') throw new Error(`${location}: očakáva sa áno/nie`);
    }else{
      if(!(typeof value==='string'||(field.name==='price'&&typeof value==='number')) || !String(value).trim()){
        throw new Error(`${location}: očakáva sa text`);
      }
      if(field.pattern && !new RegExp(field.pattern[0]).test(String(value))) throw new Error(`${location}: ${field.pattern[1]}`);
      if(field.widget==='select'&&!field.options.some(option=>(option.value??option)===value)) throw new Error(`${location}: neplatná voľba`);
    }
  }
}

export async function loadContent({ root='.', branch='main' }={}) {
  const json=async name=>JSON.parse(await readFile(path.join(root,'data',name),'utf8'));
  const sections=Object.fromEntries(await Promise.all(sectionFiles.map(async id=>[id,await json(`sections/${id}.json`)])));
  const cms=YAML.parse(await readFile(path.join(root,'admin/config.yml'),'utf8'));
  const settings=migrateHero(await json('settings.json'),sections.fitness.legacyHeroDigest);
  const pricing=migratePricing(await json('pricing.json'));
  const vouchers=migrateVouchers(await json('poukazky.json'));
  const announcement=await json('oznam.json'), trainers=await json('treneri.json'), marquee=await json('marquee.json');
  const records = {
    'data/settings.json':settings,'data/pricing.json':pricing,'data/poukazky.json':vouchers,
    'data/oznam.json':announcement,'data/treneri.json':trainers,'data/marquee.json':marquee,
    ...Object.fromEntries(sectionFiles.map(id=>[`data/sections/${id}.json`,sections[id]])),
  };
  for(const collection of cms.collections) for(const entry of collection.files??[]) {
    validateFields(records[entry.file],entry.fields,entry.file);
  }
  const {words,firstWord}=sections.hero;
  if(words.length<1||words.length>8||new Set(words).size!==words.length){
    throw new Error('Úvodná obrazovka: zadajte 1 až 8 odlišných slov.');
  }
  if(!words.includes(firstWord)) sections.hero.firstWord=words[0];

  const demos=(await json('demo-assets.json')).items;
  if(!Array.isArray(demos)) throw new Error('data/demo-assets.json: očakáva sa zoznam items');
  const demoByPath=new Map();
  for(const entry of demos){
    if(typeof entry.src!=='string'||!entry.src.startsWith('/images/demo/')||demoByPath.has(entry.src)||
      ![entry.source,entry.license,entry.placement].every(value=>typeof value==='string'&&value.trim())){
      throw new Error('data/demo-assets.json: každý záznam vyžaduje jedinečnú cestu, pôvod, licenciu a umiestnenie');
    }
    demoByPath.set(entry.src,entry);
  }
  const demoFiles=await readdir(path.join(root,'images/demo'),{recursive:true,withFileTypes:true}).catch(error=>{
    if(error.code==='ENOENT') return [];
    throw error;
  });
  if(branch!=='staging'&&(demos.length||demoFiles.some(entry=>!entry.isDirectory()))) {
    throw new Error('Demo fotografie sú povolené iba vo vetve staging.');
  }
  const mediaRoot=await realpath(path.join(root,'images'));
  async function photo(value, where, defaultAlt='') {
    if(!value) return null;
    const {src,alt,caption,crop='center'}=typeof value==='string'?{src:value}:value;
    if(typeof src!=='string'||typeof alt!=='undefined'&&typeof alt!=='string'||typeof caption!=='undefined'&&typeof caption!=='string'||
      !cropOptions.has(crop)||/[\\?#%\x00-\x1f]/.test(src)) throw new Error(`${where}: neplatná fotografia`);
    const local='/'+src.replace(/^\//,'');
    if(!/^\/images\/(?:[^/]+\/)*[^/]+\.(?:png|jpe?g|webp)$/i.test(local)||
      local.split('/').some(part=>part==='.'||part==='..')) throw new Error(`${where}: iba lokálna fotografia v images/`);
    const real=await realpath(path.join(root,local.slice(1))).catch(()=>null);
    if(!real||!real.startsWith(mediaRoot+path.sep)||!(await stat(real)).isFile()) throw new Error(`${where}: fotografia neexistuje v images/`);
    const demo=local.startsWith('/images/demo/');
    if(demo&&(branch!=='staging'||!demoByPath.has(local))) throw new Error(`${where}: neevidovaná demo fotografia`);
    const encoded=local.split('/').map(segment=>encodeURIComponent(segment).replace(/['()!*,;]/g,
      char=>'%'+char.charCodeAt(0).toString(16).toUpperCase())).join('/');
    return {src:encoded,alt:alt||defaultAlt,caption:caption||'',crop,demo};
  }
  for (const entry of demoFiles.filter(entry=>!entry.isDirectory())) {
    const name=path.relative(root,path.join(entry.parentPath,entry.name)).split(path.sep).join('/');
    await photo('/'+name,'Demo inventár');
  }
  for (const entry of demos) await photo(entry.src, 'Demo inventár');

  uniqueIds(pricing.plans,'Cenník');
  const prices=new Map(pricing.plans.map(plan=>{
    if(!Object.hasOwn(priceCategories,plan.category)) throw new Error(`data/pricing.json: neplatná kategória ${plan.category}`);
    return [plan.id,{...plan,cents:priceCents(plan.price,`Cenník ${plan.id}`)}];
  }));
  function lookup(id,where,required=true){
    if(!id&&!required) return null;
    const plan=prices.get(id);
    if(!plan||(active(where)&&!active(plan))) throw new Error(`Neplatná alebo skrytá cena „${id}“ pre viditeľnú položku`);
    return plan;
  }
  for(const id of ['statistics','equipment','services','faq']) uniqueIds(sections[id].items,id);
  uniqueIds(sections['fitness-zones'].zones,'Zóny');
  for(const key of ['zones','items']) {
    for(const section of [sections['fitness-zones'],sections.equipment,sections.services]) {
      for(const item of section[key]??[]) item.photo=await photo(item.photo,item.id,item.title);
    }
  }
  for(const key of ['photo','mobilePhoto']) sections.hero[key]=await photo(sections.hero[key],`Hero.${key}`);
  sections.gallery.photos=await Promise.all(sections.gallery.photos.map((item,index)=>photo(item,`Galéria foto ${index+1}`)));
  sections.solarium.photo=await photo(sections.solarium.photo??sections.solarium.photos?.[0],'Solárium');
  sections.solarium.price=lookup(sections.solarium.priceId,sections.solarium);
  for(const item of sections.faq.items) item.price=lookup(item.priceId,{visible:active(item)&&active(sections.faq)},false);
  for(const item of vouchers.items) {
    item.price=lookup(item.priceId,{visible:active(item)&&active(sections.vouchers)});
    item.photo=await photo(item.photo,'Poukážka',item.benefit);
  }
  for(const item of trainers.treneri){
    item.phone=item.telefon?phoneNumber(item.telefon,item.meno):null;
    item.photo=await photo({src:item.foto,alt:item.alt,caption:item.caption,crop:item.crop},item.meno,item.meno);
  }
  announcement.photo=await photo(announcement.image?{src:announcement.image,alt:announcement.alt,caption:announcement.caption,crop:announcement.crop}:null,'Oznam',announcement.title);
  if(announcement.visible&&(!announcement.title?.trim()||!announcement.text?.trim())) throw new Error('Viditeľný oznam potrebuje nadpis a text');
  const albums=[];
  for(const file of (await readdir(path.join(root,'data/albums'))).filter(name=>name.endsWith('.json')).sort()){
    const album=await json('albums/'+file);
    validateFields(album,cms.collections.find(collection=>collection.name==='gallery').fields,'Album '+file);
    const slug=file.slice(0,-5);
    if(!/^[a-z0-9][a-z0-9-]*$/.test(slug)||!/^\d{4}-\d{2}-\d{2}$/.test(album.date)||
      !Number.isFinite(Date.parse(album.date))||new Date(album.date).toISOString().slice(0,10)!==album.date||!album.photos.length){
      throw new Error(`Album ${file}: skontrolujte slug, dátum a fotografie`);
    }
    const cover=await photo(album.cover?{src:album.cover,alt:album.coverAlt}:null,file,album.title);
    const photos=await Promise.all(album.photos.map((item,i)=>photo(item,`${file} foto ${i+1}`,`${album.title} – fotografia ${i+1}`)));
    if(active(album)) albums.push({...album,slug,cover:cover?.src??photos[0].src,coverAsset:cover??photos[0],photos});
  }
  albums.sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug));

  for(const entry of [...sections.navigation.items,sections.navigation.cta,sections.hero.primary,sections.hero.secondary,
    sections.solarium.cta,sections.vouchers.cta,sections['first-visit'].cta,...sections.footer.items]){
    entry.target=safeLink(entry.target,entry.label);
  }
  for(const [key,allowed] of [['facebook',['www.facebook.com','facebook.com']],['instagram',['www.instagram.com','instagram.com']]]) {
    const value=sections.footer[key];
    if(value&&!allowed.includes(new URL(safeLink(value,key)).hostname)) throw new Error(`${key}: nepovolená doména`);
  }
  if(!/^[^\s@:]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(settings.email)||!/^[a-zA-Z0-9.!#$%&'+/=_~@-]+$/.test(settings.email)){
    throw new Error('data/settings.json: neplatný e-mail');
  }
  const contact={
    ...sections.contact, address:addressParts(settings.address), telephone:phoneNumber(settings.phone,'Kontakt'),
    weekday:parseHours(settings.hours_weekday,'Pracovné dni'), weekend:parseHours(settings.hours_weekend,'Víkend'),
  };
  return {sections,settings,prices,vouchers:vouchers.items,trainers:trainers.treneri,announcement,marquee,albums,contact};
}
