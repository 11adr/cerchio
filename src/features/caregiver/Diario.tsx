import { Check, Minus, Pause, Sun } from 'lucide-react'
import { useState } from 'react'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Segmented } from '../../components/Segmented'
import { copy } from '../../copy'
import { addDaysKey, clock, dayLabel, prettyDay, todayKey } from '../../lib/time'
import { contactName, useStore } from '../../store/useStore'

type Tab = 'checkin' | 'farmaci' | 'azioni'

const days = (n: number) => Array.from({ length: n }, (_, i) => addDaysKey(-i))
const label = (key: string) => (key === todayKey() ? 'Oggi' : prettyDay(key))

/** Diario: storico del buongiorno, dei farmaci e registro delle azioni della cerchia. */
export function Diario() {
  const [tab, setTab] = useState<Tab>('checkin')
  const t = copy.diario
  return (
    <>
    <ScreenHeader back="/caregiver" />
    <div className="px-5 pb-8 flex flex-col gap-4">
      <h1 className="text-2xl font-black">{t.title}</h1>
      <Segmented<Tab>
        label={t.title}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'checkin', label: t.tabs.checkin },
          { value: 'farmaci', label: t.tabs.farmaci },
          { value: 'azioni', label: t.tabs.azioni },
        ]}
      />
      <div className="animate-fade" key={tab}>
        {tab === 'checkin' ? <Checkins /> : tab === 'farmaci' ? <Meds /> : <Actions />}
      </div>
    </div>
    </>
  )
}

const listCls = 'rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line'

function Checkins() {
  const checkins = useStore((s) => s.checkins)
  const shared = useStore((s) => s.sharing.what.checkin)
  const paused = useStore((s) => s.settings.pausedUntil)
  const t = copy.diario
  if (!shared) return <p className="text-ink-soft">{t.hiddenCheckin}</p>
  return (
    <ul className={listCls}>
      {days(14).map((k) => {
        const c = checkins.find((x) => x.date === k)
        const isPaused = !c && paused && k <= paused && k >= todayKey()
        return (
          <li key={k} className="flex items-center gap-3 px-4 py-3 min-h-14">
            <span className={`grid place-items-center size-9 rounded-full shrink-0 ${c?.status === 'bene' ? 'bg-sage text-white' : c ? 'bg-amber-soft text-amber' : 'bg-surface-2 text-ink-soft'}`} aria-hidden="true">
              {c?.status === 'bene' ? <Check className="size-4.5" strokeWidth={3} /> : c ? <Sun className="size-4.5" /> : isPaused ? <Pause className="size-4" /> : <Minus className="size-4" />}
            </span>
            <span className="flex-1 font-bold first-letter:uppercase">{label(k)}</span>
            <span className={`text-sm font-bold ${c ? (c.status === 'bene' ? 'text-sage-ink' : 'text-amber') : 'text-ink-soft'}`}>
              {c ? (c.status === 'bene' ? t.checkinBene(clock(c.at)) : t.checkinNonBene(clock(c.at))) : isPaused ? t.checkinPaused : t.checkinNone}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function Meds() {
  const meds = useStore((s) => s.meds)
  const medLog = useStore((s) => s.medLog)
  const contacts = useStore((s) => s.contacts)
  const shared = useStore((s) => s.sharing.what.farmaci)
  const t = copy.diario
  if (!shared) return <p className="text-ink-soft">{t.hiddenMeds}</p>
  return (
    <div className="flex flex-col gap-3">
      {days(7).map((k) => (
        <section key={k}>
          <h3 className="mb-1.5 px-1 text-sm font-bold text-ink-soft first-letter:uppercase">{label(k)}</h3>
          <ul className={listCls}>
            {meds.map((m) => {
              const e = medLog.find((l) => l.medId === m.id && l.date === k)
              const ok = e && e.status !== 'piu-tardi'
              return (
                <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="font-bold">{m.name}</span>
                  <span className={`text-sm font-bold text-right ${ok ? 'text-sage-ink' : 'text-ink-soft'}`}>
                    {!e ? t.medNone : e.status === 'piu-tardi' ? t.medLater : e.status === 'confermata-esterno' ? t.medExt(contactName(contacts, 'elena') || 'Elena', clock(e.at)) : t.medPresa(clock(e.at))}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Actions() {
  const log = useStore((s) => s.actionLog)
  const t = copy.diario
  if (!log.length) return <p className="text-ink-soft">{t.emptyActions}</p>
  let last = ''
  return (
    <ol className="flex flex-col">
      {log.map((e) => {
        const day = dayLabel(e.at)
        const head = day !== last
        last = day
        return (
          <li key={e.id}>
            {head && <h3 className="mt-3 mb-1.5 px-1 text-sm font-bold text-ink-soft first-letter:uppercase">{day}</h3>}
            <div className="flex gap-3 px-1 py-2">
              <span className="text-sm text-ink-soft tabular-nums w-11 shrink-0 pt-0.5">{clock(e.at)}</span>
              <span className="leading-snug"><span className="font-extrabold">{e.who}</span> <span className="text-ink">{e.text}</span></span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
