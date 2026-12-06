# Cerchio — prototipo

Webapp cliccabile, mobile-first, per la tesi su **Cerchio**: il buongiorno di ogni giorno per chi vive da solo e per la sua famiglia.
Solo frontend, dati finti, stato salvato nel `localStorage` del browser. Il brief completo è in [`CLAUDE.md`](./CLAUDE.md).

## Avvio

```bash
npm install
npm run dev
```

### Provarla sul telefono (stessa rete Wi-Fi)

```bash
npm run dev -- --host
```

Apri dal telefono l'indirizzo `http://192.168.x.x:5173` che Vite stampa. Se non si apre, controlla che il firewall del PC consenta la porta 5173.

## Pubblicarla su Vercel

1. Su vercel.com → **Add New Project** → importa questo repository.
2. Vercel riconosce Vite da solo (build `npm run build`, output `dist`). Non serve cambiare nulla.
3. `vercel.json` rimanda già tutte le rotte a `index.html`, così i link diretti (es. `/r/123`) funzionano.
4. Ogni push su `main` aggiorna il sito.

Dal telefono puoi poi «Aggiungi a schermata Home»: l'app si apre a tutto schermo (PWA).

## Come si usa la demo

- **Scelta del ruolo** all'avvio: Maria (anziana), Giulia (figlia, caregiver), Elena (badante), Anna (vicina senza app).
- **Pannello demo**: su desktop è sempre visibile a fianco del telefono; su telefono si apre dall'icona discreta (beuta) in alto a destra. Da lì cambi ruolo, scegli la modalità di Maria (autonoma o assistita) e fai scattare gli eventi (promemoria, buongiorno mancato, telefono fermo, SOS, SMS ad Anna, Elena in ritardo, reset).
- **Catena degli avvisi**: se nessuno risponde, l'avviso passa da solo al contatto successivo dopo circa 8 secondi (in un'app vera sarebbero minuti). Durante una chiamata la catena si ferma.
- **Mappa dell'app**: `/sitemap` è lo user flow di tutta l'app, da sinistra a destra, con link alle rotte.
- **Flow schermata per schermata**: `/flow` mette in fila le schermate vere dei flow principali, con la freccia e l'azione che porta alla successiva. Si stampa in A4 orizzontale. Le foto sono in `public/flows/`: dopo una modifica all'interfaccia si rifanno con `npm run build`, `npx vite preview --port 4179` e `npm run flows`.
- **Versioni salvate**: `/v1/` è l'app prima della semplificazione, `/v2/` quella semplificata; `/` è sempre l'ultima. Ogni copia ha i suoi dati demo. Per salvarne un'altra: `scripts/snapshot.sh v3 "Versione 3 · …"`, poi aggiungila in `src/lib/base.ts` (`savedVersions`) e in `vercel.json`.
- Lo stato è condiviso tra i ruoli **sullo stesso browser**: un'azione fatta come Maria si vede passando a Giulia.

## Struttura

```
src/
  copy.ts              tutti i testi dell'interfaccia
  index.css            design token (colori, raggi, font, animazioni)
  data/                tipi e dati finti
  store/useStore.ts    stato condiviso (Zustand + localStorage)
  components/          Button, Card, HoldButton, TabBar, NotificationBanner, CallOverlay…
  features/
    ruolo/             scelta del ruolo
    anziano/           Home, check-in, SOS, La mia cerchia, Cosa condivido, Impostazioni
    caregiver/         Oggi, Storico, Avvisi, SOS attivo, Cerchia, Turni di Elena, Impostazioni
    esterno/           Turno (con fine turno e problemi), Maria, Profilo (Elena)
    sms/               Messaggi simulati e pagina /r/:id per il contatto senza app
    onboarding/        Primo accesso, passo per passo
    demo/              pannello demo
```

## Stato dei lavori

- [x] 1. Setup, cornice telefono, scelta ruolo, PWA, `vercel.json`
- [x] 2. Anziano: Home, check-in → conferma (con voce), «Non sto bene», SOS tieni premuto
- [x] 3. Caregiver: Stato, Avvisi, avviso attivo con segnali, chiamata simulata, tre esiti, SOS attivo
- [x] 4. Catena degli avvisi automatica (circa 8 s per contatto), pannello demo con modalità autonoma/assistita
- [x] 5. Contatto senza app: Messaggi simulati (`/sms`) e pagina di risposta `/r/:id`
- [x] 6. Anziano: Cosa condivido con riepilogo e annulla, pausa del buongiorno; Impostazioni (testo, voce, orario, farmaci, risposta automatica); richieste di modifica per il caregiver
- [x] 7. Caregiver esterno: turno (Sono qui, fine turno con consegna), assistito (solo durante il turno e solo ciò che Maria condivide), farmaci del turno, istruzioni, consegne e problemi, famiglia, profilo con accesso a tempo; avvisi in turno come primo contatto; ritardo di 30 minuti dal pannello demo
- [x] 8. Primo accesso: account, cerchia, QR finto con «Simula scansione», consenso di Maria, modalità, contatti e ordine, orario, farmaci, «La cerchia è attiva»
- [x] 9. Cerchia (riordino, inviti nei tre modi, togli contatto), Turni (calendario, aggiungi/modifica, consegne), Diario (buongiorno, farmaci, azioni), Impostazioni caregiver (notifiche, impostazioni di Maria, account, esci); La mia cerchia lato anziano con chiamata
- [x] 10. Rifinitura: nuova palette blu in OKLCH, componenti più puliti, stati vuoti, lato di Maria nella chiamata con risposta automatica
