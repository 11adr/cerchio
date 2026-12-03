import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { UrgencyChip } from '../../components/UrgencyChip'
import { copy } from '../../copy'
import type { Alert } from '../../data/types'
import { ago, clock, dayLabel } from '../../lib/time'
import { alertPath, contactName, useStore } from '../../store/useStore'

const order = { alta: 0, media: 1, bassa: 2 }

export function Avvisi() {
  const alerts = useStore((s) => s.alerts)
  const contacts = useStore((s) => s.contacts)
  const t = copy.caregiver.avvisi

  const open = alerts.filter((a) => a.status !== 'chiuso').sort((a, b) => order[a.urgency] - order[b.urgency])
  const past = alerts.filter((a) => a.status === 'chiuso')

  const sub = (a: Alert) => {
    if (a.status === 'chiuso') return t.closedBy(contactName(contacts, a.closedBy), clock(a.closedAt!))
    if (a.status === 'preso-in-carico') return t.takenBy(contactName(contacts, a.takenBy))
    if (a.escalates) return a.exhausted ? copy.caregiver.avviso.exhaustedShort : t.now(contactName(contacts, a.chain[a.chainIndex]))
    return ago(a.createdAt)
  }

  return (
    <div className="px-5 pb-8">
      <h1 className="text-2xl font-black">{t.title}</h1>

      <h2 className="mt-5 mb-2 text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.open}</h2>
      {open.length === 0 ? (
        <p className="rounded-[var(--radius-card)] bg-sage-soft text-sage-ink font-bold p-5">{t.empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {open.map((a) => (
            <li key={a.id}>
              <AlertRow a={a} sub={sub(a)} />
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-8 mb-2 text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.history}</h2>
      {past.length === 0 ? (
        <p className="text-ink-soft px-1">{t.emptyHistory}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
          {past.map((a) => (
            <li key={a.id}>
              <Link to={alertPath(a)} className="flex items-center gap-3 px-4 py-3 min-h-14">
                <span className="flex-1 min-w-0">
                  <span className="block font-bold">{copy.alertShort[a.type]}</span>
                  <span className="block text-sm text-ink-soft first-letter:uppercase">{dayLabel(a.createdAt)} · {sub(a)}</span>
                </span>
                <ChevronRight className="size-5 text-ink-soft" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function AlertRow({ a, sub }: { a: Alert; sub: string }) {
  const sos = a.type === 'sos'
  return (
    <Link
      to={alertPath(a)}
      className={`block rounded-[var(--radius-card)] p-4 border-2 ${sos ? 'border-sos bg-sos-soft' : a.urgency === 'media' ? 'border-amber-soft bg-surface' : 'border-line bg-surface'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <UrgencyChip urgency={a.urgency} />
        <span className="text-sm text-ink-soft">{ago(a.createdAt)}</span>
      </div>
      <p className={`mt-3 text-lg font-extrabold leading-snug ${sos ? 'text-sos-deep' : ''}`}>
        {sos ? copy.notif.alert.sos.title : copy.alertTitle[a.type]}
      </p>
      <p className="mt-1 text-sm font-semibold text-ink-soft flex items-center justify-between">
        {sub}
        <ChevronRight className="size-5" aria-hidden="true" />
      </p>
    </Link>
  )
}
