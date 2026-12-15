import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

export const priceCategories = {
  vstupy: 'Vstupy a permanentky',
  skupinove: 'Skupinové cvičenia',
  sebaobrana: 'Sebaobrana',
  doplnky: 'Doplnkové služby',
};

const originalPlans = [
  ['Jednorazový vstup / skupinové cvičenie', 'jednorazovy-vstup', 'vstupy'],
  ['Študent / Senior', 'jednorazovy-zlavneny', 'vstupy'],
  ['5-vstupová permanentka', 'permanentka-5', 'vstupy'],
  ['10-vstupová permanentka', 'permanentka-10', 'vstupy'],
  ['10-vstupová študent / senior', 'permanentka-10-zlavnena', 'vstupy'],
  ['Mesačná permanentka', 'permanentka-mesacna', 'vstupy'],
  ['Mesačná študentská permanentka', 'permanentka-mesacna-student', 'vstupy'],
  ['Ročná permanentka', 'permanentka-rocna', 'vstupy'],
  ['Skupinové cvičenie 8 vstupov', 'skupinove-8', 'skupinove'],
  ['Vibračná plošina', 'vibracna-plosina', 'doplnky'],
  ['Solárium', 'solarium', 'doplnky'],
  ['Sebaobrana', 'sebaobrana-vstup', 'sebaobrana', 'jednorazový vstup'],
  ['Sebaobrana', 'sebaobrana-8', 'sebaobrana', '8-vstupová permanentka'],
  ['Zapožičanie uteráka', 'uterak', 'doplnky'],
];

const originalVouchers = [
  ['Mesačná permanentka', 'Študent · ZŤP · senior', 'permanentka-mesacna-student'],
  ['10-vstupová permanentka', 'Študent · ZŤP · senior', 'permanentka-10-zlavnena'],
  ['Mesačná permanentka', 'Klasická · neobmedzený vstup platnosť 30 dní', 'permanentka-mesacna'],
  ['10-vstupová permanentka platnosť 60 dní', 'neobmedzený vstup', 'permanentka-10'],
];

export function migratePricing(data) {
  return { ...data, plans: data.plans.map(plan => {
    if (plan.id && plan.category) return plan;
    const match = originalPlans.find(([name, , , description]) =>
      name === plan.name && (description === undefined || description === plan.description));
    if (!match) throw new Error(`data/pricing.json: Priraďte ID a kategóriu položke „${plan.name}“.`);
    return { ...plan, id: plan.id || match[1], category: plan.category || match[2] };
  }) };
}

export function migrateVouchers(data) {
  return { ...data, items: data.items.map(item => {
    if (item.priceId) return item;
    const match = originalVouchers.find(([benefit, audience]) => item.benefit === benefit && item.for === audience);
    if (!match) throw new Error(`data/poukazky.json: Priraďte cenovú položku poukážke „${item.benefit}“.`);
    return { ...item, priceId: match[2] };
  }) };
}

// Keep editable copy untouched after the migration. Detect an intervening long hero edit.
export function migrateHero(settings, legacyDigest) {
  if (Number(settings.contentVersion) === 1) return settings;
  const digest = createHash('sha256').update(settings.hero_subtitle).digest('hex');
  if (digest !== legacyDigest) {
    throw new Error('data/settings.json: Novšia verzia hero textu. Najprv ručne porovnajte a rozdeľte obsah.');
  }
  const unchangedTitle = settings.hero_line1 === 'Vaše telo bude' && settings.hero_line2 === 'svoje telo.';
  return {
    ...settings,
    ...(unchangedTitle ? { hero_line1: 'Fitness centrum', hero_line2: 'v Prievidzi' } : {}),
    hero_subtitle: 'Viac ako 100 stanovíšť na cvičenie. Pre začiatočníkov aj pokročilých.',
    contentVersion: 1,
  };
}

export async function planMigration(root = '.') {
  const data = async file => JSON.parse(await readFile(path.join(root, 'data', file), 'utf8'));
  const seed = await data('sections/fitness.json');
  const current = {
    'pricing.json': await data('pricing.json'), 'poukazky.json': await data('poukazky.json'),
    'settings.json': await data('settings.json'),
  };
  const next = {
    'pricing.json': migratePricing(current['pricing.json']),
    'poukazky.json': migrateVouchers(current['poukazky.json']),
    'settings.json': migrateHero(current['settings.json'], seed.legacyHeroDigest),
  };
  return Object.entries(next).filter(([file, value]) => JSON.stringify(current[file]) !== JSON.stringify(value));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const changes = await planMigration();
  for (const [file, value] of changes) {
    console.log(`data/${file}`);
    if (process.argv.includes('--apply')) {
      await writeFile(path.join('data', file), JSON.stringify(value, null, 2) + '\n');
    }
  }
  console.log(process.argv.includes('--apply') ? `Upravené súbory: ${changes.length}` : `Náhľad. Súbory na migráciu: ${changes.length}`);
}
