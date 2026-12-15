import { parse, serialize } from 'parse5';
import { active, euro } from './content.mjs';
import { priceCategories } from './migrate-content.mjs';
import { all, attr, byId, byClass, byTag, esc, insertBefore, remove, setAttr, setHtml, setText, textOf, unsetAttr } from './html.mjs';

const firstClass = (node,name) => byClass(node,name)[0];
const firstTag = (node,name) => byTag(node,name)[0];
const sectionHeading = (title, lead='') => `<div class="section-head"><div><h2 class="section-title">${esc(title)}</h2></div>${lead?`<p class="section-subtitle">${esc(lead)}</p>`:''}</div>`;
const optimized = (photo,width) => `/optimized/${width}${photo.src}.webp`;
const demoLabel = photo => photo?.demo?'Ilustračný záber pre staging. Neslúži na identifikáciu stroja.':'';
const cropClass = photo => `content-crop-${photo.crop}`;

function photoTag(photo, { width=640, css='', eager=false }={}) {
  if(!photo) return '';
  return `<img class="${css} ${cropClass(photo)}" src="${optimized(photo,width)}" alt="${esc(demoLabel(photo)||photo.alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
}

function figure(photo, options={}) {
  if(!photo) return '';
  const caption=[demoLabel(photo),photo.caption].filter(Boolean).join(' ');
  return `<figure class="content-photo">${photoTag(photo,options)}${caption?`<figcaption>${esc(caption)}</figcaption>`:''}</figure>`;
}

function serviceCard(item,icon,index) {
  const number=String(index+1).padStart(2,'0');
  return `<article id="sluzba-${item.id}" class="service reveal" data-content-id="${item.id}" data-num="${number}" style="--i:${index%3}">${icon??''}${figure(item.photo)}<h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></article>`;
}

function link(entry,css='btn btn-primary') {
  const external=entry.target.startsWith('https://');
  return `<a href="${esc(entry.target)}" class="${css}"${external?' rel="noopener noreferrer"':''}>${esc(entry.label)}</a>`;
}

function setCopy(section,model,leadClass='section-subtitle') {
  const heading=firstTag(section,'h2');
  const accent=firstClass(heading,'accent');
  const tail=accent?textOf(accent):'';
  if(tail&&model.title.endsWith(tail)) {
    setHtml(heading,`${esc(model.title.slice(0,-tail.length))}<span class="accent">${esc(tail)}</span>`);
  } else setText(heading,model.title);
  const lead=firstClass(section,leadClass);
  if(lead&&model.lead!==undefined) {
    if(model.lead) setText(lead,model.lead);
    else remove(lead);
  }
}

function optional(doc,id,model) {
  const node=byId(doc,id);
  if(!node) throw new Error(`Missing template section #${id}`);
  if(!active(model)){remove(node);return null;}
  return node;
}

function setContact(doc,{sections,settings,contact}) {
  const anchor=(node,newHref,label)=>{
    setAttr(node,'href',newHref);
    setText(node,label);
  };
  const section=byId(doc,'contact');
  const addressLine=`${contact.address.postalCode} ${contact.address.addressLocality}`;
  const tel='tel:'+contact.telephone;
  const displayHours=(hours,days)=>`${days}: ${hours.opens} – ${hours.closes}`;
  const weekday=displayHours(contact.weekday,'Po–Pia'), weekend=displayHours(contact.weekend,'So–Ne');
  if(section){
    setCopy(section,sections.contact,'contact-lead');
    const [address,phone,email]=byClass(section,'ci-value');
    setHtml(address,`${esc(contact.address.streetAddress)}<br>${esc(addressLine)}`);
    anchor(firstTag(phone,'a'),tel,settings.phone);
    anchor(firstTag(email,'a'),'mailto:'+settings.email,settings.email);
    setText(byId(section,'cms-hours-weekday'),weekday);
    setText(byId(section,'cms-hours-weekend'),weekend);
    const destination=encodeURIComponent(settings.address);
    setText(firstTag(firstClass(section,'map-location'),'strong'),contact.brand);
    setText(byId(section,'mapAddress'),settings.address);
    anchor(byId(section,'mapDirections'),'https://www.google.com/maps/dir/?api=1&destination='+destination,sections.contact.mapLabel);
    setAttr(byId(section,'mapFrame'),'data-map-src','https://maps.google.com/maps?output=embed&q='+destination);
  }
  const legacy=byId(doc,'ff-legacy');
  if(legacy){
    // The compatibility panel repeats technical contacts on several public pages.
    setText(firstTag(legacy,'h1'),contact.brand);
    const phone=byTag(legacy,'a').find(item=>attr(item,'href')?.startsWith('tel:'));
    if(phone) anchor(phone,tel,settings.phone);
    const info=firstClass(legacy,'ff-legacy-info');
    if(info) setHtml(info,`${esc(settings.address)}<br>${esc(weekday)} · ${esc(weekend)}<br><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a>`);
  }
  for(const badge of all(doc,node=>node.attrs?.some(item=>item.name==='id'&&['heroBadge','contactBadge'].includes(item.value)))){
    setAttr(badge,'data-weekday',contact.weekday.opens+','+contact.weekday.closes);
    setAttr(badge,'data-weekend',contact.weekend.opens+','+contact.weekend.closes);
  }
}

function setSchema(doc,{sections,settings,contact}) {
  const script=byTag(doc,'script').find(node=>attr(node,'type')==='application/ld+json');
  if(!script) throw new Error('Missing local-business schema');
  const schema=JSON.parse(textOf(script));
  const original=schema.address;
  const hours=(days,value)=>({'@type':'OpeningHoursSpecification',dayOfWeek:days,...value});
  Object.assign(schema,{
    name:contact.brand, description:sections.hero.subtitle, telephone:contact.telephone,
    email:settings.email,address:{'@type':'PostalAddress',...contact.address},
    openingHoursSpecification:[
      hours(['Monday','Tuesday','Wednesday','Thursday','Friday'],contact.weekday),
      hours(['Saturday','Sunday'],contact.weekend),
    ],
    sameAs:[sections.footer.facebook,sections.footer.instagram].filter(Boolean),
  });
  if(['streetAddress','postalCode','addressLocality'].some(key=>original[key]!==contact.address[key])) delete schema.geo;
  script.childNodes=[{
    nodeName:'#text',
    value:'\n'+JSON.stringify(schema,null,2).replace(/</g,'\\u003c')+'\n',
    parentNode:script,
  }];
}

function renderHome(doc,data) {
  const {sections:s,prices,announcement,trainers,marquee,vouchers}=data;
  setText(byId(doc,'cms-hero-line1'),s.hero.headline);
  const word=byId(doc,'rotWord');
  setText(word,s.hero.firstWord);
  setAttr(word,'data-words',JSON.stringify(s.hero.words));
  setText(byId(doc,'cms-hero-subtitle'),s.hero.subtitle);
  const ctas=byTag(firstClass(doc,'hero-ctas'),'a');
  for(const [index,entry] of [s.hero.primary,s.hero.secondary].entries()){
    setAttr(ctas[index],'href',entry.target);
    ctas[index].childNodes=ctas[index].childNodes.filter(node=>node.nodeName!=='#text');
    ctas[index].childNodes.unshift({nodeName:'#text',value:entry.label+(index===0?' →':' '),parentNode:ctas[index]});
  }
  const heroPhoto=s.hero.photo,mobile=s.hero.mobilePhoto;
  const heroBackground=firstClass(doc,'hero-bg');
  unsetAttr(heroBackground,'aria-hidden');
  const heroUrl=heroPhoto.src==='/images/priestory/5.webp'?heroPhoto.src:optimized(heroPhoto,1280);
  const mobileUrl=mobile?.src==='/images/priestory/5-m.webp'?mobile.src:mobile?optimized(mobile,960):heroUrl;
  setAttr(heroBackground,'style',`--hero-photo:url("${heroUrl}");--hero-mobile-photo:url("${mobileUrl}");--hero-crop:${heroPhoto.crop};--hero-mobile-crop:${mobile?.crop??heroPhoto.crop}`);
  setAttr(heroBackground,'role','img');
  setAttr(heroBackground,'aria-label',demoLabel(heroPhoto)||demoLabel(mobile)||heroPhoto.alt);
  if(demoLabel(heroPhoto)||demoLabel(mobile)) setHtml(heroBackground,'<span class="content-demo-label">Ilustračná fotografia pre staging</span>');
  const preload=byTag(doc,'link').find(node=>attr(node,'href')==='images/priestory/5.webp');
  if(preload) setAttr(preload,'href',heroUrl);
  const stats=firstClass(doc,'hero-stats');
  const mobileCaption=mobile?.caption||heroPhoto.caption;
  if(heroPhoto.caption||mobileCaption) insertBefore(stats,
    `${heroPhoto.caption?`<p class="hero-photo-caption hero-photo-caption--desktop">${esc(heroPhoto.caption)}</p>`:''}${mobileCaption?`<p class="hero-photo-caption hero-photo-caption--mobile">${esc(mobileCaption)}</p>`:''}`);
  if(active(s.statistics)){
    const shortStats=s.statistics.items.filter(item=>active(item)&&item.showInHero).slice(0,3);
    const [openingHour,openingMinute]=data.contact.weekday.opens.split(':');
    setHtml(stats,`<div class="hero-stat"><div class="stat-num">${esc(openingHour)}<span>:${esc(openingMinute)}</span></div><div class="stat-label">Otvárame</div></div>`+
      shortStats.map(item=>{
        const numeric=/^(\d{1,5})(\+?)$/.exec(item.value);
        const value=numeric?`<span class="hcount" data-count="${numeric[1]}">${numeric[1]}</span>${numeric[2]?'<span>+</span>':''}`:esc(item.value);
        const label=item.heroLabel||item.label.charAt(0).toUpperCase()+item.label.slice(1);
        return `<div class="hero-stat"><div class="stat-num">${value}</div><div class="stat-label">${esc(label)}</div></div>`;
      }).join(''));
  }else remove(stats);
  const why=optional(doc,'why',s.fitness);
  if(why){
    setCopy(why,s.fitness);
    const stats=firstClass(why,'why-stats');
    const zones=s['fitness-zones'].zones.filter(active);
    if(active(s.statistics)){
      setAttr(stats,'data-section','statistics');
      setAttr(stats,'aria-label',s.statistics.title);
      setHtml(stats,s.statistics.items.filter(item=>active(item)&&item.showInOverview!==false).map(({id,label,value})=>{
        const numeric=/^(\d{1,5})(\+?)$/.exec(value);
        const text=numeric?`<span data-count="${numeric[1]}" data-suffix="${numeric[2]}">${esc(value)}</span>`:esc(value);
        return `<div class="why-statitem" data-stat="${id}"><div class="why-statnum">${text}</div><div class="why-statlabel">${esc(label)}</div></div>`;
      }).join(''));
    }else remove(stats);
    if(zones.length) insertBefore(byId(doc,'services'),`<section class="training-zones dark-section" id="treningove-zony" aria-label="Tréningové zóny"><div class="container"><p class="zone-intro">${esc(s.fitness.intro)}</p><div class="zone-strip">${zones.map(item=>`<article id="zona-${item.id}" class="zone-detail reveal">${figure(item.photo)}<h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></article>`).join('')}</div></div></section>`);
  } else if(active(s.statistics)) {
    insertBefore(byId(doc,'services'),`<section class="why dark-section" id="statistics"><div class="container">${sectionHeading(s.statistics.title)}<div class="why-stats">${s.statistics.items.filter(active).map(item=>`<div class="why-statitem"><div class="why-statnum">${esc(item.value)}</div>${esc(item.label)}</div>`).join('')}</div></div></section>`);
  }
  const news=optional(doc,'oznam',{visible:announcement.visible});
  if(news){
    unsetAttr(news,'style');
    setAttr(firstClass(news,'oznam-split'),'class','oznam-split is-visible');
    setText(byId(news,'oznam-title'),announcement.title);
    setText(byId(news,'oznam-text'),announcement.text);
    if(announcement.date) setText(byId(news,'oznam-date'),announcement.date);
    else remove(byId(news,'oznam-date'));
    const inner=firstClass(news,'oznam-split__img-inner');
    if(announcement.linkToSolarium&&active(s.solarium)){
      setAttr(firstClass(news,'oznam-split'),'class','oznam-split oznam-compact is-visible');
      remove(firstClass(news,'oznam-split__img'));
      insertBefore(byId(news,'oznam-text'),'<a class="oznam-more" href="#solarium">Pozrite si solárium <span aria-hidden="true">→</span></a>');
    }else if(announcement.photo){
      remove(firstClass(news,'oznam-logo-default'));
      setHtml(inner,figure(announcement.photo,{width:960}));
    } else remove(inner);
  }
  for(const strip of all(doc,node=>attr(node,'data-marquee'))){
    const entries=marquee[attr(strip,'data-marquee')];
    if(!active(marquee)||!entries?.length){remove(strip);continue;}
    for(const group of byClass(strip,'marquee-group')) setHtml(group,entries.map(item=>`<span class="mi">${esc(item)}<em> · </em></span>`).join(''));
  }

  const equipment=s.equipment.items.filter(active);
  if(active(s.equipment)&&equipment.length){
    insertBefore(byId(doc,'services'),`<section class="equipment dark-section" id="equipment"><div class="container"><div class="equipment-heading reveal"><h2 class="section-title">${esc(s.equipment.title)}</h2><p>${esc(s.equipment.lead)}</p></div><div class="equipment-grid" data-count="${equipment.length}">${equipment.map((item,index)=>`<article id="item-${item.id}" class="equipment-piece reveal${index===0?' equipment-feature':''}${item.photo?'':' equipment-text-only'}" style="--i:${Math.min(index,2)}">${figure(item.photo,{width:index===0?1280:960})}<div class="equipment-copy"><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></div></article>`).join('')}</div></div></section>`);
  }
  const serviceSection=optional(doc,'services',s.services);
  if(serviceSection){
    setCopy(serviceSection,s.services);
    const grid=firstClass(serviceSection,'services-grid');
    const icons=firstClass(serviceSection,'services-grid').childNodes.filter(node=>node.tagName==='div').map(node=>{
      const icon=firstClass(node,'service-icon');
      return icon?`<div class="service-icon" aria-hidden="true">${serialize(icon)}</div>`:'';
    });
    const ids=['kardio','silovy-trening','skupinove-cvicenia','solarium','vibracna-plosina','sebaobrana'];
    setHtml(grid,s.services.items.filter(active).map((item,index)=>serviceCard(item,icons[ids.indexOf(item.id)],index)).join(''));
  }
  if(active(s.solarium)){
    const solar=s.solarium;
    insertBefore(byId(doc,'pricing'),`<section class="solarium dark-section" id="solarium"><div class="container solarium-inner${solar.photo?' has-photo':''}"><div class="solarium-copy reveal-left"><h2 class="section-title">${esc(solar.title)}</h2><p class="solarium-lead">${esc(solar.lead)}</p>${solar.operations?`<p class="solarium-operations">${esc(solar.operations)}</p>`:''}<a class="solarium-price" href="#cena-${solar.price.id}"><strong>${esc(euro(solar.price.cents))}</strong><span>${esc(solar.price.description)}</span></a><div class="solarium-action">${link(solar.cta)}</div></div>${solar.photo?`<div class="solarium-media reveal-right">${figure(solar.photo,{width:1280})}</div>`:''}</div></section>`);
  }

  setCopy(byId(doc,'pricing'),s.pricing);
  const priceHtml=Object.entries(priceCategories).map(([category,label])=>{
    const plans=[...prices.values()].filter(item=>active(item)&&item.category===category);
    if(!plans.length) return '';
    return `<div class="price-group" role="group" aria-labelledby="skupina-${category}"><h3 id="skupina-${category}">${label}</h3>`+
      plans.map(plan=>`<div class="price-row${plan.featured?' featured':''}" id="cena-${plan.id}" data-price-id="${plan.id}"><div class="price-name">${esc(plan.name)}${plan.description?`<small>${esc(plan.description)}</small>`:''}</div>${plan.badge?`<span class="price-badge ${plan.featured?'solid':'outline'}">${esc(plan.badge)}</span>`:''}<div class="price-value">${esc(euro(plan.cents))}</div></div>`).join('')+'</div>';
  }).join('');
  setHtml(byId(doc,'cms-pricing-grid'),priceHtml);
  setHtml(firstClass(doc,'pricing-note'),s.pricing.notes.map(esc).join('<br>'));

  const voucherSection=optional(doc,'poukazky',s.vouchers);
  if(voucherSection){
    setCopy(voucherSection,s.vouchers);
    setHtml(byId(doc,'poukazkyGrid'),vouchers.filter(active).map((item,index)=>`<article class="poukazka-card reveal${item.best?' is-best':''}" style="--i:${index}"><div class="poukazka-card-inner">${item.best?'<span class="poukazka-badge">Bestseller</span>':''}<div class="pc-top"><img class="pc-logo" src="/freshfit-logo.webp" alt="" width="30" height="30" loading="lazy"><span class="pc-kicker">Darčeková poukážka</span></div>${figure(item.photo)}<div class="pc-value"><a href="#cena-${item.price.id}">${esc(euro(item.price.cents).replace(/\s*€$/u,''))}<span>€</span></a></div><hr class="pc-perf"><div class="pc-benefit">${esc(item.benefit)}</div><span class="pc-for">${esc(item.for)}</span><div class="pc-foot">${esc(data.contact.brand)} · ${esc(data.contact.address.addressLocality)}</div></div></article>`).join(''));
    setHtml(firstClass(voucherSection,'poukazky-cta'),link(s.vouchers.cta)+`<p class="poukazky-note">${esc(s.vouchers.note)}</p>`);
  }
  const spaces=optional(doc,'priestory',s.gallery);
  if(spaces){
    setCopy(spaces,s.gallery);
    const tiles=byClass(spaces,'priestory-item');
    const grid=tiles[0].parentNode;
    const overlay=firstClass(tiles[0],'priestory-overlay');
    const zoom=overlay?`<div class="priestory-overlay" aria-hidden="true">${serialize(overlay)}</div>`:'';
    setHtml(grid,s.gallery.photos.map((item,index)=>`<a class="priestory-item reveal" style="--i:${index%3}" href="${item.src}">${photoTag(item,{width:960})}${zoom}${item.caption||item.demo?`<span class="content-caption">${esc(demoLabel(item)||item.caption)}</span>`:''}</a>`).join(''));
  }
  const team=optional(doc,'treneri',{visible:active(s.trainers)&&trainers.some(active)});
  if(team){
    unsetAttr(team,'style');
    setCopy(team,s.trainers);
    setHtml(byId(team,'treneriGrid'),trainers.filter(active).map((item,index)=>{
      const ig=(item.instagram||'').trim().replace(/^@/,'');
      const social=/^[a-zA-Z0-9._]{1,30}$/.test(ig)?`<a class="trener-contact-link" href="https://www.instagram.com/${ig}/" rel="noopener noreferrer">@${ig}</a>`:'';
      const phone=item.phone?`<a class="trener-contact-link" href="tel:${item.phone}">${esc(item.telefon)}</a>`:'';
      return `<article class="trener-card reveal" style="--i:${index%3}"><div class="trener-card-inner">${figure(item.photo,{css:'trener-foto',width:720})}<h3 class="trener-meno">${esc(item.meno)}</h3><span class="trener-rola">${esc(item.rola)}</span><p class="trener-popis">${esc(item.popis)}</p><div class="trener-contact">${phone}${social}</div></div></article>`;
    }).join(''));
  }
  const faq=byId(doc,'faq');
  if(active(s['first-visit'])){
    const first=s['first-visit'];
    if(active(s.faq)){
      insertBefore(firstClass(faq,'faq-list'),`<aside class="first-visit reveal" id="prva-navsteva"><div><h3>${esc(first.title)}</h3><p>${esc(first.lead)}</p></div>${link(first.cta,'btn btn-outline-white')}</aside>`);
    }else insertBefore(faq,`<section class="faq dark-section content-block" id="prva-navsteva"><div class="container">${sectionHeading(first.title,first.lead)}${link(first.cta)}</div></section>`);
  }
  if(active(s.faq)){
    setCopy(faq,s.faq);
    setHtml(firstClass(faq,'faq-list'),s.faq.items.filter(active).map((item,index)=>
      `<details class="faq-item reveal" id="otazka-${item.id}" style="--i:${index%3}"><summary class="faq-question">${esc(item.question)}<span class="faq-icon" aria-hidden="true">+</span></summary><div class="faq-answer"><p>${esc(item.answer)}${item.price?` <a href="#cena-${item.price.id}">${esc(item.price.name)} · ${esc(euro(item.price.cents))}</a>`:''}</p></div></details>`).join(''));
  }else remove(faq);
  const social=firstClass(doc,'social-cta');
  if(social){setText(firstTag(social,'h2'),s.footer.socialTitle);setText(firstTag(social,'p'),s.footer.socialLead);}
  setSchema(doc,data);
}

function renderGallery(doc,{sections,albums}) {
  const top=firstClass(doc,'subpage-hero');
  setText(firstTag(top,'h1'),sections.gallery.pageTitle);
  setText(firstTag(top,'p'),sections.gallery.pageLead);
  setHtml(byId(doc,'albums-container'),albums.length?albums.map(album=>{
    const cover=photoTag(album.coverAsset,{width:1280,css:'album-featured__img'});
    const date=new Intl.DateTimeFormat('sk-SK',{dateStyle:'long',timeZone:'UTC'}).format(new Date(album.date));
    return `<details id="album-${album.slug}" class="album-details"><summary class="album-featured">${cover}<span class="album-featured__overlay" aria-hidden="true"></span><span class="album-featured__content"><time class="album-featured__badge" datetime="${album.date}">${date}</time><span class="album-featured__title" role="heading" aria-level="2">${esc(album.title)}</span><span class="album-featured__desc">${esc(album.description||'')}</span><span class="album-featured__cta">Zobraziť album · ${album.photos.length} fotografií</span></span></summary><div class="content-photos" data-photo-group>${album.photos.map(item=>`<a href="${item.src}" data-gallery-photo>${figure(item)}</a>`).join('')}</div></details>`;
  }).join(''):'<p class="albums-empty">Zatiaľ žiadne albumy.</p>');
}

function shared(doc,data,home,homeIds) {
  const {sections:s}=data;
  const target=entry=>{
    const href=entry.target;
    if(href.startsWith('#')) return homeIds.has(href.slice(1))?(home?href:'/'+href):null;
    return href;
  };
  const menu=byId(doc,'navMenu');
  if(menu) setHtml(menu,s.navigation.items.flatMap(entry=>{
    const href=target(entry);
    return href?[ `<li><a href="${esc(href)}">${esc(entry.label)}</a></li>` ]:[];
  }).join(''));
  const nav=byId(doc,'nav');
  const navCta=nav&&byTag(nav,'a').find(item=>(attr(item,'class')??'').includes('btn-primary'));
  if(navCta){
    const href=target(s.navigation.cta);
    if(href){setAttr(navCta,'href',href);setText(navCta,s.navigation.cta.label);}
    else remove(navCta);
  }
  const footer=firstClass(doc,'footer-nav');
  if(footer) setHtml(footer,'<ul>'+s.footer.items.flatMap(entry=>{
    const href=target(entry);
    return href?[`<li><a href="${esc(href)}">${esc(entry.label)}</a></li>`]:[];
  }).join('')+'<li><a href="/ochrana-udajov">Ochrana údajov</a></li></ul>');
  for(const group of [...byClass(doc,'footer-social'),...byClass(doc,'social-cta-btns')]){
    for(const anchor of byTag(group,'a')){
      const href=attr(anchor,'href')??'';
      const profile=/^https:\/\/(?:www\.)?(facebook|instagram)\.com\//.exec(href);
      if(profile){
        const url=s.footer[profile[1]];
        if(url) setAttr(anchor,'href',url);
        else remove(anchor);
      }
    }
  }
  for(const anchor of byTag(doc,'a')){
    const href=attr(anchor,'href')??'';
    if(href.startsWith('mailto:')){
      setAttr(anchor,'href','mailto:'+data.settings.email);
      if(!firstTag(anchor,'svg')) setText(anchor,data.settings.email);
    }
    if(/^index\.html(?:#.*)?$/.test(href)) setAttr(anchor,'href',href.replace('index.html','/'));
    if(href==='ochrana-udajov.html') setAttr(anchor,'href','/ochrana-udajov');
  }
  setContact(doc,data);
}

export function renderPages(templates,data,assetUrls=new Map()) {
  const docs=Object.fromEntries(Object.entries(templates).map(([file,source])=>[file,parse(source)]));
  const home=docs['index.html'];
  renderHome(home,data);
  renderGallery(docs['galeria.html'],data);
  const homeIds=new Set(all(home,node=>attr(node,'id')).map(node=>attr(node,'id')));
  for(const cta of [data.sections.hero.primary,data.sections.hero.secondary,data.sections.solarium.cta,data.sections.vouchers.cta,data.sections['first-visit'].cta]){
    if(cta.target.startsWith('#')&&!homeIds.has(cta.target.slice(1))) {
      for(const node of byTag(home,'a').filter(anchor=>attr(anchor,'href')===cta.target)) remove(node);
    }
  }
  for(const [file,doc] of Object.entries(docs)){
    shared(doc,data,file==='index.html',homeIds);
    const styles=byTag(doc,'link').filter(node=>attr(node,'rel')==='stylesheet');
    if(attr(byTag(doc,'body')[0],'data-rendered')!==undefined&&styles.length){
      insertBefore(styles[0],'<style>body[data-rendered] :is(.reveal,.reveal-left,.reveal-right){opacity:1;transform:none}</style>');
    }
    for(const [nodes,attribute] of [[styles,'href'],[byTag(doc,'script'),'src']]){
      for(const node of nodes){
        const url=assetUrls.get(attr(node,attribute)?.replace(/^\//,''));
        if(url) setAttr(node,attribute,url);
      }
    }
  }
  return Object.fromEntries(Object.entries(docs).map(([name,doc])=>[name,serialize(doc)]));
}
