import { CalendarDays, MapPin, PhoneIncoming, Pill, ShieldCheck, Smartphone, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Toggle } from '../../components/Toggle'
import { copy } from '../../copy'
import type { ShareLevel, Sharing, SharingWhat } from '../../data/types'
import { addDaysKey, prettyDay, todayKey } from '../../lib/time'
import { isPaused, useStore } from '../../store/useStore'
import { Done, ModeNote, PendingRequests, Review, useChangeFlow } from './change'

const items: { key: keyof SharingWhat; icon: LucideIcon }[] = [
  { key: 'checkin', icon: Sun },
  { key: 'inattivita', icon: Smartphone },
  { key: 'farmaci', icon: Pill },
  { key: 'posizioneSos', icon: MapPin },
]

/** Resume day ("riprende") ↔ pausedUntil (ultimo giorno di pausa) */
const resumeFromPaused = (paused?: string) => {
  if (!paused || paused < todayKey()) return undefined
  const [y, m, d] = paused.split('-').map(Number)
  return addDaysKey(1, new Date(y, m - 1, d))
}
const pausedFromResume = (resume?: string) => {
  if (!resume) return undefined
  const [y, m, d] = resume.split('-').map(Number)
  return addDaysKey(-1, new Date(y, m - 1, d))
}

/**
 * Cosa condivido: l'anziano decide cosa, con chi, e può mettere in pausa il buongiorno.
 * L'SOS resta sempre attivo. Ogni modifica passa da un riepilogo e si può annullare.
 */
export function CosaCondivido() {
  const sharing = useStore((s) => s.sharing)
  const settings = useStore((s) => s.settings)
  const contacts = useStore((s) => s.contacts)
  const flow = useChangeFlow()
  const t = copy.condivido

  const [what, setWhat] = useState<SharingWhat>(sharing.what)
  const [who, setWho] = useState<Record<string, ShareLevel>>(sharing.who)
  const initialResume = isPaused(settings) ? resumeFromPaused(settings.pausedUntil) : undefined
  const [resume, setResume] = useState<string | undefined>(initialResume)
  const [autoAnswer, setAutoAnswer] = useState(settings.autoAnswer)

  // Riepilogo in parole semplici
  const summary: string[] = []
  items.forEach(({ key }) => {
    if (what[key] !== sharing.what[key]) summary.push(what[key] ? t.sumOn(t.items[key].label, t.items[key].pron) : t.sumOff(t.items[key].label, t.items[key].pron))
  })
  contacts.forEach((c) => {
    if (who[c.id] !== sharing.who[c.id]) summary.push(t.sumWho(c.name, t.levels[who[c.id]]))
  })
  if (autoAnswer !== settings.autoAnswer) summary.push(autoAnswer ? copy.impostazioni.sumAutoOn : copy.impostazioni.sumAutoOff)
  if (resume !== initialResume) summary.push(resume ? t.sumPause(prettyDay(resume)) : t.sumPauseOff)

  const submit = () => {
    const nextSharing: Sharing = { what, who }
    const sharingChanged = JSON.stringify(nextSharing) !== JSON.stringify(sharing)
    const nextSettings = {
      ...(resume !== initialResume ? { pausedUntil: pausedFromResume(resume) } : {}),
      ...(autoAnswer !== settings.autoAnswer ? { autoAnswer } : {}),
    }
    flow.submit(summary, {
      ...(sharingChanged ? { sharing: nextSharing } : {}),
      ...(Object.keys(nextSettings).length ? { settings: nextSettings } : {}),
    })
  }

  if (flow.step === 'review') return <Review title={t.title} summary={summary} onConfirm={submit} onBack={flow.back} />
  if (flow.step === 'done' && flow.reqId) return <Done reqId={flow.reqId} backTo="/anziano" />

  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={t.title} back="/anziano" />
      <div className="flex-1 px-5 pb-6 flex flex-col gap-4">
        <p className="text-lg text-ink-soft">{t.intro}</p>
        <ModeNote />
        <PendingRequests />

        <section aria-labelledby="cosa" className="flex flex-col gap-3">
          <h2 id="cosa" className="mt-2 section-title">{t.whatTitle}</h2>
          {/* Un unico gruppo, una riga per voce: più facile da leggere a colpo d'occhio */}
          <ul className="rounded-[var(--radius-card)] bg-surface border border-line/70 shadow-card divide-y divide-line">
            {items.map(({ key, icon: Icon }) => (
              <li key={key} className="flex gap-4 items-start p-4">
                <span className="grid place-items-center size-10 rounded-xl bg-accent-50 text-primary shrink-0" aria-hidden="true">
                  <Icon className="size-5.5" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-lg font-extrabold leading-tight">{t.items[key].label}</p>
                  <p className="mt-1 text-ink-soft leading-snug">{what[key] ? t.items[key].on : t.items[key].off}</p>
                </div>
                <Toggle checked={what[key]} label={t.items[key].label} onChange={(v) => setWhat({ ...what, [key]: v })} />
              </li>
            ))}
            <li className="flex gap-4 items-start p-4">
              <span className="grid place-items-center size-10 rounded-xl bg-accent-50 text-primary shrink-0" aria-hidden="true">
                <PhoneIncoming className="size-5.5" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-extrabold leading-tight">{copy.impostazioni.autoAnswer}</p>
                <p className="mt-1 text-ink-soft leading-snug">{autoAnswer ? copy.impostazioni.autoAnswerOn : copy.impostazioni.autoAnswerOff}</p>
              </div>
              <Toggle checked={autoAnswer} label={copy.impostazioni.autoAnswer} onChange={setAutoAnswer} />
            </li>
            <li className="flex gap-4 items-start p-4 bg-sage-soft/60 rounded-b-[var(--radius-card)]">
              <span className="grid place-items-center size-10 rounded-xl bg-sage text-white shrink-0" aria-hidden="true">
                <ShieldCheck className="size-5.5" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-extrabold leading-tight">{t.items.sos.label}</p>
                <p className="mt-1 text-sage-ink leading-snug">{t.items.sos.on}</p>
              </div>
              <Toggle checked locked label={`${t.items.sos.label}: ${t.items.sos.on}`} />
            </li>
          </ul>
        </section>

        <section aria-labelledby="chi" className="flex flex-col gap-3">
          <h2 id="chi" className="mt-4 section-title">{t.whoTitle}</h2>
          <p className="-mt-1 text-ink-soft">{t.whoIntro}</p>
          {contacts.map((c) => (
            <Card key={c.id}>
              <div className="flex items-center gap-3">
                <span className="grid place-items-center size-11 rounded-full bg-primary-soft text-primary-strong font-black" aria-hidden="true">{c.name[0]}</span>
                <div>
                  <p className="text-lg font-extrabold leading-tight">{c.name}</p>
                  <p className="text-sm text-ink-soft">{c.relation}</p>
                </div>
              </div>
              {c.channel === 'sms' ? (
                <p className="mt-3 text-ink-soft">{t.smsOnly}</p>
              ) : (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label={`Cosa vede ${c.name}`}>
                    {(['tutto', 'avvisi'] as ShareLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        role="radio"
                        aria-checked={who[c.id] === lvl}
                        onClick={() => setWho({ ...who, [c.id]: lvl })}
                        className={`min-h-12 rounded-2xl px-3 font-bold border-2 ${who[c.id] === lvl ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line bg-surface'}`}
                      >
                        {t.levels[lvl]}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">
                    {t.levelHint[who[c.id]]}{c.kind === 'esterno' ? ` ${t.externalHint}` : ''}
                  </p>
                </>
              )}
            </Card>
          ))}
        </section>

        <section aria-labelledby="pausa" className="flex flex-col gap-3">
          <h2 id="pausa" className="mt-4 section-title">{t.pauseTitle}</h2>
          <Card>
            <div className="flex gap-4 items-start">
              <CalendarDays className="size-6 text-primary shrink-0 mt-1" aria-hidden="true" />
              <p className="text-ink-soft leading-snug">{resume ? t.pauseActive(prettyDay(resume)) : t.pauseIntro}</p>
            </div>
            <p className="mt-4 font-bold">{t.pauseResume}</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[1, 3, 7].map((n) => {
                const key = addDaysKey(n)
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={resume === key}
                    onClick={() => setResume(key)}
                    className={`min-h-14 rounded-2xl px-2 font-bold border-2 leading-tight ${resume === key ? 'border-primary bg-primary-soft text-primary-strong' : 'border-line bg-surface'}`}
                  >
                    {t.pauseOptions[n]}
                  </button>
                )
              })}
            </div>
            <label className="mt-3 flex items-center justify-between gap-3 min-h-12">
              <span className="font-bold">{t.pausePick}</span>
              <input
                type="date"
                min={addDaysKey(1)}
                value={resume ?? ''}
                onChange={(e) => setResume(e.target.value || undefined)}
                className="min-h-12 rounded-2xl border-2 border-line bg-surface px-3 font-bold"
              />
            </label>
            {resume && (
              <Button variant="ghost" size="md" className="mt-2 -ml-3" onClick={() => setResume(undefined)}>{t.pauseRemove}</Button>
            )}
          </Card>
        </section>
      </div>

      {/* Una sola azione principale, sempre a portata */}
      <div className="sticky bottom-0 z-10 bg-bg/95 backdrop-blur px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-line">
        <Button size="lg" block disabled={summary.length === 0} onClick={flow.review}>
          {summary.length ? copy.change.review : copy.change.noChanges}
        </Button>
      </div>
    </main>
  )
}
