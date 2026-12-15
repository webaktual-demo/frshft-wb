# Fresh Fit · plán rekonštrukcie

Aktualizácia pre etapu 02 · 15. 12. 2026. Produkcia je funkčná na Cloudflare Pages. Správna pracovná Git kópia je `.migration/remote`. Pri práci vychádzať z aktuálneho základu cieľovej vetvy, pretože `main` a `staging` už majú samostatné klientské úpravy.

Zachováme HTML/CSS/JS, Node build, Cloudflare Pages, Decap, OAuth, autentické fotografie a zeleno-čiernu identitu. Rekonštrukcia má zlepšiť čitateľnosť, nájdenie vybavenia a cien, správnosť informácií a údržbu cez CMS.

Podrobnosti sú v [CMS_ARCHITECTURE.md](CMS_ARCHITECTURE.md), [DESIGN_PLAN.md](DESIGN_PLAN.md), [QA_CHECKLIST.md](QA_CHECKLIST.md), [STATUS.md](STATUS.md) a [NEXT.md](NEXT.md). Východiskové zistenia ostávajú v [SEO_REPORT.md](SEO_REPORT.md), [ANALYTICS_REPORT.md](ANALYTICS_REPORT.md) a [GEO_REPORT.md](GEO_REPORT.md).

## Rozdelenie práce a súbory

| Etapa | Výstup | Predpokladané súbory a podmienka dokončenia |
| --- | --- | --- |
| 01 · Plánovanie a architektúra | Dokončené a schválené. | Šesť plánovacích dokumentov vrátane inventára cien a QA. |
| 02 · SEO, GEO základ a definitívne odstránenie analytiky | Oddelené SEO a súkromné zmeny, overený build, staging a aktualizované zásady. | Štyri verejné šablóny, CSS, sitemap, robots, `vendor/privacy-cleanup.js`, SEO test a `scripts/qa-privacy.mjs`. |
| 03 · CMS, migrácia dát a počiatočné HTML | Existujúcu stránku rozšíriť o aktuálny obsah z CMS aj bez JS. Cenník je jediným zdrojom všetkých cien. Výsledky sú v [ETAPA_03_REPORT.md](ETAPA_03_REPORT.md). | `admin/`, `data/`, `scripts/build.mjs`, `scripts/content.mjs`, `scripts/render.mjs`, šablóny a testy. |
| 04 · Vizuálne doladenie existujúceho webu | Zachovať hero a vizuálnu identitu. Individuálne vylepšiť vybavenie, solárium, cenník, FAQ a ostatné sekcie podľa [DESIGN_PLAN.md](DESIGN_PLAN.md). | Šablóny, `styles.css`, `styles-sections.css` a schválené kolekcie CMS. |
| 05 · Finálne fotografie, texty a údaje | Vložiť aktuálne materiály a potvrdené fakty. | Schválené `images/` a `data/`. Oznam deaktivovať až po schválení jeho náhrady. |
| 06 · Kompletná akceptácia a produkcia | Zariadenia, CMS, SEO, GEO, súkromie a produkčné vydanie po schválení. | Výsledky QA, kontroly Cloudflare a Search Console, živé URL a Git integrácia Pages. |

SEO a odstránenie analytiky majú samostatné commity. Pri prenose publikovať technické zmeny bez prepisovania histórie a bez miešania produkčných a stagingových JSON. Fotografie a finálne texty patria do etapy 05. Technické etapy pracujú s existujúcimi overenými dátami.

## Obsah a štruktúra

Hero si zachováva pôvodné pozadie pre desktop aj mobil, kompozíciu, dve CTA a pás štatistík. Text v hero je stručný, podrobný opis je v zónach fitness centra a vybavení. Etapa 04 vychádza z existujúcich sekcií a komponentov. Individuálne pozadia, textúry, gradienty, striedanie tónov, typografia a jemná progresívna animácia sa navrhnú pre jednotlivé sekcie. Overí sa rozsah 320 až 3840 px, prístupnosť, výkon, SEO a GEO.

Solárium dostane samostatnú sekciu s existujúcimi fotografiami, odkazom na cenník a cenou z položky `solarium`. Platný oznam v produkčných dátach má názov „Nové solárium!“. `visible: false` je možné nastaviť až po schválení sekcie a prenesení potrebného obsahu. Vedenie potvrdilo presný údaj „Hip Thrust je jediný stroj daného typu v Prievidzi“. Evidujeme ho pre redakčnú etapu. Rozsah sa vzťahuje iba na stroj daného typu a na Prievidzu.

## Súkromie a analytika

Vlastník rozhodol o definitívnom odstránení GA a merania návštevníckeho správania. Nové vydanie používa priame odkazy na mapu a sociálne siete. Na verejných stránkach ostáva lokálny skript na cielené odstránenie dostupných historických cookies a starej voľby súhlasu. Hosting a OAuth majú vlastné technické účely. Historická GA property a Search Console zostávajú v existujúcom účte.

V Cloudflare preveriť Zaraz, Web Analytics, injekciu skriptov a bezpečnostné mechanizmy podľa [ETAPA_02_REPORT.md](ETAPA_02_REPORT.md). Prevádzkovateľ má potvrdiť znenie aktualizovaných zásad vrátane skutočných logov a lehoty ich uchovávania.

## SEO a GEO

Ponechať finálne URL `/` a `/galeria`, robots odkaz bez www a existujúci noindex administrácie a ochrany údajov. Canonical, OG URL a sitemap odvodzovať z jedného registra verejných trás. Hero, kontakt a JSON-LD `HealthClub` budú vychádzať z jedného modelu s existujúcim stabilným `@id`. Pripravená oprava sitemap používa významné obsahové dátumy 12. 12. 2026 a 9. 7. 2026. Pri rozšírení použiť explicitný dátum významnej aktualizácie alebo preverenú históriu relevantného obsahu. Každý build má reprodukovať rovnaké lastmod pre rovnaké dáta. Albumový dátum vzniku nie je dátum poslednej úpravy. [Google sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

Použiť počiatočné HTML, zrozumiteľné lokálne fakty, prepojenia a aktuálny cenník. Po vydaní overiť Google a Bing indexáciu, existujúce pravidlá WAF a profily Google Business Profile/Bing Places. Politika voči tréningovým robotom je samostatné rozhodnutie vlastníka. `llms.txt` ostáva neskorší voliteľný experiment. Testy používateľských agentov samy nepotvrdzujú citovanie ani prístup z IP skutočných robotov.

## Rozhodnutia vedenia

- Potvrdiť presný rozsah spoločnej položky „Jednorazový vstup / skupinové cvičenie“, cenná pravidlá pre seniorov, študentov a ZŤP a uplatnenie zliav pri poukážkach. Schváliť presnú značku platnosti, začiatok jej plynutia a aktuálnosť poznámky „Cenník platný od 1.12.2025“. Overiť porovnávací základ „Šetríte 68 €“.
- Potvrdiť fotografiu Hip Thrust a Orloja a finálne popisy. Presný rozsah tvrdenia o Hip Thrust vedenie potvrdilo.
- Potvrdiť vykaním upravené texty, štatistiky v hero, bežné a výnimočné hodiny, mapový bod a oficiálne profily. Existujúce čísla 400+, 15 rokov, 800 m², 20+ druhov tréningu a 365 dní posúdiť pred opätovným zvýraznením. Zachovať používateľom dodané informácie o vybavení.
- Schváliť podobu sekcie solária, vhodnosť existujúcich záberov a termín vypnutia oznamu. Doplniť iba potvrdené informácie o využití, rezervácii a pravidlách.
- Potvrdiť znenie zásad a stav externých integrácií v Cloudflare. Pred zverejnením fotiek identifikovateľných osôb preveriť povolenie a zodpovednosť za dodané materiály.

## Riziká a obnova

| Riziko | Opatrenie a kontrola |
| --- | --- |
| Paralelná klientská editácia počas migrácie | Pracovať z aktuálnych dát, jednoznačná mapa ID, kontrola oboch vetiev a porovnanie JSON pred presunom. Konflikt pozastaví publikovanie. |
| Dvojitý zdroj ceny alebo neúplná konverzia | Všetky ponuky počítať z cenníka a párovať cez ID. Snapshot všetkých 14 položiek a test zmeny ceny na viacerých miestach. |
| Neplatný CMS vstup | Validovať pri builde, vypísať konkrétny súbor/pole, nepublikovať neúplný výstup. Opraviť dáta novým commitom. |
| Zmena UI zneprístupní obsah bez JS | Najprv testovať parity renderu, potom aplikovať dizajn. Progresívne pridávať animácie a interakcie. |
| Externá služba sa vloží na okraji siete | Overiť sieť v čistom profile a nastavenia Cloudflare. Externé mapy načítať len po prechode používateľa na odkaz. |
| Pokazený redirect, noindex alebo OAuth | Testovať produkčný aj staging build a verejné hlavičky. Zachovať callbacky, alias a branch control. |
| Ťažké médiá, oneskorenie alebo posuny obsahu | Optimalizované varianty a rozmery, oddeliť hero od lazy obrázkov, porovnať s meranou východiskovou verziou. |

Pri incidente vybrať posledné funkčné Pages nasadenie, overiť jeho CMS kompatibilitu a následne opraviť kód alebo dáta na príslušnej vetve. Revert celej dátovej zmeny môže vrátiť aj neskoršie editácie. Pred revertom porovnať obsah a zachovať novšie klientské úpravy. DNS a doménové presmerovania sú mimo tejto rekonštrukcie.
