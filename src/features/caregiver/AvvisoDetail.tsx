import { ArrowRight, BatteryMedium, Check, Footprints, Phone, Smartphone, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { UrgencyChip } from '../../components/UrgencyChip'
import { copy } from '../../copy'
import { ME_CAREGIVER } from '../../data/mock'
import type { Alert } from '../../data/types'
import { clock, dayLabel, duration } from '../../lib/time'
import { contactName, useStore } from '../../store/useStore'

/** Avviso attivo: segnali in un'unica schermata, chiamata, tre esiti. */
export function AvvisoDetail() {
  const { id } = useParams()
  const alert = useStore((s) => s.alerts.find((a) => a.id === id))
  if (!alert) return <Navigate to="/caregiver/avvisi" replace />
  if (alert.type === 'sos') return <Navigate to={`/caregiver/sos/${alert.id}`} replace />
  return <Detail a={alert} />
}

function Detail({ a }: { a: Alert }) {
  const contacts = useStore((s) => s.contacts)
  const meds = useStore((s) => s.meds)
  const startCall = useStore((s) => s.startCall)
  const takeAlert = useStore((s) => s.takeAlert)
  const closeAlert = useStore((s) => s.closeAlert)
  const notifyNext = useStore((s) => s.notifyNext)
  const t = copy.caregiver.avviso

  const next = contacts[a.chainIndex + 1]
  const med = meds.find((m) => m.id === a.medId)
  const title = a.type === 'farmaco' && med ? copy.medAlert(med.name) : copy.alertTitle[a.type]

  return (
    <div className="pb-10">
      <ScreenHeader back="/caregiver/avvisi" />
      <div className="px-5 flex flex-col gap-4">
        <div>
          <UrgencyChip urgency={a.urgency} />
          <h1 className="mt-3 text-[1.6rem] leading-tight font-black">{title}</h1>
          {a.type === 'farmaco' && <p className="mt-1 text-ink-soft">{copy.medAlertSub}</p>}
        </div>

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
              <Button size="lg" block icon={<Phone className="size-6" aria-hidden="true" />} onClick={() => startCall(a.id)}>
                {t.call}
              </Button>
              <p className="mt-2 px-2 text-sm text-ink-soft text-center">{t.callHint}</p>
            </div>

            {a.status === 'preso-in-carico' ? (
              <Card tone="primary">
                <p className="text-lg font-extrabold">
                  {a.takenBy === ME_CAREGIVER ? t.takenMe : t.takenOther(contactName(contacts, a.takenBy))}
                </p>
                {a.takenBy === ME_CAREGIVER && <p className="mt-1 text-ink-soft">{t.takenMeSub}</p>}
                <Button variant="sage" size="lg" block className="mt-4" icon={<Check className="size-6" strokeWidth={3} aria-hidden="true" />} onClick={() => closeAlert(a.id, ME_CAREGIVER)}>
                  {t.closeTaken}
                </Button>
              </Card>
            ) : (
              <section aria-labelledby="esiti">
                <h2 id="esiti" className="text-sm font-extrabold uppercase tracking-wider text-ink-soft mb-2">{t.outcomes}</h2>
                <div className="flex flex-col gap-2">
                  <Outcome icon={Check} label={t.ok} hint={t.okHint} tone="sage" onClick={() => closeAlert(a.id, ME_CAREGIVER)} />
                  {a.type !== 'farmaco' && (
                    <Outcome icon={Footprints} label={t.go} hint={t.goHint} tone="primary" onClick={() => takeAlert(a.id, ME_CAREGIVER)} />
                  )}
                  {a.escalates && (
                    next ? (
                      <Outcome icon={ArrowRight} label={t.next(next.name)} hint={t.nextHint} tone="plain" onClick={() => notifyNext(a.id)} />
                    ) : (
                      <p className="text-sm text-ink-soft px-2">{t.nextNone}</p>
                    )
                  )}
                </div>
              </section>
            )}
          </>
        )}

        {a.escalates && <Chain a={a} />}
        <Log a={a} />
      </div>
    </div>
  )
}

function Signals() {
  const checkins = useStore((s) => s.checkins)
  const phone = useStore((s) => s.phone)
  const t = copy.caregiver.avviso
  const last = checkins[0]
  return (
    <Card tone="soft">
      <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.signals}</h2>
      <dl className="mt-3 flex flex-col gap-3">
        <Signal icon={Sun} label={t.lastCheckin}>
          {last ? <span className="first-letter:uppercase inline-block">{dayLabel(last.at)} alle {clock(last.at)}</span> : t.noCheckin}
        </Signal>
        <Signal icon={Smartphone} label={t.phone}>{t.phoneStill(duration(phone.lastMovedAt))}</Signal>
        <Signal icon={BatteryMedium} label={t.battery}>{phone.battery}%</Signal>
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
    sage: 'bg-sage-soft hover:bg-[#dfeadd] [&_.i]:bg-sage [&_.i]:text-white',
    primary: 'bg-primary-soft hover:bg-[#f8e0dc] [&_.i]:bg-primary [&_.i]:text-white',
    plain: 'bg-surface border border-line hover:border-primary-tint [&_.i]:bg-surface-2 [&_.i]:text-ink',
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

function Chain({ a }: { a: Alert }) {
  const contacts = useStore((s) => s.contacts)
  const t = copy.caregiver.avviso
  return (
    <section aria-labelledby="catena">
      <h2 id="catena" className="text-sm font-extrabold uppercase tracking-wider text-ink-soft mb-2">{t.chain}</h2>
      <ol className="flex flex-col gap-1.5">
        {contacts.map((c, i) => {
          const state = i < a.chainIndex ? t.chainDone : i === a.chainIndex ? t.chainNow : t.chainNext
          const now = i === a.chainIndex && a.status === 'attivo'
          return (
            <li key={c.id} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${now ? 'bg-primary-soft' : ''}`}>
              <span className={`grid place-items-center size-8 rounded-full text-sm font-black ${i <= a.chainIndex ? 'bg-primary text-white' : 'bg-surface-2 text-ink-soft'}`}>{i + 1}</span>
              <span className="flex-1 font-bold">
                {c.name}{c.id === ME_CAREGIVER && <span className="font-semibold text-ink-soft"> ({copy.common.you})</span>}
                <span className="block text-xs font-semibold text-ink-soft">{c.relation}{c.channel === 'sms' ? ' · SMS' : ''}</span>
              </span>
              <span className={`text-sm font-bold ${now ? 'text-primary-strong' : 'text-ink-soft'}`}>{state}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Log({ a }: { a: Alert }) {
  return (
    <section aria-labelledby="log">
      <h2 id="log" className="text-sm font-extrabold uppercase tracking-wider text-ink-soft mb-2">{copy.caregiver.avviso.log}</h2>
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
