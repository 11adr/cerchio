import { Check, MessageCircle } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { copy } from '../../copy'
import { elder, ME_CAREGIVER } from '../../data/mock'
import { ago } from '../../lib/time'
import { computeChain, useStore } from '../../store/useStore'

/**
 * Cerchia (prima versione): richieste di modifica e ordine degli avvisi.
 * Riordino e inviti arrivano al passo 9.
 */
export function Cerchia() {
  const requests = useStore((s) => s.requests)
  const contacts = useStore((s) => s.contacts)
  const mode = useStore((s) => s.settings.mode)
  const shiftActive = useStore((s) => s.shiftActive)
  const approve = useStore((s) => s.approveRequest)
  const decline = useStore((s) => s.declineRequest)
  const t = copy.richieste

  const pending = requests.filter((r) => r.status === 'in-attesa')
  const recent = requests.filter((r) => r.status !== 'in-attesa').slice(0, 6)
  const chain = computeChain(contacts, shiftActive)

  return (
    <div className="px-5 pb-8 flex flex-col gap-4">
      <h1 className="text-2xl font-black">{copy.caregiver.tabs.cerchia}</h1>

      <section aria-labelledby="richieste" className="flex flex-col gap-3">
        <h2 id="richieste" className="text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.title}</h2>
        <p className="-mt-1 text-sm text-ink-soft">
          {copy.mode[mode]} · {t.intro(elder.shortName)}
        </p>
        {pending.length === 0 && <p className="rounded-[var(--radius-card)] bg-surface-2 p-4 font-semibold text-ink-soft">{t.none}</p>}
        {pending.map((r) => (
          <Card key={r.id} tone="primary" className="animate-rise">
            <p className="text-sm font-bold text-primary-strong">{elder.shortName} · {ago(r.createdAt)}</p>
            <ul className="mt-2 flex flex-col gap-1">
              {r.summary.map((line) => <li key={line} className="font-extrabold leading-snug">{line}</li>)}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="sage" size="md" icon={<Check className="size-5" strokeWidth={3} aria-hidden="true" />} onClick={() => approve(r.id)}>{t.approve}</Button>
              <Button variant="secondary" size="md" icon={<MessageCircle className="size-5" aria-hidden="true" />} onClick={() => decline(r.id)}>{t.decline}</Button>
            </div>
          </Card>
        ))}
        {recent.length > 0 && (
          <>
            <h3 className="mt-2 text-sm font-bold text-ink-soft">{t.recent}</h3>
            <ul className="flex flex-col divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
              {recent.map((r) => (
                <li key={r.id} className="px-4 py-3">
                  <p className="font-bold leading-snug">{r.summary.join(' · ')}</p>
                  <p className="text-sm text-ink-soft">{t.statuses[r.status]} · {ago(r.decidedAt ?? r.createdAt)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="contatti" className="flex flex-col gap-2">
        <h2 id="contatti" className="mt-4 text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.contacts}</h2>
        <ol className="flex flex-col gap-1.5">
          {chain.map((id, i) => {
            const c = contacts.find((x) => x.id === id)!
            return (
              <li key={id} className="flex items-center gap-3 rounded-2xl bg-surface border border-line px-3 py-2.5">
                <span className="grid place-items-center size-8 rounded-full bg-primary text-white text-sm font-black">{i + 1}</span>
                <span className="flex-1">
                  <span className="block font-bold">{c.name}{c.id === ME_CAREGIVER && <span className="font-semibold text-ink-soft"> ({copy.common.you})</span>}</span>
                  <span className="block text-xs font-semibold text-ink-soft">{c.relation} · {c.note}</span>
                </span>
              </li>
            )
          })}
        </ol>
        {contacts.filter((c) => !chain.includes(c.id)).map((c) => (
          <p key={c.id} className="px-3 text-sm text-ink-soft">{copy.caregiver.avviso.excluded(c.name)}</p>
        ))}
        <p className="mt-1 px-1 text-sm text-ink-soft">{t.contactsSoon}</p>
      </section>
    </div>
  )
}
