import { BatteryMedium, CalendarDays, Check, ChevronRight, Clock, EyeOff, HeartHandshake, Pill, Smartphone, Sun } from 'lucide-react'
import type { LucideIcon, } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/Card'
import { copy } from '../../copy'
import { ME_CAREGIVER } from '../../data/mock'
import { addDaysKey, clock, dateKey, duration, ago, prettyDay, prettyTime, todayKey } from '../../lib/time'
import { alertPath, contactName, isPaused, todayShift, useOpenAlerts, useStore, useTodayCheckin } from '../../store/useStore'

/** Soglia oltre la quale il telefono fermo diventa un segnale (nel prototipo: 3 ore). */
export const STILL_THRESHOLD_MIN = 180

export function Stato() {
  const today = useTodayCheckin()
  const settings = useStore((s) => s.settings)
  const meds = useStore((s) => s.meds)
  const medLog = useStore((s) => s.medLog)
  const phone = useStore((s) => s.phone)
  const sharing = useStore((s) => s.sharing)
  const open = useOpenAlerts()
  const t = copy.caregiver.stato

  const sos = open.find((a) => a.type === 'sos')
  const urgentOpen = sos ?? open.find((a) => a.urgency !== 'bassa') ?? open[0]
  const stillMin = (Date.now() - new Date(phone.lastMovedAt).getTime()) / 60_000
  const missingAlert = open.some((a) => a.type === 'checkin-mancato')

  const onlyAlerts = sharing.who[ME_CAREGIVER] === 'avvisi'
  const paused = isPaused(settings)
  const resumeDay = paused ? prettyDay(addDaysKey(1, new Date(settings.pausedUntil + 'T12:00'))) : ''

  let checkin: { title: string; sub: string; tone: 'sage' | 'soft' | 'amber'; icon: LucideIcon }
  if (missingAlert) checkin = { title: t.checkinMissing, sub: t.checkinMissingSub, tone: 'amber', icon: Clock }
  else if (paused) checkin = { title: copy.pausa.caregiver(resumeDay), sub: copy.pausa.caregiverSub, tone: 'soft', icon: CalendarDays }
  else if (!sharing.what.checkin) checkin = { title: t.checkinHidden, sub: t.checkinHiddenSub, tone: 'soft', icon: EyeOff }
  else if (today?.status === 'bene') checkin = { title: t.checkinBene(clock(today.at)), sub: t.checkinBeneSub, tone: 'sage', icon: Check }
  else if (today) checkin = { title: t.checkinNonBene(clock(today.at)), sub: today.wantsCall ? t.checkinNonBeneSubCall : t.checkinNonBeneSub, tone: 'amber', icon: Sun }
  else checkin = { title: t.checkinWaiting(prettyTime(settings.checkinTime)), sub: t.checkinWaitingSub, tone: 'soft', icon: Sun }

  return (
    <div className="px-5 pb-8 flex flex-col gap-3">
      {urgentOpen && (
        <Link
          to={alertPath(urgentOpen)}
          className={`flex items-center gap-3 rounded-[var(--radius-card)] p-4 font-extrabold animate-rise ${sos ? 'bg-sos text-white' : 'bg-primary text-white'}`}
        >
          <span className="flex-1">{sos ? t.sosOpen : t.openAlert}</span>
          <span className="text-sm font-bold opacity-90">{t.openAlertCta}</span>
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      )}

      <ShiftNow />

      {onlyAlerts ? (
        <Card tone="soft" className="p-6">
          <EyeOff className="size-6 text-ink-soft" aria-hidden="true" />
          <p className="mt-2 text-xl font-black leading-snug">{t.onlyAlerts}</p>
          <p className="mt-1 text-ink-soft">{t.onlyAlertsSub}</p>
        </Card>
      ) : (<>
      <Card tone={checkin.tone} className="p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-ink-soft">
          <checkin.icon className="size-4.5" aria-hidden="true" /> {t.checkinTitle}
        </div>
        <p className="mt-2 text-2xl font-black leading-snug">{checkin.title}</p>
        <p className="mt-1 text-ink-soft">{checkin.sub}</p>
      </Card>

      {sharing.what.checkin && <Week />}

      {sharing.what.farmaci && <Card>
        <Label icon={Pill}>{t.medsTitle}</Label>
        <ul className="mt-3 flex flex-col gap-2">
          {meds.map((m) => {
            const entry = medLog.find((l) => l.medId === m.id && l.date === todayKey())
            const taken = entry && entry.status !== 'piu-tardi'
            return (
              <li key={m.id} className="flex items-center gap-3">
                <span className={`grid place-items-center size-9 rounded-full shrink-0 ${taken ? 'bg-sage text-white' : 'bg-surface-2 text-ink-soft'}`}>
                  {taken ? <Check className="size-5" strokeWidth={3} aria-hidden="true" /> : <Clock className="size-4.5" aria-hidden="true" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-bold leading-tight">{m.name}</span>
                  <span className="block text-sm text-ink-soft">{prettyTime(m.time)}</span>
                </span>
                <span className={`text-sm font-bold ${taken ? 'text-sage-ink' : 'text-ink-soft'}`}>
                  {entry?.status === 'confermata-esterno' ? t.medTakenBy('Elena') : taken ? `${t.medTaken} · ${clock(entry.at)}` : entry?.status === 'piu-tardi' ? t.medLater : t.medTodo}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>}

      {sharing.what.inattivita && <div className="grid grid-cols-2 gap-3">
        <Card>
          <Label icon={Smartphone}>{t.phoneTitle}</Label>
          <p className={`mt-2 font-bold leading-snug ${stillMin > STILL_THRESHOLD_MIN ? 'text-amber' : ''}`}>
            {stillMin > STILL_THRESHOLD_MIN ? t.phoneStill(duration(phone.lastMovedAt)) : t.phoneMoved(ago(phone.lastMovedAt))}
          </p>
        </Card>
        <Card>
          <Label icon={BatteryMedium}>{t.batteryTitle}</Label>
          <p className="mt-2 text-2xl font-black">{phone.battery}%</p>
        </Card>
      </div>}
      {(!sharing.what.farmaci || !sharing.what.inattivita) && (
        <p className="px-2 text-sm text-ink-soft">{t.hiddenSome}</p>
      )}
      </>)}

      <p className="mt-2 px-2 text-center text-sm text-ink-soft">{t.privacy}</p>
    </div>
  )
}

/** Se un esterno è di turno, lo diciamo subito: è lui il primo ad essere avvisato. */
function ShiftNow() {
  const shift = useStore((s) => todayShift(s.shifts))
  const contacts = useStore((s) => s.contacts)
  const t = copy.caregiver.stato
  if (shift?.status !== 'in-corso' || !shift.startedAt) return null
  return (
    <Link to="/caregiver/cerchia/turni" className="flex items-center gap-3 rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card p-4">
      <span className="grid place-items-center size-10 rounded-xl bg-amber-soft text-amber shrink-0"><HeartHandshake className="size-5" aria-hidden="true" /></span>
      <span className="flex-1 min-w-0">
        <span className="block font-extrabold leading-snug">{t.shiftNow(contactName(contacts, shift.contactId), clock(shift.startedAt))}</span>
        <span className="block text-sm text-ink-soft">{t.shiftNowSub}</span>
      </span>
      <ChevronRight className="size-5 text-ink-soft" aria-hidden="true" />
    </Link>
  )
}

/** La settimana a colpo d'occhio: un pallino per ogni buongiorno. */
function Week() {
  const checkins = useStore((s) => s.checkins)
  const t = copy.caregiver.stato
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = dateKey(d)
    const c = checkins.find((x) => x.date === key)
    const state = c ? c.status : key === todayKey() ? 'pending' : 'none'
    return { key, d, state: state as keyof typeof t.weekStates, isToday: key === todayKey() }
  })
  const count = days.filter((x) => x.state === 'bene' || x.state === 'non-bene').length
  const style = {
    bene: 'bg-sage text-white',
    'non-bene': 'bg-amber-soft text-amber border border-amber/30',
    none: 'bg-surface-2 text-ink-soft',
    pending: 'border-2 border-dashed border-accent-300 text-primary',
  }
  return (
    <Link to="/caregiver/storico" className="block rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card p-5 hover:border-primary-tint">
      <div className="flex items-baseline justify-between">
        <Label icon={CalendarDays}>{t.weekTitle}</Label>
        <span className="text-sm font-bold text-ink-soft">{t.weekCount(count)}</span>
      </div>
      <ol className="mt-3 grid grid-cols-7 gap-1">
        {days.map(({ key, d, state, isToday }) => {
          const name = d.toLocaleDateString('it-IT', { weekday: 'short' }).replace('.', '')
          return (
            <li key={key} className="flex flex-col items-center gap-1.5" aria-label={t.weekDay(d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric' }), t.weekStates[state])}>
              <span className={`text-xs font-bold capitalize ${isToday ? 'text-primary' : 'text-ink-soft'}`} aria-hidden="true">{name}</span>
              <span className={`grid place-items-center size-9 rounded-full ${style[state]}`} aria-hidden="true">
                {state === 'bene' ? <Check className="size-4.5" strokeWidth={3} /> : <span className="text-xs font-extrabold">{d.getDate()}</span>}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm font-bold text-primary">
        {t.history}<ChevronRight className="size-4.5" aria-hidden="true" />
      </p>
    </Link>
  )
}

function Label({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-bold text-ink-soft">
      <Icon className="size-4.5" aria-hidden="true" /> {children}
    </p>
  )
}
