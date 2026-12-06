import { AlertTriangle, ChevronRight, Phone } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/Card'
import { Confirm } from '../../components/Sheet'
import { ScreenHeader } from '../../components/ScreenHeader'
import { copy } from '../../copy'
import { ME_EXTERNAL } from '../../data/mock'
import type { Handover } from '../../data/types'
import { clock, dayLabel, prettyDay } from '../../lib/time'
import { contactName, useStore } from '../../store/useStore'

/** Elenco delle consegne: nella tab Maria di Elena e nei Turni del caregiver. */
export function HandoverList({ items, empty }: { items: Handover[]; empty: string }) {
  const contacts = useStore((s) => s.contacts)
  if (!items.length) return <p className="text-ink-soft px-1">{empty}</p>
  return (
    <ul className="flex flex-col gap-2">
      {items.map((h) => (
        <li key={h.id} className={`rounded-[var(--radius-card)] p-4 ${h.kind === 'problema' ? 'bg-amber-soft border border-amber/20' : 'bg-surface border border-line/70 shadow-card'}`}>
          <p className="flex items-center gap-2 text-sm font-bold text-ink-soft">
            {h.kind === 'problema' && <span className="inline-flex items-center gap-1 text-amber"><AlertTriangle className="size-4" aria-hidden="true" />{copy.esterno.handover.problemTag} ·</span>}
            <span className="first-letter:uppercase">{contactName(contacts, h.author)} · {dayLabel(h.at)}, {clock(h.at)}</span>
          </p>
          <p className="mt-1 font-semibold leading-snug">{h.text}</p>
        </li>
      ))}
    </ul>
  )
}

/** I contatti della famiglia, con Chiama. Sta in fondo alla tab Maria. */
export function FamilyList() {
  const contacts = useStore((s) => s.contacts)
  const startCall = useStore((s) => s.startCall)
  const t = copy.esterno.circle
  const family = contacts.filter((c) => c.kind !== 'esterno')
  return (
    <section aria-labelledby="famiglia" className="flex flex-col gap-3">
      <div>
        <h2 id="famiglia" className="section-title mt-2">{t.title}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t.intro}</p>
      </div>
      <ul className="rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line">
        {family.map((c) => (
          <li key={c.id} className="flex items-center gap-3 p-4">
            <span className="grid place-items-center size-11 rounded-full bg-accent-100 text-primary-strong font-black" aria-hidden="true">{c.name[0]}</span>
            <span className="flex-1 min-w-0">
              <span className="block font-extrabold">{c.name}</span>
              <span className="block text-sm text-ink-soft">{c.relation}{c.note ? ` · ${c.note}` : ''}</span>
            </span>
            <button
              type="button"
              onClick={() => startCall(undefined, { from: ME_EXTERNAL, to: c.id })}
              className="size-12 grid place-items-center rounded-full bg-accent-50 text-primary hover:bg-accent-100"
              aria-label={t.call(c.name)}
            >
              <Phone className="size-5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

const weekDays = [1, 2, 3, 4, 5, 6, 0]

/** Profilo: accesso a tempo, disponibilità, lascia la cerchia. */
export function Profilo() {
  const me = useStore((s) => s.contacts.find((c) => c.id === ME_EXTERNAL))
  const update = useStore((s) => s.updateContact)
  const remove = useStore((s) => s.removeContact)
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const t = copy.esterno.profilePage
  if (!me) return null
  const av = me.availability ?? []

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={copy.esterno.profile} back="/esterno" />
      <div className="px-5 pb-8 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <span className="grid place-items-center size-16 rounded-full bg-amber-soft text-amber text-2xl font-black" aria-hidden="true">{me.name[0]}</span>
          <div>
            <p className="text-xl font-black">{me.name}</p>
            <p className="text-ink-soft">{me.relation} · {me.phone}</p>
          </div>
        </div>

        <Card>
          <p className="text-sm font-bold text-ink-soft">{t.access}</p>
          <p className="mt-1 text-xl font-black first-letter:uppercase">{me.accessUntil ? prettyDay(me.accessUntil) : '—'}</p>
          <p className="mt-1 text-sm text-ink-soft">{t.accessHint}</p>
        </Card>

        <Card>
          <p className="section-title">{t.availability}</p>
          <p className="mt-1 text-sm text-ink-soft">{t.availabilityHint}</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {weekDays.map((d) => {
              const on = av.includes(d)
              const label = new Date(2026, 10, 1 + d).toLocaleDateString('it-IT', { weekday: 'short' }).replace('.', '')
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => update(me.id, { availability: on ? av.filter((x) => x !== d) : [...av, d] })}
                  className={`min-h-12 rounded-xl text-sm font-bold capitalize border ${on ? 'bg-primary text-white border-primary' : 'bg-surface border-line text-ink-soft'}`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </Card>

        <p className="px-1 text-sm text-ink-soft">{t.cannot}</p>

        <button type="button" onClick={() => setConfirm(true)} className="flex items-center justify-between min-h-14 rounded-[var(--radius-card)] bg-surface border border-line px-4 font-bold">
          {t.leave}
          <ChevronRight className="size-5 text-ink-soft" aria-hidden="true" />
        </button>
      </div>
      {confirm && (
        <Confirm text={t.leaveConfirm} yes={t.leaveYes} danger onNo={() => setConfirm(false)} onYes={() => { remove(me.id); setConfirm(false); navigate('/esterno') }} />
      )}
    </main>
  )
}
