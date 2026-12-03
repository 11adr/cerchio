export type Role = 'anziano' | 'caregiver' | 'esterno' | 'sms'

export type ContactKind = 'familiare' | 'vicino' | 'esterno'
export type ContactChannel = 'app' | 'sms'

export interface Contact {
  id: string
  name: string
  relation: string // "figlia", "vicina di casa"…
  kind: ContactKind
  channel: ContactChannel
  isPrimary?: boolean
  note?: string // "ha le chiavi", "vive a Milano"
  phone: string // finto
  /** caregiver esterno: accesso valido fino a (YYYY-MM-DD) */
  accessUntil?: string
  /** caregiver esterno: giorni disponibili (0 = domenica) */
  availability?: number[]
}

export interface Elder {
  name: string
  shortName: string
  age: number
  city: string
  address: string
  /** come la chiama la famiglia nei testi ("la mamma") */
  familyName: string
}

export interface Med {
  id: string
  name: string
  time: string // "08:30"
}

export type MedStatus = 'presa' | 'piu-tardi' | 'confermata-esterno'

export interface MedLogEntry {
  medId: string
  date: string // YYYY-MM-DD
  status: MedStatus
  at: string // ISO
}

export type CheckInStatus = 'bene' | 'non-bene'

export interface CheckIn {
  id: string
  date: string // YYYY-MM-DD
  at: string // ISO
  status: CheckInStatus
  wantsCall?: boolean
}

export type AlertType =
  | 'checkin-mancato'
  | 'inattivita'
  | 'sos'
  | 'farmaco'
  | 'non-sta-bene'

export type Urgency = 'bassa' | 'media' | 'alta'
export type AlertStatus = 'attivo' | 'preso-in-carico' | 'chiuso'

export interface AlertLogEntry {
  at: string
  text: string
}

export interface Alert {
  id: string
  type: AlertType
  urgency: Urgency
  status: AlertStatus
  createdAt: string
  /** contatti da avvisare, in ordine (calcolata alla creazione) */
  chain: string[]
  /** indice in `chain` del contatto avvisato ora */
  chainIndex: number
  /** quando è stato avvisato il contatto attuale (per il passaggio automatico) */
  notifiedAt: string
  /** tutta la catena è stata avvisata e nessuno ha preso in carico */
  exhausted?: boolean
  /** chi ha preso in carico è arrivato (Sono qui) */
  arrivedAt?: string
  /** contatti che hanno risposto «Non posso» */
  declinedBy?: string[]
  /** l'avviso passa lungo la catena? (il farmaco no) */
  escalates: boolean
  medId?: string
  takenBy?: string // contact id
  closedBy?: string // contact id o 'anziano'
  closedAt?: string
  log: AlertLogEntry[]
}

export interface Phone {
  lastMovedAt: string // ISO
  battery: number // 0–100
}

export type TextSize = 'normale' | 'grande' | 'molto-grande'
export type Mode = 'autonoma' | 'assistita'

export interface ElderSettings {
  checkinTime: string // "09:00"
  checkinReminder: boolean
  textSize: TextSize
  voice: boolean
  autoAnswer: boolean
  mode: Mode
  /** buongiorno in pausa fino a questa data (YYYY-MM-DD), inclusa */
  pausedUntil?: string
}

/** Cosa condivide l'anziano. L'SOS non compare: è sempre attivo. */
export interface SharingWhat {
  checkin: boolean
  inattivita: boolean
  farmaci: boolean
  posizioneSos: boolean
}

/** «tutto» = stato di ogni giorno + avvisi; «avvisi» = solo quando serve */
export type ShareLevel = 'tutto' | 'avvisi'

export interface Sharing {
  what: SharingWhat
  who: Record<string, ShareLevel>
}

export interface ChangePatch {
  settings?: Partial<ElderSettings>
  sharing?: Sharing
  meds?: Med[]
}

export type ChangeStatus = 'in-attesa' | 'applicata' | 'rifiutata' | 'annullata'

/** Una modifica alle impostazioni dell'anziano: applicata subito (autonoma) o richiesta (assistita). */
export interface ChangeRequest {
  id: string
  createdAt: string
  summary: string[]
  patch: ChangePatch
  previous: ChangePatch
  status: ChangeStatus
  decidedAt?: string
  /** chi ha fatto la modifica: assente = l'anziano */
  by?: string
}

export interface NotificationAction {
  label: string
  /** id dell'azione gestita da NotificationBanner */
  action: 'checkin-bene' | 'farmaco-presa' | 'farmaco-tardi' | 'apri'
  payload?: string
}

export interface AppNotification {
  id: string
  role: Role
  app: string // "Cerchio", "Messaggi"
  title: string
  body: string
  /** tocco sul banner */
  to?: string
  actions?: NotificationAction[]
  createdAt: string
}

export interface ActionLogEntry {
  id: string
  at: string
  who: string // nome
  text: string
}

export type ShiftStatus = 'previsto' | 'in-corso' | 'concluso'

/** Turno di un caregiver esterno. */
export interface Shift {
  id: string
  contactId: string
  date: string // YYYY-MM-DD
  start: string // "09:00"
  end: string // "13:00"
  status: ShiftStatus
  startedAt?: string
  endedAt?: string
  /** il caregiver principale è stato avvisato del ritardo */
  late?: boolean
}

/** Consegna: una nota lasciata dall'esterno per la famiglia. */
export interface Handover {
  id: string
  at: string
  author: string // contact id
  text: string
  kind: 'nota' | 'problema'
}

export interface CaregiverPrefs {
  changes: boolean
  meds: boolean
  shifts: boolean
  summary: boolean
}
