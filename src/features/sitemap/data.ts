/**
 * Mappa dell'app per il design delle schermate e per la tesi.
 * Non è interfaccia per chi usa Cerchio: è documentazione, per questo i testi stanno qui e non in copy.ts.
 * Tienila allineata alle rotte in App.tsx.
 */

export type Who = 'anziano' | 'caregiver' | 'esterno' | 'sms' | 'sistema'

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
      { who: 'caregiver', label: 'Oggi mostra solo ciò che è condiviso', path: '/caregiver' },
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
      { who: 'caregiver', label: 'Cerchia → Turni di Elena: la consegna', path: '/caregiver/cerchia/turni' },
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
      { who: 'caregiver', label: 'Turni di Elena: Chiama Elena', path: '/caregiver/cerchia/turni' },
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
