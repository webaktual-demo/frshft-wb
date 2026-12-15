# Fresh Fit · dočasné fotografie

Inventár `data/demo-assets.json` je prázdny. V etape 03 neboli pridané žiadne demo fotografie. Hero používa pôvodné autentické pozadie, sekcia solária používa existujúce lokálne zábery a fotografie strojov sú voliteľné.

Ak bude dočasný záber potrebný pri prezentácii etapy 04, uložiť ho do `images/demo/` výhradne na vetve staging. Evidovať cestu `src`, pôvod `source`, licenciu `license` a umiestnenie `placement`. Vybrať súbor v zodpovedajúcom CMS poli, doplniť alt, prípadný popis a orez. Renderovanie záber označí ako ilustráciu pre staging. Použiť lokálnu fotografiu s doloženou licenciou alebo zreteľný placeholder. Pri exporte budú použité lokálne súbory.

Pred produkčným vydaním nahradiť všetky odkazy schválenými zábermi, odstrániť dočasné súbory a vyprázdniť inventár. Build odmietne demo súbory alebo evidenciu mimo vetvy staging, vrátane súborov bez odkazu v obsahu. Overiť postup spustením `npm test` a buildom s `CF_PAGES_BRANCH=main`.
