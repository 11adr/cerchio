import { AlertTriangle, Check, ChevronRight, Clock, MapPin, Pill } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Sheet } from '../../components/Sheet'
import { UrgencyChip } from '../../components/UrgencyChip'
import { copy } from '../../copy'
import { elder, ME_EXTERNAL } from '../../data/mock'
import type { Shift } from '../../data/types'
import { clock, prettyDay, prettyTime, todayKey } from '../../lib/time'
import { alertPath, todayShift, useOpenAlerts, useStore } from '../../store/useStore'

const range = (s: Pick<Shift, 'start' | 'end'>) => copy.esterno.planned(prettyTime(s.start), prettyTime(s.end))

/** Turno: quello di oggi in primo piano, avvisi del turno, prossimi turni. */
export function Turno() {
  const shifts = useStore((s) => s.shifts)
  const startShift = useStore((s) => s.startShift)
  const navigate = useNavigate()
  const shift = todayShift(shifts)
  const t = copy.esterno

  const upcoming = shifts
    .filter((s) => s.contactId === ME_EXTERNAL && s.date > todayKey() && s.status === 'previsto')
    .slice(0, 4)

  return (
    <div className="px-5 pb-8 flex flex-col gap-4">
      {!shift ? (
        <Card tone="soft" className="p-6">
          <p className="text-xl font-black">{t.none}</p>
          <p className="mt-1 text-ink-soft">{t.noneSub}</p>
        </Card>
      ) : shift.status === 'previsto' ? (
        <Card className="relative overflow-hidden p-6 shadow-pop animate-rise">
          <span className="pointer-events-none absolute -top-16 -right-16 size-36 rounded-full border-[16px] border-accent-50" aria-hidden="true" />
          <p className="relative text-sm font-bold text-ink-soft">{t.today}</p>
          <p className="relative mt-1 text-[2rem] leading-none font-black tabular-nums">{range(shift)}</p>
          <p className="mt-3 flex items-center gap-2 text-ink-soft"><MapPin className="size-4.5 shrink-0" aria-hidden="true" />{elder.address}</p>
          {shift.late && (
            <p className="mt-4 flex gap-2 rounded-2xl bg-amber-soft p-3 text-sm font-bold text-amber">
              <Clock className="size-4.5 shrink-0 mt-0.5" aria-hidden="true" />{t.lateNote}
            </p>
          )}
          <Button size="xl" block className="mt-5" onClick={() => startShift(shift.id)}>{t.start}</Button>
          <p className="mt-2 text-center text-sm text-ink-soft">{t.startHint}</p>
        </Card>
      ) : shift.status === 'in-corso' ? (
        <Card tone="sage" className="p-6 animate-rise">
          <p className="text-sm font-bold text-sage-ink">{t.today} · {range(shift)}</p>
          <p className="mt-1 text-2xl font-black leading-snug">{t.running(clock(shift.startedAt!))}</p>
          <p className="mt-1 text-sage-ink">{t.runningSub}</p>
          <Button variant="secondary" size="lg" block className="mt-5" onClick={() => navigate('/esterno/fine')}>{t.end}</Button>
          <ReportProblem />
        </Card>
      ) : (
        <Card tone="soft" className="p-6">
          <p className="text-xl font-black">{t.endedTitle(clock(shift.endedAt!))}</p>
          <p className="mt-1 text-ink-soft">{t.endedSub}</p>
        </Card>
      )}

      <ShiftAlerts running={shift?.status === 'in-corso'} />
      {shift?.status === 'in-corso' && <MedsShortcut shift={shift} />}

      <section aria-labelledby="prossimi" className="flex flex-col gap-2">
        <h2 id="prossimi" className="section-title mt-2">{t.next}</h2>
        {upcoming.length === 0 ? (
          <p className="text-ink-soft">{t.noNext}</p>
        ) : (
          <ul className="rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line">
            {upcoming.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 min-h-14">
                <span className="font-bold first-letter:uppercase">{prettyDay(s.date)}</span>
                <span className="text-ink-soft font-semibold tabular-nums">{range(s)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

/** Un problema durante il turno: arriva subito a Giulia. La nota per la famiglia si scrive a fine turno. */
function ReportProblem() {
  const add = useStore((s) => s.addHandover)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const t = copy.esterno.handover
  return (
    <>
      <Button variant="ghost" size="md" block className="mt-2" icon={<AlertTriangle className="size-5" aria-hidden="true" />} onClick={() => { setOpen(true); setSent(false) }}>
        {t.report}
      </Button>
      {sent && <p className="mt-1 flex items-center justify-center gap-2 text-sm font-bold text-sage-ink" role="status"><Check className="size-4.5" strokeWidth={3} aria-hidden="true" />{t.reportSent}</p>}
      {open && (
        <Sheet title={t.report} onClose={() => setOpen(false)}>
          <label htmlFor="problema" className="sr-only">{t.report}</label>
          <textarea
            id="problema"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={t.reportPlaceholder}
            className="w-full rounded-2xl border border-line bg-surface p-3 text-lg focus:border-primary outline-none"
          />
          <p className="mt-2 text-sm text-ink-soft">{t.problemHint}</p>
          <Button size="lg" block className="mt-4" disabled={!text.trim()} onClick={() => { add(text, 'problema'); setText(''); setOpen(false); setSent(true) }}>
            {t.send}
          </Button>
        </Sheet>
      )}
    </>
  )
}

function ShiftAlerts({ running }: { running: boolean }) {
  const open = useOpenAlerts()
  const t = copy.esterno
  const mine = open.filter((a) => a.chain.includes(ME_EXTERNAL))
  if (!running) return mine.length ? <p className="px-1 text-sm text-ink-soft">{t.alertsOff}</p> : null
  if (!mine.length) return null
  return (
    <section aria-labelledby="avvisi-turno" className="flex flex-col gap-2">
      <h2 id="avvisi-turno" className="section-title">{t.alerts}</h2>
      {mine.map((a) => (
        <Link
          key={a.id}
          to={alertPath(a, '/esterno')}
          className={`flex items-center gap-3 rounded-[var(--radius-card)] p-4 animate-rise ${a.type === 'sos' ? 'bg-sos text-white' : 'bg-surface border border-amber/30 shadow-card'}`}
        >
          {a.type === 'sos' ? <AlertTriangle className="size-6 shrink-0" aria-hidden="true" /> : null}
          <span className="flex-1 min-w-0">
            {a.type !== 'sos' && <UrgencyChip urgency={a.urgency} />}
            <span className="block mt-1 font-extrabold leading-snug">{t.alertTitle[a.type]}</span>
          </span>
          <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>
      ))}
    </section>
  )
}

function MedsShortcut({ shift }: { shift: Shift }) {
  const meds = useStore((s) => s.meds)
  const medLog = useStore((s) => s.medLog)
  const share = useStore((s) => s.sharing.what.farmaci && s.sharing.who[ME_EXTERNAL] === 'tutto')
  if (!share) return null
  const todo = meds.filter((m) => m.time < shift.end && !medLog.some((l) => l.medId === m.id && l.date === todayKey() && l.status !== 'piu-tardi'))
  if (!todo.length) return null
  return (
    <Link to="/esterno/assistito" className="flex items-center gap-3 rounded-[var(--radius-card)] bg-accent-50 border border-accent-100 p-4">
      <span className="grid place-items-center size-10 rounded-xl bg-surface text-primary"><Pill className="size-5" aria-hidden="true" /></span>
      <span className="flex-1 font-bold leading-snug">{copy.esterno.medsTitle}: {todo.map((m) => m.name).join(', ')}</span>
      <ChevronRight className="size-5 text-primary" aria-hidden="true" />
    </Link>
  )
}

/** Fine turno con consegna. */
export function FineTurno() {
  const shift = useStore((s) => todayShift(s.shifts))
  const endShift = useStore((s) => s.endShift)
  const navigate = useNavigate()
  const [note, setNote] = useState('')
  const t = copy.esterno.endShift
  if (!shift || shift.status !== 'in-corso') return <Navigate to="/esterno" replace />

  const finish = (text?: string) => { endShift(shift.id, text); navigate('/esterno') }
  const addChip = (c: string) => setNote((n) => (n.includes(c) ? n : n ? `${n.replace(/\.?\s*$/, '')}. ${c}.` : `${c}.`))

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.title} back="/esterno" />
      <div className="flex-1 px-5 pb-6 flex flex-col gap-4">
        <p className="text-lg text-ink-soft">{t.intro}</p>
        <div className="flex flex-wrap gap-2">
          {t.chips.map((c) => (
            <button key={c} type="button" onClick={() => addChip(c)} className="min-h-11 rounded-full border border-line bg-surface px-4 font-bold hover:border-primary-tint">
              {c}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="consegna">{copy.esterno.handover.write}</label>
        <textarea
          id="consegna"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={6}
          placeholder={copy.esterno.handover.placeholder}
          className="w-full rounded-[var(--radius-card)] border border-line bg-surface p-4 text-lg shadow-card focus:border-primary outline-none"
        />
      </div>
      <div className="sticky bottom-0 bg-bg/95 backdrop-blur px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-line flex flex-col gap-2">
        <Button size="lg" block disabled={!note.trim()} onClick={() => finish(note)}>{t.confirm}</Button>
        <Button variant="ghost" size="md" block onClick={() => finish()}>{t.skip}</Button>
      </div>
    </main>
  )
}
