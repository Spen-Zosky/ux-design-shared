# Changelog

Le versioni seguono [semver](https://semver.org/lang/it/). Ogni voce dice cosa cambia **per chi usa
la libreria**, non cosa è stato toccato dentro.

---

## 1.7.3 — 2026-12-13

**La «y» del logo è in grassetto in ogni variante.** `HeuresysWordmark` disegnava la «y» a peso 500 nelle varianti `default` e `relative`, e a 700 solo in `brand`. Il file ufficiale del kit di marca (`src/assets/brand/legacy/heuresys-wordmark.svg`, regola L25) la vuole allo stesso peso del corpo, con il solo colore a distinguerla. Rilievo di Enzo del 2026-12-13: «quello giusto ha anche la y in grassetto». Ora la «y» è a 700 in tutte le varianti.

- Nessuna prop cambia; chi usava `variant="brand"` non vede differenze.
- Prova nuova in `wordmark.test.tsx`: corpo e «y» a 700 nelle tre varianti (rossa sulla 1.7.2, verde qui).

## 1.7.2 — 2026-11-24

**La tavolozza scelta non rompe più i colori in tema chiaro.** `applyPalette` scriveva su `<html>` le variabili `--palette-1..4` come terne HSL nude («222 80% 50%»), mentre il foglio di stile le dà in esadecimale. In tema scuro vinceva `.dark … !important` e non si notava; in chiaro restava la terna, che non è un colore: `bg-palette-*`, `text-palette-*` e ogni `var(--palette-*)` diventavano trasparenti, e i grafici disegnati su canvas (ECharts) neri. Ora `applyPalette` scrive esadecimali `#RRGGBB`, la stessa forma del foglio di stile, in entrambi i temi.

- **Una regola sola per tutta la libreria**: ogni variabile di colore, dichiarata nel tema o scritta dal codice, è un esadecimale `#RRGGBB`; si usa diretta (`var(--x)`) o con `color-mix()` per la trasparenza (le utility Tailwind con l'alfa, come `bg-palette-1/12`, lo fanno già), mai dentro `hsl(var(--x))`. La ricerca in tutta la libreria ha trovato un solo scrittore fuori regola (`applyPalette`) e un solo avvolgimento `hsl(${…})` (i campioni del menu di `PaletteDropdown`): corretti entrambi. Le altre variabili scritte dal codice (`--sidebar-w`, `--motion-duration-*`) non sono colori.
- `PALETTES[].vars` contiene ora esadecimali, conversione esatta delle terne ratificate in ADR-0005 (entro 1/255 per canale, misurato nel browser). Chi li usava avvolti in `hsl(${v})` li usa così come sono.
- In tema scuro non cambia niente: come prima, `.dark` sovrascrive le `--palette-*` con i valori del tema.
- Prove nuove: `tavolozza-colori-completi.test.tsx` (forma dei valori, foglio di stile nei due temi, nessuna forma mista nei sorgenti) e `tavolozza-browser.test.ts` (Chromium vero: due temi per quattro tavolozze per quattro variabili, con uso diretto, con l'alfa e con la rampa ink). La seconda richiede il Chromium di Playwright (`pnpm exec playwright install --only-shell chromium`).

### Per adottarla

- Chi legge il valore calcolato di `--palette-*` trova sempre un esadecimale, anche in chiaro dopo `applyPalette`. Una prova che si aspettava la terna (per esempio `"178 75% 42%"` per «Cool ocean») si aspetta ora `#1BBBB6`.
- Il codice che avvolge le variabili in `hsl(var(--palette-1))` resta sbagliato come lo era già con l'esadecimale del foglio di stile: va scritto `var(--palette-1)`, oppure `color-mix(in oklab, var(--palette-1) 12%, transparent)` per la trasparenza.

## 1.7.1 — 2026-11-23

**Il selettore di tavolozza non è più nell'header.** `DashboardHeader` non mostra più `PaletteDropdown`, né nella barra né nel cassetto: restano lingua e tema. Decisione di Enzo del 2026-11-23, definitiva.

- Tolte da `DashboardHeader` le etichette `labels.palette`, `labels.paletteList`, `labels.paletteHeading` (introdotte nella 1.7.0): un consumer che le passa non le vede più usate, senza errori a runtime; in TypeScript vanno tolte.
- Il componente `PaletteDropdown` resta esportato (lo usano le pagine di mostra dei consumer), ma non fa più parte dell'header.

## 1.7.0 — 2026-11-23

Nessuna API rimossa o rinominata, ma **un cambio di comportamento voluto in `DashboardShell`**: il contenitore del contenuto non è più una `region`. Correzioni nate dal giro forense di heuresys-advanced del 2026-11-23 (classi K03, K04, K05 e i titoli fissi visti nella revisione di K13).

### Correzioni

**Il guscio non esce più dai 390 px.** La griglia esterna di `DashboardShell` dichiara la sua colonna (`grid-cols-[minmax(0,1fr)]`, `min-w-0`): prima l'unica colonna implicita prendeva la larghezza minima dell'header, e a 390 px tavolozza, tema e menu utente finivano fuori dallo schermo, insieme alla pagina. In `DashboardHeader` il gruppo di sinistra cede (`min-w-0`, `overflow-hidden`), quello di destra no (`shrink-0`), e quando c'è il cassetto (`mobileNav`) lingua, tavolozza e tema sotto `sm` si spostano nel cassetto; il menu utente resta nella barra. Senza `mobileNav` restano nella barra come prima.

**Il `main` della pagina non sta più dentro un altro landmark.** Nella 1.6.0 il contenitore del contenuto era una `region` con nome, che conteneva il `<main>` di ogni pagina (axe `landmark-main-is-top-level`, `landmark-unique`, e `landmark-banner-is-top-level` sulle pagine senza `<main>`). Ora per default è un `<div>` senza ruolo, sempre focalizzabile per lo scorrimento da tastiera; ogni pagina apre il proprio `<main>`. Chi preferisce che il `main` lo dia il guscio passa `contentLandmark="main"` (e allora le pagine non ne aprono un secondo); `contentLabel` vale solo in quel caso.

**Il pulsante della ricerca nell'header era sempre in italiano.** Usa ora `labels.searchPlaceholder` e, se manca, `labels.commandPalettePlaceholder`: chi passa già il segnaposto tradotto della palette lo vede anche sul pulsante senza cambiare niente.

### Novità (tutte opzionali)

- `DashboardShell` prop `contentLandmark` (`none` | `main`, default `none`).
- `DashboardHeader` `labels.searchPlaceholder`, `labels.palette`, `labels.paletteList`, `labels.paletteHeading`.
- `PaletteDropdown` prop `label`, `listLabel`, `heading` (i testi prima fissi), `idPrefix` e `align`; tipo `PaletteDropdownProps` esportato.
- `HeaderThemeToggle` prop `id` (default `js-theme-toggle`).
- Livello del titolo, default `h3` come prima: `EmptyState` ed `ErrorState` prop `headingLevel`, `AgentPanel` prop `headingLevel`, `KanbanBoard` prop `columnHeadingLevel`.

### Per adottarla

Chi cercava nelle prove la `region` del contenuto (`getByRole('region', { name: … })`) la trova ora con `data-shell="content"`, oppure passa `contentLandmark="main"`. Le pagine senza un proprio `<main>` devono aprirlo, altrimenti axe segnala `landmark-one-main`.

Due note emerse dalla revisione della PR:

- **Versione.** Togliere la `region` per default cambia le prove dei consumatori che la cercano: per questo la nota qui sopra. Resta una 1.7.0 e non una 2.0.0 perché nessuna API è stata tolta o rinominata.
- **Regola axe `region`.** Nelle pagine di un'applicazione che non hanno un proprio `<main>`, tolta la `region` del guscio, axe `region` segnalerà il contenuto montato dal layout fuori da ogni landmark: in heuresys-advanced le `SectionTabs` e il pannello dell'agente. Si sistema nel consumer (un `<main>` nella pagina, o quei blocchi dentro un landmark), non qui.

### Correzioni dalla revisione della PR

- Il gruppo di sinistra dell'header non ha più `overflow-hidden`, che tagliava il contorno del fuoco dell'hamburger a ogni larghezza (WCAG 2.4.7): ora cede solo il collegamento del marchio.
- L'hamburger ha `shrink-0`: a 320 px si schiacciava a 26 px.
- Le istanze di `PaletteDropdown` condividono la scelta: scelta una tavolozza nel cassetto, la copia nella barra la segna appena la finestra si allarga.

---

## 1.6.0 — 2026-11-16

Nessuna API rimossa o rinominata: solo prop opzionali nuove con default identici a prima. Correzioni nate dal controllo forense di heuresys-advanced del 2026-11-16.

### Correzioni

**Testo a 10px portato a `text-xs` (12px)** in `StatusPill`, `KpiCard` (etichetta), etichette della sidebar (`DashboardSidebar`, `GroupToggle`), ruolo nell'header (`HeaderUserIdentity`, `HeaderUserMenu`), riga meta di `AuditFeed` e area destra di `DashboardFooter`.

**`DashboardShell` si adatta a 390px.** Sotto `md` la barra laterale non occupa più la colonna (resta raggiungibile dal drawer dell'header, che riceve `mobileNav`), la colonna del contenuto ha `min-width: 0` e il padding scende a `p-4`. La larghezza della barra ora viaggia nella variabile CSS `--sidebar-w` (prima era una `grid-template-columns` forzata con `!important` da `DashboardSidebar`, che vinceva su ogni media query). Il contenitore del contenuto è una `region` con nome (`contentLabel`, default «Contenuto»).

### Novità (tutte opzionali)

- `CardTitle` accetta `as` (`h1`..`h6`), default `h3` come prima.
- Testi traducibili: `DashboardHeader` prop `labels` (menu, breadcrumb, lingua, tema, menu utente, palette, drawer); `DashboardSidebar` `title`, `ariaLabel`, `toggleLabel` (il titolo era «Navigation» fisso); `Spinner`/`Skeleton` `label` («Loading»); `DialogContent` `closeLabel` («Close»); `KanbanBoard` `dragCardLabel` («Drag card: …»).
- `DashboardFooter` prop `websiteLabel` per il nome accessibile del collegamento al sito.

---

## 1.5.0 — 2026-11-16

Nessuna API rimossa o rinominata: tre componenti e una funzione nuovi, chi non li usa non vede differenze.

### Novità

**Attese che bloccano: `ProgressBar`, `WorkInProgress`, `TopProgress`** (regola di piattaforma di Enzo del 2026-11-16: ogni lavoro in corso che blocca fino alla sua conclusione mostra un'animazione evidente e, quando l'avanzamento si misura, una barra moderna). `ProgressBar` è determinata quando riceve `value` e `max` (percentuale, riempimento sfumato con riflesso che scorre) e indeterminata altrimenti (un segmento che attraversa la traccia). `WorkInProgress` è il riquadro di un lavoro lungo: orbita animata, titolo, dettaglio e barra; con `variant="overlay"` copre il contenitore. `TopProgress` è la barra sottile in cima alla pagina, con un ritardo (250 ms) perché un'attesa brevissima non lampeggi. Con il movimento ridotto la barra resta visibile, ferma e a righe. Le animazioni sono classi `heu-progress-*` in `styles/globals.css`, quindi funzionano senza la scansione delle classi del consumer.

**`playEndSignal`, il segnale sonoro di fine lavoro**, con `isEndSignalEnabled` e `setEndSignalEnabled`: due note brevi a volume basso generate con Web Audio, acceso per impostazione predefinita e disattivabile per persona (la scelta resta nel browser). Non suona se il browser blocca l'audio senza un gesto dell'utente o non ha Web Audio; in quei casi risolve `false` invece di lanciare.

---

## 1.4.0 — 2026-11-11

Nessuna API rimossa o rinominata: due componenti nuovi, chi non li usa non vede differenze.

### Novità

**`AgentLauncher` e `AgentWindow`, il simbolo e la finestra dell'assistente** (heuresys-advanced,
piano dell'assistente nelle interfacce, blocco I2). Il simbolo sta fisso in un angolo, uguale in
ogni pagina, con un puntino quando un lavoro è in corso; il clic mostra la finestra e non avvia
niente. La finestra si apre sopra la pagina senza spostarla, si ridimensiona dall'angolo, si
chiude con la croce o con Esc, e chiusa si nasconde senza smontare ciò che contiene. Ha tre aree:
a sinistra le attività (comprimibile; sul telefono copre la conversazione finché la si comprime),
al centro la conversazione, a destra ciò che l'attività ha toccato o prodotto. È un dialogo non
modale, perché la persona deve vedere la pagina cambiare quando l'assistente filtra o ordina.
Viste pure: parole e stati arrivano da chi le monta. Con loro `AgentSymbol`, il solo disegno.

---

## 1.3.0 — 2026-11-08

Nessuna API rimossa o rinominata. Un componente nuovo e tre prop facoltative su `AgentPanel`: chi
non le usa non vede differenze. Comprende la 1.2.1, se non l'avete ancora installata.

### Novità

**`AgentActivityList`, la colonna delle attività dell'assistente** (heuresys-advanced ADR-0056 D4).
Una conversazione con l'assistente resta salvata e il lavoro continua a finestra chiusa: questa
colonna è ciò che la persona ritrova riaprendo. Mostra le conversazioni, lo stato dell'ultima
attività (in corso, aspetta te, fatta, fallita, interrotta), quante proposte aspettano una
decisione, e il pulsante per riprenderne una. Vista pura come `AgentPanel`: parole, etichette
degli stati e date arrivano già pronte da chi la monta.

**`AgentPanel` chiede il motivo quando si nega.** Con `requireRejectReason`, «Nega» apre un campo
per il motivo e la conferma resta spenta finché è vuoto; `onApproval` riceve il motivo come
secondo argomento. Senza la prop il pannello si comporta come prima. Etichette nuove, facoltative:
`rejectReasonLabel`, `rejectConfirm` e `approvalExpires`, quest'ultima davanti a
`approval.expiresText`, la scadenza già formattata.

---

## 1.2.1 — 2026-11-04

Nessuna API rimossa o rinominata. Una prop nuova, facoltativa, e una correzione di accessibilità che
raggiunge ogni pagina costruita con il guscio.

### Correzioni che vi raggiungono anche senza toccare nulla

**WCAG 2.5.3, il nome dice ciò che si vede.** axe-core 4.14 controlla di serie la regola
`label-content-name-mismatch` (*serious*), e su heuresys-advanced la segnalava su ogni pagina
autenticata per quattro elementi del guscio, il cui `aria-label` non conteneva il testo visibile:

- il collegamento del marchio in `DashboardHeader` non ha più un `aria-label`: il nome viene dal
  contenuto (marchio, distintivo `logoBadge` e la destinazione in un testo leggibile solo dal
  lettore di schermo). Chi passava un `logoBadge` con `aria-hidden` per aggirare la regola può
  toglierlo: ora il distintivo fa parte del nome, come deve;
- il pulsante di ricerca si chiama con il testo che mostra e dichiara la scorciatoia con
  `aria-keyshortcuts`; il `⌘ K` visibile è nascosto al lettore di schermo;
- il cambio lingua si chiama «IT — cambia lingua tra italiano e inglese» (la sigla visibile per
  prima);
- il collegamento al sito in `DashboardFooter` comincia con «heuresys.com».

### Novità

**`DashboardHeader` `homeLabel`** — la destinazione del collegamento del marchio, detta al lettore
di schermo. Default «pagina iniziale»; un'applicazione in più lingue passa la sua traduzione.

---

## 1.2.0 — 2026-09-13

Nessuna API rimossa o rinominata: chi aggiorna da 1.1.0 non deve cambiare una riga. Una novità e le
correzioni di accessibilità del ciclo del 5-7 settembre, che finora stavano solo sul ramo.

### Novità

**`AgentPanel`** (`AI/AgentPanel`) — la superficie riusabile dell'assistente sulle pagine di
un'applicazione: domanda, corsa con arresto, righe dello stream con il loro genere, pannello di
approvazione (consenti/nega), avviso. È una **vista pura**: non apre nessun canale, non traduce e
non sa su quale pagina sta. Chi la monta porta lo stato e i callback (`prompt`, `running`, `lines`,
`approval`, `notice`, `onRun`…), le parole già tradotte in `labels` — così ogni pagina usa il proprio
namespace e nessuna eredita le stringhe della prima — e il contesto di pagina come **valore libero**
(`context`), mai come ramo per tipo di pagina. `testIdPrefix` lascia i `data-testid` a chi ha già
delle prove E2E. Nasce da heuresys-advanced `#159` F2, dove il primo consumatore è la console di
sviluppo dell'agente; le prove coprono i tre stati anche con axe.

### Correzioni che vi raggiungono anche senza toccare nulla

**Accessibilità, misurata.** Le violazioni strutturali dell'inventario Storybook sono passate da 441
a 0 (zero *critical*), e il contrasto del testo sulle tinte da 217 violazioni a 0: il cancello di
accessibilità ora **fallisce** su una violazione *critical* o *serious* e sul repository passa su
504 voci in entrambi i temi. **Conseguenza visibile**: alcuni testi e icone su sfondo colorato sono
più scuri, e alcune strutture (landmark, intestazioni, etichette) sono cambiate di tag senza cambiare
di aspetto.

**`prefers-reduced-motion` è rispettato per intero.** Il blocco universale che ferma animazioni e
transizioni stava in un file che nessuno caricava: ora sta in `globals.css`, dove viene letto. Chi ha
chiesto meno movimento non vedrà più muoversi le animazioni di framer-motion. I colori ora vivono in
un solo file (`globals.css`); `tokens.css` non ne dichiara più nessuno.

---

## 1.1.0 — 2026-09-05

Nessuna API rimossa o rinominata: chi aggiorna da 1.0.0 non deve cambiare una riga. **L'aspetto però
cambia** in alcuni punti, e in meglio: vedi "Colori" qui sotto.

### Correzioni che vi raggiungono anche senza toccare nulla

**Colori che non venivano disegnati affatto.** Dodici componenti costruivano il nome della classe CSS
mentre giravano — `` `bg-${tone}/20` `` — e Tailwind, che genera le utility leggendo il *testo* dei
sorgenti, non produceva quelle regole: la classe non esisteva e lo sfondo non veniva dipinto.
Verificato sul CSS realmente compilato di un progetto consumer: `.bg-palette-3\/20` non c'era, e
l'avatar dell'header restava senza sfondo. **22 occorrenze corrette in 11 file.** Ora tutte le classi
sono stringhe intere, che Tailwind vede.

Componenti interessati: `AlertBanner`, `AuditFeed`, `ErrorRateBreakdown`, `IncidentTimeline`,
`KPIStrip`, `LogStream`, `RBACMatrix`, `SQLSlowQueryTable`, `TenantFleetTable`, `HeaderUserIdentity`,
`HeaderUserMenu`.

**Colori.** Il testo posato su una tinta del proprio tono non raggiungeva la soglia di leggibilità
WCAG AA: in tema chiaro **26 combinazioni su 27** stavano sotto 4,5:1, la peggiore a **1,85:1**. Ora
quel testo usa la rampa `-ink`, e tutte e 54 le combinazioni (9 toni × 3 tinte × 2 temi) passano con
margine. **Conseguenza visibile**: alcuni testi e icone su sfondo colorato appaiono più scuri in tema
chiaro. È voluto, ed è la correzione.

27 sostituzioni in 14 componenti, fra cui `StatusPill`, `IntegrationHealthPill`, `Admonition`,
`Banner`, `RBACMatrix`, `DiffViewer`, `Stepper`, `AppShell`, `Chatbot`.

### Novità

**La rampa `-ink` copre ora anche la palette di marca e `primary`.** Nuovi token nel tema spedito
(`@heuresys/ui/theme`): `--palette-1-ink`, `--palette-2-ink`, `--palette-3-ink`, `--palette-4-ink`,
`--primary-ink`, con le rispettive utility `text-*-ink`. Usateli per il testo posato su una tinta
dello stesso tono; il token pieno resta giusto sul testo su superficie neutra.

**`useThemeOptional()`** — nuovo export. Come `useTheme()`, ma restituisce `null` invece di lanciare
quando manca il `ThemeProvider`. Serve ai componenti per cui il tema è un accessorio e non la ragione
d'esistere. `HeaderThemeToggle` ora lo usa: senza provider resta al suo posto disabilitato invece di
far cadere l'header che lo contiene — e con esso la pagina.

`useTheme()` **non cambia**: continua a lanciare, ed è ancora la scelta giusta per chi il tema lo
governa davvero.

**`roleTone` è ora tipizzato** su `UserIdentity`. Era `string`; ora è un'unione **aperta**
(`ToneName | (string & {})`): ottenete l'autocompletamento sui valori validi senza che il vostro
codice smetta di compilare se il valore nasce da un ternario. Un valore fuori elenco degrada a un tono
di ripiego invece di produrre una classe inesistente.

**Ripiego unificato per il tono del ruolo.** Un utente senza `roleTone` compariva con l'iniziale viola
e la qualifica ambra nello stesso blocco: due default diversi, per svista. Ora è uno solo.

### Rinominato nella vetrina (non nel codice)

Le story Storybook del guscio sono state riorganizzate: il gruppo `Header/` è diventato
`Layout/Header/`, e `Dashboard/DBSupervisorSidebar` è ora `Dashboard/DB Supervisor Nav Item` (non è
una sidebar: è una voce che vive dentro una sidebar). **Nessun componente è stato rinominato**: cambia
solo dove li trovate nella vetrina.

### Sotto il cofano, se vi interessa

- La documentazione automatica dei componenti (tabella delle prop) ora esiste: 124 pagine. Prima il
  codice la dichiarava ma l'addon che la genera non era installato.
- La vetrina si costruisce ripartendo sempre da zero: la cache non invalidata produceva silenziosamente
  una vetrina con 25 story in meno.

**Restano due debiti noti e misurati**, che non si chiudono in questa versione: 441 violazioni di
accessibilità (inventario in `docs/superpowers/reference/2026-09-05-inventario-accessibilita.md`) e
109 controlli della vetrina che non producono effetto
(`2026-09-05-inventario-controls.md`). Nessuno dei due riguarda il funzionamento dei componenti nei
vostri prodotti.

---

## 1.0.0

Prima versione pubblicata: estrazione di `@heuresys/ui` da `evo.heuresys.com` come libreria
condivisa, con il tema di marca spedito insieme ai componenti.
