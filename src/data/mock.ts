import type { ActionLogEntry, CaregiverPrefs, CheckIn, Contact, Elder, ElderSettings, Handover, Med, MedLogEntry, Phone, Sharing, Shift } from './types'
import { addDaysKey, dateKey, minutesAgo, atTime } from '../lib/time'

/** Dati finti e credibili. Nessun dato personale reale. */

export const elder: Elder = {
  name: 'Maria Rossi',
  shortName: 'Maria',
  age: 81,
  city: 'Bologna',
  address: 'Via del Pratello 12, Bologna',
  familyName: 'la mamma',
}

/** In ordine di avviso. */
export const contacts: Contact[] = [
  {
    id: 'giulia',
    name: 'Giulia',
    relation: 'figlia',
    kind: 'familiare',
    channel: 'app',
    isPrimary: true,
    note: 'Caregiver principale',
    phone: '+39 333 000 0001',
  },
  {
    id: 'paolo',
    name: 'Paolo',
    relation: 'figlio',
    kind: 'familiare',
    channel: 'app',
    note: 'Vive a Milano',
    phone: '+39 333 000 0002',
  },
  {
    id: 'anna',
    name: 'Anna',
    relation: 'vicina di casa',
    kind: 'vicino',
    channel: 'sms',
    note: 'Ha le chiavi · senza app',
    phone: '+39 333 000 0003',
  },
  {
    id: 'elena',
    name: 'Elena',
    relation: 'badante',
    kind: 'esterno',
    channel: 'app',
    note: 'Turni lun · mer · ven, 9:00–13:00',
    phone: '+39 333 000 0004',
    accessUntil: addDaysKey(90),
    availability: [1, 3, 5],
  },
]

export const meds: Med[] = [
  { id: 'pressione', name: 'Pastiglia della pressione', time: '08:30' },
  { id: 'vitd', name: 'Vitamina D', time: '20:00' },
]

export const instructions =
  'Le chiavi sono nella cassetta della posta di Anna. Maria di mattina è spesso in giardino.'

/** Istruzioni per chi entra in casa (esterni, vicini). */
export const houseNotes = [
  { title: 'Chiavi', text: 'Sono nella cassetta della posta di Anna, al piano terra.' },
  { title: 'Abitudini', text: 'Di mattina Maria è spesso in giardino. Le piace il caffè con poco zucchero.' },
  { title: 'Medico di base', text: 'Dott.ssa Bianchi · 051 000 0000 (numero finto)' },
]

export const ME_EXTERNAL = 'elena'

export const defaultPrefs: CaregiverPrefs = { changes: true, meds: true, shifts: true, summary: false }

/**
 * Turni di Elena: lun, mer, ven 9:00–13:00, da due settimane fa a tre settimane avanti.
 * Per la demo c'è sempre un turno anche oggi.
 */
export function seedShifts(): Shift[] {
  const out: Shift[] = []
  for (let i = -14; i <= 21; i++) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    if (i !== 0 && ![1, 3, 5].includes(d.getDay())) continue
    const date = dateKey(d)
    const past = i < 0
    out.push({
      id: `s-${date}`,
      contactId: ME_EXTERNAL,
      date,
      start: '09:00',
      end: '13:00',
      status: past ? 'concluso' : 'previsto',
      startedAt: past ? atTime(d, '08:56').toISOString() : undefined,
      endedAt: past ? atTime(d, '13:02').toISOString() : undefined,
    })
  }
  return out
}

export function seedHandovers(shifts: Shift[]): Handover[] {
  const done = shifts.filter((s) => s.status === 'concluso').slice(-2).reverse()
  const texts = [
    'Pressione presa alle 9:10. Abbiamo fatto due passi in giardino, era di buon umore.',
    'Ha pranzato bene. Mi ha chiesto di ricordarvi il pane per domani.',
  ]
  return done.map((s, i) => ({ id: `h-${i}`, at: s.endedAt!, author: ME_EXTERNAL, text: texts[i], kind: 'nota' as const }))
}

export const defaultSettings: ElderSettings = {
  checkinTime: '09:00',
  checkinReminder: true,
  textSize: 'normale',
  voice: true,
  autoAnswer: true,
  mode: 'autonoma',
}

export const defaultSharing: Sharing = {
  what: { checkin: true, inattivita: true, farmaci: true, posizioneSos: true },
  who: { giulia: 'tutto', paolo: 'tutto', anna: 'avvisi', elena: 'tutto' },
}

/** Ogni contatto ha questi millisecondi per rispondere, poi l'avviso passa al successivo (demo accelerata). */
export const CHAIN_STEP_MS = 8000

/** Chi "sono" quando uso l'app come caregiver. */
export const ME_CAREGIVER = 'giulia'

/** Storico dei giorni passati, generato rispetto a oggi. */
export function seedHistory(): {
  checkins: CheckIn[]
  medLog: MedLogEntry[]
  phone: Phone
  actionLog: ActionLogEntry[]
} {
  const times = ['08:42', '09:05', '08:37', '08:51', '09:12', '08:48']
  const checkins: CheckIn[] = []
  const medLog: MedLogEntry[] = []
  times.forEach((t, i) => {
    const day = new Date()
    day.setDate(day.getDate() - (i + 1))
    const at = atTime(day, t)
    checkins.push({ id: `c-${i}`, date: dateKey(day), at: at.toISOString(), status: 'bene' })
    medLog.push({ medId: 'pressione', date: dateKey(day), status: 'presa', at: atTime(day, '08:34').toISOString() })
    medLog.push({ medId: 'vitd', date: dateKey(day), status: 'presa', at: atTime(day, '20:10').toISOString() })
  })
  const actionLog: ActionLogEntry[] = checkins.map((c) => ({ id: `l-${c.id}`, at: c.at, who: 'Maria', text: 'Ha dato il buongiorno: sto bene.' }))
  return {
    checkins,
    medLog,
    phone: { lastMovedAt: minutesAgo(18).toISOString(), battery: 64 },
    actionLog,
  }
}
