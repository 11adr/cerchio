import { ArrowRight, BatteryMedium, Check, ChevronDown, Footprints, Phone, Smartphone, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { UrgencyChip } from '../../components/UrgencyChip'
import { copy } from '../../copy'
import { CHAIN_STEP_MS, ME_CAREGIVER } from '../../data/mock'
import type { Alert } from '../../data/types'
import { clock, dayLabel, duration } from '../../lib/time'
import { contactName, useStore } from '../../store/useStore'

/** Avviso attivo: segnali in un'unica schermata, chiamata, tre esiti. */
export function AvvisoDetail({ me = ME_CAREGIVER, base = '/caregiver' }: { me?: string; base?: string }) {
  const { id } = useParams()
  const alert = useStore((s) => s.alerts.find((a) => a.id === id))
  if (!alert) return <Navigate to={base === '/caregiver' ? '/caregiver/avvisi' : base} replace />
  if (alert.type === 'sos') return <Navigate to={`${base}/sos/${alert.id}`} replace />
  return <Detail a={alert} me={me} base={base} />
}

function Detail({ a, me, base }: { a: Alert; me: string; base: string }) {
  const contacts = useStore((s) => s.contacts)
  const meds = useStore((s) => s.meds)
  const startCall = useStore((s) => s.startCall)
  const takeAlert = useStore((s) => s.takeAlert)
  const closeAlert = useStore((s) => s.closeAlert)
  const advanceChain = useStore((s) => s.advanceChain)
  const arrive = useStore((s) => s.arrive)
  const t = copy.caregiver.avviso
  const ext = me !== ME_CAREGIVER

  const next = contacts.find((c) => c.id === a.chain[a.chainIndex + 1])
  const med = meds.find((m) => m.id === a.medId)
  const title = a.type === 'farmaco' && med ? copy.medAlert(med.name) : ext ? copy.esterno.alertTitle[a.type] : copy.alertTitle[a.type]

  return (
    <div className="pb-10">
      <ScreenHeader back={ext ? base : '/caregiver/avvisi'} />
      <div className="px-5 flex flex-col gap-4">
        <div>
          <UrgencyChip urgency={a.urgency} />
          <h1 className="mt-3 text-[1.6rem] leading-tight font-black">{title}</h1>
          {a.type === 'farmaco' && <p className="mt-1 text-ink-soft">{copy.medAlertSub}</p>}
        </div>

        {a.escalates && <ChainStatus a={a} />}
        {a.type !== 'farmaco' && <Signals />}

        {a.status === 'chiuso' ? (
          <Card tone="sage" className="flex gap-3 items-start">
            <Check className="size-6 text-sage-ink shrink-0 mt-0.5" strokeWidth={3} aria-hidden="true" />
            <div>
              <p className="font-extrabold">{t.closed(contactName(contacts, a.closedBy), clock(a.closedAt!))}</p>
              <p className="text-sage-ink text-sm mt-0.5">{t.closedSub}</p>
            </div>
          </Card>
        ) : (
          <>
            <div>
              <Button size="lg" block icon={<Phone className="size-6" aria-hidden="true" />} onClick={() => startCall(a.id, { from: me })}>
                {ext ? copy.esterno.callElder : t.call}
              </Button>
              <p className="mt-2 px-2 text-sm text-ink-soft text-center">{t.callHint}</p>
            </div>

            {a.exhausted && a.status === 'attivo' && (
              <Card tone="amber">
                <p className="font-extrabold">{t.exhausted}</p>
                <p className="mt-1 text-sm text-ink-soft">{t.exhaustedSub}</p>
              </Card>
            )}

            {a.status === 'preso-in-carico' ? (
              <Card tone="primary">
                <p className="text-lg font-extrabold">
                  {a.takenBy === me ? t.takenMe : t.takenOther(contactName(contacts, a.takenBy))}
                </p>
                {a.takenBy === me && (
                  <p className="mt-1 text-ink-soft">{ext ? (a.arrivedAt ? copy.esterno.hereDone(clock(a.arrivedAt)) : copy.esterno.takenMeSub) : t.takenMeSub}</p>
                )}
                {a.takenBy === me && ext && !a.arrivedAt && (
                  <Button size="lg" block className="mt-4" icon={<Footprints className="size-6" aria-hidden="true" />} onClick={() => arrive(a.id, me)}>
                    {copy.esterno.here}
                  </Button>
                )}
                {a.takenBy !== me && (
                  <p className="mt-1 text-ink-soft">{a.arrivedAt ? t.arrivedOther(contactName(contacts, a.takenBy), clock(a.arrivedAt)) : t.onTheWay}</p>
                )}
                <Button variant="sage" size="lg" block className="mt-4" icon={<Check className="size-6" strokeWidth={3} aria-hidden="true" />} onClick={() => closeAlert(a.id, me)}>
                  {t.closeTaken}
                </Button>
              </Card>
            ) : (
              <section aria-labelledby="esiti">
                <h2 id="esiti" className="section-title mb-2">{t.outcomes}</h2>
                <div className="flex flex-col gap-2">
                  <Outcome icon={Check} label={t.ok} hint={t.okHint} tone="sage" onClick={() => closeAlert(a.id, me)} />
                  {a.type !== 'farmaco' && (
                    <Outcome icon={Footprints} label={t.go} hint={t.goHint} tone="primary" onClick={() => takeAlert(a.id, me)} />
                  )}
                  {a.escalates && (
                    next ? (
                      <Outcome icon={ArrowRight} label={t.next(next.name)} hint={t.nextHint} tone="plain" onClick={() => advanceChain(a.id, 'manual')} />
                    ) : (
                      <p className="text-sm text-ink-soft px-2">{t.nextNone}</p>
                    )
                  )}
                </div>
              </section>
            )}
          </>
        )}


        {/* Catena completa e registro: servono, ma non devono spingere giù gli esiti */}
        <details className="group rounded-[var(--radius-card)] border border-line bg-surface shadow-card">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 font-bold [&::-webkit-details-marker]:hidden">
            {t.details}
            <ChevronDown className="size-5 text-ink-soft transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="flex flex-col gap-5 px-4 pb-4">
            {a.escalates && <Chain a={a} me={me} />}
            <Log a={a} />
          </div>
        </details>
      </div>
    </div>
  )
}

function Signals() {
  const checkins = useStore((s) => s.checkins)
  const phone = useStore((s) => s.phone)
  const what = useStore((s) => s.sharing.what)
  const t = copy.caregiver.avviso
  const last = checkins[0]
  return (
    <Card tone="soft">
      <h2 className="section-title">{t.signals}</h2>
      <dl className="mt-3 flex flex-col gap-3">
        <Signal icon={Sun} label={t.lastCheckin}>
          {!what.checkin ? t.notShared : last ? <span className="first-letter:uppercase inline-block">{dayLabel(last.at)} alle {clock(last.at)}</span> : t.noCheckin}
        </Signal>
        <Signal icon={Smartphone} label={t.phone}>{what.inattivita ? t.phoneStill(duration(phone.lastMovedAt)) : t.notShared}</Signal>
        <Signal icon={BatteryMedium} label={t.battery}>{what.inattivita ? `${phone.battery}%` : t.notShared}</Signal>
      </dl>
    </Card>
  )
}

function Signal({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid place-items-center size-10 rounded-full bg-surface text-primary shrink-0">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-sm text-ink-soft leading-tight">{label}</dt>
        <dd className="font-extrabold text-lg leading-tight">{children}</dd>
      </div>
    </div>
  )
}

function Outcome({
  icon: Icon, label, hint, tone, onClick,
}: { icon: LucideIcon; label: string; hint: string; tone: 'sage' | 'primary' | 'plain'; onClick: () => void }) {
  const styles = {
    sage: 'bg-sage-soft hover:bg-[oklch(0.92_0.04_155)] [&_.i]:bg-sage [&_.i]:text-white',
    primary: 'bg-accent-50 border border-accent-100 hover:bg-accent-100 [&_.i]:bg-primary [&_.i]:text-white',
    plain: 'bg-surface border border-line shadow-card hover:border-primary-tint [&_.i]:bg-surface-2 [&_.i]:text-ink',
  }
  return (
    <button type="button" onClick={onClick} className={`flex items-center gap-3 min-h-16 rounded-[var(--radius-btn)] px-4 py-3 text-left ${styles[tone]}`}>
      <span className="i grid place-items-center size-10 rounded-full shrink-0">
        <Icon className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </span>
      <span className="flex-1">
        <span className="block text-lg font-extrabold leading-tight">{label}</span>
        <span className="block text-sm text-ink-soft">{hint}</span>
      </span>
    </button>
  )
}

/** Il passaggio al contatto successivo, sempre in vista finché la catena corre. */
function ChainStatus({ a }: { a: Alert }) {
  const contacts = useStore((s) => s.contacts)
  const calling = useStore((s) => s.call?.alertId === a.id)
  const t = copy.caregiver.avviso
  const [, force] = useState(0)
  const running = a.status === 'attivo' && !a.exhausted && !calling

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => force((x) => x + 1), 200)
    return () => clearInterval(id)
  }, [running])

  const elapsed = Date.now() - new Date(a.notifiedAt).getTime()
  const left = Math.max(0, CHAIN_STEP_MS - elapsed)
  const current = contactName(contacts, a.chain[a.chainIndex])
  const next = a.chain[a.chainIndex + 1] ? contactName(contacts, a.chain[a.chainIndex + 1]) : null

  if (calling && a.status === 'attivo') return <p className="px-2 text-sm font-bold text-ink-soft">{t.chainPausedCall}</p>
  if (!running) return null
  return (
    <div className="rounded-2xl bg-surface-2 p-3" aria-live="polite">
      <p className="text-sm font-bold">
        {next ? t.countdown(current, Math.ceil(left / 1000), next) : t.countdownLast(current, Math.ceil(left / 1000))}
      </p>
      <div className="mt-2 h-1.5 rounded-full bg-line overflow-hidden" aria-hidden="true">
        <div className="h-full bg-primary rounded-full transition-[width] duration-200 ease-linear" style={{ width: `${(left / CHAIN_STEP_MS) * 100}%` }} />
      </div>
    </div>
  )
}

function Chain({ a, me }: { a: Alert; me: string }) {
  const contacts = useStore((s) => s.contacts)
  const t = copy.caregiver.avviso
  const excluded = contacts.filter((c) => !a.chain.includes(c.id))
  return (
    <section aria-labelledby="catena">
      <h2 id="catena" className="section-title mb-2">{t.chain}</h2>
      <ol className="flex flex-col gap-1.5">
        {a.chain.map((id, i) => {
          const c = contacts.find((x) => x.id === id)
          if (!c) return null
          const isTaker = a.takenBy === id
          const state = isTaker ? t.chainTaker : i < a.chainIndex || (a.exhausted && i === a.chainIndex) ? t.chainDone : i === a.chainIndex ? t.chainNow : t.chainNext
          const now = i === a.chainIndex && a.status === 'attivo' && !a.exhausted
          return (
            <li key={id} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${now ? 'bg-primary-soft' : isTaker ? 'bg-sage-soft' : ''}`}>
              <span className={`grid place-items-center size-8 rounded-full text-sm font-black ${i <= a.chainIndex ? 'bg-primary text-white' : 'bg-surface-2 text-ink-soft'}`}>{i + 1}</span>
              <span className="flex-1 font-bold">
                {c.name}{c.id === me && <span className="font-semibold text-ink-soft"> ({copy.common.you})</span>}
                <span className="block text-xs font-semibold text-ink-soft">{c.relation}{c.channel === 'sms' ? ' · SMS' : ''}</span>
              </span>
              <span className={`text-sm font-bold ${now ? 'text-primary-strong' : isTaker ? 'text-sage-ink' : 'text-ink-soft'}`}>{state}</span>
            </li>
          )
        })}
      </ol>
      {excluded.map((c) => (
        <p key={c.id} className="mt-2 px-3 text-sm text-ink-soft">{t.excluded(c.name)}</p>
      ))}
    </section>
  )
}

function Log({ a }: { a: Alert }) {
  return (
    <section aria-labelledby="log">
      <h2 id="log" className="section-title mb-2">{copy.caregiver.avviso.log}</h2>
      <ol className="border-l-2 border-line ml-2 flex flex-col gap-2">
        {a.log.map((e, i) => (
          <li key={i} className="pl-4 relative">
            <span className="absolute -left-[5px] top-2 size-2 rounded-full bg-primary-tint" aria-hidden="true" />
            <span className="text-sm text-ink-soft tabular-nums mr-2">{clock(e.at)}</span>
            <span className="font-semibold">{e.text}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
