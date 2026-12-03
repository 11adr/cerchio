import { Mic, PhoneOff, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { copy } from '../copy'
import { elder, ME_CAREGIVER } from '../data/mock'
import { contactName, useStore } from '../store/useStore'

/**
 * Chiamata simulata.
 * - Verso Maria dopo un avviso: se la risposta automatica è attiva, il suo telefono
 *   risponde da solo in vivavoce dopo un paio di squilli.
 * - Verso un contatto (da Maria o da Elena): chiamata normale, simulata.
 * Se durante una chiamata a Maria passi al ruolo Anziano, vedi il lato di Maria.
 */
export function CallOverlay() {
  const call = useStore((s) => s.call)
  const role = useStore((s) => s.role)
  const contacts = useStore((s) => s.contacts)
  const endCall = useStore((s) => s.endCall)
  const autoAnswer = useStore((s) => s.settings.autoAnswer)
  const [, force] = useState(0)

  useEffect(() => {
    if (!call) return
    const t = setInterval(() => force((x) => x + 1), 250)
    return () => clearInterval(t)
  }, [call])

  if (!call) return null

  const elapsed = (Date.now() - call.startedAt) / 1000
  const answered = elapsed > 2.2
  const toElder = !call.to
  const auto = toElder && !!call.alertId && autoAnswer
  const talk = Math.max(0, Math.floor(elapsed - 2.2))
  const timer = `${Math.floor(talk / 60)}:${String(talk % 60).padStart(2, '0')}`
  const caller = contactName(contacts, call.from ?? ME_CAREGIVER)
  const elderSide = toElder && role === 'anziano'
  const other = elderSide ? caller : toElder ? elder.shortName : contactName(contacts, call.to)

  const status = elderSide
    ? answered ? (auto ? copy.call.autoAnswered : copy.call.noAuto) : copy.call.elderIncoming(caller)
    : !answered ? copy.call.ringing : auto ? copy.call.autoAnswered : copy.call.noAuto

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-ink text-white animate-fade" role="dialog" aria-modal="true" aria-label={copy.call.calling(other)}>
      <p className="pt-[max(1rem,env(safe-area-inset-top))] text-center text-xs font-bold uppercase tracking-widest text-white/50">
        {elderSide ? copy.call.elderSide : toElder ? copy.call.simulated : copy.call.outgoing}
      </p>
      <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8 text-center">
        <div className="relative grid place-items-center">
          {!answered && <span className="absolute size-36 rounded-full bg-white/10 animate-pulse-soft" />}
          <span className="relative grid place-items-center size-28 rounded-full bg-accent-200 text-accent-900 text-5xl font-black">
            {other[0]}
          </span>
        </div>
        <div>
          <p className="text-3xl font-extrabold">{other}</p>
          <p className="text-white/70 mt-1" aria-live="polite">{status}</p>
          {answered && <p className="text-4xl font-bold tabular-nums mt-3">{timer}</p>}
        </div>
        {answered && auto && (
          <p className="text-white/80 text-base leading-relaxed max-w-72 rounded-2xl bg-white/10 p-4 animate-rise">
            {elderSide ? copy.call.elderAuto : copy.call.autoExplain}
          </p>
        )}
      </div>
      <div className="flex items-center justify-center gap-8 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <span className="flex flex-col items-center gap-2 text-sm text-white/70">
          <span className="grid place-items-center size-16 rounded-full bg-white/15"><Mic className="size-7" aria-hidden="true" /></span>
          {copy.call.mute}
        </span>
        <button type="button" onClick={endCall} className="flex flex-col items-center gap-2 text-sm text-white/90" aria-label={copy.call.end}>
          {/* Il rosso qui è il gesto universale di chiusura chiamata, non un segnale d'emergenza */}
          <span className="grid place-items-center size-20 rounded-full bg-[#d6453b]"><PhoneOff className="size-8" aria-hidden="true" /></span>
          {copy.common.close}
        </button>
        <span className="flex flex-col items-center gap-2 text-sm text-white/70">
          <span className={`grid place-items-center size-16 rounded-full ${auto && answered ? 'bg-white text-ink' : 'bg-white/15'}`}><Volume2 className="size-7" aria-hidden="true" /></span>
          {copy.call.speaker}
        </span>
      </div>
    </div>
  )
}
