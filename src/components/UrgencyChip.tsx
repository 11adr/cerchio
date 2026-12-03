import { copy } from '../copy'
import type { Urgency } from '../data/types'

/** Il rosso compare solo per «alta», che nel prototipo è solo l'SOS. */
const styles: Record<Urgency, string> = {
  bassa: 'bg-surface-2 text-ink-soft',
  media: 'bg-amber-soft text-amber',
  alta: 'bg-sos text-white',
}

const dots: Record<Urgency, number> = { bassa: 1, media: 2, alta: 3 }

export function UrgencyChip({ urgency }: { urgency: Urgency }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${styles[urgency]}`}>
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`size-1.5 rounded-full bg-current ${i <= dots[urgency] ? '' : 'opacity-25'}`} />
        ))}
      </span>
      {copy.urgency[urgency]}
    </span>
  )
}
