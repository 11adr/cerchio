/**
 * Mappa dell'app per il design delle schermate e per la tesi.
 * Non è interfaccia per chi usa Cerchio: è documentazione, per questo i testi stanno qui e non in copy.ts.
 * Tienila allineata alle rotte in App.tsx.
 */

export type Who = 'anziano' | 'caregiver' | 'esterno' | 'sms' | 'sistema'

export interface Screen {
  name: string
  /** rotta; con «:id» serve un avviso aperto, quindi non è un link diretto */
  path?: string
  note?: string
  /** comparirebbe da sola in un'app vera (notifica, chiamata): nel prototipo è simulata */
  auto?: boolean
  children?: Screen[]
}

export interface Area {
  id: string
  who: Who
  title: string
  person: string
  intro: string
  screens: Screen[]
}

export const areas: Area[] = [
  {
    id: 'ingresso',
    who: 'sistema',
    title: 'Ingresso',
    person: 'Prototipo',
    intro: 'Nessun login: si sceglie con chi provare l’app. Il primo accesso si avvia da qui.',
    screens: [
      { name: 'Scelta del ruolo', path: '/', note: 'Maria · Giulia · Elena · Anna' },
      {
        name: 'Primo accesso',
        path: '/primo-accesso',
        note: 'Dal telefono di Giulia, con Maria accanto',
        children: [
          { name: '1 · Il tuo account' },
          { name: '2 · Per chi è la cerchia' },
          { name: '3 · Collega il telefono di Maria', note: 'QR finto, «Simula scansione»' },
          { name: '4 · Consenso di Maria', note: 'Sul telefono di Maria' },
          { name: '5 · Modalità', note: 'Autonoma o assistita' },
          { name: '6 · Chi c’è, se serve', note: 'Contatti e ordine degli avvisi' },
          { name: '7 · Orario del buongiorno' },
          { name: '8 · Farmaci', note: 'Facoltativo' },
          { name: 'La cerchia è attiva', note: '→ Stato del caregiver' },
        ],
      },
      { name: 'Pannello demo', note: 'Cambio ruolo, modalità di Maria, eventi simulati, reset' },
    ],
  },
  {
    id: 'anziano',
    who: 'anziano',
    title: 'Anziano',
    person: 'Maria, 81 anni',
    intro: 'Pochi elementi grandi, una sola azione principale per schermata.',
    screens: [
      { name: 'Promemoria del buongiorno', auto: true, note: '«Sto bene» direttamente dalla notifica' },
      { name: 'Promemoria del farmaco', auto: true, note: 'Presa · Più tardi' },
      { name: 'Chiamata con risposta automatica', auto: true, note: 'Solo dalla cerchia, solo dopo un avviso' },
      {
        name: 'Home',
        path: '/anziano',
        note: 'Il buongiorno di oggi in primo piano',
        children: [
          { name: 'Sto bene → Conferma', path: '/anziano/conferma', note: 'Letta anche a voce' },
          {
            name: 'Non sto bene',
            path: '/anziano/non-bene',
            note: 'Vuoi che qualcuno ti chiami?',
            children: [{ name: 'Conferma', path: '/anziano/non-bene/fatto' }],
          },
          {
            name: 'SOS',
            path: '/anziano/sos',
            note: 'Tieni premuto 3 secondi → Avviso inviato → Aiuto in arrivo',
          },
          {
            name: 'La mia cerchia',
            path: '/anziano/cerchia',
            children: [{ name: 'Scheda contatto → Chiama', path: '/anziano/cerchia/giulia' }],
          },
          {
            name: 'Cosa condivido',
            path: '/anziano/condivido',
            note: 'Cosa · Con chi · Pausa del buongiorno. L’SOS è sempre attivo',
            children: [{ name: 'Riepilogo → Fatto (o richiesta) → Annulla' }],
          },
          {
            name: 'Impostazioni',
            path: '/anziano/impostazioni',
            note: 'Testo, voce e promemoria cambiano subito',
            children: [
              { name: 'Orario del buongiorno', path: '/anziano/impostazioni/orario' },
              { name: 'I miei farmaci', path: '/anziano/impostazioni/farmaci' },
              { name: 'Risposta automatica', path: '/anziano/impostazioni/risposta' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'caregiver',
    who: 'caregiver',
    title: 'Caregiver',
    person: 'Giulia, la figlia',
    intro: 'Tab bar: Stato · Avvisi · Cerchia · Turni · Diario. Impostazioni dall’header.',
    screens: [
      { name: 'Notifiche di avviso, cambi e turni', auto: true },
      {
        name: 'Stato',
        path: '/caregiver',
        note: 'Buongiorno, ultimi 7 giorni, farmaci, telefono, batteria. Solo ciò che Maria condivide',
      },
      {
        name: 'Avvisi',
        path: '/caregiver/avvisi',
        note: 'Aperti per urgenza, storico',
        children: [
          {
            name: 'Avviso attivo',
            path: '/caregiver/avvisi/:id',
            note: 'Segnali · Chiama la mamma · Tutto a posto · Vado io · Avvisa il prossimo · Chi è avvisato',
          },
          { name: 'SOS attivo', path: '/caregiver/sos/:id', note: 'Posizione · Chiama · 112 · Vado io' },
        ],
      },
      {
        name: 'Cerchia',
        path: '/caregiver/cerchia',
        children: [
          { name: 'Richieste di modifica', note: 'Conferma · Parliamone (modalità assistita)' },
          { name: 'Ordine degli avvisi', note: 'Riordinabile' },
          { name: 'Invita un contatto', note: 'Familiare · Caregiver esterno · Senza app' },
        ],
      },
      { name: 'Turni', path: '/caregiver/turni', note: 'Calendario, aggiungi o modifica, ritardi, consegne' },
      { name: 'Diario', path: '/caregiver/diario', note: 'Buongiorno · Farmaci · Azioni' },
      {
        name: 'Impostazioni',
        path: '/caregiver/impostazioni',
        note: 'Notifiche, account, esci',
        children: [{ name: 'Impostazioni di Maria', path: '/caregiver/impostazioni/maria', note: 'Orario, modalità, pausa, farmaci' }],
      },
    ],
  },
  {
    id: 'esterno',
    who: 'esterno',
    title: 'Caregiver esterno',
    person: 'Elena, la badante',
    intro: 'Accesso a tempo. Avvisi solo durante il turno, e allora è la prima. Non cambia le impostazioni di Maria.',
    screens: [
      {
        name: 'Turno',
        path: '/esterno',
        note: 'Turno di oggi → Sono qui, inizio il turno. Prossimi turni',
        children: [
          {
            name: 'Avviso del turno',
            path: '/esterno/avvisi/:id',
            note: 'Vado io → Sono qui → Tutto a posto · Avvisa il prossimo',
          },
          { name: 'SOS', path: '/esterno/sos/:id' },
          { name: 'Fine turno → Consegna', path: '/esterno/fine' },
        ],
      },
      {
        name: 'Maria',
        path: '/esterno/assistito',
        note: 'Stato di oggi solo in turno · Farmaci del turno → «Confermo che l’ha presa» · Istruzioni',
      },
      { name: 'Consegne', path: '/esterno/consegne', note: 'Nota per la famiglia · Segnala un problema · Note precedenti' },
      { name: 'Famiglia', path: '/esterno/famiglia', note: 'Contatti → Chiama' },
      { name: 'Profilo', path: '/esterno/profilo', note: 'Accesso valido fino al · Disponibilità · Lascia la cerchia' },
    ],
  },
  {
    id: 'sms',
    who: 'sms',
    title: 'Contatto senza app',
    person: 'Anna, la vicina',
    intro: 'Niente da installare: un SMS con un link a una pagina web.',
    screens: [
      { name: 'SMS «Puoi passare a controllare?»', path: '/sms', auto: true, note: 'App Messaggi simulata' },
      {
        name: 'Pagina di risposta',
        path: '/r/:id',
        note: 'Cosa è successo, urgenza, indirizzo',
        children: [
          { name: 'Vado → Cosa fare → Sono qui', children: [{ name: 'Tutto a posto · Serve aiuto (112)' }] },
          { name: 'Non posso → «Nessun problema, avvisiamo qualcun altro.»' },
        ],
      },
    ],
  },
]

export interface FlowStep {
  who: Who
  label: string
  path?: string
}

export interface Flow {
  id: string
  title: string
  why: string
  /** come farlo partire nel prototipo */
  start: string
  steps: FlowStep[]
  alt?: string[]
  key?: boolean
}

export const flows: Flow[] = [
  {
    id: 'mancato',
    key: true,
    title: 'Buongiorno mancato → verifica → esito',
    why: 'Il cuore di Cerchio: cosa succede dopo l’avviso.',
    start: 'Pannello demo → Buongiorno mancato',
    steps: [
      { who: 'sistema', label: 'Il buongiorno non arriva' },
      { who: 'caregiver', label: 'Notifica', path: '/caregiver' },
      { who: 'caregiver', label: 'Avviso attivo: segnali', path: '/caregiver/avvisi' },
      { who: 'caregiver', label: 'Chiama la mamma' },
      { who: 'anziano', label: 'Risposta automatica in vivavoce' },
      { who: 'caregiver', label: 'Tutto a posto', path: '/caregiver/avvisi' },
    ],
    alt: ['Vado io → la cerchia sa che va Giulia → chiude quando l’ha vista', 'Avvisa il prossimo → passa a Paolo'],
  },
  {
    id: 'catena',
    key: true,
    title: 'Catena degli avvisi fino al contatto senza app',
    why: 'Una persona alla volta, finché qualcuno prende in carico.',
    start: 'Pannello demo → SMS ad Anna (oppure aspetta 8 s per contatto)',
    steps: [
      { who: 'caregiver', label: 'Giulia non risponde' },
      { who: 'caregiver', label: 'Paolo non risponde' },
      { who: 'sms', label: 'SMS ad Anna', path: '/sms' },
      { who: 'sms', label: 'Pagina di risposta' },
      { who: 'sms', label: 'Vado → Sono qui' },
      { who: 'sms', label: 'Tutto a posto' },
      { who: 'caregiver', label: 'La cerchia è aggiornata', path: '/caregiver/avvisi' },
    ],
    alt: ['Non posso → «Nessun problema, avvisiamo qualcun altro.» → contatto successivo', 'Nessuno risponde → Giulia: «Tutta la cerchia è stata avvisata»'],
  },
  {
    id: 'condivido',
    key: true,
    title: 'Cosa condivido',
    why: 'Maria decide cosa, con chi. L’SOS resta sempre attivo.',
    start: 'Maria → Cosa condivido',
    steps: [
      { who: 'anziano', label: 'Cambia cosa e con chi', path: '/anziano/condivido' },
      { who: 'anziano', label: 'Riepilogo' },
      { who: 'anziano', label: 'Conferma → Fatto' },
      { who: 'caregiver', label: 'Notifica della modifica', path: '/caregiver/cerchia' },
      { who: 'caregiver', label: 'Lo Stato mostra solo ciò che è condiviso', path: '/caregiver' },
    ],
    alt: [
      'Modalità assistita: Chiedi a Giulia → Cerchia → Conferma · Parliamone → Maria riceve l’esito',
      'In ogni momento: Annulla la modifica / Ritira la richiesta',
    ],
  },
  {
    id: 'quotidiano',
    title: 'Il buongiorno di ogni giorno',
    why: 'Il caso normale: un tocco, e la famiglia è tranquilla.',
    start: 'Pannello demo → Promemoria buongiorno',
    steps: [
      { who: 'anziano', label: 'Notifica «Come stai oggi?»' },
      { who: 'anziano', label: 'Sto bene', path: '/anziano' },
      { who: 'anziano', label: 'Conferma letta a voce', path: '/anziano/conferma' },
      { who: 'caregiver', label: '«Ha dato il buongiorno alle…»', path: '/caregiver' },
    ],
    alt: ['Non sto bene → Vuoi che qualcuno ti chiami? → Giulia riceve «Vorrebbe una chiamata»'],
  },
  {
    id: 'sos',
    title: 'SOS',
    why: 'Qui il tono diventa asciutto. La posizione esiste solo finché l’SOS è attivo.',
    start: 'Maria → SOS, oppure Pannello demo → SOS',
    steps: [
      { who: 'anziano', label: 'Tieni premuto 3 s', path: '/anziano/sos' },
      { who: 'anziano', label: 'Avviso inviato' },
      { who: 'caregiver', label: 'SOS attivo: posizione' },
      { who: 'caregiver', label: 'Vado io' },
      { who: 'anziano', label: 'Aiuto in arrivo' },
      { who: 'caregiver', label: 'Chiudi l’SOS → posizione spenta' },
    ],
    alt: ['Chiama il 112 (simulato)', 'Maria può annullare l’SOS'],
  },
  {
    id: 'turno',
    title: 'Il turno di Elena',
    why: 'L’esterno è il primo contatto solo quando è da Maria.',
    start: 'Elena → Sono qui, inizio il turno',
    steps: [
      { who: 'esterno', label: 'Sono qui, inizio il turno', path: '/esterno' },
      { who: 'caregiver', label: '«Elena ha iniziato il turno»' },
      { who: 'esterno', label: 'Conferma il farmaco', path: '/esterno/assistito' },
      { who: 'esterno', label: 'Avviso: Vado io → Sono qui' },
      { who: 'esterno', label: 'Fine turno → Consegna' },
      { who: 'caregiver', label: 'Consegna in Turni', path: '/caregiver/turni' },
    ],
    alt: ['Segnala un problema → Giulia riceve subito un avviso'],
  },
  {
    id: 'ritardo',
    title: 'Elena non arriva',
    why: 'Se il turno non parte entro 30 minuti, avvisiamo il caregiver principale.',
    start: 'Pannello demo → Elena in ritardo di 30 minuti',
    steps: [
      { who: 'sistema', label: '30 minuti senza «Sono qui»' },
      { who: 'caregiver', label: 'Notifica a Giulia' },
      { who: 'caregiver', label: 'Turni: Chiama Elena', path: '/caregiver/turni' },
      { who: 'esterno', label: 'Sono qui, inizio il turno', path: '/esterno' },
    ],
  },
  {
    id: 'farmaco',
    title: 'Farmaco non confermato',
    why: 'Urgenza bassa: niente catena, nessun allarme.',
    start: 'Pannello demo → Promemoria farmaco → Più tardi',
    steps: [
      { who: 'anziano', label: 'Promemoria → Più tardi' },
      { who: 'caregiver', label: 'Avviso a urgenza bassa', path: '/caregiver/avvisi' },
      { who: 'esterno', label: 'In turno: «Confermo che l’ha presa»', path: '/esterno/assistito' },
    ],
  },
  {
    id: 'onboarding',
    title: 'Primo accesso',
    why: 'La cerchia nasce insieme, con il consenso di Maria.',
    start: 'Scelta del ruolo → Primo accesso',
    steps: [
      { who: 'caregiver', label: 'Account e cerchia', path: '/primo-accesso' },
      { who: 'caregiver', label: 'Collega con il QR' },
      { who: 'anziano', label: 'Sono d’accordo' },
      { who: 'caregiver', label: 'Modalità, contatti, orario, farmaci' },
      { who: 'caregiver', label: 'La cerchia è attiva' },
    ],
  },
]

export const whoLabel: Record<Who, string> = {
  anziano: 'Maria',
  caregiver: 'Giulia',
  esterno: 'Elena',
  sms: 'Anna',
  sistema: 'Cerchio',
}
