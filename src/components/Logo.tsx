import { SEGNO_PATH } from './segno'

/**
 * Il segno di Cerchio: un punto con tre anelli disegnati a mano.
 * `dot` è la versione dell'SOS: il segno si spegne e resta solo il punto.
 * Il colore segue `currentColor` (cobalto di default). Mai in rosso.
 */
export function Logo({
  size = 40,
  className = 'text-primary',
  dot = false,
}: {
  size?: number
  className?: string
  dot?: boolean
}) {
  if (dot) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="11" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 428 423" className={className} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={SEGNO_PATH} />
    </svg>
  )
}

/** Segno + parola, orizzontale. Il marchio resta sempre in Urbanist. */
export function Wordmark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-ink ${className}`}>
      <Logo size={size} />
      <span className="wordmark" style={{ fontSize: size * 0.78 }}>
        cerchio
      </span>
    </span>
  )
}
