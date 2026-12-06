import { BASE } from '../lib/base'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { copy } from '../copy'
import {
  CHAIN_STEP_MS,
  contacts as mockContacts,
  defaultSettings,
  defaultPrefs,
  defaultSharing,
  elder,
  ME_CAREGIVER,
  ME_EXTERNAL,
  meds as mockMeds,
  seedHandovers,
  seedHistory,
  seedShifts,
} from '../data/mock'
import type {
  ActionLogEntry,
  Alert,
  AlertType,
  AppNotification,
  CaregiverPrefs,
  ChangePatch,
  ChangeRequest,
  CheckIn,
  CheckInStatus,
  Contact,
  ElderSettings,
  Handover,
  Med,
  MedLogEntry,
  MedStatus,
  Mode,
  Phone,
  Role,
  ShareLevel,
  Sharing,
  Shift,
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
  /** chi chiama (contact id o 'anziano'); default: caregiver principale */
  from?: string
  /** chi viene chiamato (contact id); assente = Maria */
  to?: string
}

export interface SmsMessage {
  id: string
  alertId: string
  at: string
  text: string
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
  sharing: Sharing
  requests: ChangeRequest[]
  /** il caregiver esterno ha un turno in corso: in quel caso è il primo contatto */
  shiftActive: boolean
  sms: SmsMessage[]
  actionLog: ActionLogEntry[]
  shifts: Shift[]
  handovers: Handover[]
  prefs: CaregiverPrefs
}

export interface OnboardingData {
  mode: Mode
  checkinTime: string
  meds: Med[]
  contacts: Contact[]
}

interface Ui {
  notifications: AppNotification[]
  call: CallState | null
  demoOpen: boolean
}

type AdvanceReason = 'manual' | 'timeout' | 'declined'

interface Actions {
  setRole: (r: Role | null) => void
  checkIn: (status: CheckInStatus, wantsCall?: boolean) => void
  setMed: (medId: string, status: MedStatus) => void
  createAlert: (type: AlertType, extra?: Partial<Alert>) => Alert | null
  takeAlert: (id: string, contactId: string) => void
  arrive: (id: string, contactId: string) => void
  closeAlert: (id: string, by: string) => void
  advanceChain: (id: string, reason: AdvanceReason) => void
  /** risposta «Non posso» da un contatto (es. dall'SMS) */
  decline: (id: string, contactId: string) => void
  /** chi è sul posto segnala che serve aiuto */
  needHelp: (id: string, contactId: string) => void
  tickChains: () => void
  cancelSos: () => void
  notify: (n: Omit<AppNotification, 'id' | 'createdAt'>) => void
  dismissNotification: (id: string) => void
  startCall: (alertId?: string, opts?: { from?: string; to?: string }) => void
  endCall: () => void
  setDemoOpen: (open: boolean) => void
  /** impostazioni personali che non toccano la cerchia (testo, voce, promemoria): subito, senza conferme */
  updatePersonal: (s: Partial<Pick<ElderSettings, 'textSize' | 'voice' | 'checkinReminder'>>) => void
  requestChange: (summary: string[], patch: ChangePatch) => ChangeRequest
  undoChange: (id: string) => void
  approveRequest: (id: string) => void
  declineRequest: (id: string) => void
  setMode: (m: Mode) => void
  /** modifica fatta dal caregiver: applicata subito, Maria viene avvisata */
  caregiverChange: (summary: string[], patch: ChangePatch) => void
  startShift: (id: string) => void
  endShift: (id: string, note?: string) => void
  addHandover: (text: string, kind: Handover['kind']) => void
  saveShift: (shift: Omit<Shift, 'id' | 'status'> & { id?: string }) => void
  removeShift: (id: string) => void
  reorderContacts: (ids: string[]) => void
  addContact: (c: Omit<Contact, 'id'>, level: ShareLevel) => void
  removeContact: (id: string) => void
  updateContact: (id: string, patch: Partial<Contact>) => void
  setPrefs: (p: Partial<CaregiverPrefs>) => void
  completeOnboarding: (d: OnboardingData) => void
  demo: {
    checkinReminder: () => void
    medReminder: () => void
    missedCheckin: () => void
    phoneStill: () => void
    sos: () => void
    smsToAnna: () => string | null
    externalLate: () => void
    reset: () => void
  }
}

export type Store = Data & Ui & Actions

const freshData = (): Data => {
  const h = seedHistory()
  const shifts = seedShifts()
  return {
    role: null,
    contacts: mockContacts,
    meds: mockMeds,
    checkins: h.checkins,
    medLog: h.medLog,
    phone: h.phone,
    alerts: [],
    settings: defaultSettings,
    sharing: defaultSharing,
    requests: [],
    shiftActive: false,
    sms: [],
    actionLog: h.actionLog,
    shifts,
    handovers: seedHandovers(shifts),
    prefs: defaultPrefs,
  }
}

export const alertPath = (a: Pick<Alert, 'id' | 'type'>, base = '/caregiver') =>
  a.type === 'sos' ? `${base}/sos/${a.id}` : `${base}/avvisi/${a.id}`

export const todayShift = (shifts: Shift[], contactId = ME_EXTERNAL) =>
  shifts.find((s) => s.contactId === contactId && s.date === todayKey())

export const contactName = (contacts: Contact[], id?: string) => {
  if (!id) return ''
  if (id === 'anziano') return elder.shortName
  return contacts.find((c) => c.id === id)?.name ?? id
}

/**
 * Ordine degli avvisi per un nuovo avviso.
 * Il caregiver esterno riceve gli avvisi solo durante il turno, e allora è il primo.
 */
export const computeChain = (contacts: Contact[], shiftActive: boolean) => {
  const external = contacts.filter((c) => c.kind === 'esterno').map((c) => c.id)
  const others = contacts.filter((c) => c.kind !== 'esterno').map((c) => c.id)
  return shiftActive ? [...external, ...others] : others
}

export const isPaused = (s: ElderSettings) => !!s.pausedUntil && s.pausedUntil >= todayKey()

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const log = (who: string, text: string) =>
        set((s) => ({ actionLog: [{ id: uid(), at: now(), who, text }, ...s.actionLog].slice(0, 200) }))

      const patchAlert = (id: string, fn: (a: Alert) => Alert) =>
        set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? fn(a) : a)) }))

      const name = (id?: string) => contactName(get().contacts, id)

      /** Avvisa il contatto di turno nella catena, sul canale giusto. */
      const notifyContact = (a: Alert, contactId: string) => {
        const c = get().contacts.find((x) => x.id === contactId)
        if (!c) return
        if (c.id === ME_CAREGIVER) {
          // preferenze di Giulia: i farmaci non confermati possono restare solo nella lista
          if (a.type === 'farmaco' && !get().prefs.meds) return
          const n = copy.notif.alert[a.type]
          get().notify({ role: 'caregiver', app: 'Cerchio', title: n.title, body: n.body, to: alertPath(a) })
        } else if (c.channel === 'sms') {
          const text = copy.sms.text(c.name, a.type, a.id)
          set((s) => ({ sms: [{ id: uid(), alertId: a.id, at: now(), text }, ...s.sms] }))
          get().notify({ role: 'sms', app: 'Messaggi', title: 'Cerchio', body: text, to: `/r/${a.id}` })
        } else if (c.kind === 'esterno') {
          const n = copy.notif.alertExt[a.type]
          get().notify({ role: 'esterno', app: 'Cerchio', title: n.title, body: n.body, to: alertPath(a, '/esterno') })
        } else {
          // altri familiari con l'app (es. Paolo): nel prototipo non hanno un loro ruolo
        }
      }

      const snapshot = (patch: ChangePatch): ChangePatch => {
        const s = get()
        const prev: ChangePatch = {}
        if (patch.settings) {
          prev.settings = Object.fromEntries(
            Object.keys(patch.settings).map((k) => [k, s.settings[k as keyof ElderSettings]]),
          ) as Partial<ElderSettings>
        }
        if (patch.sharing) prev.sharing = s.sharing
        if (patch.meds) prev.meds = s.meds
        return prev
      }

      const applyPatch = (p: ChangePatch) =>
        set((s) => ({
          settings: p.settings ? { ...s.settings, ...p.settings } : s.settings,
          sharing: p.sharing ?? s.sharing,
          meds: p.meds ?? s.meds,
        }))

      const patchRequest = (id: string, fn: (r: ChangeRequest) => ChangeRequest) =>
        set((s) => ({ requests: s.requests.map((r) => (r.id === id ? fn(r) : r)) }))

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
              .forEach((a) => get().closeAlert(a.id, status === 'confermata-esterno' ? ME_EXTERNAL : 'anziano'))
          }
          if (med && status === 'confermata-esterno') log(name(ME_EXTERNAL), `Ha confermato che ${elder.shortName} ha preso: ${med.name}.`)
          else if (med) log(elder.shortName, `${med.name}: ${status === 'piu-tardi' ? 'più tardi' : 'presa'}.`)
        },

        createAlert: (type, extra) => {
          const { sharing, settings, contacts, shiftActive } = get()
          // L'anziano decide cosa condividere. L'SOS resta sempre attivo.
          if (type === 'inattivita' && !sharing.what.inattivita) return null
          if (type === 'farmaco' && !sharing.what.farmaci) return null
          if (type === 'checkin-mancato' && isPaused(settings)) return null

          const existing = get().alerts.find(
            (a) => a.type === type && a.status !== 'chiuso' && (type !== 'farmaco' || a.medId === extra?.medId),
          )
          if (existing) return existing

          const escalates = ESCALATES[type]
          const chain = escalates ? computeChain(contacts, shiftActive) : [ME_CAREGIVER]
          const alert: Alert = {
            id: uid(),
            type,
            urgency: URGENCY[type],
            status: 'attivo',
            createdAt: now(),
            chain,
            chainIndex: 0,
            notifiedAt: now(),
            escalates,
            log: [
              { at: now(), text: copy.log.created[type] },
              { at: now(), text: copy.log.notified(name(chain[0])) },
            ],
            ...extra,
          }
          set((s) => ({ alerts: [alert, ...s.alerts] }))
          notifyContact(alert, chain[0])
          // Il caregiver principale vede sempre gli avvisi, anche quando non è il primo della catena.
          if (chain[0] !== ME_CAREGIVER) {
            const n = copy.notif.alert[type]
            get().notify({ role: 'caregiver', app: 'Cerchio', title: n.title, body: n.body, to: alertPath(alert) })
          }
          return alert
        },

        takeAlert: (id, contactId) => {
          const who = name(contactId)
          patchAlert(id, (a) => ({
            ...a,
            status: 'preso-in-carico',
            takenBy: contactId,
            log: [...a.log, { at: now(), text: copy.log.taken(who) }],
          }))
          log(who, 'Ha preso in carico un avviso.')
          const a = get().alerts.find((x) => x.id === id)
          if (a?.type === 'sos') {
            const n = copy.notif.sosTaken(who)
            get().notify({ role: 'anziano', app: 'Cerchio', title: n.title, body: n.body, to: '/anziano/sos' })
          }
          if (a && contactId !== ME_CAREGIVER) {
            get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.taken(who), body: copy.notif.takenBody, to: alertPath(a) })
          }
        },

        arrive: (id, contactId) => {
          const who = name(contactId)
          patchAlert(id, (a) => ({ ...a, arrivedAt: now(), log: [...a.log, { at: now(), text: copy.log.arrived(who) }] }))
          log(who, `È arrivata da ${elder.shortName}.`)
          const a = get().alerts.find((x) => x.id === id)
          if (a && contactId !== ME_CAREGIVER) {
            get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.arrived(who), body: copy.notif.arrivedBody, to: alertPath(a) })
          }
        },

        closeAlert: (id, by) => {
          const who = name(by)
          const a = get().alerts.find((x) => x.id === id)
          if (!a || a.status === 'chiuso') return
          patchAlert(id, (x) => ({
            ...x,
            status: 'chiuso',
            closedBy: by,
            closedAt: now(),
            log: [...x.log, { at: now(), text: by === 'anziano' && x.type === 'sos' ? copy.log.cancelledByElder : by === 'anziano' ? copy.log.closedByElder : copy.log.closed(who) }],
          }))
          if (by !== 'anziano') log(who, 'Ha chiuso un avviso: tutto a posto.')
          if (by !== 'anziano' && by !== ME_CAREGIVER) {
            get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.closedBy(who), body: copy.notif.closedBody, to: alertPath(a) })
          }
        },

        advanceChain: (id, reason) => {
          const a = get().alerts.find((x) => x.id === id)
          if (!a || a.status !== 'attivo' || a.exhausted) return
          const current = name(a.chain[a.chainIndex])
          const reasonText =
            reason === 'timeout' ? copy.log.noAnswer(current) : reason === 'declined' ? copy.log.declined(current) : copy.log.passed(current)
          const nextId = a.chain[a.chainIndex + 1]

          if (!nextId) {
            patchAlert(id, (x) => ({
              ...x,
              exhausted: true,
              log: [...x.log, { at: now(), text: reasonText }, { at: now(), text: copy.log.exhausted }],
            }))
            get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.exhausted, body: copy.notif.exhaustedBody, to: alertPath(a) })
            return
          }

          patchAlert(id, (x) => ({
            ...x,
            chainIndex: x.chainIndex + 1,
            notifiedAt: now(),
            log: [...x.log, { at: now(), text: reasonText }, { at: now(), text: copy.log.notified(name(nextId)) }],
          }))
          if (reason === 'manual') log(current, `Ha passato l’avviso a ${name(nextId)}.`)
          const updated = get().alerts.find((x) => x.id === id)!
          notifyContact(updated, nextId)
          // Giulia vede passare l'avviso anche quando non tocca a lei
          if (nextId !== ME_CAREGIVER && reason !== 'manual') {
            get().notify({
              role: 'caregiver',
              app: 'Cerchio',
              title: copy.notif.handed(name(nextId)),
              body: reason === 'declined' ? copy.notif.handedDeclined(current) : copy.notif.handedTimeout(current),
              to: alertPath(a),
            })
          }
        },

        decline: (id, contactId) => {
          const a = get().alerts.find((x) => x.id === id)
          if (!a) return
          patchAlert(id, (x) => ({ ...x, declinedBy: [...(x.declinedBy ?? []), contactId] }))
          log(name(contactId), 'Non può passare.')
          if (a.chain[a.chainIndex] === contactId) get().advanceChain(id, 'declined')
          else patchAlert(id, (x) => ({ ...x, log: [...x.log, { at: now(), text: copy.log.declined(name(contactId)) }] }))
        },

        needHelp: (id, contactId) => {
          const who = name(contactId)
          const a = get().alerts.find((x) => x.id === id)
          if (!a) return
          patchAlert(id, (x) => ({ ...x, urgency: 'alta', log: [...x.log, { at: now(), text: copy.log.needHelp(who) }] }))
          log(who, 'Ha segnalato che serve aiuto.')
          get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.needHelp(who), body: copy.notif.needHelpBody, to: alertPath(a) })
        },

        /** Passaggio automatico al contatto successivo, a tempo accelerato. */
        tickChains: () => {
          const { alerts, call } = get()
          const t = Date.now()
          alerts
            .filter((a) => a.status === 'attivo' && a.escalates && !a.exhausted)
            .filter((a) => call?.alertId !== a.id) // durante la chiamata la catena si ferma
            .filter((a) => t - new Date(a.notifiedAt).getTime() > CHAIN_STEP_MS)
            .forEach((a) => get().advanceChain(a.id, 'timeout'))
        },

        cancelSos: () => {
          get()
            .alerts.filter((a) => a.type === 'sos' && a.status !== 'chiuso')
            .forEach((a) => get().closeAlert(a.id, 'anziano'))
        },

        notify: (n) =>
          set((s) => ({ notifications: [...s.notifications, { ...n, id: uid(), createdAt: now() }] })),
        dismissNotification: (id) => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

        startCall: (alertId, opts) => set({ call: { alertId, startedAt: Date.now(), ...opts } }),
        endCall: () => {
          const c = get().call
          if (c?.alertId && !c.to) {
            const secs = Math.max(1, Math.round((Date.now() - c.startedAt) / 1000) - 2)
            const dur = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
            // chiamare conta come risposta: il tempo per il contatto riparte
            patchAlert(c.alertId, (a) => ({ ...a, notifiedAt: now(), log: [...a.log, { at: now(), text: copy.call.logged(dur) }] }))
            log(name(c.from ?? ME_CAREGIVER), `Ha chiamato ${elder.shortName}.`)
          }
          set({ call: null })
        },

        setDemoOpen: (demoOpen) => set({ demoOpen }),
        updatePersonal: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),

        requestChange: (summary, patch) => {
          const auto = get().settings.mode === 'autonoma'
          const req: ChangeRequest = {
            id: uid(),
            createdAt: now(),
            summary,
            patch,
            previous: snapshot(patch),
            status: auto ? 'applicata' : 'in-attesa',
            decidedAt: auto ? now() : undefined,
          }
          set((s) => ({ requests: [req, ...s.requests] }))
          if (auto) {
            applyPatch(patch)
            log(elder.shortName, `Ha cambiato: ${summary.join('; ')}`)
            if (get().prefs.changes) get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.changed, body: summary.join(' · '), to: '/caregiver/cerchia' })
          } else {
            log(elder.shortName, `Ha chiesto di cambiare: ${summary.join('; ')}`)
            get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.changeRequested, body: summary.join(' · '), to: '/caregiver/cerchia' })
          }
          return req
        },

        undoChange: (id) => {
          const r = get().requests.find((x) => x.id === id)
          if (!r) return
          if (r.status === 'applicata') {
            applyPatch(r.previous)
            get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.changeUndone, body: r.summary.join(' · '), to: '/caregiver/cerchia' })
          }
          if (r.status === 'applicata' || r.status === 'in-attesa') {
            patchRequest(id, (x) => ({ ...x, status: 'annullata', decidedAt: now() }))
            log(elder.shortName, 'Ha annullato una modifica.')
          }
        },

        approveRequest: (id) => {
          const r = get().requests.find((x) => x.id === id)
          if (!r || r.status !== 'in-attesa') return
          applyPatch(r.patch)
          patchRequest(id, (x) => ({ ...x, status: 'applicata', decidedAt: now() }))
          log(name(ME_CAREGIVER), `Ha confermato la modifica di ${elder.shortName}.`)
          get().notify({ role: 'anziano', app: 'Cerchio', title: copy.notif.approved(name(ME_CAREGIVER)), body: r.summary.join(' · ') })
        },

        declineRequest: (id) => {
          const r = get().requests.find((x) => x.id === id)
          if (!r || r.status !== 'in-attesa') return
          patchRequest(id, (x) => ({ ...x, status: 'rifiutata', decidedAt: now() }))
          log(name(ME_CAREGIVER), `Preferisce parlarne con ${elder.shortName}.`)
          get().notify({ role: 'anziano', app: 'Cerchio', title: copy.notif.declined(name(ME_CAREGIVER)), body: copy.notif.declinedBody })
        },

        setMode: (mode) => set((s) => ({ settings: { ...s.settings, mode } })),

        caregiverChange: (summary, patch) => {
          const req: ChangeRequest = {
            id: uid(),
            createdAt: now(),
            summary,
            patch,
            previous: snapshot(patch),
            status: 'applicata',
            decidedAt: now(),
            by: ME_CAREGIVER,
          }
          applyPatch(patch)
          set((s) => ({ requests: [req, ...s.requests] }))
          log(name(ME_CAREGIVER), `Ha cambiato le impostazioni di ${elder.shortName}: ${summary.join('; ')}`)
          get().notify({ role: 'anziano', app: 'Cerchio', title: copy.notif.caregiverChanged(name(ME_CAREGIVER)), body: summary.join(' · ') })
        },

        startShift: (id) => {
          const sh = get().shifts.find((x) => x.id === id)
          if (!sh || sh.status !== 'previsto') return
          const who = name(sh.contactId)
          set((s) => ({
            shifts: s.shifts.map((x) => (x.id === id ? { ...x, status: 'in-corso', startedAt: now() } : x)),
            shiftActive: true,
          }))
          log(who, 'Ha iniziato il turno.')
          if (get().prefs.shifts) get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.shiftStarted(who), body: copy.notif.shiftStartedBody, to: '/caregiver/cerchia/turni' })
        },

        endShift: (id, note) => {
          const sh = get().shifts.find((x) => x.id === id)
          if (!sh || sh.status !== 'in-corso') return
          const who = name(sh.contactId)
          set((s) => ({
            shifts: s.shifts.map((x) => (x.id === id ? { ...x, status: 'concluso', endedAt: now() } : x)),
            shiftActive: false,
            handovers: note?.trim() ? [{ id: uid(), at: now(), author: sh.contactId, text: note.trim(), kind: 'nota' }, ...s.handovers] : s.handovers,
          }))
          log(who, 'Ha finito il turno.')
          get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.shiftEnded(who), body: note?.trim() || copy.notif.shiftEndedBody, to: '/caregiver/cerchia/turni' })
        },

        addHandover: (text, kind) => {
          if (!text.trim()) return
          set((s) => ({ handovers: [{ id: uid(), at: now(), author: ME_EXTERNAL, text: text.trim(), kind }, ...s.handovers] }))
          const who = name(ME_EXTERNAL)
          log(who, kind === 'problema' ? 'Ha segnalato un problema.' : 'Ha lasciato una nota.')
          get().notify({
            role: 'caregiver',
            app: 'Cerchio',
            title: kind === 'problema' ? copy.notif.problem(who) : copy.notif.note(who),
            body: text.trim(),
            to: '/caregiver/cerchia/turni',
          })
        },

        saveShift: (shift) => {
          const exists = shift.id && get().shifts.some((x) => x.id === shift.id)
          set((s) => ({
            shifts: (exists
              ? s.shifts.map((x) => (x.id === shift.id ? { ...x, ...shift, id: x.id } : x))
              : [...s.shifts, { ...shift, id: uid(), status: 'previsto' as const }]
            ).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)),
          }))
          const who = name(shift.contactId)
          log(name(ME_CAREGIVER), exists ? `Ha cambiato un turno di ${who}.` : `Ha aggiunto un turno per ${who}.`)
          get().notify({ role: 'esterno', app: 'Cerchio', title: exists ? copy.notif.shiftChanged : copy.notif.shiftAdded, body: copy.notif.shiftWhen(shift.date, shift.start, shift.end), to: '/esterno' })
        },

        removeShift: (id) => {
          const sh = get().shifts.find((x) => x.id === id)
          if (!sh) return
          set((s) => ({ shifts: s.shifts.filter((x) => x.id !== id) }))
          log(name(ME_CAREGIVER), `Ha tolto un turno di ${name(sh.contactId)}.`)
          get().notify({ role: 'esterno', app: 'Cerchio', title: copy.notif.shiftRemoved, body: copy.notif.shiftWhen(sh.date, sh.start, sh.end), to: '/esterno' })
        },

        reorderContacts: (ids) => {
          set((s) => ({ contacts: ids.map((id) => s.contacts.find((c) => c.id === id)!).filter(Boolean) }))
          log(name(ME_CAREGIVER), 'Ha cambiato l’ordine degli avvisi.')
        },

        addContact: (c, level) => {
          const id = `${c.name.toLowerCase().replace(/[^a-z]/g, '') || 'contatto'}-${uid().slice(0, 4)}`
          set((s) => ({
            contacts: [...s.contacts, { ...c, id }],
            sharing: { ...s.sharing, who: { ...s.sharing.who, [id]: c.channel === 'sms' ? 'avvisi' : level } },
          }))
          log(name(ME_CAREGIVER), `Ha invitato ${c.name} nella cerchia.`)
          get().notify({ role: 'anziano', app: 'Cerchio', title: copy.notif.joined(c.name), body: copy.notif.joinedBody })
        },

        removeContact: (id) => {
          const c = get().contacts.find((x) => x.id === id)
          if (!c || c.isPrimary) return
          set((s) => {
            const who = { ...s.sharing.who }
            delete who[id]
            return {
              contacts: s.contacts.filter((x) => x.id !== id),
              sharing: { ...s.sharing, who },
              shifts: s.shifts.filter((x) => x.contactId !== id || x.status === 'concluso'),
              shiftActive: c.kind === 'esterno' ? false : s.shiftActive,
            }
          })
          log(c.name, 'Non fa più parte della cerchia.')
        },

        updateContact: (id, patch) => set((s) => ({ contacts: s.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),

        setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),

        completeOnboarding: (d) => {
          const fresh = freshData()
          const who: Record<string, ShareLevel> = {}
          d.contacts.forEach((c) => { who[c.id] = defaultSharing.who[c.id] ?? (c.channel === 'sms' ? 'avvisi' : 'tutto') })
          set({
            ...fresh,
            role: 'caregiver',
            contacts: d.contacts,
            meds: d.meds,
            settings: { ...fresh.settings, mode: d.mode, checkinTime: d.checkinTime },
            sharing: { ...fresh.sharing, who },
            shifts: d.contacts.some((c) => c.kind === 'esterno') ? fresh.shifts : [],
            handovers: d.contacts.some((c) => c.kind === 'esterno') ? fresh.handovers : [],
            notifications: [],
            call: null,
          })
          log(name(ME_CAREGIVER), copy.onboarding.logged)
        },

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
            if (!med) return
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
          /** Porta un avviso fino ad Anna, come se i familiari non avessero risposto. */
          smsToAnna: () => {
            let a = get().alerts.find((x) => x.status === 'attivo' && x.escalates && !x.exhausted)
            if (!a) {
              set((s) => ({
                checkins: s.checkins.filter((c) => c.date !== todayKey()),
                phone: { ...s.phone, lastMovedAt: minutesAgo(11 * 60 + 30).toISOString() },
                settings: { ...s.settings, pausedUntil: undefined },
              }))
              a = get().createAlert('checkin-mancato') ?? undefined
            }
            if (!a) return null
            const annaIndex = a.chain.indexOf('anna')
            if (annaIndex < 0) return a.id
            // salta in avanti fino ad Anna, senza notifiche intermedie
            const skipped = a.chain.slice(a.chainIndex, annaIndex)
            patchAlert(a.id, (x) => ({
              ...x,
              chainIndex: annaIndex,
              notifiedAt: now(),
              log: [
                ...x.log,
                ...skipped.flatMap((cid, i) => [
                  { at: now(), text: copy.log.noAnswer(name(cid)) },
                  { at: now(), text: copy.log.notified(name(a!.chain[a!.chainIndex + i + 1])) },
                ]),
              ],
            }))
            notifyContact(get().alerts.find((x) => x.id === a!.id)!, 'anna')
            return a.id
          },
          /** Elena non ha avviato il turno di oggi entro 30 minuti: avvisiamo Giulia. */
          externalLate: () => {
            let sh = todayShift(get().shifts)
            if (!sh) {
              get().saveShift({ contactId: ME_EXTERNAL, date: todayKey(), start: '09:00', end: '13:00' })
              sh = todayShift(get().shifts)!
            }
            set((s) => ({
              shifts: s.shifts.map((x) => (x.id === sh!.id ? { ...x, status: 'previsto', startedAt: undefined, endedAt: undefined, late: true } : x)),
              shiftActive: false,
            }))
            const who = name(sh.contactId)
            log('Cerchio', `${who} non ha ancora iniziato il turno.`)
            get().notify({ role: 'caregiver', app: 'Cerchio', title: copy.notif.late(who), body: copy.notif.lateBody(sh.start.replace(/^0/, '')), to: '/caregiver/cerchia/turni' })
            get().notify({ role: 'esterno', app: 'Cerchio', title: copy.notif.lateExt, body: copy.notif.lateExtBody, to: '/esterno' })
          },
          reset: () => {
            set({ ...freshData(), role: get().role, notifications: [], call: null })
          },
        },
      }
    },
    {
      // ogni copia salvata (/v1/, /v2/…) ha i suoi dati demo
      name: BASE === '/' ? 'cerchio-demo-v3' : `cerchio-demo-v3${BASE}`,
      partialize: (s) => ({
        role: s.role,
        contacts: s.contacts,
        meds: s.meds,
        checkins: s.checkins,
        medLog: s.medLog,
        phone: s.phone,
        alerts: s.alerts,
        settings: s.settings,
        sharing: s.sharing,
        requests: s.requests,
        shiftActive: s.shiftActive,
        sms: s.sms,
        actionLog: s.actionLog,
        shifts: s.shifts,
        handovers: s.handovers,
        prefs: s.prefs,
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
