import { Bell, ChevronRight, Clock, Lock, Pill, PhoneIncoming, Plus, ShieldCheck, Trash2, Volume2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Toggle } from '../../components/Toggle'
import { copy } from '../../copy'
import type { Med, TextSize } from '../../data/types'
import { speak } from '../../lib/speech'
import { prettyTime } from '../../lib/time'
import { useStore } from '../../store/useStore'
import { Done, ModeNote, PendingRequests, Review, useChangeFlow, usePrimaryName } from './change'

const t = copy.impostazioni

export function Impostazioni() {
  const settings = useStore((s) => s.settings)
  const meds = useStore((s) => s.meds)
  const update = useStore((s) => s.updatePersonal)
  const primary = usePrimaryName()
  const locked = settings.mode === 'assistita'

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.title} back="/anziano" />
      <div className="flex-1 px-5 pb-10 flex flex-col gap-4">
        <section aria-labelledby="per-te" className="flex flex-col gap-3">
          <h2 id="per-te" className="text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.personal}</h2>

          <Card>
            <p className="text-lg font-extrabold">{t.textSize}</p>
            <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.textSize}>
              {(['normale', 'grande', 'molto-grande'] as TextSize[]).map((size, i) => (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={settings.textSize === size}
                  onClick={() => update({ textSize: size })}
                  className={`flex flex-col items-center justify-center gap-1 min-h-20 rounded-2xl border-2 px-1 ${settings.textSize === size ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line bg-surface'}`}
                >
                  <span className="font-black leading-none" style={{ fontSize: `${1.1 + i * 0.35}rem` }} aria-hidden="true">Aa</span>
                  <span className="text-sm font-bold leading-tight">{t.textSizes[size]}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xl font-extrabold">{t.textPreview}</p>
          </Card>

          <Row icon={Volume2} title={t.voice} hint={t.voiceHint}>
            <Toggle checked={settings.voice} label={t.voice} onChange={(v) => update({ voice: v })} />
          </Row>
          {settings.voice && (
            <Button variant="quiet" size="md" className="self-start -mt-1" icon={<Volume2 className="size-5" aria-hidden="true" />} onClick={() => speak(t.voiceSample)}>
              {t.voiceTry}
            </Button>
          )}

          <Row icon={Bell} title={t.reminder} hint={t.reminderHint}>
            <Toggle checked={settings.checkinReminder} label={t.reminder} onChange={(v) => update({ checkinReminder: v })} />
          </Row>
        </section>

        <section aria-labelledby="per-cerchia" className="flex flex-col gap-3">
          <h2 id="per-cerchia" className="mt-4 text-sm font-extrabold uppercase tracking-wider text-ink-soft">{t.circle}</h2>
          <ModeNote />
          <PendingRequests />
          <LinkRow to="/anziano/impostazioni/orario" icon={Clock} title={t.checkinTime} hint={t.checkinTimeHint(prettyTime(settings.checkinTime))} locked={locked} primary={primary} />
          <LinkRow to="/anziano/impostazioni/farmaci" icon={Pill} title={t.meds} hint={t.medsHint(meds.length)} locked={locked} primary={primary} />
          <LinkRow to="/anziano/impostazioni/risposta" icon={PhoneIncoming} title={t.autoAnswer} hint={settings.autoAnswer ? copy.impostazioni.sumAutoOn : copy.impostazioni.sumAutoOff} locked={locked} primary={primary} />
          <Card tone="sage" className="flex gap-3 items-center">
            <ShieldCheck className="size-6 text-sage-ink shrink-0" aria-hidden="true" />
            <p className="font-bold text-sage-ink">{copy.mode.sosAlways}</p>
          </Card>
        </section>
      </div>
    </main>
  )
}

function Row({ icon: Icon, title, hint, children }: { icon: LucideIcon; title: string; hint: string; children: ReactNode }) {
  return (
    <Card className="flex items-center gap-4">
      <Icon className="size-6 text-primary shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-lg font-extrabold leading-tight">{title}</p>
        <p className="text-ink-soft leading-snug">{hint}</p>
      </div>
      {children}
    </Card>
  )
}

function LinkRow({ to, icon: Icon, title, hint, locked, primary }: { to: string; icon: LucideIcon; title: string; hint: string; locked: boolean; primary: string }) {
  return (
    <Link to={to} className="flex items-center gap-4 rounded-[var(--radius-card)] bg-surface border border-line p-5 hover:border-primary-tint">
      <Icon className="size-6 text-primary shrink-0" aria-hidden="true" />
      <span className="flex-1 min-w-0">
        <span className="block text-lg font-extrabold leading-tight">{title}</span>
        <span className="block text-ink-soft leading-snug">{hint}</span>
        {locked && (
          <span className="mt-1 flex items-center gap-1.5 text-sm font-bold text-primary-strong">
            <Lock className="size-4" aria-hidden="true" /> {copy.mode.lockHint(primary)}
          </span>
        )}
      </span>
      <ChevronRight className="size-6 text-ink-soft shrink-0" aria-hidden="true" />
    </Link>
  )
}

/** Barra in basso con l'unica azione principale della schermata. */
function SaveBar({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <div className="sticky bottom-0 z-10 bg-bg/95 backdrop-blur px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-line">
      <Button size="lg" block disabled={disabled} onClick={onClick}>
        {disabled ? copy.change.noChanges : copy.change.review}
      </Button>
    </div>
  )
}

const TIMES = ['07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00']

export function OrarioCheckin() {
  const current = useStore((s) => s.settings.checkinTime)
  const [time, setTime] = useState(current)
  const flow = useChangeFlow()
  const summary = time !== current ? [t.sumTime(prettyTime(time))] : []

  if (flow.step === 'review') return <Review title={t.checkinTime} summary={summary} onBack={flow.back} onConfirm={() => flow.submit(summary, { settings: { checkinTime: time } })} />
  if (flow.step === 'done' && flow.reqId) return <Done reqId={flow.reqId} backTo="/anziano/impostazioni" />

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.checkinTime} back="/anziano/impostazioni" />
      <div className="flex-1 px-5 pb-6 flex flex-col gap-4">
        <p className="text-lg text-ink-soft">{t.checkinTimeIntro}</p>
        <ModeNote />
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t.checkinTime}>
          {TIMES.map((x) => (
            <button
              key={x}
              type="button"
              role="radio"
              aria-checked={time === x}
              onClick={() => setTime(x)}
              className={`min-h-16 rounded-[var(--radius-btn)] border-2 text-2xl font-black ${time === x ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line bg-surface'}`}
            >
              {prettyTime(x)}
            </button>
          ))}
        </div>
      </div>
      <SaveBar disabled={!summary.length} onClick={flow.review} />
    </main>
  )
}

export function Farmaci() {
  const current = useStore((s) => s.meds)
  const [meds, setMeds] = useState<Med[]>(current)
  const [name, setName] = useState('')
  const [time, setTime] = useState('12:00')
  const flow = useChangeFlow()

  const added = meds.filter((m) => !current.some((c) => c.id === m.id))
  const removed = current.filter((c) => !meds.some((m) => m.id === c.id))
  const summary = [
    ...added.map((m) => t.sumMedAdd(m.name, prettyTime(m.time))),
    ...removed.map((m) => t.sumMedRemove(m.name)),
  ]

  if (flow.step === 'review') return <Review title={t.meds} summary={summary} onBack={flow.back} onConfirm={() => flow.submit(summary, { meds })} />
  if (flow.step === 'done' && flow.reqId) return <Done reqId={flow.reqId} backTo="/anziano/impostazioni" />

  const add = () => {
    const n = name.trim()
    if (!n) return
    setMeds([...meds, { id: `m-${Date.now()}`, name: n, time }].sort((a, b) => a.time.localeCompare(b.time)))
    setName('')
  }

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.meds} back="/anziano/impostazioni" />
      <div className="flex-1 px-5 pb-6 flex flex-col gap-4">
        <p className="text-lg text-ink-soft">{t.medsIntro}</p>
        <ModeNote />
        {meds.length === 0 && <p className="text-ink-soft">{t.medsEmpty}</p>}
        <ul className="flex flex-col gap-3">
          {meds.map((m) => (
            <li key={m.id}>
              <Card className="flex items-center gap-4">
                <Pill className="size-6 text-primary shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <p className="text-lg font-extrabold leading-tight">{m.name}</p>
                  <p className="text-ink-soft">{prettyTime(m.time)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMeds(meds.filter((x) => x.id !== m.id))}
                  className="size-12 grid place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                  aria-label={t.medRemove(m.name)}
                >
                  <Trash2 className="size-5" />
                </button>
              </Card>
            </li>
          ))}
        </ul>
        <Card tone="soft">
          <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); add() }}>
            <label className="flex flex-col gap-1">
              <span className="font-bold">{t.medName}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.medNamePlaceholder}
                className="min-h-14 rounded-2xl border-2 border-line bg-surface px-4 text-lg"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="font-bold">{t.medTime}</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="min-h-14 rounded-2xl border-2 border-line bg-surface px-4 text-lg font-bold" />
            </label>
            <Button type="submit" variant="secondary" size="md" icon={<Plus className="size-5" aria-hidden="true" />} disabled={!name.trim()}>
              {t.medAdd}
            </Button>
          </form>
        </Card>
      </div>
      <SaveBar disabled={!summary.length} onClick={flow.review} />
    </main>
  )
}

export function RispostaAutomatica() {
  const current = useStore((s) => s.settings.autoAnswer)
  const [on, setOn] = useState(current)
  const flow = useChangeFlow()
  const summary = on !== current ? [on ? t.sumAutoOn : t.sumAutoOff] : []

  if (flow.step === 'review') return <Review title={t.autoAnswer} summary={summary} onBack={flow.back} onConfirm={() => flow.submit(summary, { settings: { autoAnswer: on } })} />
  if (flow.step === 'done' && flow.reqId) return <Done reqId={flow.reqId} backTo="/anziano/impostazioni" />

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.autoAnswer} back="/anziano/impostazioni" />
      <div className="flex-1 px-5 pb-6 flex flex-col gap-4">
        <ModeNote />
        <Card className="flex gap-4 items-start">
          <PhoneIncoming className="size-6 text-primary shrink-0 mt-1" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-lg font-extrabold leading-tight">{t.autoAnswer}</p>
            <p className="mt-1 text-ink-soft leading-snug">{on ? t.autoAnswerOn : t.autoAnswerOff}</p>
          </div>
          <Toggle checked={on} label={t.autoAnswer} onChange={setOn} />
        </Card>
      </div>
      <SaveBar disabled={!summary.length} onClick={flow.review} />
    </main>
  )
}
