# Fresh Fit · inventár CMS obsahu

## Sekcie a zdrojové súbory

| Oblasť | Zdroj | Čo upravuje obsluha |
| --- | --- | --- |
| Navigácia | `data/sections/navigation.json` | Menovky, cieľové odkazy, ich poradie a CTA. |
| Hero | `data/settings.json`, `data/sections/hero.json` | Nadpis, podnadpis, CTA, fotografie pre desktop a mobil, alt a orez. |
| Fresh Fit v číslach | `data/sections/statistics.json` | Položky, poradie, menovky, hodnoty a viditeľnosť. Prevádzková hodina v hero pochádza z kontaktu. |
| Aktuálne oznamy | `data/oznam.json` | Existujúci oznam, dátum, text, fotografia a viditeľnosť. |
| Fitness pre každého | `data/sections/fitness.json` | Nadpis, úvod, zóny a dostupné fotografie. |
| Výnimočné vybavenie | `data/sections/equipment.json` | Názvy, kategórie, popisy, foto, alt, orez, poradie a viditeľnosť. |
| Skupinové cvičenia a služby | `data/sections/services.json` | Texty, kategórie, fotografie, dostupnosť, poradie a odkazy. |
| Solárium | `data/sections/solarium.json` | Fotografie, popis, prevádzkové informácie, CTA a odkaz na cenník. |
| Cenník | `data/pricing.json`, `data/sections/pricing.json` | Cenové položky, podmienky, kategórie, zvýraznenia, poradie v kategórii a úvod sekcie. |
| Darčekové poukážky | `data/poukazky.json`, `data/sections/vouchers.json` | Varianty, oprávnené skupiny, odkazy na cenové položky, foto, viditeľnosť a CTA. |
| Tréneri | `data/treneri.json`, `data/sections/trainers.json` | Tím, rola, popis, fotografie, kontakt, viditeľnosť a poradie. |
| Galéria | `data/sections/gallery.json`, `data/albums/*.json` | Výber priestorov, úvod galérie, albumy, titulné fotografie, alternatívne texty a popisy. |
| Prvýkrát u nás | `data/sections/first-visit.json` | Nadpis, úvod, viditeľnosť a CTA. |
| FAQ | `data/sections/faq.json` | Otázky, odpovede, poradie, viditeľnosť a voliteľný odkaz na cenu. |
| Kontakt a hodiny | `data/settings.json`, `data/sections/contact.json` | Adresa, telefón, e-mail, hodiny, text a odkaz na mapu z adresy. |
| Footer a sociálne siete | `data/sections/footer.json` | Texty a odkazy vrátane profilov. Odkaz na zásady ochrany údajov je stály. |
| Bežiaci pás | `data/marquee.json` | Pôvodný samostatný komponent, obsah a viditeľnosť. |

`priceId` má odkazovať na stabilné ID z tabuľky. Zmena hodnoty ceny sa prejaví všetkým aktívnym odkazom. Technické šablóny, trasy, animácie a poradie hlavných sekcií sa spravujú v kóde. Mapu web zostavuje z aktuálnej adresy.

## Porovnanie existujúcich cien

Sumy z `origin/main` na `45bbe54` a zo stagingu po klientskom commite `5f9bddc`. Migrácia zachováva hodnoty, názvy, poradie v zdroji, podmienky, odznaky aj príznaky zvýraznenia. Všetkých 14 je aktívnych. Ďalšie položky sa v porovnaných vetvách nenašli.

| ID | Položka | Main | Staging | Existujúce podmienky a označenie |
| --- | --- | ---: | ---: | --- |
| `jednorazovy-vstup` | Jednorazový vstup / skupinové cvičenie | 6 € | 6 € | Zvýraznená položka |
| `jednorazovy-zlavneny` | Študent / Senior | 5 € | 5 € | Jednorazový vstup so zľavou, „Zľava“ |
| `permanentka-5` | 5-vstupová permanentka | 27 € | 27,50 € | 60 dní |
| `permanentka-10` | 10-vstupová permanentka | 45 € | 45 € | 60 dní |
| `permanentka-10-zlavnena` | 10-vstupová študent / senior | 40 € | 40 € | 60 dní, „Zľava“ |
| `permanentka-mesacna` | Mesačná permanentka | 44 € | 44 € | Neobmedzený vstup, 30 dní, zvýraznenie, „BESTSELLER“ |
| `permanentka-mesacna-student` | Mesačná študentská permanentka | 39 € | 39 € | Neobmedzený vstup, 30 dní, „Zľava“ |
| `permanentka-rocna` | Ročná permanentka | 460 € | 460 € | „najvýhodnejšia ponuka“, „Šetríte 68 €“ |
| `skupinove-8` | Skupinové cvičenie 8 vstupov | 44 € | 44 € | 60 dní |
| `vibracna-plosina` | Vibračná plošina | 2 € | 2 € | 10 minút |
| `solarium` | Solárium | 0,40 € | 0,40 € | Za minútu |
| `sebaobrana-vstup` | Sebaobrana | 3 € | 3,50 € | Jednorazový vstup |
| `sebaobrana-8` | Sebaobrana | 24 € | 24 € | 8-vstupová permanentka, „Výhodná“ |
| `uterak` | Zapožičanie uteráka | 1 € | 1 € | Bez ďalšej podmienky v položke |

Prvých osem položiek patrí do „Vstupy a permanentky“. Osem skupinových vstupov má vlastnú kategóriu. Sebaobrana patrí do spoločnej kategórie, solárium, vibračná plošina a uterák do doplnkových služieb. Položka za 6 € zostáva jedna, jej presný rozsah pri skupinových lekciách má potvrdiť vedenie.

## Redakčné otázky

- Poukážka za 39 € má publikum „Študent · ZŤP · senior“, kým cena v cenníku sa volá „Mesačná študentská permanentka“. Poukážka za 40 € uvádza aj ZŤP, cenník uvádza študenta a seniora. Pôvodné texty ostávajú zachované a sumy sa čítajú z cenníka.
- Potvrdiť, či desaťvstupová poukážka za 45 € môže niesť popis „neobmedzený vstup“. Upresniť preukaz študenta, hranicu 63 rokov, podmienky ZŤP, platnosť poukážok, dátum platnosti cenníka a porovnávací základ „Šetríte 68 €“.
- Vedenie potvrdilo výlučnosť Hip Thrust v Prievidzi iba pre daný typ stroja. Orloj je univerzálny stroj na hrudník a ramená. Identitu strojov má potvrdiť aj popis dodanej autentickej fotografie.
- Prevádzkové informácie solária doplniť po potvrdení. Existujúci oznam sa deaktivuje až po schválení náhrady.
