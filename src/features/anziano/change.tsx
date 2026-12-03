import { Check, Lock, Send, Undo2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button, ButtonLink } from '../../components/Button'
import { Card } from '../../components/Card'
import { ScreenHeader } from '../../components/ScreenHeader'
import { copy } from '../../copy'
import { ME_CAREGIVER } from '../../data/mock'
import type { ChangePatch } from '../../data/types'
import { speak } from '../../lib/speech'
import { contactName, useStore } from '../../store/useStore'

export const usePrimaryName = () => {
  const contacts = useStore((s) => s.contacts)
  return contactName(contacts, ME_CAREGIVER)
}

/**
 * Flusso comune per ogni modifica che riguarda la cerchia:
 * modifica → riepilogo → conferma (autonoma) o richiesta (assistita) → fatto, con annulla.
 */
export function useChangeFlow() {
  const [step, setStep] = useState<'edit' | 'review' | 'done'>('edit')
  const [reqId, setReqId] = useState<string | null>(null)
  const requestChange = useStore((s) => s.requestChange)
  return {
    step,
    reqId,
    review: () => setStep('review'),
    back: () => setStep('edit'),
    submit: (summary: string[], patch: ChangePatch) => {
      const r = requestChange(summary, patch)
      setReqId(r.id)
      setStep('done')
    },
    reset: () => { setStep('edit'); setReqId(null) },
  }
}

export function Review({
  title,
  summary,
  onConfirm,
  onBack,
}: {
  title: string
  summary: string[]
  onConfirm: () => void
  onBack: () => void
}) {
  const mode = useStore((s) => s.settings.mode)
  const primary = usePrimaryName()
  const t = copy.change
  return (
    <main className="flex-1 flex flex-col">
      <ScreenHeader title={title} back={undefined} />
      <div className="flex-1 flex flex-col px-5 pb-8">
        <h1 className="text-[1.8rem] leading-tight font-black">{t.reviewTitle}</h1>
        <p className="mt-1 text-ink-soft">{mode === 'autonoma' ? t.reviewSubAuto : t.reviewSubAssist(primary)}</p>
        <Card tone="soft" className="mt-5">
          <ul className="flex flex-col gap-3">
            {summary.map((line) => (
              <li key={line} className="flex gap-3 items-start text-lg font-bold leading-snug">
                <span className="mt-1.5 size-2.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        </Card>
        <div className="flex-1" />
        <div className="flex flex-col gap-3 pt-6">
          <Button
            size="xl"
            block
            icon={mode === 'autonoma' ? <Check className="size-7" strokeWidth={3} aria-hidden="true" /> : <Send className="size-6" aria-hidden="true" />}
            onClick={onConfirm}
          >
            {mode === 'autonoma' ? t.confirm : t.ask(primary)}
          </Button>
          <Button variant="secondary" size="lg" block onClick={onBack}>{t.back}</Button>
        </div>
      </div>
    </main>
  )
}

/** Esito: fatto (con «Annulla la modifica») oppure richiesta inviata (con «Ritira la richiesta»). */
export function Done({ reqId, backTo }: { reqId: string; backTo: string }) {
  const req = useStore((s) => s.requests.find((r) => r.id === reqId))
  const undo = useStore((s) => s.undoChange)
  const voice = useStore((s) => s.settings.voice)
  const primary = usePrimaryName()
  const t = copy.change
  const [initial] = useState(req?.status)
  const asked = req?.status === 'in-attesa'
  const cancelled = req?.status === 'annullata'

  useEffect(() => {
    if (!voice || !req) return
    speak(req.status === 'in-attesa' ? t.askedSpeak(primary) : t.doneSpeak)
    // solo all'arrivo sulla schermata
  }, [])

  if (!req) return null

  return (
    <main className={`flex-1 flex flex-col px-6 pb-8 pt-[max(2rem,env(safe-area-inset-top))] ${cancelled ? 'bg-surface-2' : asked ? 'bg-primary-soft' : 'bg-sage-soft'}`}>
      <div className="flex-1 flex flex-col justify-center gap-5" role="status" aria-live="polite">
        <span className={`grid place-items-center size-20 rounded-full text-white ${cancelled ? 'bg-ink-soft' : asked ? 'bg-primary' : 'bg-sage'}`}>
          {cancelled ? <Undo2 className="size-9" aria-hidden="true" /> : asked ? <Send className="size-9" aria-hidden="true" /> : <Check className="size-10" strokeWidth={3} aria-hidden="true" />}
        </span>
        <h1 className="text-[1.9rem] leading-tight font-black">
          {cancelled ? (initial === 'applicata' ? t.undone : t.withdrawn) : asked ? t.askedTitle(primary) : t.doneTitle}
        </h1>
        {asked && <p className="text-lg text-ink-soft">{t.askedSub}</p>}
        <ul className="flex flex-col gap-2">
          {req.summary.map((line) => (
            <li key={line} className={`text-lg font-semibold ${cancelled ? 'line-through text-ink-soft' : ''}`}>{line}</li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <ButtonLink to={backTo} size="lg" block variant={cancelled ? 'primary' : 'secondary'}>{copy.common.done}</ButtonLink>
        {!cancelled && (
          <Button variant="ghost" size="md" block icon={<Undo2 className="size-5" aria-hidden="true" />} onClick={() => undo(req.id)}>
            {asked ? t.withdraw : t.undo}
          </Button>
        )}
      </div>
    </main>
  )
}

/** Fascia che spiega la modalità. In assistita mostra il lucchetto. */
export function ModeNote() {
  const mode = useStore((s) => s.settings.mode)
  const primary = usePrimaryName()
  if (mode === 'autonoma') return null
  return (
    <Card tone="primary" className="flex gap-3 items-start">
      <Lock className="size-5 text-primary-strong shrink-0 mt-1" aria-hidden="true" />
      <p className="font-semibold leading-snug">{copy.mode.assistitaInfo(primary)}</p>
    </Card>
  )
}

/** Richieste in attesa: visibili all'anziano, con la possibilità di ritirarle. */
export function PendingRequests() {
  const requests = useStore((s) => s.requests)
  const undo = useStore((s) => s.undoChange)
  const primary = usePrimaryName()
  const pending = requests.filter((r) => r.status === 'in-attesa')
  if (!pending.length) return null
  return (
    <div className="flex flex-col gap-2">
      {pending.map((r) => (
        <Card key={r.id} tone="amber">
          <p className="text-sm font-bold text-amber">{copy.change.pending(primary)}</p>
          <p className="mt-1 font-bold">{r.summary.join(' · ')}</p>
          <Button variant="ghost" size="md" className="mt-2 -ml-3" onClick={() => undo(r.id)}>{copy.change.withdraw}</Button>
        </Card>
      ))}
    </div>
  )
}
