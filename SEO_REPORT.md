# Fresh Fit – technická SEO kontrola

## Doplnenie etapy 03

V kandidátskom builde sa verejné dáta vkladajú do prvotného HTML. Cenník, vybrané služby, vybavenie, kontakt, hodiny, tréneri, FAQ, oznam a album sa čítajú aj bez JavaScriptu. Domovské `HealthClub` používa tie isté kontaktné dáta a hodiny ako viditeľný obsah. Pri zmene adresy sa pôvodný geografický bod nepoužije automaticky. Produkčné canonical, Open Graph, robots, sitemap a noindex sa overujú nad existujúcimi verejnými trasami. Staging používa `X-Robots-Tag: noindex, nofollow` aj blokovanie v robots.txt. `lastmod` bude vyžadovať novú kontrolu pri schválenom produkčnom zverejnení významného obsahu. Výsledky lokálnej kontroly a stav nasadenia sú v [ETAPA_03_REPORT.md](ETAPA_03_REPORT.md).

Etapa 02 uložila pripravené SEO opravy do samostatného commitu. Tabuľky kontroly nižšie zachytávajú stav pred opravou. Aktuálne výsledky a stav stagingu sú v [ETAPA_02_REPORT.md](ETAPA_02_REPORT.md).

Kontrola: 15. 12. 2026. Opravy sú iba lokálne, bez commitu, pushu či nasadenia.
Pracovná Git kópia: `.migration/remote`, základ `45bbe54`. Najnovší klientsky
oznam bol načítaný fast-forwardom a zostal bez úprav. Produkcia stále obsahuje
pôvodné SEO metadáta, kým vlastník neschváli publikovanie opráv.

## Zistenia a pripravené opravy

| Oblasť | Zistenie | Lokálna oprava / výsledok |
| --- | --- | --- |
| Sitemap | Staré www URL, neaktuálne spoločné lastmod | Finálne `https://freshfit.sk/` a `https://freshfit.sk/galeria` |
| Úplnosť sitemap | Dve indexovateľné HTML stránky | Sitemap pokrýva obe, bez duplicít, fragmentov a redirect URL |
| Robots | Odkaz na www sitemap | `Sitemap: https://freshfit.sk/sitemap.xml`, zachované `User-agent: *`, `Allow: /` |
| Hlavná stránka | Canonical a OG URL s www | Finálna HTTPS adresa bez www; opravená aj OG image URL |
| Galéria | Chýbajúci canonical a Open Graph | Canonical `/galeria`, OG URL/title/description/image/locale podľa existujúcich údajov |
| Ochrana údajov | Canonical s www a .html | Canonical `/ochrana-udajov`, doplnené OG; existujúci noindex zachovaný |
| JSON-LD | HealthClub URL s www | Finálne URL, stabilné @id `https://freshfit.sk/#fitnesscentrum`, existujúci OG obrázok |
| Administrácia | Už mala meta noindex a HTTP X-Robots-Tag noindex | Overené na produkcii, bez úpravy administrácie |
| Chybová stránka | Skutočný HTTP 404, chýbajúci meta noindex | Doplnený noindex; žiadny canonical na hlavnú stránku |

Ochrana údajov je verejná, ale už bola označená `noindex`; tento zámer sa nemení.
Preto nie je v sitemap. Administrácia, 404, API a OAuth endpointy nie sú verejné
indexovateľné obsahové stránky a do sitemap nepatria. Albumy nemajú samostatné
HTML URL, iba galériu s dátovým API; nevytvárali sa vymyslené albumové stránky.
Admin a 404 zámerne nemajú canonical na verejnú stránku.

Administrácia sa v robots.txt neblokuje cez Disallow, aby robot mohol prečítať
existujúci `noindex`. Robots.txt nie je prístupová ochrana a noindex nemení OAuth.

## Lastmod – dôkaz a obmedzenia

- Hlavná stránka: `2026-12-12`. V tento deň sa významne menili nastavenia hero,
  ceny a poukážky; potvrdené Git históriou vrátane `e08974e`, `ef4d0e9`, `94430b9`.
- Galéria: `2026-07-09`, posledná obsahová zmena albumu `18f030d`.
- Dnešný klientsky commit `45bbe54` pridáva iba výkričník do nadpisu oznamu.
  Nepovažuje sa za významnú obsahovú aktualizáciu pre sitemap.
- Dátum deploymentu, lokálneho buildu, zmeny OAuth alebo úpravy obrázkového
  endpointu sa nepoužil ako automatická náhrada dátumu obsahu.
- Budúce významné zmeny obsahu vyžadujú aktualizovať príslušný lastmod.
  Automatické prepisovanie na každý build sa nezavádzalo.

## Živá HTTP kontrola pred opravami

| URL | Odpoveď |
| --- | --- |
| `https://freshfit.sk/` | 200, bez robots noindex a bez X-Robots-Tag noindex |
| `https://freshfit.sk/galeria` | 200, bez noindex |
| `https://www.freshfit.sk/` | 301 na `https://freshfit.sk/` |
| `https://www.freshfit.sk/galeria` | 301 na `https://freshfit.sk/galeria` |
| `http://freshfit.sk/` | 301 na `https://freshfit.sk/` |
| `https://freshfit.sk/galeria.html` | 308 na `/galeria` |
| `https://freshfit.sk/ochrana-udajov` | 200, meta noindex |
| `https://freshfit.sk/admin/` | 200, meta noindex + X-Robots-Tag noindex |
| `https://freshfit.sk/robots.txt` | 200, text/plain |
| `https://freshfit.sk/sitemap.xml` | 200, application/xml |
| Náhodná neexistujúca stránka | 404 |

Domovská stránka vrátila 200 aj pre požiadavky s identifikátormi Googlebot,
bingbot, OAI-SearchBot, ChatGPT-User, GPTBot, DuckDuckBot a Applebot. Robots wildcard
povoľuje verejné HTML, obrázky, CSS aj JSON a neobsahuje selektívny zákaz týchto
robotov. Existujúca politika voči GPTBot sa nemenila; OAI-SearchBot slúži na
vyhľadávanie, GPTBot má iný účel a netreba ich zamieňať.

Tieto požiadavky pochádzali z nášho pripojenia s daným User-Agent. Nepotvrdzujú
prístup zo skutočných overených IP adries robotov, všetky WAF pravidlá ani stav
indexu. Cloudflare pravidlá a účty sa nemenili. Podrobné HTTP výsledky sú lokálne
v `.migration/seo/live-probe.json` mimo commitu a nasadenia.

## Lokálne SEO a firemné údaje

Existujúci typ `HealthClub` je vhodný pre fitness centrum. Title a description
obsahujú Fresh Fit a Prievidzu; jazyk dokumentov je slovenský. Viditeľné texty
ani marketingové tvrdenia sa neprepisovali.

JSON-LD sa pri kontrole zhodovalo s `data/settings.json`:

- Názov: Fresh Fit.
- Adresa: A. Mišúta 23, 971 01 Prievidza, SK.
- Telefón: 0918 240 579, v schéme normalizovaný na +421918240579.
- E-mail: msmont@inmail.sk.
- Pondelok až piatok: 07:00–20:00; sobota a nedeľa: 08:00–18:00.

Existujúce súradnice 48.7756, 18.6294 a sociálne profily boli zachované. Neoverovalo
sa vlastníctvo Google Business Profile ani fyzická správnosť mapového bodu.
Nevymýšľalo sa IČO, právny názov, hodnotenia, cenové rozpätie ani mimoriadne hodiny.
JSON-LD je statické; po budúcej zmene kontaktov či hodín cez CMS treba skontrolovať
aj schému. Automatická synchronizácia by bola samostatná schválená úprava buildu.

## Testy a zachovanie rozsahu

- `npm test`: 18/18 úspešných vrátane existujúcich CMS/OAuth testov a nových SEO
  kontrol úplnosti sitemap, canonical/OG URL a noindex pravidiel.
- `npm run build`: úspešný produkčný build, 1 album, 124 WebP variantov.
- XML sitemap spracovaná štandardným XML parserom; JSON-LD úspešne parsované.
- Adresa, telefón, e-mail a hodiny porovnané s aktuálnymi CMS dátami.
- Viditeľné `<body>` všetkých štyroch HTML súborov porovnané s Git HEAD:
  bez zmeny po normalizácii koncov riadkov.
- Bez zmien v dátových JSON, CSS, fotografiách, fontoch, admin súboroch,
  OAuth funkciách, wrangler.toml a build skripte.
- Žiadny commit, push, DNS zmena alebo nové nasadenie.

## Po schválení a nasadení

1. Znovu fetch/porovnanie main a zachovanie prípadných nových klientskych zmien.
2. Schválený commit a push, kontrola úspešného Pages deploymentu.
3. Opakovať živú kontrolu canonical, sitemap, robots, noindex a presmerovaní.
4. V Google Search Console overiť doménovú službu freshfit.sk, odoslať
   `https://freshfit.sk/sitemap.xml` a preveriť `/` a `/galeria` cez URL Inspection.
5. V Bing Webmaster Tools odoslať rovnakú sitemap. Automaticky sa nikam neposielala.
6. Spustiť Google Rich Results Test / Schema Markup Validator na produkcii.
7. Vlastník overí zhodu názvu, adresy, telefónu, hodín a mapového bodu v Google
   Business Profile a relevantných miestnych katalógoch. Prístupy sa nevyžadovali
   ani nemenili; bez nich nemožno potvrdiť konzistentnosť externých profilov.

Zdroje pravidiel:
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/crawling-indexing/block-indexing
- https://developers.openai.com/api/docs/bots

## Doplňujúci audit analytiky a GEO/AEO

Pripravené SEO opravy zostali zachované. Doplnené samostatné dokumenty:
[ANALYTICS_REPORT.md](ANALYTICS_REPORT.md) a [GEO_REPORT.md](GEO_REPORT.md).
Sú to auditné zistenia a odporúčania, nie ďalšie implementované zmeny webu.

**Overené nové zistenia:**

- GA4 ID `G-60BRLKL03H` sa nachádza na home, galérii a stránke zásad. Na jednom
  dokumente sa nepotvrdilo duplicitné načítanie; GTM kontajner sa nenašiel.
- Živý Chrome test zachytil načítanie gtag.js a pokus o GA collect aj bez voľby
  a po odmietnutí. Collect požiadavky audit zablokoval pred odoslaním do GA.
- Pri denied sa v testovanom profile nevytvorili `_ga` cookies; po prijatí vznikli
  a po odvolaní zostali uložené. V2 parametre `ad_user_data` a `ad_personalization`
  chýbajú, analytická voľba je v modálnom okne predzaškrtnutá.
- Stránka zásad neobnovuje uložený granted stav rovnako ako home a galéria.
  Texty zásad o nulovom zbere pred súhlasom a 14-mesačnej retencii vyžadujú kontrolu.
- Bez JavaScriptu sa podáva starší cenník (vstup 5,50 € proti aktuálnym 6 € v CMS),
  aktuálni tréneri/oznam závisia od JS a galéria zostáva na načítavaní albumov.
- Home/galérii chýba main landmark a v DOM je aj skrytý legacy H1. Z galérie vedie
  neplatný fragment `index.html#novinky`. V tomto audite sa tieto veci neopravovali.
- Rozšírené HTTP skúšky vrátane PerplexityBot a Perplexity-User vrátili 200.
  Sú to požiadavky s daným UA z nášho pripojenia, nie dôkaz skutočnej bot indexácie.

**Aktualizácia etapy 02.** Vlastník schválil definitívne odstránenie GA4. Aktuálny CMS obsah v počiatočnom HTML a oprava zastaraných záloh patria do etapy 03. Canonical, sitemap a robots z pripraveného SEO diffu sú zachované. Staging je chránený `Disallow: /` a hlavičkou `X-Robots-Tag`. Historické zistenia o analytike sa vzťahujú na staré vydanie.

Search Console zostáva súčasťou plánu. Kontrola sa vykoná na existujúcej službe v nastaveniach overenia vlastníctva. Ak ide o službu typu Domain, skontrolovať jej existujúcu DNS verifikáciu bez úpravy záznamov. Pri URL-prefix službe overiť, či vlastníctvo závisí od GA značky. Ak áno, vlastník musí pred produkčným vydaním overiť prístup existujúcim nezávislým spôsobom. Aktuálna metóda je vec manuálnej kontroly. [Overenie vlastníctva v Search Console](https://support.google.com/webmasters/answer/9008080)

Google účty, Cloudflare nastavenia, Business Profile, skutočné bot IP a stav
indexácie sa musia overiť manuálne. Nemenené: analytické ID, viditeľný obsah,
dizajn, CMS, OAuth, infraštruktúra a všetky už pripravené SEO opravy. Bez commitu,
pushu, zmeny DNS alebo nasadenia.
