import { ChevronRight, MessageSquareText, Phone } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { copy } from '../../copy'
import type { Contact } from '../../data/types'
import { computeChain, useStore } from '../../store/useStore'

/** La mia cerchia: elenco grande e semplice, in ordine di avviso. */
export function LaMiaCerchia() {
  const contacts = useStore((s) => s.contacts)
  const t = copy.anzianoCerchia
  const chain = computeChain(contacts, false)
  const ordered = [...chain.map((id) => contacts.find((c) => c.id === id)!), ...contacts.filter((c) => !chain.includes(c.id))]

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.title} back="/anziano" />
      <div className="px-5 pb-8 flex flex-col gap-4">
        <p className="text-lg text-ink-soft">{t.intro}</p>
        <ul className="flex flex-col gap-3">
          {ordered.map((c) => (
            <li key={c.id}>
              <Link
                to={`/anziano/cerchia/${c.id}`}
                className="flex items-center gap-4 rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card p-4 min-h-20 active:scale-[0.99] transition"
              >
                <Avatar c={c} />
                <span className="flex-1 min-w-0">
                  <span className="block text-xl font-extrabold leading-tight">{c.name}</span>
                  <span className="block text-ink-soft">{c.relation}</span>
                </span>
                <ChevronRight className="size-6 text-ink-soft" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="px-1 text-ink-soft">{t.manage}</p>
      </div>
    </main>
  )
}

function Avatar({ c, big }: { c: Contact; big?: boolean }) {
  const tint = c.kind === 'esterno' ? 'bg-amber-soft text-amber' : c.channel === 'sms' ? 'bg-surface-2 text-ink' : 'bg-accent-100 text-primary-strong'
  return (
    <span className={`grid place-items-center rounded-full font-black shrink-0 ${tint} ${big ? 'size-24 text-4xl' : 'size-14 text-2xl'}`} aria-hidden="true">
      {c.name[0]}
    </span>
  )
}

/** Scheda contatto: una sola azione, Chiama. */
export function SchedaContatto() {
  const { id } = useParams()
  const contacts = useStore((s) => s.contacts)
  const level = useStore((s) => (id ? s.sharing.who[id] : undefined))
  const startCall = useStore((s) => s.startCall)
  const c = contacts.find((x) => x.id === id)
  const t = copy.anzianoCerchia
  if (!c) return <Navigate to="/anziano/cerchia" replace />
  const pos = computeChain(contacts, false).indexOf(c.id)

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader back="/anziano/cerchia" />
      <div className="flex-1 px-6 pb-8 flex flex-col">
        <div className="flex flex-col items-center text-center gap-3 animate-rise">
          <Avatar c={c} big />
          <h1 className="text-[2rem] leading-tight font-black">{c.name}</h1>
          <p className="text-lg text-ink-soft -mt-2">{c.relation}</p>
        </div>
        <Card tone="soft" className="mt-6 flex flex-col gap-2 text-lg">
          {c.kind === 'esterno' ? <p className="font-bold">{t.shifts}</p> : pos >= 0 && <p className="font-bold">{t.order(pos + 1)}</p>}
          {c.note && <p className="text-ink-soft">{c.note}</p>}
          {c.channel === 'sms' ? (
            <p className="flex items-center gap-2 text-ink-soft"><MessageSquareText className="size-5" aria-hidden="true" />{t.sms}</p>
          ) : (
            level && <p className="text-ink-soft">{t.sees[level]}</p>
          )}
        </Card>
        <div className="flex-1" />
        <Button size="xl" block className="mt-8" icon={<Phone className="size-7" aria-hidden="true" />} onClick={() => startCall(undefined, { from: 'anziano', to: c.id })}>
          {t.call(c.name)}
        </Button>
      </div>
    </main>
  )
}
