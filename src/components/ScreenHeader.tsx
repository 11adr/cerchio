import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { copy } from '../copy'

export function ScreenHeader({
  title,
  back,
  right,
  tone = 'default',
}: {
  title?: string
  back?: string | true
  right?: ReactNode
  tone?: 'default' | 'sos'
}) {
  const navigate = useNavigate()
  const color = tone === 'sos' ? 'text-white' : 'text-ink'
  return (
    <header className={`flex items-center gap-2 px-3 pt-3 pb-2 min-h-16 ${color}`}>
      {back ? (
        <button
          type="button"
          onClick={() => (back === true ? navigate(-1) : navigate(back))}
          className={`size-12 shrink-0 grid place-items-center rounded-full ${tone === 'sos' ? 'hover:bg-white/15' : 'hover:bg-surface-2'}`}
          aria-label={copy.common.back}
        >
          <ChevronLeft className="size-7" strokeWidth={2.5} />
        </button>
      ) : (
        <span className="w-2" />
      )}
      {title && <h1 className="text-xl font-extrabold flex-1 truncate">{title}</h1>}
      {!title && <span className="flex-1" />}
      {right}
    </header>
  )
}
