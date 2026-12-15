# Fresh Fit · výsledky etapy 02

15. 12. 2026. SEO opravy a definitívne odstránenie analytiky sú overené na [stagingu](https://staging.freshfit-sk.pages.dev/). Produkčná vetva na GitHube ostala na `45bbe54`. Produkčný web preto ešte zobrazuje staré vydanie.

## Git, klientsky obsah a nasadenie

| Vetva | SEO | Odstránenie analytiky a súkromie | Stav |
| --- | --- | --- | --- |
| Lokálna `main`, základ `45bbe54` | `b681f77` | `2f29faa` | Technické commity sú lokálne. Dokumentácia má samostatný lokálny commit. |
| Vzdialená `staging`, základ `5f9bddc` | `b445830` | `9b928ff` | Fast-forward push iba na staging. Aktívna verzia overená z obsahu a správania na verejnej Pages adrese. |

`main` obsahuje klientsku zmenu oznamu. `staging` obsahuje vlastné úpravy 5-vstupovej permanentky a jednorazovej sebaobrany. Porovnanie s pôvodným základom každej vetvy preukázalo zhodu dát, CMS, OAuth, Wrangler konfigurácie a build skriptu. SHA vzdialených vetiev po pushi sú `45bbe54ada1c5511f18d16181e668b9ed0fa3e8c` pre main a `9b928ff65aa63145de846031d450f613f9aab44f` pre staging.

## Rozsah zmien

- SEO commit zachoval pripravené úpravy v `index.html`, `galeria.html`, `ochrana-udajov.html`, `404.html`, `robots.txt`, `sitemap.xml` a `tests/seo.test.mjs`. Produkčná sitemap obsahuje len `https://freshfit.sk/` a `https://freshfit.sk/galeria`, s existujúcimi obsahovými dátumami podľa auditu. Canonical, OG a JSON-LD používajú finálne URL. Ochrana údajov a administrácia ostávajú mimo indexu.
- Druhý commit odstránil GA loader, časovač, konfiguráciu, dataLayer, Consent Mode, cookie UI a súvisiace CSS. Dotkol sa štyroch verejných šablón, `styles.css`, `styles-sections.css` a pridal `vendor/privacy-cleanup.js` a `scripts/qa-privacy.mjs`. Historický identifikátor je uložený len v analytických auditných poznámkach. Vzdialená GA property a história sú mimo zmien.
- Mapový blok má pôvodné miesto v kontakte, adresu a odkaz na Google Maps. Pripojenie k mapám vzniká až po otvorení odkazu. Facebook a Instagram zostávajú bežné odkazy. Fonty a verejné skripty sa servírujú lokálne.
- Cleanup sa pokúsi odstrániť dostupné `_ga`, `_ga_*` a starý kľúč súhlasu `ff_cookie_consent`. Pracuje s cookies viditeľnými pre dokument, s koreňovou a aktuálnou cestou. HttpOnly cookies, cookies cudzích domén a host-only cookies z iného hosta sú mimo dosahu. Bezpečnostné cookies a ostatné úložiská si skript nevšíma.
- Stránka zásad opisuje technické spracúvanie pri hostingu, kontaktovanie prevádzky a odchod na externé stránky. Prevzala existujúce údaje prevádzkovateľa a nemá vymyslené retenčné lehoty. Obsah zásad je na potvrdenie prevádzkovateľom podľa vlastných logov a nastavení.
- Auditné zistenia a plánovacie dokumenty sú aktualizované. Rozsah potvrdenia vedenia „Hip Thrust je jediný stroj daného typu v Prievidzi“ je evidovaný pre etapu 05. Verejný text o stroji pribudne až v obsahovej etape.

## Vykonané overenia

| Test | Výsledok |
| --- | --- |
| `npm test` | 18/18 úspešných na produkčnom aj stagingovom základe. Zahŕňa validáciu cien, simulované OAuth callbacky, expiráciu tokenov, izoláciu originov a SEO testy. |
| Build | Úspešný `main`, `staging` aj kontrolný build inej vetvy. Po jednom albume a 124 WebP variantoch. Kontrola generovaného CMS configu, staging robots a noindex. Nepovolená vetva nemá admin. |
| Sken buildu | V oboch výstupoch chýbajú GA/GTM signatúry, loader aj consent UI. Kontrola zahŕňa verejný kód a dátové súbory vrátane prvostranných verejných skriptov. |
| Lokálne Chrome 390 a 1440 px | Pre každú vetvu home, galéria, ochrana údajov, 404, navigácia, návrat, kontakt a login obrazovka CMS. Verejné stránky mali nula externých požiadaviek a JS výnimiek. Bez horizontálneho presahu. V čistom profile žiadne cookies, localStorage ani sessionStorage záznamy. Nasimulované koreňové aj cestové GA cookies a súhlas zmizli. Nesúvisiaca cookie, localStorage aj sessionStorage zostali. |
| Živý staging v Chrome | Pri 390 a 1440 px úvod, galéria, ochrana údajov a návrat vrátili 200 s hlavičkou `noindex`. Neexistujúca trasa vrátila 404 s HTML `noindex`. Nula externých pokusov, JS výnimiek a cookies. Obe úložiská prázdne. Overená login obrazovka CMS. |
| Živý staging CMS a OAuth | `/admin/config.yml` smeruje na `staging` a jeho vlastný origin. `/auth` vrátil 302 na GitHub s callbackom `https://staging.freshfit-sk.pages.dev/callback`. Priamy callback bez state vrátil 403. Test neprešiel do autorizácie používateľa ani zápisu. |
| Živá produkcia | HTTP a www presmerovania vrátili 301. Home, galéria, zásady, robots, sitemap a admin vrátili 200. Náhodná chyba vrátila 404. Produkčný admin má `noindex` a config pre `main`. Staré GA značky sú na produkcii stále prítomné, čo zodpovedá jej pôvodnému vydaniu. |
| Roboty a Search Console | Produkčný home vrátil 200 aj pre UA Googlebot, bingbot, OAI-SearchBot, PerplexityBot a ďalšie z vykonaných skúšok. Pozorované dva DNS TXT záznamy pre Google bez zapisovania hodnôt. Skutočná verifikačná metóda účtu a indexácia zostávajú na manuálne potvrdenie. |

Príkazy pre reprodukciu lokálnej kontroly sú `npm test`, `node scripts/qa-build.mjs`, potom `npm run build` s príslušným `CF_PAGES_BRANCH` a `node scripts/qa-privacy.mjs main` alebo `staging`. Pri systémovom Chrome použiť `CHROME_PATH`. Lokálny browser test obsluhuje statický build a OAuth testy simulujú funkcie. Správanie Pages pri URL a hlavičkách overuje živá kontrola. Dôkazy sú v koreňovom ignorovanom priečinku `.migration/stage02/`, najmä `preflight.json`, `verified.json` a `live-browser.json`. Build matica je v `.migration/remote/.migration/build-matrix.json`.

Vyhľadávacie OAI-SearchBot a Claude-SearchBot majú iný účel než tréningové GPTBot a ClaudeBot. Googlebot slúži aj na spôsobilosť pre AI funkcie Google Search, Google-Extended je produktový token pre použitie mimo Search. Súčasný robots wildcard ich selektívne neblokuje. UA testy potvrdzujú HTTP dostupnosť z testovacieho pripojenia. Indexáciu a prístup z overených bot IP overuje vlastník v nástrojoch poskytovateľov. [OpenAI crawlers](https://developers.openai.com/api/docs/bots) · [Google-Extended](https://developers.google.com/crawling/docs/google-extended) · [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)

## Manuálne kontroly pred produkciou

1. Cloudflare → Workers & Pages → projekt **freshfit-sk** → **Metrics → Web Analytics**. Overiť, že sa beacon nevkladá automaticky, aj v účtovom **Web Analytics** pre produkčný a staging hostname. Ak je injekcia zapnutá, vypnutie patrí do schváleného produkčného kroku. Po zmene znovu skontrolovať zdroj HTML a Network. [Cloudflare Pages Web Analytics](https://developers.cloudflare.com/pages/how-to/web-analytics/)
2. Cloudflare → zóna **freshfit.sk** → **Zaraz → Tools** a **Settings → Injection**. Overiť publikované nástroje, **Auto-inject script**, vlastný endpoint a prípadnú proxy/serverovú integráciu. Skontrolovať aj Apps alebo Workers routes, ak sú používané. V produkčnom Network hľadať beacon, `/cdn-cgi/zaraz` a vlastné domény. Testy stagingu žiadnu takú požiadavku nezachytili. Prístup do dashboardu tejto zóny nebol použitý. [Cloudflare Zaraz](https://developers.cloudflare.com/zaraz/reference/settings/)
3. V Google Search Console otvoriť existujúcu službu **freshfit.sk → Settings → Ownership verification**. Overiť funkčný spôsob nezávislý od odstraňovaného tagu. Nájdené TXT záznamy dokazujú prítomnosť DNS verifikačných údajov, nie konkrétne prístupové právo k službe. DNS sme nemenili. Po schválenom vydaní otestovať `/` a `/galeria` a overiť sitemap v Search Console a Bing Webmaster Tools. [Google Search Console verification](https://support.google.com/webmasters/answer/9008080)
4. Prevádzkovateľ potvrdí finálny text zásad, skutočné logovanie, bezpečnostné cookies a lehoty podľa poskytovateľa a vlastných nastavení. Prehliadač nevidí interné serverové logy. Po produkčnom vydaní preveriť Network v čistom profile na apex doméne a po scrolle ku kontaktu.

Úplná skúška na deviatich šírkach, reálnych zariadeniach a klientsky zápis do CMS patria do etapy 06. Staršie HTML ceny, dynamická galéria a pôvodný fragment galérie `index.html#novinky` zostávajú zaevidované pre etapu 03. Aktuálne ceny a nové sekcie sa v etape 02 nemenili.
