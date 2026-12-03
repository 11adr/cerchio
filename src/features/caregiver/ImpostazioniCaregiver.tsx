import { Check, ChevronRight, LogOut, Pill, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Toggle } from '../../components/Toggle'
import { copy } from '../../copy'
import type { CaregiverPrefs, ChangePatch, Med, Mode } from '../../data/types'
import { addDaysKey, prettyDay, prettyTime } from '../../lib/time'
import { isPaused, useStore } from '../../store/useStore'

const t = copy.cgImpostazioni
const list = 'rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line'

export function ImpostazioniCaregiver() {
  const prefs = useStore((s) => s.prefs)
  const setPrefs = useStore((s) => s.setPrefs)
  const setRole = useStore((s) => s.setRole)
  const settings = useStore((s) => s.settings)
  const navigate = useNavigate()

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.title} back="/caregiver" />
      <div className="px-5 pb-10 flex flex-col gap-4">
        <section className="flex flex-col gap-2">
          <h2 className="section-title">{t.notifications}</h2>
          <ul className={list}>
            {(Object.keys(t.prefs) as (keyof CaregiverPrefs)[]).map((k) => (
              <li key={k} className="flex items-center gap-3 p-4">
                <div className="flex-1">
                  <p className="font-extrabold leading-tight">{t.prefs[k].label}</p>
                  <p className="text-sm text-ink-soft leading-snug">{t.prefs[k].hint}</p>
                </div>
                <Toggle checked={prefs[k]} label={t.prefs[k].label} onChange={(v) => setPrefs({ [k]: v })} />
              </li>
            ))}
          </ul>
          <p className="px-1 text-sm text-ink-soft">{t.alwaysOn}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="section-title mt-2">{t.elder}</h2>
          <Link to="/caregiver/impostazioni/maria" className={`${list} flex items-center gap-3 p-4`}>
            <div className="flex-1">
              <p className="font-extrabold">{t.checkinTime} · {t.meds} · {t.mode}</p>
              <p className="text-sm text-ink-soft">
                {prettyTime(settings.checkinTime)} · {copy.mode[settings.mode]}
                {isPaused(settings) ? ` · ${t.pauseUntil(prettyDay(addDaysKey(1, new Date(settings.pausedUntil + 'T12:00'))))}` : ''}
              </p>
            </div>
            <ChevronRight className="size-5 text-ink-soft" aria-hidden="true" />
          </Link>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="section-title mt-2">{t.account}</h2>
          <Card className="flex items-center gap-4">
            <span className="grid place-items-center size-12 rounded-full bg-accent-100 text-primary-strong text-lg font-black" aria-hidden="true">G</span>
            <div className="min-w-0">
              <p className="font-extrabold">{t.accountName}</p>
              <p className="text-sm text-ink-soft truncate">{t.accountPhone} · {t.accountMail}</p>
            </div>
          </Card>
          <Button variant="secondary" size="md" block icon={<LogOut className="size-5" aria-hidden="true" />} onClick={() => { setRole(null); navigate('/') }}>
            {t.logout}
          </Button>
          <p className="px-1 text-sm text-ink-soft text-center">{t.logoutHint}</p>
        </section>
      </div>
    </main>
  )
}

const TIMES = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30']

/** Impostazioni di Maria, cambiate dal caregiver: un salvataggio solo, Maria riceve un avviso. */
export function ImpostazioniMaria() {
  const settings = useStore((s) => s.settings)
  const current = useStore((s) => s.meds)
  const change = useStore((s) => s.caregiverChange)
  const ci = copy.impostazioni
  const cd = copy.condivido

  const initialResume = isPaused(settings) ? addDaysKey(1, new Date(settings.pausedUntil + 'T12:00')) : undefined
  const [time, setTime] = useState(settings.checkinTime)
  const [mode, setMode] = useState<Mode>(settings.mode)
  const [resume, setResume] = useState<string | undefined>(initialResume)
  const [meds, setMeds] = useState<Med[]>(current)
  const [name, setName] = useState('')
  const [medTime, setMedTime] = useState('12:00')
  const [saved, setSaved] = useState(false)

  const added = meds.filter((m) => !current.some((c) => c.id === m.id))
  const removed = current.filter((c) => !meds.some((m) => m.id === c.id))
  const summary = [
    ...(time !== settings.checkinTime ? [ci.sumTime(prettyTime(time))] : []),
    ...(mode !== settings.mode ? [t.sumMode(copy.mode[mode])] : []),
    ...(resume !== initialResume ? [resume ? cd.sumPause(prettyDay(resume)) : cd.sumPauseOff] : []),
    ...added.map((m) => ci.sumMedAdd(m.name, prettyTime(m.time))),
    ...removed.map((m) => ci.sumMedRemove(m.name)),
  ]

  const save = () => {
    const s: ChangePatch['settings'] = {}
    if (time !== settings.checkinTime) s.checkinTime = time
    if (mode !== settings.mode) s.mode = mode
    if (resume !== initialResume) s.pausedUntil = resume ? addDaysKey(-1, new Date(resume + 'T12:00')) : undefined
    change(summary, { ...(Object.keys(s).length ? { settings: s } : {}), ...(added.length || removed.length ? { meds } : {}) })
    setSaved(true)
  }

  const chip = (on: boolean) => `min-h-12 rounded-2xl px-2 font-bold border-2 ${on ? 'border-primary bg-accent-50 text-primary-strong' : 'border-line bg-surface'}`

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.elder} back="/caregiver/impostazioni" />
      <div className="flex-1 px-5 pb-6 flex flex-col gap-4">
        <p className="text-ink-soft">{t.elderIntro}</p>
        {saved && summary.length === 0 && (
          <Card tone="sage" className="flex items-center gap-3 animate-rise" role="status">
            <Check className="size-5 text-sage-ink" strokeWidth={3} aria-hidden="true" /><p className="font-bold">{t.saved}</p>
          </Card>
        )}

        <Card>
          <h2 className="section-title">{t.checkinTime}</h2>
          <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.checkinTime}>
            {TIMES.map((x) => (
              <button key={x} type="button" role="radio" aria-checked={time === x} onClick={() => setTime(x)} className={chip(time === x)}>{prettyTime(x)}</button>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="section-title">{t.mode}</h2>
          <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.mode}>
            {(['autonoma', 'assistita'] as Mode[]).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={chip(mode === m)}>{copy.mode[m]}</button>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-soft">{t.modeHint[mode]}</p>
          <p className="mt-1 text-sm text-ink-soft">{copy.mode.sosAlways}</p>
        </Card>

        <Card>
          <h2 className="section-title">{t.pause}</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={!resume} onClick={() => setResume(undefined)} className={chip(!resume)}>{t.pauseNone}</button>
            {[1, 3, 7].map((n) => {
              const k = addDaysKey(n)
              return <button key={n} type="button" aria-pressed={resume === k} onClick={() => setResume(k)} className={chip(resume === k)}>{cd.pauseOptions[n]}</button>
            })}
          </div>
          {resume && <p className="mt-2 text-sm text-ink-soft">{cd.pauseActive(prettyDay(resume))}</p>}
        </Card>

        <Card>
          <h2 className="section-title">{t.meds}</h2>
          <ul className="mt-2 flex flex-col divide-y divide-line">
            {meds.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-2">
                <Pill className="size-5 text-primary shrink-0" aria-hidden="true" />
                <span className="flex-1"><span className="block font-bold">{m.name}</span><span className="block text-sm text-ink-soft">{prettyTime(m.time)}</span></span>
                <button type="button" onClick={() => setMeds(meds.filter((x) => x.id !== m.id))} className="size-11 grid place-items-center rounded-full text-ink-soft hover:bg-surface-2" aria-label={ci.medRemove(m.name)}>
                  <Trash2 className="size-4.5" />
                </button>
              </li>
            ))}
          </ul>
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) return
              setMeds([...meds, { id: `m-${Date.now()}`, name: name.trim(), time: medTime }].sort((a, b) => a.time.localeCompare(b.time)))
              setName('')
            }}
          >
            <input aria-label={ci.medName} value={name} onChange={(e) => setName(e.target.value)} placeholder={ci.medName} className="flex-1 min-w-0 min-h-12 rounded-2xl border border-line bg-surface px-3 font-semibold" />
            <input aria-label={ci.medTime} type="time" value={medTime} onChange={(e) => setMedTime(e.target.value)} className="min-h-12 rounded-2xl border border-line bg-surface px-2 font-bold" />
            <button type="submit" disabled={!name.trim()} className="size-12 shrink-0 grid place-items-center rounded-2xl bg-primary text-white disabled:opacity-40" aria-label={ci.medAdd}>
              <Plus className="size-5" />
            </button>
          </form>
        </Card>
      </div>
      <div className="sticky bottom-0 z-10 bg-bg/95 backdrop-blur px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-line">
        <Button size="lg" block disabled={!summary.length} onClick={save}>{summary.length ? t.save : t.noChanges}</Button>
      </div>
    </main>
  )
}
