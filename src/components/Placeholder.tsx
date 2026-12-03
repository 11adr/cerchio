import { Sprout } from 'lucide-react'
import { copy } from '../copy'
import { ScreenHeader } from './ScreenHeader'

export function Placeholder({ title, back }: { title: string; back?: string }) {
  return (
    <div className="flex flex-col h-full">
      <ScreenHeader title={title} back={back} />
      <div className="flex-1 grid place-items-center px-8 text-center">
        <div className="flex flex-col items-center gap-4">
          <span className="grid place-items-center size-20 rounded-full bg-primary-soft text-primary">
            <Sprout className="size-9" aria-hidden="true" />
          </span>
          <p className="text-xl font-extrabold">{copy.placeholder.title}</p>
          <p className="text-ink-soft max-w-64">{copy.common.soon}</p>
        </div>
      </div>
    </div>
  )
}
