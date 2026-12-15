# Fresh Fit · etapa 03

## Výsledok

Existujúci web dostal obsahový základ z Decap CMS a statické vykresľovanie pri builde. Hero používa pôvodné pozadie `images/priestory/5.webp` a mobilné `5-m.webp`, prekrytie, kompozíciu, CTA a štatistiky. Dlhý podnadpis je rozdelený medzi hero, popisy zón a vybavenie. Solárium dostalo samostatný editovateľný obsah a pôvodný oznam zostal v dátach. Vizuálne doladenie nadväzuje na existujúci web v etape 04.

Nový model má 15 súborov sekcií, ktoré dopĺňajú pôvodné kolekcie vrátane bežiaceho pásu. Slovenská administrácia používa lokálne rozhranie a vysvetlivky k poliam. Aktívna cena existuje v jednom zdroji. Každá poukážka, zobrazená cena pri soláriu a cenová referencia v FAQ smeruje na ID z cenníka. Zachované údaje všetkých 14 položiek a rozdiely vetiev sú v [CMS_CONTENT_INVENTORY.md](CMS_CONTENT_INVENTORY.md).

## Zmenené súbory

| Oblasť | Súbory |
| --- | --- |
| CMS a dáta | `admin/config.yml`, `admin/index.html`, `admin/setup.js`, `data/sections/*.json`, `data/demo-assets.json`, `data/pricing.json`, `data/poukazky.json`, `data/settings.json` |
| Build, migrácia a validácia | `scripts/build.mjs`, `scripts/content.mjs`, `scripts/html.mjs`, `scripts/render.mjs`, `scripts/migrate-content.mjs`, `package.json`, `package-lock.json` |
| Verejný web | `index.html`, `galeria.html`, `styles.css`, `styles-sections.css`, `vendor/site-interactions.js` |
| Testy | `tests/content.test.mjs`, `tests/migration.test.mjs`, `tests/static-content.test.mjs`, `scripts/qa-privacy.mjs` |
| Dokumentácia | Plán rekonštrukcie, architektúra CMS, návrh dizajnu, QA, správy SEO/GEO, stav, ďalší postup a nové inventáre. Predchádzajúce auditné správy ostávajú dostupné. |

Použité sú existujúce fotografie. Prázdny inventár a zákaz demo médií mimo stagingu opisuje [DEMO_ASSETS.md](DEMO_ASSETS.md). Pri výmene fotografie z CMS sa uplatní alt, zvolený orez a voliteľný popis.

## Výsledky kontrol

| Kontrola | Výsledok |
| --- | --- |
| Automatizované testy | 22 testov vrátane validácie konfigurácie CMS, cien, migrácie JSON, escapovania, HTML, platnosti OAuth, SEO a zamietnutia demo médií mimo stagingu. |
| Lokálny staging build | 1 album, 124 optimalizovaných variantov. CMS smeruje na `staging` a použije stagingový OAuth origin. |
| Lokálny produkčný build | Izolovaná kópia s presnými dátami z `origin/main` na `45bbe54`. Aktuálna cena 5-vstupovej permanentky je 27 €, staging zobrazí 27,50 €. Produkčný CMS config smeruje na `main` a `https://freshfit.sk`. |
| Prehliadač s JavaScriptom | Chrome, 390 a 1440 px, štyri verejné šablóny, klikanie v navigácii, kontakty, opakovaná návšteva, úložisko, nulové verejné externé požiadavky a slovenská prihlasovacia obrazovka CMS. |
| Prehliadač bez JavaScriptu | 320, 390, 430, 768, 1024, 1366, 1920, 2560 a 3840 px. Vypočítané CSS pôvodného hero a úspešné stiahnutie správnej fotografie, aktuálne ceny v HTML, tréneri, vybavenie, kontakt, natívna FAQ a album. Domov a galéria bez horizontálneho presahu. |
| Model editačného cyklu | Cielené testy menia text, cenu, poradie, fotografiu a viditeľnosť na izolovaných dátach. Render overí výsledok a zachovanie statického obsahu. |
| Skutočný GitHub login a publikovanie | Vyžaduje prihlásenie vlastníka na stagingu. Produkčný testovací zápis sa nevykonal. |

## Migrácia a ochrana vetiev

Základ stagingu bol `9b928ff` vrátane etapy 02 a dvoch stagingových úprav ceny z `5f9bddc`. Aktuálny produkčný klientsky commit `45bbe54` obsahuje oznam. Zmeny hierarchie sekcií sú pridané samostatne. Migrácia na stagingu doplnila ID a kategórie cien, cenové referencie poukážok a skrátený text hero. Kontrolný dry run stagingu má nula zmien. Pri budúcom prenose vychádzať z aktuálnych dát `main` a vykonať migráciu podľa [CMS_ARCHITECTURE.md](CMS_ARCHITECTURE.md).

Implementačný commit je `11f8b3e`. Sprievodný dokumentačný commit nesie názov „Document Fresh Fit stage 03 and preserve the design direction“. Vzdialený produkčný `main` nebol súčasťou tejto zmeny.

[Staging](https://staging.freshfit-sk.pages.dev/) · [Staging CMS](https://staging.freshfit-sk.pages.dev/admin/)

Po pushi `06f6abb` odpovedal stagingový domov HTTP 200 s pôvodnými cestami hero fotografií, skráteným textom a 14 cenovými riadkami priamo v HTML. `/galeria` obsahovala statický album a `/galeria.html` presmerovala stavom 308 na `/galeria`. Staging má `X-Robots-Tag: noindex` a `Disallow: /`. CMS config vrátil `locale: sk`, vetvu `staging` a stagingový origin. `/auth` vrátil 302 na GitHub s callbackom na stagingovom hoste a samostatný `/callback` bez stavu vrátil 403. Produkčný verejný web ešte používa starú integráciu analytiky a starý odkaz na sitemap v robots.txt. Opravy z etapy 02 sú pripravené v kóde kandidáta a na stagingu.

## Manuálny test po nasadení na staging

1. Otvorte staging CMS. Overte, že prehliadač zostal na `staging.freshfit-sk.pages.dev` a `/admin/config.yml` uvádza `branch: staging` a stagingový `base_url`. Kliknite na „Prihlásiť sa cez GitHub“ a prihláste sa existujúcim účtom s oprávnením zápisu.
2. Zapíšte si východiskové hodnoty a SHA vetvy staging. Otvorte „Obsah sekcií“ a upravte krátky text vo „Výnimočnom vybavení“. Pridajte dočasný testovací záznam s ID `docasny-test`, preusporiadajte ho, vyberte existujúcu fotku, vyplňte alt a skúste vypnúť viditeľnosť položky. Publikujte. V GitHube overte, že nový commit patrí do vetvy `staging`, a v Cloudflare Pages overte úspešný preview build z toho istého SHA.
3. V staging cenníku upravte „Solárium“ z `0.4` na `0,41`. Po zverejnení overte vo zdrojovom HTML sumu 0,41 € v cenníku aj v sekcii solária. Vypnite JavaScript a overte sumy, nový text, poradie, fotografiu a neprítomnosť skrytej položky. Cenu vráťte na presnú východiskovú hodnotu, odstráňte dočasný záznam a obnovte pôvodný text, poradie, fotku a stav. Zopakujte kontrolu buildu aj HTML.
4. Ak test zastane, zaznamenajte názov kroku, presnú chybu a staging SHA. Pri obnove zohľadnite novšie klientské úpravy. Vzdialená produkčná vetva a živý web sú mimo testovacieho cyklu.

Pred etapou 04 schváliť stagingovú kontrolu. Produkčné vydanie má samostatnú akceptáciu vrátane aktuálnych fotografií, textov, cenových podmienok a kontroly demo médií.
