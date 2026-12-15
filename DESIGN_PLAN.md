# Fresh Fit · vizuálny smer a štruktúra

Zelená Fresh Fit, čierna, súčasné logo a reálne zábery priestorov sú základ. Využiť lokálne fonty Poppins pre titulky a Inter pre čitateľné texty. Zmenšiť počet veľkostí, rezov a kontrastných štýlov v jednej sekcii. Titulky a medzery škálovať plynulo, bežné odstavce držať približne na 55–70 znakoch na riadok. Zelená môže zvýrazniť CTA, cenu a interaktívny stav. Na svetlom podklade použiť existujúci tmavší akcent, na tmavom overiť kontrast voči fotke aj prechodu.

Navrhovaný tón je vecný a v slovenčine s vykaním. Cenu, platnosť a podmienky uvádzať spolu. Odlišovať názov služby od motivačného titulku. Prvky, ktoré sa opakujú, dostanú rovnaký vzhľad a správanie. Ide najmä o CTA, odkazy, karty vybavenia a trénerov, cenové riadky, odznaky, FAQ a galériu.

## Poradie a obsah sekcií

Vedenie spresnilo, že základom ostáva existujúci Fresh Fit. Hero si zachová pôvodnú fotografiu `images/priestory/5.webp`, mobilný výrez `5-m.webp`, prekrytie, kompozíciu, CTA a štatistiky. Úprava hero v etape 03 sa týka stručného textu a jeho správy cez CMS. Poradie nižšie je pracovný návrh na doladenie existujúcich sekcií.

Pre etapu 04 navrhnúť individuálne vyzerajúce sekcie s vlastnými pozadiami, jemnou textúrou a gradientmi. Tmavé, svetlé a zelené celky majú podporiť čitateľnosť a charakter značky. Typografiu a autentické fotografie usporiadať podľa sekcie. Jemný parallax, postupný nástup kariet a nadpisov, počítadlá a mikrointerakcie pridávať postupne po zmeraní výkonu. Používať najmä transformácie a priehľadnosť, rešpektovať `prefers-reduced-motion` a prirodzené rolovanie stránky. Stabilný obsah musí byť použiteľný aj na slabšom mobile, bez JS, dotykom a klávesnicou. Porovnať pri 320 až 3840 px, vrátane čitateľnosti, kontrastu, posunu rozloženia, SEO a GEO.

| Poradie | Sekcia | Úloha a obsah |
| ---: | --- | --- |
| 1 | Navigácia a hero | Jedno hlavné H1, krátke uvedenie fitness centra v Prievidzi, CTA na cenník a kontakt. Fotka z reálneho priestoru a najviac tri potvrdené štatistiky. |
| 2 | Oznam | Voliteľná stručná správa s dátumom, foto alebo odkazom. Udržať samostatne od stálej ponuky. Skryť celý blok aj navigačný odkaz, ak oznam nie je aktívny. |
| 3 | Vybavenie | Hlavná sekcia s číslami 100+ stanovíšť a jednoručkami po 1 kg až do 70 kg. Samostatné časti Silová zóna, Klasická posilňovňa a kardio, Špecializované stroje. |
| 4 | Tréningové služby | Presunúť skupinové cvičenia, osobné tréningy a sebaobranu sem. Silová zóna predstaví vybavenie, služby vysvetlia, ako a s kým sa dá trénovať. |
| 5 | Solárium | Stála sekcia z existujúcich záberov. Stručný popis, potvrdené praktické informácie, cena cez `priceId: solarium` a odkaz na cenník. |
| 6 | Cenník | Štyri skupiny v logickom poradí. Vstupy a permanentky, Skupinové cvičenia, Sebaobrana, Doplnkové služby. Platnosť a zľavy pri cenách, jasná jednotka a zachované odznaky. Na mobiloch vertikálne karty alebo riadky so zalamovaním. |
| 7 | Darčekové poukážky | Rozlíšiť varianty a podmienky. Odkaz na kontakt, ceny cez potvrdené cenové referencie. |
| 8 | Doplnkové služby | Regenerácia, vibračná plošina a suplementy. Úplná cena ostáva v cenníku a prípadná zmienka číta ten istý záznam. |
| 9 | MultiSport | Samostatný kompaktný blok so súčasným logom a overenou podmienkou využitia. |
| 10 | Priestory a galéria | Výber autentických fotiek s odkazom na existujúcu galériu. Galéria má dostupné náhľady a albumy priamo v HTML. |
| 11 | Tréneri | Karty s fotografiou, rolou a existujúcim kontaktom. Výber trénera nenahrádza zrozumiteľný popis služieb v sekcii 4. |
| 12 | FAQ | Otázky nad reálnymi potrebami návštevníkov. Ceny z cenníka a kontakty zo spoločného modelu. Použiť prístupne ovládateľné rozbalenie s odpoveďou v HTML. |
| 13 | Kontakt a pätička | Adresa, telefón, e-mail, hodiny, odkaz na navigáciu a sociálne siete. Súčasnú veľkú sociálnu sekciu možno zmenšiť a premiestniť sem. Odkaz na zásady ochrany údajov v pätičke. |

Existujúci blok „Prečo my“ zlúčiť s vybavením, hero a jednou krátkou vetou o atmosfére. Zachovať užitočné informácie, obmedziť opakovanie rovnakých štatistík v hero, marquee a sekcii „Prečo my“. V navigácii ponechať približne päť kľúčových cieľov. Vybavenie, služby, cenník, galéria a kontakt. Kontextové odkazy dovedú k oznamom a soláriu. Text CTA navrhovaný na schválenie je „Pozrite si cenník“ a „Ako sa k nám dostať“. H1 námet „Fitness centrum v Prievidzi“ a podnadpis „Viac ako 100 stanovíšť na cvičenie. Pre začiatočníkov aj pokročilých.“ sú pracovné redakčné návrhy.

### Kam patrí dlhý text

- **Silová zóna** pokryje plnohodnotnú silovú zónu, silové klietky, lavičky, vzpieračské platformy a voľné váhy. Vysvetlí možnosti silového trojboja, vzpierania a funkčného silového tréningu. Sem patrí aj rozsah jednoručiek.
- **Klasická posilňovňa a kardio** pokryje kladkové systémy, posilňovacie stroje, bežecké pásy a veslárske trenažéry.
- **Špecializované stroje** pomenujú Hip Thrust a Orloj, univerzálny stroj na hrudník a ramená. Vedenie potvrdilo údaj „Hip Thrust je jediný stroj daného typu v Prievidzi“. Finálne znenie a fotografia patria do etapy 05.
- **Prvá návšteva a vybavenie** spoja vhodnosť pre začiatočníkov aj pokročilých, priateľskú atmosféru, čistotu a plne funkčné stroje. Prevádzkové tvrdenie o stave strojov priebežne overovať.

## Fotografie a príprava médií

| Použitie | Existujúci materiál | Čo preveriť alebo doplniť |
| --- | --- | --- |
| Hero a priestory | Pôvodný hero `images/priestory/5.webp`, mobilný variant `5-m.webp`, ďalšie autentické zábery priestorov | Použiť pôvodné pozadie hero. Potvrdiť autorstvo, vhodné výrezy ďalších fotiek a čitateľnosť textu cez prekrytie. |
| Silová zóna | Existujúce priestory a fotky `images/gallery/` | Označiť, ktorý záber ukazuje klietky, lavičky, platformy a jednoručky. Ak vhodný záber chýba, urobiť fotku na prevádzke. |
| Kladky, kardio a špeciálne stroje | Inventár fotiek priestorov na pretriedenie | Potrebné sú identifikované zábery na kladky a kardio a samostatné fotky Hip Thrust a Orloja, pokiaľ chýbajú. Obsluha potvrdí identitu stroja a popis. |
| Solárium | `images/solarium/sol-off.webp` a `sol-green.webp`, obe 5792 × 4344. `images/gallery/oznam-solarium.webp` 1100 × 825, približne 52 KiB | Zvoliť hlavný záber a prípadne doplnkový stav. Veľké originály majú asi 945 a 1508 KiB, preto plánovať responzívne varianty a zachovať originály. Overiť, že fotografia zodpovedá dnešnému zariadeniu. |
| Tréneri a galéria | Existujúce portréty v `images/gallery/`, 10 fotiek v albume | Potvrdiť popisky, aktuálnosť, súhlasy a rozpoznateľnosť. Fotky duplikované medzi úvodom a galériou použiť účelne. |
| Poukážky a OG | Súbory `poukazka-36.webp`, `poukazka-38.webp`, `poukazka-41.webp` a `og-image.jpg` 1200 × 630 | Overiť obsah obrázkov pred použitím, najmä sumy. OG obrázok ponechať, pokiaľ zodpovedá prevádzke. |

Nepoužiť generické AI fotografie strojov. Fotky zvoliť podľa faktov, ktoré ukazujú. Zabezpečiť alt pre informatívne zábery a prázdny alt pre dekoráciu. Pri galérii uchovať autorské popisky. Zachovať existujúce Sharp varianty a rozšíriť iba pri doloženej potrebe. V HTML uviesť rozmery, `srcset` a `sizes`. Prípadný hero obrázok načítať včas, obrázky pod prvým záberom lazy. Bez JS musia viesť náhľady galérie na skutočné obrázky.

## Responzívne a prístupné správanie

Na šírke 320 px musí ísť navigácia otvoriť a zavrieť klávesnicou aj dotykom, bez horizontálneho presahu. Rozdelený cenník má čitateľné sumy a poznámky. Pri tabulátorovej navigácii zreteľný fokus, Escape zatvorí prekrytie, fokus sa vráti na ovládací prvok. Pri 768–1024 px prepnúť mriežku podľa obsahu. Na 1920–3840 px môže pozadie pokryť šírku, čitateľná oblasť a fotografie majú limit zodpovedajúci kompozícii a rozlíšeniu. Nové obsahové sekcie musia mať zodpovedajúcu editáciu v CMS.

Hero a štatistiky zobrazia čitateľné hodnoty bez JS. Animovať len doplnkové správanie, prípadný reveal pridať po úspešnej inicializácii. Pri `prefers-reduced-motion` vypnúť rotáciu, posúvanie, animované počítadlá a pohyb na pozadí. Vizuálny návrh na stagingu schváliť v mobilnom a desktopovom zobrazení pred rozšírením na zvyšok sekcií.
