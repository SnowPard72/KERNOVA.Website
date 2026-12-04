> **site3 — terzo sito di prova** (copia di site2 del 24/11). Prova: uguale a site2, ma con i colori distribuiti come la foto (circa 60% cremisi e 40% azzurro, mescolati). Prima era: **site2 — sito gemello di prova** (owner 24/11). Qui si provano le idee nuove; `site/` resta quello di riferimento. Oggi: la nebulosa Simeis 3-210 «Leaping Leopard» ricostruita in 70.000 particelle (posizione e colore presi da un campione di 300 px della foto di Mark Hanson, `assets/simeis-sample.jpg`); per ora solo la nebulosa, che gira piano su se stessa (Ø e nova spente; la Ø del titolo resta ferma). Grani cremisi come la foto (mediana 130, 47, 75), ciano solo come accento.

# Sito KERNØVA

Pagina statica del progetto **KERNØVA**: il server KERNOVA.C11.CUDA, portato da Node.js a C11 con CUDA. Racconta lo stato reale dello sviluppo: binari, stazioni del porting, architettura di oggi, hardware, misure M7 contro KERNØVA, tavole e diario. Solo numeri misurati.

## Avvio
Doppio clic su `ARCHITETTURA/50-PRESENTAZIONE/KERNOVA.VIDEO.PREVIEW/KERNOVA-AVVIA-SITO.cmd`: serve la radice del mirror `D:\GIT\kernova` su `http://127.0.0.1:8080/site/` (sola lettura, Python della toolchain del client). Il sito si aggiorna quando il mirror si allinea dopo il push.

## Apertura con il video
- Il video è `ARCHITETTURA/50-PRESENTAZIONE/KERNOVA.VIDEO.PREVIEW/KERNOVA_1440p_PLASMA_SEI_SCARICHE_MENO_ACUTE_PROVA.mp4` (1440p, muto, in loop; dal 24/11 sostituisce `KERNOVA_1440p_risucchio_cosmico_finale.mp4`), letto con un percorso relativo dalla radice del repository.
- Il video porta già la scritta KERNØVA: mentre gira, il titolo della pagina si nasconde (resta per i lettori di schermo) e il testo sta in basso; sugli schermi stretti, dove il video taglia la scritta, il titolo torna visibile.
- **La fotografia del leopardo delle nevi resta:** `assets/snow-leopard-hero.webp` è l'immagine di attesa del video e la riserva quando il video non parte o quando il sistema chiede meno movimento. Il file non è modificato (vedi `HERO-VISUAL-CONTRACT.md`).

## Contenuti e fonti
- Stazioni e binari: `ARCHITETTURA/00-FONDAMENTI/KERNOVA-BINARI-PERCORSO.md`, KB della regia.
- Architettura: `ARCHITETTURA/05`, `08`, `09`.
- Misure: `ARCHITETTURA/16-CONFRONTO-NODE.JS-C11.CUDA/CONFRONTO-M7-KERNOVA.md`.
- Tavole: `ARCHITETTURA/50-PRESENTAZIONE/DIAGRAMMI` (immagini lette direttamente da lì).

Niente integrazione con M7 in produzione, niente inferenza locale, nessuna misura non dimostrata.

- Hero (owner 24/11): impaginazione misurata sul sito di riferimento scelto dall'owner (dwarfstar.sh a 1600 px): font General Sans da Fontshare (api.fontshare.com, con ripiego sui font di sistema), griglia 1440 px, titolo 92 px, testo 26 px, pulsanti alti 52 px, classi `.pitch`, `.news`, `.sub`, `.btn-primary`. Il video non ha cornice e sfuma nel colore della pagina.
- Le regole della hero (`.hero`, `.pitch`, `h1`, `.sub`, `.actions`, `.runs`, `.news`) sono adattate da dwarfstar.sh, il sito della comunità di ds4 di antirez, pubblicato con licenza MIT. La citazione è anche nel commento in `styles.css`.

- Nova di particelle (`nova.js`, owner 24/11): WebGL 1 senza librerie, 60.000 particelle (24.000 sul telefono). Scorrendo, il video sfuma, la polvere forma una Ø ciano e la Ø esplode in una nova (nucleo, disco a spirale, guscio di gas). Idea dalla stella di dwarfstar.sh (MIT), codice nostro. Con movimento ridotto o senza WebGL resta il video.
