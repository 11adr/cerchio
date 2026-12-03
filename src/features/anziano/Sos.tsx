import { MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { HoldButton } from '../../components/HoldButton'
import { ScreenHeader } from '../../components/ScreenHeader'
import { copy } from '../../copy'
import { speak } from '../../lib/speech'
import { contactName, useActiveSos, useStore } from '../../store/useStore'

/**
 * SOS lato anziano. Qui la leggerezza sparisce: testi asciutti.
 * Tieni premuto → Avviso inviato → Aiuto in arrivo.
 */
export function Sos() {
  const sos = useActiveSos()
  const createAlert = useStore((s) => s.createAlert)
  const cancelSos = useStore((s) => s.cancelSos)
  const contacts = useStore((s) => s.contacts)
  const voice = useStore((s) => s.settings.voice)
  const showPosition = useStore((s) => s.sharing.what.posizioneSos)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const t = copy.anziano.sos

  // Voce sui cambi di stato
  const lastSpoken = useRef<string>('')
  useEffect(() => {
    if (!sos || !voice) return
    const key = `${sos.id}-${sos.status}`
    if (lastSpoken.current === key) return
    lastSpoken.current = key
    speak(sos.status === 'preso-in-carico' ? t.speakComing(contactName(contacts, sos.takenBy)) : t.speakSent)
  }, [sos, voice, contacts, t])

  if (!sos) {
    return (
      <main className="flex-1 flex flex-col bg-bg">
        <ScreenHeader back="/anziano" title={t.title} />
        <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6 pb-10 text-center">
          <div>
            <p className="text-2xl font-black">{t.instruction}</p>
            <p className="mt-2 text-ink-soft text-lg">{t.explain}</p>
          </div>
          <HoldButton label={t.hold} holdingLabel={t.holding} onComplete={() => createAlert('sos')} />
        </div>
      </main>
    )
  }

  const taken = sos.status === 'preso-in-carico'
  const notifying = contactName(contacts, sos.chain[sos.chainIndex])

  return (
    <main className="flex-1 flex flex-col bg-sos text-white">
      <ScreenHeader back="/anziano" tone="sos" />
      <div className="flex-1 flex flex-col px-6 pb-8">
        <div className="flex-1 flex flex-col justify-center gap-4" role="status" aria-live="assertive">
          <h1 className="text-[2.6rem] leading-none font-black">{taken ? t.coming : t.sent}</h1>
          <p className="text-2xl font-bold">
            {taken ? t.comingWho(contactName(contacts, sos.takenBy)) : t.notifying(notifying)}
          </p>
          <p className="mt-4 flex items-start gap-2 text-lg text-white/90">
            <MapPin className="size-6 shrink-0 mt-0.5" aria-hidden="true" />
            {showPosition ? t.position : t.positionOff}
          </p>
        </div>

        {confirmCancel ? (
          <div className="rounded-[var(--radius-card)] bg-white text-ink p-5 animate-rise">
            <p className="text-lg font-bold">{t.cancelConfirm}</p>
            <div className="mt-4 flex flex-col gap-2">
              <Button variant="secondary" size="lg" block onClick={() => setConfirmCancel(false)}>{t.cancelNo}</Button>
              <Button variant="ghost" size="md" block onClick={() => { cancelSos(); setConfirmCancel(false) }}>{t.cancelYes}</Button>
            </div>
          </div>
        ) : (
          <Button variant="sos-light" size="lg" block onClick={() => setConfirmCancel(true)}>
            {t.cancel}
          </Button>
        )}
      </div>
    </main>
  )
}
