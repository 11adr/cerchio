import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { copy } from '../copy'

/** Pannello che sale dal basso, dentro la cornice del telefono. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[45] flex flex-col justify-end bg-ink/30 animate-fade" onClick={onClose}>
      <div
        className="max-h-[90%] overflow-y-auto rounded-t-[2rem] bg-bg px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-pop animate-rise"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <span className="mx-auto mb-2 block h-1.5 w-10 rounded-full bg-line" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="size-11 grid place-items-center rounded-full hover:bg-surface-2" aria-label={copy.common.close}>
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/** Conferma semplice: domanda, azione e annulla. */
export function Confirm({
  text,
  yes,
  onYes,
  onNo,
  danger,
}: {
  text: string
  yes: string
  onYes: () => void
  onNo: () => void
  danger?: boolean
}) {
  return (
    <div className="fixed inset-0 z-[45] grid place-items-center bg-ink/30 p-6 animate-fade" onClick={onNo}>
      <div className="w-full rounded-[var(--radius-card)] bg-surface p-6 shadow-pop animate-rise" role="alertdialog" aria-modal="true" aria-label={text} onClick={(e) => e.stopPropagation()}>
        <p className="text-lg font-semibold leading-snug">{text}</p>
        <div className="mt-5 flex flex-col gap-2">
          <button type="button" onClick={onYes} className={`min-h-12 rounded-[var(--radius-btn)] font-bold text-white ${danger ? 'bg-ink' : 'bg-primary'}`}>{yes}</button>
          <button type="button" onClick={onNo} className="min-h-12 rounded-[var(--radius-btn)] font-bold bg-surface-2">{copy.common.cancel}</button>
        </div>
      </div>
    </div>
  )
}
