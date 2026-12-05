/**
 * User flow di Cerchio, come albero da sinistra a destra.
 * `join`: tutti i figli confluiscono in un nodo successivo (es. Cosa · Con chi · Pausa → Riepilogo).
 * Documentazione per il design e la tesi: tienilo allineato alle schermate.
 */
import type { Who } from './data'

export interface FlowNode {
  label: string
  kind?: 'start' | 'role' | 'section'
  who?: Who
  /** compare da sola in un'app vera (notifica, chiamata, SMS): simulata */
  auto?: boolean
  path?: string
  children?: FlowNode[]
  join?: FlowNode
}

const n = (label: string, ...children: FlowNode[]): FlowNode => (children.length ? { label, children } : { label })
const auto = (label: string, ...children: FlowNode[]): FlowNode => ({ ...n(label, ...children), auto: true })
const sec = (label: string, path: string | undefined, ...children: FlowNode[]): FlowNode => ({ ...n(label, ...children), kind: 'section', path })
const join = (label: string, items: string[], then: FlowNode): FlowNode => ({ label, children: items.map((x) => n(x)), join: then })

export const roles: FlowNode[] = [
  {
    label: 'Primo accesso',
    kind: 'role',
    who: 'sistema',
    path: '/primo-accesso',
    children: [
      n('Account',
        n('Per chi è la cerchia',
          n('Collega con il QR',
            n('Consenso di Maria',
              n('Modalità',
                n('Contatti e ordine',
                  n('Orario del buongiorno',
                    n('Farmaci', n('La cerchia è attiva')))))))))
    ],
  },
  {
    label: 'Maria · anziano',
    kind: 'role',
    who: 'anziano',
    path: '/anziano',
    children: [
      sec('Notifiche', undefined,
        auto('Promemoria buongiorno', n('Sto bene')),
        auto('Promemoria farmaco', n('Presa'), n('Più tardi')),
        auto('Chiamata della cerchia', n('Risposta automatica'))),
      sec('Buongiorno', '/anziano',
        n('Sto bene', n('Conferma a voce')),
        n('Non sto bene', n('Vuoi che ti chiamino?', n('Sì, chiamatemi'), n('No, va bene così')))),
      sec('SOS', '/anziano/sos', n('Tieni premuto 3 s', n('Avviso inviato', n('Aiuto in arrivo')))),
      sec('La mia cerchia', '/anziano/cerchia', n('Scheda contatto', n('Chiama'))),
      {
        ...sec('Cosa condivido', '/anziano/condivido'),
        children: [n('Cosa condivido'), n('Con chi'), n('Pausa buongiorno')],
        join: n('Riepilogo', n('Conferma', n('Annulla')), n('Chiedi a Giulia', n('Ritira'))),
      },
      sec('Impostazioni', '/anziano/impostazioni',
        n('Per te', n('Dimensione testo'), n('Conferma vocale'), n('Promemoria')),
        join('Per la cerchia', ['Orario', 'Farmaci', 'Risposta automatica'], n('Riepilogo'))),
    ],
  },
  {
    label: 'Giulia · caregiver',
    kind: 'role',
    who: 'caregiver',
    path: '/caregiver',
    children: [
      sec('Notifiche', undefined, auto('Avvisi e SOS'), auto('Modifiche di Maria'), auto('Turni di Elena')),
      sec('Stato', '/caregiver', n('Ultimo buongiorno'), n('Ultimi 7 giorni'), n('Farmaci di oggi'), n('Telefono e batteria')),
      sec('Avvisi', '/caregiver/avvisi',
        n('Avviso attivo',
          n('Segnali'),
          n('Chiama la mamma', n('Risposta automatica')),
          n('Tutto a posto'),
          n('Vado io', n('Chiudi l’avviso')),
          n('Avvisa il prossimo')),
        n('SOS attivo', n('Posizione'), n('Chiama'), n('Chiama 112'), n('Vado io', n('Chiudi l’SOS'))),
        n('Storico')),
      sec('Cerchia', '/caregiver/cerchia',
        n('Richieste di modifica', n('Conferma'), n('Parliamone')),
        n('Ordine degli avvisi'),
        join('Invita un contatto', ['Familiare', 'Caregiver esterno', 'Senza app'], n('Invito inviato'))),
      sec('Turni', '/caregiver/turni',
        n('Calendario', n('Aggiungi turno'), n('Modifica turno')),
        n('Elena in ritardo', n('Chiama Elena')),
        n('Consegne')),
      sec('Diario', '/caregiver/diario', n('Buongiorno'), n('Farmaci'), n('Azioni')),
      sec('Impostazioni', '/caregiver/impostazioni',
        n('Notifiche'),
        join('Impostazioni di Maria', ['Orario', 'Modalità', 'Pausa', 'Farmaci'], n('Salva', n('Maria avvisata'))),
        n('Account'),
        n('Esci')),
    ],
  },
  {
    label: 'Elena · esterno',
    kind: 'role',
    who: 'esterno',
    path: '/esterno',
    children: [
      sec('Turno', '/esterno',
        n('Sono qui, inizio il turno',
          n('Avviso del turno', n('Vado io', n('Sono qui', n('Tutto a posto'), n('Avvisa il prossimo')))),
          n('Fine turno', n('Consegna'))),
        n('Prossimi turni')),
      sec('Maria', '/esterno/assistito',
        n('Stato di oggi'),
        n('Farmaci del turno', n('Confermo che l’ha presa')),
        n('Istruzioni')),
      {
        ...sec('Consegne', '/esterno/consegne'),
        children: [n('Nota per la famiglia'), n('Segnala un problema')],
        join: n('Invia', n('Giulia avvisata')),
      },
      sec('Famiglia', '/esterno/famiglia', n('Chiama')),
      sec('Profilo', '/esterno/profilo', n('Accesso a tempo'), n('Disponibilità'), n('Lascia la cerchia')),
    ],
  },
  {
    label: 'Anna · senza app',
    kind: 'role',
    who: 'sms',
    path: '/sms',
    children: [
      { ...sec('SMS', '/sms'), auto: true, children: [
        n('Pagina di risposta',
          n('Vado', n('Cosa fare', n('Sono qui', n('Tutto a posto'), n('Serve aiuto', n('Chiama il 112'))))),
          n('Non posso', n('Avvisiamo qualcun altro'))),
      ] },
    ],
  },
]

export const tree = (only?: string): FlowNode => ({
  label: 'Start',
  kind: 'start',
  children: [
    {
      label: 'Scelta del ruolo',
      path: '/',
      children: only ? roles.filter((r) => r.label === only) : roles,
    },
  ],
})
