import { Clock, Pencil, Phone, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Sheet } from '../../components/Sheet'
import { copy } from '../../copy'
import type { Shift } from '../../data/types'
import { addDaysKey, clock, prettyDay, prettyTime, todayKey } from '../../lib/time'
import { HandoverList } from '../esterno/Profilo'
import { useStore } from '../../store/useStore'

const weekIndex = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  const day = new Date(y, m - 1, d)
  const monday = (x: Date) => { const c = new Date(x); c.setHours(0, 0, 0, 0); c.setDate(c.getDate() - ((c.getDay() + 6) % 7)); return c }
  return Math.round((monday(day).getTime() - monday(new Date()).getTime()) / (7 * 864e5))
}

/** Turni degli esterni: calendario, aggiungi o modifica, consegne. */
export function Turni() {
  const contacts = useStore((s) => s.contacts)
  const shifts = useStore((s) => s.shifts)
  const handovers = useStore((s) => s.handovers)
  const startCall = useStore((s) => s.startCall)
  const [editing, setEditing] = useState<Partial<Shift> | null>(null)
  const t = copy.turni

  const ext = contacts.find((c) => c.kind === 'esterno')
  if (!ext) {
    return (
      <div className="px-5 pb-8 flex flex-col gap-4">
        <h1 className="text-2xl font-black">{t.title}</h1>
        <Card tone="soft"><p className="font-semibold text-ink-soft">{t.noExternal}</p></Card>
      </div>
    )
  }

  const mine = shifts.filter((s) => s.contactId === ext.id && s.date >= todayKey() && s.date <= addDaysKey(20))
  const late = mine.find((s) => s.date === todayKey() && s.status === 'previsto' && s.late)
  const weeks = new Map<number, Shift[]>()
  mine.forEach((s) => { const w = weekIndex(s.date); weeks.set(w, [...(weeks.get(w) ?? []), s]) })

  return (
    <>
    <ScreenHeader back="/caregiver/cerchia" />
    <div className="px-5 pb-8 flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-black">{copy.richieste.shifts(ext.name)}</h1>
        <p className="mt-1 text-ink-soft">{t.intro(ext.name)}</p>
      </div>

      {late && (
        <Card tone="amber" className="animate-rise">
          <p className="flex items-center gap-2 font-extrabold"><Clock className="size-5 text-amber" aria-hidden="true" />{t.lateCard(ext.name, prettyTime(late.start))}</p>
          <p className="mt-1 text-sm text-ink-soft">{t.lateCardSub}</p>
          <Button variant="secondary" size="md" className="mt-3" icon={<Phone className="size-5" aria-hidden="true" />} onClick={() => startCall(undefined, { to: ext.id })}>
            {t.callExt(ext.name)}
          </Button>
        </Card>
      )}

      {[...weeks.entries()].map(([w, list]) => (
        <section key={w} className="flex flex-col gap-2">
          <h2 className="section-title">{t.week(w)}</h2>
          <ul className="rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line">
            {list.map((s) => {
              const isToday = s.date === todayKey()
              const status =
                s.status === 'in-corso' ? { label: t.now, cls: 'bg-sage-soft text-sage-ink' }
                : s.status === 'concluso' ? { label: t.done, cls: 'bg-surface-2 text-ink-soft' }
                : s.late ? { label: t.late, cls: 'bg-amber-soft text-amber' }
                : { label: t.planned, cls: 'bg-accent-50 text-primary' }
              return (
                <li key={s.id} className="flex items-center gap-3 pl-4 pr-1.5 py-2.5 min-h-16">
                  <span className="flex-1 min-w-0">
                    <span className={`block font-bold first-letter:uppercase ${isToday ? 'text-primary' : ''}`}>{prettyDay(s.date)}</span>
                    <span className="block text-sm text-ink-soft tabular-nums">
                      {prettyTime(s.start)}–{prettyTime(s.end)}
                      {s.status === 'in-corso' && s.startedAt ? ` · ${t.started(clock(s.startedAt))}` : ''}
                    </span>
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.cls}`}>{status.label}</span>
                  {s.status === 'previsto' ? (
                    <button type="button" onClick={() => setEditing(s)} className="size-11 grid place-items-center rounded-full text-ink-soft hover:bg-surface-2" aria-label={`${t.edit}: ${prettyDay(s.date)}`}>
                      <Pencil className="size-4.5" />
                    </button>
                  ) : <span className="size-11" />}
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <Button variant="secondary" size="md" block icon={<Plus className="size-5" aria-hidden="true" />} onClick={() => setEditing({ contactId: ext.id, date: addDaysKey(1), start: '09:00', end: '13:00' })}>
        {t.add}
      </Button>

      <section className="flex flex-col gap-2 mt-2">
        <h2 className="section-title">{t.handovers}</h2>
        <HandoverList items={handovers.slice(0, 8)} empty={t.handoversEmpty} />
      </section>

      {editing && <ShiftForm shift={editing} onClose={() => setEditing(null)} />}
    </div>
    </>
  )
}

function ShiftForm({ shift, onClose }: { shift: Partial<Shift>; onClose: () => void }) {
  const save = useStore((s) => s.saveShift)
  const remove = useStore((s) => s.removeShift)
  const [date, setDate] = useState(shift.date ?? addDaysKey(1))
  const [start, setStart] = useState(shift.start ?? '09:00')
  const [end, setEnd] = useState(shift.end ?? '13:00')
  const t = copy.turni
  const input = 'w-full min-h-12 rounded-2xl border border-line bg-surface px-4 text-base font-bold focus:border-primary outline-none'
  const valid = date >= todayKey() && start < end

  return (
    <Sheet title={shift.id ? t.edit : t.add} onClose={onClose}>
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (!valid) return; save({ id: shift.id, contactId: shift.contactId!, date, start, end }); onClose() }}>
        <label className="flex flex-col gap-1 font-bold">{t.date}<input className={input} type="date" min={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 font-bold">{t.from}<input className={input} type="time" value={start} onChange={(e) => setStart(e.target.value)} /></label>
          <label className="flex flex-col gap-1 font-bold">{t.to}<input className={input} type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        </div>
        <Button type="submit" size="lg" block className="mt-2" disabled={!valid}>{t.save}</Button>
        {shift.id && <Button variant="ghost" size="md" block onClick={() => { remove(shift.id!); onClose() }}>{t.remove}</Button>}
      </form>
    </Sheet>
  )
}
