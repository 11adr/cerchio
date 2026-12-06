/**
 * I flow di /flow: schermate vere, una dopo l'altra, con l'azione che porta alla successiva.
 * Le immagini stanno in public/flows/<flow>-<step>.jpg e si rifanno con `npm run flows`
 * (scripts/flows.cjs). Gli id dei passi devono restare allineati a quello script.
 */
import type { Who } from '../sitemap/data'

export interface Step {
  id: string
  who: Who
  /** nome della schermata */
  title: string
  /** cosa si vede, in una riga */
  note: string
  /** cosa si fa per passare alla schermata successiva */
  action?: string
  /** il punto segnato è da guardare, non da toccare */
  look?: boolean
}

export interface Path {
  label?: string
  steps: Step[]
}

export interface Flow {
  id: string
  title: string
  /** perché conta, in una o due frasi */
  why: string
  main: boolean
  paths: Path[]
}

export const flows: Flow[] = [
  {
    id: 'onboarding',
    title: 'Primo accesso',
    why: 'Giulia crea la cerchia dal suo telefono, con Maria accanto. Maria dà il consenso sul proprio telefono e insieme scelgono la modalità.',
    main: true,
    paths: [
      {
        steps: [
          { id: 'ruolo', who: 'sistema', title: 'Scelta del ruolo', note: 'Prima schermata del prototipo.', action: 'Tocca «Primo accesso»' },
          { id: 'account', who: 'caregiver', title: 'Account', note: 'Nome e telefono di chi crea la cerchia.', action: 'Tocca «Avanti»' },
          { id: 'persona', who: 'caregiver', title: 'Per chi è la cerchia', note: 'La persona da accompagnare e come la chiamano in famiglia.', action: 'Tocca «Avanti»' },
          { id: 'qr', who: 'caregiver', title: 'Collega il telefono', note: 'Sul telefono di Maria si inquadra il QR code.', action: 'Scansiona il QR, poi «Avanti»' },
          { id: 'consenso', who: 'anziano', title: 'Consenso di Maria', note: 'Il telefono passa a Maria: la scelta è sua.', action: 'Maria tocca «Sono d’accordo», poi «Avanti»' },
          { id: 'modalita', who: 'caregiver', title: 'Modalità', note: 'Autonoma o assistita, scelta insieme.', action: 'Scegli, poi «Avanti»' },
          { id: 'contatti', who: 'caregiver', title: 'Chi c’è, se serve?', note: 'Contatti e ordine degli avvisi, uno alla volta.', action: 'Riordina o aggiungi, poi «Avanti»' },
          { id: 'orario', who: 'caregiver', title: 'Orario del buongiorno', note: 'Se non arriva entro un’ora, la cerchia viene avvisata.', action: 'Scegli l’orario, poi «Avanti»' },
          { id: 'farmaci', who: 'caregiver', title: 'Promemoria farmaci', note: 'Facoltativo. Solo nome e orario.', action: 'Tocca «Avanti» (o «Salta»)' },
          { id: 'attiva', who: 'caregiver', title: 'La cerchia è attiva', note: 'Riepilogo delle scelte fatte.', action: 'Tocca «Vai alla cerchia»' },
          { id: 'stato', who: 'caregiver', title: 'Oggi', note: 'La home di Giulia: aspetta il primo buongiorno.' },
        ],
      },
    ],
  },
  {
    id: 'buongiorno',
    title: 'Accesso e buongiorno di Maria',
    why: 'Il gesto di ogni giorno. Un tocco, anche dalla notifica, e la cerchia sa che va tutto bene. Se Maria non sta bene, può chiedere di essere chiamata.',
    main: true,
    paths: [
      {
        steps: [
          { id: 'ruolo', who: 'sistema', title: 'Scelta del ruolo', note: 'Nel prototipo si entra scegliendo chi sei.', action: 'Tocca «Maria»' },
          { id: 'notifica', who: 'anziano', title: 'Promemoria (auto)', note: 'Alle 9 arriva «Come stai oggi?».', action: 'Tocca «Sto bene» nella notifica' },
          { id: 'conferma', who: 'anziano', title: 'Conferma', note: 'Testo grande, letto anche a voce.', action: 'Tocca «Torna alla home»' },
          { id: 'home-fatto', who: 'anziano', title: 'Home', note: 'Il buongiorno di oggi è fatto.' },
        ],
      },
      {
        label: 'Se Maria non sta bene',
        steps: [
          { id: 'home', who: 'anziano', title: 'Home', note: 'Una sola azione principale: il buongiorno.', action: 'Tocca «Non sto bene»' },
          { id: 'chiamare', who: 'anziano', title: 'Vuoi che qualcuno ti chiami?', note: 'Due risposte, nessun modulo.', action: 'Tocca «Sì, chiamatemi»' },
          { id: 'chiamata-chiesta', who: 'anziano', title: 'Conferma', note: 'Giulia è avvisata e la chiamerà.' },
        ],
      },
    ],
  },
  {
    id: 'condivido',
    title: 'Cosa condivido, e con chi',
    why: 'Maria decide cosa vede la cerchia e chi vede cosa. Ogni modifica passa da un riepilogo e si può annullare. L’SOS resta sempre attivo.',
    main: true,
    paths: [
      {
        label: 'Modalità autonoma',
        steps: [
          { id: 'home', who: 'anziano', title: 'Home', note: 'Le altre funzioni stanno sotto il buongiorno.', action: 'Tocca «Cosa condivido»' },
          { id: 'cosa', who: 'anziano', title: 'Cosa condivido', note: 'Ogni voce spiega cosa vedrà la cerchia.', action: 'Spegni «I farmaci»' },
          { id: 'con-chi', who: 'anziano', title: 'Con chi', note: 'Per ogni persona: tutto o solo gli avvisi.', action: 'Per Paolo scegli «Solo avvisi»' },
          { id: 'pausa', who: 'anziano', title: 'Pausa del buongiorno', note: 'Se Maria è via o ha ospiti.', action: 'Scegli «Tra 3 giorni», poi «Rivedi le modifiche»' },
          { id: 'riepilogo', who: 'anziano', title: 'Riepilogo', note: 'Ecco cosa cambia, in parole semplici.', action: 'Tocca «Conferma»' },
          { id: 'fatto', who: 'anziano', title: 'Fatto', note: 'La cerchia lo sa. Si può ancora annullare.' },
        ],
      },
      {
        label: 'Modalità assistita',
        steps: [
          { id: 'assistita', who: 'anziano', title: 'Impostazioni', note: 'Le voci per la cerchia hanno un lucchetto.', action: 'Tocca «Orario del buongiorno»' },
          { id: 'assistita-orario', who: 'anziano', title: 'Orario del buongiorno', note: 'Maria sceglie le 9:30.', action: 'Tocca «Rivedi le modifiche»' },
          { id: 'assistita-riepilogo', who: 'anziano', title: 'Riepilogo', note: 'Finché Giulia non conferma, resta tutto com’è.', action: 'Tocca «Chiedi a Giulia»' },
          { id: 'assistita-chiesto', who: 'anziano', title: 'Richiesta inviata', note: 'Si può ritirare.', action: 'Sul telefono di Giulia: Cerchia' },
          { id: 'giulia-richiesta', who: 'caregiver', title: 'Richieste di modifica', note: 'Giulia vede la richiesta di Maria.', action: 'Giulia tocca «Conferma»' },
          { id: 'maria-ok', who: 'anziano', title: 'Impostazioni', note: 'Il buongiorno ora è alle 9:30.', look: true },
        ],
      },
    ],
  },
  {
    id: 'mancato',
    title: 'Buongiorno mancato',
    why: 'Il cuore di Cerchio: dopo l’avviso Giulia vede i segnali, chiama la mamma con risposta automatica e sceglie un esito chiaro.',
    main: true,
    paths: [
      {
        steps: [
          { id: 'notifica', who: 'caregiver', title: 'Avviso (auto)', note: 'Oggi la mamma non ha ancora dato il buongiorno.', action: 'Tocca la notifica' },
          { id: 'avviso', who: 'caregiver', title: 'Avviso attivo', note: 'Urgenza e segnali: ultimo buongiorno, telefono, batteria.', action: 'Tocca «Chiama la mamma»' },
          { id: 'chiamata', who: 'caregiver', title: 'Chiamata (simulata)', note: 'Il telefono di Maria risponde da solo, in vivavoce.', action: 'Ascolta, poi chiudi la chiamata' },
          { id: 'esito', who: 'caregiver', title: 'Com’è andata?', note: 'Tutto a posto · Vado io · Avvisa il prossimo.', action: 'Tocca «Vado io»' },
          { id: 'preso', who: 'caregiver', title: 'Te ne occupi tu', note: 'La cerchia sa che Giulia sta andando.', action: 'Da Maria: «Tutto a posto, chiudi»' },
          { id: 'chiuso', who: 'caregiver', title: 'Avviso chiuso', note: 'Chi è avvisato e cosa è successo stanno in «Dettagli».' },
        ],
      },
    ],
  },
  {
    id: 'catena',
    title: 'La catena degli avvisi, fino ad Anna',
    why: 'Se nessuno risponde, l’avviso passa al contatto successivo, uno alla volta. Anna non ha l’app: le arriva un SMS con un link.',
    main: false,
    paths: [
      {
        steps: [
          { id: 'giulia', who: 'caregiver', title: 'Avviso a Giulia', note: 'Se Giulia non risponde, tra pochi secondi tocca a Paolo.', action: 'Tocca «Avvisa Paolo» (o aspetta)' },
          { id: 'paolo', who: 'caregiver', title: 'Tocca a Paolo', note: 'Conto alla rovescia verso Anna.', action: 'Nessuno risponde: tocca ad Anna', look: true },
          { id: 'sms', who: 'sms', title: 'SMS (auto)', note: '«Puoi passare a controllare?» con un link.', action: 'Anna tocca il link' },
          { id: 'pagina', who: 'sms', title: 'Pagina di risposta', note: 'Cosa è successo, urgenza, indirizzo. Senza installare nulla.', action: 'Tocca «Vado»' },
          { id: 'istruzioni', who: 'sms', title: 'Cosa fare', note: 'Chiavi, abitudini di Maria, quando chiamare il 112.', action: 'Arrivata: tocca «Sono qui»' },
          { id: 'sono-qui', who: 'sms', title: 'Sei da Maria', note: 'La cerchia lo sa. Com’è?', action: 'Tocca «Tutto a posto»' },
          { id: 'grazie', who: 'sms', title: 'Grazie, Anna', note: 'L’avviso si chiude per tutti.' },
        ],
      },
      {
        label: 'Se Anna non può',
        steps: [
          { id: 'pagina-b', who: 'sms', title: 'Pagina di risposta', note: 'Due risposte possibili.', action: 'Tocca «Non posso»' },
          { id: 'non-posso', who: 'sms', title: 'Nessun problema', note: 'Avvisiamo qualcun altro. Senza sensi di colpa.' },
        ],
      },
    ],
  },
  {
    id: 'sos',
    title: 'SOS',
    why: 'L’unico posto dove compare il rosso. Si attiva tenendo premuto, condivide la posizione solo finché l’SOS è aperto.',
    main: false,
    paths: [
      {
        steps: [
          { id: 'home', who: 'anziano', title: 'Home', note: 'L’SOS è sempre raggiungibile.', action: 'Tocca «SOS»' },
          { id: 'tieni', who: 'anziano', title: 'Tieni premuto', note: 'Un anello si riempie: niente tocchi per errore.', action: 'Tieni premuto 3 secondi' },
          { id: 'inviato', who: 'anziano', title: 'Avviso inviato', note: 'Testi asciutti. Posizione condivisa.', action: 'Sul telefono di Giulia' },
          { id: 'giulia', who: 'caregiver', title: 'Oggi', note: 'In alto la barra «SOS attivo».', action: 'Tocca «Vedi»' },
          { id: 'sos-attivo', who: 'caregiver', title: 'SOS attivo', note: 'Posizione, Chiama Maria, Chiama il 112.', action: 'Tocca «Vado io»' },
          { id: 'preso', who: 'caregiver', title: 'Vai tu', note: 'Maria sa che Giulia sta arrivando.', action: 'Sul telefono di Maria' },
          { id: 'aiuto', who: 'anziano', title: 'Aiuto in arrivo', note: 'Giulia sta arrivando.' },
        ],
      },
    ],
  },
  {
    id: 'turno',
    title: 'Il turno di Elena',
    why: 'La badante ha un accesso a tempo: durante il turno è la prima ad essere avvisata e lascia una consegna alla famiglia.',
    main: false,
    paths: [
      {
        steps: [
          { id: 'turno', who: 'esterno', title: 'Turno di oggi', note: 'Orario e indirizzo.', action: 'Tocca «Sono qui, inizio il turno»' },
          { id: 'in-corso', who: 'esterno', title: 'Turno in corso', note: 'Ora Elena è la prima ad essere avvisata.', action: 'Tocca la tab «Maria»' },
          { id: 'maria', who: 'esterno', title: 'Maria', note: 'Solo ciò che Maria condivide, farmaci del turno, istruzioni, famiglia.', action: 'Tocca «Confermo che l’ha presa», poi la tab «Turno»' },
          { id: 'fine', who: 'esterno', title: 'Turno', note: 'A fine mattina.', action: 'Tocca «Fine turno»' },
          { id: 'consegna', who: 'esterno', title: 'Fine turno', note: 'Due righe per la famiglia, con frasi pronte.', action: 'Tocca «Chiudi il turno»' },
          { id: 'concluso', who: 'esterno', title: 'Turno concluso', note: 'La famiglia ha ricevuto la consegna.' },
        ],
      },
      {
        label: 'Se c’è un problema durante il turno',
        steps: [
          { id: 'problema', who: 'esterno', title: 'Turno in corso', note: 'Il problema si segnala da qui, in qualsiasi momento.', action: 'Tocca «Segnala un problema»' },
          { id: 'problema-scrivi', who: 'esterno', title: 'Segnala un problema', note: 'Due righe. Giulia riceve subito un avviso.', action: 'Tocca «Invia»' },
          { id: 'problema-inviato', who: 'esterno', title: 'Inviato', note: 'Giulia è stata avvisata.' },
        ],
      },
    ],
  },
  {
    id: 'cerchia',
    title: 'Costruire la cerchia',
    why: 'Giulia decide l’ordine degli avvisi e invita nuove persone: con l’app, a tempo o solo via SMS.',
    main: false,
    paths: [
      {
        steps: [
          { id: 'stato', who: 'caregiver', title: 'Oggi', note: 'La home di Giulia.', action: 'Tocca la tab «Cerchia»' },
          { id: 'cerchia', who: 'caregiver', title: 'Cerchia', note: 'Richieste di modifica, contatti e ordine degli avvisi.', action: 'Sposta Anna più su' },
          { id: 'ordine', who: 'caregiver', title: 'Nuovo ordine', note: 'Anna ora viene avvisata prima di Paolo.', action: 'Tocca «Invita un contatto»' },
          { id: 'tipo', who: 'caregiver', title: 'Chi c’è, se serve?', note: 'Familiare, caregiver esterno o senza app.', action: 'Tocca «Senza app»' },
          { id: 'dati', who: 'caregiver', title: 'Dati del contatto', note: 'Nome, chi è per Maria, telefono.', action: 'Tocca «Invia l’invito»' },
          { id: 'inviato', who: 'caregiver', title: 'Invito inviato', note: 'Franca riceverà un SMS. Maria decide cosa condividere.', action: 'Tocca «Va bene»' },
          { id: 'nuova', who: 'caregiver', title: 'Cerchia', note: 'Franca è in fondo alla catena.', look: true },
        ],
      },
    ],
  },
]
