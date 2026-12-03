import type { ActionLogEntry, CheckIn, Contact, Elder, ElderSettings, Med, MedLogEntry, Phone, Sharing } from './types'
import { dateKey, minutesAgo, atTime } from '../lib/time'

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
  },
]

export const meds: Med[] = [
  { id: 'pressione', name: 'Pastiglia della pressione', time: '08:30' },
  { id: 'vitd', name: 'Vitamina D', time: '20:00' },
]

export const instructions =
  'Le chiavi sono nella cassetta della posta di Anna. Maria di mattina è spesso in giardino.'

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
  return {
    checkins,
    medLog,
    phone: { lastMovedAt: minutesAgo(18).toISOString(), battery: 64 },
    actionLog: [],
  }
}
