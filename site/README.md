# Sito KERNØVA

Pagina statica del progetto **KERNØVA**: il server personale per programmare con gli agenti AI (guscio Node.js, motore C11 e CUDA, conversazioni sempre nella VRAM). Racconta l'architettura e lo stato vero («nel codice» / «da fare»): cos'è, stato, architettura, requisiti, misure, tavole e diario. Contenuti allineati al documento maestro `ARCHITETTURA/00-FONDAMENTI/KERNOVA-ARCHITETTURA.md` (1.2) e alla descrizione breve (05/12/2026). Solo numeri misurati.

## Avvio
Doppio clic su `ARCHITETTURA/50-PRESENTAZIONE/KERNOVA.VIDEO.PREVIEW/KERNOVA-AVVIA-SITO.cmd`: serve la radice del mirror `D:\GIT\kernova` su `http://127.0.0.1:8080/site/` (sola lettura, Python della toolchain del client). Il sito si aggiorna quando il mirror si allinea dopo il push.

**Dal 05/12/2026** il sito si serve con un piccolo server Python in sola lettura (`0.0.0.0:8080`) che mappa solo `/site/` → `SITO/site` e `/ARCHITETTURA/` → immagini, video e i `.md` di `00-FONDAMENTI`. Nient'altro dell'albero è raggiungibile (né `GIT/` né `CANALI-OPERATORI`). Dalla tailnet: `http://<IP Tailscale del server>:8080/site/`. Il server non sopravvive a un riavvio del PC.

## Apertura con il video
- Il video è `ARCHITETTURA/50-PRESENTAZIONE/KERNOVA.VIDEO.PREVIEW/KERNOVA_1440p_PLASMA_SEI_SCARICHE_MENO_ACUTE_PROVA.mp4` (1440p, muto, in loop; dal 24/11 sostituisce `KERNOVA_1440p_risucchio_cosmico_finale.mp4`), letto con un percorso relativo dalla radice del repository.
- Il video porta già la scritta KERNØVA: mentre gira, il titolo della pagina si nasconde (resta per i lettori di schermo) e il testo sta in basso; sugli schermi stretti, dove il video taglia la scritta, il titolo torna visibile.
- **La fotografia del leopardo delle nevi resta:** `assets/snow-leopard-hero.webp` è l'immagine di attesa del video e la riserva quando il video non parte o quando il sistema chiede meno movimento. Il file non è modificato (vedi `HERO-VISUAL-CONTRACT.md`).

## Contenuti e fonti
- Stazioni e binari: `ARCHITETTURA/00-FONDAMENTI/KERNOVA-BINARI-PERCORSO.md`, KB della regia.
- Architettura: `ARCHITETTURA/05`, `08`, `09`.
- Misure: `ARCHITETTURA/16-CONFRONTO-NODE.JS-C11.CUDA/CONFRONTO-M7-KERNOVA.md`.
- Tavole: `ARCHITETTURA/50-PRESENTAZIONE/DIAGRAMMI` (immagini lette direttamente da lì).

Niente inferenza locale, nessuna misura non dimostrata. Il sito non nomina il sistema legacy: parla del server di oggi in Node.js e dei moduli C11 che lo sostituiscono (owner 25/11). Nessun indirizzo o porta dei servizi nella pagina.

- Contenuti del 25/11: notizia A2, legge «niente guardie, niente timer», permesso YOLO predefinito del client, cestino dei progetti e KERNØVA History, tre client (IDEA, KERNØVA.C11.UI, OPENCODE), stazione A2 avviata con l'oracolo T0, diario del 24–25/11. Il codice in vetrina è `kernova-ui/src/nova.h` (KERNØVA.C11.UI).

- Hero (owner 24/11): impaginazione misurata sul sito di riferimento scelto dall'owner (dwarfstar.sh a 1600 px): font General Sans da Fontshare (api.fontshare.com, con ripiego sui font di sistema), griglia 1440 px, titolo 92 px, testo 26 px, pulsanti alti 52 px, classi `.pitch`, `.news`, `.sub`, `.btn-primary`. Il video non ha cornice e sfuma nel colore della pagina.
- Le regole della hero (`.hero`, `.pitch`, `h1`, `.sub`, `.actions`, `.runs`, `.news`) sono adattate da dwarfstar.sh, il sito della comunità di ds4 di antirez, pubblicato con licenza MIT. La citazione è anche nel commento in `styles.css`.

- Nova di particelle (`nova.js`, owner 24/11): WebGL 1 senza librerie, 60.000 particelle (24.000 sul telefono). Scorrendo, il video sfuma, la polvere forma una Ø ciano e la Ø esplode in una nova (nucleo, disco a spirale, guscio di gas). Idea dalla stella di dwarfstar.sh (MIT), codice nostro. Con movimento ridotto o senza WebGL resta il video.

- Video nitido (owner 24/11): `KERNOVA_1440p_PLASMA_SEI_SCARICHE_NITIDO.mp4` è ricavato dall'originale (stessa cartella) con ffmpeg: due passate di maschera di contrasto (unsharp 7x7 1,1 e 3x3 0,5), contrasto +5%, saturazione +6%, x264 CRF 17. In pagina niente zoom né filtro di luminosità e bordo sfumato più stretto.

- Nebulosa sotto il video (owner 24/11): `nova.js` viene da site3 (nebulosa Simeis 3-210 in particelle, colori distribuiti come la foto, rotazione 3D scorrendo). In cima si vede il video del leopardo; scorrendo il video sfuma e la nebulosa compare al suo posto, cresce fino al bordo destro e si gira. Sostituisce la Ø che esplodeva in nova (copia in git, commit f9c804f).

- Video definito (owner 24/11): `KERNOVA_1440p_PLASMA_SEI_SCARICHE_DEFINITO.mp4` aggiunge al video nitido il dettaglio della foto originale del leopardo, allineata fotogramma per fotogramma (procedura in `ARCHITETTURA/50-PRESENTAZIONE/KERNOVA.VIDEO.PREVIEW/strumenti`).
