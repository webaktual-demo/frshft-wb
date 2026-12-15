# Fresh Fit · etapa 04

## Referencia a výsledok

Produkčný web z vetvy `main` na `45bbe54` slúžil ako záväzná vizuálna referencia. Pred implementáciou som v Chrome zachytil produkciu aj staging na mobile a desktope. Aktuálny staging mal `19761f4`. Lokálny kontrolný bod je `checkpoint/staging-before-stage04` na tomto commite. Kontrola histórie potvrdila, že posledná produkčná klientská zmena je výkričník v titulku oznamu „Nové solárium!“. Titulok je zachovaný v stagingovej verzii.

| Oblasť | Pred úpravou | Výsledok etapy 04 |
| --- | --- | --- |
| Hero | Staging používal statický nadpis „Fitness centrum v Prievidzi“. | Pôvodný nadpis „Vaše telo bude“, štart slovom „pružnejšie“ a cyklus `silnejšie → zdravšie → pružnejšie → vo forme`. Nábeh ďalšej výmeny každých 2 300 ms, výmena po 380 ms, prechod 400 ms, počítadlá 1 400 ms a pôvodné desktopové stíšenie textu pri posune. Fotografia, mobilný výrez, zeleno-čierne prekrytie, kompozícia, CTA a štatistiky sú prevzaté z referencie. Podnadpis stručne uvádza lokalitu a 100+ stanovíšť. |
| Cenník | Kategórie boli vnorené elementy `section`, ktoré zdedili 110 px odsadenie zhora aj zdola na desktope a 72 px na mobile. Staré pravidlo tabletu presúvalo cenu do druhého riadka. | Štyri kompaktné skupiny, tenké deliace línie, sumy zarovnané vpravo a čitateľné odznaky. Všetkých 14 položiek a pôvodné podmienky sa generujú z rovnakého súboru. |
| Poukážky | Rozloženie 3 + 1. Karty etapy 03 prišli o logo, deliacu linku a zelený symbol € z referencie. | Obnovená tmavá vizuálna úprava s týmito prvkami. Štyri karty v širokom riadku, 2 × 2 na tablete a menšom desktope, čitateľné karty pod sebou na malom mobile. Sumy referujú na cenník. |
| Vybavenie | Tri rovnaké karty bez fotografií. | Asymetrická kompozícia s dominantným Hip Thrust, vedľajšími jednoručkami a Orlojom. Fotky, alt, orez a poradie sa upravujú v CMS. Chýbajúci záber nevytvorí prázdny rám. |
| Solárium a oznam | Rovnaké solárium sa opakovalo v ozname a v sekcii s dvoma zábermi. | Jedna autentická fotografia zapnutého solária, tmavá zelená kompozícia, cena za minútu z cenníka a CTA na recepciu. Oznam je krátka novinka s odkazom na samostatnú sekciu. |
| Kontakt | Tmavá plocha obsahovala iba adresu a tlačidlo. | Pôvodná dvojstĺpcová kompozícia kontaktu má lokálny schematický náhľad, adresu, samostatnú navigáciu a tlačidlo na načítanie interaktívnej mapy. Hodiny, telefón a e-mail ostávajú priamo v HTML. Zásady ochrany údajov opisujú pripojenie ku Google po kliknutí. |
| Služby, galéria a pohyb | Jednoduchšie karty a sekcie z etapy 03. | Pôvodné ikony a číslovanie kariet služieb, zelené štatistiky v sekcii o centre, galéria s titulným záberom a zväčšením, postupné odhalenie existujúcich prvkov. Obsah je viditeľný aj pred spustením animácie. |
| Administrácia | Väčšina editácie bola v spoločnej kolekcii „Obsah sekcií“. Cenové referencie sa zadávali ručne. | Obsah je rozdelený do pomenovaných slovenských kolekcií vrátane „Informačný pruh“. Bežné ceny sa vyberajú podľa názvu z cenníka. Nová položka dostane interné ID automaticky. Technické šablóny, trasy a OAuth konfigurácia sú mimo obsahových formulárov. [Decap CMS · výber súvisiacej položky](https://decapcms.org/docs/widgets/relation/) |

Ostali zachované existujúce logo, lokálne písma, tmavé, svetlé a zelené celky, navigácia, tréneri, albumy, otváracie hodiny, jeden zdroj cien, renderovanie pri builde, SEO a GEO, oddelenie vetiev a stagingový `noindex`. Súbory cenníka a poukážok majú rovnaký obsah ako pred etapou. Stagingové ceny 27,50 € a 3,50 € ostali na stagingu a produkčné ceny 27 € a 3 € v produkčných dátach. Analytika GA4 a Consent Mode sa do kandidáta nevrátili.

Animácie odhalenia sa vykonávajú pri vstupe do viewportu a používajú jemný posun a opacity. Pri rýchlom posune je obsah dostupný okamžite. V skrátenom pohybe ostane prvý stav nadpisu a finálne hodnoty. Scroll je natívny. Prechod medzi fázami hero je zdokumentovaný screenshotmi.

## Kontroly

- `npm test` zahŕňa 22 testov CMS schémy, statického HTML, cien, demo guardu, SEO a OAuth. Plný staging build s Node 24 vytvoril jeden album a 132 optimalizovaných variantov. Izolovaný produkčný build použil presné JSON z `origin/main` a podklady bez demo súborov. Vyrobil 124 variantov a administráciu pre `main`.
- Chrome desktop a mobil overili cyklus všetkých slov, CTA, natívny scroll, klávesnicovú galériu, návrat fokusu a prechod po ukončení animácií. Po vypnutí JS zostáva hero čitateľné, fotografie sú pôvodné a cenník, kontakt, tréneri, FAQ a galéria ostávajú dostupné.
- Responzívna kontrola prebehla pri 320, 390, 430, 768, 1024, 1366, 1920, 2560 a 3840 px. Vizuálne boli porovnané celé stránky na desktope a mobile, výrezy sekcií, zlomové šírky a fotografie hero pri rôznych slovách. Snímky výrezov sekcií bez fixnej navigácie sa dajú čítať popri celostránkových snímkach, ktoré zachytávajú skutočnú navigáciu.
- Chrome zaznamenal nula externých požiadaviek pri bežnej návšteve bez kliknutia. Samostatný test kliknutia načítal interaktívnu Google Maps pre adresu A. Mišúta 23, Prievidza. Po skrytí sa iframe odstránil. [Google · správanie navigačných odkazov](https://developers.google.com/maps/documentation/urls/get-started) · [Google · ochrana súkromia](https://policies.google.com/privacy?hl=sk)
- Slovenské CMS kolekcie, formulár vybavenia a výber ceny pre solárium sa overili v izolovanom prehliadači s dátami načítanými do pamäte. Skutočné prihlásenie a zápis používateľom zostávajú na manuálne overenie. Počas testov sa nevykonal žiadny zápis do vzdialeného CMS.

## Screenshoty

Lokálne dôkazy sú v priečinku `.migration/stage04`. Obrázky mapy po kliknutí sú určené na internú QA kontrolu.

| Pohľad | Pôvodná produkcia | Staging pred etapou 04 | Etapa 04 |
| --- | --- | --- | --- |
| Desktop | [Celý web](../stage04/baseline/production-1366-overview.webp) | [Celý web](../stage04/baseline/staging-1366-overview.webp) | [Celý web](../stage04/final/final-1366-overview.webp) |
| Mobil | [Celý web](../stage04/baseline-mobile/production-390-overview.webp) | [Celý web](../stage04/baseline-mobile/staging-390-overview.webp) | [Celý web](../stage04/final/final-390-overview.webp) |
| Hero | [Pôvodný desktop](../stage04/baseline/production-1366-hero.png) | [Statické hero](../stage04/baseline/staging-1366-hero.png) | [Dynamické hero na desktope](../stage04/interaction/hero-1366-3.png) · [Mobil](../stage04/interaction/hero-390-1.png) |
| Cenník | [Mobil](../stage04/baseline/production-390-pricing.png) | [Mobil pred opravou](../stage04/baseline/staging-390-pricing.png) | [Mobil po oprave](../stage04/final/final-390-pricing.png) · [Tablet](../stage04/final/final-768-pricing.png) |
| Nové kompozície | | | [Vybavenie](../stage04/final/final-1366-equipment.png) · [Poukážky](../stage04/final/final-1366-poukazky.png) · [Solárium](../stage04/final/final-1366-solarium.png) · [Kontakt](../stage04/final/final-390-contact.png) |
| Administrácia | | | [Kolekcie](../stage04/cms/cms-collections.png) · [Vybavenie](../stage04/cms/cms-equipment.png) · [Solárium](../stage04/cms/cms-solarium.png) |

## Staging a otvorené úlohy

[Staging web](https://staging.freshfit-sk.pages.dev/) · [Staging CMS](https://staging.freshfit-sk.pages.dev/admin/)

Implementačný commit etapy 04 je `fe5e887`. Nasledujúci dokumentačný commit zaznamenáva túto kontrolu. Produkčný `main` ostáva na `45bbe54`.

Autentické fotografie Hip Thrust a Orloja treba nahrať po dodaní. Dovtedy sú v stagingu dva evidované dočasné zábery z vlastnej galérie Fresh Fit. Pred produkčným buildom nahradiť odkazy, odstrániť dočasné súbory a vyprázdniť inventár. [DEMO_ASSETS.md](DEMO_ASSETS.md)

Vlastník overí prihlásenie a zápis podľa [postupu etapy 03](ETAPA_03_REPORT.md#manuálny-test-po-nasadení-na-staging). Pred uložením má `/admin/config.yml` ukazovať `branch: staging` a stagingový origin. Na kontrolu referencie možno dočasne zmeniť sumu solária na `0,41`, skontrolovať novú hodnotu v sekcii a v cenníku a vrátiť ju na východiskových `0,40`. Posledný produkčný stav a termíny publikovania sa prehodnotia pri samostatnej akceptácii.
