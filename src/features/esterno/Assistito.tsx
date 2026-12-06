import { BatteryMedium, Check, Clock, EyeOff, KeyRound, Smartphone, Stethoscope, Sun, TreePine } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { copy } from '../../copy'
import { houseNotes, ME_EXTERNAL } from '../../data/mock'
import { ago, clock, prettyTime, todayKey } from '../../lib/time'
import { todayShift, useStore, useTodayCheckin } from '../../store/useStore'
import { FamilyList, HandoverList } from './Profilo'

const noteIcons = [KeyRound, TreePine, Stethoscope]

/** Maria: stato di oggi (solo durante il turno e solo ciò che Maria condivide), farmaci, istruzioni, famiglia, note dei turni. */
export function Assistito() {
  const shift = useStore((s) => todayShift(s.shifts))
  const sharing = useStore((s) => s.sharing)
  const meds = useStore((s) => s.meds)
  const medLog = useStore((s) => s.medLog)
  const phone = useStore((s) => s.phone)
  const setMed = useStore((s) => s.setMed)
  const handovers = useStore((s) => s.handovers)
  const today = useTodayCheckin()
  const checkinTime = useStore((s) => s.settings.checkinTime)
  const t = copy.esterno
  const st = copy.caregiver.stato

  const onShift = shift?.status === 'in-corso'
  const onlyAlerts = sharing.who[ME_EXTERNAL] === 'avvisi'
  const shiftMeds = shift ? meds.filter((m) => m.time < shift.end) : []

  return (
    <div className="px-5 pb-8 flex flex-col gap-4">
      <h1 className="text-2xl font-black">{t.tabs.assistito}</h1>

      <section aria-labelledby="stato-oggi" className="flex flex-col gap-3">
        <h2 id="stato-oggi" className="section-title">{t.statusTitle}</h2>
        {!onShift ? (
          <Card tone="soft" className="flex gap-3 items-start">
            <Clock className="size-5 text-ink-soft shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-semibold text-ink-soft">{t.outsideShift}</p>
          </Card>
        ) : onlyAlerts ? (
          <Card tone="soft" className="flex gap-3 items-start">
            <EyeOff className="size-5 text-ink-soft shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-semibold text-ink-soft">{t.onlyAlerts}</p>
          </Card>
        ) : (
          <>
            {sharing.what.checkin && (
              <Card tone={today?.status === 'bene' ? 'sage' : 'soft'} className="flex gap-3 items-start">
                <Sun className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-bold leading-snug">
                  {today ? (today.status === 'bene' ? st.checkinBene(clock(today.at)) : st.checkinNonBene(clock(today.at))) : st.checkinWaiting(prettyTime(checkinTime))}
                </p>
              </Card>
            )}
            {sharing.what.inattivita && (
              <div className="grid grid-cols-2 gap-3">
                <Card>
                  <p className="flex items-center gap-2 text-sm font-bold text-ink-soft"><Smartphone className="size-4.5" aria-hidden="true" />{st.phoneTitle}</p>
                  <p className="mt-2 font-bold leading-snug">{st.phoneMoved(ago(phone.lastMovedAt))}</p>
                </Card>
                <Card>
                  <p className="flex items-center gap-2 text-sm font-bold text-ink-soft"><BatteryMedium className="size-4.5" aria-hidden="true" />{st.batteryTitle}</p>
                  <p className="mt-2 text-2xl font-black">{phone.battery}%</p>
                </Card>
              </div>
            )}
            {sharing.what.farmaci && (
              <Card>
                <h3 className="section-title">{t.medsTitle}</h3>
                {shiftMeds.length === 0 && <p className="mt-2 text-ink-soft">{t.medNone}</p>}
                <ul className="mt-3 flex flex-col gap-3">
                  {shiftMeds.map((m) => {
                    const entry = medLog.find((l) => l.medId === m.id && l.date === todayKey())
                    const taken = entry && entry.status !== 'piu-tardi'
                    return (
                      <li key={m.id} className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-bold">{m.name}</span>
                          <span className="text-sm text-ink-soft tabular-nums">{prettyTime(m.time)}</span>
                        </div>
                        {taken ? (
                          <p className="flex items-center gap-2 text-sage-ink font-bold"><Check className="size-5" strokeWidth={3} aria-hidden="true" />{t.medDone(clock(entry.at))}</p>
                        ) : (
                          <Button variant="sage" size="md" block icon={<Check className="size-5" strokeWidth={3} aria-hidden="true" />} onClick={() => setMed(m.id, 'confermata-esterno')}>
                            {t.medConfirm}
                          </Button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </Card>
            )}
            <p className="px-1 text-sm text-ink-soft">{t.sharedNote}</p>
          </>
        )}
      </section>

      <section aria-labelledby="istruzioni" className="flex flex-col gap-3">
        <h2 id="istruzioni" className="section-title mt-2">{t.instructions}</h2>
        <ul className="rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line">
          {houseNotes.map((n, i) => {
            const Icon = noteIcons[i] ?? KeyRound
            return (
              <li key={n.title} className="flex gap-3 p-4">
                <span className="grid place-items-center size-10 rounded-xl bg-accent-50 text-primary shrink-0"><Icon className="size-5" aria-hidden="true" /></span>
                <div>
                  <p className="font-extrabold">{n.title}</p>
                  <p className="text-ink-soft leading-snug">{n.text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <FamilyList />

      <section aria-labelledby="note-turni" className="flex flex-col gap-2">
        <h2 id="note-turni" className="section-title mt-2">{copy.esterno.handover.previous}</h2>
        <HandoverList items={handovers.slice(0, 5)} empty={copy.esterno.handover.empty} />
      </section>
    </div>
  )
}
