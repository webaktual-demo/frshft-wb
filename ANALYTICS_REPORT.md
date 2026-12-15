# Fresh Fit – audit analytiky a ochrany súkromia

**Rozhodnutie etapy 02.** Vlastník schválil definitívne odstránenie analytiky a marketingového merania. Historický identifikátor a zistenia auditu ostávajú nižšie. Nové vydanie odstraňuje Google tag, správu súhlasu aj automatický Google Maps iframe. Stránka používa priamy odkaz na mapu, aktualizované zásady a lokálny cleanup dostupných historických cookies. Vzdialená GA property ani jej dáta sa nemenili. Aktuálne overenie nájdete v [ETAPA_02_REPORT.md](ETAPA_02_REPORT.md).

## Historický audit pred odstránením merania

Stav kontroly: 15. 12. 2026. Zdrojový audit lokálnych súborov vrátane pripravených
SEO opráv a read-only test produkcie https://freshfit.sk. Tento dokument
nenahrádza právne posúdenie; oddeľuje technické dôkazy od kontrol v účtoch.
Žiadny identifikátor, banner, politika, CMS ani OAuth sa neupravovali.

## 1. Overené integrácie a umiestnenie

Jediné nájdené GA4 Measurement ID je **G-60BRLKL03H**.

| Súbor | Umiestnenie v aktuálnej lokálnej verzii | Funkcia |
| --- | --- | --- |
| index.html | riadky 140–159, URL skriptu na 151 a config na 159 | dataLayer, default consent, odložený gtag.js, GA4 config |
| galeria.html | riadky 93–112, URL skriptu na 104 a config na 112 | rovnaké ID a rovnaký loader |
| ochrana-udajov.html | riadky 93–112, URL skriptu na 104 a config na 112 | rovnaké ID a rovnaký loader |
| 404.html, admin/index.html | bez nájdeného GA tagu | GA4 sa v týchto zdrojoch neinicializuje |

Čísla riadkov sa môžu po budúcich úpravách posunúť; vyhľadávací kľúč je ID.
Dva výskyty ID na jednej stránke sú URL knižnice a jeden `gtag('config', ...)`,
nie dve GA integrácie. Doména googletagmanager.com v gtag.js URL sama neznamená
nasadený GTM kontajner. V prvostranných HTML/konfiguráciách sa nenašlo GTM- ID,
UA- ID, Google Ads AW-/Floodlight DC- tag, Meta Pixel/fbq, Clarity, Hotjar,
Matomo ani Plausible. Nebol nájdený vlastný `gtag('event', ...)` konverzný kód.
Google účet môže mať ďalšie serverové či prepojené nastavenia, ktoré z HTML nevidno.

Ďalšie externé služby:
- index.html obsahuje priamy Google Maps iframe v kontakte (približne riadok 952),
  `loading="lazy"`, bez podmienky súhlasu. Lazy loading je odklad podľa viewportu,
  nie súhlas; mapa môže kontaktovať Google pri skrolovaní. Nejde o GA Measurement ID.
- Facebook/Instagram sú obyčajné odkazy, nie nájdený pixel alebo vložený feed.
- Fonty a hlavné obrázky sú lokálne. Admin používa GitHub API pre svoju funkciu;
  to nie je návštevnícka analytika a nebolo predmetom zmeny.
- V pozorovaných scenároch sa nenašiel Cloudflare Web Analytics beacon. Dashboard
  Web Analytics, Zaraz, Apps a prípadnú injekciu skriptov treba overiť manuálne.

## 2. Duplicitné načítanie

Na každej z troch HTML stránok je jeden config príkaz pre uvedené ID a loader
chránený `window.__gaLoaded`. Viacero interakcií a časovač tak v jednom dokumente
nemajú vložiť druhý skript. V každom živom testovanom dokumente bol jeden gtag.js.
Načítanie znova pri plnej navigácii na inú HTML stránku je očakávané.
Nebolo dokázané duplicitné značkovanie v zdroji. Deduplikáciu skutočných udalostí,
Enhanced Measurement a prípadné Connected site tags treba potvrdiť v účte/Tag Assistant.

## 3. Živé testy súhlasu – dôkazy

Chrome headless, čisté oddelené profily; čakanie minimálne 10,5 s po úvodnom
načítaní/interakcii. Zberné endpointy Google Analytics/DoubleClick audit zachytil
a zablokoval, aby neposielal testovacie udalosti do cudzieho účtu. gtag.js sa
načítaval reálne. Záznam preto dokazuje pokus o odoslanie, nie prijatie dát v GA.
Neukladajú sa hodnoty cookie identifikátorov. Dôkazy: `.migration/audit/browser.json`.

| Scenár | GA skript | Pokus o /g/collect | Analytické cookies |
| --- | --- | --- | --- |
| Nový návštevník, bez rozhodnutia | áno, automaticky | áno | žiadne _ga v pozorovanom profile |
| Odmietnutie | áno | áno | žiadne _ga v pozorovanom profile |
| Prijatie všetkých | áno | áno | _ga a _ga_60BRLKL03H na .freshfit.sk |
| Odvolanie po prijatí cez existujúcu cookieDecline() | skript zostáva | zberná knižnica zostáva aktívna | obe cookies zostali uložené |
| Ochrana údajov s uloženým analytickým súhlasom | áno | áno | bez _ga; stránka neobnovila granted stav |

Pri poslednom scenári localStorage obsahoval analytics:true, ale dataLayer mal
len consent default denied: zásady nemajú rovnakú obnovu súhlasu ako home/galéria.
Odvolanie bolo zavolané priamo existujúcou funkciou, aby sa oddelila logika od
animácií bannera. Nejde o dôkaz odstránenia cookie cez všetky používateľské cesty.
V testovaných scenároch nevznikli JavaScript výnimky.

## 4. Nedostatky podľa priority

**Vysoká – pred súhlasom vzniká sieťová komunikácia.** Loader reaguje na pointerdown,
keydown alebo scroll a má aj časovač približne 8 s plus idle plánovanie. Nie je
podmienený analytics:true. Predvolený denied stav obmedzuje storage, ale nezastavuje
načítanie knižnice a cookieless pings. Technicky ide o správanie blízke Advanced
Consent Mode, nie Basic Mode s úplným blokovaním tagov pred súhlasom.

**Vysoká – Consent Mode v2 nie je kompletný.** Default aj update vetvy nastavujú
iba analytics_storage/ad_storage. Chýbajú ad_user_data a ad_personalization;
komentár „Consent Mode v2“ nie je dôkazom implementácie všetkých štyroch stavov.
Default denied je správne vo fronte pred config, čo je pozitívne.

**Vysoká – predvolená analytická voľba.** `#cookieAnalytics` má checked na home
(riadok 1156) a galérii (687). Uloženie vlastných nastavení bez vedomého prepnutia
tak povolí analytiku. Predzaškrtnuté voliteľné voľby sú problém platnosti súhlasu
podľa usmernení EDPB; konečné právne posúdenie patrí prevádzkovateľovi/poradcovi.

**Stredná – odvolanie a konzistentnosť.** cookieDecline mení localStorage a consent,
ale neodstraňuje existujúce GA cookies. Samotná prítomnosť cookies nepreukazuje
ich ďalšie čítanie po denied; politika odstránenia a správanie treba dopracovať.
Tlačidlo na zásadách iba vymaže ff_cookie_consent a naviguje domov, neodstráni _ga.
Modál nepredvyplní voľby z uloženého súhlasu, zobrazuje DOM defaulty.

**Stredná – záznam súhlasu.** ff_cookie_consent obsahuje iba tri boolean hodnoty.
Chýba dátum, verzia zásad, expirácia/obnova a robustná validácia. Poškodený JSON
sa potichu ignoruje, ale neprázdna neplatná hodnota môže potlačiť opätovný banner.
localStorage nie je auditovateľný serverový dôkaz súhlasu; zároveň serverový CMP
záznam nie je automaticky povinná technická voľba pre každé riešenie.

**Stredná – Google Maps mimo správy súhlasu.** Priama tretia strana sa musí zahrnúť
do dátovej mapy a posúdenia politiky. Nezaradiť automaticky mapu medzi analytiku;
budúci click-to-load placeholder a informovanie vyžadujú samostatné schválenie.

## 5. Súlad s existujúcimi zásadami

`ochrana-udajov.html` (približne 317–340) súčasne tvrdí „iba po udelení súhlasu“
a pri odmietnutí cookieless režim „bez zberu osobných dát“. Pozorovaná komunikácia
pred súhlasom odporuje absolútnemu tvrdeniu o nulovom zbere. Cookieless neznamená
automaticky žiadne údaje/osobné údaje: požiadavka je stále prenosom na Google.
O prítomnosti konkrétnych osobných údajov alebo právnom základe nemožno rozhodnúť
iba podľa názvu režimu; treba posúdiť prenosy a account nastavenia.

Tvrdenie „štandardne 14 mesiacov“ nemožno potvrdiť zo zdroja. GA4 umožňuje rôzne
retencie používateľských/udalostných dát; konkrétnu hodnotu overiť v property,
nezamieňať ju s dobou cookie či agregovanými reportmi. Zásady nepopisujú detailne
mapu, čas/verziu súhlasu ani zistenú odlišnú logiku na stránke zásad. Neprepisovali sa.

## 6. Kontroly podľa rozhodnutia vlastníka

- Cloudflare Pages → freshfit-sk → Metrics → Web Analytics. Skontrolovať zapnutie a automatickú injekciu pre projekt. V účtovom Web Analytics skontrolovať aj príslušné hostname. [Cloudflare Pages Web Analytics](https://developers.cloudflare.com/pages/how-to/web-analytics/)
- Cloudflare → zóna freshfit.sk → Zaraz → Tools a Settings. Skontrolovať publikovaný stav nástrojov, automatickú injekciu, prípadný vlastný endpoint a samostatne Cloudflare Apps, pravidlá injekcie, Workers routes a serverové preposielanie dát. Overiť v DevTools po schválenom vydaní. [Cloudflare Zaraz](https://developers.cloudflare.com/zaraz/reference/settings/)
- Search Console → Settings → Ownership verification. Skontrolovať reálnu metódu overenia bez zmien DNS. Historickú Analytics property, prístupové roly a dáta ponechať v účte.
- Prevádzkovateľ potvrdí skutočné hostingové a bezpečnostné spracúvanie, nastavenia logov, príjemcov a znenie aktualizovaných zásad. Sieťová kontrola prehliadača nekontroluje serverové nastavenia Cloudflare.

## Zdroje

- https://developers.google.com/tag-platform/security/concepts/consent-mode
- https://developers.google.com/tag-platform/security/guides/consent
- https://developers.google.com/tag-platform/security/guides/consent-debugging
- https://support.google.com/analytics/answer/7667196
- https://www.edpb.europa.eu/sme/be-compliant/process-personal-data-lawfully_en
