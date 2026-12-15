# Fresh Fit · dočasné fotografie

Produkčný inventár `data/demo-assets.json` je prázdny. Vydanie obsahuje autentický záber jednoručiek a texty o Hip Thrust a Orloji. Nasledujúce dva stagingové zábery slúžili na ukážku kompozície bez identifikácie konkrétneho stroja.

| Dočasný súbor | Pôvodný súbor | Umiestnenie |
| --- | --- | --- |
| `images/demo/demo-silova-zona.webp` | `images/priestory/9.webp` | Dominantný blok pri položke Hip Thrust. |
| `images/demo/demo-posilnovna.webp` | `images/priestory/4.webp` | Doplnkový blok pri položke Orloj. |

Majiteľ v administrácii otvorí **Vybavenie a stroje → Vybavenie a fotografie**, otvorí položku Hip Thrust alebo Orloj a nahradí pole **Fotografia**. Doplní alt opisujúci skutočný stroj, zvolí orez a nahradí popis označený „Demo“. Záber jednoručiek `images/priestory/7.webp`, fotografia zapnutého solária `images/solarium/sol-green.webp` a pôvodné hero sú autentické fotky z projektu.

Ďalší dočasný záber uložiť do `images/demo/` na vetve staging. Evidovať cestu `src`, pôvod `source`, oprávnenie na použitie `license` a umiestnenie `placement`. Renderovanie pridá označenie, že ide o ilustračný záber.

Pred produkčným vydaním nahradiť všetky odkazy schválenými zábermi, odstrániť dočasné súbory a vyprázdniť inventár. Build odmietne demo súbory alebo evidenciu mimo vetvy staging, vrátane súborov bez odkazu v obsahu. Overiť postup spustením `npm test` a buildom s `CF_PAGES_BRANCH=main`.
