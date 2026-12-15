# Fresh Fit · akceptačné testy rekonštrukcie

## Overenie etapy 03

- `npm test` zahŕňa migráciu, desatinné ceny, párovanie cien, inertné escapovanie, ochranu pred demo médiami, SEO a OAuth.
- `node scripts/qa-privacy.mjs staging` pokrýva čistý prehliadač na 390 a 1440 px, slovenské prihlasovacie tlačidlo CMS a verejný web s JS. Overuje aj pôvodné obrázky hero, kontakty, cenník, FAQ a album bez JS na všetkých deviatich šírkach nižšie.
- Skutočné GitHub prihlásenie a editačný cyklus sa vykonajú na URL stagingu podľa [ETAPA_03_REPORT.md](ETAPA_03_REPORT.md). Otvorený editačný test nie je potvrdený iba tým, že sa načíta prihlasovacia obrazovka.

Toto je plán testov pre implementáciu a vydanie. V etape 01 sa preveruje iba stav zdrojov a úplnosť dokumentov. Pred implementáciou zaznamenať dátum, vetvu, SHA, build a východiskové snímky. Každý nový test zaznamená URL, viewport, režim JS, očakávaný a pozorovaný výsledok. Staging je primárne miesto na zápis a reverzibilné testy.

## Viewporty

Šírky sú CSS pixely. Základ v Chrome/Chromium, kritické mobilné priechody aj Safari na iOS a Chrome na Androide. Desktop overiť navyše vo Firefoxe alebo Safari, podľa dostupnosti. Chýbajúce reálne zariadenia zapísať do výsledkov.

| Šírka | Kontrola navyše k základnej matici |
| ---: | --- |
| 320 | Mobilné menu, výrazný fokus, telo a dlhé názvy cien bez presahu. |
| 390 | Hero CTA, horná navigácia a kontakt, album a svetelný box, iOS vrátane safe areas. |
| 430 | Mobilné mriežky, čísla a poznámky cenníka, pridlhé CMS texty a Android. |
| 768 | Rozhrania na hranici mobilu/tabletu, prechod navigácie, FAQ a galérie. |
| 1024 | Stredná šírka, layout kariet, klávesnicové prejdenie menu a solária. |
| 1366 | Bežný notebook, hero pri nižšej výške, hlavné CTA a cenník pri 200 % zoome. |
| 1920 | Limit šírky obsahu, vyváženie fotiek a textu, lightbox a pätička. |
| 2560 | Zachovanie čitateľnej dĺžky riadkov, jemné škálovanie médií, žiadny presah. |
| 3840 | Kompozícia na širokom displeji, vyhnúť sa viditeľnému upscalingu malých záberov. |

Na všetkých deviatich šírkach prejsť `/` a `/galeria`, navigovať na každú viditeľnú sekciu, skontrolovať cenník, kontakt, odkaz na zásady a ovládanie galérie. Otestovať dlhší schválený nadpis, plné štítky cenníka a skrytý oznam. `scrollWidth` dokumentu nesmie presiahnuť šírku viewportu. Vnútorný carousel môže zámerne rolovať v rámci svojej oblasti. Fixná navigácia nesmie zakryť cieľ odkazu alebo ovládací prvok. Snímky uchovať pre porovnanie s východiskovou verziou.

## Obsah, render a funkcie

- [ ] `npm test` a produkčný aj staging build prejdú. Pri neznámej vetve sa nevygeneruje editovateľná administrácia. Preview hlavičky a robots ostanú v platnosti.
- [ ] Výstup cenníka má 14 položiek v skupinách 8/1/2/3. Porovnať názov, sumu, popis, platnosť, odznak a zvýraznenie s inventárom. Overiť prehľadnosť kategórií aj pri šírke 320 px.
- [ ] Na stagingu zmeniť sumu v jednej položke a overiť zhodu v cenníku a všade, kde je odkazovaná. Prejsť solárium, FAQ, poukážky a uterák. Po teste obnoviť pôvodné dáta. Preveriť hodnoty `5`, `5,50`, `5.50`, existujúcu numerickú `0.4`, medzery a odmietnutie chybných formátov.
- [ ] Bez JavaScriptu prečítať aktuálne ceny, hero, vybavenie, služby, oznam, hodiny, kontakty, trénerov a FAQ. Galéria zobrazí album a klikateľné náhľady. Rozhranie ostane ovládateľné cez odkazy a čitateľný statický obsah. Žiadne „Načítavam…“ ani animované nuly namiesto údajov.
- [ ] Pri zapnutom JS prejsť menu, odkazy, FAQ, galériu, lightbox, prípadný carousel, MultiSport, kontakty a zásady ochrany údajov. Porovnať hlavné fakty s výstupom bez JS.
- [ ] Všetky interné trasy a kotvy smerujú na existujúci viditeľný cieľ. Overiť starý `#novinky`, keď je oznam zapnutý aj vypnutý. Kontakty sa skladajú z potvrdených údajov.
- [ ] Validačný test použije chybný JSON, duplicitné ID, chýbajúce médium a neplatnú cenovú referenciu. Build zlyhá so správou o zdroji chyby. Lokálne testovacie dáta skontrolujú bezpečné zobrazenie špeciálnych znakov v texte, atribútoch a JSON-LD a odmietnutie nepovolených URL. Testy sa nevkladajú do živého CMS.

## Prístupnosť a výkon

- [ ] Na 320/390 px a pri 200 % zoome skontrolovať reflow, dlhé slová, kontakty a formátovanie cien. Na tmavých a svetlých sekciách otestovať bežný text aspoň 4,5 : 1, veľký text a ovládacie prvky podľa príslušných kritérií WCAG AA.
- [ ] Jeden viditeľný H1 na stránke, landmark `main`, logická hierarchia H2/H3, čitateľná štruktúra cenníka, zmysluplný alt pri informačných obrázkoch. Overiť čítačku obrazovky aspoň pre navigáciu, cenník, FAQ a lightbox.
- [ ] Prejsť celý web cez Tab, Shift+Tab, Enter a Escape, vrátane menu, galérie, FAQ a súhlasu. Modály udržia fokus vo vnútri a vrátia ho na spúšťací prvok. Zvolený fokus a stav sú viditeľné.
- [ ] S `prefers-reduced-motion` overiť vypnutie zbytočnej rotácie, marquee, animovaných čísel a scroll efektov. Pri pomalej sieti a v prípade chyby JS ostane text viditeľný.
- [ ] Porovnať východisko a kandidáta pri rovnakých podmienkach. Aspoň tri studené mobilné merania pre home a galériu, zapísať medián a LCP prvok, CLS, prenesené bajty a HTTP chyby. Pracovné ciele sú LCP do 2,5 s a CLS do 0,1. INP overovať z reálnych dát, ak existujú, a interakcie lokálne sledovať zvlášť. Výraznú regresiu odôvodniť alebo opraviť pred vydaním.
- [ ] Variácie obrázkov zodpovedajú použitiu, majú rozmery a lazy loading mimo prvého záberu. Zaznamenať veľkosť nových médií, ani veľké originály solária sa nesťahujú pre malé náhľady. Kontrola 404 a nadmerných požiadaviek.

## CMS, Pages a OAuth

- [ ] `main` generuje CMS na `https://freshfit.sk/admin/` pre vetvu `main`, `staging` na `https://staging.freshfit-sk.pages.dev/admin/` pre `staging`. Odlišné aplikácie, callbacky a secrets. Overiť `/admin/config.yml` a Node 24 v logu buildu.
- [ ] Na stagingu sa `freshfitprievidza` prihlási, otvorí staré aj nové kolekcie, upraví upozornenie alebo FAQ, zmení cenu, pridá fotku/album a zmení dostupné poradie. Otestovať neplatné pole, odložený zápis, návrat hodnoty a opätovné prihlásenie po expirácii. Git commit ide na staging, Pages ho nasadí a HTML sa aktualizuje. Produkčný SHA ostáva počas testu nedotknutý.
- [ ] Produkčný login overiť po schválení vydania bez testovacieho zápisu. V testoch callbacku zachovať kontrolu podpísaného state, porovnanie originu, reakciu na expiráciu tokenu a odmietnutie cross-origin. Nové používateľské práva ani secrets týmto testom nevznikajú.
- [ ] Skontrolovať vygenerovaný `/api/albums` aj to, že galéria funguje z počiatočného HTML. Stagingový album po teste odstrániť a obnoviť oprávnene zmenené dáta bez resetu histórie.

## Analytika, súkromie, SEO a GEO

- [ ] Pri čistej a opakovanej návšteve zaznamenať Network, cookies, localStorage a sessionStorage. Očakávať nula analytických tagov, zberných požiadaviek a nových GA cookies. Overiť cielený cleanup starých hodnôt a zachovanie nesúvisiaceho úložiska. Verejné stránky nemajú banner ani consent modal.
- [ ] Google Maps a sociálne siete sa otvoria až kliknutím. Skontrolovať aj cestu bez JS. Externú komunikáciu GitHub overovať samostatne v administrácii. V Cloudflare potvrdiť stav Zaraz, Web Analytics a injekcie skriptov. Zásady zosúladiť so skutočným režimom.
- [ ] Výstup `sitemap.xml` je validný a obsahuje iba indexovateľné finálne URL. `robots.txt`, canonical a OG smerujú na produkčné URL bez www. `lastmod` reaguje na doloženú zmenu obsahu. Overiť HTTP 200 na verejných stránkach, 301 z www, čisté URL, 404, existujúci noindex admin a zásad a noindex stagingu.
- [ ] Parsovať JSON-LD, porovnať názov, adresu, telefón, e-mail, hodiny, URL a obrazové odkazy s HTML a CMS. Skontrolovať, že sa nezobrazujú neoverené hodnotenia, ceny ani výhradné tvrdenia. Po nasadení vykonať Schema Markup Validator, Search Console a Bing URL Inspection. Simulované UA a kontrola Cloudflare Security Events majú rôznu dôkaznú hodnotu.

Akceptácia vyžaduje úspešný build, žiadny potvrdený regresný problém pri cenách, publikovaní, súhlase ani zobrazovaní mobilného webu. Výnimky zapísať s vlastníkom rozhodnutia a konkrétnym dôvodom. Vydanie prejde iba rozsahom schváleným po staging kontrole.
