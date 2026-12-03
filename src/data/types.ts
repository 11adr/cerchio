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
  /** indice nell'ordine degli avvisi del contatto avvisato ora */
  chainIndex: number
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
}

export interface NotificationAction {
  label: string
  /** id dell'azione gestita da NotificationBanner */
  action: 'checkin-bene' | 'checkin-apri' | 'farmaco-presa' | 'farmaco-tardi' | 'apri-avviso' | 'apri'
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
