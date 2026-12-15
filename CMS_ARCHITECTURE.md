# Fresh Fit · architektúra Decap CMS a renderovania

## Implementácia etapy 03

Aktuálny inventár je v [CMS_CONTENT_INVENTORY.md](CMS_CONTENT_INVENTORY.md). Pôvodné kolekcie sú zachované, 15 súborov v `data/sections/` pridáva editovateľné sekcie. Dáta sa validujú podľa schémy Decap aj prevádzkových pravidiel v `scripts/content.mjs`. HTML skladá `scripts/render.mjs` do existujúcich šablón. Poradie položiek je poradie zoznamu v CMS, rozloženie a poradie hlavných sekcií vlastní šablóna. Tréneri, albumy, oznámenie a bežiaci pás používajú svoje pôvodné kolekcie.

Referencie poukážky, FAQ a solária používajú stabilné `priceId`, sumy sa čítajú z `data/pricing.json`. Čísla s desatinnou čiarkou aj bodkou sa spracúvajú v centoch. Starý záznam `value` v poukážke je historický, editor ani HTML ho nepoužíva. Neplatný alebo neviditeľný odkaz z viditeľnej ponuky zastaví build. Dekoratívne a voliteľné údaje sú popísané pri konkrétnych poliach. Demo obrázky majú izolovanú vetvu a inventár. [DEMO_ASSETS.md](DEMO_ASSETS.md)

Pri neskoršom prenose na produkciu najprv načítať aktuálny `main` a zálohovať zdrojové JSON, preniesť kód a nové súbory sekcií a spustiť `node scripts/migrate-content.mjs` nad aktuálnymi produkčnými dátami. Po kontrole diffu použiť `--apply`. Migrácia dopĺňa identifikátory a väzby, rešpektuje novšie sumy a poradie a pri zmene pôvodného hero podnadpisu vyžiada ručné rozdelenie. Nasleduje druhý dry run s nulovým diffom, validácia a porovnanie výsledného HTML. Overenie a testovacie zápisy patria výhradne do stagingu.

Návrh pre etapu 03. Súčasné kolekcie sú nastavenia a oznam, cenník, poukážky, tréneri, marquee a priečinková galéria. Rozšírime ich nad existujúcimi JSON súbormi. Inventár cien zachytáva produkčný základ `45bbe54`. Staging má vlastný commit `5f9bddc` s hodnotami 27,50 € za 5-vstupovú permanentku a 3,50 € za jednorazovú sebaobranu. Tieto zmeny zostávajú na svojej vetve.

## Model, editácia a poradie

| Oblasť | Zdroj | Polia a pravidlá |
| --- | --- | --- |
| Identita, hero a kontakt | `data/settings.json` | Značka, stručné hero, fotografie a alt, CTA cez schválený typ cieľa, štatistiky s ID a jednotkou. Štruktúrovaná adresa, telefón, e-mail, hodiny podľa dní, neskôr potvrdené výnimky, mapa, sociálne profily a údaje pre JSON-LD. Menu, kontakt a pätička zdieľajú tieto údaje. |
| Sekcie domovskej stránky | nový `data/sections.json` | Katalóg pevných ID s nadpisom, textom, médiami, CTA a viditeľnosťou. Šablóny vlastnia rozloženie a ikony. Voliteľné poradie cez zoznam povolených ID v rámci skupín. |
| Vybavenie a služby | nový `data/offerings.json` | Zoznamy `equipment` a `services`. ID, názov, popis, kategória, potvrdené parametre, voliteľná fotka/alt/popiska, viditeľnosť a odkaz na `priceId`. Solárium a doplnkové služby využívajú tie isté pravidlá. Opakované zmienky odkazujú na hlavný záznam. |
| Oznam | `data/oznam.json` | Zachovať obrázok, nadpis, text, dátum a `visible`. Dátum platnosti zaviesť až pri potrebe a s jednoznačnou interpretáciou. |
| Cenník | `data/pricing.json` | Zachovať `plans` a existujúce hodnoty. Doplniť stabilné ID, predvolenú kategóriu, voliteľné `visibility` a až po potvrdení štruktúrovanú jednotku, platnosť a oprávnenosť. |
| Poukážky | `data/poukazky.json` | Zachovať `items`, hodnoty, názvy, texty a zvýraznenie. Po potvrdení priradiť `priceId` k poukážke na konkrétnu službu. Prípadný samostatný nominál je iný obchodný model a potrebuje schválenie. |
| FAQ | nový `data/faq.json` | ID, otázka, text odpovede, viditeľnosť, poradie. Odkaz na cenovú položku ako samostatné pole. Šablóna zobrazí aktuálnu cenu. |
| Tréneri | `data/treneri.json` | Zachovať zoznam a polia. Pridať ID, voliteľné popisky fotiek a viditeľnosť. ID sa nemení podľa mena či poradia. |
| Albumy a médiá | `data/albums/*.json`, `images/gallery/` a aktuálne priečinky | Zachovať názvy súborov ako trvalé slugy, dátumy, poradie fotiek, cover a caption. Popis pre čítačky doplniť primerane k obsahu fotky. Existujúci album s 10 fotografiami je migračná kontrola. |
| Marquee | `data/marquee.json` | Zachovať oba zoznamy a doplniť viditeľnosť v registri sekcií. Dekoratívne kópie nečítať opakovane v prístupnostnom strome. |
| Metadáta | nový `data/seo.json` iba pre potrebné redakčné polia | Titulky, popisy, schválené obrázky a dátumy významných úprav. Canonical, sitemap URL a indexovateľnosť určuje kód podľa registra trás. |

Pevné poradie tvoria navigácia a hero, potom voliteľný oznam a pevný záver s kontaktom a pätičkou. Medzi nimi sú skupiny Tréning, Ponuka a Návšteva. Redaktor môže presúvať povolené sekcie v rámci skupiny. Build odmietne duplicitné alebo neznáme ID, chýbajúcu povinnú sekciu a odkaz na neexistujúce ID. Vypnutá sekcia sa vynechá aj z navigácie, odkazov a schémy, pokiaľ je odkaz generovaný z registra. Pri ručne definovanom odkaze má validácia nahlásiť neplatný cieľ. Zachovať používané kotvy `#pricing`, `#services`, `#contact`, `#priestory`, `#treneri`, `#why` a ďalšie zistené pri implementácii. Starý `#novinky` nasmerovať na platnú sekciu alebo vynechať, keď oznam nie je viditeľný.

ID sú malé ASCII slugy ako `[a-z][a-z0-9-]{1,39}`. Existujúce sa priradia jednorazovo a uchovajú po premenovaní. Nové záznamy môžu dostať ID pri vytvorení cez schválený formulár. Pri základnej implementácii použiť povinné textové pole s pokynom nemeniteľnosti a build kontrolou referencií. Nový widget zvažovať až vtedy, ak treba spoľahlivo vynútiť nemennosť aj v rozhraní. Výber kategórií cez `select`. Výber referencie overiť na zafixovanej verzii Decap pre vnorený zoznam vo file collection. Prvá spoľahlivá verzia môže prijať ID cez textové pole a validovať ho pri builde. [Dokumentácia Decap widgetov](https://decapcms.org/docs/widgets/)

## Inventár všetkých 14 položiek

Nasleduje plánovací snapshot. Aktuálne implementované ID, kategórie a sumy oboch vetiev sú v [CMS_CONTENT_INVENTORY.md](CMS_CONTENT_INVENTORY.md).

| # | Navrhované ID | Položka | EUR | Popis | Odznak | Featured | Kategória |
| --- | --- | --- | ---: | --- | --- | --- | --- |
| 1 | `jednorazovy-vstup` | Jednorazový vstup / skupinové cvičenie | 6 | — | — | áno | Vstupy a permanentky · jedna položka, zo skupinových iba odkaz |
| 2 | `jednorazovy-zlavneny` | Študent / Senior | 5 | jednorazový vstup so zľavou | Zľava | — | Vstupy a permanentky |
| 3 | `permanentka-5` | 5-vstupová permanentka | 27 | platnosť 60 dní | — | — | Vstupy a permanentky |
| 4 | `permanentka-10` | 10-vstupová permanentka | 45 | platnosť 60 dní | — | — | Vstupy a permanentky |
| 5 | `permanentka-10-zlavnena` | 10-vstupová študent / senior | 40 | platnosť 60 dní | Zľava | — | Vstupy a permanentky |
| 6 | `permanentka-mesacna` | Mesačná permanentka | 44 | neobmedzený vstup, platnosť 30 dní | BESTSELLER | áno | Vstupy a permanentky |
| 7 | `permanentka-mesacna-student` | Mesačná študentská permanentka | 39 | neobmedzený vstup, platnosť 30 dní | Zľava | — | Vstupy a permanentky |
| 8 | `permanentka-rocna` | Ročná permanentka | 460 | najvýhodnejšia ponuka | Šetríte 68 € | — | Vstupy a permanentky |
| 9 | `skupinove-8` | Skupinové cvičenie 8 vstupov | 44 | platnosť 60 dní | — | — | Skupinové cvičenia |
| 10 | `vibracna-plosina` | Vibračná plošina | 2 | 10 minút | — | — | Doplnkové služby |
| 11 | `solarium` | Solárium | 0,40 | za minútu | — | — | Doplnkové služby |
| 12 | `sebaobrana-vstup` | Sebaobrana | 3 | jednorazový vstup | — | — | Sebaobrana |
| 13 | `sebaobrana-8` | Sebaobrana | 24 | 8-vstupová permanentka | Výhodná | — | Sebaobrana |
| 14 | `uterak` | Zapožičanie uteráka | 1 | — | — | — | Doplnkové služby |

Kontrolný počet po kategorizácii je **8 + 1 + 2 + 3 = 14**. Kým vedenie nepotvrdí rozsah spoločnej položky, zachovať názov aj jednu cenovú položku. Skupinová sekcia môže odkazovať na jej kotvu bez kopírovania ceny. Ročný odznak 68 € matematicky zodpovedá rozdielu medzi 12 × 44 € a 460 €. Porovnanie podmienok a deklarovaný základ musí potvrdiť vedenie.

| Poukážka | Kandidát v cenníku | Zhoda a otvorený bod |
| --- | --- | --- |
| 39 € mesačná | `permanentka-mesacna-student` | Suma sedí. Poukážka uvádza Študent · ZŤP · senior. Cenník uvádza iba študenta a 30 dní. Potvrdiť oprávnenosť aj platnosť. |
| 40 € za 10 vstupov | `permanentka-10-zlavnena` | Suma sedí. Poukážka uvádza navyše ZŤP. Cenník uvádza 60 dní, poukážka túto informáciu nemá. |
| 44 € mesačná | `permanentka-mesacna` | Suma, neobmedzený vstup a 30 dní sedia. Zachovať zvýraznenie poukážky. |
| 45 € za 10 vstupov | `permanentka-10` | Suma a 60 dní sedia. „Neobmedzený vstup“ je nejasný pri balíku desiatich vstupov. Overiť, či označuje režim vstupu alebo je chybný. |

V HTML je poznámka o senioroch nad 63 rokov a potvrdení o návšteve školy. Potvrdiť hranicu veku, doklad, ZŤP a to, či sa podmienky líšia medzi bežným nákupom a poukážkou. Sumy 39/40/44/45 € sa zatiaľ zhodujú, preto ich pri návrhu neopravujeme. Staré súbory s názvami poukážok 36/38/41 preveriť pred použitím, najmä text viditeľný na obrázku.

## Validácia a bezpečný build

- V CMS použiť `string`, `text`, `list`, `object`, `boolean`, `select`, `image` a dátum podľa potreby. Text je obyčajný text a odseky sú štruktúrované. Neposkytovať rich text s raw HTML, vlastný JavaScript, inline štýly alebo iframe kód.
- Navrhované limity sú 65 znakov pre hlavný nadpis, 140 pre hero podnadpis, 80 pre nadpis sekcie, 32 pre CTA, 120 pre alt/otázku, 180 pre popisku a 600 pre odpoveď či popis odseku. Limity overiť na existujúcom texte pred vynútením. Povinné údaje pre viditeľnú položku, dekoratívny obrázok môže mať prázdny alt. Kľúčové kontakty a otváracie hodiny validovať aj vo vzťahu k viditeľnosti sekcie.
- Akceptovať čísla z legacy JSON a text `5`, `5,50`, `5.50`. Po orezaní medzier povoliť len nezápornú desatinnú hodnotu s najviac dvoma miestami. Parsovať na celé centy bez zaokrúhľovania, kontrolovať bezpečný rozsah, formátovať cez `Intl.NumberFormat('sk-SK')` s EUR. Odmietnuť prázdne hodnoty, menu v poli, znamienka, exponenty, zoskupovanie čísel a tri desatinné miesta. Nulová hodnota je podmienená explicitnou politikou ponúk, nevytvára sa náhradou chybného vstupu. Overiť presný formát aj pre 0,40 €/min.
- Najprv načítať a validovať JSON, potom vytvoriť normalizovaný model a referenčné indexy. Podmienka viditeľnosti platí pre HTML, navigáciu a štruktúrované dáta. Dataset pri validácii nemeníme. Pokryť maximálne dĺžky, reálny dátum, hodiny a chýbajúce fotografie s čitateľným názvom súboru a položky.
- Text, atribúty a URL spracovať v ich kontextoch. V generovanom HTML escapovať `& < > " '`, v JSON-LD serializovať objekt a bezpečne zakódovať najmä `<` ako `\u003c`, aby obsah nemohol ukončiť blok `script`. Prípadné texty v klientskom JS nastavovať cez `textContent`. Ceny, odznaky a fotky z dnešných HTML reťazcov presunúť do validovaného renderu. Ikony vyberá kód podľa známeho ID. [OWASP XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- URL vyhodnotiť parserom aj podľa účelu. Odkazy v rámci webu len na známe trasy a kotvy, médiá z povoleného lokálneho priečinka a existujúceho súboru. Vylúčiť únik mimo koreňa aj po dekódovaní, riadiace znaky, URL s prihlasovacími údajmi a protokoly `javascript:`, `data:`, `file:` či originovo nejednoznačné odkazy. Pre externé CTA iba schválené HTTPS domény. `tel:` a `mailto:` skladať z validovaných údajov. Adresu pre mapu zaviesť ako samostatné validované pole s povoleným hostom a cestou.
- `scripts/build.mjs` sa rozšíri o načítanie, validáciu, optimalizáciu médií a renderovanie do `dist`. Šablóny budú mať pomenované miesta pre sekcie a metadata. Pri chýbajúcej alebo duplicitnej zarážke build zlyhá. Výstup má obsahovať plný cenník, vybavenie, kontakt, viditeľný oznam, trénerov, FAQ a galériu s náhľadmi a odkazmi na originálne fotografie. Lightbox a animácie sa pripájajú k HTML. Udržať `/api/albums` a existujúce smerovanie, kým slúžia kompatibilite. Odstrániť JS fetch a cenové/obsahové fallbacky až po testoch parity. Pri nepodarenej validácii sa nesmie publikovať čiastočný výstup.
- Zachovať `CF_PAGES_BRANCH`, výber CMS originu, noindex preview, `/auth` a `/callback`. Existujúce pole `maps_url` ostáva v legacy JSON. Nový navigačný odkaz pri etape 03 odvodiť zo schválenej adresy alebo z validovaného cieľa. Žiadne nové pole pre tracking alebo vloženie externého skriptu.

## Migrácia existujúcich dát

1. Na stagingu porovnať aktuálne Git dáta s produkciou a pripraviť export pôvodného tvaru. Zaznamenať počty, ceny, odznaky, výstupné URL, média a viditeľnosť. Produkčný klientsky obsah má prednosť pred staršou staging kópiou po posúdení diffu.
2. Pridať kompatibilný čítač pôvodných aj rozšírených polí. Zatiaľ zachovať názvy súborov, názvy kolekcií a uložené polia. Jednorazový opakovateľný prevod v navrhovanom `scripts/migrate-content.mjs` má najprv vypísať plán. Odlišné alebo nejednoznačné položky vyžiadajú ručné priradenie, zvlášť dve rovnako pomenované položky Sebaobrany.
3. Priradiť ID, kategórie a schválené odkazy bez prepisu obchodných údajov. Rozdeliť hero obsah do tematických polí so zachovaním originálu v histórii. Pred zmenou `maps_url`, hodín či adresy schváliť presnú konverziu legacy hodnoty.
4. V jednom review kompatibilne zosúladiť nové dáta, widgety, renderer a validáciu. Klient na stagingu zmení jednu cenu, FAQ a fotografiu, potom obnoví hodnoty. Overiť všetky referencie a čistý diff. Staré nepoužívané polia možno vyradiť až po stabilnom vydaní a samostatnom posúdení.
5. Pre novšie klientské úpravy mapovanie zopakovať na aktuálnych dátach. Pri návrate k predošlému vydaniu používať kompatibilný kód alebo zlúčiť pôvodný formát so zmenami vzniknutými po prechode.
