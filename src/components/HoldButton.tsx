import { useEffect, useRef, useState } from 'react'

/**
 * Pulsante da tenere premuto, con anello di avanzamento.
 * Evita le attivazioni per errore. Funziona con dito, mouse e tastiera (Spazio/Invio tenuti premuti).
 */
export function HoldButton({
  duration = 3000,
  onComplete,
  label,
  holdingLabel,
  size = 240,
}: {
  duration?: number
  onComplete: () => void
  label: string
  holdingLabel: string
  size?: number
}) {
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const raf = useRef<number | null>(null)
  const start = useRef(0)
  const done = useRef(false)

  const stop = () => {
    if (raf.current) cancelAnimationFrame(raf.current)
    raf.current = null
    setHolding(false)
    if (!done.current) setProgress(0)
  }

  const tick = () => {
    const p = Math.min(1, (performance.now() - start.current) / duration)
    setProgress(p)
    if (p >= 1) {
      done.current = true
      setHolding(false)
      navigator.vibrate?.(200)
      onComplete()
      return
    }
    raf.current = requestAnimationFrame(tick)
  }

  const begin = () => {
    if (holding || done.current) return
    start.current = performance.now()
    setHolding(true)
    navigator.vibrate?.(30)
    raf.current = requestAnimationFrame(tick)
  }

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current) }, [])

  const r = 46
  const c = 2 * Math.PI * r
  const secondsLeft = Math.ceil((1 - progress) * (duration / 1000))

  return (
    <button
      type="button"
      className="relative grid place-items-center rounded-full touch-none select-none"
      style={{ width: size, height: size, WebkitTouchCallout: 'none' }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); begin() }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin() } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop() }}
      aria-label={`${label}. Tieni premuto per ${duration / 1000} secondi.`}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-sos-soft)" strokeWidth="6" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          stroke="var(--color-sos-deep)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - progress)}
        />
      </svg>
      <span
        className={`grid place-items-center rounded-full bg-sos text-white transition-transform duration-200 ${holding ? 'scale-95' : ''}`}
        style={{ width: size - 36, height: size - 36 }}
      >
        <span className="flex flex-col items-center gap-1 px-4 text-center">
          <span className="text-4xl font-semibold tracking-wide">SOS</span>
          <span className="text-base font-bold leading-tight">
            {holding ? `${holdingLabel} · ${secondsLeft}` : label}
          </span>
        </span>
      </span>
      <span className="sr-only" aria-live="assertive">{holding ? holdingLabel : ''}</span>
    </button>
  )
}
