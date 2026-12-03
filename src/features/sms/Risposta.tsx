import { Check, Footprints, Home, KeyRound, MapPin, Phone, PhoneCall, Smartphone } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Logo } from '../../components/Logo'
import { UrgencyChip } from '../../components/UrgencyChip'
import { copy } from '../../copy'
import { elder, ME_CAREGIVER } from '../../data/mock'
import type { Alert } from '../../data/types'
import { duration } from '../../lib/time'
import { contactName, useStore } from '../../store/useStore'

/** Chi risponde dalla pagina: il contatto senza app. */
const ME = 'anna'

/**
 * Pagina web aperta dal link nell'SMS. Niente da installare.
 * Cosa è successo → Vado / Non posso → istruzioni → Sono qui → Tutto a posto.
 */
export function Risposta() {
  const { id } = useParams()
  const a = useStore((s) => s.alerts.find((x) => x.id === id))
  const contacts = useStore((s) => s.contacts)
  const t = copy.risposta
  const me = contactName(contacts, ME)

  let body: ReactNode
  if (!a) body = <Message icon={Home} title={t.expired} sub={t.expiredSub} />
  else if (a.status === 'chiuso')
    body = a.closedBy === ME
      ? <Message icon={Check} tone="sage" title={t.doneTitle(me)} sub={t.doneSub} />
      : <Message icon={Check} tone="sage" title={t.closedTitle} sub={t.closedSub} />
  else if (a.status === 'preso-in-carico' && a.takenBy !== ME)
    body = <Message icon={Check} tone="sage" title={t.otherTook(contactName(contacts, a.takenBy))} sub={t.otherTookSub} />
  else if (a.status === 'preso-in-carico') body = a.arrivedAt ? <Here a={a} /> : <Going a={a} />
  else if (a.declinedBy?.includes(ME)) body = <Message icon={Check} title={t.declined} sub={t.declinedSub} />
  else body = <Ask a={a} />

  const sos = a?.type === 'sos' && a.status !== 'chiuso'

  return (
    <main className={`flex-1 flex flex-col ${sos ? 'bg-sos text-white' : 'bg-bg'}`}>
      <header className="flex items-center gap-2 px-5 pr-12 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        {sos ? <span className="size-7 rounded-full border-[5px] border-white" aria-hidden="true" /> : <Logo size={30} />}
        <span className="font-black text-lg">Cerchio</span>
      </header>
      <div className="flex-1 flex flex-col px-5 pb-6">{body}</div>
      <p className={`px-6 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-xs ${sos ? 'text-white/70' : 'text-ink-soft'}`}>{t.footer}</p>
    </main>
  )
}

/** Prima schermata: cosa è successo, urgenza, indirizzo. */
function Ask({ a }: { a: Alert }) {
  const contacts = useStore((s) => s.contacts)
  const phone = useStore((s) => s.phone)
  const take = useStore((s) => s.takeAlert)
  const decline = useStore((s) => s.decline)
  const t = copy.risposta
  const sos = a.type === 'sos'
  const tried = a.chain.slice(0, a.chain.indexOf(ME)).map((id) => contactName(contacts, id))

  return (
    <>
      <div className="flex-1 flex flex-col gap-4 pt-4">
        {sos ? (
          <>
            <h1 className="text-[2.4rem] leading-none font-black">{t.sosTitle}</h1>
            <p className="text-2xl font-bold">{t.sosAsk}</p>
            <p className="text-lg text-white/90">{t.whySos}</p>
          </>
        ) : (
          <>
            <p className="text-lg text-ink-soft font-semibold">{t.hello(contactName(contacts, ME))}</p>
            <h1 className="text-[1.8rem] leading-tight font-black">{t.titles[a.type] ?? copy.alertTitle[a.type]}</h1>
            <div><UrgencyChip urgency={a.urgency} /></div>
            <p className="text-xl font-bold">{t.ask}</p>
            <p className="text-ink-soft">{t.why}</p>
          </>
        )}

        <Card tone={sos ? 'plain' : 'soft'} className={sos ? 'text-ink' : ''}>
          <dl className="flex flex-col gap-3">
            <Row icon={MapPin} label={t.address}>{elder.address}</Row>
            {!sos && <Row icon={Smartphone} label={t.phone}>{t.phoneStill(duration(phone.lastMovedAt))}</Row>}
          </dl>
          {!sos && tried.length > 0 && <p className="mt-3 text-sm text-ink-soft">{t.tried(tried.join(' e '))}</p>}
        </Card>
      </div>

      <div className="flex flex-col gap-3 pt-6">
        <Button
          size="xl"
          block
          variant={sos ? 'sos-light' : 'primary'}
          icon={<Footprints className="size-7" aria-hidden="true" />}
          onClick={() => take(a.id, ME)}
        >
          {t.go}
        </Button>
        <Button
          size="lg"
          block
          variant={sos ? 'sos' : 'secondary'}
          className={sos ? 'border-2 border-white/60' : ''}
          onClick={() => decline(a.id, ME)}
        >
          {t.cant}
        </Button>
      </div>
    </>
  )
}

/** Ha detto «Vado»: istruzioni e Sono qui. */
function Going({ a }: { a: Alert }) {
  const contacts = useStore((s) => s.contacts)
  const arrive = useStore((s) => s.arrive)
  const [simCall, setSimCall] = useState(false)
  const t = copy.risposta
  const primary = contactName(contacts, ME_CAREGIVER)

  return (
    <>
      <div className="flex-1 flex flex-col gap-4 pt-4">
        <h1 className="text-[1.8rem] leading-tight font-black">{t.goingTitle(contactName(contacts, ME))}</h1>
        <p className="text-lg">{t.goingSub(primary)}</p>
        <Card tone={a.type === 'sos' ? 'plain' : 'soft'} className={a.type === 'sos' ? 'text-ink' : ''}>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.todo}</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {t.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid place-items-center size-8 shrink-0 rounded-full bg-primary-soft text-primary-strong font-black text-sm">
                  {i === 0 ? <KeyRound className="size-4" aria-hidden="true" /> : i + 1}
                </span>
                <span className="font-semibold leading-snug pt-1">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft"><MapPin className="size-4" aria-hidden="true" />{elder.address}</p>
        </Card>
      </div>
      <div className="flex flex-col gap-3 pt-6">
        <Button size="xl" block variant={a.type === 'sos' ? 'sos-light' : 'primary'} icon={<Check className="size-7" strokeWidth={3} aria-hidden="true" />} onClick={() => arrive(a.id, ME)}>
          {t.here}
        </Button>
        <Button size="md" block variant={a.type === 'sos' ? 'sos' : 'ghost'} icon={<Phone className="size-5" aria-hidden="true" />} onClick={() => setSimCall(true)}>
          {t.callPrimary(primary)}
        </Button>
      </div>
      {simCall && <SimCall who={primary} onClose={() => setSimCall(false)} />}
    </>
  )
}

/** È arrivata: com'è Maria? */
function Here({ a }: { a: Alert }) {
  const contacts = useStore((s) => s.contacts)
  const close = useStore((s) => s.closeAlert)
  const needHelp = useStore((s) => s.needHelp)
  const [help, setHelp] = useState(a.urgency === 'alta' && a.type !== 'sos')
  const [simCall, setSimCall] = useState<string | null>(null)
  const t = copy.risposta
  const primary = contactName(contacts, ME_CAREGIVER)

  if (help) {
    return (
      <>
        <div className="flex-1 flex flex-col justify-center gap-3">
          <h1 className="text-[2.2rem] leading-tight font-black">{t.helpTitle}</h1>
          <p className="text-lg">{t.helpSub(primary)}</p>
        </div>
        <div className="flex flex-col gap-3 pt-6">
          <Button size="xl" block variant="sos" icon={<PhoneCall className="size-7" aria-hidden="true" />} onClick={() => setSimCall('il 112')}>
            {t.call112}
          </Button>
          <Button size="md" block variant="secondary" icon={<Phone className="size-5" aria-hidden="true" />} onClick={() => setSimCall(primary)}>
            {t.callPrimary(primary)}
          </Button>
        </div>
        {simCall && <SimCall who={simCall} onClose={() => setSimCall(null)} />}
      </>
    )
  }

  return (
    <>
      <div className="flex-1 flex flex-col justify-center gap-3">
        <h1 className="text-[2.2rem] leading-tight font-black">{t.hereTitle}</h1>
        <p className="text-xl">{t.hereSub}</p>
      </div>
      <div className="flex flex-col gap-3 pt-6">
        <Button size="xl" block variant={a.type === 'sos' ? 'sos-light' : 'sage'} icon={<Check className="size-7" strokeWidth={3} aria-hidden="true" />} onClick={() => close(a.id, ME)}>
          {t.ok}
        </Button>
        <Button size="lg" block variant={a.type === 'sos' ? 'sos' : 'secondary'} className={a.type === 'sos' ? 'border-2 border-white/60' : ''} onClick={() => { needHelp(a.id, ME); setHelp(true) }}>
          {t.help}
        </Button>
      </div>
    </>
  )
}

function Message({ icon: Icon, title, sub, tone = 'soft' }: { icon: typeof Check; title: string; sub: string; tone?: 'soft' | 'sage' }) {
  return (
    <div className="flex-1 flex flex-col justify-center gap-3 pb-16" role="status">
      <span className={`grid place-items-center size-16 rounded-full mb-2 ${tone === 'sage' ? 'bg-sage text-white' : 'bg-primary-soft text-primary'}`}>
        <Icon className="size-8" strokeWidth={2.5} aria-hidden="true" />
      </span>
      <h1 className="text-[1.9rem] leading-tight font-black">{title}</h1>
      <p className="text-lg text-ink-soft">{sub}</p>
    </div>
  )
}

function Row({ icon: Icon, label, children }: { icon: typeof Check; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid place-items-center size-10 rounded-full bg-surface text-primary shrink-0 border border-line">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <dt className="text-sm text-ink-soft leading-tight">{label}</dt>
        <dd className="font-extrabold text-lg leading-tight">{children}</dd>
      </div>
    </div>
  )
}

function SimCall({ who, onClose }: { who: string; onClose: () => void }) {
  const t = copy.risposta
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-6 animate-fade" role="dialog" aria-modal="true" aria-labelledby="simcall">
      <div className="rounded-[var(--radius-card)] bg-white text-ink p-6">
        <h2 id="simcall" className="text-xl font-black">{t.simCallTitle}</h2>
        <p className="mt-2 text-ink-soft">{t.simCallBody(who)}</p>
        <Button variant="secondary" size="md" block className="mt-5" onClick={onClose}>{copy.common.close}</Button>
      </div>
    </div>
  )
}
