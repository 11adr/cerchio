import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { copy } from '../copy'
import { contacts as mockContacts, defaultSettings, elder, meds as mockMeds, seedHistory } from '../data/mock'
import type {
  ActionLogEntry,
  Alert,
  AlertType,
  AppNotification,
  CheckIn,
  CheckInStatus,
  Contact,
  ElderSettings,
  Med,
  MedLogEntry,
  MedStatus,
  Phone,
  Role,
  Urgency,
} from '../data/types'
import { minutesAgo, todayKey } from '../lib/time'

const uid = () => Math.random().toString(36).slice(2, 10)
const now = () => new Date().toISOString()

const URGENCY: Record<AlertType, Urgency> = {
  sos: 'alta',
  'checkin-mancato': 'media',
  inattivita: 'media',
  'non-sta-bene': 'media',
  farmaco: 'bassa',
}

/** Il farmaco non confermato non passa lungo la catena. Nemmeno «non sto bene»: chiama il caregiver principale. */
const ESCALATES: Record<AlertType, boolean> = {
  sos: true,
  'checkin-mancato': true,
  inattivita: true,
  'non-sta-bene': false,
  farmaco: false,
}

export interface CallState {
  alertId?: string
  startedAt: number
}

interface Data {
  role: Role | null
  contacts: Contact[]
  meds: Med[]
  checkins: CheckIn[]
  medLog: MedLogEntry[]
  phone: Phone
  alerts: Alert[]
  settings: ElderSettings
  actionLog: ActionLogEntry[]
}

interface Ui {
  notifications: AppNotification[]
  call: CallState | null
  demoOpen: boolean
}

interface Actions {
  setRole: (r: Role | null) => void
  checkIn: (status: CheckInStatus, wantsCall?: boolean) => void
  setMed: (medId: string, status: MedStatus) => void
  createAlert: (type: AlertType, extra?: Partial<Alert>) => Alert
  takeAlert: (id: string, contactId: string) => void
  closeAlert: (id: string, by: string) => void
  notifyNext: (id: string) => void
  cancelSos: () => void
  notify: (n: Omit<AppNotification, 'id' | 'createdAt'>) => void
  dismissNotification: (id: string) => void
  startCall: (alertId?: string) => void
  endCall: () => void
  setDemoOpen: (open: boolean) => void
  updateSettings: (s: Partial<ElderSettings>) => void
  demo: {
    checkinReminder: () => void
    medReminder: () => void
    missedCheckin: () => void
    phoneStill: () => void
    sos: () => void
    reset: () => void
  }
}

export type Store = Data & Ui & Actions

const freshData = (): Data => {
  const h = seedHistory()
  return {
    role: null,
    contacts: mockContacts,
    meds: mockMeds,
    checkins: h.checkins,
    medLog: h.medLog,
    phone: h.phone,
    alerts: [],
    settings: defaultSettings,
    actionLog: h.actionLog,
  }
}

export const alertPath = (a: Pick<Alert, 'id' | 'type'>) =>
  a.type === 'sos' ? `/caregiver/sos/${a.id}` : `/caregiver/avvisi/${a.id}`

export const contactName = (contacts: Contact[], id?: string) => {
  if (!id) return ''
  if (id === 'anziano') return elder.shortName
  return contacts.find((c) => c.id === id)?.name ?? id
}

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const log = (who: string, text: string) =>
        set((s) => ({ actionLog: [{ id: uid(), at: now(), who, text }, ...s.actionLog].slice(0, 200) }))

      const patchAlert = (id: string, fn: (a: Alert) => Alert) =>
        set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? fn(a) : a)) }))

      const notifyAlert = (a: Alert) => {
        const n = copy.notif.alert[a.type]
        get().notify({ role: 'caregiver', app: 'Cerchio', title: n.title, body: n.body, to: alertPath(a) })
      }

      return {
        ...freshData(),
        notifications: [],
        call: null,
        demoOpen: false,

        setRole: (role) => set({ role }),

        checkIn: (status, wantsCall) => {
          const at = now()
          set((s) => ({
            checkins: [{ id: uid(), date: todayKey(), at, status, wantsCall }, ...s.checkins],
            phone: { ...s.phone, lastMovedAt: at },
            // il promemoria del buongiorno non serve più
            notifications: s.notifications.filter((n) => !n.actions?.some((a) => a.action === 'checkin-bene')),
          }))
          log(elder.shortName, status === 'bene' ? 'Ha dato il buongiorno: sto bene.' : 'Ha detto che non sta bene.')
          // Un buongiorno chiude gli avvisi «buongiorno mancato» e «telefono fermo» ancora aperti.
          get()
            .alerts.filter((a) => a.status !== 'chiuso' && (a.type === 'checkin-mancato' || a.type === 'inattivita'))
            .forEach((a) => get().closeAlert(a.id, 'anziano'))
          if (status === 'non-bene' && wantsCall) get().createAlert('non-sta-bene')
        },

        setMed: (medId, status) => {
          const at = now()
          set((s) => ({
            medLog: [
              { medId, date: todayKey(), status, at },
              ...s.medLog.filter((m) => !(m.medId === medId && m.date === todayKey())),
            ],
          }))
          const med = get().meds.find((m) => m.id === medId)
          if (status === 'piu-tardi') {
            get().createAlert('farmaco', { medId })
          } else {
            get()
              .alerts.filter((a) => a.type === 'farmaco' && a.medId === medId && a.status !== 'chiuso')
              .forEach((a) => get().closeAlert(a.id, status === 'confermata-esterno' ? 'elena' : 'anziano'))
          }
          if (med) log(elder.shortName, `${med.name}: ${status === 'piu-tardi' ? 'più tardi' : 'presa'}.`)
        },

        createAlert: (type, extra) => {
          const existing = get().alerts.find(
            (a) => a.type === type && a.status !== 'chiuso' && (type !== 'farmaco' || a.medId === extra?.medId),
          )
          if (existing) return existing
          const first = get().contacts[0]
          const alert: Alert = {
            id: uid(),
            type,
            urgency: URGENCY[type],
            status: 'attivo',
            createdAt: now(),
            chainIndex: 0,
            escalates: ESCALATES[type],
            log: [
              { at: now(), text: copy.log.created[type] },
              { at: now(), text: copy.log.notified(first.name) },
            ],
            ...extra,
          }
          set((s) => ({ alerts: [alert, ...s.alerts] }))
          notifyAlert(alert)
          return alert
        },

        takeAlert: (id, contactId) => {
          const name = contactName(get().contacts, contactId)
          patchAlert(id, (a) => ({
            ...a,
            status: 'preso-in-carico',
            takenBy: contactId,
            log: [...a.log, { at: now(), text: copy.log.taken(name) }],
          }))
          log(name, 'Ha preso in carico un avviso.')
          const a = get().alerts.find((x) => x.id === id)
          if (a?.type === 'sos') {
            const n = copy.notif.sosTaken(name)
            get().notify({ role: 'anziano', app: 'Cerchio', title: n.title, body: n.body, to: '/anziano/sos' })
          }
        },

        closeAlert: (id, by) => {
          const name = contactName(get().contacts, by)
          patchAlert(id, (a) => ({
            ...a,
            status: 'chiuso',
            closedBy: by,
            closedAt: now(),
            log: [...a.log, { at: now(), text: by === 'anziano' && a.type === 'sos' ? copy.log.cancelledByElder : copy.log.closed(name) }],
          }))
          if (by !== 'anziano') log(name, 'Ha chiuso un avviso: tutto a posto.')
        },

        notifyNext: (id) => {
          const a = get().alerts.find((x) => x.id === id)
          const list = get().contacts
          if (!a || a.chainIndex >= list.length - 1) return
          const next = list[a.chainIndex + 1]
          patchAlert(id, (x) => ({
            ...x,
            chainIndex: x.chainIndex + 1,
            log: [...x.log, { at: now(), text: copy.log.notified(next.name) }],
          }))
          log(contactName(list, list[a.chainIndex].id), `Ha passato l’avviso a ${next.name}.`)
        },

        cancelSos: () => {
          get()
            .alerts.filter((a) => a.type === 'sos' && a.status !== 'chiuso')
            .forEach((a) => get().closeAlert(a.id, 'anziano'))
        },

        notify: (n) =>
          set((s) => ({ notifications: [...s.notifications, { ...n, id: uid(), createdAt: now() }] })),
        dismissNotification: (id) => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

        startCall: (alertId) => set({ call: { alertId, startedAt: Date.now() } }),
        endCall: () => {
          const c = get().call
          if (c?.alertId) {
            const secs = Math.max(1, Math.round((Date.now() - c.startedAt) / 1000) - 2)
            const dur = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
            patchAlert(c.alertId, (a) => ({ ...a, log: [...a.log, { at: now(), text: copy.call.logged(dur) }] }))
            log(contactName(get().contacts, 'giulia'), `Ha chiamato ${elder.shortName}.`)
          }
          set({ call: null })
        },

        setDemoOpen: (demoOpen) => set({ demoOpen }),
        updateSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),

        demo: {
          checkinReminder: () => {
            get().notify({
              role: 'anziano',
              app: 'Cerchio',
              title: copy.notif.checkin.title,
              body: copy.notif.checkin.body,
              to: '/anziano',
              actions: [{ label: copy.notif.checkin.action, action: 'checkin-bene' }],
            })
          },
          medReminder: () => {
            const med = get().meds[0]
            get().notify({
              role: 'anziano',
              app: 'Cerchio',
              title: copy.notif.med.title,
              body: `${med.name} · ${med.time.replace(/^0/, '')}`,
              actions: [
                { label: copy.notif.med.presa, action: 'farmaco-presa', payload: med.id },
                { label: copy.notif.med.tardi, action: 'farmaco-tardi', payload: med.id },
              ],
            })
          },
          missedCheckin: () => {
            // Per la demo togliamo l'eventuale buongiorno di oggi e mettiamo il telefono fermo dalla sera prima.
            set((s) => ({
              checkins: s.checkins.filter((c) => c.date !== todayKey()),
              phone: { ...s.phone, lastMovedAt: minutesAgo(11 * 60 + 30).toISOString() },
            }))
            get().createAlert('checkin-mancato')
          },
          phoneStill: () => {
            set((s) => ({ phone: { ...s.phone, lastMovedAt: minutesAgo(5 * 60 + 10).toISOString() } }))
            get().createAlert('inattivita')
          },
          sos: () => {
            get().createAlert('sos')
          },
          reset: () => {
            set({ ...freshData(), role: get().role, notifications: [], call: null })
          },
        },
      }
    },
    {
      name: 'cerchio-demo-v1',
      partialize: (s) => ({
        role: s.role,
        contacts: s.contacts,
        meds: s.meds,
        checkins: s.checkins,
        medLog: s.medLog,
        phone: s.phone,
        alerts: s.alerts,
        settings: s.settings,
        actionLog: s.actionLog,
      }),
    },
  ),
)

/* Selettori comodi */
export const useTodayCheckin = () =>
  useStore((s) => s.checkins.find((c) => c.date === todayKey()))

export const useOpenAlerts = () => {
  const alerts = useStore((s) => s.alerts)
  return alerts.filter((a) => a.status !== 'chiuso')
}

export const useActiveSos = () => {
  const alerts = useStore((s) => s.alerts)
  return alerts.find((a) => a.type === 'sos' && a.status !== 'chiuso')
}
