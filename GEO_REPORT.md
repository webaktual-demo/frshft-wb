# Fresh Fit – GEO/AEO a pripravenosť pre AI vyhľadávanie

## Doplnenie etapy 03

Kandidátska verzia poskytuje aktuálny cenník, lokálny kontext, údaje o vybavení, FAQ, galériu a kontakty v prvotnom HTML. Nižšie je historický audit pôvodného správania. Pri Hip Thrust je v dátach iba rozsah potvrdený vlastníkom, jediný stroj daného typu v Prievidzi. FAQ a cenník čerpajú sumy z jedného modelu a nevytvárajú dodatočné hodnotenia. Verejné trasy v produkčnom builde zachovávajú pravidlá vyhľadávacích robotov etapy 02. Stagingové výsledky testov dokazujú dostupnosť obsahu pre klienta bez JS. Overenie reálnej indexácie patrí k vydaniu na produkcii. [ETAPA_03_REPORT.md](ETAPA_03_REPORT.md)

Etapa 02 aktualizuje technický základ. Pripravené opravy canonical, robots, sitemap a JSON-LD sú commitnuté oddelene. Produkčné pravidlá pre vyhľadávacie a tréningové roboty ostávajú podľa vlastníka. Simulované požiadavky s identifikátormi robotov sa zopakovali. Výsledky nasadenia a limity overenia sú v [ETAPA_02_REPORT.md](ETAPA_02_REPORT.md). Generovanie aktuálnych CMS údajov priamo do HTML patrí do etapy 03.

Kontrola: 15. 12. 2026, produkcia https://freshfit.sk a pripravené lokálne SEO
opravy. Ide o technický a obsahový audit pripravenosti, nie záruku indexácie,
citácie alebo poradia v odpovediach. Nevytvárali sa nové sekcie, schémy ani llms.txt.

## 1. Súhrn priorít

1. Najvyššia obsahová prekážka: bez JavaScriptu sa podáva starší cenník, kým CMS
   publikuje iné aktuálne hodnoty. Robot môže citovať nesprávnu cenu.
2. Galéria, tréneri a aktuálny oznam závisia od klientského načítania JSON/API.
3. Zachovať pripravené opravy canonical/sitemap/OG/JSON-LD; produkcia ich ešte nemá.
4. Overiť indexy Google/Bing, skutočné bot IP a lokálne firemné profily v účtoch.
5. Rozšírenie FAQ a stručné faktické odpovede až z údajov schválených klientom.
   llms.txt má nižšiu prioritu než správny, dostupný HTML obsah.

## 2. Roboty – overené pravidlá a účel

Živé aj lokálne robots.txt majú User-agent: * a Allow: /. Pripravená SEO oprava
mení iba sitemap URL na doménu bez www. Nie je osobitný zákaz uvedených robotov.
Produkcia vrátila 200 pre požiadavky na `/` s identifikátormi nižšie.

| Identifikátor | Účel / interpretácia |
| --- | --- |
| Googlebot | Google Search vrátane vstupnej indexácie pre AI Overviews/AI Mode |
| bingbot | Bing index, relevantný pre vyhľadávanie a grounding Copilot |
| OAI-SearchBot | vyhľadávanie ChatGPT Search, odlišné od tréningu |
| ChatGPT-User | návšteva na pokyn používateľa; nie automatický search indexer |
| PerplexityBot | vyhľadávacie prehľadávanie Perplexity |
| Perplexity-User | načítanie pri požiadavke používateľa |
| GPTBot | tréningový crawler, nie podmienka ChatGPT Search |
| Claude-SearchBot | vyhľadávací crawler; kontrola dostupnosti, bez záruky použitia |
| ClaudeBot | odlišná AI/tréningová politika než vyhľadávací crawler |
| DuckDuckBot, Applebot | ďalšie vyhľadávacie ekosystémy |
| Google-Extended | produktový robots token, nie samostatný skutočný crawler |

Odoslanie User-Agent Google-Extended a HTTP 200 je len test serverovej reakcie na
reťazec. Google týmto tokenom riadi následné použitie obsahu pre tréning a grounding
mimo Search; nezastupuje Googlebot a neurčuje zaradenie do Google Search.
Gemini aplikácia a AI Overviews preto nemajú totožnú kontrolu prístupu.
Politika povolenia tréningu sa teraz nemenila a jej schválenie patrí vlastníkovi.

HTTP skúšky používali naše pripojenie, nie overené adresy jednotlivých robotov.
Neoverili Cloudflare WAF/Bot Management pre skutočný bot traffic. Pri problémoch
skontrolovať publikované IP rozsahy a Security Events, nepovoľovať výnimky iba
podľa ľahko sfalšovateľného User-Agent. Dôkazy: `.migration/audit/bot-probe.json`.

## 3. Pripravenosť jednotlivých služieb

| Služba | Čo je pripravené | Čo nemožno potvrdiť |
| --- | --- | --- |
| ChatGPT Search | OAI-SearchBot nie je blokovaný, základné HTML a lokálne údaje dostupné | zaradenie do vyhľadávania, aktuálnosť JS dát a citácie |
| Google AI Overviews | Googlebot má prístup; štandardné SEO a firemná schéma | Google index, snippet eligibility a výber zdroja |
| Google Gemini | verejný obsah dostupný, bez zákazu Google-Extended | konkrétny zdroj odpovede, tréning/grounding a nastavenia vlastníka |
| Perplexity | oba testované identifikátory dostali 200 | reálny index, bot IP prístup a citácia |
| Microsoft Copilot | Bingbot má prístup, finálna doména funkčná | index Bing a konkrétne použitie v odpovediach |

Pre Google AI funkcie netreba špeciálnu „AI schému“. Bežné technické SEO, dostupný
text, konzistentné entity a kvalita informácií ostávajú základom. Výsledky z jedného
testovacieho promptu by neboli spoľahlivým dôkazom stabilnej viditeľnosti.

## 4. Obsah bez JavaScriptu – overené v Chrome

Testované `/` a `/galeria` s javaScriptEnabled:false, bez zásahu do produkcie.

| Oblasť | Výsledok |
| --- | --- |
| Základné služby, kontakt, adresa, hodiny | sú prítomné v počiatočnom HTML |
| Hero | statický text sa líši od aktuálnych CMS nastavení |
| Cenník | stará HTML záloha: jednorazový vstup 5,50 €, aktuálny JSON 6 € |
| Ďalšie ceny | napr. študentský vstup v HTML 4,50 €, JSON 5 €; nejde o nové navrhnuté ceny |
| Tréneri | aktuálne karty načítava JS z /data/treneri.json; sekcia bez dát zostáva skrytá |
| Oznam | aktuálny obsah sa načítava cez JS, prázdny nadpis v úvodnom HTML |
| Galéria | bez JS iba nadpis, popis a „Načítavam albumy…“, bez zoznamu albumov |
| FAQ | otázky/odpovede sú v HTML; rozbaľovanie je interaktívne |
| Číselné animácie | bez JS sa zobrazujú aj počiatočné nuly |

Nejde o úplnú JS závislosť celého webu; základné služby a NAP sú dostupné. Kľúčové
aktuálne obchodné údaje však nie sú spoľahlivo reprezentované v úvodnom HTML.
Google môže JavaScript vykonávať, ale nie každý AI retrieval systém ho vykoná.

Odporúčanie na samostatnú etapu: pri Pages builde predgenerovať aktuálne CMS dáta
do rovnakého existujúceho HTML dizajnu, potom zachovať potrebné interakcie. Jeden
zdroj pravdy pre HTML, JSON-LD a JSON. To nie je teraz implementované, aby sa
nezmenil viditeľný obsah, CMS ani build bez schválenia. Nevytvárať robotom inú
obsahovú verziu než používateľom a negenerovať vymyslené texty.

## 5. Sémantika, nadpisy a interné odkazy

- Dokumenty majú lang=sk, navigáciu, sekcie, footer, textové odkazy a kontaktné tel:/mailto:.
- Na home aj galérii chýba `<main>` landmark.
- V DOM sú dva H1: skrytý legacy fallback „Fresh Fit“ a hlavný nadpis. Nie je to
  automatický SEO zákaz; hlavný hero nadpis však rotuje všeobecnú frázu, nie jasnú
  odpoveď „čo/kde“. Zmenu nadpisu odporúčať až po schválení obsahu.
- Home má 13 H2 a 11 H3 vrátane cookie modálu; časť je dynamická/prázdna alebo
  skrytá. Galéria má dve H1 a žiadne H2 pred načítaním obsahu. Číselný počet sám
  nie je skóre kvality; vhodné je logické členenie a odstránenie prázdnych nadpisov.
- Lokálny audit fragmentov našiel neplatný odkaz z galeria.html na
  `index.html#novinky`; taký cieľový ID v index.html neexistuje.
- Interné odkazy často používajú index.html alebo .html, hoci Pages ich presmeruje
  na čisté URL. Pri budúcej schválenej úprave zjednotiť na `/` a `/galeria` a platné
  fragmenty. Teraz sa odkazy ani navigácia nemenili.
- Odporučiť noscript/prístupné zálohy pre dôležité fakty a galériu bez narušenia
  animácií. Kontrolovať opacity/reveal a lazy načítanie, nie iba prítomnosť v DOM.

## 6. Schema.org a firemná entita

Aktuálna schéma HealthClub je platný LocalBusiness/SportsActivityLocation typ.
ExerciseGym je tiež vhodný typ pre posilňovňu. Nie je potrebné premenovať existujúcu
entitu iba kvôli AEO ani vytvoriť dve duplicitné firmy. Pri spresnení ponechať jedno
stabilné @id a pravdivé údaje; obe voľby negarantujú AI viditeľnosť.

Overené existujúce atribúty: name, description, url, telephone, email, PostalAddress,
geo, openingHoursSpecification a sameAs. Pripravené SEO opravy navyše normalizujú
url, pridávajú stabilné @id a existujúci obrázok. NAP/hodiny sa zhodujú s CMS dátami.

Neoverené externe: presná poloha súradníc, vlastníctvo sociálnych profilov, právny
názov/IČO, Google Business Profile a mimoriadne/sviatočné hodiny. Existujúce údaje
sa nevymýšľali ani neprepisovali. Chýbajúce voliteľné atribúty nie sú automaticky
chyba. hasMap/paymentAccepted/currenciesAccepted alebo dostupné služby dopĺňať
iba podľa potvrdených faktov. Nevkladať aggregateRating/review bez pravých podkladov,
neodvodzovať priceRange ani aktuálny Offer zo zastaraného HTML fallbacku.

FAQPage by musela presne zodpovedať viditeľným FAQ; pre bežné fitness centrum
nesľubovať Google FAQ rich results, ktoré sú obmedzené na vybrané autoritatívne
vládne/zdravotné weby. FAQ text má hodnotu aj bez tejto schémy.

## 7. Lokálna relevancia a budúci obsah

Pozitíva: Fresh Fit, Prievidza, A. Mišúta 23, kontakty, týždenné hodiny, mapa,
popisy služieb a existujúce FAQ sú prítomné. NAP sa má zhodovať s Google Business
Profile, Bing Places a miestnymi katalógmi; externé účty sa neoverovali.

Po schválení klientom odporučiť stručné odpovede na skutočné otázky:
- Kde presne je vstup, ako sa dostať k centru a aké sú overené možnosti parkovania?
- Čo potrebuje návštevník pri prvej návšteve a ako prebieha vstup?
- Aké sú aktuálne možnosti vstupov/permanentiek, ich platnosť a podmienky?
- Aké sú konkrétne podmienky MultiSport, študentských a seniorských vstupov?
- Ako kontaktovať trénera, overiť termín lekcie alebo kúpiť poukážku?
- Aké sú aktuálne sviatočné hodiny, dostupnosť služieb a potvrdená bezbariérovosť?

Existujúci web už obsahuje FAQ o začiatočníkoch, sprchách, parkovaní, výbave,
MultiSport a lekciách. Najprv ich overiť a rozšíriť konkrétne chýbajúce fakty,
nevytvárať duplicity ani lokálne doorway stránky. Fotografie a autorské informácie
pridávať len s oprávnením. Tvrdenia o prvenstve, spokojnosti, účinkoch a číselné
štatistiky potrebujú podklady; audit nepotvrdzuje ich vecnú správnosť.

## 8. llms.txt

Súbor sa v projekte nenašiel a nebol pridaný. Je to voliteľný experimentálny formát,
nie povinný štandard robotov, náhrada robots/sitemap ani záruka odpovedí. Google
uvádza, že pre jeho AI Search netreba špeciálne AI textové súbory. Potenciálny
prínos: malý udržiavaný rozcestník finálnych URL a overených základných faktov pre
nástroje, ktoré ho podporujú. Riziko: ďalšia zastaraná kópia cien/hodín. Prioritou
je aktuálny HTML obsah; až potom prípadný generovaný experiment bez nových tvrdení.

## 9. Manuálne kontroly a meranie výsledku

- Search Console: správna doména, sitemap, indexácia/canonical, URL Inspection
  a renderované HTML, výsledky a prípadné AI/Search nastavenia.
- Bing Webmaster Tools: index, sitemap, crawl a URL inspection; Bing Places NAP.
- Cloudflare Security Events: overené bot IP, challenge/block/rate limit a
  pravidlá AI crawlers. Nič sa nemenilo; netreba nového Workera.
- Google Business Profile: vlastník, kategória, adresa/pin, telefón, otváracie
  a mimoriadne hodiny; recenzie len skutočné, bez generovania alebo dopĺňania hodnotení.
- Po opravách viesť datovaný súbor prirodzených lokálnych otázok a sledovať správnosť
  faktov/citovaných URL v jednotlivých službách. Výsledky závisia od času, polohy,
  personalizácie a indexu; nesľubovať skóre alebo prvé miesto.
- Pri technickej kontrole použiť indexáciu a dostupné agregované výsledky v Search Console a Bing Webmaster Tools. Citácie a správnosť odpovedí overovať datovanou vzorkou prirodzených dopytov.

Vedenie potvrdilo presný údaj „Hip Thrust je jediný stroj daného typu v Prievidzi“. V etape 02 je evidovaný v dokumentácii. Zahrnutie do viditeľného obsahu a finálne spojenie s fotografiou patria do etapy 05.

## Zdroje

- https://developers.openai.com/api/docs/bots
- https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- https://developers.google.com/crawling/docs/google-extended
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://learn.microsoft.com/en-us/microsoft-365-copilot/manage-public-web-access
- https://schema.org/HealthClub
- https://schema.org/ExerciseGym
- https://developers.google.com/search/blog/2023/08/howto-faq-changes
