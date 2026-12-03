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
- **Pannello demo**: su desktop è sempre visibile a fianco del telefono; su telefono si apre dall'icona discreta (beuta) in alto a destra. Da lì cambi ruolo, scegli la modalità di Maria (autonoma o assistita) e fai scattare gli eventi (promemoria, buongiorno mancato, telefono fermo, SOS, SMS ad Anna, reset).
- **Catena degli avvisi**: se nessuno risponde, l'avviso passa da solo al contatto successivo dopo circa 8 secondi (in un'app vera sarebbero minuti). Durante una chiamata la catena si ferma.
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
    anziano/           Home, check-in, conferma, SOS
    caregiver/         Stato, Avvisi, avviso attivo, SOS attivo
    sms/               Messaggi simulati e pagina /r/:id per il contatto senza app
    demo/              pannello demo
    esterno/ onboarding/   (prossimi passi)
```

## Stato dei lavori

- [x] 1. Setup, cornice telefono, scelta ruolo, PWA, `vercel.json`
- [x] 2. Anziano: Home, check-in → conferma (con voce), «Non sto bene», SOS tieni premuto
- [x] 3. Caregiver: Stato, Avvisi, avviso attivo con segnali, chiamata simulata, tre esiti, SOS attivo
- [x] 4. Catena degli avvisi automatica (circa 8 s per contatto), pannello demo con modalità autonoma/assistita
- [x] 5. Contatto senza app: Messaggi simulati (`/sms`) e pagina di risposta `/r/:id`
- [x] 6. Anziano: Cosa condivido con riepilogo e annulla, pausa del buongiorno; Impostazioni (testo, voce, orario, farmaci, risposta automatica); richieste di modifica per il caregiver
- [ ] 7. Caregiver esterno
- [ ] 8. Primo accesso
- [ ] 9. Cerchia, Turni, Diario, Impostazioni caregiver
- [ ] 10. Rifinitura
