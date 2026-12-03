import { Check } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ButtonLink } from '../../components/Button'
import { copy } from '../../copy'
import { speak } from '../../lib/speech'
import { useStore } from '../../store/useStore'

/** Schermata di conferma: visiva e, se attiva, vocale. Torna alla home da sola. */
export function Conferma({
  title,
  sub,
  spoken,
  tone = 'sage',
}: {
  title: string
  sub: string
  spoken: string
  tone?: 'sage' | 'soft'
}) {
  const navigate = useNavigate()
  const voice = useStore((s) => s.settings.voice)

  useEffect(() => {
    if (voice) speak(spoken)
    const t = setTimeout(() => navigate('/anziano', { replace: true }), 7000)
    return () => clearTimeout(t)
  }, [voice, spoken, navigate])

  return (
    <main className={`flex-1 flex flex-col px-6 pb-8 pt-[max(2rem,env(safe-area-inset-top))] ${tone === 'sage' ? 'bg-sage-soft' : 'bg-surface-2'}`}>
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6" role="status" aria-live="polite">
        <span className="relative grid place-items-center">
          <span className="absolute size-44 rounded-full bg-sage/15 animate-pulse-soft" />
          <span className="relative grid place-items-center size-32 rounded-full bg-sage text-white animate-rise">
            <Check className="size-16" strokeWidth={3} aria-hidden="true" />
          </span>
        </span>
        <h1 className="text-[1.9rem] leading-tight font-black text-ink max-w-80">{title}</h1>
        <p className="text-xl text-sage-ink font-semibold">{sub}</p>
      </div>
      <ButtonLink to="/anziano" variant="secondary" size="lg" block>
        {copy.common.home}
      </ButtonLink>
    </main>
  )
}

export function ConfermaBene() {
  const c = copy.anziano.conferma
  return <Conferma title={c.title} sub={c.sub} spoken={c.speak} />
}
