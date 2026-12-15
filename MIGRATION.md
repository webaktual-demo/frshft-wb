# MIGRATION – FreshFit.sk, etapa 1

Stav: migracne commity bbbfca6 a 125d24b boli uspesne pushnute na GitHub main bez force pushu. GitHub autentifikacia aj klientsky Write pristup su overene. Cloudflare Pages a DNS sa zatial nenastavovali.

## Záloha a zjednotenie

- `.migration/original.zip`: všetkých 153 pôvodných súborov vrátane oboch verzií. ZIP integrity overená; SHA-256 `98298c124ffe4855b66b124cdbbf7e01248ca5846c0bd4d7a1a2e9d908f669f1`.
- `.migration/comparison.json`: porovnanie hashov. Koreň 77 súborov, vnorená verzia 76. Žiadny súbor iba vo vnorenej verzii; päť rozdielnych súborov.
- Základ je koreňová verzia: zachovaný dlhší hero podnadpis, štyri aktuálne poukážky 39/40/44/45 €, zvýraznenie prvého vstupu a odznak úspory 68 €. Staršie varianty zostali v zálohe.
- Zo staršej verzie prevzatý princíp čiarky/bodky pri cenách, doplnená validácia. Žiadne úpravy dizajnových CSS, fotografií, animácií ani SEO metadát.
- Odstránené duplicitné vnorenie, netlify.toml, netlify/functions a vercel.json. Záloha je ignorovaná a build ju nikdy nepublikuje.

## Implementácia

`npm ci`, `npm test`, `npm run build`, `npm run dev`. Node 24. Build publikuje iba povolené statické súbory do `dist`; zdrojové funkcie, zálohy, testy a secrets sa nekopírujú.

Cenník používa string widget s regexom `^[0-9]+([.,][0-9]{1,2})?$`. Povolené: 5, 5,50, 5.50, 0. Odmietnuté: záporné ceny, meny, tri desatinné miesta a nečíselné hodnoty. Existujúce čísla JSON sú kompatibilné. Frontend akceptuje oba oddeľovače a formátuje čiarku a euro; build odmietne chybný cenník.

Každý build prečíta všetky JSON v `data/albums`, zoradí ich zostupne podľa dátumu a vytvorí `/api/albums.json`. Pages rewrite zachová endpoint `/api/albums`. Nie je potrebné runtime čítanie disku ani platená služba. Nový album z CMS sa zobrazí po úspešnom automatickom builde (nie okamžite pri uložení). Neúspešný build ponechá predchádzajúce nasadenie.

Sharp pri builde generuje WebP varianty 640/720/960/1280 px s kvalitou 80, orientáciou EXIF a bez zväčšovania. Originály zostávajú zachované; existujúce image fallbacky a lazy loading zostávajú. Externé URL sa neoptimalizujú. Žiadne Image CDN ani Cloudflare platené Image Transformations. Kontrola limitu 25 MiB na súbor je súčasťou buildu.

OAuth: `/auth` a `/callback` sú Pages Functions. Protokol popup handshake vychádza z Decap externých OAuth klientov; vlastná implementácia dopĺňa overenie HMAC podpísaného náhodného state s 10-minútovou platnosťou a host-only HttpOnly/Secure/SameSite=Lax cookie. Origin je presný `OAUTH_ORIGIN`; žiadne wildcard preview domény. Odovzdanie tokenu overuje origin aj window.opener a používa presný targetOrigin. Odpovede sú no-store a callback má CSP s nonce. Token ani secret sa nelogujú. Token žije v prehliadači podľa štandardného GitHub backendu Decap; prístup do repozitára určujú oprávnenia účtu GitHub. Odhlásiť CMS na zdieľanom počítači.

## Etapa 2 ? potvrden? konfigur?cia a stav

Repozit?r `https://github.com/webaktual-demo/frshft-wb`, existuj?ca produk?n? vetva `main`, overen? v?chodiskov? commit `e08974e3f7766823fdb6aa2025cdd3c3ee0b48d0` (12.12.2026). Cel?ch 153 vzdialen?ch s?borov porovnan?ch s p?vodnou z?lohou: ?iadne obsahov? rozdiely po normaliz?cii CRLF/LF. ?iadne nov?ie klientsk? ?pravy sa neprepisuj?. Migra?n? commit je pripraven? v lok?lnom klone `.migration/remote` nad p?vodnou hist?riou, bez force pushu.

V prostred? nie je pou?ite?n? GitHub prihl?senie pre z?pis. Opr?vnenie pou??vate?a `freshfitprievidza` preto nemo?no pravdivo potvrdi? cez autentifikovan? API; mus? sa skontrolova? ni??ie. Samotn? znalos? emailu Cloudflare neopr?v?uje pr?stup do jeho ??tu. Extern? ??ty, vidite?nos? repozit?ra a DNS sa nemenili.

### Presn? hodnoty Cloudflare Pages

Prihl?si? sa existuj?cim ??tom `webaktual.demo@gmail.com`. Workers & Pages ? Create application ? Pages ? Import an existing Git repository. Vybra? GitHub `webaktual-demo/frshft-wb`; integr?cii Cloudflare Workers and Pages povoli? tento repozit?r.

| Pole | Hodnota |
| --- | --- |
| Project name | `freshfit-sk` |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | `npm test && npm run build` |
| Build output directory | `dist` |
| Root directory | necha? pr?zdne (kore? repozit?ra `/`) |
| Node.js version | `24` cez `NODE_VERSION` |
| Production URL Cloudflare | `https://freshfit-sk.pages.dev` |
| Staging URL, stabiln? branch alias | `https://staging.freshfit-sk.pages.dev` |
| Bud?ca produk?n? dom?na | `https://freshfit.sk` |

N?zov projektu je konkr?tny n?vrh, dostupnos? Pages hostname zatia? neoveren? v ??te. Ak Cloudflare pridel? in? hostname, treba s??asne zmeni? staging CMS_ORIGIN, OAUTH_ORIGIN a staging OAuth Homepage/callback. Nepou??va? n?hodn? hash URL nasadenia na prihl?senie.

Settings ? Variables and Secrets nastavi? SAMOSTATNE pre Production a Preview:

| Premenn? | Production | Preview |
| --- | --- | --- |
| `NODE_VERSION` | `24` | `24` |
| `CMS_ORIGIN` (build) | `https://freshfit.sk` | `https://staging.freshfit-sk.pages.dev` |
| `CMS_BRANCH` (build) | `main` | `staging` |
| `OAUTH_ORIGIN` (runtime) | `https://freshfit.sk` | `https://staging.freshfit-sk.pages.dev` |
| `GITHUB_CLIENT_ID` | ID produk?nej OAuth app | ID staging OAuth app |
| `GITHUB_CLIENT_SECRET` (Secret) | secret produk?nej app | secret staging app |

ID nie je tajomstvo, ale nesmie obsahova? Secret. Client Secret zad?va? v?hradne ako ?ifrovan? Secret v Cloudflare. ?iadny token ani secret nepatr? do GitHub, CMS JSON, .env v repozit?ri alebo chatu. V?stup buildu odvodzuje base_url, site_domain a CMS vetvu z CMS_ORIGIN/CMS_BRANCH; zdrojov? config zost?va produk?n?. Staging dost?va robots Disallow a noindex. Runtime OAUTH_ORIGIN mus? by? toto?n? s CMS_ORIGIN.

Settings ? Builds & deployments ? Branch control: Production `main`; Preview len `staging`. Automatick? production buildy povolen?. Zmeny build premenn?ch vy?aduj? nov? build. Nepou?i? Direct Upload projekt, preto?e cie? je Git integr?cia.

### GitHub OAuth ? dve aplik?cie, ?iadne nov? pou??vate?sk? ??ty

GitHub prihl?sen? ako vlastn?k/spr?vca ? Settings ? Developer settings ? OAuth Apps ? New OAuth App. Pr?padne vytvori? aplik?cie vo vlastn?ctve organiz?cie. Toto s? aplik?cie v existuj?com ??te, nie nov? klientsk? ??ty.

| Pole | Produkcia | Staging |
| --- | --- | --- |
| Application name | `FreshFit CMS Production` | `FreshFit CMS Staging` |
| Homepage URL | `https://freshfit.sk` | `https://staging.freshfit-sk.pages.dev` |
| Authorization callback URL | `https://freshfit.sk/callback` | `https://staging.freshfit-sk.pages.dev/callback` |
| Application description | `Administr?cia FreshFit.sk cez Decap CMS` | `Testovacia administr?cia FreshFit.sk` |
| Enable Device Flow | vypnut? | vypnut? |

V ka?dej aplik?cii Generate a new client secret; ID a secret vlo?i? do spr?vneho Cloudflare prostredia pod?a tabu?ky. Jedna OAuth App nem? pokr?va? oba hosty. Scope `repo` je explicitne nastaven? v CMS aj serverovom authorize requeste a podporuje bud?ci private repo. Scope sa nenastavuje pol??kom vo formul?ri OAuth aplik?cie. `public_repo` nesta?? pre private. Scope ned?va pou??vate?ovi viac pr?v, ne? u? m? v repozit?ri; z?rove? OAuth repo scope nie je obmedzen? len na tento jeden repo.

Po bud?com prepnut? na Private (teraz nevykon?va?) overi? GitHub App in?tal?ciu Cloudflare na tomto repozit?ri, schv?lenie OAuth aplik?ci? organiz?ciou/SSO a Write pr?stup klienta; znovu prihl?si? CMS. Netreba zmeni? backend ani scope. Priame publikovanie potrebuje povolen? z?pis na pr?slu?n? vetvu; pravidlo vy?aduj?ce PR/review by ho blokovalo.

### Manu?lne kroky v porad?

1. Dokon?i? autentifikovan? push migra?n?ho commitu na `main` pod?a aktu?lneho reportu. Bez force pushu; pred pushom znova fetch/porovnanie. Ak sa objav? nov? commit, najprv integrova? jeho zmeny.
2. GitHub ? repozit?r ? Settings ? Collaborators (organiz?cia: Collaborators and teams / Manage access). Skontrolova? `freshfitprievidza`, rola `Write` alebo vy??ia; ak ch?ba, pozva? existuj?ci ??et a necha? klienta prija? pozv?nku. Pre osobn? repo m??e by? rola ozna?en? Collaborator. Skontrolova? pravidl? vetiev `main` a `staging` pre priame CMS commity. Neme?te vidite?nos?.
3. GitHub ? Code ? prep?na? vetiev ? View all branches ? New branch: `staging`, source `main` a? po migra?nom commite. T?m sa testuje aktu?lna migr?cia. Vetva sa teraz nevytv?rala na dia?ku.
4. V Cloudflare vytvori? Git-integrated Pages projekt pod?a tabu?ky. Prv? nasadenie m??e prebehn?? bez OAuth secrets; web funguje, login bezpe?ne vracia 503 do doplnenia secrets. Ak sa d?, pred prv?m Save and Deploy zada? build premenn?.
5. Vytvori? obe OAuth aplik?cie, ulo?i? ich secrets a ostatn? premenn? do Production/Preview. Settings branch control nastavi? na `staging`. Spusti?/retry production a staging build. Ak staging e?te nem? deployment, GitHub ? staging ? existuj?ci s?bor upravi? a vr?ti? alebo posla? pr?zdny commit; nikdy nemeni? klientsky obsah len kv?li triggeru. Lok?lne mo?no pou?i? `git commit --allow-empty -m "Trigger staging deployment"` na staging a n?sledn? push.
6. Otvori? `https://staging.freshfit-sk.pages.dev/admin/`. Nepou?i? hash preview URL. Cloudflare Access nem? vy?adova? ?lenstvo klienta v Cloudflare ??te; pre staging m??e zosta? ?tandardn? verejn? preview pr?stup alebo samostatn? Access politika, ktor? prep???a klienta aj OAuth callback. Na produk?n? CMS sa klient prihlasuje v?hradne GitHubom.
7. Spusti? akcepta?n? scen?r ni??ie. Staging pou??va iba vetvu staging; ni? z neho automaticky nemergova? do main. Ak staging test prejde, overi? production build na `https://freshfit-sk.pages.dev` (web). Produk?n? OAuth na freshfit.sk je mo?n? re?lne potvrdi? a? po samostatne schv?lenom pripojen? dom?ny/DNS.
8. DNS v tejto etape nemeni?. K?m freshfit.sk nesmeruje na Pages, nie je mo?n? vyhl?si? cie? ?produk?n? web a administr?cia freshfit.sk/admin? za dokon?en?. Pred ?al?ou etapou exportova? DNS z Websupport (vr?tane MX/TXT/SPF/DKIM/DMARC), overi? aktu?lne nameservery a napl?nova? presun. Pre apex Pages vy?aduje Cloudflare nameservery; registr?tor m??e zosta? Websupport. Konkr?tne pridelen? nameservery mo?no ur?i? a? po pridan? z?ny do ??tu. Neuv?dza? vymyslen? DNS hodnoty.

### Re?lny klientsk? akcepta?n? test

1. ?ist? profil/inkognito; klient `freshfitprievidza` otvor? staging `/admin/`, klikne Login with GitHub, autorizuje `FreshFit CMS Staging`. Overi? n?vrat do CMS, ?iadne po?iadavky na Cloudflare ??et a spr?vny n?zov GitHub ??tu. Overi? aj Cancel a n?sledn? nov? login.
2. Zaznamena? presn? p?vodn? cenu a commit SHA vetvy staging. Cenn?k ? Permanentky ? prv? pl?n ? nastavi? `5,50`. Publish/Save. Overi? nov? GitHub commit autora freshfitprievidza na staging, main SHA sa nesmie zmeni?.
3. Cloudflare Preview deployment mus? obsahova? toto SHA a skon?i? Success. Po na??tan? staging webu sa mus? zobrazi? `5,50 ?`, bez NaN. Overi? aj `5.50`, cel? `5`; `-1`, `5,555`, `abc` a pr?zdny povinn? ?daj mus? CMS odmietnu?. Neplatn? ?daje nepublikova?.
4. Cez CMS obnovi? p?vodn? hodnotu, op?? publikova?, po?ka? na nov? ?spe?n? deployment a overi? obnoven? web aj diff d?t. Nemaza? hist?riu a nerevertova? s??asn? cudzie zmeny.
5. Overi? vidite?nos? a edit?ciu v?etk?ch kolekci?: Nastavenia webu (hlavn? nastavenia/hodiny a oznam), Cenn?k, Dar?ekov? pouk??ky, Tr?neri, Be?iaci p?s (oba zoznamy), Gal?ria ? Albumy. Na staging pre ka?d? ulo?i? mal? zmenu a obnovi? p?vodn? hodnotu. Zachova? v?etky polo?ky. Uploadn?? testovaciu fotografiu, vytvori? album `Migr?cia test`, publikova? a overi? `/api/albums` a gal?riu bez ru?nej ?pravy indexu. Potom testovac? album a nepou??van? upload odstr?ni? cez CMS a znova overi? deployment.
6. Logout, op?tovn? login, sk??ka in?ho ??tu bez Write pr?stupu: nesmie publikova?. Neposiela? tokeny/screenshoty secrets do reportu.
7. Po neskor?om DNS schv?len? zopakova? cenu/obnovu na produk?nom `/admin/` s produk?nou OAuth aplik?ciou a vetvou main v dohodnutom ?ase. ?spech stagingu s?m o sebe nepotvrdzuje produk?n? DNS, TLS ani OAuth.

### Bezpe?nos? commitu

Commit sa pripravuje v?hradne z povolen?ch zdrojov?ch s?borov, nie pomocou kop?rovania celej pracovnej zlo?ky. Vyl??en? `.migration/`, z?lohy ZIP, `.dev.vars`/`.env` (v?nimka len pr?zdna .dev.vars.example), `.wrangler/`, node_modules, dist, agent nastavenia a k???e. Existuj?ce verejn? kontaktn? ?daje webu sa zachov?vaj?. Secret scan mus? kontrolova? cel? index commitu; samotn? gitignore neodstra?uje u? sledovan? s?bory. OAuth testy pou??vaj? iba zjavn? testovacie hodnoty.

Rollback: p?vodn? stav a Git hist?ria zost?vaj? zachovan?. Obnova obsahu revert commitom bez resetu/force pushu; Pages umo??uje n?vrat na predch?dzaj?ci deployment. DNS rollback nie je teraz vykon?van? ani overen?, ke??e p?vodn? Netlify ??et nie je dostupn?.

## Zdroje

- https://decapcms.org/docs/external-oauth-clients/
- https://github.com/i40west/netlify-cms-cloudflare-pages (referencia protokolu, nie runtime závislosť; jej chýbajúca kontrola state nebola prevzatá)
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/functions/wrangler-configuration/
- https://developers.cloudflare.com/pages/get-started/git-integration/

## Výsledky lokálneho overenia

- Záloha ZIP: integrita bez chýb. 46 pôvodných obrázkov/fontov/vendor súborov/CSS/SEO súborov porovnaných bajt po bajte s pôvodnou koreňovou verziou, bez zmien.
- `npm test`: 6 úspešných testov. Všetky CMS kolekcie a vnorené polia zodpovedajú JSON; ceny akceptujú čiarku/bodku a odmietajú neplatné hodnoty. OAuth pokrýva úspešnú simulovanú výmenu, chýbajúci/nesprávny/sfalšovaný state, nepovolený origin/provider, chýbajúcu konfiguráciu, odmietnutie používateľom a chybu výmeny tokenu. Popup handshake testuje odmietnutie cudzieho originu.
- `npm run build`: Sharp 0.35.6, 124 variantov obrázkov. Dočasný nový album bol automaticky zahrnutý bez editácie zoznamu a zoradený ako prvý; testovací súbor odstránený a výstup obnovený.
- YAML parsovanie prešlo, všetky odkazy na obrázky v CMS JSON existujú. Nastavenia, cenník, poukážky, tréneri, oznam, marquee a albumy zachované.
- Cloudflare Wrangler 4.173.1: úspešná kompilácia Functions, redirect a header pravidiel. HTTP testy: `/api/albums` 200; OAuth bez secrets 503; neexistujúca stránka 404; záloha a zdroj OAuth nie sú verejne prístupné (404).
- Chrome/Playwright: `/`, `/galeria`, `/ochrana-udajov`, `/admin/` na 390 a 1440 px, bez horizontálneho pretečenia, bez JS chýb a lokálnych HTTP chýb v dokončenom builde. CMS tlačidlo Login with GitHub prítomné. Výsledok `.migration/browser-report.json`, screenshoty `.migration/screenshots/`. Opakovanie: po `npm run build` spustiť `npm run dev`, potom `node scripts/qa-browser.mjs` (skript používa lokálny Chrome na štandardnej Windows ceste).
- Pôvodný unpkg skript sa v teste nenačítal; rovnaká verzia Decap 3.3.3 je preto vendorizovaná v `vendor/decap-cms-3.3.3.js`, načítaná lokálne. Pribalené licenčné komentáre zostávajú v súbore.
- `npm audit`: 0 zraniteľností po aktualizácii Wrangler/Sharp. Lockfile pribalený.

Limity overenia: neprebehol skutočný GitHub OAuth login, zápis cez CMS, Cloudflare Git build ani DNS/HTTPS na novej doméne, pretože by vyžadovali externú konfiguráciu mimo povoleného rozsahu. Test prehliadača je smoke test; nepredstavuje úplný audit všetkých animácií a dotykových gest. Výsledok je pripravený na konfiguráciu a akceptačné testy stagingu v etape 2, nie na bezpodmienečné produkčné nasadenie.


## Overenie etapy 2 (2026-12-15)

- `main`/HEAD na GitHub overen? na e08974e; ?iadny vecn? rozdiel vo?i kompletnej p?vodnej z?lohe, iba CRLF/LF. Pripraven? migr?cia nemen? aktu?lne d?tov? JSON.
- Staging build ?spe?n?; generovan? config overen? na branch staging, origin https://staging.freshfit-sk.pages.dev a scope repo. Produk?n? build pou??va predvolen? main/freshfit.sk.
- Kontrola indexu: 88 povolen?ch zdrojov?ch s?borov; 0 detekovan?ch credential vzorov, ?iadne z?lohy/dist/node_modules/lok?lne konfigur?cie. Verejn? kontaktn? ?daje existuj?ceho webu zachovan?.
- Read-only GitHub credential test: ?iadne pou?ite?n? prihl?senie; klientsk? Write pr?va zatia? nepotvrden?. Manu?lne overenie je povinn? pred klientsk?m testom.
- Wrangler whoami: existuj?ci ??et je outagelab@gmail.com, nie potvrden? webaktual.demo@gmail.com. Do nespr?vneho ??tu sa ni? nenasadzuje; treba sa prihl?si? do spr?vneho ??tu v prehliada?i/CLI. OAuth aplik?cie, secrets a Pages projekt neboli v cie?ovom ??te vytvoren?.
- DNS a vidite?nos? repozit?ra nezmenen?. Skuto?n? klientsk? prihl?senie, CMS publikovanie a automatick? cloud build ost?vaj? neoveren? do dokon?enia manu?lnej konfigur?cie.


### V?sledok commitu a pushu

Implementa?n? commit `bbbfca6` vznikol nad overenou vzdialenou main `e08974e`; n?sledn? be?n? `git push origin main` bol odmietnut?, preto?e Git nem? meno/prihl?senie a interakt?vne prihlasovanie bolo vypnut?. Vzdialen? repozit?r sa t?mto pokusom nezmenil. Migra?n? klon je `C:/Users/gebrl/Desktop/frshft-wb-main/.migration/remote`. Obsahuje iba zdrojov? s?bory a p?vodn? Git hist?riu; jeho umiestnenie pod .migration neznamen?, ?e sa z?lohy odosielaj?.

Manu?lne prihl?senie existuj?cim GitHub ??tom s Write pr?stupom (lok?lny PowerShell, nie heslo/token do chatu):

```powershell
git credential-manager github login
git -C C:/Users/gebrl/Desktop/frshft-wb-main/.migration/remote fetch origin main
git -C C:/Users/gebrl/Desktop/frshft-wb-main/.migration/remote log --oneline HEAD..origin/main
```

Ak posledn? pr?kaz vyp??e nov? vzdialen? commity, najprv ich porovna? a integrova?; inak:

```powershell
git -C C:/Users/gebrl/Desktop/frshft-wb-main/.migration/remote push origin main
```

Push nepou??va force a pr?padn? s?be?n? aktualiz?ciu bezpe?ne odmietne. Ak chcete, aby push dokon?il agent, sta?? po prihl?sen? ozn?mi?, ?e GitHub pr?stup je pripraven?. Pri Cloudflare pou?ite prehliada? prihl?sen? ako webaktual.demo@gmail.com; CLI ??et sa tu nemenil.

Fin?lne lok?lne testy: 8/8 ?spe?n?ch vr?tane staging callback/scope a odmietnutia expirovan?ho aj bud?ceho podp?san?ho state. Produk?n? aj staging build ?spe?n? (1 aktu?lny album, 124 variantov obr?zkov); oba generovan? CMS configy skontrolovan?. Build/config a secret scan reporty s? lok?lne v .migration. Skuto?n? cloudov? kroky ?akaj? na autentifik?ciu a manu?lnu konfigur?ciu pod?a vy??ie uveden?ho postupu.


## Aktualizacia: GitHub publikovanie po prihlaseni

- Credential Manager obsahuje viac GitHub uctov. Ucet bol explicitne vybrany cez `credential.https://github.com.username=webaktual-demo` iba pre konkretny prikaz; globalna konfiguracia ani pristupy sa nemenili.
- GitHub API potvrdilo identitu `webaktual-demo`, zapisove opravnenie do repozitara a pre klienta `freshfitprievidza` opravnenie `write`. Produkcna main pri kontrole nebola chranena proti priamym commitom CMS.
- Opatovny fetch pred pushom: vzdialena main stale `e08974e3f7766823fdb6aa2025cdd3c3ee0b48d0`; ziadne nove klientske commity na integraciu. Vsetky datove JSON zostali voci tejto main nezmenene.
- Opakovany scan: 88 povolenych zdrojovych suborov, bez detekovanych credential vzorov a bez lokalnych zaloh/konfiguracii. Cisty pracovny strom a kontrola whitespace.
- Uspesny bezny push `e08974e..125d24b main -> main`; implementacny commit `bbbfca6` a dokumentacny commit `125d24b` su na GitHube. Tato aktualizacia dokumentacie bude ulozena dalsim commitom; staging sa vytvara z vyslednej aktualizovanej main. Vysledne SHA oboch vetiev su v zaverecnom reporte.
- Cloudflare CLI nebolo v tomto kroku pouzite. Omylom vytvoreny Worker `frshft-wb` zostava nepouzity a bez zmien. Cielom zostava Git-integrated Cloudflare Pages `freshfit-sk` pod uctom `webaktual.demo@gmail.com`, s manualnou konfiguraciou podla tabuliek vyssie.
- DNS, public/private viditelnost repozitara, klientske opravnenia a existujuce externe ucty zostali nezmenene. Skutocne OAuth prihlasenie a Pages automaticky deployment sa potvrdia az po manualnom nastaveni Pages a OAuth secrets. Starsie odseky o zlyhanom pushi su historicky zaznam pred prihlasenim.
