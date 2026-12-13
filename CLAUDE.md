# Cerchio — Brief per la webapp prototipo

> Documento per Claude Code. Mettilo nella cartella principale del progetto con il nome `CLAUDE.md`: Claude Code lo legge in automatico a ogni sessione.

---

## 1. Cos'è Cerchio

Cerchio è un'app per chi vive da solo (soprattutto anziani) e per la sua famiglia. Ogni giorno l'anziano dà il **buongiorno** con un check-in. Se il check-in non arriva, o il telefono resta fermo troppo a lungo, la **cerchia** (familiari, vicini, badante) viene avvisata **un contatto alla volta**, finché qualcuno prende in carico la situazione.

Il punto di Cerchio è **cosa succede dopo l'avviso**: verifica a distanza, presa in carico, passaggio al contatto successivo. Senza hardware dedicato e **senza sorveglianza**: l'anziano decide cosa condividere e con chi.

**Mercato:** Italia. **Lingua dell'interfaccia:** italiano.

### Cosa NON è
- Non è un salvavita con SOS rossi ovunque.
- Non è una dashboard medica (niente battito, sonno, passi).
- Non traccia la posizione: la posizione esiste **solo durante un SOS** e si spegne quando l'SOS si chiude.
- I farmaci sono un promemoria: **solo nome e orario**, niente dosaggi, interazioni o catalogo.

---

## 2. Obiettivo di questo prototipo

È un progetto di tesi. Serve una **webapp cliccabile, mobile-first**, da provare sul telefono, che mostri le quattro esperienze e i flussi principali.

- **Solo frontend, nessun backend.** Dati finti (mock) in un file, stato salvato in `localStorage`.
- Nessun login vero: una **schermata iniziale per scegliere il ruolo** (Anziano / Caregiver / Caregiver esterno / Contatto senza app via SMS).
- Le funzioni native che un browser non può fare (notifiche a telefono bloccato, risposta automatica alle chiamate, SMS) vanno **simulate** dentro l'interfaccia (vedi §8).
- Deve funzionare bene a **375–430 px** di larghezza. Su desktop mostra l'app centrata in una cornice da telefono.

---

## 3. Stack consigliato

- **Vite + React + TypeScript**
- **Tailwind CSS** per lo stile
- **React Router** per la navigazione
- **PWA** (`vite-plugin-pwa`) così si può aggiungere alla schermata Home del telefono e aprire a tutto schermo
- Icone: **lucide-react** (tratto tondo, coerente con l'identità)
- Nessuna dipendenza da servizi esterni

Comandi attesi: `npm install`, `npm run dev`, `npm run build`.

---

## 4. Provarla sul telefono, poi GitHub e Vercel

### In locale, sul telefono
1. PC e telefono sulla **stessa rete Wi-Fi**.
2. Avvia con `npm run dev -- --host`. Vite stampa un indirizzo tipo `http://192.168.1.23:5173`.
3. Apri quell'indirizzo dal browser del telefono.
4. Se non si apre, controlla che il firewall del PC consenta la porta 5173.

### GitHub
1. `git init`, primo commit.
2. Crea un repository su GitHub (anche privato) e fai push: `git remote add origin …` poi `git push -u origin main`.
3. Aggiungi un `.gitignore` con `node_modules` e `dist`.

### Vercel
1. Su vercel.com → **Add New Project** → importa il repository GitHub.
2. Vercel riconosce Vite da solo: build `npm run build`, output `dist`.
3. Per React Router serve un `vercel.json` che rimandi tutte le rotte a `index.html`:
   ```json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```
4. Ogni push su `main` aggiorna il sito. Il link Vercel si apre da qualsiasi telefono, anche fuori casa.

---

## 5. Tono di voce (obbligatorio per tutti i testi)

**Una famiglia che si dà il buongiorno.** Leggero su una cosa pesante: il tema è serio, il tono è caldo, semplice, quotidiano, senza sminuire. Riferimento: Headspace.

| Come lo direbbe il settore | Come lo dice Cerchio |
|---|---|
| Check-in completato | La tua cerchia sa che stai bene. Buona giornata. |
| Check-in mancato | Oggi la mamma non ha ancora dato il buongiorno. |
| Aggiungi contatto di emergenza | Chi c'è, se serve? |
| Modalità monitoraggio | Cosa condivido, e con chi |
| Inattività rilevata | Il telefono è fermo da un po'. |

**Regola fondamentale:** la leggerezza ha un interruttore. **Nell'SOS sparisce.** Lì i testi sono asciutti, chiari, diretti (es. «Avviso inviato», «Aiuto in arrivo»). È questo che rende credibile il tono negli altri giorni.

Altre regole per i testi:
- Frasi brevi, seconda persona singolare, niente gergo tecnico o medico.
- Mai «utente», «paziente», «monitoraggio», «allarme» fuori dall'SOS.
- Le spiegazioni delle impostazioni hanno la forma «Se lo attivi, la cerchia vedrà…».

---

## 6. Direzione visiva

L'identità è ancora da definire. Indicazioni:

- **Calda, tonda, semplice.** Angoli molto arrotondati, forme morbide.
- **Un segno con carattere**, non solo geometria: per ora un cerchio semplice come logo provvisorio.
- **Il rosso esiste solo nell'SOS.** Fuori dall'SOS nessun colore o simbolo d'emergenza.
- Tutto deve stare in **variabili/token** (colori, raggi, font) così l'identità si può cambiare in un punto solo.

Token provvisori (da sostituire quando l'identità è pronta):
- Sfondo: avorio caldo · Testo: marrone/grigio scuro, mai nero puro
- Colore primario: un tono caldo (es. terracotta morbida o arancio tenue)
- Colore di conferma: verde salvia
- SOS: rosso deciso, usato **solo** nelle schermate SOS
- Font: un sans tondo e leggibile (es. Nunito o simile, da Google Fonts)

### Accessibilità (esperienza Anziano)
- Testo base **almeno 18 px**, con l'opzione **Dimensione testo** nelle impostazioni (normale / grande / molto grande).
- Pulsanti principali **grandi** (almeno 64 px di altezza) e area di tocco minima 48 × 48 px.
- **Una sola azione principale per schermata.**
- Contrasto almeno WCAG AA.
- **Conferma visiva e vocale**: usa la Web Speech API (`speechSynthesis`) in italiano per leggere ad alta voce le conferme, attivabile da Impostazioni → Conferma vocale.

---

## 7. Le quattro esperienze e le schermate

Legenda: `(auto)` = in un'app vera comparirebbe da sola, anche a telefono bloccato. Nel prototipo si simula (vedi §8).

### 7.0 Primo accesso (dal telefono del caregiver, con l'anziano accanto)
Crea account → Crea la cerchia → Collega l'anziano (QR code, finto) → Consenso dell'anziano → Modalità: **assistita / autonoma** → Aggiungi i contatti e l'ordine degli avvisi → Orario check-in → Farmaci (facoltativo) → **«La cerchia è attiva»**

- **Assistita:** le impostazioni dell'anziano sono bloccate; per cambiarle serve la conferma del caregiver. È una scelta fatta d'accordo all'inizio, non imposta.
- **Autonoma:** l'anziano può cambiare tutto, ma ogni modifica chiede una conferma e viene comunicata alla cerchia.
- In entrambe: **l'SOS non si può disattivare** e ogni modifica si può **annullare**.

### 7.1 Home Anziano
Navigazione minima, pochi elementi grandi. La Home mette in primo piano il check-in di oggi.

```
├── (auto) Promemoria check-in → «Come stai oggi?» → Check-in
├── (auto) Promemoria farmaco → «È ora della pastiglia» → Presa / Più tardi
├── (auto) Chiamata a risposta automatica (solo dalla cerchia, solo dopo un avviso)
├── CHECK-IN
│   ├── Sto bene → Conferma
│   ├── Non sto bene → Vuoi essere chiamato? → Conferma
│   └── Stato di oggi
├── SOS
│   └── Tieni premuto → Avviso inviato → Aiuto in arrivo
├── CERCHIA
│   └── Elenco contatti → Scheda contatto → Chiama
├── COSA CONDIVIDO
│   ├── Cosa condividere → Check-in / Inattività / Farmaci / Posizione solo in SOS
│   ├── Con chi condividere
│   ├── Pausa check-in → Data di ripresa
│   └── Riepilogo
└── IMPOSTAZIONI
    ├── Orario check-in
    ├── Promemoria check-in
    ├── I miei farmaci → Nome / Orario
    ├── Dimensione testo
    ├── Conferma vocale
    └── Risposta automatica
```

Dettagli:
- **Sto bene** è un unico pulsante grande. Dopo il tocco: schermata di conferma «La tua cerchia sa che stai bene. Buona giornata.», letta anche a voce. Nessun altro passaggio.
- Il check-in si può fare **direttamente dalla notifica** simulata.
- **SOS:** si attiva **tenendo premuto** (circa 3 secondi, con anello di avanzamento visibile) per evitare tocchi per errore. Poi: «Avviso inviato» → «Aiuto in arrivo» con il nome di chi ha preso in carico.
- **Cosa condivido:** voci attivabili con spiegazione semplice per ciascuna. «Posizione solo in SOS» è spiegata come tale. L'SOS compare come voce **sempre attiva e non disattivabile**. **Con chi condividere:** permessi diversi per contatto (es. ai figli lo stato, al vicino solo gli avvisi). Il **Riepilogo** mostra le scelte, chiede conferma e permette di annullare.
- In modalità assistita, le impostazioni mostrano un lucchetto e il messaggio che serve la conferma del caregiver; la modifica diventa una «richiesta» che il caregiver vede in Cerchia → Richieste di modifica.

### 7.2 Home Caregiver
Tab bar in basso: **Stato · Avvisi · Cerchia · Turni · Diario** (Impostazioni dall'header).

```
├── STATO
│   ├── Ultimo check-in
│   ├── Farmaci di oggi → Presi / Da prendere
│   ├── Inattività
│   └── Batteria
├── AVVISI
│   ├── SOS attivo → Posizione / Chiama / Chiama 112 · Vado io
│   ├── Avviso attivo → Segnali / Chiama / Tutto a posto · Vado io · Avvisa il prossimo
│   ├── Farmaco non confermato (urgenza bassa, nessuna escalation)
│   └── Storico avvisi
├── CERCHIA
│   ├── Contatti e ruoli
│   ├── Ordine degli avvisi (riordinabile)
│   ├── Invita un contatto → Familiare (app) / Caregiver esterno (app, accesso a tempo) / Senza app (SMS)
│   └── Richieste di modifica
├── TURNI
│   ├── Calendario turni degli esterni
│   ├── Aggiungi o modifica un turno
│   └── Consegne degli esterni
├── DIARIO
│   ├── Storico check-in
│   ├── Storico farmaci
│   └── Registro delle azioni
└── IMPOSTAZIONI
    ├── Notifiche
    ├── Impostazioni anziano → Orario check-in / Farmaci / Modalità
    ├── Pausa check-in → Data di ripresa
    ├── Account
    └── Log out
```

Dettagli:
- **Stato:** a colpo d'occhio, con toni tranquilli quando va tutto bene («Ha dato il buongiorno alle 8:42»).
- **Avvisi** con **livello di urgenza chiaro** (basso / medio / alto). Il farmaco non confermato è urgenza bassa e **non** fa partire la catena.
- **Avviso attivo → Segnali:** in un'unica schermata ultimo check-in, da quanto il telefono è fermo, batteria.
- **Chiama** simula la risposta automatica in vivavoce sul telefono dell'anziano (vedi §8).
- **Due esiti chiari:** «Tutto a posto» chiude l'avviso; «Vado io» prende in carico; «Avvisa il prossimo» passa al contatto successivo nell'ordine.
- **SOS attivo:** schermata asciutta, rossa, con mappa (statica/finta va bene), Chiama, Chiama 112, Vado io.

### 7.3 Home Caregiver esterno (badante, OSS, infermiere, volontario — accesso a tempo)

```
├── TURNO
│   ├── Turno di oggi (orario, indirizzo)
│   ├── Inizia turno · Sono qui
│   ├── Fine turno → Consegna
│   └── Prossimi turni
├── ASSISTITO
│   ├── Stato di oggi (solo ciò che l'anziano condivide)
│   ├── Farmaci del turno → «Confermo che l'ha presa»
│   └── Istruzioni (chiavi, abitudini, medico)
├── CONSEGNE
│   ├── Scrivi una nota per la famiglia
│   ├── Note dei turni precedenti
│   └── Segnala un problema
├── AVVISI (solo durante il turno)
│   └── Vado io · Sono qui · Tutto a posto · Avvisa il prossimo
├── CERCHIA → Contatti della famiglia → Chiama
└── PROFILO → Accesso valido fino al… / Disponibilità / Lascia la cerchia
```

Regole:
- Riceve gli avvisi **solo durante il turno**, e in quel caso è il **primo contatto**.
- **Non può** cambiare le impostazioni dell'anziano né gestire la cerchia.
- Se non avvia il turno entro **30 minuti**, viene avvisato il caregiver principale.

### 7.4 Contatto senza app (SMS + pagina web)
Una pagina web semplice, senza installare nulla, aperta da un link in un SMS.

SMS «Puoi passare a controllare?» → Pagina: cosa è successo, urgenza, indirizzo → **Vado** → Istruzioni (chiavi, cosa fare) → **Sono qui** → la cerchia viene aggiornata.
Oppure **Non posso** → la richiesta passa al contatto successivo, con un messaggio che toglie il senso di colpa («Nessun problema, avvisiamo qualcun altro.»).

Rotta dedicata, es. `/r/:id`, accessibile anche direttamente.

---

## 8. Simulazioni nel prototipo

Un browser non può fare tutto ciò che farebbe un'app nativa. Simula così:

- **Pannello demo** nascosto (es. icona discreta o gesto lungo sul logo) con pulsanti per far scattare gli eventi:
  - Promemoria check-in
  - Promemoria farmaco
  - Check-in mancato → parte la catena degli avvisi
  - Telefono fermo da troppo tempo
  - SOS
  - Arriva un SMS al contatto senza app
  - Esterno non avvia il turno entro 30 minuti
  - Reset dei dati demo
- **Notifiche:** banner che scende dall'alto, stile notifica di sistema, toccabile.
- **Chiamata a risposta automatica:** schermata di chiamata in vivavoce con timer, lato caregiver.
- **Catena degli avvisi:** timer accelerato (es. pochi secondi invece di minuti) per vedere il passaggio da un contatto al successivo.
- **QR code:** immagine finta, con un pulsante «Simula scansione».
- **Stato condiviso tra ruoli:** tutto in un unico store (es. Zustand o React Context + `localStorage`), così un'azione fatta come Anziano si vede passando a Caregiver.

---

## 9. Dati di esempio

Usa dati italiani, credibili e caldi:

- **Anziana:** Maria Rossi, 81 anni, vive sola a Bologna. Modalità autonoma. Check-in alle 9:00.
- **Cerchia (in ordine di avviso):**
  1. Giulia — figlia, caregiver principale, app
  2. Paolo — figlio, vive a Milano, app
  3. Anna — vicina di casa, **senza app** (SMS), ha le chiavi
  4. Elena — badante, caregiver esterno, turni lun-mer-ven 9:00–13:00
- **Farmaci:** «Pastiglia della pressione» alle 8:30, «Vitamina D» alle 20:00 (solo nome e orario).
- **Istruzioni:** «Le chiavi sono nella cassetta della posta di Anna. Maria di mattina è spesso in giardino.»

---

## 10. Struttura e qualità del codice

- Cartelle per esperienza: `src/features/anziano`, `caregiver`, `esterno`, `sms`, `onboarding`, più `src/components` condivisi (Button, Card, Toggle, TabBar, NotificationBanner, HoldButton…).
- Tutti i testi dell'interfaccia in un file unico (`src/copy.ts`), così il tono si può rivedere in un punto.
- Design token in `tailwind.config` o variabili CSS.
- Componenti accessibili: etichette, `aria-*`, focus visibile, niente testo dentro immagini.
- Niente dati personali reali, niente chiamate di rete.

---

## 11. Ordine di lavoro suggerito

1. Setup progetto (Vite, Tailwind, Router, PWA, `vercel.json`), cornice telefono su desktop, scelta ruolo.
2. **Anziano:** Home, Check-in → Conferma (con voce), SOS tieni premuto.
3. **Caregiver:** Stato, Avvisi, Avviso attivo con Segnali, Chiama simulata, i tre esiti.
4. Pannello demo e catena degli avvisi.
5. **Contatto senza app:** pagina `/r/:id`.
6. **Anziano:** Cosa condivido con Riepilogo; Impostazioni (dimensione testo, conferma vocale).
7. **Caregiver esterno:** Turno, Assistito, Consegne.
8. Primo accesso (onboarding).
9. Cerchia, Turni, Diario, Impostazioni caregiver.
10. Rifinitura: animazioni morbide, stati vuoti, revisione testi con il tono di voce.

Dopo ogni passo: verifica su 390 px di larghezza, commit, push.

---

## 12. Il gap che il prototipo deve far vedere

Il competitor diretto (Snug Safety) si ferma all'avviso. Gli indiretti (Life360, Seremy) coprono l'emergenza, ma con il tracciamento continuo o un dispositivo dedicato. Nessuno unisce **check-in, segnali passivi, verifica attiva e una cerchia che si attiva in sequenza**, senza hardware e senza sorveglianza.

I flussi da curare di più, perché raccontano questa differenza:
1. **Check-in mancato → avviso → segnali → chiamata con risposta automatica → esito.**
2. **Catena degli avvisi** fino al contatto senza app che risponde dall'SMS.
3. **Cosa condivido:** l'anziano decide cosa, con chi, e l'SOS resta sempre attivo.

---

## 13. Decisioni prese durante lo sviluppo

- **Colori (prima della brand identity):** bianco freddo con accento blu **`#2A49A6`** (= `oklch(0.439 0.154 266)`). Tutte le sfumature (scala `accent-50…950`, neutri, linee, ombre) sono ricavate in **OKLCH** dalla stessa tinta 266, variando solo luminosità e croma. Sostituisce il rosso morbido usato all'inizio. Salvia per la conferma, ambra per l'urgenza media, rosso SOS (`oklch(0.53 0.21 25)`) solo nelle schermate SOS e nell'urgenza «alta». Tutti i token sono in `src/index.css`; i contrasti testo/sfondo sono verificati AA.
- **UI (riferimenti Mobbin):** card bianche con bordo sottile e ombra leggera, titoli di sezione in frase normale, impostazioni raggruppate in un'unica lista con divisori, tab bar a pillola sospesa, settimana dei buongiorno a pallini in «Oggi» del caregiver.
- **Brand identity (dic. 2026):** riferimento in `docs/brand/brand-identity.md`. Segno a mano (punto + tre anelli) in `src/components/Logo.tsx` (tracciato in `segno.ts`); nell'SOS resta solo il punto (`<Logo dot />`). Wordmark minuscolo in Urbanist 600, tracking −0.04em (classe `.wordmark`).
- **Font:** Urbanist per marchio e titoli (`h1`, `h2`, `.section-title`), Atkinson Hyperlegible Next per i testi. Inclusi con `@fontsource-variable`, niente Google Fonts, così l'app non fa chiamate di rete.
- **Colori brand:** cobalto `#2A49A6`, fondo `#F8FAFD`, superficie `#EEF2F7`, inchiostro `#141A24`, grigio `#5A6476`, linee `#DCE2EA`, SOS `#D7261E`. Ombre quasi piatte.
- **Testi essenziali (dic. 2026):** niente frasette di spiegazione, sottotitoli, eyebrow o testo di riempimento. Ogni schermata ha titolo, dati e azioni. Le voci di «Cosa condivido» e delle impostazioni sono solo etichetta + interruttore. Questa regola vale più della §5 «Se lo attivi, la cerchia vedrà…».
- **Store:** Zustand con `persist` su `localStorage` (chiave `cerchio-demo-v3`).
- **Un dispositivo:** lo stato è condiviso tra ruoli sullo stesso browser; due telefoni diversi non si sincronizzano (nessun backend).
- **Cambio ruolo:** dal pannello demo, sempre raggiungibile (a fianco della cornice su desktop, icona discreta in alto a destra su telefono).
- **Primo accesso:** si avvia solo dalla schermata di scelta del ruolo; l'app parte già con i dati di Maria.
- **Catena degli avvisi:** il passaggio automatico al contatto successivo userà un timer accelerato di circa 8 secondi per contatto.
- **Turni demo:** Elena ha turni lun-mer-ven 9–13 e, per la demo, sempre anche un turno oggi. Gli avvisi la mettono prima nella catena solo dopo «Sono qui, inizio il turno».
- **Esterno:** tab Turno · Maria, Profilo dall'header. Gli avvisi del turno compaiono nella tab Turno e usano le stesse schermate del caregiver (con «Sono qui» in più). La nota per la famiglia si scrive solo a fine turno; «Segnala un problema» è un pulsante nel Turno in corso. Nella tab Maria ci sono anche i contatti della famiglia e le note dei turni precedenti.
- **App semplificata (dic. 2026):** il caregiver ha 3 tab invece di 5: **Oggi · Avvisi · Cerchia**. Lo Stato si chiama «Oggi»; il Diario diventa «Storico» e si apre dalla settimana dei buongiorno; i Turni diventano «Turni di Elena» dentro Cerchia. Nell'avviso restano in vista segnali, Chiama e i tre esiti (più il conto alla rovescia della catena); la catena completa e il registro stanno in «Dettagli». La risposta automatica si decide in «Cosa condivido», non più nelle Impostazioni di Maria. Le vecchie rotte rimandano alle nuove.
- **Modifiche del caregiver:** dalle Impostazioni caregiver si applicano subito e Maria riceve un avviso; compaiono tra le ultime modifiche in Cerchia.
- **Primo accesso:** i campi sono già compilati con i dati di Maria; alla fine i dati demo ripartono con le scelte fatte (modalità, orario, contatti e ordine, farmaci). Il nome dell'anziana resta Maria Rossi nel resto dell'app.
- **Chiamate:** la stessa schermata simulata serve per chiamare Maria (con risposta automatica dopo un avviso) e per chiamare un contatto. Durante una chiamata a Maria, passando al ruolo Anziano si vede il lato di Maria.
- **Lingua del codice:** nomi tecnici e commit in inglese per convenzione; testi dell'interfaccia in italiano.
- **Testi:** il codice usa nomi di dominio in italiano dove coincidono con le schermate (es. `AnzianoHome`, `Avvisi`), per restare leggibile accanto al brief.
